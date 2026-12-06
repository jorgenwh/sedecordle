import { Ambient } from './ambient'

const stars = Array.from({ length: 40 }, (_, index) => ({
    left: (index * 37 + 13) % 100,
    top: (index * 53 + 7) % 50,
    size: 1 + (index % 3),
}))

const Ridge = ({ className }: { className: string }) => (
    <svg className={className} viewBox="0 0 420 110" preserveAspectRatio="none">
        <path
            d="M0 110 70 46l50 38 76-70 70 58 54-28 100 66Z"
            fill="#1a0b33"
            stroke="#67e8f9"
            strokeWidth="2"
            strokeLinejoin="round"
        />
        <path
            d="M70 46 96 110M196 14l-30 96m30-96 44 96m26-38 20 38"
            stroke="#67e8f9"
            strokeWidth="1"
            opacity="0.5"
        />
    </svg>
)

export const ArcadeScene = () => (
    <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
    >
        {stars.map((star, index) => (
            <span
                key={index}
                className="star-twinkle absolute rounded-full bg-fuchsia-100"
                style={{
                    left: `${star.left}%`,
                    top: `${star.top}%`,
                    width: star.size,
                    height: star.size,
                    animationDelay: `-${(index * 7) % 30}00ms`,
                }}
            />
        ))}
        {/* The sun sets as the guesses run out. */}
        <svg
            className="scene-sink-with-spent absolute left-[calc(50%-7rem)] top-[30%] w-56 sm:left-[calc(50%-9rem)] sm:w-72"
            viewBox="0 0 200 200"
        >
            <defs>
                <linearGradient
                    id="arcade-sun-fill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop offset="0" stopColor="#fde047" />
                    <stop offset="0.55" stopColor="#fb7185" />
                    <stop offset="1" stopColor="#c026d3" />
                </linearGradient>
                <mask id="arcade-sun-stripes">
                    <rect width="200" height="200" fill="#fff" />
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <rect
                            key={i}
                            y={104 + i * 15}
                            width="200"
                            height={3 + i * 1.6}
                            fill="#000"
                        />
                    ))}
                </mask>
            </defs>
            <circle cx="100" cy="100" r="98" fill="#fb7185" opacity="0.12" />
            <circle
                cx="100"
                cy="100"
                r="84"
                fill="url(#arcade-sun-fill)"
                mask="url(#arcade-sun-stripes)"
            />
        </svg>
        <Ridge className="absolute bottom-[38%] left-0 h-20 w-[40%] sm:h-28" />
        <Ridge className="absolute bottom-[38%] right-0 h-16 w-[36%] -scale-x-100 sm:h-24" />
        <div className="absolute inset-x-0 bottom-0 top-[62%] overflow-hidden bg-[#12071f]">
            <div className="arcade-grid absolute -inset-x-1/2 top-0 h-[220%]" />
        </div>
        <svg
            className="scene-vignette-left absolute -left-4 bottom-4 w-44 sm:bottom-6 sm:left-6 sm:w-60"
            viewBox="0 0 240 340"
        >
            <ellipse
                cx="120"
                cy="332"
                rx="104"
                ry="8"
                fill="#f472b6"
                opacity="0.3"
            />
            <path
                d="M40 330V70l20-40h120l20 40v260Z"
                fill="#241046"
                stroke="#f472b6"
                strokeWidth="4"
                strokeLinejoin="round"
            />
            <rect x="62" y="38" width="116" height="26" rx="3" fill="#f472b6" />
            <text
                x="120"
                y="57"
                textAnchor="middle"
                fontFamily="monospace"
                fontWeight="700"
                fontSize="16"
                letterSpacing="3"
                fill="#1a0b33"
            >
                WORDS
            </text>
            <rect
                x="62"
                y="78"
                width="116"
                height="92"
                rx="6"
                fill="#0b1026"
                stroke="#67e8f9"
                strokeWidth="3"
            />
            <g
                className="cursor-blink"
                fontFamily="monospace"
                fontWeight="700"
                fontSize="14"
                textAnchor="middle"
                fill="#67e8f9"
            >
                <text x="120" y="106">
                    INSERT
                </text>
                <text x="120" y="124">
                    VOWEL
                </text>
            </g>
            {['#34d399', '#3a2268', '#fde047', '#34d399', '#3a2268'].map(
                (fill, i) => (
                    <rect
                        key={i}
                        x={80 + i * 17}
                        y="140"
                        width="13"
                        height="13"
                        rx="2"
                        fill={fill}
                    />
                ),
            )}
            <path
                d="M48 184h144l10 34H38Z"
                fill="#3a1d6e"
                stroke="#f472b6"
                strokeWidth="3"
                strokeLinejoin="round"
            />
            <path
                d="M88 200 80 178"
                stroke="#e9d5ff"
                strokeWidth="5"
                strokeLinecap="round"
            />
            <circle cx="79" cy="174" r="8" fill="#f43f5e" />
            <circle cx="132" cy="200" r="7" fill="#fde047" />
            <circle cx="154" cy="197" r="7" fill="#34d399" />
            <circle cx="175" cy="201" r="7" fill="#67e8f9" />
            <rect
                x="96"
                y="238"
                width="48"
                height="58"
                rx="4"
                fill="#1a0b33"
                stroke="#a78bfa"
                strokeWidth="3"
            />
            <path
                d="M112 256h16m-8 12v14"
                stroke="#a78bfa"
                strokeWidth="4"
                strokeLinecap="round"
            />
        </svg>
        <svg
            className="scene-vignette-right absolute -right-3 bottom-8 w-44 sm:bottom-14 sm:right-8 sm:w-60"
            viewBox="0 0 240 260"
        >
            <g
                fill="none"
                stroke="#12071f"
                strokeWidth="9"
                strokeLinecap="round"
            >
                <path d="M186 258q-14-90 6-170" />
                <path d="M192 88q-40-34-78-10m78 10q-50-8-70 36m70-36q-12-42-56-52m56 52q24-40 48-30m-48 30q40-6 46 30" />
            </g>
            <rect
                x="14"
                y="96"
                width="170"
                height="92"
                rx="10"
                fill="#1a0b33"
                stroke="#67e8f9"
                strokeWidth="3"
            />
            <rect
                x="20"
                y="102"
                width="158"
                height="80"
                rx="6"
                fill="none"
                stroke="#f472b6"
                strokeWidth="1.5"
                opacity="0.7"
            />
            <text
                x="99"
                y="134"
                textAnchor="middle"
                fontFamily="monospace"
                fontWeight="700"
                fontSize="19"
                letterSpacing="2"
                fill="#fde047"
            >
                HI-SCORE
            </text>
            <rect
                x="34"
                y="150"
                width="130"
                height="14"
                rx="3"
                fill="#0b1026"
                stroke="#67e8f9"
                strokeWidth="2"
            />
            {/* The bar fills as boards are solved. */}
            <rect
                className="scene-fill-with-solved"
                x="37"
                y="153"
                width="124"
                height="8"
                rx="1"
                fill="#34d399"
            />
            <path d="M99 188v70" stroke="#67e8f9" strokeWidth="4" />
        </svg>
        <Ambient
            count={16}
            motion="float"
            shape="glow"
            colors={['#f472b6', '#67e8f9', '#fde047']}
            size={[3, 6]}
            duration={[6, 12]}
        />
    </div>
)
