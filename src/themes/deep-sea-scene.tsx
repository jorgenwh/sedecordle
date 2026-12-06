import { Ambient } from './ambient'

const Jellyfish = ({
    className,
    color,
}: {
    className: string
    color: string
}) => (
    <svg className={className} viewBox="0 0 80 130" fill="none">
        <path
            d="M8 46Q8 8 40 8t32 38q-8 8-16 0-8 8-16 0-8 8-16 0-8 8-16 0Z"
            fill={color}
            opacity="0.75"
        />
        <path
            d="M22 30q6-12 18-13"
            stroke="#fff"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.4"
        />
        <path
            d="M20 52q-8 22 2 38t-4 32M34 52q6 24-2 40t4 30M48 52q-6 22 4 38t-2 34M60 52q8 20-2 36t6 30"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.6"
        />
    </svg>
)

const Seaweed = ({ className }: { className: string }) => (
    <svg
        className={className}
        viewBox="0 0 120 220"
        fill="none"
        strokeLinecap="round"
    >
        <path
            d="M30 220q-18-50 6-98t-8-112"
            stroke="#1f7a63"
            strokeWidth="10"
        />
        <path d="M62 220q16-44-4-84t10-96" stroke="#2a9373" strokeWidth="9" />
        <path d="M92 220q-12-36 6-66t-6-70" stroke="#17624f" strokeWidth="8" />
    </svg>
)

