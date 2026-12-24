# 포크 변경 지점 (upstream 충돌 대응용)

포크 코드는 `src/fork/`, `modules/fork-pip/`, `modules/fork-splash/`, `fork/`, `.github/workflows/fork-*.yml`에만 새로 추가되어 있다.
upstream 파일 수정은 아래 표가 전부이며, 모두 `fork` 주석으로 표시되어 있다(import 줄 제외).
충돌이 나면 upstream 쪽을 먼저 받아들인 뒤 아래 지점을 다시 끼워 넣으면 된다.

| 파일 | 변경 | 충돌 시 할 일 |
|---|---|---|
| `src/state/queries/post-feed.ts` | import 2줄, `createApi()`의 author 분기 첫머리에 `isForkProfileFilter(filter)`이면 `ForkFilteredAuthorFeedAPI` 반환 | author 분기 안, `feedDesc.split('|')` 바로 다음에 같은 if 블록을 다시 넣는다 |
| `src/view/screens/Profile.tsx` | 탭 제목(`Posts` → 전체, 작성글·재게시 추가), 탭 인덱스, `initialPage`의 기본 탭, `scrollSectionToTop` 분기, 탭 렌더 블록 2개, `<PagerWithHeader>` 대신 `<GroupedPager sections={...}>` | `// fork` 표시된 줄을 같은 위치에 다시 넣는다. upstream이 탭을 새로 추가해도 작성글·재게시는 `postsIndex` 바로 뒤에 둔다 |
| `src/view/com/pager/PagerWithHeader.tsx`, `PagerWithHeader.web.tsx`, `TabBar.tsx` | `forkMenus`(꺾쇠 표시)와 `forkScrollResetKey`(항목을 바꾸면 헤더를 다시 펼침) 속성 | 속성을 `PagerWithHeader` → `PagerTabBar` → `TabBar` → `TabBarItem`으로 다시 이어 준다 |
| `src/alf/themes.ts` | 기본 팔레트 대신 `createForkThemes(getAccentColor())` | upstream이 팔레트 만드는 방식을 바꾸면 `src/fork/theme/palette.ts`도 함께 본다 |
| `src/App.tsx`, `src/App.web.tsx` | `<Alf>`에 `themesOverride={forkThemes}`. `App.tsx`는 `Splash`를 `#/fork/brand/Splash`에서 가져옴 | 두 줄을 다시 넣는다. `src/Splash.tsx`는 원본 그대로 두고 쓰지 않는다 |
| `src/screens/Settings/AppearanceSettings.tsx` | `<ForkAppearanceItems />`와 구분선 | 글꼴 항목 위에 다시 넣는다 |
| `src/view/com/auth/NativeSplashScreen.tsx` | 의뢰 일러스트 대신 `<LoginArt />`, `useLoginLook()` | 일러스트 import가 되살아나지 않게 한다(재배포 금지 파일) |
| `src/view/icons/Logo.tsx`, `Logomark.tsx`, `Logotype.tsx`, `LogomarkWithType.tsx` | 나비와 "Bluesky" 글자를 `src/fork/brand/mark.tsx`의 자체 로고로 교체 | viewBox와 path만 포크 것으로 바꾼다 |
| `src/view/com/util/UserAvatar.tsx` | 기본 프로필 그림의 파랑을 강조색으로 | `fill` 세 곳 |
| `src/screens/Settings/ContentAndMediaSettings.tsx` | import 2줄, `<ForkSettingsItem />`, `<DefaultProfileTabSetting />`와 구분선 | 목록 안 아무 위치에나 다시 넣어도 된다 |
| `src/analytics/metrics/index.ts` | `EXPO_PUBLIC_FORK_ENABLE_METRICS`가 `1`이 아니면 `metrics.track`을 무효화 | 파일 끝에 같은 블록을 다시 붙인다 |
| `app.config.js` | 파일 끝에서 upstream 설정 함수를 `fork/app-config.js`로 감싼다 | 파일 끝 6줄을 다시 붙인다 |
| `src/lib/translation/index.tsx` | `translate()` 안의 `attemptTranslation(...)`을 `forkTranslatePost({onDevice: () => attemptTranslation(...)})`로 감쌈 | 기기 번역을 부르는 곳을 찾아 같은 모양으로 감싼다 |
| `src/components/PostControls/PostMenu/PostMenuItems.tsx` | `onPressTranslate` 첫머리에서 동영상 피드(`forceGoogleTranslate`)면 번역 창을 염, 번역 메뉴 문구 고정, "텍스트 복사" 뒤에 `<ForkVideoMenuItems>` | 세 곳을 다시 끼워 넣는다 |
| `src/components/dms/MessageContextMenu.tsx` | `onPressTranslateMessage` 첫머리에서 기기 번역 창을 염 | DM 본문이 외부로 나가지 않는지 꼭 확인한다 |
| `src/view/com/composer/Composer.tsx` | `useUndoPublish()`, `onPressCancel` 첫머리의 `forkUndoSend()`, `setIsPublishing(true)` 직후의 `forkWaitForUndo()`, 끝의 `<UndoPublishOverlay>` | `forkWaitForUndo()`는 반드시 `apilib.post` 앞에 둔다. 작성 화면이 새 엔진(`src/features/composer`)으로 바뀌면 새 발행 경로에 옮긴다 |
| `src/screens/Bookmarks.tsx` | `<BookmarksInner>`를 `<ForkLibrary>`로 감쌈, `useForkBookmarkFilter` 결과를 `List`의 `data`와 `ListEmptyComponent`로 넘김 | 같은 위치에 다시 넣는다 |
| `src/components/PostControls/BookmarkButton.tsx` | `onPress`에서 저장 뒤 폴더 토스트, `onLongPress`로 폴더 선택 | 버튼의 두 속성을 다시 넣는다 |
| `src/screens/PostThread/index.tsx` | `useRecordPostOpened(anchor?.value.post)` 한 줄 | `useSetPostTitle` 뒤에 둔다 |
| `src/components/Post/Embed/VideoEmbed/index.tsx`, `.../VideoEmbedInner/VideoEmbedInnerNative.tsx` | 전체 화면으로 본 동영상 기록, `forkPost` 전달, `<ForkPipButton>`과 재생 위치, `<ForkSaveButton>` | 재생 버튼 묶음 옆에 다시 넣는다 |
| `src/components/Post/Embed/ExternalEmbed/index.tsx` | `<GifEmbed>` 뒤에 `<ForkSaveButton>` | GIF를 그리는 곳 바로 뒤에 다시 넣는다 |
| `src/screens/VideoFeed/index.tsx` | `timeUpdate`에서 3초 이상 본 동영상 기록 | 같은 이벤트 안에 다시 넣는다 |
| `src/lib/hooks/useOpenLink.ts` | 외부 링크면 `recordLinkOpened(url)` | `!isBskyAppUrl(url)` 블록 안에 둔다 |
| `src/view/shell/index.tsx`, `index.web.tsx` | `<ForkGlobals />` 한 줄 | `<LinkWarningDialog />` 뒤에 둔다 |

