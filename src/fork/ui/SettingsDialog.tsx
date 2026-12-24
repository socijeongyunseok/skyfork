import {useState} from 'react'
import {View} from 'react-native'

import {logger} from '#/logger'
import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonIcon, ButtonText} from '#/components/Button'
import * as Dialog from '#/components/Dialog'
import {Divider} from '#/components/Divider'
import * as TextField from '#/components/forms/TextField'
import * as Toggle from '#/components/forms/Toggle'
import {Loader} from '#/components/Loader'
import * as Toast from '#/components/Toast'
import {Text} from '#/components/Typography'
import {useForkStrings} from '../i18n'
import {BackupFormatError, exportBackup, importBackup} from '../library/backup'
import {setHistory} from '../library/history'
import {
  DEFAULT_GEMINI_MODEL,
  normalizeModel,
  normalizeUndoSeconds,
  UNDO_SECONDS_OPTIONS,
  useGeminiPrefs,
  useHistoryEnabled,
  useUndoSeconds,
} from '../prefs'
import {resetFallbackState, testGemini} from '../translate'
import {clearTranslationCache} from '../translate/cache'
import {GeminiError} from '../translate/gemini'

export function SettingsDialogInner({did}: {did: string | undefined}) {
  const s = useForkStrings()
  const control = Dialog.useDialogContext()
  return (
    <Dialog.ScrollableInner label={s.settingsTitle}>
      <View style={[a.gap_xl]}>
        <Text style={[a.text_2xl, a.font_bold]}>{s.settingsTitle}</Text>
        <GeminiSection />
        <Divider />
        <UndoSection />
        <Divider />
        <HistorySection did={did} />
        <Divider />
        <BackupSection did={did} />
        <Button
          label={s.settingsClose}
          size="large"
          color="secondary"
          onPress={() => control.close()}>
          <ButtonText>{s.settingsClose}</ButtonText>
        </Button>
      </View>
    </Dialog.ScrollableInner>
  )
}

function SectionHeading({
  title,
  description,
}: {
  title: string
  description: string
}) {
  const t = useTheme()
  return (
    <View style={[a.gap_xs, a.flex_1]}>
      <Text style={[a.text_lg, a.font_semi_bold]}>{title}</Text>
      <Text style={[a.text_sm, a.leading_snug, t.atoms.text_contrast_medium]}>
        {description}
      </Text>
    </View>
  )
}

function ToggleSection({
  name,
  title,
  description,
  value,
  onChange,
}: {
  name: string
  title: string
  description: string
  value: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <Toggle.Item name={name} label={title} value={value} onChange={onChange}>
      <View style={[a.flex_1, a.flex_row, a.gap_md, a.align_start]}>
        <SectionHeading title={title} description={description} />
        <Toggle.Platform />
      </View>
    </Toggle.Item>
  )
}

function GeminiSection() {
  const t = useTheme()
  const s = useForkStrings()
  const prefs = useGeminiPrefs()
  // Saved on every change: closing the sheet by swiping must not lose the key.
  const [test, setTest] = useState<
    {status: 'running'} | {status: 'done'; ok: boolean; message: string}
  >()

  const onChange = () => {
    setTest(undefined)
    resetFallbackState()
    clearTranslationCache()
  }

  const onTest = async () => {
    setTest({status: 'running'})
    try {
      const sample = await testGemini({
        apiKey: prefs.apiKey.trim(),
        model: normalizeModel(prefs.model),
      })
      setTest({status: 'done', ok: true, message: s.geminiTestOk(sample)})
    } catch (e) {
      const kind = e instanceof GeminiError ? e.kind : 'other'
      setTest({status: 'done', ok: false, message: s.geminiTestFailed[kind]})
    }
  }

  return (
    <View style={[a.gap_md]}>
      <ToggleSection
        name="forkGemini"
        title={s.geminiTitle}
        description={s.geminiDescription}
        value={prefs.enabled}
        onChange={value => {
          prefs.setEnabled(value)
          onChange()
        }}
      />
      {prefs.enabled && (
        <>
          <View>
            <TextField.LabelText>{s.geminiKeyLabel}</TextField.LabelText>
            <TextField.Root>
              <Dialog.Input
                label={s.geminiKeyLabel}
                placeholder={s.geminiKeyHint}
                defaultValue={prefs.apiKey}
                onChangeText={value => {
                  prefs.setApiKey(value.trim())
                  onChange()
                }}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                testID="forkGeminiKeyInput"
              />
            </TextField.Root>
            <Text style={[a.text_sm, a.pt_xs, t.atoms.text_contrast_medium]}>
              {s.geminiKeyStored}
            </Text>
          </View>
          <View>
            <TextField.LabelText>{s.geminiModelLabel}</TextField.LabelText>
            <TextField.Root>
              <Dialog.Input
                label={s.geminiModelLabel}
                placeholder={DEFAULT_GEMINI_MODEL}
                defaultValue={prefs.model}
                onChangeText={value => {
                  prefs.setModel(value.trim())
                  onChange()
                }}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
              />
            </TextField.Root>
          </View>
          <Button
            label={s.geminiTest}
            size="small"
            color="secondary"
            disabled={!prefs.apiKey || test?.status === 'running'}
            onPress={() => void onTest()}>
            <ButtonText>{s.geminiTest}</ButtonText>
            {test?.status === 'running' && <ButtonIcon icon={Loader} />}
          </Button>
          {test?.status === 'done' && (
            <Text
              style={[
                a.text_sm,
                a.leading_snug,
                {
                  color: test.ok
                    ? t.palette.positive_600
                    : t.palette.negative_500,
                },
              ]}>
              {test.message}
            </Text>
          )}
        </>
      )}
    </View>
  )
}

