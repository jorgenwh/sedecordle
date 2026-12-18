import { randomBytes } from 'node:crypto'
import { initializeApp } from 'firebase-admin/app'
import {
    getFirestore,
    Timestamp,
    type Transaction,
} from 'firebase-admin/firestore'
import { HttpsError, onCall } from 'firebase-functions/v2/https'
import { REGION, type Command, type Entry } from '../../shared/duel'
import { createRoom, join, move, project, settle, type Room } from './game'
import { dictionary, draw } from './words'

initializeApp()
const db = getFirestore()
const rooms = db.collection('duels')
const views = db.collection('duelViews')
const queue = db.doc('duelQueue/open')
const validId = (id: unknown): id is string =>
    typeof id === 'string' && /^[a-f0-9]{32}$/.test(id)

const parse = (data: Record<string, unknown>): Command => {
    const invalid = new HttpsError('invalid-argument', 'Invalid match request.')
    if (!data) throw invalid
    const { action, name, invite, id, round, word, index } = data
    if (action === 'open') return { action }
    if (action === 'find' || action === 'create' || action === 'join') {
        if (
            typeof name !== 'string' ||
            !/^[\p{L}\p{N} _.-]{1,20}$/u.test(name) ||
            !name.trim()
        )
            throw new HttpsError(
                'invalid-argument',
                'Use 1 to 20 letters, digits, spaces, dots, dashes or underscores.',
            )
        if (action === 'join') {
            if (!validId(invite)) throw invalid
            return { action, name: name.trim(), invite }
        }
        return { action, name: name.trim() }
    }
    if (
        !validId(id) ||
        typeof round !== 'number' ||
        !Number.isSafeInteger(round)
    )
        throw invalid
    if (action === 'guess') {
        if (typeof index !== 'number' || !Number.isSafeInteger(index))
            throw invalid
        if (typeof word !== 'string' || !dictionary.has(word))
            throw new HttpsError('invalid-argument', 'Word not in list.')
        return { action, id, round, index, word }
    }
    if (
        action === 'ready' ||
        action === 'sync' ||
        action === 'rematch' ||
        action === 'leave'
    )
        return { action, id, round }
    throw invalid
}

// At most one unmatched public room. Reading this document inside the
// transaction serializes concurrent searches without scanning the queue.
const enter = async (tx: Transaction, uid: string, command: Entry) => {
    const { action, name, invite } = command
    const target = action === 'find' ? (await tx.get(queue)).get('id') : invite
    const room = target
        ? ((await tx.get(rooms.doc(target))).get('room') as Room | undefined)
        : undefined
    const now = Date.now()
    const kind = action === 'find' ? 'public' : 'private'
    if (room && room.kind === kind) {
        settle(room, now)
        if (join(room, uid, name, now)) {
            if (kind === 'public') tx.delete(queue)
            return room
        }
    }
    if (action === 'join')
        throw new HttpsError(
            'failed-precondition',
            'This invitation has expired or the room is full.',
        )
    const id = randomBytes(16).toString('hex')
    if (kind === 'public') tx.set(queue, { id })
    return createRoom(id, kind, uid, name, now)
}

const save = (tx: Transaction, room: Room, publish: boolean) => {
    const expiresAt = Timestamp.fromMillis(Date.now() + 86_400_000)
    tx.set(rooms.doc(room.id), { room, expiresAt })
    if (publish)
        room.players.forEach((p, i) => {
            if (!p.left)
                tx.set(views.doc(p.uid), { view: project(room, i), expiresAt })
        })
}

export const duel = onCall(
    { region: REGION, maxInstances: 10 },
    async (request) => {
        const uid = request.auth?.uid
        if (!uid) throw new HttpsError('unauthenticated', 'Sign in to play.')
        const command = parse(request.data)
        const current = views.doc(uid)
        await db.runTransaction(async (tx) => {
            // Lock the room first for moves. Reading each player's view first
            // would let simultaneous moves hold locks on each other's writes.
            const id =
                'id' in command
                    ? command.id
                    : (await tx.get(current)).get('view.id')
            if ('name' in command) {
                if (id)
                    throw new HttpsError(
                        'already-exists',
                        'Leave your current match first.',
                    )
                save(tx, await enter(tx, uid, command), true)
                return
            }
            if (!id) return
            const room = (await tx.get(rooms.doc(id))).get('room') as
                | Room
                | undefined
            const index =
                room?.players.findIndex((p) => p.uid === uid && !p.left) ?? -1
            if (!room || index < 0) {
                if (command.action === 'open') tx.delete(current)
                return
            }
            if (
                command.action !== 'open' &&
                (command.round !== room.round ||
                    (await tx.get(current)).get('view.id') !== id)
            )
                return
            const now = Date.now()
            const phase = room.phase
            const requested = room.players.some((p) => p.rematch)
            settle(room, now)
            const action =
                command.action === 'open'
                    ? ({ action: 'sync' } as const)
                    : command
            move(room, index, action, now, draw)
            if (
                action.action === 'leave' ||
                (command.action === 'open' && room.phase === 'closed')
            ) {
                room.players[index].left = true
                tx.delete(current)
            }
            // A heartbeat normally changes only the private lease.
            save(
                tx,
                room,
                action.action !== 'sync' ||
                    phase !== room.phase ||
                    requested !== room.players.some((p) => p.rematch),
            )
        })
        return { now: Date.now() }
    },
)
