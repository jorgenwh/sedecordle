import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { feedback } from '../shared/feedback'
import { adjusted, BOARDS, GRACE_MS, LIMIT, ROUND_MS } from '../shared/duel'
import {
    createRoom,
    join,
    move,
    project,
    settle,
    compare,
    type Room,
} from '../shared/game'
import { readFileSync } from 'node:fs'
import { puzzleForSeed } from '../shared/puzzle'

const answers = readFileSync('src/data/wordle_words_la.txt', 'utf8')
    .trim()
    .toUpperCase()
    .split(/\s+/)
const dictionary = new Set(answers)
const draw = () => puzzleForSeed(answers, 123)

const puzzle = draw()
const miss = [...dictionary].find((word) => !puzzle.includes(word))!
const build = () => {
    const room = createRoom('game', 'private', 'alice', 'A', 100)
    assert.equal(join(room, 'alice', 'A', 200), false)
    assert.equal(join(room, 'bob', 'B', 200), true)
    assert.equal(join(room, 'eve', 'E', 200), false)
    move(room, 0, { action: 'ready' }, 500, draw)
    assert.equal(room.start, 0)
    move(room, 1, { action: 'ready' }, 1000, () => puzzle)
    assert.equal(room.start, 4000)
    return room
}

const guess = (
    room: Room,
    i: number,
    word: string,
    elapsed: number,
    index = room.players[i].attempts,
) => {
    const now = room.start + elapsed
    settle(room, now)
    move(room, i, { action: 'guess', word, index }, now, draw)
}

test('each draw supplies 16 unique valid answers', () => {
    assert.equal(new Set(puzzle).size, BOARDS)
    assert(puzzle.every((word) => dictionary.has(word)))
})

test('feedback consumes green tiles before matching repeated letters', () => {
    assert.equal(feedback('ALLEY', 'APPLE'), 'gyaya')
    assert.equal(feedback('SPEED', 'SHEEP'), 'gygga')
    assert.equal(feedback('EERIE', 'GECKO'), 'agaaa')
})

test('no early guesses, replays, repeated solves or live opponent words', () => {
    const room = build()
    guess(room, 0, miss, -1)
    guess(room, 0, puzzle[0], 100)
    guess(room, 0, puzzle[1], 200, 0)
    guess(room, 0, puzzle[0], 300)
    const a = project(room, 0)
    assert.equal(a.me.attempts, 2)
    assert.deepEqual(a.me.solved, [0])
    assert.equal(a.rows[0].tiles[0], 'ggggg')
    assert.equal(a.me.reachedMs, 100)
    const b = project(room, 1)
    assert.deepEqual(b.opponent, a.me)
    assert.equal(b.result, null)
    assert(!JSON.stringify(b).includes(puzzle[0]))
    assert(!JSON.stringify(b).includes('alice'))
})

test('one fewer guess beats a finish 59.999 seconds earlier and ties at 60 seconds', () => {
    for (const diff of [59999, 60000, 60001]) {
        const room = build()
        guess(room, 0, miss, 0)
        puzzle.forEach((word, i) => guess(room, 0, word, i + 1))
        assert.equal(room.deadline, room.start + 60016)
        move(room, 1, { action: 'sync' }, room.start + 20000, draw)
        move(room, 1, { action: 'sync' }, room.start + 40000, draw)
        puzzle.forEach((word, i) => guess(room, 1, word, diff + i + 1))
        assert.equal(
            room.result?.winner,
            diff < 60000 ? 1 : diff === 60000 ? null : 0,
        )
        assert.equal(adjusted(room.players[0]), 16 - 4 * 60000)
    }
})

test('a miss reduces the chase deadline by a minute, and can end the match', () => {
    const room = build()
    guess(room, 0, miss, 0)
    guess(room, 0, miss, 1)
    puzzle.forEach((word, i) => guess(room, 0, word, 2 + i))
    assert.equal(room.deadline, room.start + 120017)
    guess(room, 1, miss, 100)
    assert.equal(room.deadline, room.start + 60017)
    guess(room, 1, miss, 101)
    assert.equal(room.result?.winner, 0)
    assert.equal(project(room, 1).result?.opponentWords.length, 18)
})

