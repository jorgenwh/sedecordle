import { useEffect, useRef, useState } from 'react'
import { MatchError, type Seat } from '../services/match-store'
import type { DuelView, Entry, Move } from '../../shared/duel'
import { matches, resumeSeat, saveSeat } from '../services/duel'

export const useDuel = () => {
    const [seat, setSeat] = useState(resumeSeat)
    const [view, setView] = useState<DuelView | null | undefined>(
        seat ? undefined : null,
    )
    const resume = useRef(!!seat)
    const [error, setError] = useState('')
    const [failed, setFailed] = useState(false)
    const [reconnecting, setReconnecting] = useState(false)
    const [busy, setBusy] = useState(false)
    const pending = useRef(false)
    const [now, setNow] = useState(matches.now)

    const select = (next: Seat | null) => {
        saveSeat(next)
        setSeat(next)
        setView(next ? undefined : null)
    }

    useEffect(() => {
        if (!seat) return
        return matches.watch(
            seat,
            (next) => {
                if (!next) return select(null)
                setView(next)
                setNow(matches.now())
            },
            () => setFailed(true),
        )
    }, [seat])

    const { id, round, phase, deadline } = view ?? {}
    const rematch = view?.me.rematch
    useEffect(() => {
        setReconnecting(false)
        if (!seat || !id || !round || !deadline || phase === 'closed') return
        setNow(matches.now())
        const clock = window.setInterval(() => setNow(matches.now()), 250)
        let syncing = false
        let active = true
        const sync = async () => {
            if (
                syncing ||
                (phase === 'finished' &&
                    (!rematch || matches.now() >= deadline))
            )
                return
            syncing = true
            try {
                await matches.send(seat, { action: 'sync', round })
                if (active) setReconnecting(false)
            } catch {
                if (active) setReconnecting(true)
            } finally {
                syncing = false
            }
        }
        if (resume.current) {
            resume.current = false
            void sync()
        }
        const heartbeat = window.setInterval(sync, 10000 + Math.random() * 2000)
        const timer = window.setTimeout(
            sync,
            Math.max(0, deadline - matches.now() + 150),
        )
        window.addEventListener('online', sync)
        window.addEventListener('focus', sync)
        return () => {
            active = false
            window.clearInterval(clock)
            window.clearInterval(heartbeat)
            window.clearTimeout(timer)
            window.removeEventListener('online', sync)
            window.removeEventListener('focus', sync)
        }
    }, [seat, id, round, phase, deadline, rematch])

    const send = async (action: Entry | Move) => {
        if (pending.current) return false
        pending.current = true
        setBusy(true)
        setError('')
        try {
            if ('name' in action) select(await matches.enter(action))
            else if (view && seat) {
                await matches.send(seat, { ...action, round: view.round })
            }
            return true
        } catch (e) {
            setError(
                e instanceof MatchError
                    ? e.message
                    : 'Could not confirm the request. Check your connection and try again.',
            )
            return false
        } finally {
            setBusy(false)
            pending.current = false
        }
    }
    return {
        view,
        send,
        now,
        busy,
        failed,
        error,
        reconnecting,
        clearError: () => setError(''),
    }
}

export type DuelSession = ReturnType<typeof useDuel>
