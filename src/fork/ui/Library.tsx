/*
 * Wraps the saved posts screen: a switch between saved posts and history, and
 * search and folders on top of the saved posts list.
 */
import {createContext, useContext, useEffect, useMemo, useState} from 'react'
import {View} from 'react-native'

import {useSession} from '#/state/session'
import {EmptyState} from '#/view/com/util/EmptyState'
import {atoms as a, useTheme} from '#/alf'
import {SearchInput} from '#/components/forms/SearchInput'
import * as SegmentedControl from '#/components/forms/SegmentedControl'
import {MagnifyingGlass_Stroke2_Corner0_Rounded as SearchIcon} from '#/components/icons/MagnifyingGlass'
import {Pencil_Stroke2_Corner0_Rounded as PencilIcon} from '#/components/icons/Pencil'
import * as Layout from '#/components/Layout'
import {type app} from '#/lexicons'
import {useForkStrings} from '../i18n'
import {useFolderState} from '../library/folders'
import {getPostSearchText, matchesQuery} from '../library/search'
import {type Chip, Chips} from './Chips'
import {openForkDialog} from './dialogs'
import {HistoryList} from './HistoryList'

const ALL = 'all'
const NONE = 'none'
const EDIT = 'edit'

type Filter = {query: string; folderId: string}

const FilterContext = createContext<Filter>({query: '', folderId: ALL})
FilterContext.displayName = 'ForkBookmarkFilterContext'

export function ForkLibrary({children}: {children: React.ReactNode}) {
  const t = useTheme()
  const s = useForkStrings()
  const {currentAccount} = useSession()
  const [{folders}] = useFolderState(currentAccount?.did)
  const [tab, setTab] = useState<'saved' | 'history'>('saved')
  const [query, setQuery] = useState('')
  const [selectedId, setFolderId] = useState(ALL)

  // The selected folder may have just been deleted.
  const selected = folders.find(f => f.id === selectedId)
  const folderId = selectedId === NONE || selected ? selectedId : ALL

  const chips: Chip[] = [
    {key: ALL, label: s.folderAll},
    ...(folders.length ? [{key: NONE, label: s.folderNone}] : []),
    ...folders.map(f => ({key: f.id, label: f.name})),
    ...(selected
      ? [
          {
            key: EDIT,
            label: s.folderRename,
            icon: PencilIcon,
            accessibilityLabel: s.folderManage(selected.name),
          },
        ]
      : []),
  ]

  const filter = useMemo(
    () => ({query: query.trim(), folderId}),
    [query, folderId],
  )

  return (
    <>
      <Layout.Center style={[a.py_sm, a.border_b, t.atoms.border_contrast_low]}>
        <View style={[a.gap_sm]}>
          <View style={[a.px_lg]}>
            <SegmentedControl.Root
              label={s.libraryBookmarks}
              type="tabs"
              size="small"
              value={tab}
              onChange={setTab}>
              <SegmentedControl.Item value="saved" label={s.libraryBookmarks}>
                <SegmentedControl.ItemText>
                  {s.libraryBookmarks}
                </SegmentedControl.ItemText>
              </SegmentedControl.Item>
              <SegmentedControl.Item value="history" label={s.libraryHistory}>
                <SegmentedControl.ItemText>
                  {s.libraryHistory}
                </SegmentedControl.ItemText>
              </SegmentedControl.Item>
            </SegmentedControl.Root>
          </View>
          {tab === 'saved' && (
            <>
              <View style={[a.px_lg]}>
                <SearchInput
                  label={s.searchBookmarks}
                  value={query}
                  onChangeText={setQuery}
                  onClearText={() => setQuery('')}
                />
              </View>
              {folders.length > 0 && (
                <Chips
                  chips={chips}
                  selected={folderId}
                  onSelect={key => {
                    if (key === EDIT) {
                      openForkDialog({type: 'editFolder', folderId})
                    } else {
                      setFolderId(key)
                    }
                  }}
                />
              )}
            </>
          )}
        </View>
      </Layout.Center>
      {tab === 'saved' ? (
        <FilterContext.Provider value={filter}>
          {children}
        </FilterContext.Provider>
      ) : (
        <HistoryList did={currentAccount?.did} />
      )}
    </>
  )
}

type BookmarkListItem = {
  type: string
  key: string
  bookmark?: {item: {uri: string}}
}

export function filterBookmarks<T extends BookmarkListItem>(
  items: T[],
  {query, folderId}: Filter,
  folderItems: Record<string, string[]>,
): T[] {
  return items.filter(item => {
    if (!item.bookmark) return false
    const ids = folderItems[item.bookmark.item.uri] ?? []
    if (folderId === NONE && ids.length) return false
    if (folderId !== NONE && folderId !== ALL && !ids.includes(folderId)) {
      return false
    }
    if (!query) return true
    // Deleted posts have nothing left to search.
    if (item.type !== 'bookmark') return false
    const post = item.bookmark.item as app.bsky.feed.defs.PostView
    return matchesQuery(getPostSearchText(post), query)
  })
}

/**
 * Applies the search and folder to the loaded bookmarks. The server can do
 * neither, so while a filter is on this keeps loading until it has them all.
 */
export function useForkBookmarkFilter<T extends BookmarkListItem>(
  items: T[],
  {
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    hasError,
  }: {
    hasNextPage: boolean
    isFetchingNextPage: boolean
    fetchNextPage: () => Promise<unknown>
    hasError: boolean
  },
) {
  const s = useForkStrings()
  const {currentAccount} = useSession()
  const [state] = useFolderState(currentAccount?.did)
  const filter = useContext(FilterContext)
  const isFiltering = filter.query !== '' || filter.folderId !== ALL

  const filtered = useMemo(
    () => (isFiltering ? filterBookmarks(items, filter, state.items) : items),
    [isFiltering, items, filter, state.items],
  )

  const shouldLoadMore =
    isFiltering && hasNextPage && !isFetchingNextPage && !hasError
  useEffect(() => {
    if (shouldLoadMore) fetchNextPage().catch(() => {})
  }, [shouldLoadMore, fetchNextPage])

  const isLoading = hasNextPage && !hasError
  return {
    items: filtered,
    emptyComponent: isFiltering ? (
      <EmptyState
        icon={SearchIcon}
        message={
          isLoading
            ? s.searchLoading
            : filter.query
              ? s.searchNoResults
              : s.folderNoPosts
        }
        style={[a.pt_3xl]}
      />
    ) : undefined,
  }
}
