export const BOARDS = 16
export const LIMIT = 21
export const ROUND_MS = 600_000
export const BONUS_MS = 60_000
export const GRACE_MS = 30_000
export const COUNTDOWN_MS = 3_000
export const REGION = 'us-central1'

export interface Progress {
    name: string
    ready: boolean
    attempts: number
    solved: number[]
    reachedMs: number
    endedMs: number | null
    rematch: boolean
}

export interface Row {
    word: string
    tiles: string[]
}

export interface DuelView {
    id: string
    round: number
    kind: 'private' | 'public'
    phase: 'waiting' | 'playing' | 'finished' | 'closed'
    start: number
    deadline: number
    me: Progress
    opponent: Progress | null
    rows: Row[]
    result: {
        outcome: 'win' | 'loss' | 'draw'
        reason: 'score' | 'time' | 'disconnect' | 'forfeit'
        elapsedMs: number
        opponentWords: string[]
        answers: string[]
        canRematch: boolean
    } | null
}

export type Entry = {
    action: 'create' | 'find' | 'join'
    name: string
    invite?: string
}
export type Move =
    | { action: 'ready' | 'sync' | 'leave' | 'rematch' }
    | { action: 'guess'; word: string; index: number }
export type Command =
    | Entry
    | (Move & { id: string; round: number })
    | { action: 'open' }

export const bonus = (p: Progress) => (LIMIT - p.attempts) * BONUS_MS
export const adjusted = (p: Progress) => p.reachedMs - bonus(p)

// After a finish, the opponent must spend at least one guess per open board.
// A perfect run can still draw at the exact deadline.
export const timeLimit = (a: Progress, b: Progress) => {
    const winner = a.solved.length === BOARDS ? a : b
    const chasing = winner === a ? b : a
    if (winner.solved.length !== BOARDS) return ROUND_MS
    const spare = LIMIT - chasing.attempts - (BOARDS - chasing.solved.length)
    if (spare < 0) return 0
    return Math.min(ROUND_MS, adjusted(winner) + spare * BONUS_MS)
}
