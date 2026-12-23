import {
    lazy,
    Suspense,
    useState,
    useEffect,
    type CSSProperties,
    type ReactNode,
} from 'react'
import { emulate } from './config/firebase'
import LoadingScreen from './components/loading-screen'
import GameBoard from './components/game-board'
import Keyboard from './components/keyboard'
import Leaderboard from './components/leaderboard'
import { GameMessage } from './components/game-message'
import { SaveScoreModal } from './components/save-score-modal'
import { GameStats } from './components/game-stats'
import { ScreenFlash } from './components/screen-flash'
import { NewGameModal } from './components/new-game-modal'
import { ThemeMenu } from './components/theme-menu'
import { HowToPlayModal } from './components/how-to-play-modal'
import { SolveBurst } from './components/solve-burst'
import { useGame } from './hooks/use-game'
import { useKeyboardHandler } from './hooks/use-keyboard-handler'
import { getDailyStreak, isDailyFinished } from './utils/daily-progress'
import { clearPlayLink, getPlayLink, parsePlayLink } from './utils/play-link'
import { themes, getSeasonalTheme, type Theme } from './themes'

const Duel = lazy(() => import('./components/duel'))
const duelsEnabled = emulate || import.meta.env.VITE_ENABLE_DUELS === 'true'

const themeStorageKey = 'superwordle:theme:v1'
const helpStorageKey = 'superwordle:how-to-play:v1'

// New players get the rules the first time they start a game.
const needsHelp = () => {
    try {
        return !localStorage.getItem(helpStorageKey)
    } catch {
        // Storage is blocked, so do not show the rules on each start.
        return false
    }
}

