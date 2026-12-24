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

  // Translation
  geminiTitle: 'Translate with Gemini',
  geminiDescription:
    'Translates public posts with the conversation around them. On the free tier, Google may use what you send to improve its products. Direct messages are always translated on this device.',
  geminiKeyLabel: 'Gemini API key',
  geminiKeyHint: 'Get one at aistudio.google.com',
  geminiKeyStored: 'The key stays on this device and is left out of backups.',
  geminiModelLabel: 'Model',
  geminiTest: 'Test the key',
  geminiTestOk: (sample: string) => `It works: “${sample}”`,
  geminiTestFailed: {
    quota: 'The key works, but its limit has been reached. Try again later.',
    key: 'Google rejected this key. Check it and try again.',
    model: 'There is no model with this name.',
    blocked: 'Gemini declined the test sentence.',
    network: 'Couldn’t reach Google. Check your connection.',
    other: 'Something went wrong. Try again later.',
  },
  geminiFallback: {
    quota: 'Gemini limit reached. Translated on this device instead.',
    key: 'Gemini rejected your API key. Translated on this device instead.',
    model: 'Gemini model not found. Translated on this device instead.',
    blocked: 'Gemini declined this post. Translated on this device instead.',
    network: 'Couldn’t reach Gemini. Translated on this device instead.',
    other: 'Gemini didn’t answer. Translated on this device instead.',
  },
  translationTitle: 'Translation',
  translationFailed: 'Couldn’t translate this text.',
  translationOpenGoogle: 'Open in Google Translate',

  // Undo send
  undoTitle: 'Undo send',
  undoDescription:
    'How long to wait after you press Post. If you leave the app while it waits, the post is sent right away.',
  undoOff: 'Off',
  undoSecondsOption: (n: number) => `${n} seconds`,
  undoCountdown: (n: number) =>
    n === 1 ? 'Posting in 1 second' : `Posting in ${n} seconds`,
  undoCancel: 'Undo',
  undoSendNow: 'Post now',

  // Bookmark folders
  libraryBookmarks: 'Saved',
  libraryHistory: 'History',
  folderAll: 'All',
  folderNone: 'No folder',
  folderNew: 'New folder',
  folderNamePlaceholder: 'Folder name',
  folderNameTaken: 'You already have a folder with this name.',
  folderAdd: 'Add',
  folderSave: 'Save',
  folderDone: 'Done',
  folderRename: 'Rename',
  folderDelete: 'Delete folder',
  folderDeleteTitle: (name: string) => `Delete “${name}”?`,
  folderDeleteDescription: 'The posts in it stay saved.',
  folderManage: (name: string) => `Edit folder “${name}”`,
  folderChoose: 'Choose folders',
  folderChooseAction: 'Folder',
  folderEmpty: 'No folders yet. Make one below.',
  bookmarkSaved: 'Post saved',
  searchBookmarks: 'Search saved posts',
  searchNoResults: 'Nothing found',
  searchLoading: 'Looking through your saved posts…',
  folderNoPosts: 'No posts here yet',

  // History
  historyPosts: 'Posts',
  historyVideos: 'Videos',
  historyLinks: 'Links',
  searchHistory: 'Search history',
  historyEmpty: 'Nothing here yet',
  historyOff: 'History is off. You can turn it on in the Skyfork settings.',
  historyRemove: 'Remove from history',
  historyClear: 'Clear history',
  historyClearTitle: 'Clear all history?',
  historyClearDescription: 'This can’t be undone.',
  historyTitle: 'Keep history',
  historyDescription:
    'Posts you open, videos you watch and links you follow. Only on this device, up to 1,000 items.',

  // Backup
  backupTitle: 'Back up folders and history',
  backupDescription:
    'These exist only on this device and are lost if you uninstall the app. Importing adds to what is already here.',
  backupExport: 'Export',
  backupImport: 'Import',
  backupExported: 'Backup saved',
  backupImported: 'Backup imported',
  backupWrongFile: 'This isn’t a Skyfork backup file.',
  backupFailed: 'Something went wrong. Nothing was changed.',

  // Video
  videoSave: 'Save video',
  videoSaving: 'Saving video…',
  videoSaved: 'Saved to your gallery',
  videoSaveFailed: 'Couldn’t save this video',
  videoPermission:
    'Allow access to photos and videos in system settings to save this.',
  gifSave: 'Save GIF',
  gifSaving: 'Saving GIF…',
  gifSaveFailed: 'Couldn’t save this GIF',
  pipOpen: 'Play in small window',

  // Settings
  settingsTitle: 'Skyfork settings',
  settingsClose: 'Close',
  cancel: 'Cancel',

  // Appearance
  accentTitle: 'Accent color',
  accentCustom: 'Your own color',
  accentNote:
    'The app nudges it lighter or darker where text would be hard to read.',
  accentNames: {
    burgundy: 'Burgundy',
    blue: 'Blue',
    teal: 'Teal',
    green: 'Green',
    orange: 'Orange',
    pink: 'Pink',
    purple: 'Purple',
    gray: 'Gray',
  },
  loginTitle: 'Sign-in screen background',
  loginBackgrounds: {
    hills: 'Hills in the accent color',
    sky: 'Blue sky',
    photo: 'Choose a photo',
  },
  loginPhotoFailed: 'Couldn’t use this photo',

  logoTitle: 'Logo',
  logoNames: {
    emu: 'Screaming emu',
    emu_stare: 'Staring emu',
    emu_side: 'Strutting emu',
    dragonfly: 'Dragonfly',
    heron: 'Heron',
    heron_fish: 'Fishing heron',
    penguin_fox: 'Penguin fox',
    fork: 'Fork',
  },
  launcherIcon: 'Use it for the home screen icon too',
  launcherIconDone: 'The home screen icon uses this logo',
  launcherIconNote:
    'The app closes to change the icon. Open it again from the home screen.',
  launcherIconFailed: 'Couldn’t change the icon',
  startAnimation: 'Animate logo on start',

  // Profile tabs
  tabHasMenu: 'Press again to see more',
  tabsEdit: 'Arrange tabs',
  tabsTitle: 'Profile tabs',
  tabsDescription:
    'Each box is one tab. Use the arrows to move a section into another box or out on its own.',
  tabsUp: (name: string) => `Move ${name} up`,
  tabsDown: (name: string) => `Move ${name} down`,
  tabsHide: (name: string) => `Hide ${name}`,
  tabsShow: (name: string) => `Show ${name}`,
  tabsReset: 'Reset',
  sectionLikes: 'Likes',
  sectionFeeds: 'Feeds',
  sectionStarterPacks: 'Starter packs',
  sectionLists: 'Lists',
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

  // Translation
  geminiTitle: 'Gemini로 번역',
  geminiDescription:
    '공개 게시물을 앞뒤 대화까지 함께 보내 번역합니다. 무료 등급에서는 보낸 내용을 Google이 제품 개선에 쓸 수 있습니다. DM은 항상 이 기기에서만 번역합니다.',
  geminiKeyLabel: 'Gemini API 키',
  geminiKeyHint: 'aistudio.google.com에서 발급',
  geminiKeyStored: '키는 이 기기에만 저장되며 백업 파일에 들어가지 않습니다.',
  geminiModelLabel: '모델',
  geminiTest: '키 확인',
  geminiTestOk: (sample: string) => `잘 됩니다: “${sample}”`,
  geminiTestFailed: {
    quota: '키는 맞지만 한도에 도달했습니다. 나중에 다시 시도하세요.',
    key: 'Google이 이 키를 거부했습니다. 키를 확인하세요.',
    model: '이 이름의 모델이 없습니다.',
    blocked: 'Gemini가 시험 문장의 번역을 거부했습니다.',
    network: 'Google에 연결할 수 없습니다. 네트워크를 확인하세요.',
    other: '문제가 생겼습니다. 나중에 다시 시도하세요.',
  },
  geminiFallback: {
    quota: 'Gemini 한도에 도달해 기기에서 번역했습니다.',
    key: 'Gemini가 API 키를 거부해 기기에서 번역했습니다.',
    model: 'Gemini 모델을 찾을 수 없어 기기에서 번역했습니다.',
    blocked: 'Gemini가 이 글의 번역을 거부해 기기에서 번역했습니다.',
    network: 'Gemini에 연결할 수 없어 기기에서 번역했습니다.',
    other: 'Gemini가 응답하지 않아 기기에서 번역했습니다.',
  },
  translationTitle: '번역',
  translationFailed: '이 글을 번역할 수 없습니다.',
  translationOpenGoogle: 'Google 번역에서 열기',

  // Undo send
  undoTitle: '게시 취소',
  undoDescription:
    '게시를 누른 뒤 기다리는 시간입니다. 기다리는 동안 앱을 벗어나면 바로 게시됩니다.',
  undoOff: '끔',
  undoSecondsOption: (n: number) => `${n}초`,
  undoCountdown: (n: number) => `${n}초 뒤 게시합니다`,
  undoCancel: '취소',
  undoSendNow: '지금 게시',

  // Bookmark folders
  libraryBookmarks: '저장한 글',
  libraryHistory: '열람 기록',
  folderAll: '전체',
  folderNone: '폴더 없음',
  folderNew: '새 폴더',
  folderNamePlaceholder: '폴더 이름',
  folderNameTaken: '같은 이름의 폴더가 있습니다.',
  folderAdd: '추가',
  folderSave: '저장',
  folderDone: '완료',
  folderRename: '이름 바꾸기',
  folderDelete: '폴더 삭제',
  folderDeleteTitle: (name: string) => `“${name}” 폴더를 삭제할까요?`,
  folderDeleteDescription: '폴더에 든 글은 저장된 채로 남습니다.',
  folderManage: (name: string) => `“${name}” 폴더 편집`,
  folderChoose: '폴더 선택',
  folderChooseAction: '폴더',
  folderEmpty: '아직 폴더가 없습니다. 아래에서 만드세요.',
  bookmarkSaved: '글을 저장했습니다',
  searchBookmarks: '저장한 글 검색',
  searchNoResults: '찾은 글이 없습니다',
  searchLoading: '저장한 글을 찾는 중…',
  folderNoPosts: '아직 글이 없습니다',

  // History
  historyPosts: '게시물',
  historyVideos: '동영상',
  historyLinks: '링크',
  searchHistory: '열람 기록 검색',
  historyEmpty: '아직 기록이 없습니다',
  historyOff: '열람 기록이 꺼져 있습니다. Skyfork 설정에서 켤 수 있습니다.',
  historyRemove: '기록에서 삭제',
  historyClear: '기록 지우기',
  historyClearTitle: '열람 기록을 모두 지울까요?',
  historyClearDescription: '되돌릴 수 없습니다.',
  historyTitle: '열람 기록 남기기',
  historyDescription:
    '연 게시물, 본 동영상, 연 링크를 이 기기에만 1,000개까지 남깁니다.',

  // Backup
  backupTitle: '폴더와 기록 백업',
  backupDescription:
    '폴더와 기록은 이 기기에만 있어 앱을 지우면 사라집니다. 가져오면 지금 있는 것에 더해집니다.',
  backupExport: '내보내기',
  backupImport: '가져오기',
  backupExported: '백업을 저장했습니다',
  backupImported: '백업을 가져왔습니다',
  backupWrongFile: 'Skyfork 백업 파일이 아닙니다.',
  backupFailed: '문제가 생겨 아무것도 바꾸지 않았습니다.',

  // Video
  videoSave: '동영상 저장',
  videoSaving: '동영상을 저장하는 중…',
  videoSaved: '갤러리에 저장했습니다',
  videoSaveFailed: '동영상을 저장할 수 없습니다',
  videoPermission:
    '저장하려면 시스템 설정에서 사진 및 동영상 접근을 허용하세요.',
  gifSave: 'GIF 저장',
  gifSaving: 'GIF를 저장하는 중…',
  gifSaveFailed: 'GIF를 저장할 수 없습니다',
  pipOpen: '작은 창으로 재생',

  // Settings
  settingsTitle: 'Skyfork 설정',
  settingsClose: '닫기',
  cancel: '취소',

  // Appearance
  accentTitle: '강조색',
  accentCustom: '직접 입력',
  accentNote: '글자가 잘 안 보일 자리에서는 앱이 밝기를 조금 조절합니다.',
  accentNames: {
    burgundy: '버건디',
    blue: '파랑',
    teal: '청록',
    green: '초록',
    orange: '주황',
    pink: '분홍',
    purple: '보라',
    gray: '회색',
  },
  loginTitle: '로그인 화면 배경',
  loginBackgrounds: {
    hills: '강조색 언덕',
    sky: '파란 하늘',
    photo: '사진 고르기',
  },
  loginPhotoFailed: '이 사진을 쓸 수 없습니다',

  logoTitle: '로고',
  logoNames: {
    emu: '끼에에엑',
    emu_stare: '멍한 에뮤',
    emu_side: '걷는 에뮤',
    dragonfly: '잠자리',
    heron: '왜가리',
    heron_fish: '사냥 왜가리',
    penguin_fox: '여우 펭귄',
    fork: '포크',
  },
  launcherIcon: '홈 화면 아이콘도 이걸로',
  launcherIconDone: '홈 화면 아이콘도 이 로고입니다',
  launcherIconNote: '아이콘을 바꾸려면 앱이 닫힙니다. 홈 화면에서 다시 여세요.',
  launcherIconFailed: '아이콘을 바꿀 수 없습니다',
  startAnimation: '앱 켤 때 로고 애니메이션',

  // Profile tabs
  tabHasMenu: '한 번 더 누르면 다른 항목을 고를 수 있습니다',
  tabsEdit: '탭 편집',
  tabsTitle: '프로필 탭',
  tabsDescription:
    '상자 하나가 탭 하나입니다. 화살표를 누르면 다른 상자로 들어가거나 따로 나옵니다.',
  tabsUp: (name: string) => `${name} 위로`,
  tabsDown: (name: string) => `${name} 아래로`,
  tabsHide: (name: string) => `${name} 숨기기`,
  tabsShow: (name: string) => `${name} 보이기`,
  tabsReset: '처음으로',
  sectionLikes: '좋아요',
  sectionFeeds: '피드',
  sectionStarterPacks: '스타터 팩',
  sectionLists: '리스트',
}

export function getForkStrings(locale: string | undefined): ForkStrings {
  return locale?.toLowerCase().startsWith('ko') ? ko : en
}

export function useForkStrings(): ForkStrings {
  const {i18n} = useLingui()
  return getForkStrings(i18n.locale)
}
