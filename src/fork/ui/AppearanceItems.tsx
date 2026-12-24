import {useState} from 'react'
import {Pressable, View} from 'react-native'
import Svg from 'react-native-svg'

import {logger} from '#/logger'
import * as SettingsList from '#/screens/Settings/components/SettingsList'
import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonText} from '#/components/Button'
import * as TextField from '#/components/forms/TextField'
import * as Toggle from '#/components/forms/Toggle'
import {Check_Stroke2_Corner0_Rounded as CheckIcon} from '#/components/icons/Check'
import {ColorPalette_Stroke2_Corner0_Rounded as PaletteIcon} from '#/components/icons/ColorPalette'
import {Image_Stroke2_Corner2_Rounded as ImageIcon} from '#/components/icons/Image'
import {Play_Stroke2_Corner2_Rounded as PlayIcon} from '#/components/icons/Play'
import {Star_Stroke2_Corner0_Rounded as StarIcon} from '#/components/icons/Star'
import * as Toast from '#/components/Toast'
import {Text} from '#/components/Typography'
import {IS_NATIVE} from '#/env'
import {getLauncherLogo, setLauncherLogo} from '../brand/launcherIcon'
import {FORK_MARK_VIEWBOX, ForkMark} from '../brand/mark'
import {useForkStrings} from '../i18n'
import {
  LOGIN_BACKGROUNDS,
  type LoginBackground,
  LOGOS,
  useAccentColor,
  useLoginBackground,
  useLogo,
  useStartAnimation,
} from '../prefs'
import {LoginArt} from '../theme/LoginArt'
import {pickLoginPhoto} from '../theme/loginPhoto'
import {ACCENT_PRESETS, parseHex} from '../theme/palette'

/** Rendered in the "Appearance" settings screen. */
export function ForkAppearanceItems() {
  return (
    <>
      <LogoPicker />
      {IS_NATIVE && <StartAnimationToggle />}
      <AccentColor />
      <LoginBackgroundPicker />
    </>
  )
}

function StartAnimationToggle() {
  const s = useForkStrings()
  const [enabled, setEnabled] = useStartAnimation()
  return (
    <Toggle.Item
      type="checkbox"
      name="fork_start_animation"
      label={s.startAnimation}
      value={enabled}
      onChange={setEnabled}>
      <SettingsList.Item>
        <SettingsList.ItemIcon icon={PlayIcon} />
        <SettingsList.ItemText>{s.startAnimation}</SettingsList.ItemText>
        <Toggle.Platform />
      </SettingsList.Item>
    </Toggle.Item>
  )
}

function LogoPicker() {
  const t = useTheme()
  const s = useForkStrings()
  const [logo, setLogo] = useLogo()
  const [current, setCurrent] = useState(getLauncherLogo)

  return (
    <SettingsList.Group>
      <SettingsList.ItemIcon icon={StarIcon} />
      <SettingsList.ItemText>{s.logoTitle}</SettingsList.ItemText>
      <View style={[a.w_full, a.gap_md]}>
        <View style={[a.flex_row, a.flex_wrap, a.gap_sm]} role="radiogroup">
          {LOGOS.map(id => {
            const isSelected = id === logo
            return (
              <Pressable
                key={id}
                testID={`forkLogo-${id}`}
                accessibilityRole="radio"
                accessibilityState={{checked: isSelected}}
                accessibilityLabel={s.logoNames[id]}
                accessibilityHint=""
                onPress={() => setLogo(id)}
                style={[a.align_center, a.gap_xs]}>
                <View
                  style={[
                    a.rounded_md,
                    a.align_center,
                    a.justify_center,
                    a.border,
                    {width: 68, height: 68, borderWidth: 2},
                    isSelected
                      ? {
                          backgroundColor: t.palette.primary_500,
                          borderColor: t.palette.primary_500,
                        }
                      : [t.atoms.bg, t.atoms.border_contrast_low],
                  ]}>
                  <Svg width={44} height={44} viewBox={FORK_MARK_VIEWBOX}>
                    <ForkMark
                      logo={id}
                      color={
                        isSelected
                          ? t.palette.white
                          : t.atoms.text_contrast_high.color
                      }
                    />
                  </Svg>
                </View>
                <Text
                  style={[
                    a.text_xs,
                    isSelected
                      ? a.font_semi_bold
                      : t.atoms.text_contrast_medium,
                  ]}>
                  {s.logoNames[id]}
                </Text>
              </Pressable>
            )
          })}
        </View>
        {current !== undefined && (
          <View style={[a.gap_xs]}>
            <Button
              label={s.launcherIcon}
              testID="forkLauncherIconBtn"
              size="small"
              color="secondary"
              disabled={current === logo}
              onPress={() => {
                if (setLauncherLogo(logo)) setCurrent(logo)
                else Toast.show(s.launcherIconFailed, {type: 'error'})
              }}>
              <ButtonText>
                {current === logo ? s.launcherIconDone : s.launcherIcon}
              </ButtonText>
            </Button>
            {current !== logo && (
              <Text style={[a.text_sm, t.atoms.text_contrast_medium]}>
                {s.launcherIconNote}
              </Text>
            )}
          </View>
        )}
      </View>
    </SettingsList.Group>
  )
}

