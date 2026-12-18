import { randomInt } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { BOARDS } from '../../shared/duel'

const load = (suffix: string) =>
    readFileSync(
        join(__dirname, '../../wordle_words_' + suffix + '.txt'),
        'utf8',
    )
        .toUpperCase()
        .split(/\s+/)
        .filter((word) => /^[A-Z]{5}$/.test(word))
const answers = [...new Set(load('la'))]
export const dictionary = new Set([...answers, ...load('ta')])

export const draw = () => {
    const pool = [...answers]
    for (let i = 0; i < BOARDS; i++) {
        const j = randomInt(i, pool.length)
        const word = pool[i]
        pool[i] = pool[j]
        pool[j] = word
    }
    return pool.slice(0, BOARDS)
}
