import { feedback } from '../../shared/feedback'
import {
    adjusted,
    BOARDS,
    COUNTDOWN_MS,
    GRACE_MS,
    LIMIT,
    ROUND_MS,
    timeLimit,
    type DuelView,
    type Move,
    type Progress,
} from '../../shared/duel'

interface Player extends Progress {
    uid: string
    words: string[]
    seen: number
    left: boolean
}

type Reason = NonNullable<DuelView['result']>['reason']
export interface Room {
    id: string
    round: number
    kind: DuelView['kind']
    phase: DuelView['phase']
    start: number
    deadline: number
    players: Player[]
    answers: string[]
    result: { winner: number | null; reason: Reason; elapsedMs: number } | null
}

const newPlayer = (uid: string, name: string, seen: number): Player => ({
    uid,
    name,
    seen,
    left: false,
    ready: false,
    attempts: 0,
    solved: [],
    reachedMs: 0,
    endedMs: null,
    rematch: false,
    words: [],
})

export const createRoom = (
    id: string,
    kind: Room['kind'],
    uid: string,
    name: string,
    now: number,
): Room => ({
    id,
    kind,
    round: 1,
    phase: 'waiting',
    start: 0,
    deadline: now + 600_000,
    players: [newPlayer(uid, name, now)],
    answers: [],
    result: null,
})

export const join = (room: Room, uid: string, name: string, now: number) => {
    if (
        room.phase !== 'waiting' ||
        room.players.length !== 1 ||
        room.players[0].uid === uid
    )
        return false
    room.players.push(newPlayer(uid, name, now))
    room.deadline = now + 60_000
    return true
}

// Negative means the first player wins. Use milliseconds without rounding.
export const compare = (a: Progress, b: Progress) =>
    b.solved.length - a.solved.length ||
    (a.solved.length === BOARDS
        ? adjusted(a) - adjusted(b)
        : a.attempts - b.attempts || a.reachedMs - b.reachedMs)

const finish = (room: Room, at: number, reason: Reason, lost?: number) => {
    const rank = compare(room.players[0], room.players[1])
    const winner =
        lost !== undefined ? 1 - lost : rank === 0 ? null : rank < 0 ? 0 : 1
    room.result = { winner, reason, elapsedMs: Math.max(0, at - room.start) }
    room.phase = 'finished'
    room.deadline = at + 120_000
}

// Resolve events in time order, even when both browsers were offline.
// Finished players can wait for the outcome without keeping a tab open.
export const settle = (room: Room, now: number) => {
    if (room.phase === 'waiting') {
        if (
            now >= room.deadline ||
            room.players.some((p) => now >= p.seen + GRACE_MS)
        )
            room.phase = 'closed'
        return
    }
    if (room.phase === 'finished') {
        for (const player of room.players) {
            if (now >= player.seen + GRACE_MS) player.rematch = false
        }
    }
    if (room.phase !== 'playing') return
    const [a, b] = room.players
    const expiry = (p: Player) =>
        p.endedMs === null ? p.seen + GRACE_MS : Infinity
    const disconnect = Math.min(expiry(a), expiry(b))
    if (disconnect <= now && disconnect < room.deadline) {
        finish(
            room,
            disconnect,
            'disconnect',
            expiry(a) < expiry(b) ? 0 : expiry(a) === expiry(b) ? undefined : 1,
        )
    } else if (now > room.deadline) {
        finish(
            room,
            room.deadline,
            room.deadline === room.start + ROUND_MS ? 'time' : 'score',
        )
    }
}

const start = (room: Room, now: number, draw: () => string[]) => {
    room.phase = 'playing'
    room.answers = draw()
    room.start = now + COUNTDOWN_MS
    room.deadline = room.start + ROUND_MS
}

// The caller settles deadlines before accepting a move. Index and round
// checks make delayed submissions safe after retries and rematches.
export const move = (
    room: Room,
    index: number,
    command: Move,
    now: number,
    draw: () => string[],
) => {
    const p = room.players[index]
    if (p.left) return
    if (command.action === 'leave') {
        if (room.phase === 'playing') finish(room, now, 'forfeit', index)
        if (room.phase === 'waiting') room.phase = 'closed'
        p.left = true
        return
    }
    p.seen = now
    if (room.phase === 'finished') {
        if (
            command.action === 'rematch' &&
            now < room.deadline &&
            room.players.every((other) => !other.left)
        ) {
            p.rematch = true
            if (room.players.every((other) => other.rematch)) {
                room.players = room.players.map((other) =>
                    newPlayer(other.uid, other.name, other.seen),
                )
                room.round++
                room.result = null
                start(room, now, draw)
            }
        }
        return
    }
    if (
        command.action === 'ready' &&
        room.phase === 'waiting' &&
        room.players.length === 2
    ) {
        p.ready = true
        if (room.players.every((other) => other.ready)) start(room, now, draw)
    }
    if (
        command.action !== 'guess' ||
        room.phase !== 'playing' ||
        now < room.start ||
        p.endedMs !== null ||
        command.index !== p.attempts
    )
        return

    p.words.push(command.word)
    p.attempts++
    const board = room.answers.indexOf(command.word)
    if (board >= 0 && !p.solved.includes(board)) {
        p.solved.push(board)
        p.reachedMs = now - room.start
    }
    if (p.solved.length === BOARDS || p.attempts === LIMIT)
        p.endedMs = now - room.start
    const [a, b] = room.players
    room.deadline = room.start + timeLimit(a, b)
    const unreachable = (first: Player, second: Player) =>
        first.endedMs !== null &&
        (second.solved.length > first.solved.length ||
            first.solved.length >
                second.solved.length + LIMIT - second.attempts)
    if (
        (a.endedMs !== null && b.endedMs !== null) ||
        now > room.deadline ||
        unreachable(a, b) ||
        unreachable(b, a)
    )
        finish(room, now, 'score')
}

const progress = (p: Player): Progress => ({
    name: p.name,
    ready: p.ready,
    attempts: p.attempts,
    solved: p.solved,
    reachedMs: p.reachedMs,
    endedMs: p.endedMs,
    rematch: p.rematch,
})

// Explicit allowlist. No answer, opponent word, or UID in a live view.
export const project = (room: Room, index: number): DuelView => {
    const me = room.players[index]
    const other = room.players[1 - index]
    const result = room.result
    return {
        id: room.id,
        round: room.round,
        kind: room.kind,
        phase: room.phase,
        start: room.start,
        deadline: room.deadline,
        me: progress(me),
        opponent: other ? progress(other) : null,
        rows: me.words.map((word) => ({
            word,
            tiles: room.answers.map((answer) => feedback(word, answer)),
        })),
        result: result && {
            outcome:
                result.winner === null
                    ? 'draw'
                    : result.winner === index
                      ? 'win'
                      : 'loss',
            reason: result.reason,
            elapsedMs: result.elapsedMs,
            opponentWords: other.words,
            answers: room.answers,
            canRematch: !other.left,
        },
    }
}
