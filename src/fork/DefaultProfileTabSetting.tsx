import {View} from 'react-native'

import * as SettingsList from '#/screens/Settings/components/SettingsList'
import {atoms as a, useTheme} from '#/alf'
import * as Toggle from '#/components/forms/Toggle'
import {PersonGroup_Stroke2_Corner2_Rounded as ProfileIcon} from '#/components/icons/Person'
import {Text} from '#/components/Typography'
import {
  FORK_DEFAULT_TABS,
  type ForkDefaultTab,
  normalizeDefaultTab,
  useDefaultProfileTab,
} from './defaultProfileTab'
import {useForkStrings} from './i18n'
import {openForkDialog} from './ui/dialogs'

/** Radio group rendered inside the "Content and media" settings screen. */
export function DefaultProfileTabSetting() {
  const t = useTheme()
  const s = useForkStrings()
  const [defaultTab, setDefaultTab] = useDefaultProfileTab()

  const labels: Record<ForkDefaultTab, string> = {
    posts: s.optionAll,
    authored: s.optionAuthored,
    reposts: s.optionReposts,
    replies: s.optionReplies,
    media: s.optionMedia,
    videos: s.optionVideos,
  }

  return (
    <>
      <SettingsList.Group>
        <SettingsList.ItemIcon icon={ProfileIcon} />
        <SettingsList.ItemText>{s.defaultTabTitle}</SettingsList.ItemText>
        <View style={[a.w_full, a.gap_md]}>
          <Text style={[a.leading_snug, t.atoms.text_contrast_medium]}>
            {s.defaultTabDescription}
          </Text>
          <Toggle.Group
            label={s.defaultTabTitle}
            type="radio"
            values={[defaultTab]}
            onChange={values => setDefaultTab(normalizeDefaultTab(values[0]))}>
            <View style={[a.gap_sm, a.flex_1]}>
              {FORK_DEFAULT_TABS.map(tab => (
                <Toggle.Item
                  key={tab}
                  name={tab}
                  label={labels[tab]}
                  testID={`forkDefaultProfileTab-${tab}`}>
                  <Toggle.Radio />
                  <Toggle.LabelText>{labels[tab]}</Toggle.LabelText>
                </Toggle.Item>
              ))}
            </View>
          </Toggle.Group>
        </View>
      </SettingsList.Group>
      <SettingsList.PressableItem
        label={s.tabsTitle}
        testID="forkProfileTabsItem"
        onPress={() => openForkDialog({type: 'profileTabs'})}>
        <SettingsList.ItemIcon icon={ProfileIcon} />
        <SettingsList.ItemText>{s.tabsTitle}</SettingsList.ItemText>
        <SettingsList.Chevron />
      </SettingsList.PressableItem>
    </>
  )
}