function UndoSection() {
  const s = useForkStrings()
  const [seconds, setSeconds] = useUndoSeconds()
  return (
    <View style={[a.gap_md]}>
      <SectionHeading title={s.undoTitle} description={s.undoDescription} />
      <Toggle.Group
        label={s.undoTitle}
        type="radio"
        values={[String(seconds)]}
        onChange={values =>
          setSeconds(normalizeUndoSeconds(Number(values[0])))
        }>
        <View style={[a.gap_sm]}>
          {UNDO_SECONDS_OPTIONS.map(option => {
            const label = option ? s.undoSecondsOption(option) : s.undoOff
            return (
              <Toggle.Item key={option} name={String(option)} label={label}>
                <Toggle.Radio />
                <Toggle.LabelText>{label}</Toggle.LabelText>
              </Toggle.Item>
            )
          })}
        </View>
      </Toggle.Group>
    </View>
  )
}

function HistorySection({did}: {did: string | undefined}) {
  const s = useForkStrings()
  const [enabled, setEnabled] = useHistoryEnabled()
  const [isConfirming, setIsConfirming] = useState(false)
  return (
    <View style={[a.gap_md]}>
      <ToggleSection
        name="forkHistory"
        title={s.historyTitle}
        description={s.historyDescription}
        value={enabled}
        onChange={setEnabled}
      />
      {did &&
        (isConfirming ? (
          <View style={[a.gap_sm]}>
            <Text style={[a.text_sm, a.font_semi_bold]}>
              {s.historyClearTitle} {s.historyClearDescription}
            </Text>
            <View style={[a.flex_row, a.gap_sm]}>
              <Button
                label={s.historyClear}
                size="small"
                color="negative"
                onPress={() => {
                  setHistory(did, [])
                  setIsConfirming(false)
                }}>
                <ButtonText>{s.historyClear}</ButtonText>
              </Button>
              <Button
                label={s.cancel}
                size="small"
                color="secondary"
                onPress={() => setIsConfirming(false)}>
                <ButtonText>{s.cancel}</ButtonText>
              </Button>
            </View>
          </View>
        ) : (
          <Button
            label={s.historyClear}
            size="small"
            color="negative_subtle"
            onPress={() => setIsConfirming(true)}>
            <ButtonText>{s.historyClear}</ButtonText>
          </Button>
        ))}
    </View>
  )
}

function BackupSection({did}: {did: string | undefined}) {
  const s = useForkStrings()

  const run = async (
    action: (did: string) => Promise<boolean>,
    success: string,
  ) => {
    if (!did) return
    try {
      if (await action(did)) Toast.show(success, {type: 'success'})
    } catch (e) {
      logger.warn('fork: backup failed', {safeMessage: e})
      Toast.show(
        e instanceof BackupFormatError ? s.backupWrongFile : s.backupFailed,
        {type: 'error'},
      )
    }
  }

  return (
    <View style={[a.gap_md]}>
      <SectionHeading title={s.backupTitle} description={s.backupDescription} />
      <View style={[a.flex_row, a.gap_sm]}>
        <Button
          label={s.backupExport}
          size="small"
          color="secondary"
          style={[a.flex_1]}
          disabled={!did}
          onPress={() => void run(exportBackup, s.backupExported)}>
          <ButtonText>{s.backupExport}</ButtonText>
        </Button>
        <Button
          label={s.backupImport}
          size="small"
          color="secondary"
          style={[a.flex_1]}
          disabled={!did}
          onPress={() => void run(importBackup, s.backupImported)}>
          <ButtonText>{s.backupImport}</ButtonText>
        </Button>
      </View>
    </View>
  )
}