export const DeepSeaScene = () => (
    <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
    >
        <div className="absolute -top-10 left-[8%] h-[75%] w-40 -skew-x-12 bg-gradient-to-b from-cyan-200/15 to-transparent blur-md" />
        <div className="absolute -top-10 left-[38%] h-[60%] w-24 -skew-x-12 bg-gradient-to-b from-cyan-200/10 to-transparent blur-md" />
        <div className="absolute -top-10 right-[18%] h-[85%] w-52 -skew-x-12 bg-gradient-to-b from-cyan-200/10 to-transparent blur-md" />
        {/* The submarine dives deeper as the guesses run out. */}
        <svg
            className="scene-sink-with-spent absolute -left-6 top-[12%] w-44 opacity-80 sm:left-4 sm:w-56"
            viewBox="0 0 260 150"
        >
            <g fill="none" stroke="#a5f3fc" strokeWidth="2" opacity="0.6">
                <circle cx="14" cy="60" r="5" />
                <circle cx="6" cy="38" r="3" />
                <circle cx="20" cy="22" r="4" />
            </g>
            <path
                d="M36 78H22m0-22q10 22 0 44"
                fill="none"
                stroke="#7a5a1e"
                strokeWidth="5"
                strokeLinecap="round"
            />
            <path
                d="M132 24V6h16"
                fill="none"
                stroke="#7a5a1e"
                strokeWidth="5"
                strokeLinecap="round"
            />
            <path
                d="M112 46V22h40v24"
                fill="#c2902f"
                stroke="#7a5a1e"
                strokeWidth="4"
            />
            <path
                d="M40 78q0-34 70-34h70q50 0 50 34t-50 34h-70q-70 0-70-34Z"
                fill="#d9a441"
                stroke="#7a5a1e"
                strokeWidth="4"
            />
            <path
                d="M196 108l14 22h-32Z"
                fill="#c2902f"
                stroke="#7a5a1e"
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <path
                d="M62 62q22-10 60-10"
                fill="none"
                stroke="#f6dfa4"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.6"
            />
            {[92, 134, 176].map((x) => (
                <g key={x}>
                    <circle
                        cx={x}
                        cy="76"
                        r="13"
                        fill="#0b3a55"
                        stroke="#f3d9a0"
                        strokeWidth="4"
                    />
                    <path
                        d={`M${x - 6} 72q3-5 8-5`}
                        fill="none"
                        stroke="#a5f3fc"
                        strokeWidth="2"
                        strokeLinecap="round"
                    />
                </g>
            ))}
            <text
                x="134"
                y="106"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="9"
                fill="#5c4313"
            >
                S.S. VOWEL
            </text>
        </svg>
        <Jellyfish
            className="space-drift absolute right-[5%] top-[15%] w-16 opacity-70 sm:w-20"
            color="#f0abfc"
        />
        <Jellyfish
            className="space-drift absolute right-[17%] top-[36%] w-10 opacity-50 [animation-delay:-4s] sm:w-12"
            color="#a5b4fc"
        />
        <svg
            className="absolute inset-x-0 bottom-0 h-[20%] w-full"
            viewBox="0 0 1200 200"
            preserveAspectRatio="none"
        >
            <path d="M0 80q200-50 420-10t420-20 360 10v140H0Z" fill="#0a2a3d" />
            <path d="M0 122q260-40 560-5t640-25v108H0Z" fill="#0d3349" />
        </svg>
        <Seaweed className="absolute -left-4 bottom-0 w-24 opacity-70 sm:left-[22%] sm:w-28" />
        <Seaweed className="absolute -right-2 bottom-0 w-20 -scale-x-100 opacity-60 sm:right-[24%] sm:w-24" />
        <svg
            className="scene-vignette-left absolute -left-5 bottom-4 w-60 sm:bottom-6 sm:left-3 sm:w-80"
            viewBox="0 0 340 300"
        >
            <ellipse
                cx="170"
                cy="282"
                rx="150"
                ry="14"
                fill="#031524"
                opacity="0.5"
            />
            <g
                fill="none"
                stroke="#c26aa0"
                strokeWidth="15"
                strokeLinecap="round"
            >
                <path d="M124 150q-44 4-56 34t-36 18" />
                <path d="M216 150q42 6 54 32t36 8" />
                <path d="M222 132q42-16 46-52" />
                <path d="M140 160q-30 22-34 52" />
                <path d="M200 160q28 20 32 50" />
            </g>
            <rect
                x="70"
                y="192"
                width="200"
                height="82"
                rx="6"
                fill="#7a4a2a"
                stroke="#c99a4b"
                strokeWidth="4"
            />
            <path
                d="M70 192q0-40 100-40t100 40Z"
                fill="#8a5632"
                stroke="#c99a4b"
                strokeWidth="4"
            />
            <path
                d="M70 224h200M110 156v118M230 156v118"
                stroke="#c99a4b"
                strokeWidth="4"
            />
            <rect
                x="158"
                y="210"
                width="24"
                height="24"
                rx="3"
                fill="#e8c36a"
            />
            <path
                d="M170 218v9"
                stroke="#6b4a1c"
                strokeWidth="4"
                strokeLinecap="round"
            />
            <text
                x="170"
                y="258"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="12"
                fill="#f1dcae"
            >
                SPARE VOWELS
            </text>
            <path
                d="M118 152q-8-90 52-90t52 90q-52 22-104 0Z"
                fill="#c26aa0"
                stroke="#7a3564"
                strokeWidth="4"
            />
            <g fill="#dc94bf" opacity="0.7">
                <circle cx="146" cy="84" r="6" />
                <circle cx="196" cy="90" r="4" />
                <circle cx="172" cy="74" r="3" />
            </g>
            <ellipse cx="150" cy="118" rx="11" ry="13" fill="#fff5fb" />
            <ellipse cx="190" cy="118" rx="11" ry="13" fill="#fff5fb" />
            <circle cx="153" cy="120" r="5" fill="#2a1024" />
            <circle cx="193" cy="120" r="5" fill="#2a1024" />
            <path
                d="M158 142q12 9 24 0"
                fill="none"
                stroke="#7a3564"
                strokeWidth="4"
                strokeLinecap="round"
            />
            <g transform="rotate(12 272 66)">
                <rect
                    x="256"
                    y="50"
                    width="32"
                    height="32"
                    rx="6"
                    fill="#986803"
                    stroke="#ca8a04"
                    strokeWidth="3"
                />
                <text
                    x="272"
                    y="73"
                    textAnchor="middle"
                    fontFamily="sans-serif"
                    fontWeight="700"
                    fontSize="20"
                    fill="#fff"
                >
                    U
                </text>
            </g>
            {[
                { x: 284, y: 248, letter: 'A', rotate: -10 },
                { x: 30, y: 252, letter: 'E', rotate: 14 },
            ].map(({ x, y, letter, rotate }) => (
                <g
                    key={letter}
                    transform={`rotate(${rotate} ${x + 13} ${y + 13})`}
                >
                    <rect
                        x={x}
                        y={y}
                        width="26"
                        height="26"
                        rx="5"
                        fill="#117a38"
                        stroke="#16a34a"
                        strokeWidth="2"
                    />
                    <text
                        x={x + 13}
                        y={y + 19}
                        textAnchor="middle"
                        fontFamily="sans-serif"
                        fontWeight="700"
                        fontSize="16"
                        fill="#fff"
                    >
                        {letter}
                    </text>
                </g>
            ))}
        </svg>
        <svg
            className="scene-vignette-right absolute -right-4 bottom-10 w-48 overflow-visible sm:bottom-16 sm:right-6 sm:w-64"
            viewBox="0 0 280 240"
        >
            <path
                d="M62 130 14 96q12 34 0 68Z"
                fill="#0f2b40"
                stroke="#3c7896"
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <path
                d="M150 64q10-28 46-22-8 18-10 28"
                fill="#0f2b40"
                stroke="#3c7896"
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <path
                d="M60 130q10-70 100-70 82 0 96 62-12 70-96 70-88 0-100-62Z"
                fill="#12324a"
                stroke="#3c7896"
                strokeWidth="4"
            />
            <path
                d="M130 142q-24 20-10 42 22-10 28-34"
                fill="#0f2b40"
                stroke="#3c7896"
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <path
                d="M172 146q44 14 82-22"
                fill="none"
                stroke="#3c7896"
                strokeWidth="4"
                strokeLinecap="round"
            />
            <path
                d="m182 150 5-13 7 15 6-16 7 16 7-18 6 16 8-19 5 14 8-18"
                fill="none"
                stroke="#e6f6ff"
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <circle cx="204" cy="104" r="13" fill="#e6f6ff" />
            <circle cx="208" cy="106" r="6" fill="#05121c" />
            <path
                d="M186 88q16-12 34-4"
                fill="none"
                stroke="#3c7896"
                strokeWidth="4"
                strokeLinecap="round"
            />
            <path
                d="M196 64q8-52 60-40"
                fill="none"
                stroke="#3c7896"
                strokeWidth="4"
                strokeLinecap="round"
            />
            {/* The lure shines brighter as boards are solved. */}
            <g className="scene-glow-with-solved">
                <circle cx="260" cy="26" r="30" fill="#fde68a" opacity="0.2" />
                <circle cx="260" cy="26" r="18" fill="#fde68a" opacity="0.35" />
                <circle cx="260" cy="26" r="9" fill="#fef3c7" />
            </g>
            <text
                x="150"
                y="226"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="11"
                letterSpacing="2"
                fill="#7fb6cf"
                opacity="0.8"
            >
                DEEP THOUGHTS
            </text>
        </svg>
        <Ambient
            count={26}
            motion="rise"
            shape="bubble"
            colors={['#a5f3fc', '#67e8f9', '#e0f2fe']}
            size={[4, 12]}
            duration={[9, 20]}
        />
    </div>
)
