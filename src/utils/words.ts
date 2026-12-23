import { puzzleForSeed } from '../../shared/puzzle'
import laWordsRaw from '../data/wordle_words_la.txt?raw'
import taWordsRaw from '../data/wordle_words_ta.txt?raw'

let ANSWER_WORDS: string[] = []
let ALL_VALID_WORDS: Set<string> = new Set()

const initializeWords = () => {
    if (ANSWER_WORDS.length === 0) {
        ANSWER_WORDS = laWordsRaw
            .split('\n')
            .map((word) => word.trim().toUpperCase())
            .filter((word) => word.length === 5)

        const taWords = taWordsRaw
            .split('\n')
            .map((word) => word.trim().toUpperCase())
            .filter((word) => word.length === 5)

        ALL_VALID_WORDS = new Set([...ANSWER_WORDS, ...taWords])
    }
}

export const getDailyWords = (date = new Date()): string[] => {
    initializeWords()

    // UTC days give every timezone the same seed, changing at midnight UTC.
    return puzzleForSeed(ANSWER_WORDS, Math.floor(date.getTime() / 86_400_000))
}

export const getSeededWords = (seed: number) => {
    initializeWords()
    return puzzleForSeed(ANSWER_WORDS, seed)
}

export const isValidWord = (word: string): boolean => {
    initializeWords()
    return ALL_VALID_WORDS.has(word.toUpperCase())
}
