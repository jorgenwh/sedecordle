import { Ambient } from './ambient'

const lineProps = {
    fontFamily: 'monospace',
    fontSize: 12,
    fill: '#4ade80',
}

export const TerminalScene = () => (
    <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
    >
        <Ambient
            count={44}
            motion="drop"
            glyphs={['A', 'E', 'I', 'O', 'U', '0', '1', '?', 'Y', '#']}
            colors={['#4ade8066', '#22c55e55', '#86efac40']}
            size={[11, 18]}
            duration={[7, 16]}
        />
        <svg
            className="scene-vignette-left absolute -left-4 bottom-4 w-56 sm:bottom-6 sm:left-4 sm:w-72"
            viewBox="0 0 300 300"
        >
            <path d="M0 282h300" stroke="#1f6b3a" strokeWidth="4" />
            <path
                d="M110 200h60l10 32H100Z"
                fill="#0c2415"
                stroke="#2f9e57"
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <rect
                x="40"
                y="40"
                width="200"
                height="164"
                rx="14"
                fill="#0c2415"
                stroke="#2f9e57"
                strokeWidth="4"
            />
            <rect
                x="58"
                y="56"
                width="164"
                height="116"
                rx="8"
                fill="#031207"
                stroke="#1f6b3a"
                strokeWidth="2"
            />
            <text x="70" y="82" {...lineProps}>
                &gt; guess CRANE
            </text>
            <text x="70" y="100" {...lineProps} fill="#86efac" opacity="0.7">
                16 boards updated
            </text>
            <text x="70" y="118" {...lineProps}>
                &gt; guess SLOTH
            </text>
            <text x="70" y="136" {...lineProps} fill="#86efac" opacity="0.7">
                still no vowels
            </text>
            <text x="70" y="154" {...lineProps}>
                &gt;
            </text>
            <rect
                className="cursor-blink"
                x="84"
                y="144"
                width="8"
                height="12"
                fill="#4ade80"
            />
            <circle cx="222" cy="188" r="3" fill="#4ade80" />
            <path
                d="M50 246h180l14 34H36Z"
                fill="#0c2415"
                stroke="#2f9e57"
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <path
                d="M62 256h156M58 265h164M54 274h172"
                stroke="#2f9e57"
                strokeWidth="3"
                strokeDasharray="8 4"
            />
            <path
                d="M254 238h30v36q-15 9-30 0Z"
                fill="#0c2415"
                stroke="#2f9e57"
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <path
                d="M284 246q13 0 11 11t-11 9m-22-36q-6-8 0-16m12 16q-6-8 0-16"
                fill="none"
                stroke="#2f9e57"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <g transform="rotate(8 222 44)">
                <rect x="194" y="22" width="56" height="44" fill="#fbbf24" />
                <text
                    x="222"
                    y="41"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontWeight="700"
                    fontSize="11"
                    fill="#3a2a04"
                >
                    TRY:
                </text>
                <text
                    x="222"
                    y="56"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontWeight="700"
                    fontSize="11"
                    fill="#3a2a04"
                >
                    CRANE
                </text>
            </g>
        </svg>
        <svg
            className="scene-vignette-right absolute -right-3 bottom-8 w-52 opacity-90 sm:bottom-14 sm:right-6 sm:w-72"
            viewBox="0 0 280 200"
        >
            <rect
                x="6"
                y="6"
                width="268"
                height="188"
                rx="6"
                fill="#031207"
                stroke="#2f9e57"
                strokeWidth="3"
            />
            <path d="M6 30h268" stroke="#2f9e57" strokeWidth="2" />
            <circle cx="22" cy="18" r="4" fill="#2f9e57" />
            <circle cx="38" cy="18" r="4" fill="#2f9e57" />
            <circle cx="54" cy="18" r="4" fill="#2f9e57" />
            <text
                x="140"
                y="22"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="10"
                fill="#6ec88c"
            >
                boards.sh
            </text>
            <text x="20" y="54" {...lineProps}>
                $ ls boards/ | wc -l
            </text>
            <text x="20" y="72" {...lineProps} fill="#86efac">
                16
            </text>
            <text x="20" y="94" {...lineProps}>
                $ ./solve --guesses 21
            </text>
            <text x="20" y="116" {...lineProps} fill="#86efac" opacity="0.7">
                solved:
            </text>
            <rect
                x="20"
                y="124"
                width="240"
                height="14"
                fill="none"
                stroke="#2f9e57"
                strokeWidth="2"
            />
            {/* The bar fills as boards are solved. */}
            <rect
                className="scene-fill-with-solved"
                x="23"
                y="127"
                width="234"
                height="8"
                fill="#4ade80"
            />
            <text x="20" y="166" {...lineProps}>
                $
            </text>
            <rect
                className="cursor-blink"
                x="34"
                y="156"
                width="8"
                height="12"
                fill="#4ade80"
            />
        </svg>
    </div>
)
