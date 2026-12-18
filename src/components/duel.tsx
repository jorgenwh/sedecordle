import { useEffect, useState } from 'react'
import {
    adjusted,
    BOARDS,
    bonus,
    BONUS_MS,
    LIMIT,
    type DuelView,
    type Progress,
} from '../../shared/duel'
import { useDuel, type DuelSession } from '../hooks/use-duel'
import type { Theme } from '../themes'
import { DuelGame } from './duel-game'

const primary =
    'rounded-xl bg-game-correct-fill text-white px-5 py-3 font-semibold hover:brightness-110 disabled:opacity-60'
const secondary =
    'rounded-xl border border-game-line px-5 py-3 hover:border-game-muted disabled:opacity-60'
const input =
    'w-full rounded-xl bg-game-canvas px-4 py-3 border border-game-line focus:outline-game-accent'
const title = 'text-3xl font-semibold tracking-tight'
const muted = 'text-sm text-game-muted'
const inviteFromUrl = () => location.hash.match(/^#duel=(.+)$/)?.[1]

const Lobby = ({
    session,
    onExit,
}: {
    session: DuelSession
    onExit: () => void
}) => {
    const [invite, setInvite] = useState(inviteFromUrl)
    const [name, setName] = useState(() => {
        try {
            return localStorage.getItem('superwordle:name') ?? ''
        } catch {
            return ''
        }
    })
    const { send, busy } = session
    const enter = (action: 'create' | 'join' | 'find') => {
        try {
            localStorage.setItem('superwordle:name', name.trim())
        } catch {
            /* Storage is optional. */
        }
        send({ action, name, invite })
    }
    return (
        <>
            <h1 className={title}>
                {invite ? 'Join a private match' : 'Play 1v1'}
            </h1>
            <p className={muted}>
                Solve the same {BOARDS} words in {LIMIT} guesses. You have 10
                minutes. Each unused guess takes {BONUS_MS / 1000} seconds off
                your finish time. The lowest adjusted time wins.
            </p>
            <label className="grid gap-2 text-left font-medium">
                Your name
                <input
                    className={input}
                    autoComplete="nickname"
                    value={name}
                    maxLength={20}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter a nickname"
                />
            </label>
            <p className={muted}>
                Use a nickname. Anyone with the room link can inspect both
                players’ names and guesses.
            </p>
            {invite ? (
                <>
                    <button
                        className={primary}
                        disabled={busy || !name.trim()}
                        onClick={() => enter('join')}
                    >
                        Join match
                    </button>
                    <button
                        className={secondary}
                        onClick={() => {
                            history.replaceState(null, '', '#duel')
                            session.clearError()
                            setInvite(undefined)
                        }}
                    >
                        Other matches
                    </button>
                </>
            ) : (
                <>
                    <button
                        className={primary}
                        disabled={busy || !name.trim()}
                        onClick={() => enter('find')}
                    >
                        Find opponent
                    </button>
                    <button
                        className={secondary}
                        disabled={busy || !name.trim()}
                        onClick={() => enter('create')}
                    >
                        Challenge a friend
                    </button>
                </>
            )}
            <details className={muted}>
                <summary className="cursor-pointer">More rules</summary>
                <p className="mt-2">
                    If neither player finishes, most boards solved wins. Ties go
                    to fewer guesses, then to the first player to reach that
                    count. An exact tie is a draw.
                </p>
                <p className="mt-2">
                    After the first finish, the clock shows the time left to win
                    or draw. Each extra guess can cost you a minute.
                </p>
                <p className="mt-2">
                    Keep the match open. The clock runs while you are away. You
                    have 30 seconds to reconnect.
                </p>
            </details>
            <button disabled={busy} className={muted} onClick={onExit}>
                Back to menu
            </button>
        </>
    )
}

const Invitation = ({ id }: { id: string }) => {
    const link = location.origin + location.pathname + '#duel=' + id
    const [label, setLabel] = useState('Copy link')
    return (
        <>
            <p className={muted}>
                Send this link to a friend. Keep the room open while you wait.
            </p>
            <input
                aria-label="Invite link"
                readOnly
                value={link}
                onFocus={(e) => e.target.select()}
                className={input}
            />
            <button
                className={primary}
                onClick={async () => {
                    try {
                        await navigator.clipboard.writeText(link)
                        setLabel('Link copied')
                    } catch {
                        setLabel('Select the link and copy it')
                    }
                }}
            >
                {label}
            </button>
        </>
    )
}

const formatTime = (ms: number) =>
    (ms < 0 ? '−' : '') + (Math.abs(ms) / 1000).toFixed(3) + ' s'

const Results = ({
    view,
    other,
    session,
}: {
    view: DuelView
    other: Progress
    session: DuelSession
}) => {
    const { result, me } = view
    if (!result) return null
    const words = [view.rows.map((row) => row.word), result.opponentWords]
    const remaining = Math.ceil((view.deadline - session.now) / 1000)
    const canRematch = remaining > 0 && result.canRematch
    return (
        <>
            <h1 className={title}>
                {
                    { win: 'You won!', loss: 'You lost', draw: 'Draw' }[
                        result.outcome
                    ]
                }
            </h1>
            <p className={muted}>
                {
                    {
                        time: 'Time is up',
                        disconnect: 'Connection lost',
                        forfeit: 'Your opponent left',
                        score: 'Match complete',
                    }[result.reason]
                }{' '}
                · {formatTime(result.elapsedMs)}
            </p>
            <div className="grid grid-cols-[auto_1fr_1fr] gap-x-2 gap-y-2 text-right text-sm tabular-nums">
                <span />
                <strong>You</strong>
                <strong className="truncate">{other.name}</strong>
                {(
                    [
                        ['Solved', (p) => p.solved.length + '/' + BOARDS],
                        ['Guesses', (p) => p.attempts],
                        [
                            'Last solve',
                            (p) =>
                                p.solved.length ? formatTime(p.reachedMs) : '—',
                        ],
                        [
                            'Bonus',
                            (p) =>
                                p.solved.length === BOARDS
                                    ? bonus(p) / 1000 + ' s'
                                    : '—',
                        ],
                        [
                            'Adjusted',
                            (p) =>
                                p.solved.length === BOARDS
                                    ? formatTime(adjusted(p))
                                    : '—',
                        ],
                    ] as [string, (p: Progress) => string | number][]
                ).map(([label, value]) => (
                    <div key={label} className="contents">
                        <span className="text-left text-game-muted">
                            {label}
                        </span>
                        <span>{value(me)}</span>
                        <span>{value(other)}</span>
                    </div>
                ))}
            </div>
            <details>
                <summary className="cursor-pointer text-game-accent">
                    Compare guesses
                </summary>
                <div className="grid grid-cols-2 gap-3 my-3">
                    {words.map((list, i) => (
                        <ol
                            key={i}
                            className="list-decimal list-inside font-mono text-sm"
                            aria-label={i ? other.name : 'You'}
                        >
                            {list.map((word, n) => (
                                <li
                                    key={n}
                                    className={
                                        result.answers.includes(word)
                                            ? 'text-game-correct'
                                            : ''
                                    }
                                >
                                    {word}
                                </li>
                            ))}
                        </ol>
                    ))}
                </div>
                <p className={muted}>Answers in board order</p>
                <div className="grid grid-cols-4 gap-1 font-mono my-2">
                    {result.answers.map((word) => (
                        <span key={word}>{word}</span>
                    ))}
                </div>
            </details>
            {canRematch && (
                <button
                    className={primary}
                    disabled={me.rematch || session.busy}
                    onClick={() => session.send({ action: 'rematch' })}
                >
                    {me.rematch
                        ? 'Waiting for opponent'
                        : other.rematch
                          ? 'Accept rematch'
                          : 'Rematch'}{' '}
                    · {remaining}s
                </button>
            )}
        </>
    )
}

const Duel = ({ theme, onExit }: { theme: Theme; onExit: () => void }) => {
    const session = useDuel()
    const { view, busy, now, send, failed, error, reconnecting } = session
    useEffect(() => {
        if (view && inviteFromUrl() === view.id)
            history.replaceState(null, '', '#duel')
    }, [view])

    if (view?.phase === 'playing' && view.opponent && !failed)
        return (
            <DuelGame
                key={view.id + view.round}
                session={session}
                view={view}
                other={view.opponent}
                theme={theme}
            />
        )

    return (
        <main className="min-h-dvh classic-background text-game-text flex items-center justify-center p-4">
            <section className="grid grid-cols-1 gap-4 w-full max-w-md rounded-2xl border border-game-line bg-game-surface p-5 sm:p-8 text-center">
                <div className="flex items-center justify-center gap-2 font-semibold">
                    <img src="/favicon.svg" alt="" width={28} />
                    Superwordle <span className="text-game-accent">1v1</span>
                </div>
                {failed ? (
                    <>
                        <p role="alert">
                            Could not connect to the match server.
                        </p>
                        <button
                            className={primary}
                            onClick={() => location.reload()}
                        >
                            Try again
                        </button>
                        <button onClick={onExit}>Back to menu</button>
                    </>
                ) : view === undefined ? (
                    <p>Connecting…</p>
                ) : view === null ? (
                    <Lobby session={session} onExit={onExit} />
                ) : (
                    <>
                        {view.phase === 'closed' && (
                            <h1 className={title}>Room closed</h1>
                        )}
                        {view.phase === 'waiting' && (
                            <>
                                {view.opponent ? (
                                    <>
                                        <h1 className={title + ' break-all'}>
                                            You vs {view.opponent.name}
                                        </h1>
                                        <p className={muted}>
                                            {view.opponent.ready
                                                ? 'Your opponent is ready.'
                                                : 'Your opponent is here.'}{' '}
                                            The countdown starts when both
                                            players are ready.
                                        </p>
                                        <button
                                            disabled={busy || view.me.ready}
                                            className={primary}
                                            onClick={() =>
                                                send({ action: 'ready' })
                                            }
                                        >
                                            {view.me.ready
                                                ? 'Waiting for opponent'
                                                : 'Ready'}
                                        </button>
                                    </>
                                ) : view.kind === 'private' ? (
                                    <Invitation id={view.id} />
                                ) : (
                                    <h1 className={title}>
                                        Finding an opponent…
                                    </h1>
                                )}
                                <p className={muted}>
                                    Room closes in{' '}
                                    {Math.max(
                                        0,
                                        Math.ceil((view.deadline - now) / 1000),
                                    )}
                                    s
                                </p>
                            </>
                        )}
                        {view.result && view.opponent && (
                            <Results
                                view={view}
                                other={view.opponent}
                                session={session}
                            />
                        )}
                        <button
                            className={secondary}
                            disabled={busy}
                            onClick={() => send({ action: 'leave' })}
                        >
                            {view.phase === 'waiting'
                                ? 'Cancel'
                                : 'Back to lobby'}
                        </button>
                    </>
                )}
                {(error || reconnecting) && (
                    <p role="alert" className="text-game-present">
                        {error || 'Reconnecting…'}
                    </p>
                )}
            </section>
        </main>
    )
}

export default Duel
