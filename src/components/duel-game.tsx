import { useMemo, useState } from 'react'
import { BOARDS, LIMIT, type Progress, type DuelView } from '../../shared/duel'
import type { DuelSession } from '../hooks/use-duel'
import { useKeyboardHandler } from '../hooks/use-keyboard-handler'
import type { Theme } from '../themes'
import { isValidWord } from '../utils/words'
import { statusesForRows } from '../utils/letter-status'
import { Boards } from './game-board'
import Keyboard from './keyboard'
import { SolveBurst } from './solve-burst'

const Tracker = ({ player, label }: { player: Progress; label: string }) => (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <div className="grid shrink-0 grid-cols-4 gap-0.5" aria-hidden="true">
            {Array.from({ length: BOARDS }, (_, i) => (
                <span
                    key={i}
                    className={`w-2 h-2 rounded-sm transition-colors duration-500 ${player.solved.includes(i) ? 'bg-game-correct' : 'bg-game-line'}`}
                />
            ))}
        </div>
        <div className="min-w-0">
            <p className="truncate text-sm font-semibold sm:text-base">
                {label}
            </p>
            <p className="text-[11px] sm:text-xs text-game-muted tabular-nums">
                {player.solved.length}/{BOARDS} solved · {player.attempts}/
                {LIMIT} guesses
            </p>
        </div>
    </div>
)

interface Props {
    theme: Theme
    view: DuelView
    other: Progress
    session: DuelSession
}

export const DuelGame = ({ theme, view, other, session }: Props) => {
    const { me, rows, deadline, start } = view
    const { now, send, busy, error, reconnecting } = session
    const [invalid, setInvalid] = useState(false)
    const [draft, setDraft] = useState({ word: '', index: me.attempts })
    // The opponent can see our move before our own listener catches up.
    // Start collecting the next word immediately, keyed to its guess number.
    const currentGuess = draft.index >= me.attempts ? draft.word : ''
    const update = (word: string) => {
        setInvalid(false)
        session.clearError()
        setDraft({ word, index: Math.max(draft.index, me.attempts) })
    }
    const solvedBoards = useMemo(() => new Set(me.solved), [me.solved])
    const statuses = useMemo(() => statusesForRows(rows), [rows])
    const remaining = Math.max(0, Math.ceil((deadline - now) / 1000))
    const active = me.endedMs === null && now >= start && remaining > 0
    const handleKey = useKeyboardHandler(
        'playing',
        () => {
            if (busy || currentGuess.length !== 5) return
            if (!isValidWord(currentGuess)) return setInvalid(true)
            setDraft({ word: '', index: me.attempts + 1 })
            send({
                action: 'guess',
                word: currentGuess,
                index: me.attempts,
            }).then((ok) => {
                if (!ok) setDraft({ word: currentGuess, index: me.attempts })
            })
        },
        () => update(currentGuess.slice(0, -1)),
        (letter) => update((currentGuess + letter).slice(0, 5)),
        active,
    )
    const Scene = theme.Scene
    const message =
        remaining === 0
            ? 'Checking results…'
            : me.endedMs !== null
              ? 'Waiting for your opponent'
              : other.solved.length === BOARDS
                ? 'Time left to catch up'
                : other.endedMs !== null
                  ? 'Opponent out of guesses'
                  : 'Time left'
    return (
        <div
            className={`relative flex flex-col h-dvh overflow-hidden text-game-text ${theme.rootClassName ?? 'bg-black'}`}
        >
            {Scene && <Scene />}
            <header className="relative border-b border-game-line bg-game-surface/90 p-3">
                <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 md:grid-cols-[1fr_1fr_auto]">
                    <Tracker player={me} label="You" />
                    <Tracker player={other} label={other.name} />
                    <div className="col-span-2 md:col-span-1 flex items-center gap-3 justify-between">
                        <span
                            className={`text-sm tabular-nums ${remaining <= 30 || other.solved.length === BOARDS ? 'text-game-present' : 'text-game-muted'}`}
                        >
                            {message}{' '}
                            <strong>
                                {Math.floor(remaining / 60)}:
                                {String(remaining % 60).padStart(2, '0')}
                            </strong>
                        </span>
                        <button
                            className="rounded-lg border border-game-line px-3 py-1.5 text-sm hover:border-game-danger"
                            disabled={busy}
                            onKeyDown={(event) => event.stopPropagation()}
                            onClick={() => {
                                if (confirm('Leave this match? You will lose.'))
                                    send({ action: 'leave' })
                            }}
                        >
                            Forfeit
                        </button>
                    </div>
                </div>
                {(invalid || error || reconnecting || busy) && (
                    <p
                        role="alert"
                        className="absolute z-10 top-full left-1/2 -translate-x-1/2 rounded-b-lg bg-game-surface px-4 py-1 text-center text-game-present text-sm"
                    >
                        {invalid
                            ? 'Word not in list.'
                            : error ||
                              (reconnecting ? 'Reconnecting…' : 'Sending…')}
                    </p>
                )}
            </header>
            {now < start ? (
                <div className="relative m-auto text-center">
                    <h1 className="text-xl">Match starts in</h1>
                    <p className="font-semibold text-7xl text-game-accent">
                        {Math.ceil((start - now) / 1000)}
                    </p>
                </div>
            ) : (
                <>
                    <main className="relative game-scroll flex-1 overflow-y-auto px-3 py-4">
                        <Boards
                            rows={rows}
                            currentGuess={currentGuess}
                            solvedBoards={solvedBoards}
                            theme={theme}
                        />
                    </main>
                    {active && (
                        <div
                            className={`relative mx-auto w-full max-w-[720px] rounded-t-2xl px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] ${theme.bottomPanelClassName ?? 'bg-black'}`}
                        >
                            <Keyboard
                                theme={theme}
                                onKeyPress={handleKey}
                                {...statuses}
                                solvedBoards={solvedBoards}
                            />
                        </div>
                    )}
                    <SolveBurst
                        theme={theme}
                        solvedBoards={solvedBoards}
                        guessCount={me.attempts}
                    />
                </>
            )}
        </div>
    )
}