## 일부러 건드리지 않은 것

- **Lingui 카탈로그(`src/locale/locales/*`)**: Crowdin이 매번 다시 생성하므로 포크 문자열은 `src/fork/i18n.ts`에 둔다.
- **`AuthorFilter` 타입 union**: 여러 모듈이 이 union을 복제해 쓰므로 넓히면 타입 오류가 연쇄된다. 포크 디스크립터는 `forkFeedDescriptor()`에서 캐스팅한다.
- **영속 상태 스키마(`src/state/persisted`, `src/storage/schema.ts`)**: 포크 설정은 별도 MMKV 인스턴스 `fork_prefs`에, 북마크 폴더·열람 기록·번역 캐시는 `fork_bookmark_folders`·`fork_history`·`fork_translations`에 저장한다.
- **`@bsky.app/video`**: 작은 창 재생은 이 패키지를 고치지 않고 `modules/fork-pip`의 별도 플레이어로 한다. 패치하면 upstream이 패키지를 올릴 때마다 lockfile까지 충돌한다. `modules/fork-pip/android/build.gradle`의 media3 버전은 `expo-video`와 맞춘다.
- **upstream 워크플로**: 삭제하지 않고 `fork/scripts/disable-upstream-workflows.sh`로 비활성화한다(삭제하면 upstream이 수정할 때마다 modify/delete 충돌이 난다).
- **`assets/illustrations/`**: 빌드할 때만 `fork/assets/illustrations/`로 덮어쓰고 끝나면 되돌린다.
