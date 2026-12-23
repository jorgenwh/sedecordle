import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { getDailyStreak, saveDailyProgress } from '../src/utils/daily-progress'

const store = new Map<string, string>()
Object.assign(globalThis, {
    localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
    },
})

const DAY_MS = 24 * 60 * 60 * 1000
const now = Date.UTC(2026, 11, 23, 12)
const words = [...'ABCDEFGHIJKLMNOP'].map((letter) => letter.repeat(5))

const play = (daysAgo: number, isFinished = true) => {
    const time = now - daysAgo * DAY_MS
    saveDailyProgress(new Date(time).toISOString().slice(0, 10), {
        targetWords: words,
        guesses: isFinished ? words : words.slice(0, 3),
        currentGuess: '',
        solvedBoards: new Set(),
        gameStatus: isFinished ? 'won' : 'playing',
        startTime: time,
        endTime: isFinished ? time + 1000 : null,
    })
}

test('daily streak counts consecutive finished days', () => {
    store.clear()
    assert.equal(getDailyStreak(now), 0)
    play(1)
    play(2)
    play(4)
    assert.equal(getDailyStreak(now), 2)
    play(0, false)
    assert.equal(getDailyStreak(now), 2)
    play(0)
    assert.equal(getDailyStreak(now), 3)
})

test('daily streak ends after a missed day', () => {
    store.clear()
    play(2)
    play(3)
    assert.equal(getDailyStreak(now), 0)
})
