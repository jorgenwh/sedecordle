import { classicTheme } from './classic'
import { DeepSeaScene } from './deep-sea-scene'
import type { Theme } from './types'

export const deepSeaTheme: Theme = {
    ...classicTheme,
    id: 'deep-sea',
    name: 'Deep Sea',
    emoji: '🐙',
    rootClassName: 'deep-sea-background',
    Scene: DeepSeaScene,
    boardContainerClassName:
        'theme-board bg-game-surface/85 border border-game-line/40 shadow-sm',
    bottomPanelClassName: `${classicTheme.bottomPanelClassName} theme-panel`,
    emptyCellClassName: 'bg-game-canvas/80 border-game-line/80',
    celebration: { glyphs: ['○', '◦', '🐠'], colors: ['#a5f3fc', '#67e8f9'] },
}
