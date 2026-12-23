import {StyleSheet, View} from 'react-native'
import Svg, {Defs, LinearGradient, Path, Rect, Stop} from 'react-native-svg'
import {Image} from 'expo-image'

import {atoms as a, useTheme} from '#/alf'
// @ts-expect-error images have no types
import skyArt from '../../../fork/assets/login/sky.webp'
import {useLoginBackground} from '../prefs'
import {getLoginPhotoUri} from './loginPhoto'

/** Behind the sign-in buttons on the first screen. */
export function LoginArt() {
  const t = useTheme()
  const {background, photo} = useLoginBackground()

  if (background === 'hills') return <Hills />

  return (
    <View style={[a.absolute, a.inset_0]}>
      <Image
        accessibilityIgnoresInvertColors
        source={background === 'sky' ? skyArt : {uri: getLoginPhotoUri(photo)}}
        contentFit="cover"
        style={[a.absolute, a.inset_0]}
      />
      {t.name !== 'light' && (
        <View
          style={[
            a.absolute,
            a.inset_0,
            {backgroundColor: 'rgba(0, 0, 0, 0.4)'},
          ]}
        />
      )}
    </View>
  )
}

/** Drawn in the accent color, so it follows the one picked in settings. */
function Hills() {
  const t = useTheme()
  const isLight = t.name === 'light'
  const {palette} = t
  return (
    <Svg
      style={StyleSheet.absoluteFill}
      width="100%"
      height="100%"
      viewBox="0 0 100 100"
      preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="forkSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={palette.contrast_0} />
          <Stop
            offset="0.75"
            stopColor={isLight ? palette.primary_100 : palette.primary_50}
          />
        </LinearGradient>
      </Defs>
      <Rect width="100" height="100" fill="url(#forkSky)" />
      <Path
        d="M0 71C18 63 38 62 56 68s30 7 44-3v35H0Z"
        fill={isLight ? palette.primary_300 : palette.primary_200}
      />
      {/* White text sits on this one. */}
      <Path
        d="M0 80C30 75 65 76 100 82v18H0Z"
        fill={isLight ? palette.primary_600 : palette.primary_300}
      />
    </Svg>
  )
}

/** The text under the buttons is white, and pictures can be any color. */
export function useLoginLook() {
  const t = useTheme()
  const {background} = useLoginBackground()
  const isPicture = background !== 'hills'
  return {
    isPicture,
    logoFill:
      isPicture || t.name !== 'light' ? t.palette.white : t.palette.primary_500,
  }
}
