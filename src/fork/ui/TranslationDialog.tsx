/*
 * Translation for places with no room to show it inline: direct messages and
 * the full-screen video feed.
 */
import {useEffect, useState} from 'react'
import {View} from 'react-native'

import {useGoogleTranslate} from '#/lib/hooks/useGoogleTranslate'
import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import * as Dialog from '#/components/Dialog'
import {Loader} from '#/components/Loader'
import {Text} from '#/components/Typography'
import {useForkStrings} from '../i18n'
import {forkTranslatePost} from '../translate'
import {translateOnDevice} from '../translate/device'

type State =
  {status: 'loading'} | {status: 'done'; text: string} | {status: 'failed'}

export function TranslationDialogInner({
  text,
  targetLanguage,
  postUri,
}: {
  text: string
  targetLanguage: string
  postUri?: string
}) {
  const t = useTheme()
  const s = useForkStrings()
  const control = Dialog.useDialogContext()
  const openGoogleTranslate = useGoogleTranslate()
  const [state, setState] = useState<State>({status: 'loading'})

  useEffect(() => {
    let isCurrent = true
    const onDevice = () => translateOnDevice(text, targetLanguage)
    const request = postUri
      ? forkTranslatePost({uri: postUri, text, targetLanguage, onDevice})
      : onDevice()
    request.then(
      res => {
        if (isCurrent) setState({status: 'done', text: res.translatedText})
      },
      () => {
        if (isCurrent) setState({status: 'failed'})
      },
    )
    return () => {
      isCurrent = false
    }
  }, [text, targetLanguage, postUri])

  return (
    <Dialog.ScrollableInner label={s.translationTitle}>
      <View style={[a.gap_lg]}>
        <Text style={[a.text_xl, a.font_bold]}>{s.translationTitle}</Text>
        {state.status === 'loading' ? (
          <View style={[a.align_center, a.py_xl]}>
            <Loader size="lg" />
          </View>
        ) : (
          <Text emoji selectable style={[a.text_md, a.leading_snug]}>
            {state.status === 'done' ? state.text : s.translationFailed}
          </Text>
        )}
        <Text
          emoji
          style={[a.text_sm, a.leading_snug, t.atoms.text_contrast_medium]}>
          {text}
        </Text>
        <View style={[a.gap_sm]}>
          {state.status === 'failed' && (
            <Button
              label={s.translationOpenGoogle}
              size="large"
              color="primary"
              onPress={() => {
                control.close(
                  () => void openGoogleTranslate(text, targetLanguage),
                )
              }}>
              <ButtonText>{s.translationOpenGoogle}</ButtonText>
            </Button>
          )}
          <Button
            label={s.settingsClose}
            size="large"
            color="secondary"
            onPress={() => control.close()}>
            <ButtonText>{s.settingsClose}</ButtonText>
          </Button>
        </View>
      </View>
    </Dialog.ScrollableInner>
  )
}
