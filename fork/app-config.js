/* oxlint-disable import/no-nodejs-modules, typescript/no-unsafe-member-access -- runs in Node at build time, on untyped plugin options */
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
const fs = require('fs')
const path = require('path')
const {withDangerousMod} = require('expo/config-plugins')

const ASSET_DIR = './fork/assets'
const ICON = `${ASSET_DIR}/icon.png`
const ADAPTIVE_FG = `${ASSET_DIR}/adaptive-foreground.png`
const ADAPTIVE_MONO = `${ASSET_DIR}/adaptive-monochrome.png`
const NOTIFICATION_ICON = `${ASSET_DIR}/notification.png`
const SPLASH_LOGO = `${ASSET_DIR}/splash-logo.png`
/** In dp. Android cuts off what's outside a 192dp circle. Same in src/fork/brand/Splash.tsx. */
const SPLASH_LOGO_WIDTH = 120
const BRAND_COLOR = '#A4083C'
const BRAND_COLOR_DARK = '#890D37'

/**
 * Launcher icons and start screens the user can switch to, besides the default
 * emu. Phones refer to these by name, so never rename or remove one
 * (src/fork/brand/launcherIcon.ts, systemSplash.ts).
 */
const EXTRA_ICONS = [
  'emu_stare',
  'emu_side',
  'dragonfly',
  'heron',
  'heron_fish',
  'penguin_fox',
  'fork',
]

/**
 * The dynamic icon plugin only writes flat images, which Android shrinks onto
 * a white plate. Same-named adaptive icons take precedence from Android 8 on.
 * Also adds a start screen style per logo, based on the one from
 * expo-splash-screen.
 *
 * @param {any} config
 */
function withExtraLogos(config) {
  return withDangerousMod(config, [
    'android',
    async cfg => {
      const {projectRoot, platformProjectRoot} = cfg.modRequest
      const res = path.join(platformProjectRoot, 'app/src/main/res')
      const drawables = path.join(res, 'drawable-xxxhdpi')
      const mipmaps = path.join(res, 'mipmap-anydpi-v26')
      const values = path.join(res, 'values')
      for (const dir of [drawables, mipmaps, values]) {
        await fs.promises.mkdir(dir, {recursive: true})
      }
      await fs.promises.writeFile(
        path.join(values, 'fork_icon_colors.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<resources>
  <color name="fork_icon_background">${BRAND_COLOR}</color>
</resources>
`,
      )
      await fs.promises.writeFile(
        path.join(values, 'fork_splash_themes.xml'),
        `<?xml version="1.0" encoding="utf-8"?>
<resources>
${EXTRA_ICONS.map(
  icon => `  <style name="ForkSplash_${icon}" parent="Theme.App.SplashScreen">
    <item name="windowSplashScreenAnimatedIcon">@drawable/fork_${icon}_splash</item>
  </style>`,
).join('\n')}
</resources>
`,
      )
      for (const icon of EXTRA_ICONS) {
        await fs.promises.copyFile(
          path.join(projectRoot, ASSET_DIR, 'icons', `${icon}-splash.png`),
          path.join(drawables, `fork_${icon}_splash.png`),
        )
        await fs.promises.copyFile(
          path.join(projectRoot, ASSET_DIR, 'icons', `${icon}-foreground.png`),
          path.join(drawables, `fork_${icon}_foreground.png`),
        )
        const xml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/fork_icon_background" />
  <foreground android:drawable="@drawable/fork_${icon}_foreground" />
  <monochrome android:drawable="@drawable/fork_${icon}_foreground" />
</adaptive-icon>
`
        for (const name of [`fork_${icon}`, `fork_${icon}_round`]) {
          await fs.promises.writeFile(path.join(mipmaps, `${name}.xml`), xml)
        }
      }
      return cfg
    },
  ])
}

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
              imageWidth: SPLASH_LOGO_WIDTH,
              dark: {
                ...opts.android?.dark,
                backgroundColor: BRAND_COLOR_DARK,
                image: SPLASH_LOGO,
                imageWidth: SPLASH_LOGO_WIDTH,
              },
            },
          },
        ]
      }
      if (pname === 'expo-notifications') {
        return [pname, {...opts, icon: NOTIFICATION_ICON, color: BRAND_COLOR}]
      }
      if (pname === '@bsky.app/expo-dynamic-app-icon') {
        /** @type {Record<string, any>} */
        const icons = {}
        for (const icon of EXTRA_ICONS) {
          const image = `${ASSET_DIR}/icons/${icon}.png`
          icons[`fork_${icon}`] = {
            ios: image,
            android: image,
            prerendered: true,
          }
        }
        return [pname, icons]
      }
      return p
    })

  /** @type {any[]} */
  const plugins = expo.plugins
  plugins.push(withExtraLogos)

  if (expo.extra?.eas) {
    // Bluesky's EAS project; the fork builds locally or in its own CI.
    delete expo.extra.eas.projectId
  }

  return config
}
