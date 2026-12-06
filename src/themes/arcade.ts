import { classicTheme } from './classic'
import { ArcadeScene } from './arcade-scene'
import type { Theme } from './types'

export const arcadeTheme: Theme = {
    ...classicTheme,
    id: 'arcade',
    name: 'Arcade',
    emoji: '🕹️',
    rootClassName: 'arcade-background',
    Scene: ArcadeScene,
    boardContainerClassName:
        'theme-board bg-game-surface/85 border border-game-line/40 shadow-sm',
    bottomPanelClassName: `${classicTheme.bottomPanelClassName} theme-panel`,
    emptyCellClassName: 'bg-game-canvas/80 border-game-line/80',
    celebration: {
        glyphs: ['◆', '▲', '●', '■'],
        colors: ['#f472b6', '#67e8f9', '#fde047', '#a78bfa'],
    },
}
