import { feedback } from '../../shared/feedback'
import type { Row } from '../../shared/duel'
import { LetterBoardStatus, UsedLetterStatus } from '../types/game'

const priority = { absent: 0, present: 1, correct: 2 }

export const makeRows = (guesses: string[], targets: string[]): Row[] =>
    guesses.map((word) => ({
        word,
        tiles: targets.map((target) => feedback(word, target)),
    }))

export const getLetterStatuses = (guesses: string[], targetWords: string[]) =>
    statusesForRows(makeRows(guesses, targetWords))

export const tileStatus = (tile: string): UsedLetterStatus =>
    tile === 'g' ? 'correct' : tile === 'y' ? 'present' : 'absent'

export const statusesForRows = (rows: Row[]) => {
    const usedLetters = new Map<string, UsedLetterStatus>()
    const letterBoardStatus = new Map<string, LetterBoardStatus>()
    const solvedBoards = new Set<number>()

    for (const { word: guess, tiles } of rows) {
        tiles.forEach((colors, boardIndex) => {
            if (solvedBoards.has(boardIndex)) return

            for (let i = 0; i < guess.length; i++) {
                const letter = guess[i]
                const status = tileStatus(colors[i])
                const boardStatus = letterBoardStatus.get(letter) ?? {
                    boardStatuses: new Map<number, UsedLetterStatus>(),
                }
                const previous = boardStatus.boardStatuses.get(boardIndex)
                if (!previous || priority[status] > priority[previous]) {
                    boardStatus.boardStatuses.set(boardIndex, status)
                }
                letterBoardStatus.set(letter, boardStatus)

                const overall = usedLetters.get(letter)
                if (!overall || priority[status] > priority[overall]) {
                    usedLetters.set(letter, status)
                }
            }

            if (colors === 'ggggg') solvedBoards.add(boardIndex)
        })
    }

    return { usedLetters, letterBoardStatus }
}
