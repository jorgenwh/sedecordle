import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import {
    connectFunctionsEmulator,
    getFunctions,
    httpsCallable,
} from 'firebase/functions'
import { REGION, type Command, type DuelView } from '../../shared/duel'
import { app, db, emulate } from '../config/firebase'

const auth = getAuth(app)
const functions = getFunctions(app, REGION)
if (emulate) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', {
        disableWarnings: true,
    })
    connectFunctionsEmulator(functions, '127.0.0.1', 5001)
}

const call = httpsCallable<Command, { now: number }>(functions, 'duel', {
    timeout: 12_000,
})

let signingIn: Promise<string> | undefined
const signIn = async () => {
    await auth.authStateReady()
    return auth.currentUser?.uid ?? (await signInAnonymously(auth)).user.uid
}

export const connect = async () => {
    signingIn ??= signIn().finally(() => {
        signingIn = undefined
    })
    return signingIn
}

// Estimate server time for display only. The function decides all deadlines.
let offset = 0
let fastest = Infinity
export const serverNow = () => Date.now() + offset
export const sendCommand = async (command: Command) => {
    const start = Date.now()
    const { data } = await call(command)
    const end = Date.now()
    if (end - start <= fastest || Math.abs(serverNow() - data.now) > 2000) {
        fastest = end - start
        offset = data.now - (start + end) / 2
    }
}

export const watchDuel = (
    uid: string,
    update: (view: DuelView | null) => void,
    fail: () => void,
) =>
    onSnapshot(
        doc(db, 'duelViews', uid),
        { includeMetadataChanges: true },
        (snapshot) => {
            // Never trust locally pending writes or open an old cached room.
            if (
                !snapshot.metadata.fromCache &&
                !snapshot.metadata.hasPendingWrites
            )
                update(snapshot.data()?.view ?? null)
        },
        fail,
    )
