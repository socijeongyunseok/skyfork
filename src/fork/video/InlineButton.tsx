import {Pressable, View, type ViewStyle} from 'react-native'

import {HITSLOP_10} from '#/lib/constants'
import {atoms as a, useTheme} from '#/alf'
import {type Props as SVGIconProps} from '#/components/icons/common'

/** Looks like the player's own buttons in the corners of a video. */
export function InlineButton({
  icon: Icon,
  label,
  onPress,
  style,
  testID,
}: {
  icon: React.ComponentType<SVGIconProps>
  label: string
  onPress: () => void
  style: ViewStyle
  testID: string
}) {
  const t = useTheme()
  return (
    <View
      style={[
        a.absolute,
        a.rounded_full,
        a.justify_center,
        {
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          paddingHorizontal: 4,
          paddingVertical: 4,
          bottom: 6,
          minHeight: 21,
          minWidth: 21,
        },
        style,
      ]}>
      <Pressable
        testID={testID}
        onPress={onPress}
        style={a.flex_1}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint=""
        hitSlop={HITSLOP_10}>
        <Icon width={13} fill={t.palette.white} />
      </Pressable>
    </View>
  )
}
