import {logger} from '#/logger'
import {setSplashTheme} from '../../../modules/fork-splash'
import {DEFAULT_LOGO, forkPrefs, type LogoId} from '../prefs'

/** The logo on the screen Android itself showed at this start. */
export function getSystemSplashLogo(): LogoId {
  return forkPrefs.get(['systemSplashLogo']) ?? DEFAULT_LOGO
}

/**
 * Has Android show this logo from the next start on. The styles are declared
 * in fork/app-config.js; Android remembers them by name, so never rename one.
 */
export function setSystemSplashLogo(logo: LogoId) {
  try {
    const isSet = setSplashTheme(
      logo === DEFAULT_LOGO ? null : `ForkSplash_${logo}`,
    )
    forkPrefs.set(['systemSplashLogo'], isSet ? logo : DEFAULT_LOGO)
  } catch (e) {
    logger.warn('fork: could not set start screen', {safeMessage: e})
  }
}
