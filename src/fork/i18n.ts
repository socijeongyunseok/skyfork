/*
 * Strings for fork-only UI.
 *
 * Kept out of the Lingui catalogs on purpose: `src/locale/locales/*` is
 * regenerated from Crowdin upstream, so adding messages there would conflict
 * on every sync. Korean is used for any `ko*` locale, English otherwise.
 */
import {useLingui} from '@lingui/react'

const en = {
  tabAll: 'All',
  tabAuthored: 'Own posts',
  tabReposts: 'Reposts',
  emptyAuthored: 'No original posts yet',
  emptyReposts: 'No reposts yet',
  defaultTabTitle: 'Default profile tab',
  defaultTabDescription:
    'Which tab opens first when you visit a profile. Links to a specific tab still open that tab.',
  optionAll: 'All (posts and reposts)',
  optionAuthored: 'Own posts only',
  optionReposts: 'Reposts only',
  optionReplies: 'Replies',
  optionMedia: 'Media',
  optionVideos: 'Videos',
}

type ForkStrings = typeof en

const ko: ForkStrings = {
  tabAll: '전체',
  tabAuthored: '작성글',
  tabReposts: '재게시',
  emptyAuthored: '아직 직접 작성한 게시물이 없습니다',
  emptyReposts: '아직 재게시한 게시물이 없습니다',
  defaultTabTitle: '기본 프로필 탭',
  defaultTabDescription:
    '프로필을 열 때 처음 보여 줄 탭입니다. 특정 탭을 가리키는 링크는 그 탭으로 열립니다.',
  optionAll: '전체 (게시물과 재게시)',
  optionAuthored: '작성글만',
  optionReposts: '재게시만',
  optionReplies: '답글',
  optionMedia: '미디어',
  optionVideos: '동영상',
}

export function getForkStrings(locale: string | undefined): ForkStrings {
  return locale?.toLowerCase().startsWith('ko') ? ko : en
}

export function useForkStrings(): ForkStrings {
  const {i18n} = useLingui()
  return getForkStrings(i18n.locale)
}
