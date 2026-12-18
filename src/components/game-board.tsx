import { memo, useMemo } from 'react'
import { BOARDS, LIMIT, type Row } from '../../shared/duel'
import { makeRows, tileStatus } from '../utils/letter-status'
import { GameState } from '../types/game'
import type { Theme } from '../themes'

interface GameBoardProps {
    rows: Row[]
    currentGuess: string
    solvedBoards: Set<number>
    theme: Theme
}

const GameBoard = ({
    gameState,
    theme,
}: {
    gameState: GameState
    theme: Theme
}) => {
    const { guesses, targetWords, currentGuess, solvedBoards } = gameState
    const rows = useMemo(
        () => makeRows(guesses, targetWords),
        [guesses, targetWords],
    )
    return (
        <Boards
            rows={rows}
            currentGuess={currentGuess}
            solvedBoards={solvedBoards}
            theme={theme}
        />
    )
}

export const Boards = memo(
    ({ rows, currentGuess, solvedBoards, theme }: GameBoardProps) => {
        const emptyCellClass =
            theme.emptyCellClassName ?? 'bg-black border-gray-800'
        const boardContainerClass =
            theme.boardContainerClassName ?? 'bg-black border border-gray-800'

        const cellClasses = {
            correct: 'bg-game-correct-fill border-game-correct text-white',
            present: 'bg-game-present-fill border-game-present text-white',
            absent: 'bg-game-absent border-game-absent text-white',
            typing: 'bg-game-tile/60 border-game-muted/70 text-game-text',
            empty: `${emptyCellClass} text-game-text`,
        }

        const getCellState = (
            boardIndex: number,
            guessIndex: number,
            letterIndex: number,
        ): keyof typeof cellClasses => {
            const color = rows[guessIndex]?.tiles[boardIndex][letterIndex]
            return color ? tileStatus(color) : 'empty'
        }

        const renderBoard = (boardIndex: number) => {
            const isSolved = solvedBoards.has(boardIndex)
            const answer = isSolved
                ? rows.find((row) => row.tiles[boardIndex] === 'ggggg')?.word
                : undefined

            // Solved boards collapse to a single row showing the answer
            const rowsToShow = isSolved ? 1 : Math.min(LIMIT, rows.length + 1)

            return (
                <section
                    key={boardIndex}
                    aria-label={`Board ${boardIndex + 1}${isSolved ? ', solved' : ''}`}
                    data-board={boardIndex}
                    className="min-w-0"
                >
                    <div
                        className={`flex flex-col p-2 sm:p-3 rounded-xl ${boardContainerClass}`}
                    >
                        <div className="mb-3 flex h-5 items-center gap-3">
                            <span className="font-mono text-sm font-semibold tabular-nums text-game-muted">
                                {boardIndex + 1}
                            </span>
                            <span
                                aria-hidden="true"
                                className={`h-px flex-1 ${isSolved ? 'bg-game-accent/40' : 'bg-game-line/70'}`}
                            />
                            {isSolved && (
                                <span className="text-[11px] font-semibold text-game-accent">
                                    Solved ✓
                                </span>
                            )}
                        </div>
                        {[...Array(rowsToShow)].map((_, rowIndex) => {
                            const isCurrentRow =
                                rowIndex === rows.length && !isSolved
                            return (
                                <div
                                    key={rowIndex}
                                    className={`grid grid-cols-5 gap-1 transition-opacity duration-200 ${isSolved ? 'board-solved-row opacity-70' : ''} ${rowIndex < rowsToShow - 1 ? 'mb-1' : ''}`}
                                >
                                    {[...Array(5)].map((_, colIndex) => {
                                        const letter = isSolved
                                            ? (answer?.[colIndex] ?? '')
                                            : isCurrentRow
                                              ? currentGuess[colIndex] || ''
                                              : rows[rowIndex]?.word[
                                                    colIndex
                                                ] || ''

                                        const state = isSolved
                                            ? 'correct'
                                            : isCurrentRow && letter
                                              ? 'typing'
                                              : getCellState(
                                                    boardIndex,
                                                    rowIndex,
                                                    colIndex,
                                                )

                                        return (
                                            <div
                                                key={colIndex}
                                                data-state={state}
                                                className={`
                                            game-tile min-w-0 ${isCurrentRow ? 'h-10 sm:h-11' : 'h-7 sm:h-8'} flex items-center justify-center
                                            text-lg sm:text-[22px] leading-none font-bold border rounded-md
                                            ${cellClasses[state]}
                                        `}
                                            >
                                                {letter.toUpperCase()}
                                            </div>
                                        )
                                    })}
                                </div>
                            )
                        })}
                    </div>
                </section>
            )
        }

        return (
            <div className="grid grid-cols-2 md:grid-cols-4 items-start gap-2 sm:gap-3 max-w-6xl mx-auto">
                {Array.from({ length: BOARDS }).map((_, index) =>
                    renderBoard(index),
                )}
            </div>
        )
    },
)

export default GameBoard
