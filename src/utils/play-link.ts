export type PlayLink =
    | { mode: 'daily' }
    | { mode: 'free-play'; seed: number }
    | null

const MAX_SEED = 0xffffffff

export const parsePlayLink = (hash: string): PlayLink => {
    if (hash === '#daily') return { mode: 'daily' }

    const code = hash.match(/^#play=([0-9a-z]{1,7})$/)?.[1]
    if (!code) return null
    const seed = parseInt(code, 36)
    return seed <= MAX_SEED ? { mode: 'free-play', seed } : null
}

export const getPlayLink = (mode: 'free-play' | 'daily', seed: number) =>
    `https://superwordle.com/${mode === 'daily' ? '#daily' : `#play=${seed.toString(36)}`}`

export const clearPlayLink = () => {
    if (parsePlayLink(location.hash)) {
        history.replaceState(null, '', location.pathname + location.search)
    }
}
