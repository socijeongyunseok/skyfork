import {View} from 'react-native'

import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonIcon, ButtonText} from '#/components/Button'
import * as Dialog from '#/components/Dialog'
import {
  ArrowBottom_Stroke2_Corner0_Rounded as DownIcon,
  ArrowTop_Stroke2_Corner0_Rounded as UpIcon,
} from '#/components/icons/Arrow'
import {
  Eye_Stroke2_Corner0_Rounded as ShownIcon,
  EyeSlash_Stroke2_Corner0_Rounded as HiddenIcon,
} from '#/components/icons/Eye'
import {Text} from '#/components/Typography'
import {useForkStrings} from '../i18n'
import {useProfileLayout} from '../prefs'
import {
  DEFAULT_LAYOUT,
  moveSection,
  type SectionId,
  toggleSection,
} from '../profile/groups'

export function ProfileTabsDialogInner() {
  const t = useTheme()
  const s = useForkStrings()
  const control = Dialog.useDialogContext()
  const [saved, setLayout] = useProfileLayout()
  const layout = saved ?? DEFAULT_LAYOUT
  const {groups, hidden} = layout

  const names: Record<SectionId, string> = {
    posts: s.tabAll,
    authored: s.tabAuthored,
    reposts: s.tabReposts,
    replies: s.optionReplies,
    media: s.optionMedia,
    videos: s.optionVideos,
    likes: s.sectionLikes,
    feeds: s.sectionFeeds,
    'starter-packs': s.sectionStarterPacks,
    lists: s.sectionLists,
  }

  return (
    <Dialog.ScrollableInner label={s.tabsTitle}>
      <View style={[a.gap_lg]}>
        <View style={[a.gap_xs]}>
          <Text style={[a.text_2xl, a.font_bold]}>{s.tabsTitle}</Text>
          <Text
            style={[a.text_sm, a.leading_snug, t.atoms.text_contrast_medium]}>
            {s.tabsDescription}
          </Text>
        </View>

        <View style={[a.gap_sm]}>
          {groups.map((group, groupIndex) => (
            <View
              key={group[0]}
              style={[a.rounded_md, a.px_md, a.py_xs, t.atoms.bg_contrast_25]}>
              {group.map((id, index) => {
                const name = names[id]
                const isHidden = hidden.includes(id)
                const isAlone = group.length === 1
                return (
                  <View
                    key={id}
                    testID={`forkTabRow-${id}`}
                    style={[a.flex_row, a.align_center, a.gap_xs, a.py_xs]}>
                    <Text
                      style={[
                        a.flex_1,
                        a.text_md,
                        isHidden && [
                          t.atoms.text_contrast_low,
                          a.strike_through,
                        ],
                      ]}>
                      {name}
                    </Text>
                    <Button
                      label={isHidden ? s.tabsShow(name) : s.tabsHide(name)}
                      testID={`forkTabHide-${id}`}
                      size="small"
                      shape="round"
                      variant="ghost"
                      color="secondary"
                      onPress={() => setLayout(toggleSection(layout, id))}>
                      <ButtonIcon icon={isHidden ? HiddenIcon : ShownIcon} />
                    </Button>
                    <Button
                      label={s.tabsUp(name)}
                      testID={`forkTabUp-${id}`}
                      size="small"
                      shape="round"
                      variant="ghost"
                      color="secondary"
                      disabled={groupIndex === 0 && index === 0 && isAlone}
                      onPress={() => setLayout(moveSection(layout, id, -1))}>
                      <ButtonIcon icon={UpIcon} />
                    </Button>
                    <Button
                      label={s.tabsDown(name)}
                      testID={`forkTabDown-${id}`}
                      size="small"
                      shape="round"
                      variant="ghost"
                      color="secondary"
                      disabled={groupIndex === groups.length - 1 && isAlone}
                      onPress={() => setLayout(moveSection(layout, id, 1))}>
                      <ButtonIcon icon={DownIcon} />
                    </Button>
                  </View>
                )
              })}
            </View>
          ))}
        </View>

        <View style={[a.flex_row, a.gap_sm]}>
          <Button
            label={s.tabsReset}
            testID="forkTabsReset"
            size="large"
            color="secondary"
            style={[a.flex_1]}
            disabled={!saved}
            onPress={() => setLayout(undefined)}>
            <ButtonText>{s.tabsReset}</ButtonText>
          </Button>
          <Button
            label={s.settingsClose}
            size="large"
            color="primary"
            style={[a.flex_1]}
            onPress={() => control.close()}>
            <ButtonText>{s.settingsClose}</ButtonText>
          </Button>
        </View>
      </View>
    </Dialog.ScrollableInner>
  )
}
