import { useEffect, useRef } from 'react'

const tileClasses = {
    correct: 'bg-game-correct-fill border-game-correct',
    present: 'bg-game-present-fill border-game-present',
    absent: 'bg-game-absent border-game-absent',
}

const fillClasses = {
    correct: 'bg-game-correct-fill',
    present: 'bg-game-present-fill',
    absent: 'bg-game-absent',
}

type TileState = keyof typeof tileClasses

// The same guess, CRANE, against two different hidden words.
const exampleBoards: { label: number; states: TileState[] }[] = [
    {
        label: 1,
        states: ['present', 'correct', 'correct', 'absent', 'correct'],
    },
    { label: 2, states: ['absent', 'absent', 'absent', 'present', 'absent'] },
]

const colorGuide: { state: TileState; letter: string; text: string }[] = [
    {
        state: 'correct',
        letter: 'A',
        text: 'The letter is in the correct place.',
    },
    {
        state: 'present',
        letter: 'C',
        text: 'The letter is in the word, but in a different place.',
    },
    { state: 'absent', letter: 'N', text: 'The letter is not in the word.' },
]

// One square for each board, as on the real keyboard.
const exampleKey: (TileState | null)[] = [
    'correct',
    'absent',
    'present',
    null,
    'absent',
    'present',
    'absent',
    'correct',
    null,
    'absent',
    'correct',
    'absent',
    'present',
    'absent',
    null,
    'absent',
]

const Tile = ({ state, letter }: { state: TileState; letter: string }) => (
    <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border text-base font-bold leading-none text-white ${tileClasses[state]}`}
    >
        {letter}
    </span>
)

export const HowToPlayModal = ({ onClose }: { onClose: () => void }) => {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const confirmRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const dialog = dialogRef.current!
        dialog.showModal()
        // showModal focuses the first control, which is the close button.
        confirmRef.current?.focus()
        return () => dialog.close()
    }, [])

    return (
        <dialog
            ref={dialogRef}
            onCancel={onClose}
            onKeyDown={(event) => event.stopPropagation()}
            aria-labelledby="how-to-play-title"
            className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border border-game-line bg-game-surface p-5 text-game-text shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm sm:p-7"
        >
            <div className="flex items-start justify-between gap-3">
                <h2
                    id="how-to-play-title"
                    className="text-xl font-semibold tracking-tight sm:text-2xl"
                >
                    How to play
                </h2>
                <button
                    onClick={onClose}
                    aria-label="Close"
                    className="-mr-2 -mt-2 h-10 w-10 shrink-0 rounded-full text-2xl text-game-muted transition-colors hover:bg-game-tile hover:text-game-text"
                >
                    ×
                </button>
            </div>
            <p className="mt-2 text-sm text-game-muted">
                Find{' '}
                <strong className="font-semibold text-game-text">
                    16 hidden words
                </strong>{' '}
                in{' '}
                <strong className="font-semibold text-game-text">
                    21 guesses
                </strong>
                . Each guess goes to all 16 boards at the same time.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
                {exampleBoards.map(({ label, states }) => (
                    <div
                        key={label}
                        className="rounded-xl border border-game-line/60 bg-game-canvas/40 p-2 sm:p-3"
                    >
                        <div className="mb-2 flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-game-muted">
                                {label}
                            </span>
                            <span className="h-px flex-1 bg-game-line/70" />
                        </div>
                        <div className="grid grid-cols-5 gap-1">
                            {states.map((state, index) => (
                                <span
                                    key={index}
                                    className={`flex h-8 min-w-0 items-center justify-center rounded-md border text-base font-bold leading-none text-white ${tileClasses[state]}`}
                                >
                                    {'CRANE'[index]}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <p className="mt-2 text-xs text-game-muted">
                One guess gives different colours on each board.
            </p>

            <ul className="mt-5 space-y-2.5">
                {colorGuide.map(({ state, letter, text }) => (
                    <li key={state} className="flex items-center gap-3 text-sm">
                        <Tile state={state} letter={letter} />
                        {text}
                    </li>
                ))}
            </ul>

            <div className="mt-5 flex items-center gap-3 border-t border-game-line/50 pt-5 text-sm">
                <span
                    aria-hidden="true"
                    className="relative h-12 w-9 shrink-0 overflow-hidden rounded-lg border border-game-line"
                >
                    <span className="absolute inset-0 grid grid-cols-4 grid-rows-4 bg-game-canvas">
                        {exampleKey.map((state, index) => (
                            <span
                                key={index}
                                className={
                                    state ? fillClasses[state] : 'bg-game-key'
                                }
                            />
                        ))}
                    </span>
                    <span className="game-key-label absolute inset-0 flex items-center justify-center text-base font-bold text-game-key-text">
                        A
                    </span>
                </span>
                <span>
                    Each key has 16 small squares, one for each board. They show
                    the colour of that letter on each board.
                </span>
            </div>

            <ul className="mt-5 space-y-1.5 border-t border-game-line/50 pt-5 text-sm text-game-muted">
                <li>A solved board closes and shows its word.</li>
                <li>
                    <strong className="font-semibold text-game-text">
                        Daily:
                    </strong>{' '}
                    one puzzle each day, the same for all players.
                </li>
                <li>
                    <strong className="font-semibold text-game-text">
                        Free play:
                    </strong>{' '}
                    as many games as you want, with a leaderboard.
                </li>
            </ul>

            <button
                ref={confirmRef}
                onClick={onClose}
                className="mt-6 w-full rounded-xl bg-game-accent px-4 py-3.5 font-semibold text-game-canvas transition-colors hover:bg-game-accent/90"
            >
                Got it
            </button>
        </dialog>
    )
}
