import {
    deleteDoc,
    doc,
    onSnapshot,
    runTransaction,
    serverTimestamp,
    type Firestore,
    type Timestamp,
    type Transaction,
    type FirestoreError,
} from 'firebase/firestore'
import {
    type Entry,
    type Move,
    GRACE_MS,
    type DuelView,
} from '../../shared/duel'
import { createRoom, join, move, project, settle } from '../../shared/game'

type Side = 'host' | 'guest'
export interface Seat {
    id: string
    side: Side
    secret: string
}

type Turn = Move & { round: number }
type Event = { seat: Side; at: Timestamp } & (
    | Turn
    | { action: 'join'; name: string }
)
interface Match {
    name: string
    kind: DuelView['kind']
    opened: Timestamp
    at: Timestamp
    host: string
    guest: string | null
    room: Record<string, Event>
}

export class MatchError extends Error {}

// Rules bound the history to one document. Leave room for another ten
// minutes of heartbeats, both sets of guesses and the results screen.
const eventLimit = 500
const rematchReserve = 200

const hex = (bytes: Uint8Array) =>
    Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const randomId = () => hex(crypto.getRandomValues(new Uint8Array(16)))
const hash = async (value: string) =>
    hex(
        new Uint8Array(
            await crypto.subtle.digest(
                'SHA-256',
                new TextEncoder().encode(value),
            ),
        ),
    )

// The browser keeps one random secret. A transaction publishes only the
// single-use proof for this seat's current turn and the next proof's hash.
const proofFor = (secret: string, n: number) => hash(secret + ':' + n)
const millis = (time: Timestamp) => Math.floor(time.toMillis())
const inviteError = () =>
    new MatchError('This invitation has expired or the room is full.')

// Replay in commit order. Only Firestore timestamps affect scoring.
// The start event supplies the same seed to both browsers, also on reload.
export const replay = (
    id: string,
    data: Match,
    draw: (seed: number) => string[],
    valid: (word: string) => boolean,
) => {
    const room = createRoom(
        id,
        data.kind,
        'host',
        data.name,
        millis(data.opened),
    )
    const count = Object.keys(data.room).length
    for (let n = 0; n < count; n++) {
        const event = data.room['m' + n]
        const now = millis(event.at)
        settle(room, now)
        if (event.action === 'join') {
            join(room, 'guest', event.name, now)
            continue
        }
        const index = event.seat === 'host' ? 0 : 1
        if (!room.players[index] || event.round !== room.round) continue
        if (event.action === 'guess' && !valid(event.word)) continue
        move(room, index, event, now, () =>
            draw(now ^ parseInt(id.slice(0, 8), 16)),
        )
    }
    return room
}

