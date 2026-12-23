import {useEffect, useState} from 'react'
import {View} from 'react-native'

import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import {Text} from '#/components/Typography'
import {useForkStrings} from '../i18n'
import {type UndoPublish} from '../useUndoPublish'

/** Covers the composer while a post is waiting, which also blocks edits. */
export function UndoPublishOverlay({undo}: {undo: UndoPublish}) {
  if (undo.sendAt === null) return null
  return <Countdown undo={undo} sendAt={undo.sendAt} />
}

function Countdown({undo, sendAt}: {undo: UndoPublish; sendAt: number}) {
  const t = useTheme()
  const s = useForkStrings()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(interval)
  }, [])

  const seconds = Math.max(1, Math.ceil((sendAt - now) / 1000))

  return (
    <View
      style={[a.absolute, a.inset_0, a.z_50, a.justify_end]}
      accessibilityViewIsModal>
      <View style={[a.absolute, a.inset_0, t.atoms.bg, {opacity: 0.7}]} />
      <View
        style={[
          a.m_lg,
          a.p_lg,
          a.gap_lg,
          a.rounded_md,
          a.border,
          t.atoms.bg,
          t.atoms.border_contrast_medium,
        ]}>
        <Text
          style={[a.text_lg, a.font_semi_bold, a.text_center]}
          accessibilityLiveRegion="polite">
          {s.undoCountdown(seconds)}
        </Text>
        <View style={[a.flex_row, a.gap_sm]}>
          <Button
            label={s.undoCancel}
            size="large"
            color="primary"
            style={[a.flex_1]}
            onPress={() => undo.undo()}
            testID="forkUndoPublishBtn">
            <ButtonText>{s.undoCancel}</ButtonText>
          </Button>
          <Button
            label={s.undoSendNow}
            size="large"
            color="secondary"
            style={[a.flex_1]}
            onPress={undo.sendNow}
            testID="forkSendNowBtn">
            <ButtonText>{s.undoSendNow}</ButtonText>
          </Button>
        </View>
      </View>
    </View>
  )
}
