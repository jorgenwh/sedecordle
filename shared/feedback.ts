// One character per tile. Reserve exact matches before allocating yellows.
export const feedback = (guess: string, answer: string) => {
    const remaining = [...answer]
    const tiles = [...guess].map((letter, i) => {
        if (letter !== answer[i]) return 'a'
        remaining[i] = ''
        return 'g'
    })
    return tiles
        .map((tile, i) => {
            if (tile === 'g') return tile
            const found = remaining.indexOf(guess[i])
            if (found < 0) return 'a'
            remaining[found] = ''
            return 'y'
        })
        .join('')
}
