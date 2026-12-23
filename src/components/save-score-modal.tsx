import { useState, useEffect, useMemo } from 'react'
import {
    computeScore,
    getScoreStanding,
    saveScore,
} from '../services/leaderboard'
import { trackEvent } from '../services/analytics'
import { GameState, ScoreStanding } from '../types/game'
import { getDailyStreak } from '../utils/daily-progress'
import { getIqComment, getLossComment } from '../utils/iq-comments'

interface SaveScoreModalProps {
    mode: 'free-play' | 'daily'
    // UTC date of the daily puzzle, such as 2026-12-06.
    dailyDate: string | null
    shareUrl: string
    // False for daily games, challenges, lost games and games that are already
    // saved.
    canSave: boolean
    isOpen: boolean
    onClose: () => void
    onBusyChange: (isBusy: boolean) => void
    onSaveSuccess: () => void
    gameState: GameState
}

export const SaveScoreModal = ({
    mode,
    dailyDate,
    shareUrl,
    canSave,
    isOpen,
    onClose,
    onBusyChange,
    onSaveSuccess,
    gameState,
}: SaveScoreModalProps) => {
    const [playerName, setPlayerName] = useState('')
    const [isSaving, setIsSaving] = useState(false)
    const [isSharing, setIsSharing] = useState(false)
    const isBusy = isSaving || isSharing
    const [error, setError] = useState('')
    const [shareMessage, setShareMessage] = useState('')
    const [shareAnimationId, setShareAnimationId] = useState(0)
    const [standing, setStanding] = useState<ScoreStanding | null>(null)
    const [iqComment, setIqComment] = useState('')

    const timeSeconds =
        gameState.endTime && gameState.startTime
            ? Math.floor((gameState.endTime - gameState.startTime) / 1000)
            : 0
    const attempts = gameState.guesses.length
    const isWin = isOpen && gameState.gameStatus === 'won' && timeSeconds > 0
    const isLoss = isOpen && gameState.gameStatus === 'lost'
    const hasResult = (isWin || isLoss) && timeSeconds > 0
    const solvedCount = gameState.solvedBoards.size
    const unsolvedBoards = gameState.targetWords.length - solvedCount
    const lossComment = useMemo(
        () => (isLoss ? getLossComment(solvedCount) : ''),
        [isLoss, solvedCount],
    )

    useEffect(() => {
        if (!hasResult) return

        let isCurrent = true
        setStanding(null)
        getScoreStanding({ attempts, timeSeconds, unsolvedBoards }).then(
            (result) => {
                if (!isCurrent) return
                setStanding(result)
                setIqComment(result ? getIqComment(result.iq) : '')
            },
        )
        return () => {
            isCurrent = false
        }
    }, [hasResult, attempts, timeSeconds, unsolvedBoards])

    useEffect(() => {
        if (!shareMessage) return

        const timeout = setTimeout(() => setShareMessage(''), 2400)
        return () => clearTimeout(timeout)
    }, [shareMessage, shareAnimationId])

    useEffect(() => {
        onBusyChange(isBusy)
    }, [isBusy, onBusyChange])

    useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && isOpen && !isBusy) {
                onClose()
            }
        }

        if (isOpen) {
            document.addEventListener('keydown', handleEscKey)
            return () => {
                document.removeEventListener('keydown', handleEscKey)
            }
        }
    }, [isOpen, onClose, isBusy])

    if (
        !isOpen ||
        gameState.gameStatus === 'playing' ||
        !gameState.endTime ||
        !gameState.startTime
    )
        return null

    const score = computeScore({ attempts, timeSeconds, unsolvedBoards })
    const minutes = Math.floor(timeSeconds / 60)
    const seconds = timeSeconds % 60
    const streak = mode === 'daily' ? getDailyStreak() : 0

    const handleShare = async () => {
        setIsSharing(true)
        setError('')
        setShareMessage('')

        try {
            const grid = Array.from({ length: 4 }, (_, row) =>
                Array.from({ length: 4 }, (_, column) =>
                    gameState.solvedBoards.has(row * 4 + column) ? '🟩' : '⬛',
                ).join(''),
            ).join('\n')
            const text = [
                mode === 'daily'
                    ? `Superwordle - Daily ${dailyDate ?? ''}`.trim()
                    : 'Superwordle - Free play',
                `Guesses: ${gameState.guesses.length}/21 · Solved: ${gameState.solvedBoards.size}/${gameState.targetWords.length}`,
                `Time: ${minutes}:${seconds.toString().padStart(2, '0')}`,
                `Score: ${score}`,
                ...(streak > 1 ? [`Streak: ${streak} days`] : []),
                ...(standing
                    ? [
                          `Better than: ${Math.floor(standing.percentile * 100)}%`,
                          `Superwordle IQ: ${standing.iq}`,
                      ]
                    : []),
                '',
                grid,
                '',
                mode === 'daily'
                    ? 'Play the same puzzle today:'
                    : 'Can you beat me? Play the same 16 words:',
                shareUrl,
            ].join('\n')
            if (navigator.share) {
                await navigator.share({ text })
            } else {
                await navigator.clipboard.writeText(text)
                setShareMessage('Copied to clipboard!')
                setShareAnimationId((previous) => previous + 1)
            }
            trackEvent('share_result', { mode })
        } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') return
            setError('Failed to share result. Please try again.')
            console.error('Error sharing result:', err)
        } finally {
            setIsSharing(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!canSave) {
            await handleShare()
            return
        }

        if (!playerName.trim()) {
            setError('Please enter your name')
            return
        }

        setIsSaving(true)
        setError('')
        setShareMessage('')

        try {
            await saveScore({
                playerName: playerName.trim(),
                attempts: gameState.guesses.length,
                timeSeconds,
                completedAt: new Date(gameState.endTime!),
                targetWords: gameState.targetWords,
            })

            onSaveSuccess()
        } catch (err) {
            setError('Failed to save score. Please try again.')
            console.error('Error submitting result:', err)
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <form
                onSubmit={handleSubmit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="save-score-title"
                className="relative flex flex-col overflow-hidden bg-gradient-to-br from-game-accent/[0.06] via-game-surface to-game-surface bg-game-surface border border-game-line/80 rounded-3xl max-w-2xl w-full max-h-[90dvh] shadow-[0_24px_100px_rgba(0,0,0,0.6)]"
            >
                {/* Only the result scrolls, so the buttons stay in view. */}
                <div className="game-scroll min-h-0 overflow-y-auto px-6 pt-6 sm:px-10 sm:pt-10">
                    <div className="flex justify-between items-center gap-3 mb-5 sm:mb-10">
                        <span className="rounded-full border border-game-line/60 bg-game-canvas/30 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-game-muted">
                            {mode === 'daily' ? 'Daily' : 'Free play'}
                        </span>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isBusy}
                            aria-label="Close result"
                            className="h-10 w-10 shrink-0 rounded-full text-game-muted hover:bg-game-tile hover:text-game-text text-2xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            ×
                        </button>
                    </div>
                    <div className="flex flex-col-reverse sm:flex-row items-center sm:justify-between gap-5 sm:gap-7 mb-6 sm:mb-10">
                        <h2
                            id="save-score-title"
                            className="text-center sm:text-left font-normal text-game-muted"
                        >
                            <span className="block text-base">You solved</span>
                            <span className="mt-2 block text-3xl sm:text-4xl font-semibold tracking-tight text-game-text">
                                <span className="text-game-accent">
                                    {gameState.solvedBoards.size}
                                </span>{' '}
                                <span className="text-lg sm:text-xl font-normal text-game-muted">
                                    out of
                                </span>{' '}
                                {gameState.targetWords.length}{' '}
                                <span className="text-lg sm:text-xl font-normal">
                                    boards
                                </span>
                            </span>
                            <span className="mt-4 block text-base leading-relaxed">
                                in{' '}
                                <span className="font-semibold tabular-nums text-game-text">
                                    {gameState.guesses.length}
                                </span>{' '}
                                guesses and{' '}
                                <span className="font-semibold tabular-nums text-game-text">
                                    {minutes}:
                                    {seconds.toString().padStart(2, '0')}
                                </span>
                                !
                            </span>
                        </h2>
                        <div
                            aria-hidden="true"
                            className="grid grid-cols-4 gap-1.5 shrink-0 rounded-2xl border border-game-line/40 bg-game-canvas/30 p-3"
                        >
                            {gameState.targetWords.map((_, index) => (
                                <span
                                    key={index}
                                    className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-md border text-[10px] font-medium tabular-nums ${
                                        gameState.solvedBoards.has(index)
                                            ? 'border-game-correct/60 bg-game-correct/20 text-game-accent'
                                            : 'border-game-line/60 bg-game-absent text-white/70'
                                    }`}
                                >
                                    {index + 1}
                                </span>
                            ))}
                        </div>
                    </div>
                    {hasResult && (
                        <div className="grid grid-cols-3 gap-3 mb-4">
                            {[
                                { label: 'Score', value: score },
                                {
                                    label: 'Better than',
                                    value: standing
                                        ? `${Math.floor(standing.percentile * 100)}%`
                                        : '—',
                                },
                                {
                                    label: 'Superwordle IQ',
                                    value: standing ? standing.iq : '—',
                                },
                            ].map(({ label, value }) => (
                                <div
                                    key={label}
                                    className="rounded-2xl border border-game-line/40 bg-game-canvas/30 px-1.5 py-4 text-center sm:px-3"
                                >
                                    <span className="block text-[10px] font-medium uppercase tracking-[0.08em] text-game-muted sm:text-[11px] sm:tracking-[0.16em]">
                                        {label}
                                    </span>
                                    <span className="mt-2 block text-2xl sm:text-3xl font-semibold tabular-nums text-game-text">
                                        {value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                    {isLoss && (
                        <div className="mb-4">
                            <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-game-muted">
                                Missed words
                            </p>
                            <ul className="flex flex-wrap gap-2">
                                {gameState.targetWords.map((word, index) =>
                                    gameState.solvedBoards.has(index) ? null : (
                                        <li
                                            key={index}
                                            className="rounded-md border border-game-danger/40 bg-game-danger/10 px-2 py-1 text-sm font-semibold uppercase tracking-wider text-game-danger"
                                        >
                                            <span className="mr-1.5 text-[10px] font-medium tabular-nums text-game-danger/60">
                                                {index + 1}
                                            </span>
                                            {word}
                                        </li>
                                    ),
                                )}
                            </ul>
                        </div>
                    )}
                    {isLoss && (
                        <p className="mb-8 sm:mb-10 text-center text-sm italic text-game-muted">
                            {lossComment}
                        </p>
                    )}
                    {isWin && (
                        <p className="mb-8 sm:mb-10 min-h-10 text-center text-sm italic text-game-muted">
                            {standing && iqComment}
                        </p>
                    )}
                </div>
                <div className="shrink-0 border-t border-game-line/60 px-6 pb-6 pt-5 sm:px-10 sm:pb-10 sm:pt-8">
                    {error && (
                        <p
                            role="alert"
                            className="mb-4 text-sm text-game-danger"
                        >
                            {error}
                        </p>
                    )}
                    {mode === 'daily' && (
                        <p className="mb-4 text-center text-sm text-game-muted">
                            {streak > 0 && (
                                <strong className="font-semibold text-game-text">
                                    {streak}-day streak.{' '}
                                </strong>
                            )}
                            A new puzzle comes at midnight UTC.
                        </p>
                    )}
                    {canSave && (
                        <div className="mb-3 flex gap-3">
                            <input
                                type="text"
                                id="playerName"
                                aria-label="Your name for the leaderboard"
                                value={playerName}
                                onChange={(e) => setPlayerName(e.target.value)}
                                className="min-w-0 flex-1 px-4 py-4 bg-game-canvas/60 border border-game-line text-game-text rounded-xl placeholder:text-game-muted focus:outline-none focus:ring-2 focus:ring-game-accent"
                                placeholder="Your name"
                                maxLength={50}
                                disabled={isBusy}
                            />
                            <button
                                type="submit"
                                disabled={isBusy}
                                className="shrink-0 bg-game-accent text-game-canvas font-semibold px-5 py-4 rounded-xl hover:bg-game-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSaving ? 'Saving...' : 'Save Score'}
                            </button>
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="relative min-w-0">
                            <div
                                role="status"
                                aria-live="polite"
                                className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-3 -translate-x-1/2"
                            >
                                {shareMessage && (
                                    <span
                                        key={shareAnimationId}
                                        className="share-copy-pop relative flex items-center gap-2 whitespace-nowrap rounded-full bg-game-accent px-4 py-2 text-sm font-semibold text-game-canvas shadow-lg shadow-black/30"
                                    >
                                        <svg
                                            aria-hidden="true"
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="m5 12 4 4L19 6" />
                                        </svg>
                                        {shareMessage}
                                        <span
                                            aria-hidden="true"
                                            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-game-accent"
                                        />
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={handleShare}
                                disabled={isBusy}
                                className="w-full bg-game-accent text-game-canvas font-semibold px-4 py-4 rounded-xl hover:bg-game-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSharing ? 'Sharing...' : 'Share'}
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isBusy}
                            className="border border-game-line bg-transparent text-game-text px-4 py-4 rounded-xl hover:bg-game-tile transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </form>
        </div>
    )
}
