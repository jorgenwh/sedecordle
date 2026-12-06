import { classicTheme } from './classic'
import { TerminalScene } from './terminal-scene'
import type { Theme } from './types'

export const terminalTheme: Theme = {
    ...classicTheme,
    id: 'terminal',
    name: 'Terminal',
    emoji: '💻',
    rootClassName: 'terminal-background',
    Scene: TerminalScene,
    boardContainerClassName:
        'theme-board bg-game-surface/85 border border-game-line/40 shadow-sm',
    bottomPanelClassName: `${classicTheme.bottomPanelClassName} theme-panel`,
    emptyCellClassName: 'bg-game-canvas/80 border-game-line/80',
    celebration: {
        glyphs: ['0', '1', '$', '#', '>'],
        colors: ['#4ade80', '#86efac', '#fbbf24'],
    },
}
