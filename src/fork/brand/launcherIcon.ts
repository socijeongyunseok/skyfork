import {getAppIcon, setAppIcon} from '@bsky.app/expo-dynamic-app-icon'

import {logger} from '#/logger'
import {IS_ANDROID} from '#/env'
import {DEFAULT_LOGO, type LogoId, LOGOS} from '../prefs'

/*
 * The names are declared in fork/app-config.js and end up in the Android
 * manifest. Never rename or drop one: a phone that uses it would lose the app
 * from its home screen on the next update.
 */
const PREFIX = 'fork_'

/** Undefined where the icon can't be changed. */
export function getLauncherLogo(): LogoId | undefined {
  if (!IS_ANDROID) return undefined
  try {
    const name = getAppIcon()
    return LOGOS.find(id => name === PREFIX + id) ?? DEFAULT_LOGO
  } catch (e) {
    logger.warn('fork: could not read app icon', {safeMessage: e})
    return undefined
  }
}

/** Closes the app: Android only swaps launcher entries of a stopped app. */
export function setLauncherLogo(logo: LogoId): boolean {
  try {
    return setAppIcon(logo === DEFAULT_LOGO ? null : PREFIX + logo) !== false
  } catch (e) {
    logger.warn('fork: could not change app icon', {safeMessage: e})
    return false
  }
}
