import {useMemo, useState} from 'react'
import {View} from 'react-native'
import {AtUri} from '@atproto/syntax'
import {useNavigation} from '@react-navigation/native'

import {useOpenLink} from '#/lib/hooks/useOpenLink'
import {useGetTimeAgo} from '#/lib/hooks/useTimeAgo'
import {type NavigationProp} from '#/lib/routes/types'
import {EmptyState} from '#/view/com/util/EmptyState'
import {List} from '#/view/com/util/List'
import {atoms as a, useTheme} from '#/alf'
import {Button, ButtonIcon} from '#/components/Button'
import {SearchInput} from '#/components/forms/SearchInput'
import {Bubble_Stroke2_Corner2_Rounded as PostIcon} from '#/components/icons/Bubble'
import {ChainLink_Stroke2_Corner0_Rounded as LinkIcon} from '#/components/icons/ChainLink'
import {Clock_Stroke2_Corner0_Rounded as ClockIcon} from '#/components/icons/Clock'
import {TimesLarge_Stroke2_Corner0_Rounded as XIcon} from '#/components/icons/Times'
import {VideoClip_Stroke2_Corner0_Rounded as VideoIcon} from '#/components/icons/VideoClip'
import {Text} from '#/components/Typography'
import {useForkStrings} from '../i18n'
import {
  getHistory,
  type HistoryEntry,
  type HistoryKind,
  setHistory,
  useHistory,
} from '../library/history'
import {matchesQuery} from '../library/search'
import {useHistoryEnabled} from '../prefs'
import {Chips} from './Chips'

const ICONS = {post: PostIcon, video: VideoIcon, link: LinkIcon}

const entryKey = (entry: HistoryEntry) => `${entry.kind}|${entry.uri}`

export function filterHistory(
  entries: HistoryEntry[],
  kind: HistoryKind | 'all',
  query: string,
) {
  return entries.filter(
    e =>
      (kind === 'all' || e.kind === kind) &&
      (!query ||
        matchesQuery(
          [
            e.text,
            e.name,
            e.handle,
            // An AT URI is an opaque id, but a web address is worth finding.
            e.kind === 'link' ? e.uri : undefined,
          ].join('\n'),
          query,
        )),
  )
}

export function HistoryList({did}: {did: string | undefined}) {
  const s = useForkStrings()
  const [isEnabled] = useHistoryEnabled()
  const entries = useHistory(did)
  const [kind, setKind] = useState<HistoryKind | 'all'>('all')
  const [query, setQuery] = useState('')

  const items = useMemo(
    () => filterHistory(entries, kind, query.trim()),
    [entries, kind, query],
  )

  return (
    <List
      data={items}
      keyExtractor={entryKey}
      renderItem={({item}: {item: HistoryEntry}) => (
        <HistoryRow entry={item} did={did} />
      )}
      keyboardShouldPersistTaps="handled"
      sideBorders={false}
      ListHeaderComponent={
        <View style={[a.gap_sm, a.py_sm]}>
          <View style={[a.px_lg]}>
            <SearchInput
              label={s.searchHistory}
              value={query}
              onChangeText={setQuery}
              onClearText={() => setQuery('')}
            />
          </View>
          <Chips
            chips={[
              {key: 'all', label: s.folderAll},
              {key: 'post', label: s.historyPosts},
              {key: 'video', label: s.historyVideos},
              {key: 'link', label: s.historyLinks},
            ]}
            selected={kind}
            onSelect={key => setKind(key as HistoryKind | 'all')}
          />
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          icon={ClockIcon}
          message={
            entries.length
              ? s.searchNoResults
              : isEnabled
                ? s.historyEmpty
                : s.historyOff
          }
          style={[a.pt_3xl]}
        />
      }
    />
  )
}

function HistoryRow({
  entry,
  did,
}: {
  entry: HistoryEntry
  did: string | undefined
}) {
  const t = useTheme()
  const s = useForkStrings()
  const navigation = useNavigation<NavigationProp>()
  const openLink = useOpenLink()
  const timeAgo = useGetTimeAgo()
  const Icon = ICONS[entry.kind]

  const title =
    entry.kind === 'link'
      ? entry.uri.replace(/^https?:\/\/(www\.)?/i, '')
      : entry.text ||
        s[entry.kind === 'video' ? 'historyVideos' : 'historyPosts']
  const author = entry.name || (entry.handle ? `@${entry.handle}` : undefined)

  const onPress = () => {
    if (entry.kind === 'link') {
      openLink(entry.uri)
      return
    }
    const {host, rkey} = new AtUri(entry.uri)
    navigation.push('PostThread', {name: host, rkey})
  }

  return (
    <View
      style={[
        a.flex_row,
        a.align_center,
        a.border_t,
        t.atoms.border_contrast_low,
      ]}>
      <Button
        label={[author, title].filter(Boolean).join(', ')}
        style={[a.flex_1]}
        onPress={onPress}>
        <View style={[a.flex_1, a.flex_row, a.gap_md, a.pl_lg, a.py_md]}>
          <Icon
            size="md"
            style={[a.mt_2xs]}
            fill={t.atoms.text_contrast_medium.color}
          />
          <View style={[a.flex_1, a.gap_2xs]}>
            <Text
              emoji
              numberOfLines={1}
              style={[a.text_sm, t.atoms.text_contrast_medium]}>
              {[author, timeAgo(entry.at, Date.now(), {format: 'long'})]
                .filter(Boolean)
                .join(' · ')}
            </Text>
            <Text emoji numberOfLines={2} style={[a.text_md, a.leading_snug]}>
              {title}
            </Text>
          </View>
        </View>
      </Button>
      <Button
        label={s.historyRemove}
        size="small"
        shape="round"
        variant="ghost"
        color="secondary"
        style={[a.mx_sm]}
        onPress={() => {
          if (!did) return
          setHistory(
            did,
            getHistory(did).filter(e => entryKey(e) !== entryKey(entry)),
          )
        }}>
        <ButtonIcon icon={XIcon} />
      </Button>
    </View>
  )
}
