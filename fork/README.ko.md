# Skyfork: 프로필 작성글/재게시 탭이 있는 Bluesky 개인용 포크

[bluesky-social/social-app](https://github.com/bluesky-social/social-app)의 개인용 포크다. 공식 앱의 기능과 화면을 그대로 두고, 프로필의 게시물 탭을 **전체 / 작성글 / 재게시**로 나누고 번역·게시 취소·북마크 폴더·열람 기록·동영상 저장·작은 창 재생을 더한다. Bluesky가 만들거나 보증하는 앱이 아니며, 배포용이 아니라 본인 기기에 설치해 쓰는 용도다.

함께 들어 있는 것:

- Android 앱(공식 앱과 동시 설치 가능, applicationId `personal.skyfork.app`)
- 공식 웹 `bsky.app`에 같은 보기를 추가하는 Firefox 확장(`fork/firefox-extension/`)
- upstream 동기화·APK 재빌드 스크립트와 GitHub Actions 워크플로

## 1. 기능

| 탭 | 보이는 것 |
|---|---|
| 전체 | 공식 앱의 "게시물" 탭 그대로(작성글 + 재게시 + 고정 게시물 + 본인 스레드) |
| 작성글 | 프로필 주인이 직접 쓴 최상위 글. **인용 게시물 포함**, 단순 재게시·답글·고정 표시 제외 |
| 재게시 | 프로필 주인의 단순 재게시만. 인용 게시물은 재게시가 아니므로 제외 |

- 답글·미디어·동영상·좋아요·피드·스타터 팩·리스트 탭은 공식 앱과 같다.
- 자기 계정과 다른 사용자 프로필 모두 동작한다. 로그아웃 상태에서도 동작한다.
- **설정 → 콘텐츠 및 미디어 → 기본 프로필 탭**에서 프로필을 열 때 처음 보일 탭을 고른다(전체/작성글/재게시/답글/미디어/동영상). 기기별 설정이다.
- 앱 언어가 한국어면 한국어, 그 밖에는 영어로 표시된다.

### 추가 기능

설정은 **설정 → 콘텐츠 및 미디어 → Skyfork 설정**에 모여 있다.

| 기능 | 쓰는 법 | 알아 둘 것 |
|---|---|---|
| Gemini 번역 | [Google AI Studio](https://aistudio.google.com/)에서 발급한 API 키를 Skyfork 설정에 붙여 넣고 "키 확인"을 누른다. 이후 게시물의 "번역"이 Gemini로 동작한다 | 글과 앞뒤 대화가 Google로 간다. 무료 등급에서는 Google이 제품 개선에 쓸 수 있다. 키가 없거나 한도에 걸리면 기기 번역으로 넘어간다. DM은 항상 기기 번역이다 |
| 게시 취소 | 게시를 누르면 5초 기다린다. 끔·5·10·20·30초 중에 고른다 | 기다리는 동안 앱을 벗어나면 바로 게시된다. 글 수정 화면에는 적용되지 않는다 |
| 북마크 폴더·검색 | 저장하면 뜨는 알림의 "폴더"를 누르거나 북마크 버튼을 길게 누른다. 검색과 폴더 전환은 "저장한 글" 화면 위쪽에 있다 | 서버에 폴더 개념이 없어 이 기기에만 저장된다. 검색하면 저장한 글을 끝까지 불러오므로 많으면 시간이 걸린다 |
| 열람 기록 | "저장한 글" 화면의 "열람 기록" 탭 | 연 게시물, 본 동영상(전체 화면·작은 창·3초 이상), 연 링크를 1,000개까지 기기에만 남긴다 |
| 동영상·GIF 저장 | 동영상 오른쪽 아래(GIF는 왼쪽 아래)의 내려받기 버튼, 또는 게시물 메뉴 → 동영상 저장 / GIF 저장. 인용한 글에 든 것도 된다 | 동영상은 작성자의 PDS에서 원본 파일을, 앱의 GIF 검색으로 넣은 GIF는 앱이 보여 주는 파일을 받아 갤러리의 Skyfork 앨범에 넣는다 |
| 작은 창 재생 | 동영상 오른쪽 아래의 겹친 네모 버튼, 또는 게시물 메뉴 | Android 8 이상. 시스템 설정에서 PIP를 막으면 전체 화면으로 재생된다 |

설정 → 화면에서 바꾸는 것:

- **강조색**: 버건디(기본), 파랑 등 여덟 가지나 직접 입력한 색. 바로 적용되고, 어두운 화면에서는 읽기 쉽게 밝기를 맞춘다. 빨간 계열을 고르면 "삭제" 버튼은 주황으로 바뀐다. 앱 아이콘과 시작 화면은 버건디로 고정이다.
- **로고**: 끼에에엑(기본), 멍한 에뮤, 걷는 에뮤, 잠자리, 왜가리, 사냥 왜가리, 여우 펭귄, 포크. 앱 안의 로고는 바로 바뀌고, "홈 화면 아이콘도 이걸로"를 누르면 홈 화면 아이콘까지 바뀐다(앱이 한 번 닫힌다). 앱을 켜면 고른 로고가 살짝 줄었다가 확 커지며 앱이 열린다(설정 → 화면의 "앱 켤 때 로고 애니메이션"으로 끈다). 그 직전에 시스템이 띄우는 화면도 안드로이드 12부터는 고른 로고로 나온다(로고를 바꾼 뒤 처음 켤 때부터). 알림 아이콘은 항상 기본 로고다. 그림은 `src/fork/brand/marks.json`에 있고, 고친 뒤 `python3 fork/scripts/make-icons.py`를 돌리면 아이콘이 다시 만들어진다. 한번 배포한 아이콘 이름은 바꾸거나 지우지 않는다(그 아이콘을 쓰던 폰의 홈 화면에서 앱이 사라진다).
- **로그인 화면 배경**: 강조색 언덕(기본), 파란 하늘, 내 사진. 하늘 그림은 `fork/scripts/make-login-sky.py`로 그린 것이라 사진 저작권이 없다.

프로필 탭은 **전체·작성글·재게시·답글 / 미디어·동영상 / 좋아요 / 피드·스타터 팩·리스트**로 묶여 있다. 꺾쇠가 있는 탭을 한 번 더 누르면 묶음 안에서 고를 수 있다. 그 메뉴의 "탭 편집"이나 설정 → 콘텐츠 및 미디어 → 프로필 탭에서 묶음과 순서를 바꾸고 안 쓰는 항목을 숨긴다.

폴더와 기록은 앱을 지우면 사라진다. Skyfork 설정의 "내보내기"로 JSON 파일을 만들어 둔다(API 키는 들어가지 않는다).

### 필터링 방식

appview에는 "작성글만"이나 "재게시만" 필터가 없다. 두 탭은 서버 필터 `posts_no_replies`(답글이 아닌 글 + 모든 재게시)를 받아 클라이언트에서 거른다. 서버 한 페이지에 해당 항목이 하나도 없으면(재게시만 잔뜩 한 계정의 작성글 탭 등) 빈 페이지를 돌려주지 않고 서버 커서를 따라 다음 페이지를 계속 읽는다. 한 번에 최대 20회(2,000개 항목)까지 읽고, 그래도 못 채우면 커서를 유지한 채 돌려주므로 무한 스크롤이 이어진다. 캐시·새로고침·무한 스크롤은 공식 앱의 React Query 경로를 그대로 쓴다.

## 2. 저장소 준비

**비공개 저장소를 권장한다.** GitHub의 "Fork" 버튼으로 만든 저장소는 공개 상태를 바꿀 수 없고, 공개 저장소의 Actions 아티팩트와 릴리스는 누구나 내려받을 수 있다. 이 APK에는 Bluesky가 제3자에게서 사용 허락만 받은 UI 아이콘 등이 그대로 들어 있어 재배포하면 안 된다(아래 6절).

```bash
# GitHub에서 빈 비공개 저장소(예: skyfork)를 만든 뒤, WSL2에서:
git clone https://github.com/bluesky-social/social-app.git skyfork
cd skyfork
git remote rename origin upstream
git remote add origin git@github.com:<내 계정>/skyfork.git
git checkout -b fork/main 6b4e59d       # 포크를 만든 기준 upstream 커밋
git am /path/to/skyfork-fork.patch      # 포크 변경분 커밋 적용
git merge upstream/main                 # 최신 upstream 반영(충돌 시 fork/FORK_CHANGES.md 참고)
git push -u origin fork/main
```

GitHub 저장소 설정에서 기본 브랜치를 `fork/main`으로 바꾸고, upstream 워크플로를 끈다.

```bash
gh auth login
fork/scripts/disable-upstream-workflows.sh
```

## 3. 서명 키

서명 키와 비밀번호는 **저장소 밖에만** 둔다. `build-apk.sh`는 키 저장소가 저장소 안에 있으면 빌드를 거부한다.

```bash
fork/scripts/make-keystore.sh          # ~/.skyfork/release.jks 생성, 비밀번호는 keytool이 직접 묻는다
```

이 파일과 비밀번호를 잃어버리면 같은 앱 위에 업데이트를 설치할 수 없다(삭제 후 재설치해야 하고 로그인·설정이 사라진다). 비밀번호 관리자 등에 따로 백업해 둔다.

## 4. 빌드

### 4-1. GitHub Actions (권장)

저장소 Settings → Secrets and variables → Actions에 다음을 넣는다.

| Secret | 값 |
|---|---|
| `FORK_KEYSTORE_BASE64` | `base64 -w0 ~/.skyfork/release.jks` 출력 |
| `FORK_KEYSTORE_PASS` | 키 저장소 비밀번호 |
| `FORK_KEY_ALIAS` | `skyfork` |
| `FORK_KEY_PASS` | 키 비밀번호(make-keystore.sh로 만들었다면 위와 같음) |
| `FORK_SYNC_TOKEN` | (자동 동기화를 쓸 때만) 이 저장소 전용 fine-grained PAT: Contents·Workflows·Actions read/write |

- `fork-android-apk`: `fork/main`에 push하거나 Actions 탭에서 수동 실행하면 서명된 APK를 아티팩트 `skyfork-apk`로 올린다(14일 보관). `fork-v1.2.3` 같은 태그를 push하면 릴리스에도 붙는다.
- `fork-sync-upstream`: 매주 월요일 03:17(KST)에 upstream을 병합하고 검사 후 push, APK 빌드를 시작한다. 충돌이 나면 이슈를 연다.
- `fork-firefox-extension`: 확장 테스트·패키징. 수동 실행 시 `sign`을 켜면 AMO에 unlisted로 서명한다(Secret `WEB_EXT_API_KEY`, `WEB_EXT_API_SECRET` 필요).

React Native를 소스에서 빌드하는 설정이라 첫 빌드는 1시간 안팎 걸린다.

### 4-2. WSL2에서 직접 빌드

```bash
fork/scripts/setup-wsl.sh              # JDK 17, Node 24, pnpm, Android SDK (최초 1회)
export FORK_KEYSTORE=~/.skyfork/release.jks
read -rs FORK_KEYSTORE_PASS && export FORK_KEYSTORE_PASS   # 화면·셸 기록에 남기지 않기
fork/scripts/build-apk.sh              # 결과: fork/out/apk/skyfork-<버전>-<커밋>.apk
```

WSL 메모리가 부족하면 `%UserProfile%\.wslconfig`에 `memory=16GB`, `swap=16GB`를 넣고 `wsl --shutdown` 후 다시 연다. 앱 이름과 applicationId는 `FORK_APP_NAME`, `FORK_ANDROID_PACKAGE` 환경 변수로 바꿀 수 있다(바꾸면 기존 설치와 다른 앱이 된다).

## 5. Galaxy S24 설치와 업데이트

**설치**

1. APK를 휴대폰으로 옮긴다(Actions 아티팩트 zip을 풀거나, USB로 `adb install fork/out/apk/*.apk`).
2. 파일을 열면 "출처를 알 수 없는 앱 설치" 허용을 묻는다. 그 앱(내 파일, Chrome 등)에만 허용한다.
3. 설치 중 Google Play 프로텍트 경고가 나오면 "세부정보 → 무시하고 설치"를 고른다. 개인 키로 서명한 앱이라 나오는 경고다.
4. 앱 이름 **Skyfork**, 버건디색 에뮤 아이콘으로 공식 Bluesky 앱과 따로 설치된다. 로그인은 따로 해야 한다.

`https://bsky.app` 링크를 이 앱으로 열고 싶으면 설정 → 애플리케이션 → Skyfork → 기본으로 열기 → 지원되는 링크 열기를 켠다. 공식 앱과 둘 다 켜면 선택 창이 뜬다.

**업데이트**: 새 APK를 같은 방식으로 설치하면 덮어쓴다. 같은 키로 서명된 APK만 덮어쓸 수 있다. 앱 안의 OTA 업데이트는 꺼져 있으므로(공식 번들이 포크 코드를 덮지 않도록) 업데이트는 항상 APK로 한다.

## 6. Firefox 확장 (공식 bsky.app용)

`bsky.app` 프로필의 탭 막대 아래에 **전체 / 작성글 / 재게시** 전환 버튼을 붙인다. 앱과 같은 규칙(인용=작성글, 단순 재게시만, 빈 페이지 건너뛰기)으로 "게시물" 탭 응답을 거른다.

- 요청 권한은 `storage`(기본 보기 저장) 하나뿐이고, 호스트 권한이 없다. 콘텐츠 스크립트는 `https://bsky.app/*`에서만 돈다. 외부로 보내는 데이터는 없으며, bsky.app이 원래 보내는 API 요청을 같은 서버에 같은 헤더로 다시 보낼 뿐이다.
- Firefox 128 이상 필요(`world: "MAIN"` 콘텐츠 스크립트).
- 기본 보기: about:addons → 확장 → 설정.

**설치**

```bash
fork/scripts/build-extension.sh            # fork/out/extension/*.zip (서명 안 됨)
fork/scripts/build-extension.sh --sign     # AMO unlisted 서명 .xpi (본인 AMO API 키 필요)
```

- 서명된 `.xpi`: Firefox에 파일을 끌어다 놓으면 영구 설치된다. AMO에 공개 등록되지 않는 unlisted 서명이다.
- 서명 없이 시험: `about:debugging#/runtime/this-firefox` → "임시 부가 기능 로드" → `fork/firefox-extension/manifest.json`. Firefox를 끄면 사라진다.

**업데이트**: `manifest.json`의 `version`을 올리고 다시 서명해서 같은 방식으로 설치한다.

## 7. upstream 동기화

```bash
fork/scripts/sync-upstream.sh            # upstream/main 병합 + 타입체크 + 테스트
fork/scripts/sync-upstream.sh --build    # 이어서 APK까지 빌드
git push origin fork/main
```

충돌 시 `fork/FORK_CHANGES.md`에 upstream 파일별 수정 내용과 되살리는 방법이 있다. upstream이 새 워크플로를 추가했으면 `disable-upstream-workflows.sh`를 다시 실행한다.

Firefox 확장은 bsky.app의 내부 구조(`data-testid="profilePager"`, getAuthorFeed 요청 형식)에 기대므로 Bluesky가 웹을 바꾸면 깨질 수 있다. 그때는 전환 막대가 사라지거나 필터가 적용되지 않을 뿐 bsky.app 자체는 정상 동작한다.

## 8. 라이선스와 ASSETS.md

소스 코드는 upstream과 같은 MIT 라이선스다(`LICENSE`). `ASSETS.md` 항목별 처리:

| 항목 | 처리 |
|---|---|
| §1 커미션 일러스트(`assets/illustrations/`) | 앱에서 쓰지 않음. 로그인 화면은 `src/fork/theme/LoginArt.tsx`가 그린다. 빌드할 때 파일도 `fork/assets/illustrations/`의 자체 이미지로 바꿔 둔다 |
| §3 Bluesky 상표: 앱 아이콘, 스플래시, 알림 아이콘, 동적 아이콘 | `fork/assets/`의 자체 아이콘(에뮤 등, 직접 그린 SVG)으로 교체. 앱 이름 Skyfork |
| §3 앱 안의 로고 벡터(`src/view/icons/Logo*.tsx`), 시작 화면 | `src/fork/brand/mark.tsx`의 자체 로고와 "Skyfork" 글자로 교체. 웹 로딩 화면의 나비(`src/Splash.web.tsx`)는 그대로지만 APK에는 쓰이지 않음 |
| §2 UI 아이콘(Central icon system) | **교체하지 않음**. 공식 UX 유지 요구와 충돌하고 교체 범위가 앱 전체다 |
| §4 kawaii 이미지, §7 `assets/images/` | **교체하지 않음** |
| §6 Inter 글꼴 등 | 그대로 포함, 고지 파일 유지 |

따라서 이 빌드는 **본인 기기 설치용으로만** 써야 하며 APK를 다른 사람에게 배포하거나 공개 저장소의 릴리스로 올리면 안 된다. 배포하려면 위의 "교체하지 않음" 항목을 모두 바꿔야 한다.

## 9. 외부 서비스

| 서비스 | 상태 |
|---|---|
| Sentry(오류 수집) | Expo 플러그인 제거, DSN 미설정으로 비활성 |
| 제품 지표(`events.bsky.app/t`) | 비활성. `EXPO_PUBLIC_FORK_ENABLE_METRICS=1`로 빌드할 때만 켜진다 |
| OTA 업데이트(`updates.bsky.app`) | 비활성 |
| GrowthBook 기능 플래그(`events.bsky.app/gb`) | **유지**. 공개 기능 정의 JSON만 내려받고 사용자 정보를 보내지 않는다(remote eval 미사용 확인). 끄면 공식 앱과 기능 구성이 달라진다 |
| 푸시 알림(FCM) | Bluesky의 Firebase 프로젝트에 묶여 있어 **동작하지 않는다**. 앱 안 알림 탭은 정상 |
| EAS(Expo) 프로젝트 연결 | 제거 |

## 10. 검증 결과와 미검증 사항

이 작업 환경에서 실제로 돌린 것:

- 타입체크(web/android/ios), oxlint, prettier: 통과
- Jest 전체(upstream 포함 259개 스위트, 3,141개 테스트, 포크 테스트 11개 포함): 통과
- 웹 프로덕션 빌드(`expo export --platform web`) 후 헤드리스 Chrome + 모의 appview로 실제 앱 구동:
  - 한국어 탭 `전체·작성글·재게시·미디어·동영상`, 영어 탭 `All·Own posts·Reposts·Media·Videos`
  - 작성글: 재게시 150개(서버 1.5페이지)를 건너뛰고 작성글만 표시, 답글 제외, 끝까지 스크롤 후 "피드 끝"
  - 재게시: 190개 전부 무한 스크롤로 로드, 탭 재선택(새로고침) 시 첫 페이지부터 다시 로드, 탭 왕복 시 캐시 사용(요청 0회)
  - 기본 탭 저장값(작성글/재게시)에 따라 프로필이 해당 탭으로 열림
  - `events.bsky.app/t` 요청 없음
- Android 네이티브 프로젝트 생성(`expo prebuild`): applicationId `personal.skyfork.app`, 이름 Skyfork, OTA 꺼짐, google-services·Sentry 플러그인 없음, `bsky.app` 링크 필터 autoVerify 없음
- Android용 Hermes 번들(`expo export --platform android`, Gradle 릴리스 빌드의 JS 단계): 성공
- Firefox 확장: `web-ext lint` 오류·경고 0, Node 테스트 6개 통과(모드별 필터, 빈 서버 페이지 건너뛰기, 다른 엔드포인트 무변경, 프로필 전환 시 기본 보기 복귀, 권한이 `storage`뿐인지)
- 실제 bsky.app(로그아웃)에서 확인: 탭 DOM(`data-testid="profilePager"`, `profilePager-게시물`), 게시물 탭 요청이 `fetch`로 `getAuthorFeed?filter=posts_and_author_threads&limit=30`을 부른다는 점, 선택된 탭을 다시 누르면 재요청이 일어난다는 점, 실제 계정 데이터 299개 항목에 분류 규칙을 적용한 결과(작성글 293개 중 인용 1개, 재게시 3개, 겹침 0)

**미검증**(이 환경에서 Google 배포 서버·Gradle·bsky API에 접근할 수 없었다):

- Gradle 릴리스 빌드와 APK 서명(`build-apk.sh`, `fork-android-apk.yml`)은 실행해 보지 못했다. 스크립트 문법과 Expo 설정까지만 확인했다. 첫 실행 결과를 꼭 확인해야 한다.
- Galaxy S24 실기기 설치·동작, 공식 앱과의 동시 설치
- 로그인 상태의 앱(자기 계정 프로필, 설정 화면의 기본 탭 선택 UI 렌더링)
- Firefox에서의 실제 설치와 동작. 특히 확장의 fetch 감싸기는 페이지 스크립트보다 먼저 실행되어야 하는데, 이 순서는 Firefox의 `document_start` + `world: "MAIN"` 동작에 기대고 있으며 실브라우저로는 확인하지 못했다(이미 로드된 페이지에 나중에 주입하면 bsky.app이 원래 `fetch`를 붙잡고 있어 효과가 없다는 것은 확인했다)
- GitHub Actions 워크플로 실행(YAML 구문만 확인)

## 11. 알려진 한계

- 자기 계정에서 새 글을 쓰면 "전체" 탭만 자동 갱신된다. 작성글 탭은 탭을 다시 누르거나 당겨서 새로고침한다.
- 작성글 탭에는 고정 게시물 표시가 없다(전체 탭에는 있다).
- 앱: 연속 2,000개 항목, 자동 이어 읽기 5회를 합쳐 약 10,000개 항목 안에 해당 글이 하나도 없으면 빈 화면으로 멈춘다. 탭을 다시 누르면 처음부터 다시 찾는다.
- 앱 내 링크 스킴은 공식 앱과 같은 `bluesky://`라서, 그런 링크를 열면 두 앱 중 하나를 고르라는 창이 뜬다.
- 알림 설정 화면의 "시스템 알림 설정 열기"는 공식 앱 패키지를 가리킨다.