export const matchStore = (
    db: Firestore,
    draw: (seed: number) => string[],
    valid: (word: string) => boolean,
) => {
    // Firestore can check the append rule before the transaction version.
    // Concurrent appends then report permission-denied instead of aborted.
    // Reread and revalidate the move against the new history on retry.
    const commit = async <T>(
        apply: (tx: Transaction) => Promise<T>,
    ): Promise<T> => {
        for (let attempt = 0; ; attempt++) {
            try {
                return await runTransaction(db, apply)
            } catch (error) {
                if (
                    (error as FirestoreError).code !== 'permission-denied' ||
                    attempt >= 2
                )
                    throw error
            }
        }
    }
    const queue = doc(db, 'duelQueue', 'open')
    const ref = (id: string) => doc(db, 'duels', id)
    let offset = 0
    let fastest = Infinity
    const now = () => Date.now() + offset
    // Track our own writes to estimate the display clock from round-trip time.
    const sent = new Map<string, number>()
    const calibrate = (id: string, n: number, time: Timestamp) => {
        const start = sent.get(id + ':' + n)
        if (start === undefined) return
        sent.delete(id + ':' + n)
        const end = Date.now()
        if (end - start <= fastest || Math.abs(now() - millis(time)) > 2000) {
            fastest = end - start
            offset = Math.round(millis(time) - (start + end) / 2)
        }
    }

    const enter = async ({ action, invite, name }: Entry): Promise<Seat> => {
        name = name.trim()
        if (!/^[\p{L}\p{N} _.-]{1,20}$/u.test(name))
            throw new MatchError(
                'Use 1 to 20 letters, digits, spaces, dots, dashes or underscores.',
            )
        if (action === 'join' && !/^[a-f0-9]{32}$/.test(invite ?? ''))
            throw inviteError()
        const secret = randomId()
        const key = await hash(await proofFor(secret, 0))
        sent.clear()
        const kind = action === 'find' ? 'public' : 'private'
        const id = randomId()
        return commit<Seat>(async (tx) => {
            const listing =
                action === 'find' ? (await tx.get(queue)).data() : null
            const target =
                action === 'join'
                    ? invite
                    : listing && now() < millis(listing.opened) + 600_000
                      ? listing.id
                      : null
            if (target) {
                const data = (await tx.get(ref(target))).data() as
                    | Match
                    | undefined
                if (
                    data &&
                    data.kind === kind &&
                    data.host &&
                    data.guest === null &&
                    now() < millis(data.at) + GRACE_MS &&
                    now() < millis(data.opened) + 600_000
                ) {
                    const n = Object.keys(data.room).length
                    sent.set(target + ':' + (n + 1), Date.now())
                    tx.update(ref(target), {
                        guest: key,
                        proof: '',
                        at: serverTimestamp(),
                        ['room.m' + n]: {
                            action: 'join',
                            name,
                            seat: 'guest',
                            at: serverTimestamp(),
                        },
                    })
                    if (listing) tx.delete(queue)
                    return { id: target, side: 'guest', secret }
                }
            }
            if (action === 'join') throw inviteError()
            sent.set(id + ':0', Date.now())
            tx.set(ref(id), {
                name,
                kind,
                host: key,
                guest: null,
                proof: '',
                opened: serverTimestamp(),
                at: serverTimestamp(),
                room: {},
            })
            if (action === 'find')
                tx.set(queue, { id, opened: serverTimestamp() })
            return { id, side: 'host', secret }
        })
    }

    const send = async ({ id, side, secret }: Seat, turn: Turn) => {
        const remove = await commit(async (tx) => {
            const data = (await tx.get(ref(id))).data() as Match | undefined
            if (!data || !data[side]) return false
            const events = Object.values(data.room)
            const count = events.filter(
                (e) => e.seat === side && e.action !== 'join',
            ).length
            const proof = await proofFor(secret, count)
            if ((await hash(proof)) !== data[side])
                throw new MatchError('This seat is no longer available.')
            const state = replay(id, data, draw, valid)
            const player = state.players[side === 'host' ? 0 : 1]
            if (turn.round !== state.round || !player || player.left)
                return false
            if (
                turn.action === 'guess' &&
                (turn.index !== player.attempts || !valid(turn.word))
            )
                return false
            const leaving = turn.action === 'leave'
            if (
                leaving &&
                data.kind === 'public' &&
                data.guest === null &&
                (await tx.get(queue)).get('id') === id
            )
                tx.delete(queue)
            const next = leaving
                ? ''
                : await hash(await proofFor(secret, count + 1))
            sent.set(id + ':' + (events.length + 1), Date.now())
            tx.update(ref(id), {
                proof,
                [side]: next,
                at: serverTimestamp(),
                ['room.m' + events.length]: {
                    ...turn,
                    seat: side,
                    at: serverTimestamp(),
                },
            })
            return leaving && !data[side === 'host' ? 'guest' : 'host']
        })
        // Free Firestore has no TTL. Remove the log once both players leave.
        if (remove) await deleteDoc(ref(id)).catch(() => {})
    }

    const watch = (
        { id, side }: Seat,
        update: (view: DuelView | null) => void,
        fail: () => void,
    ) =>
        onSnapshot(
            ref(id),
            { includeMetadataChanges: true },
            (snap) => {
                if (snap.metadata.fromCache || snap.metadata.hasPendingWrites)
                    return
                const data = snap.data() as Match | undefined
                if (!data || !data[side]) return update(null)
                const count = Object.keys(data.room).length
                if (count >= eventLimit) return update(null)
                if (!count || data.room['m' + (count - 1)].seat === side)
                    calibrate(id, count, data.at)
                const room = replay(id, data, draw, valid)
                const index = side === 'host' ? 0 : 1
                if (!room.players[index]) return update(null)
                const view = project(room, index)
                if (view.result && count >= eventLimit - rematchReserve)
                    view.result.canRematch = false
                update(view)
            },
            (error) =>
                error.code === 'permission-denied' ? update(null) : fail(),
        )

    return { enter, send, watch, now }
}
