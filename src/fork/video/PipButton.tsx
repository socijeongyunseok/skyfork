import {Pressable, View} from 'react-native'

import {HITSLOP_10} from '#/lib/constants'
import {atoms as a, useTheme} from '#/alf'
import {SquareBehindSquare4_Stroke2_Corner0_Rounded as PipIcon} from '#/components/icons/SquareBehindSquare4'
import {useForkStrings} from '../i18n'
import {isPipAvailable} from './pip'

/** Sits next to the mute button on videos in the feed. */
export function ForkPipButton({onPress}: {onPress: () => void}) {
  const t = useTheme()
  const s = useForkStrings()
  if (!isPipAvailable()) return null
  return (
    <View
      style={[
        a.absolute,
        a.rounded_full,
        a.justify_center,
        // Same size and height as the player's own buttons.
        {
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          paddingHorizontal: 4,
          paddingVertical: 4,
          bottom: 6,
          right: 39,
          minHeight: 21,
          minWidth: 21,
        },
      ]}>
      <Pressable
        testID="forkPipInlineBtn"
        onPress={onPress}
        style={a.flex_1}
        accessibilityRole="button"
        accessibilityLabel={s.pipOpen}
        accessibilityHint=""
        hitSlop={HITSLOP_10}>
        <PipIcon width={13} fill={t.palette.white} />
      </Pressable>
    </View>
  )
}
