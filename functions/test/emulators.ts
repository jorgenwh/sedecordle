// These requests only address the demo project on loopback.
import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { REGION, type Command } from '../../shared/duel'

const project = 'demo-superwordle'
const endpoint = `http://127.0.0.1:5001/${project}/${REGION}/duel`
const database = `http://127.0.0.1:8080/v1/projects/${project}/databases/(default)/documents`
const call = async (token: string, data: Command, status = 200) => {
    const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({ data }),
    })
    assert.equal(response.status, status, await response.text())
}

const client = async () => {
    const auth = await fetch(
        'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo',
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ returnSecureToken: true }),
        },
    )
    assert.equal(auth.status, 200)
    const { idToken, localId } = await auth.json()
    const path = '/duelViews/' + localId
    const read = (key: string, method = 'GET') =>
        fetch(database + key, {
            method,
            headers: { Authorization: 'Bearer ' + idToken },
        })
    const view = async () => {
        const response = await read(path)
        assert.equal(response.status, 200)
        return (await response.json()).fields.view.mapValue.fields
    }
    return {
        path,
        read,
        view,
        send: (data: Command, status?: number) => call(idToken, data, status),
    }
}

test('private match enforces visibility, turn order, scoring and rematches', async () => {
    const [a, b, c] = await Promise.all([client(), client(), client()])
    await a.send({ action: 'create', name: 'A' })
    await a.send({ action: 'find', name: 'A' }, 409)
    const id = (await a.view()).id.stringValue
    const match = { id, round: 1 }
    const join = { action: 'join', name: 'B', invite: id } as const
    await b.send(join)
    await c.send(join, 400)
    assert.equal((await a.read('/duels/' + id)).status, 403)
    assert.equal((await a.read('/duelQueue/open')).status, 403)
    assert.equal((await a.read(b.path)).status, 403)
    assert.equal((await a.read(a.path, 'DELETE')).status, 403)
    await a.send({ ...match, action: 'ready' })
    await b.send({ ...match, action: 'ready' })
    const start = Number((await a.view()).start.integerValue)
    assert.equal(Number((await b.view()).start.integerValue), start)
    // AAHED is a valid guess that cannot be drawn as an answer.
    const guess = {
        ...match,
        action: 'guess',
        word: 'AAHED',
        index: 0,
    } as const
    await a.send(guess)
    await a.send({ ...guess, word: 'ZZZZZ' }, 400)
    assert.equal((await a.view()).me.mapValue.fields.attempts.integerValue, '0')
    await delay(Math.max(0, start - Date.now() + 10))
    await Promise.all([a.send(guess), a.send(guess)])
    assert.equal((await a.view()).me.mapValue.fields.attempts.integerValue, '1')
    assert(!JSON.stringify(await b.view()).includes('AAHED'))

    // The emulator's admin token lets the test finish a real puzzle.
    const snapshot = await fetch(database + '/duels/' + id, {
        headers: { Authorization: 'Bearer owner' },
    })
    const answers = (await snapshot.json()).fields.room.mapValue.fields.answers
        .arrayValue.values
    for (const [index, word] of answers.entries())
        await a.send({ ...guess, index: index + 1, word: word.stringValue })
    assert.equal((await b.view()).phase.stringValue, 'playing')
    assert(!JSON.stringify(await b.view()).includes(answers[0].stringValue))
    for (const [index, word] of answers.entries())
        await b.send({ ...guess, index, word: word.stringValue })
    assert.equal(
        (await b.view()).result.mapValue.fields.outcome.stringValue,
        'win',
    )
    assert.equal(
        (await a.view()).result.mapValue.fields.outcome.stringValue,
        'loss',
    )
    await a.send({ ...match, action: 'rematch' })
    await b.send({ ...match, action: 'rematch' })
    await a.send({ ...match, action: 'leave' })
    const next = await a.view()
    assert.equal(next.round.integerValue, '2')
    assert.equal(next.phase.stringValue, 'playing')
    assert.equal(next.me.mapValue.fields.attempts.integerValue, '0')
    await a.send({ ...match, round: 2, action: 'leave' })
    assert.equal(
        (await b.view()).result.mapValue.fields.reason.stringValue,
        'forfeit',
    )
})

test('two simultaneous searches share a room, cancellation releases both players', async () => {
    const [a, b] = await Promise.all([client(), client()])
    await Promise.all([
        a.send({ action: 'find', name: 'A' }),
        b.send({ action: 'find', name: 'B' }),
    ])
    const id = (await a.view()).id.stringValue
    assert.equal((await b.view()).id.stringValue, id)
    await a.send({ action: 'leave', id, round: 1 })
    assert.equal((await b.view()).phase.stringValue, 'closed')
    await b.send({ action: 'open' })
    for (const p of [a, b]) assert.equal((await p.read(p.path)).status, 404)
})
