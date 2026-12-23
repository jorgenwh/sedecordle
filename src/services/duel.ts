import { db } from '../config/firebase'
import { getSeededWords, isValidWord } from '../utils/words'
import { matchStore, type Seat } from './match-store'

export const matches = matchStore(db, getSeededWords, isValidWord)
const storageKey = 'superwordle:seat:v1'

export const resumeSeat = (): Seat | null => {
    try {
        const seat = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
        if (
            seat &&
            /^[a-f0-9]{32}$/.test(seat.id) &&
            /^[a-f0-9]{32}$/.test(seat.secret) &&
            ['host', 'guest'].includes(seat.side)
        )
            return seat
    } catch {
        /* Storage is optional. */
    }
    return null
}

export const saveSeat = (seat: Seat | null) => {
    try {
        if (seat) sessionStorage.setItem(storageKey, JSON.stringify(seat))
        else sessionStorage.removeItem(storageKey)
    } catch {
        /* The seat still works until the tab reloads. */
    }
}
