import { classicTheme } from './classic'
import { beachyTheme } from './beachy'
import { spaceCadetTheme } from './space-cadet'
import { thisIsFineTheme } from './this-is-fine'
import { seasonalTheme } from './seasonal'
import { newYearTheme } from './new-year'
import { winterTheme } from './winter'
import { springTheme } from './spring'
import { autumnTheme } from './autumn'
import { halloweenTheme } from './halloween'
import { christmasTheme } from './christmas'
import { valentinesTheme } from './valentines'
import { aprilFoolsTheme } from './april-fools'
import { easterTheme } from './easter'
import { deepSeaTheme } from './deep-sea'
import { arcadeTheme } from './arcade'
import { terminalTheme } from './terminal'
import { paperTheme } from './paper'
import type { Theme } from './types'

export const themeGroups: { label?: string; themes: Theme[] }[] = [
    {
        themes: [
            classicTheme,
            paperTheme,
            seasonalTheme,
            spaceCadetTheme,
            thisIsFineTheme,
            deepSeaTheme,
            arcadeTheme,
            terminalTheme,
        ],
    },
    {
        label: 'Seasonal',
        themes: [
            newYearTheme,
            winterTheme,
            valentinesTheme,
            springTheme,
            aprilFoolsTheme,
            easterTheme,
            beachyTheme,
            autumnTheme,
            halloweenTheme,
            christmasTheme,
        ],
    },
]

export const themes: Theme[] = themeGroups.flatMap((group) => group.themes)

export type { Theme }
export { getSeasonalTheme } from './seasonal'
