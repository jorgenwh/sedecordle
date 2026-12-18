import { strict as assert } from 'node:assert'
import { test, after } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { initializeApp, deleteApp } from 'firebase/app'
import {
    connectFirestoreEmulator,
    getFirestore,
    getDoc,
    getDocs,
    collection,
    doc,
    deleteDoc,
    updateDoc,
    serverTimestamp,
    setLogLevel,
} from 'firebase/firestore'
import { matchStore, replay } from '../src/services/match-store'

const app = initializeApp({ projectId: 'demo-superwordle' })
const db = getFirestore(app)
connectFirestoreEmulator(db, '127.0.0.1', 8080)
setLogLevel('error')
after(() => deleteApp(app))

const words =
    'CIGAR REBUT SISSY HUMPH AWAKE BLUSH FOCAL EVADE NAVAL SERVE HEATH DWARF MODEL KARMA STINK GRADE'.split(
        ' ',
    )
const draw = () => words
const valid = (word: string) => words.includes(word) || word === 'AAHED'
const store = matchStore(db, draw, valid)
const ref = (id: string) => doc(db, 'duels', id)
const read = async (id: string) => {
    const data = (await getDoc(ref(id))).data()
    assert(data)
    return replay(id, data as Parameters<typeof replay>[1], draw, valid)
}

test('invites, seat ownership, timestamps, concurrent guesses and rematches', async () => {
    const a = await store.enter({ action: 'create', name: 'A' })
    const invite = a.id
    await assert.rejects(getDocs(collection(db, 'duels')), {
        code: 'permission-denied',
    })
    await assert.rejects(deleteDoc(ref(invite)), { code: 'permission-denied' })
    await assert.rejects(
        updateDoc(ref(invite), { host: '', at: serverTimestamp() }),
        { code: 'permission-denied' },
    )
    const b = await store.enter({ action: 'join', invite, name: 'B' })
    await assert.rejects(
        store.enter({ action: 'join', invite, name: 'C' }),
        /full/,
    )
    const ready = { action: 'ready', round: 1 } as const
    await Promise.all([store.send(a, ready), store.send(b, ready)])
    const started = await read(invite)
    assert.equal(started.phase, 'playing')
    const data = (await getDoc(ref(invite))).data()!
    await assert.rejects(
        updateDoc(ref(invite), {
            at: serverTimestamp(),
            proof: data.proof,
            host: '0'.repeat(64),
            'room.m3': { ...ready, seat: 'host', at: serverTimestamp() },
        }),
        { code: 'permission-denied' },
    )
    await assert.rejects(
        updateDoc(ref(invite), { 'room.m0.name': 'changed' }),
        { code: 'permission-denied' },
    )
    await assert.rejects(store.send({ ...a, secret: b.secret }, ready), /seat/)
    const guess = (index: number, word: string) =>
        ({ action: 'guess', index, word, round: 1 }) as const
    await delay(Math.max(0, started.start - Date.now() + 50))
    await Promise.all([
        store.send(a, guess(0, 'AAHED')),
        store.send(b, guess(0, words[0])),
    ])
    await store.send(a, guess(0, words[0]))
    await store.send(b, guess(1, 'ZZZZZ'))
    const first = await read(invite)
    assert.deepEqual(
        first.players.map((p) => p.words),
        [['AAHED'], [words[0]]],
    )
    for (const [i, word] of words.entries())
        await store.send(a, guess(i + 1, word))
    const chase = await read(invite)
    assert.equal(
        chase.deadline,
        chase.start + chase.players[0].reachedMs + 60_000,
    )
    for (let i = 1; i < words.length; i++)
        await store.send(b, guess(i, words[i]))
    assert.equal((await read(invite)).result?.winner, 1)
    for (const seat of [a, b])
        await store.send(seat, { action: 'rematch', round: 1 })
    await store.send(a, { action: 'leave', round: 1 })
    const next = await read(invite)
    assert.equal(next.round, 2)
    assert.equal(next.phase, 'playing')
    await store.send(b, { action: 'leave', round: 2 })
    assert.equal((await read(invite)).result?.winner, 0)
    await store.send(a, { action: 'leave', round: 2 })
    assert.equal((await getDoc(ref(invite))).exists(), false)
})

test('concurrent searches share one room and cancellation clears the queue', async () => {
    const find = (name: string) => store.enter({ action: 'find', name })
    const [a, b] = await Promise.all([find('Alice'), find('Bob')])
    assert.equal(a.id, b.id)
    assert.notEqual(a.side, b.side)
    const leave = { action: 'leave', round: 1 } as const
    await store.send(a, leave)
    await store.send(b, leave)
    const c = await find('Carol')
    const queue = doc(db, 'duelQueue', 'open')
    assert.equal((await getDoc(queue)).get('id'), c.id)
    await assert.rejects(deleteDoc(queue), { code: 'permission-denied' })
    await store.send(c, leave)
    assert.equal((await getDoc(queue)).exists(), false)
})
