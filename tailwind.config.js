/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                game: {
                    canvas: 'rgb(var(--game-canvas) / <alpha-value>)',
                    surface: 'rgb(var(--game-surface) / <alpha-value>)',
                    tile: 'rgb(var(--game-tile) / <alpha-value>)',
                    line: 'rgb(var(--game-line) / <alpha-value>)',
                    muted: 'rgb(var(--game-muted) / <alpha-value>)',
                    text: 'rgb(var(--game-text) / <alpha-value>)',
                    accent: 'rgb(var(--game-accent) / <alpha-value>)',
                    correct: 'rgb(var(--game-correct) / <alpha-value>)',
                    present: 'rgb(var(--game-present) / <alpha-value>)',
                    'correct-fill': 'rgb(var(--game-correct-fill) / <alpha-value>)',
                    'present-fill': 'rgb(var(--game-present-fill) / <alpha-value>)',
                    absent: 'rgb(var(--game-absent) / <alpha-value>)',
                    danger: 'rgb(var(--game-danger) / <alpha-value>)',
                    key: 'rgb(var(--game-key, var(--game-tile)) / <alpha-value>)',
                    'key-text': 'rgb(var(--game-key-text, 255 255 255) / <alpha-value>)',
                },
            },
        },
    },
    plugins: [],
}
