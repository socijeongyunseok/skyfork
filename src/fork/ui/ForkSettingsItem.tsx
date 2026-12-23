import * as SettingsList from '#/screens/Settings/components/SettingsList'
import {SettingsGear2_Stroke2_Corner0_Rounded as GearIcon} from '#/components/icons/SettingsGear2'
import {useForkStrings} from '../i18n'
import {openForkDialog} from './dialogs'

export function ForkSettingsItem() {
  const s = useForkStrings()
  return (
    <SettingsList.PressableItem
      label={s.settingsTitle}
      testID="forkSettingsItem"
      onPress={() => openForkDialog({type: 'settings'})}>
      <SettingsList.ItemIcon icon={GearIcon} />
      <SettingsList.ItemText>{s.settingsTitle}</SettingsList.ItemText>
      <SettingsList.Chevron />
    </SettingsList.PressableItem>
  )
}
