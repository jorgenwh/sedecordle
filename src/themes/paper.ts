import { classicTheme } from './classic'
import { PaperScene } from './paper-scene'
import type { Theme } from './types'

export const paperTheme: Theme = {
    ...classicTheme,
    id: 'paper',
    name: 'Paper',
    emoji: '📝',
    rootClassName: 'paper-background',
    Scene: PaperScene,
    boardContainerClassName:
        'theme-board bg-game-surface/95 border border-game-line/40',
    bottomPanelClassName:
        'theme-panel bg-game-surface/95 border border-game-line backdrop-blur-xl',
    emptyCellClassName: 'bg-game-canvas border-game-line',
    celebration: {
        glyphs: ['★', '✓'],
        colors: ['#2563eb', '#dc2626', '#15803d', '#ca8a04'],
    },
}
