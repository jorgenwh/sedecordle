import { useEffect, useRef, useState } from 'react'
import { FirebaseError } from 'firebase/app'
import type { DuelView, Entry, Move } from '../../shared/duel'
import { connect, sendCommand, serverNow, watchDuel } from '../services/duel'

export const useDuel = () => {
    const [view, setView] = useState<DuelView | null>()
    const [error, setError] = useState('')
    const [failed, setFailed] = useState(false)
    const [reconnecting, setReconnecting] = useState(false)
    const [busy, setBusy] = useState(false)
    const pending = useRef(false)
    const [now, setNow] = useState(serverNow)

    useEffect(() => {
        let active = true
        let stop: (() => void) | undefined
        const fail = () => {
            if (active) setFailed(true)
        }
        const open = async () => {
            const uid = await connect()
            if (!active) return
            await sendCommand({ action: 'open' })
            if (!active) return
            setNow(serverNow())
            stop = watchDuel(
                uid,
                (next) => {
                    setView(next)
                    setError('')
                },
                fail,
            )
        }
        open().catch(fail)
        return () => {
            active = false
            stop?.()
        }
    }, [])

    const { id, round, phase, deadline } = view ?? {}
    const rematch = view?.me.rematch
    useEffect(() => {
        setReconnecting(false)
        if (!id || !round || !deadline || phase === 'closed') return
        setNow(serverNow())
        const clock = window.setInterval(() => setNow(serverNow()), 250)
        let syncing = false
        let active = true
        const sync = async () => {
            if (
                syncing ||
                (phase === 'finished' && (!rematch || serverNow() >= deadline))
            )
                return
            syncing = true
            try {
                await sendCommand({ action: 'sync', id, round })
                if (active) setReconnecting(false)
            } catch {
                if (active) setReconnecting(true)
            } finally {
                syncing = false
            }
        }
        const heartbeat = window.setInterval(sync, 7000 + Math.random() * 2000)
        const timer = window.setTimeout(
            sync,
            Math.max(0, deadline - serverNow() + 150),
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
    }, [id, round, phase, deadline, rematch])

    const send = async (action: Entry | Move) => {
        if (pending.current) return
        pending.current = true
        setBusy(true)
        setError('')
        try {
            if ('name' in action) await sendCommand(action)
            else if (view)
                await sendCommand({ ...action, id: view.id, round: view.round })
        } catch (e) {
            const safe =
                e instanceof FirebaseError &&
                [
                    'functions/invalid-argument',
                    'functions/failed-precondition',
                    'functions/already-exists',
                ].includes(e.code)
            setError(
                safe
                    ? e.message
                    : 'Could not confirm the request. Check your connection and try again.',
            )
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
