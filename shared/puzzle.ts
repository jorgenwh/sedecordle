import { BOARDS } from './duel'
export const puzzleForSeed = (answers: string[], seed: number) => {
    const random = () => {
        // Mulberry32: fixed integer arithmetic keeps results browser-independent.
        seed = (seed + 0x6d2b79f5) >>> 0
        let value = Math.imul(seed ^ (seed >>> 15), seed | 1)
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
        return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296
    }

    // Keep this word set and algorithm stable to preserve published puzzles.
    // Sorting also makes the result independent of the source file's order.
    const shuffled = [...answers].sort()
    for (let index = shuffled.length - 1; index > 0; index--) {
        const otherIndex = Math.floor(random() * (index + 1))
        const word = shuffled[index]
        shuffled[index] = shuffled[otherIndex]
        shuffled[otherIndex] = word
    }
    return shuffled.slice(0, BOARDS)
}
