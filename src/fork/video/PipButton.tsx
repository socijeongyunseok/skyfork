import {SquareBehindSquare4_Stroke2_Corner0_Rounded as PipIcon} from '#/components/icons/SquareBehindSquare4'
import {useForkStrings} from '../i18n'
import {InlineButton} from './InlineButton'
import {isPipAvailable} from './pip'

/** Sits next to the mute button on videos in the feed. */
export function ForkPipButton({onPress}: {onPress: () => void}) {
  const s = useForkStrings()
  if (!isPipAvailable()) return null
  return (
    <InlineButton
      testID="forkPipInlineBtn"
      icon={PipIcon}
      label={s.pipOpen}
      onPress={onPress}
      style={{right: 39}}
    />
  )
}
