/*
 * The start screen, in place of `#/Splash`. It picks up where the system's own
 * leaves off (same colour, same logo, same size), then the logo draws back a
 * little and rushes at you, and the app is behind it.
 */
import {useCallback, useEffect, useState} from 'react'
import {AccessibilityInfo, Dimensions, useColorScheme, View} from 'react-native'
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import {useSafeAreaInsets} from 'react-native-safe-area-context'
import Svg from 'react-native-svg'
import {scheduleOnRN} from 'react-native-worklets'
import * as SplashScreen from 'expo-splash-screen'

import {Logotype} from '#/view/icons/Logotype'
import {atoms as a, useBreakpoints} from '#/alf'
import {type LogoId, useLogo, useStartAnimation} from '../prefs'
import {FORK_MARK_VIEWBOX, ForkMark} from './mark'
import {getSystemSplashLogo, setSystemSplashLogo} from './systemSplash'

/** In dp, about as wide as Bluesky's butterfly. Same in fork/app-config.js. */
const LOGO_SIZE = 120
/** Drawn larger than shown, or it would be a blur by the time it's close. */
const DRAWN_SIZE = 1000

const INTRO_MS = 300
const SHRINK_MS = 320
const ZOOM_MS = 520
/** Without the animation, how long it takes to fade. */
const FADE_MS = 250
/** How small it gets, and how big, compared to `LOGO_SIZE`. */
const SHRUNK = 0.78
const ZOOMED = 45

/** The point of each logo to fly into: solid all around, near the middle. */
const FOCUS: Record<LogoId, [x: number, y: number]> = {
  emu: [59.5, 62.8],
  emu_stare: [44.2, 86.2],
  emu_side: [60, 58.5],
  dragonfly: [50, 34],
  heron: [28.5, 75],
  heron_fish: [36, 45.5],
  penguin_fox: [41.5, 46.8],
  fork: [50, 60.2],
}

export function Splash({
  isReady: isAppReady,
  children,
}: React.PropsWithChildren<{isReady: boolean}>) {
  'use no memo'
  const insets = useSafeAreaInsets()
  const {gtMobile} = useBreakpoints()
  const [pickedLogo] = useLogo()
  const [isAnimationOn] = useStartAnimation()
  // Changing these in settings takes effect the next time the app starts.
  const [logo] = useState(pickedLogo)
  const [isAnimated] = useState(isAnimationOn)
  // If not, it fades in over the system's.
  const [isSameLogo] = useState(() => logo === getSystemSplashLogo())
  const intro = useSharedValue(0)
  const shrink = useSharedValue(0)
  const zoom = useSharedValue(0)
  const [isDone, setIsDone] = useState(false)
  const [height, setHeight] = useState(0)
  const [reduceMotion, setReduceMotion] = useState<boolean>()
  const isReady = isAppReady && height > 0 && reduceMotion !== undefined

  /** Only fades: turned off in the app or the system. */
  const isStill = !isAnimated || reduceMotion === true

  const backgroundColor = useColorScheme() === 'dark' ? '#890D37' : '#A4083C'

  // The system centers its logo on the whole screen.
  const isFullHeight = Math.abs(Dimensions.get('screen').height - height) < 2
  const offsetY = isFullHeight ? 0 : -insets.top / 2
  const [focusX, focusY] = FOCUS[logo]

  const logoStyle = useAnimatedStyle(() => {
    const z = isStill ? 0 : zoom.get()
    const s = isStill ? 0 : shrink.get()
    const scale =
      (LOGO_SIZE / DRAWN_SIZE) *
      interpolate(s, [0, 1], [1, SHRUNK]) *
      // Exponential, so it looks like it's coming closer at a steady speed.
      Math.pow(ZOOMED, z) *
      (isSameLogo ? 1 : interpolate(intro.get(), [0, 1], [0.8, 1], 'clamp'))
    // Bring the focus to the middle on the way in.
    const pull =
      interpolate(z, [0, 0.6], [0, 1], 'clamp') * scale * (DRAWN_SIZE / 100)
    return {
      opacity:
        (isSameLogo ? 1 : intro.get()) *
        interpolate(zoom.get(), [0.6, 0.95], [1, 0], 'clamp'),
      transform: [
        {translateX: (50 - focusX) * pull},
        {translateY: offsetY + (50 - focusY) * pull},
        {scale},
      ],
    }
  })

  const nameStyle = useAnimatedStyle(() => ({
    opacity: intro.get() * interpolate(zoom.get(), [0, 0.3], [1, 0], 'clamp'),
  }))

  const backgroundStyle = useAnimatedStyle(() => ({
    opacity: interpolate(zoom.get(), [0.35, 0.8], [1, 0], 'clamp'),
  }))

  /**
   * Keep the app opaque so iOS blur/glass effects can initialize while the
   * splash hides it. No scale on tablet layouts, where it leaves the top of
   * the sidebar blurred by its scroll edge effect after launch.
   */
  const appStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale:
          gtMobile || isStill
            ? 1
            : interpolate(zoom.get(), [0.3, 1], [1.1, 1], 'clamp'),
      },
    ],
  }))

  useEffect(() => {
    if (isReady) setSystemSplashLogo(pickedLogo)
  }, [isReady, pickedLogo])

  const onFinish = useCallback(() => setIsDone(true), [])

  useEffect(() => {
    if (!isReady) return
    void SplashScreen.hideAsync()
      .catch(() => {})
      .then(() => {
        const finish = () => {
          'worklet'
          scheduleOnRN(onFinish)
        }
        if (isStill) {
          zoom.set(withTiming(1, {duration: FADE_MS}, finish))
          return
        }
        intro.set(
          withTiming(1, {duration: INTRO_MS, easing: Easing.out(Easing.cubic)}),
        )
        shrink.set(
          withDelay(
            INTRO_MS,
            withTiming(1, {
              duration: SHRINK_MS,
              easing: Easing.inOut(Easing.quad),
            }),
          ),
        )
        zoom.set(
          withDelay(
            INTRO_MS + SHRINK_MS,
            withTiming(
              1,
              {duration: ZOOM_MS, easing: Easing.in(Easing.quad)},
              finish,
            ),
          ),
        )
      })
  }, [isReady, isStill, intro, shrink, zoom, onFinish])

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => setReduceMotion(false))
  }, [])

  return (
    <View
      style={[
        a.flex_1,
        {backgroundColor: isDone ? undefined : backgroundColor},
      ]}
      onLayout={e => setHeight(e.nativeEvent.layout.height)}>
      {isReady && (
        <Animated.View style={[a.flex_1, appStyle]}>{children}</Animated.View>
      )}

      {!isDone && (
        <Animated.View
          pointerEvents="none"
          style={[a.absolute, a.inset_0, {backgroundColor}, backgroundStyle]}>
          <Animated.View
            style={[
              a.absolute,
              a.align_center,
              {left: 0, right: 0, bottom: insets.bottom + 40},
              nameStyle,
            ]}>
            <Logotype fill="#fff" width={90} />
          </Animated.View>
        </Animated.View>
      )}

      {isReady && !isDone && (
        <Animated.View
          pointerEvents="none"
          style={[
            a.absolute,
            a.inset_0,
            a.align_center,
            a.justify_center,
            logoStyle,
          ]}>
          <Svg
            viewBox={FORK_MARK_VIEWBOX}
            style={{width: DRAWN_SIZE, height: DRAWN_SIZE}}>
            <ForkMark color="#fff" logo={logo} />
          </Svg>
        </Animated.View>
      )}
    </View>
  )
}
