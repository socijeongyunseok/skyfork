// @ts-check
/**
 * Fork overrides applied on top of upstream's app.config.js.
 *
 * Everything that makes the build a separate, privately built app lives here
 * so that app.config.js itself only gains a two-line hook at the bottom.
 *
 * Environment variables (all optional):
 *   FORK_APP_NAME            launcher name                (default "Skyfork")
 *   FORK_ANDROID_PACKAGE     Android applicationId        (default "personal.skyfork.app")
 *   FORK_GOOGLE_SERVICES_FILE path to your own google-services.json (default: none)
 */
const path = require('path')

const ASSET_DIR = './fork/assets'
const ICON = `${ASSET_DIR}/icon.png`
const ADAPTIVE_FG = `${ASSET_DIR}/adaptive-foreground.png`
const ADAPTIVE_MONO = `${ASSET_DIR}/adaptive-monochrome.png`
const NOTIFICATION_ICON = `${ASSET_DIR}/notification.png`
const SPLASH_LOGO = `${ASSET_DIR}/splash-logo.png`
const BRAND_COLOR = '#3A5A40'
const BRAND_COLOR_DARK = '#1F3324'

/** @param {any} plugin */
function pluginName(plugin) {
  return Array.isArray(plugin) ? plugin[0] : plugin
}

/**
 * @param {{expo: import('@expo/config-types').ExpoConfig}} config
 * @returns {{expo: import('@expo/config-types').ExpoConfig}}
 */
module.exports = function applyForkOverrides(config) {
  const expo = config.expo
  const name = process.env.FORK_APP_NAME || 'Skyfork'
  const androidPackage =
    process.env.FORK_ANDROID_PACKAGE || 'personal.skyfork.app'

  expo.name = name
  expo.slug = 'skyfork'
  delete expo.owner
  expo.icon = ICON
  expo.primaryColor = BRAND_COLOR

  // Never pull Bluesky's OTA bundles: they would replace the fork's JS.
  expo.updates = {enabled: false, checkAutomatically: 'NEVER'}

  if (expo.android) {
    expo.android.package = androidPackage
    expo.android.icon = ICON
    expo.android.adaptiveIcon = {
      foregroundImage: ADAPTIVE_FG,
      monochromeImage: ADAPTIVE_MONO,
      backgroundColor: BRAND_COLOR,
    }
    // FCM belongs to Bluesky's Firebase project. Push is not supported unless
    // you supply your own project (and your own push backend).
    if (process.env.FORK_GOOGLE_SERVICES_FILE) {
      expo.android.googleServicesFile = path.resolve(
        process.env.FORK_GOOGLE_SERVICES_FILE,
      )
    } else {
      delete expo.android.googleServicesFile
    }
    // The fork cannot pass Android App Links verification for bsky.app, so
    // keep the filter (users can enable "Open supported links" manually)
    // without autoVerify.
    expo.android.intentFilters = (expo.android.intentFilters || []).map(f => ({
      ...f,
      autoVerify: false,
    }))
  }

  if (expo.web) {
    expo.web.favicon = ICON
  }

  expo.plugins = (expo.plugins || [])
    // Sentry: Bluesky's org/project; the fork ships without error reporting.
    .filter(p => pluginName(p) !== '@sentry/react-native/expo')
    .map(p => {
      const pname = pluginName(p)
      if (!Array.isArray(p)) return p
      const opts = {...p[1]}
      if (pname === 'expo-splash-screen') {
        return [
          pname,
          {
            ...opts,
            ios: {
              ...opts.ios,
              backgroundColor: BRAND_COLOR,
              image: SPLASH_LOGO,
              dark: {
                ...opts.ios?.dark,
                backgroundColor: BRAND_COLOR_DARK,
                image: SPLASH_LOGO,
              },
            },
            android: {
              ...opts.android,
              backgroundColor: BRAND_COLOR,
              image: SPLASH_LOGO,
              dark: {
                ...opts.android?.dark,
                backgroundColor: BRAND_COLOR_DARK,
                image: SPLASH_LOGO,
              },
            },
          },
        ]
      }
      if (pname === 'expo-notifications') {
        return [pname, {...opts, icon: NOTIFICATION_ICON, color: BRAND_COLOR}]
      }
      if (pname === '@bsky.app/expo-dynamic-app-icon') {
        // Keep every icon id the app may request, but point all of them at
        // the fork icon instead of Bluesky's marks.
        /** @type {Record<string, any>} */
        const icons = {}
        for (const [id, icon] of Object.entries(opts)) {
          icons[id] = {...icon, ios: ICON, android: ICON}
        }
        return [pname, icons]
      }
      return p
    })

  if (expo.extra?.eas) {
    // Bluesky's EAS project; the fork builds locally or in its own CI.
    delete expo.extra.eas.projectId
  }

  return config
}
