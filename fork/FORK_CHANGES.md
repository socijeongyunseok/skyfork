# 포크 변경 지점 (upstream 충돌 대응용)

포크 코드는 `src/fork/`, `fork/`, `.github/workflows/fork-*.yml`에만 새로 추가되어 있다.
upstream 파일 수정은 아래 다섯 곳뿐이며, 모두 `fork` 주석으로 표시되어 있다.
충돌이 나면 upstream 쪽을 먼저 받아들인 뒤 아래 지점을 다시 끼워 넣으면 된다.

| 파일 | 변경 | 충돌 시 할 일 |
|---|---|---|
| `src/state/queries/post-feed.ts` | import 2줄, `createApi()`의 author 분기 첫머리에 `isForkProfileFilter(filter)`이면 `ForkFilteredAuthorFeedAPI` 반환 | author 분기 안, `feedDesc.split('|')` 바로 다음에 같은 if 블록을 다시 넣는다 |
| `src/view/screens/Profile.tsx` | 탭 제목(`Posts` → 전체, 작성글·재게시 추가), 탭 인덱스, `initialPage`의 기본 탭, `scrollSectionToTop` 분기, 탭 렌더 블록 2개 | `// fork` 표시된 줄을 같은 위치에 다시 넣는다. upstream이 탭을 새로 추가해도 작성글·재게시는 `postsIndex` 바로 뒤에 둔다 |
| `src/screens/Settings/ContentAndMediaSettings.tsx` | import 1줄, `<DefaultProfileTabSetting />`와 구분선 | 목록 안 아무 위치에나 다시 넣어도 된다 |
| `src/analytics/metrics/index.ts` | `EXPO_PUBLIC_FORK_ENABLE_METRICS`가 `1`이 아니면 `metrics.track`을 무효화 | 파일 끝에 같은 블록을 다시 붙인다 |
| `app.config.js` | 파일 끝에서 upstream 설정 함수를 `fork/app-config.js`로 감싼다 | 파일 끝 6줄을 다시 붙인다 |

## 일부러 건드리지 않은 것

- **Lingui 카탈로그(`src/locale/locales/*`)**: Crowdin이 매번 다시 생성하므로 포크 문자열은 `src/fork/i18n.ts`에 둔다.
- **`AuthorFilter` 타입 union**: 여러 모듈이 이 union을 복제해 쓰므로 넓히면 타입 오류가 연쇄된다. 포크 디스크립터는 `forkFeedDescriptor()`에서 캐스팅한다.
- **영속 상태 스키마(`src/state/persisted`, `src/storage/schema.ts`)**: 기본 탭 설정은 별도 MMKV 인스턴스 `fork_prefs`에 저장한다.
- **upstream 워크플로**: 삭제하지 않고 `fork/scripts/disable-upstream-workflows.sh`로 비활성화한다(삭제하면 upstream이 수정할 때마다 modify/delete 충돌이 난다).
- **`assets/illustrations/`**: 빌드할 때만 `fork/assets/illustrations/`로 덮어쓰고 끝나면 되돌린다.