test('disconnect, deadline and rematch respect server time', () => {
    const room = build()
    const expires = room.players[1].seen + GRACE_MS
    move(room, 0, { action: 'sync' }, expires - 1, draw)
    settle(room, expires - 1)
    assert.equal(room.phase, 'playing')
    settle(room, expires)
    assert.equal(room.result?.reason, 'disconnect')
    assert.equal(room.result?.winner, 0)
    move(room, 0, { action: 'rematch' }, expires + 1, draw)
    move(room, 1, { action: 'rematch' }, expires + 2, () =>
        [...puzzle].reverse(),
    )
    assert.equal(room.round, 2)
    assert.equal(room.phase, 'playing')
    assert.deepEqual(room.answers, [...puzzle].reverse())
    assert.equal(project(room, 0).result, null)
    move(room, 0, { action: 'leave' }, room.start, draw)
    assert.equal(project(room, 1).result?.outcome, 'win')
    assert.equal(project(room, 1).result?.canRematch, false)
})

test('unfinished games rank by boards, guesses, then first to reach that count', () => {
    const room = build()
    const [a, b] = room.players
    guess(room, 0, puzzle[1], 1)
    assert(compare(a, b) < 0)
    guess(room, 1, puzzle[1], 2)
    assert(compare(a, b) < 0)
    guess(room, 0, miss, 3)
    assert(compare(a, b) > 0)
    for (const p of room.players) p.seen = room.start + ROUND_MS - 1
    guess(room, 0, puzzle[2], ROUND_MS + 1)
    assert.equal(room.result?.winner, 1)
    assert.equal(room.result?.reason, 'time')
    assert.equal(a.attempts, 2)
})

test('both players can exhaust their guesses and draw', () => {
    const room = build()
    for (let i = 0; i < LIMIT; i++) guess(room, 0, miss, i)
    guess(room, 0, puzzle[0], LIMIT)
    assert.equal(room.players[0].attempts, LIMIT)
    for (let i = 0; i < LIMIT; i++) guess(room, 1, miss, LIMIT + i)
    assert.equal(room.result?.winner, null)
})

test('a stale invitation closes before a late join or ready command', () => {
    const solo = createRoom('room', 'private', 'a', 'A', 0)
    settle(solo, GRACE_MS)
    assert.equal(join(solo, 'b', 'B', GRACE_MS), false)

    const pair = createRoom('room', 'public', 'a', 'A', 0)
    join(pair, 'b', 'B', 200)
    move(pair, 0, { action: 'ready' }, 300, draw)
    for (const p of pair.players) p.seen = pair.deadline - 1
    settle(pair, pair.deadline)
    move(pair, 1, { action: 'ready' }, pair.deadline, draw)
    assert.equal(pair.phase, 'closed')
    assert.equal(pair.answers.length, 0)
})

test('the match ends if the player with guesses left passes an exhausted opponent', () => {
    const room = build()
    for (let i = 0; i < LIMIT; i++) guess(room, 0, miss, i)
    assert.equal(room.phase, 'playing')
    guess(room, 1, puzzle[0], LIMIT)
    assert.equal(room.result?.winner, 1)
})

test('a rematch needs two current requests before the deadline', () => {
    const room = build()
    for (let i = 0; i < LIMIT; i++) guess(room, 0, miss, i)
    guess(room, 1, puzzle[0], LIMIT)
    const ask = (index: number, at: number) => {
        settle(room, at)
        move(room, index, { action: 'rematch' }, at, draw)
    }
    ask(0, room.start + 100)
    ask(1, room.start + 100 + GRACE_MS)
    assert.equal(room.players[0].rematch, false)
    assert.equal(room.players[1].rematch, true)
    ask(0, room.deadline)
    assert.equal(room.players[0].rematch, false)
    assert.equal(room.phase, 'finished')
})
