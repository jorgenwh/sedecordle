interface GameMessageProps {
    message: string
    // Shown after the game ends, to open the result again.
    onShowResult?: () => void
}

export const GameMessage = ({ message, onShowResult }: GameMessageProps) => {
    if (!message) return null

    return (
        <div
            role="status"
            className="mb-5 mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-4 gap-y-3 rounded-xl border border-game-line bg-game-surface p-4 text-center text-sm text-game-text"
        >
            {message}
            {onShowResult && (
                <button
                    onClick={onShowResult}
                    onKeyDown={(event) => event.stopPropagation()}
                    className="flex h-10 items-center gap-2 rounded-lg bg-game-accent px-4 text-sm font-semibold text-game-canvas transition-colors hover:bg-game-accent/90"
                >
                    <svg
                        aria-hidden="true"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M12 15V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
                    </svg>
                    Result and share
                </button>
            )}
        </div>
    )
}
