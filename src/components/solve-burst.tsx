import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { Theme } from '../themes'

const defaultColors = ['#4ade80', '#facc15', '#86efac', '#fde68a']

interface Burst {
    id: number
    x: number
    y: number
    count: number
}

// Throws the theme's particles from each board at the moment it is solved.
export const SolveBurst = ({
    theme,
    solvedBoards,
    guessCount,
}: {
    theme: Theme
    solvedBoards: Set<number>
    guessCount: number
}) => {
    const [bursts, setBursts] = useState<Burst[]>([])
    const previous = useRef({ solvedBoards, guessCount })
    const nextId = useRef(0)
    const timers = useRef<number[]>([])

    useEffect(() => {
        const before = previous.current
        previous.current = { solvedBoards, guessCount }
        // Only a new guess can solve a board. A restored or new game is not one.
        if (guessCount !== before.guessCount + 1) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            return

        const added: Burst[] = [...solvedBoards]
            .filter((index) => !before.solvedBoards.has(index))
            .flatMap((index) => {
                const rect = document
                    .querySelector(`[data-board="${index}"]`)
                    ?.getBoundingClientRect()
                if (!rect) return []
                // Keep the burst in view when the board is scrolled away.
                const y = Math.min(
                    Math.max(rect.top + rect.height / 2, 60),
                    window.innerHeight * 0.55,
                )
                return [
                    {
                        id: nextId.current++,
                        x: rect.left + rect.width / 2,
                        y,
                        count: 14,
                    },
                ]
            })
        if (solvedBoards.size === 16) {
            added.push(
                ...[0.2, 0.5, 0.8].map((position) => ({
                    id: nextId.current++,
                    x: window.innerWidth * position,
                    y: window.innerHeight * 0.35,
                    count: 28,
                })),
            )
        }
        if (added.length === 0) return

        setBursts((current) => [...current, ...added])
        const ids = new Set(added.map((burst) => burst.id))
        timers.current.push(
            window.setTimeout(
                () =>
                    setBursts((current) =>
                        current.filter((burst) => !ids.has(burst.id)),
                    ),
                1800,
            ),
        )
    }, [solvedBoards, guessCount])

    useEffect(() => {
        const pending = timers.current
        return () => pending.forEach((timer) => window.clearTimeout(timer))
    }, [])

    const { glyphs, colors = defaultColors } = theme.celebration ?? {}

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
            {bursts.flatMap((burst) =>
                Array.from({ length: burst.count }, (_, i) => {
                    // Deterministic spread, so a re-render does not move particles.
                    const seed = burst.id * 31 + i
                    const angle =
                        (i / burst.count) * Math.PI * 2 + (seed % 7) * 0.13
                    const distance =
                        (burst.count > 14 ? 110 : 55) + ((seed * 37) % 90)
                    const size = 7 + ((seed * 13) % 8)
                    const style = {
                        left: burst.x,
                        top: burst.y,
                        width: glyphs ? undefined : size,
                        height: glyphs ? undefined : size * 0.6,
                        fontSize: glyphs ? size + 8 : undefined,
                        color: colors[seed % colors.length],
                        backgroundColor: glyphs
                            ? undefined
                            : colors[seed % colors.length],
                        '--dx': `${Math.cos(angle) * distance}px`,
                        '--dy': `${Math.sin(angle) * distance + 40}px`,
                        '--spin': `${(seed % 2 ? 1 : -1) * (120 + ((seed * 41) % 300))}deg`,
                        animationDuration: `${900 + ((seed * 53) % 700)}ms`,
                    } as CSSProperties
                    return (
                        <span
                            key={`${burst.id}-${i}`}
                            className="burst-particle"
                            style={style}
                        >
                            {glyphs?.[seed % glyphs.length]}
                        </span>
                    )
                }),
            )}
        </div>
    )
}