export function App() {
    const [playLink, setPlayLink] = useState(() =>
        parsePlayLink(window.location.hash),
    )
    const [mode, setMode] = useState<'daily' | 'free-play' | 'duel' | null>(
        () =>
            duelsEnabled && /^#duel(?:=|$)/.test(window.location.hash)
                ? 'duel'
                : (playLink?.mode ?? null),
    )
    const [showHelp, setShowHelp] = useState(
        () => playLink !== null && needsHelp(),
    )
    const [selectedTheme, setSelectedTheme] = useState(() => {
        try {
            const savedId = localStorage.getItem(themeStorageKey)
            return themes.find((theme) => theme.id === savedId) ?? themes[0]
        } catch {
            return themes[0]
        }
    })
    const [currentSeasonalTheme, setCurrentSeasonalTheme] = useState(() =>
        getSeasonalTheme(),
    )
    const theme =
        selectedTheme.id === 'seasonal' ? currentSeasonalTheme : selectedTheme

    useEffect(() => {
        if (selectedTheme.id !== 'seasonal') return

        let midnightTimer: number
        const updateSeason = () => {
            const now = new Date()
            setCurrentSeasonalTheme(getSeasonalTheme(now))
            const midnight = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate() + 1,
            )
            window.clearTimeout(midnightTimer)
            midnightTimer = window.setTimeout(
                updateSeason,
                midnight.getTime() - now.getTime(),
            )
        }
        const handleVisibilityChange = () => {
            if (!document.hidden) updateSeason()
        }

        updateSeason()
        document.addEventListener('visibilitychange', handleVisibilityChange)
        return () => {
            window.clearTimeout(midnightTimer)
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange,
            )
        }
    }, [selectedTheme.id])

    const changeTheme = (nextTheme: Theme) => {
        setSelectedTheme(nextTheme)
        try {
            localStorage.setItem(themeStorageKey, nextTheme.id)
        } catch {
            // Keep theme switching available when storage is blocked.
        }
    }

    const startGame = (nextMode: 'daily' | 'free-play') => {
        setMode(nextMode)
        if (needsHelp()) setShowHelp(true)
    }

    const closeHelp = () => {
        setShowHelp(false)
        try {
            localStorage.setItem(helpStorageKey, '1')
        } catch {
            // The rules stay available from the help button.
        }
    }

    const streak = mode === null ? getDailyStreak() : 0
    const helpModal = showHelp && <HowToPlayModal onClose={closeHelp} />

    if (mode === 'duel')
        return (
            <Suspense fallback={<LoadingScreen theme={theme} />}>
                <Duel
                    theme={theme}
                    onExit={() => {
                        history.replaceState(
                            null,
                            '',
                            location.pathname + location.search,
                        )
                        setMode(null)
                    }}
                />
            </Suspense>
        )

    if (mode)
        return (
            <Game
                mode={mode}
                challengeSeed={
                    playLink?.mode === 'free-play' ? playLink.seed : null
                }
                theme={theme}
                selectedTheme={selectedTheme}
                onThemeChange={changeTheme}
                onBackToMenu={() => {
                    clearPlayLink()
                    setPlayLink(null)
                    setMode(null)
                }}
                onShowHelp={() => setShowHelp(true)}
                helpModal={helpModal}
            />
        )

    return (
        <main className="min-h-dvh flex items-center justify-center px-4 py-12 text-game-text relative classic-background">
            <div className="relative z-10 w-full max-w-3xl">
                <header className="mb-10 text-center sm:mb-12">
                    <img
                        src="/favicon.svg"
                        alt=""
                        width={48}
                        height={48}
                        className="mx-auto mb-5"
                    />
                    <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight">
                        <span className="text-game-correct">S</span>u
                        <span className="text-game-present">p</span>er
                        <span className="text-game-correct">w</span>ord
                        <span className="text-game-present">l</span>e
                    </h1>
                    <p className="mt-4 text-sm sm:text-base text-game-muted">
                        Solve 16 five-letter words at once in 21 guesses.
                    </p>
                </header>
                <div className="grid grid-cols-2 gap-3 sm:gap-6">
                    <button
                        onClick={() => startGame('daily')}
                        className="flex min-h-52 sm:min-h-64 flex-col items-center justify-center rounded-2xl border border-game-line bg-game-surface/80 p-4 sm:p-8 transition-colors hover:border-game-present hover:bg-game-surface"
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mb-6 h-12 w-12 text-game-present"
                        >
                            <rect x="3" y="5" width="18" height="16" rx="2" />
                            <path d="M16 3v4M8 3v4M3 11h18m-13 5h2m4 0h2" />
                        </svg>
                        <span className="text-2xl sm:text-3xl font-semibold tracking-tight">
                            Daily
                        </span>
                        <span className="mt-2 text-center text-xs text-game-muted sm:text-sm">
                            One puzzle each day, the same for all players
                        </span>
                        {streak > 0 && (
                            <span className="mt-3 rounded-full bg-game-present/15 px-3 py-1 text-xs font-semibold text-game-text">
                                {isDailyFinished()
                                    ? `${streak}-day streak`
                                    : `Play today to keep your ${streak}-day streak`}
                            </span>
                        )}
                    </button>
                    <button
                        onClick={() => startGame('free-play')}
                        className="flex min-h-52 sm:min-h-64 flex-col items-center justify-center rounded-2xl border border-game-line bg-game-surface/80 p-4 sm:p-8 transition-colors hover:border-game-correct hover:bg-game-surface"
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mb-6 h-12 w-12 text-game-correct"
                        >
                            <path d="M3 6h3c6 0 6 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-1 4-3m4-6c1-2 2-3 4-3h3m-4-4 4 4-4 4" />
                        </svg>
                        <span className="text-2xl sm:text-3xl font-semibold tracking-tight">
                            Free play
                        </span>
                        <span className="mt-2 text-center text-xs text-game-muted sm:text-sm">
                            Unlimited games with a leaderboard
                        </span>
                    </button>
                    {duelsEnabled && (
                        <button
                            onClick={() => {
                                history.replaceState(null, '', '#duel')
                                setMode('duel')
                            }}
                            className="col-span-2 flex items-center justify-center gap-5 rounded-2xl border border-game-line bg-game-surface/80 px-4 py-6 transition-colors hover:border-game-accent hover:bg-game-surface"
                        >
                            <span className="text-3xl font-semibold tracking-tight">
                                <span className="text-game-correct">1</span>v
                                <span className="text-game-present">1</span>
                            </span>
                            <span className="text-sm text-game-muted">
                                Find an opponent or invite a friend
                            </span>
                        </button>
                    )}
                </div>
                <p className="mx-auto mt-6 max-w-xl text-center text-sm text-game-muted">
                    Each guess counts for all 16 boards. Green letters are in
                    the correct place, yellow letters are in a different place.
                </p>
                <button
                    type="button"
                    onClick={() => setShowHelp(true)}
                    className="mx-auto mt-5 flex h-11 items-center gap-2 rounded-lg border border-game-line px-4 text-sm font-medium text-game-text transition-colors hover:bg-game-tile"
                >
                    <HelpIcon />
                    How to play
                </button>
                <p className="mt-6 text-center text-sm">
                    <a
                        href="/wordle-16-words/"
                        className="text-game-muted underline underline-offset-4 hover:text-game-text"
                    >
                        Strategy guide for 16-word puzzles
                    </a>
                </p>
            </div>
            {helpModal}
        </main>
    )
}

