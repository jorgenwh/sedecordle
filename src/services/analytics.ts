import { logEvent } from 'firebase/analytics'
import { analytics } from '../config/firebase'

export const trackEvent = (
    name: 'game_start' | 'challenge_start' | 'game_end' | 'share_result',
    params: Record<string, string | number>,
) => {
    if (analytics) logEvent(analytics, name, params)
}
