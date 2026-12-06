import type { CSSProperties } from 'react'

const pencil = '#6b6558'
const ink = '#3b62b8'
const handwriting = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive'

export const PaperScene = () => (
    <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
    >
        <svg
            className="absolute right-[5%] top-[9%] w-28 opacity-40 sm:w-36"
            viewBox="0 0 120 120"
            fill="none"
            stroke="#8a5a2b"
            strokeLinecap="round"
        >
            <circle cx="60" cy="60" r="44" strokeWidth="6" opacity="0.7" />
            <path d="M24 86A44 44 0 0 1 40 22" strokeWidth="9" opacity="0.5" />
            <circle cx="104" cy="104" r="3" fill="#8a5a2b" stroke="none" />
            <circle cx="112" cy="92" r="2" fill="#8a5a2b" stroke="none" />
        </svg>
        <svg
            className="absolute left-[3%] top-[14%] w-10 -rotate-12 opacity-70 sm:w-12"
            viewBox="0 0 50 120"
            fill="none"
            stroke="#8b939e"
            strokeWidth="4"
            strokeLinecap="round"
        >
            <path d="M14 34v54q0 16 12 16t12-16V24q0-14-11-14T16 24v58q0 8 8 8t8-8V34" />
        </svg>
        <svg
            className="scene-vignette-left absolute -left-4 bottom-4 w-60 sm:bottom-6 sm:left-12 sm:w-80"
            viewBox="0 0 320 300"
        >
            <g transform="rotate(-6 80 95)">
                <rect
                    x="20"
                    y="40"
                    width="124"
                    height="112"
                    fill="#fde68a"
                    stroke="#d6b84a"
                    strokeWidth="2"
                />
                <g
                    fontFamily={handwriting}
                    fontSize="19"
                    fill="#4a4436"
                    textAnchor="middle"
                >
                    <text x="82" y="78">
                        5 letters
                    </text>
                    <text x="82" y="106">
                        × 16 boards
                    </text>
                    <text x="82" y="134">
                        = fun?
                    </text>
                </g>
            </g>
            <path
                d="M200 174 190 82l8-16 8 16 2 92"
                fill="#f2c94c"
                stroke={pencil}
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <path d="m193 74 5-8 5 8" fill={pencil} />
            <path
                d="m226 174 10-104h12l-4 104"
                fill="#7da2e0"
                stroke={pencil}
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <path
                d="m246 174 24-84 12 4-20 80"
                fill="#e5eef8"
                stroke={pencil}
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <path
                d="m268 100 6 2m-9 10 6 2m-9 10 6 2m-9 10 6 2"
                stroke={pencil}
                strokeWidth="2"
            />
            <path
                d="M178 172h94l-10 108h-74Z"
                fill="#efeadd"
                stroke={pencil}
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <path
                d="M184 200h82m-80 26h78"
                stroke={pencil}
                strokeWidth="2"
                opacity="0.5"
            />
            <g transform="rotate(-12 90 264)">
                <rect
                    x="58"
                    y="250"
                    width="64"
                    height="28"
                    rx="5"
                    fill="#f2a6a0"
                    stroke={pencil}
                    strokeWidth="3"
                />
                <path d="M80 250v28" stroke={pencil} strokeWidth="3" />
            </g>
            <path
                d="M134 284q8-12 16-2t14-4"
                fill="none"
                stroke={pencil}
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
        <svg
            className="scene-vignette-right absolute -right-3 bottom-6 w-56 sm:bottom-10 sm:right-6 sm:w-72"
            viewBox="0 0 300 260"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path
                d="M24 132q60-96 112-44t-28 52q-44-8 24-84"
                stroke={ink}
                strokeWidth="2.5"
                strokeDasharray="6 8"
            />
            <path
                d="M168 62 284 28l-48 96-24-36Z"
                fill="#fffdf7"
                stroke={ink}
                strokeWidth="3"
            />
            <path d="M284 28 212 88l-6 34 30 2" stroke={ink} strokeWidth="3" />
            <text
                x="34"
                y="170"
                fontFamily={handwriting}
                fontSize="16"
                fill={pencil}
                stroke="none"
            >
                boards done:
            </text>
            {/* One box is ticked for each solved board. */}
            {Array.from({ length: 16 }, (_, i) => {
                const x = 36 + (i % 8) * 27
                const y = 184 + Math.floor(i / 8) * 30
                return (
                    <g key={i}>
                        <rect
                            x={x}
                            y={y}
                            width="18"
                            height="18"
                            rx="2"
                            stroke={pencil}
                            strokeWidth="2.5"
                        />
                        <path
                            className="scene-tick"
                            style={{ '--i': i } as CSSProperties}
                            d={`m${x + 3} ${y + 9} 5 6 11-15`}
                            stroke="#15803d"
                            strokeWidth="3.5"
                        />
                    </g>
                )
            })}
        </svg>
    </div>
)