const HelpIcon = () => (
    <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
    >
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.3M12 17h.01" />
    </svg>
)

const Game = ({
    mode,
    challengeSeed,
    theme,
    selectedTheme,
    onThemeChange,
    onBackToMenu,
    onShowHelp,
    helpModal,
}: {
    mode: 'free-play' | 'daily'
    challengeSeed: number | null
    theme: Theme
    selectedTheme: Theme
    onThemeChange: (theme: Theme) => void
    onBackToMenu: () => void
    onShowHelp: () => void
    helpModal: ReactNode
}) => {
    const [showNewGame, setShowNewGame] = useState(false)
    const [showLeaderboard, setShowLeaderboard] = useState(false)
    const [showSaveScore, setShowSaveScore] = useState(false)
    const [hasPromptedSave, setHasPromptedSave] = useState(false)
    const [hasSavedScore, setHasSavedScore] = useState(false)
    const [isSaveBusy, setIsSaveBusy] = useState(false)
    const isHelpOpen = Boolean(helpModal)
    const {
        isLoading,
        restoredCompletedGame,
        dailyDate,
        puzzleSeed,
        isChallenge,
        gameState,
        usedLetters,
        letterBoardStatus,
        message,
        flashType,
        initializeGame,
        submitGuess,
        deleteLastLetter,
        addLetter,
        clearFlash,
    } = useGame(mode)

    useEffect(() => {
        initializeGame(challengeSeed)
    }, [])

    useEffect(() => {
        if (
            !isLoading &&
            !restoredCompletedGame &&
            gameState.gameStatus !== 'playing' &&
            !hasPromptedSave
        ) {
            setShowSaveScore(true)
            setHasPromptedSave(true)
        }
    }, [
        gameState.gameStatus,
        hasPromptedSave,
        isLoading,
        restoredCompletedGame,
    ])

    const startNewGame = async () => {
        setShowNewGame(false)
        setShowLeaderboard(false)
        setShowSaveScore(false)
        clearPlayLink()
        await initializeGame()
        setHasPromptedSave(false)
        setHasSavedScore(false)
    }

    const handleKeyPress = useKeyboardHandler(
        gameState.gameStatus,
        submitGuess,
        deleteLastLetter,
        addLetter,
        !isLoading &&
            !showNewGame &&
            !showLeaderboard &&
            !showSaveScore &&
            !isHelpOpen,
        mode === 'free-play' && !isLoading && !isSaveBusy && !isHelpOpen
            ? startNewGame
            : undefined,
    )

    const handleNewGame = () => {
        if (
            gameState.gameStatus === 'playing' &&
            gameState.guesses.length > 0
        ) {
            setShowNewGame(true)
        } else {
            startNewGame()
        }
    }

    if (isLoading) {
        return (
            <>
                <LoadingScreen theme={theme} />
                {helpModal}
            </>
        )
    }

    const Scene = theme.Scene
    const rootClass = theme.rootClassName ?? 'bg-black'
    const bottomPanelClass =
        theme.bottomPanelClassName ?? 'bg-black border-t border-gray-800'

    return (
        <div
            className={`h-dvh text-game-text flex flex-col overflow-hidden relative ${rootClass}`}
            style={
                {
                    // Scenes use these to react to the game: both go from 0 to 1.
                    '--solved': gameState.solvedBoards.size / 16,
                    '--spent': gameState.guesses.length / 21,
                } as CSSProperties
            }
        >
            {Scene && <Scene />}
            <main className="game-scroll flex-1 overflow-y-auto px-3 pt-7 pb-80 sm:px-6 sm:pt-10 relative">
                <header className="mx-auto mb-5 grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-b border-game-line/40 pb-5 sm:mb-6 sm:gap-x-6 sm:pb-6 md:grid-cols-[minmax(0,1fr)_auto_auto]">
                    <h1 className="text-xl sm:text-3xl font-semibold tracking-tight">
                        <button
                            type="button"
                            onClick={onBackToMenu}
                            onKeyDown={(event) => event.stopPropagation()}
                            aria-label="Superwordle — back to menu"
                            title="Back to menu"
                            className="flex cursor-pointer items-center gap-2.5 rounded-lg text-left sm:gap-4"
                        >
                            <img
                                src="/favicon.svg"
                                alt=""
                                width={44}
                                height={44}
                                className="h-8 w-8 shrink-0 sm:h-11 sm:w-11"
                            />
                            <span>
                                <span className="text-game-correct">S</span>u
                                <span className="text-game-present">p</span>er
                                <span className="text-game-correct">w</span>ord
                                <span className="text-game-present">l</span>e
                            </span>
                        </button>
                    </h1>
                    <div className="col-start-2 row-start-1 flex items-center gap-2 md:col-start-3">
                        <button
                            type="button"
                            onClick={onShowHelp}
                            onKeyDown={(event) => {
                                // Letters still go to the game while this
                                // button has focus.
                                if (event.key === 'Enter' || event.key === ' ')
                                    event.stopPropagation()
                            }}
                            aria-label="How to play"
                            title="How to play"
                            className="flex h-11 w-11 items-center justify-center rounded-lg border border-game-line/60 bg-game-surface text-game-text transition-colors hover:border-game-muted/50"
                        >
                            <HelpIcon />
                        </button>
                        <ThemeMenu
                            theme={selectedTheme}
                            onChange={onThemeChange}
                        />
                    </div>
                    <div
                        aria-label="Letter color guide"
                        className="col-span-2 flex items-center justify-center gap-4 text-[11px] text-game-muted md:col-span-1 md:col-start-2 md:row-start-1 md:border-r md:border-game-line/50 md:pr-6"
                    >
                        <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-game-correct" />
                            Correct
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-game-present" />
                            Present
                        </span>
                        <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-sm bg-game-absent border border-game-line" />
                            Absent
                        </span>
                    </div>
                </header>
                <GameMessage
                    message={
                        isChallenge && gameState.guesses.length === 0
                            ? 'A friend shared this puzzle with you. Can you beat their score?'
                            : message
                    }
                    onShowResult={
                        gameState.gameStatus !== 'playing'
                            ? () => setShowSaveScore(true)
                            : undefined
                    }
                />
                <GameBoard gameState={gameState} theme={theme} />
            </main>
            <div
                className={`fixed bottom-0 left-0 right-0 z-20 mx-auto w-full max-w-[720px] rounded-t-2xl p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:bottom-4 sm:w-[calc(100%-2rem)] sm:rounded-2xl sm:p-3 sm:pb-[max(0.75rem,env(safe-area-inset-bottom))] ${bottomPanelClass}`}
            >
                <GameStats
                    gameState={gameState}
                    onShowLeaderboard={
                        mode === 'free-play'
                            ? () => setShowLeaderboard(true)
                            : undefined
                    }
                    onNewGame={mode === 'free-play' ? handleNewGame : undefined}
                />
                <Keyboard
                    theme={theme}
                    onKeyPress={handleKeyPress}
                    usedLetters={usedLetters}
                    letterBoardStatus={letterBoardStatus}
                    solvedBoards={gameState.solvedBoards}
                />
            </div>

            <Leaderboard
                isOpen={showLeaderboard}
                onClose={() => setShowLeaderboard(false)}
            />

            <SaveScoreModal
                mode={mode}
                dailyDate={dailyDate}
                shareUrl={getPlayLink(mode, puzzleSeed)}
                canSave={
                    mode === 'free-play' &&
                    !isChallenge &&
                    gameState.gameStatus === 'won' &&
                    !hasSavedScore
                }
                isOpen={showSaveScore}
                onClose={() => setShowSaveScore(false)}
                onBusyChange={setIsSaveBusy}
                onSaveSuccess={() => {
                    setHasSavedScore(true)
                    setShowSaveScore(false)
                    setShowLeaderboard(true)
                }}
                gameState={gameState}
            />

            <SolveBurst
                theme={theme}
                solvedBoards={gameState.solvedBoards}
                guessCount={gameState.guesses.length}
            />
            <ScreenFlash type={flashType} onComplete={clearFlash} />
            {showNewGame && (
                <NewGameModal
                    onClose={() => setShowNewGame(false)}
                    onConfirm={startNewGame}
                />
            )}
            {helpModal}
        </div>
    )
}
