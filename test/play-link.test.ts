import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { getPlayLink, parsePlayLink } from '../src/utils/play-link'

test('a shared free play link opens the same puzzle', () => {
    for (const seed of [0, 1, 123456789, 0xffffffff]) {
        const { hash } = new URL(getPlayLink('free-play', seed))
        assert.deepEqual(parsePlayLink(hash), { mode: 'free-play', seed })
    }
})

test('a shared daily link opens the daily puzzle', () => {
    const { hash } = new URL(getPlayLink('daily', 1))
    assert.deepEqual(parsePlayLink(hash), { mode: 'daily' })
})

test('other links are ignored', () => {
    for (const hash of ['', '#duel', '#play=', '#play=zzzzzzz', '#play=a-b'])
        assert.equal(parsePlayLink(hash), null)
})
