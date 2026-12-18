import { initializeApp } from 'firebase/app'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'
import { getAnalytics } from 'firebase/analytics'

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
}

export const emulate =
    import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS === 'true'
export const app = initializeApp(
    emulate
        ? {
              projectId: 'demo-superwordle',
              apiKey: 'demo-api-key',
              appId: 'demo-app',
              authDomain: 'demo-superwordle.firebaseapp.com',
          }
        : firebaseConfig,
)
export const db = getFirestore(app)
if (emulate) connectFirestoreEmulator(db, '127.0.0.1', 8080)
export const analytics = emulate ? null : getAnalytics(app)