function AccentColor() {
  const t = useTheme()
  const s = useForkStrings()
  const [accent, setAccent] = useAccentColor()
  const [draft, setDraft] = useState<string>()
  const isInvalid = !!draft && !parseHex(draft)

  return (
    <SettingsList.Group>
      <SettingsList.ItemIcon icon={PaletteIcon} />
      <SettingsList.ItemText>{s.accentTitle}</SettingsList.ItemText>
      <View style={[a.w_full, a.gap_md]}>
        <View style={[a.flex_row, a.flex_wrap, a.gap_sm]} role="radiogroup">
          {ACCENT_PRESETS.map(({key, color}) => {
            const isSelected = color === accent
            return (
              <Pressable
                key={key}
                testID={`forkAccent-${key}`}
                accessibilityRole="radio"
                accessibilityState={{checked: isSelected}}
                accessibilityLabel={s.accentNames[key]}
                accessibilityHint=""
                onPress={() => {
                  setAccent(color)
                  setDraft(undefined)
                }}
                style={[
                  a.rounded_full,
                  a.align_center,
                  a.justify_center,
                  {width: 44, height: 44, backgroundColor: color},
                ]}>
                {isSelected && <CheckIcon size="md" fill={t.palette.white} />}
              </Pressable>
            )
          })}
        </View>
        <View style={[a.gap_xs]}>
          <TextField.LabelText>{s.accentCustom}</TextField.LabelText>
          <TextField.Root isInvalid={isInvalid}>
            <TextField.Input
              label={s.accentCustom}
              value={draft ?? accent}
              onChangeText={value => {
                setDraft(value)
                // Six digits only: "#a40" is on the way to "#a4083c".
                const isComplete = value.replace('#', '').trim().length === 6
                const color = isComplete ? parseHex(value) : null
                if (color) setAccent(color)
              }}
              onEndEditing={() => {
                const color = parseHex(draft)
                if (color) setAccent(color)
                setDraft(undefined)
              }}
              autoCapitalize="characters"
              autoCorrect={false}
              autoComplete="off"
              maxLength={7}
              testID="forkAccentInput"
            />
          </TextField.Root>
          <Text
            style={[a.text_sm, a.leading_snug, t.atoms.text_contrast_medium]}>
            {s.accentNote}
          </Text>
        </View>
      </View>
    </SettingsList.Group>
  )
}

function LoginBackgroundPicker() {
  const t = useTheme()
  const s = useForkStrings()
  const {background, setBackground, setPhoto} = useLoginBackground()

  const onChange = async (value: LoginBackground) => {
    if (value !== 'photo') {
      setBackground(value)
      return
    }
    try {
      const photo = await pickLoginPhoto()
      if (!photo) return
      setPhoto(photo)
      setBackground('photo')
    } catch (e) {
      logger.warn('fork: could not set login photo', {safeMessage: e})
      Toast.show(s.loginPhotoFailed, {type: 'error'})
    }
  }

  return (
    <SettingsList.Group>
      <SettingsList.ItemIcon icon={ImageIcon} />
      <SettingsList.ItemText>{s.loginTitle}</SettingsList.ItemText>
      <View style={[a.w_full, a.flex_row, a.gap_lg, a.align_center]}>
        <View
          style={[
            a.rounded_sm,
            a.overflow_hidden,
            a.border,
            t.atoms.border_contrast_medium,
            {width: 72, height: 144},
          ]}>
          <LoginArt />
        </View>
        <Toggle.Group
          label={s.loginTitle}
          type="radio"
          values={[background]}
          onChange={values => void onChange(values[0] as LoginBackground)}
          style={[a.flex_1]}>
          <View style={[a.gap_md]}>
            {LOGIN_BACKGROUNDS.filter(o => IS_NATIVE || o !== 'photo').map(
              option => (
                <Toggle.Item
                  key={option}
                  name={option}
                  label={s.loginBackgrounds[option]}>
                  <Toggle.Radio />
                  <Toggle.LabelText>
                    {s.loginBackgrounds[option]}
                  </Toggle.LabelText>
                </Toggle.Item>
              ),
            )}
          </View>
        </Toggle.Group>
      </View>
    </SettingsList.Group>
  )
}
