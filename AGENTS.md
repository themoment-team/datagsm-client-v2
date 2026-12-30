# DataGSM Client v2

외부 DataGSM 백엔드를 쓰는 Next.js App Router 프런트엔드 모노레포다(pnpm + Turborepo). 코드는 Feature-Sliced Design(FSD) 공식 Next.js 구조를 따른다. 응답과 문서는 한국어로 쓰고, 식별자·파일 이름·커밋 타입은 영어로 둔다.

## 이 파일과 스킬

- 일반 패턴(FSD 배치, 네이밍, 데이터 조회·폼, Tailwind 사용법)은 하네스 스킬에 있다. 해당 작업을 하기 전에 아래 표의 스킬을 읽는다.
- 이 파일에는 이 레포에서만 정한 것과 스킬 기본값을 뒤집는 결정만 적는다. 스킬과 이 파일이 다르면 이 파일을 따른다.
- ESLint·Prettier·steiger·tsc가 검사하는 규칙은 도구 결과를 근거로 판단한다. 버전은 `pnpm-workspace.yaml`의 `catalog`, 앱 포트는 각 앱 `package.json`의 `dev` 스크립트, 변수 목록은 각 앱 `src/shared/config/env.ts`가 정한다.

| 스킬                      | 쓰는 때                                                         |
| ------------------------- | --------------------------------------------------------------- |
| `nextjs-fsd-architecture` | 레이어·slice를 정하거나 구조, 앱과 core 사이 공유를 바꿀 때     |
| `react-conventions`       | 파일·타입 이름, 컴포넌트 모양을 정할 때                         |
| `data-and-forms`          | 서버 데이터 조회·변경, 폼을 만들 때                             |
| `tailwind-shadcn`         | Tailwind 클래스, 토큰, 공통 UI 위치를 정할 때                   |
| `react-best-practices`    | React·Next 코드의 렌더링·데이터 요청·번들 성능을 볼 때          |
| `git-commit`              | 변경을 논리 단위로 나눠 커밋할 때                               |
| `write-pr`                | 커밋을 바탕으로 PR을 만들 때                                    |
| `resolve-reviews`         | PR 리뷰 코멘트를 판단하고 반영할 때                             |
| `ponytail`                | 가장 작은 변경으로 해결하고 과한 설계를 줄일 때                 |
| `ponytail-audit`          | 레포 전체의 버그·보안·지울 코드를 점검할 때(코드는 바꾸지 않음) |
| `humanizer`               | 문서·PR 본문 같은 글에서 AI 문투를 걷어낼 때                    |

스킬은 `.agents/skills/`(Codex)와 `.claude/skills/`(Claude Code)에 있다. 도구가 못 잡는 컨벤션 기준으로 변경을 검토할 때는 `frontend-convention-validator` 에이전트를 쓴다.

## 앱과 패키지

| 위치                         | 역할                                                       |
| ---------------------------- | ---------------------------------------------------------- |
| `apps/client`                | 사용자 웹. 랜딩과 콘솔(로그인이 필요한 화면 전부)          |
| `apps/admin`                 | 관리자 웹. 로그인이 필요하고 메뉴를 따로 둔다              |
| `apps/docs`                  | 공개 문서 사이트. 로그인하지 않는다                        |
| `apps/status`                | 공개 서비스 상태 사이트. DataGSM API를 호출하지 않는다     |
| `apps/oauth`                 | 인가 서버의 로그인 화면                                    |
| `apps/projects`              | 공개 프로젝트 사이트. 로그인하지 않는다                    |
| `packages/core`              | 앱이 공유하는 FSD 레이어(shared·entities·features·widgets) |
| `packages/tailwind-config`   | 디자인 토큰·글꼴(`shared-styles.css`), PostCSS             |
| `packages/eslint-config`     | `base`, `next`(앱), `react`(core)                          |
| `packages/typescript-config` | `base`, `nextjs`(앱), `react-library`(core)                |

- 앱은 독립 배포 단위다. 사용자 요청 없이 앱을 삭제·병합하거나 패키지 scope(`@datagsm/*`)를 바꾸지 않는다.
- 기존 라우트와 공개 API를 사용자 요청 없이 지우거나 이름을 바꾸지 않는다.

## 명령과 검증

프로젝트 루트에서 실행한다. 루트 스크립트가 모든 앱과 패키지에 대해 돈다. CI(`.github/workflows/ci.yml`)도 아래 순서로 전부 실행한다.

| 명령                | 상태                                                                    |
| ------------------- | ----------------------------------------------------------------------- |
| `pnpm lint`         | verified (exit 0, 2026-11-18)                                           |
| `pnpm lint:fsd`     | verified (exit 0, 2026-11-18)                                           |
| `pnpm format:check` | verified (exit 0, 2026-11-18)                                           |
| `pnpm check-types`  | verified (exit 0, 2026-11-18)                                           |
| `pnpm test`         | verified (exit 0, 2026-11-18)                                           |
| `pnpm build`        | verified (exit 0, 2026-11-18)                                           |
| `pnpm test:e2e`     | verified (exit 0, 2026-11-30). 3000~3005 포트가 모두 비었을 때 실행한다 |

- 의존성 취약점 검사(`pnpm audit --audit-level high`)는 별도 워크플로(`.github/workflows/audit.yml`)가 PR·push와 매일 돌린다. 결과가 코드가 아니라 공개 권고 데이터에 따라 바뀌어 위 표에는 넣지 않는다. 의존성을 바꿨다면 로컬에서도 돌리고, 실패하면 아래 '의존성' 절의 절차를 따른다.
- `check-types`, `test`, `test:e2e`, `build`, `dev`는 환경 변수가 있어야 돈다. 앱 폴더의 `.env.local`이 있으면 거기서 읽고, 없으면 `ci.yml`의 `env` 블록 값(자리 표시용)을 명령 앞에 붙인다.
- E2E는 처음에 `pnpm exec playwright install --with-deps chromium`이 필요하다. 로컬에서는 Playwright가 `webServer.env` 값으로 앱을 빌드해 띄운 뒤 돈다(`.env.local`과 상관없음). CI(`CI` 환경 변수가 있을 때)에서는 앞의 Build 단계 결과를 띄우기만 하므로, CI에서 E2E는 Build 다음에 둔다.
- CI는 Vercel Remote Cache로 turbo 작업 결과를 실행 사이에 공유한다. Vercel 팀의 Turborepo CLI OIDC 정책(이 저장소)과 저장소 변수 `TURBO_TEAM`으로 인증한다. 입력과 `turbo.json`의 `env` 값이 같으면 lint·check-types·test·build를 다시 돌리지 않고 저장된 결과와 로그를 보여 준다. 인증하지 못하면(포크 PR 등) 캐시 없이 돈다. turbo는 로그도 캐시에 저장하므로 비밀값을 출력하지 않는다. turbo가 맞지 않아 다시 빌드할 때 쓰는 Next 컴파일 캐시(`.next/cache`, turbo 캐시에서는 제외)는 `actions/cache`로 따로 보존한다. `turbo.json`의 build 입력에서는 테스트·E2E 파일과 Vitest·Playwright 설정을 뺐다. 이 파일만 바뀌면 앱을 다시 빌드하지 않고, 그 파일의 타입 오류는 `check-types`가 잡는다.
- `lint:fsd`는 루트 `steiger.config.mjs`로 각 앱 `src`와 `packages/core/src`를 `--fail-on-warnings`로 검사한다. turbo 작업이 아니라서 turbo 옵션을 받지 않는다.
- 범위에 맞게 고른다. FSD 경계, 공개 API, 서버·클라이언트 경계를 바꿨다면 최소한 `lint:fsd`, `check-types`, `build`를 돌린다.
- 동작을 바꾸면 그 동작을 확인하는 테스트를 함께 고치거나 추가한다. CI에는 백엔드가 없으므로 E2E는 API 응답 없이 통과하는 화면(홈, 404, 보안 헤더, 사이드바 등)만 다룬다.
- 실행하지 못했거나 실패한 검사는 그대로 보고한다.

## 생성 파일과 동기화 파일

손으로 고치지 않는다.

| 파일                                                                                                   | 원본                                                           | 다시 만드는 방법                  | 검사                                |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------- | ----------------------------------- |
| `pnpm-lock.yaml`                                                                                       | 각 `package.json`, `pnpm-workspace.yaml`의 `catalog`           | `pnpm install`                    | CI `pnpm install --frozen-lockfile` |
| `.agents/`, `.codex/`, `.gemini/`, `.claude/{skills,agents,hooks,settings.json}`, `steiger.config.mjs` | 팀 하네스 레포(themoment-ai-harness-sync), `.harness/sync.yml` | 하네스 레포에 반영하면 동기화된다 | 하네스 동기화                       |
| `next-env.d.ts`, `.next/`, `.turbo/`, `*.tsbuildinfo`, `test-results/`                                 | Next·turbo·tsc·Playwright                                      | 해당 명령 실행                    | `.gitignore`(커밋하지 않음)         |

## 스킬과 다른 이 레포의 결정

스킬 본문이나 예시가 아래와 다르면 아래를 따른다.

- **core가 제공하는 것은 앱에서 다시 내보내지 않는다.** `ApiError`, `ApiResponse`, `getQueryClient` 등은 쓰는 곳에서 `@datagsm/core/...`로 바로 가져온다. 앱의 `@/shared/api`는 앱마다 값이 다른 것(`get`·`post` 등 HTTP 메서드, axios 인스턴스, `authRoutes`)만 내보낸다. 스킬 예시의 `import { ApiError, getQueryClient } from '@/shared/api'`는 이 레포에서 쓰지 않는다.
- **core 안의 import는 같은 단위 안만 상대 경로다.** 같은 slice(entities·features·widgets)나 같은 shared 단위(`shared/ui/<컴포넌트>`, `shared/lib`, `shared/auth` 등 `index.ts`가 있는 폴더) 안은 상대 경로로, 다른 slice·단위는 `@datagsm/core/<layer>/<단위>`로 가져오고 `@/`는 쓰지 않는다. core는 각 앱이 자기 tsconfig로 컴파일해 `@/`가 앱 `src`로 풀리고, 패키지 경로는 core `package.json` exports가 각 `index.ts`만 열어 공개 API를 강제하기 때문이다. 같은 단위 안에서 자기 `index.ts`를 거치면 순환 import가 생길 수 있다.
- **응답은 감싸져 온다.** DataGSM 서버 응답은 `{ status, code, message, data }`이고 `status`는 `"200 OK"` 같은 문자열이다. 응답 타입은 `ApiResponse<T>`, `data`가 없는 메시지 응답(삭제 등)은 `ApiMessageResponse`로 적는다(`get<ApiResponse<User>>(url)`). 예외: 엑셀 내보내기(`/v1/*/exports/excel`)는 파일을 그대로 줘서 `get<Blob>(url, { responseType: 'blob' })`, 반환값이 없는 API는 본문 없는 204라 `post<void>`로 받는다.
- **API 오류는 `status`로 분기한다.** `ApiError.code`는 서버 오류 코드가 아니라 axios 오류 코드(`ERR_NETWORK`, `ECONNABORTED` 등)이고, 서버 본문의 `code`는 HTTP 상태와 같은 숫자라 담지 않는다. 화면에서는 `error instanceof ApiError`로 좁힌 뒤 `status`로 분기하고 서버 문구는 `message`로 보여 준다. 응답이 없는 실패는 `status: 0`이다. `data-and-forms` 폼 예시처럼 `error.code`를 서버 오류 코드로 보고 필드에 연결하지 않는다.
- **API 모킹(MSW)은 두지 않는다.** 개발은 `API_BASE_URL`로 실제 DataGSM 개발 서버에 붙는다. 컴포넌트 테스트는 `vi.mock`으로 API 함수를 바꾼다. 스킬의 모킹 관련 절은 이 레포에 해당하지 않는다.
- **토큰은 `shared-styles.css`만 소유한다.** 앱 `globals.css`에서 `@theme` 값을 덮어쓰지 않는다. 토큰은 Figma DataGSMv2 "WF · 파운데이션"의 Light·Dark 모드를 옮긴 것이고, Tailwind 기본 색 팔레트를 지웠으므로 색은 그 토큰만 쓴다. 기본은 Light이고 Dark 값은 `[data-theme='dark']`가 같은 변수를 덮어쓰므로 `dark:` 변형을 쓰지 않는다. 색 토큰을 더하면 두 곳에 함께 넣는다.
- **테마 선택은 모든 앱이 쿠키 `theme` 하나를 함께 쓴다.** core `features/theme-toggle`이 관리한다. localStorage는 주소마다 따로라 앱을 오가면 테마가 풀리기 때문이다. 배포에서는 `Domain=datagsm.kr`, 로컬에서는 host-only로 저장한다(쿠키는 포트를 구분하지 않는다). 인증 쿠키는 host-only로 두지만 테마는 민감하지 않은 값이라 범위를 넓혔고, 읽을 때 `light`·`dark` 말고는 무시한다. 루트 layout의 `ThemeProvider`가 그리기 전에 `<html data-theme>`을 맞추는 인라인 스크립트를 넣으므로 `<html>`에 `suppressHydrationWarning`이 필요하다.
- **간격·모서리·높이 토큰은 만들지 않는다.** Figma 값이 Tailwind 기본 스케일과 같다(예: 14px = `3.5`, 4px 모서리 = `rounded`, 버튼 36px = `h-9`). "없는 토큰은 `@theme`에 먼저 추가"는 색·글자·효과(블러)에만 적용한다. Figma 효과 스타일은 `--blur-*`로 옮겼다(`backdrop-blur-glass` 등).
- **글자는 텍스트 스타일 토큰 하나로 정한다.** `text-title-32`, `text-body-16` 등(코드는 `font-mono text-code-12`)이 크기·줄 높이·자간·굵기를 함께 정한다. `text-2xl`, `font-semibold` 같은 기본 크기·굵기 클래스를 섞지 않는다.
- **글꼴은 `shared-styles.css`가 불러온다.** Pretendard(`font-sans`)와 JetBrains Mono(`font-mono`)를 npm 패키지의 unicode-range 분할 CSS로 불러온다. 루트 레이아웃이나 `next/font`로 글꼴을 설정하지 않는다. `next/font/local`은 unicode-range로 나누지 못해 Pretendard 전체를 미리 받게 된다.
- **별도 UI 패키지를 만들지 않는다.** 도메인 없는 공용 UI는 core `shared/ui`에 컴포넌트별 폴더로 둔다. 팀 디자인 시스템(themoment-design-system)이 준비되면 그때 옮긴다.
- **문서 본문은 core `entities/doc`가 소유한다.** 문서 앱 화면과 기능 화면의 관련 문서 칸(core `widgets/related-docs`의 `RelatedDocsPanel`)이 같은 본문을 쓰기 때문이다(Figma "Doc/*": 고치면 두 곳이 같이 바뀐다). 본문 MDX는 `entities/doc/ui/content`, 경로마다 제목과 본문은 `config/docs.ts`의 `DOCS`, 문서 목록은 `config/docsNav.ts`에 있다. 문서를 더하면 세 곳과 문서 앱 라우트를 함께 고친다(`docs.test.ts`가 목록과 본문이 어긋나면 실패한다). 본문은 열 때 불러오므로(`import()`) 문서 칸이 있는 앱이 모든 문서를 한 번에 받지 않는다. 문서 앱 화면은 서버 컴포넌트 `DocBody`로 그려 본문이 브라우저 JS에 들어가지 않고, 칸 안에서 문서를 바꾸는 관련 문서 칸만 클라이언트에서 불러오는 `DocContent`(`DocView`)를 쓴다. 본문의 문서 링크(`/oauth/pkce`)는 `getDocHref`로 지금 앱의 문서 경로 아래로 바꿔 `Link`로 그린다(문서 앱은 그대로, client 콘솔은 `/docs` 아래).
- **core 문서 본문을 쓰는 앱(지금은 docs, client)은 `next.config.ts`의 MDX 설정을 같게 둔다.** core의 .mdx를 컴파일하려면 그 앱에 `@next/mdx`·`@mdx-js/loader`가 있어야 한다. 문서를 띄우지 않는 앱에는 넣지 않고, 관련 문서 칸 등으로 문서를 처음 쓰는 앱(예: admin)이 그때 넣는다. remark 플러그인은 .mdx 폴더에서 찾으므로 core 의존성(`remark-gfm`)이다. 요소 모양은 `DocBody`·`DocContent`가 components로 직접 넘기므로 `mdx-components.tsx`를 두지 않고 `providerImportSource: null`로 끈다(Turbopack 설정은 JSON이라 `undefined`는 빠진다). Vitest는 .mdx를 컴파일하지 못하므로 본문을 그리는 컴포넌트는 테스트에서 `DocBody`·`DocContent`(문서 앱은 `vitest.setup.tsx`에서 한 번에)나 `DocView`를 바꿔 둔다.
- **문서 본문의 여러 줄 코드는 `CodeBlock`으로 쓰고 코드는 `entities/doc/config/docCodeBlocks.ts`에 둔다.** 본문은 `<CodeBlock title="…" code={API_SDK_CODE.typeCheck} />`처럼 가져다 쓴다. MDX 안에 템플릿 문자열로 적으면 빈 줄에서 마크다운이 JSX를 끝난 것으로 보고 Prettier가 그 뒤 줄의 들여쓰기를 지운다. 마크다운 코드 펜스(```)는 제목을 넘길 수 없어 쓰지 않는다. 오른쪽 칸이 예시인 문서는 지금처럼 문서 앱 `_pages/<page>/config/*Examples.ts`에 둔다.
- **문서 본문 절은 `##` 소제목 단위다.** `DocSections`가 그린 본문을 소제목마다 `<section id>`로 묶는다(id는 소제목 공백을 `-`로 바꾼 것). 관련 문서 칸은 `section`에 소제목 글자를 받아 그 절을 강조하고(`data-highlighted`), 본문 전체를 그린 채 칸을 그 절로 내린다. 소제목 글자를 바꾸면 그 절을 가리키는 기능 화면도 함께 고친다.

## 레이아웃과 앱 간 이동

- 로그인이 필요한 화면은 모두 client(콘솔)와 admin에 둔다. docs·status·projects는 로그인 없이 보는 공개 사이트로, 사이드바 없이 랜딩에 딸린다(디자이너 확인). 콘솔의 문서·서비스 상태·프로젝트·AI 하네스는 client 안 경로(`/docs`, `/status`, `/projects`, `/ai-harness`)다. 공개 앱이 로그인 상태를 알게 하지 않는다. 그러려면 앱마다 로그인과 토큰을 다시 가져야 한다. 콘솔과 공개 사이트가 함께 보여 줄 내용은 처음에는 client에 두고, 공개 사이트에서도 쓰게 될 때 core로 옮긴다.
- 콘솔 앱(client, admin)의 레이아웃(왼쪽 사이드바 + 본문)은 core `widgets/app-shell`의 `AppShell`이다. 앱은 메뉴 목록과 배지, 로그아웃 주소만 넘긴다. 사이드바는 앱 안 이동 전용이라 메뉴는 모두 `Link`로 그 앱 안 경로로 간다. 다른 앱으로 가는 메뉴는 두지 않는다.
- 공통 배경은 core `shared/ui/iridescence-background`의 `IridescenceBackground`(WebGL)다. `AppShell`이 깔고, `AppShell`을 쓰지 않는 oauth는 루트 레이아웃에서 깐다. 공개 사이트(docs·status·projects)는 랜딩처럼 배경 없이 두고, 없는 주소만 `app/not-found.tsx`가 배경 위에 카드 404('DataGSM으로 이동' → `APP_CLIENT_URL`)를 그린다. docs만 예외로 모든 문서 화면처럼 문서 목록을 둔 404(Figma 1761:46945, '문서 개요로 이동')를 그려 문서 안에서 다시 찾게 한다. 공개 사이트 레이아웃은 `min-h-dvh` 세로 flex 틀이라 페이지는 `flex-1`로 높이를 채운다. client 랜딩(`/`)만 사이드바와 배경을 쓰지 않는다. 그래서 client는 `AppShell`을 루트 레이아웃이 아니라 `app/(shell)/layout.tsx`에 두고, 랜딩 `app/page.tsx`만 그 밖에 둔다. 새 페이지는 `app/(shell)` 아래에 만든다. 없는 주소는 루트 `app/not-found.tsx`가 받는다. 콘솔 경로(`shared/routes`의 `CONSOLE_ROUTES`, 사이드바 메뉴·`proxy.ts` matcher와 같음) 아래면 `ShellLayout`으로 감싼 사이드바 404, 그 밖이면 사이드바 없는 카드 404를 경로로 골라 보여 준다(디자이너 확인). 카드 404는 셸 밖이라 공통 배경을 `app/not-found.tsx`가 직접 깐다. 경로로 고르므로 `await connection()`으로 요청마다 렌더한다. 정적으로 두면 모든 없는 주소가 같은 HTML을 받는다. 오류 화면은 `app/(shell)/error.tsx`가 받는다.
- client는 `apps/client/src/_app/config`의 사용자 메뉴(`USER_SIDEBAR_ITEMS`)를, admin은 `apps/admin/src/_app/config`의 관리자 메뉴와 `badge="관리자"`를 넘긴다. 콘솔 경로를 더하면 `CONSOLE_ROUTES`, 사용자 메뉴, `proxy.ts` matcher를 함께 고친다(단위 테스트가 셋이 같은지 확인한다). 앱 주소(`APP_*_URL`)는 각 앱이 필요한 것만 `AppUrlsEnvSchema.pick(...)`으로 받는다. 모든 앱은 메타데이터에 쓰는 자기 주소(client `APP_CLIENT_URL`, admin `APP_ADMIN_URL` 등)를 받는다. 그 밖에 status·projects는 404의 'DataGSM으로 이동'에 쓰는 `APP_CLIENT_URL`을, oauth는 `APP_CLIENT_URL`(404의 'DataGSM으로 이동', 완료 창을 닫지 못할 때)과 `APP_DOCS_URL`·`APP_STATUS_URL`(동의 화면이 서비스 정보를 불러오지 못했을 때)을, admin은 `APP_STATUS_URL`(계정 정보를 불러오지 못했을 때 '서버 상태 확인')을 받는다. docs는 404를 문서 개요로 보내므로 다른 앱 주소를 받지 않는다.
- admin 화면은 `app/(shell)` 아래에 만든다. 이 레이아웃(`_app/protected-layout`)이 내 계정(`GET /v1/accounts/my`)을 서버에서 미리 받고, `AdminGuard`가 역할이 `ADMIN`·`ROOT`일 때만 사이드바와 화면을 보여 준다. 권한이 없거나 계정을 확인하지 못하면 사이드바를 숨기고 가운데 창만 띄운다(디자이너 확인, Figma 2861:98925, 2861:98948). 화면을 가리는 용도이고 데이터는 서버 API가 막는다. 로그인 없이도 열리는 404는 `app/not-found.tsx`가 권한 확인 없이 `ShellLayout`으로 감싼다. 홈(`/`)은 `/students`로 넘긴다.
- 토스트는 모든 앱 루트 레이아웃(`_app/layout`)에 core `shared/ui/toast`의 `Toaster`를 한 번 두고, 띄울 때는 같은 곳의 `toast('문구')`를 부른다(이벤트 핸들러·mutation 콜백 등 React 밖에서도 된다). 앱은 Base UI Toast를 직접 쓰지 않는다.
- 다른 앱(공개 사이트, oauth, client 랜딩)으로 가는 링크는 그 앱 주소로 가는 `<a>`다. 다른 앱은 다른 배포라서 `Link`의 앱 안 이동과 prefetch가 동작하지 않는다.
- 페이지는 화면 높이(`h-dvh`)로 고정되고 페이지 자체는 스크롤하지 않는다. 콘솔 화면의 본문은 core `shared/ui/panel-layout`의 `PanelLayout`(Figma 칸 구성 중 하나를 `layout`으로 고른다)과 `Panel`로 나눈다. 칸은 머리(`header`: 제목 줄, 검색창)가 위에 고정되고 본문만 스크롤된다. 제목 줄은 `PanelTitle`(제목, 옆 배지 `adornment`, 오른쪽 버튼 `actions`)로 만든다. 바닥(`footer`: 수정·삭제 같은 버튼 줄)은 본문 바로 아래에 오고, 본문이 넘치면 본문이 스크롤되며 바닥은 칸 끝에 남는다. `fill`이면 본문이 남은 높이를 채워 바닥이 늘 칸 끝에 있다. 관련 문서 칸('문서 사이트에서 열기')과 높이로 행 수를 정하는 관리자 목록 표(본문 안에서 `flex-1`)가 `fill`을 쓴다. 관련 문서 칸이 있는 기능 화면(client 콘솔: API 키, OAuth 클라이언트, 애플리케이션, 이벤트, 프로젝트, AI 하네스, 내 정보)은 `PanelLayout` 대신 core `widgets/related-docs`의 `RelatedDocsLayout`(`layout`은 `triple` 544·544·560 또는 `half` 824·824)을 쓰고 나머지 칸만 children으로 넘긴다. `docsBasePath`에는 그 앱에서 문서를 보여 주는 경로(client는 `CONSOLE_ROUTES.docs`)를 넘긴다. `HelpPanel`(core `shared/ui/help-panel`)은 `RelatedDocsPanel` 안에서만 쓰고 화면에서 직접 쓰지 않는다. 지금 예외는 AI 하네스(`HarnessScreen`·`HarnessHelpPanel`, 본문을 화면에 직접 적음)로, `RelatedDocsLayout`으로 옮길 대상이다. 접기·펼치기와 관련 문서 칸 폭 조절(Figma에 없고 사용자 요청, 손잡이 끌기·←→·Home·End, 두 번 누르면 기본 폭)을 이 컴포넌트가 맡는다. 조절한 폭은 칸 구성마다 host-only 쿠키(`related-docs-width-<layout>`)에 저장하고 접힘 여부는 저장하지 않는다. 첫 화면부터 저장한 폭으로 그리도록 `RelatedDocsWidthScript`가 그리기 전에 쿠키를 `<html>` CSS 변수로 옮기므로, `RelatedDocsLayout`을 쓰는 앱은 루트 레이아웃(`_app/layout`)에 이 스크립트를 한 번 둔다. 셸 레이아웃에 두면 셸 밖(랜딩, 카드 404)에서 `Link`로 들어올 때 실행되지 않는다. 지금은 client(OAuth 클라이언트 화면)만 쓰고, admin 등은 처음 붙이는 화면 PR에서 함께 넣는다. 칸 폭은 Figma 1920 값의 비율이고, 지원하는 가장 좁은 화면은 1280(15.6인치 FHD, 150% 배율)이다. 1440보다 좁으면 관련 문서 칸은 접힌 채로 시작하고(core `shared/ui/help-panel`의 `useHelpCollapsed`, 사용자가 접거나 펼치면 그 선택을 따른다), 1280보다 좁거나 좁은 화면에서 3칸을 펼치면 본문만 가로로 스크롤된다. 화면마다 grid나 고정 폭을 따로 쓰지 않는다.
- 표는 종류에 따라 스크롤이 다르다(디자이너 확인). 늘어나는 목록(권한 범위, 리다이렉트 URL, 부원 등)은 머리줄을 두고 본문을 `ScrollArea`로 최대 높이 280 안에서 스크롤한다. 항목 수가 정해진 정보 표(학적, 계정, 상세)는 스크롤 없이 모두 펼친다. 관리자 목록 표는 칸을 채우고 페이지 번호로 넘긴다. 문서 안 표는 문서 본문과 함께 스크롤된다.
- 관리자 목록 표는 `Panel fill` 본문 안에 core `shared/ui/list-table`의 `ListTable`을 두어 만든다(감싸는 요소가 있으면 `flex flex-1 flex-col`). `ListTable`이 남은 높이를 채우고 그 높이로 한 페이지 행 수(`size`)를 계산하며(Figma 1080 화면 기준 17행) 페이지 번호를 표 바로 아래(간격 8)에 그린다. 20 같은 고정 크기를 쓰지 않는다. 화면은 `useListPaging(filters)`가 준 `page`(0부터)·`size`로 목록을 요청한다. `size`가 `null`이면 아직 높이를 재기 전이므로 요청하지 않고(`enabled: size !== null`), 쪽이나 행 수를 바꿀 때 표가 비지 않게 `placeholderData: keepPreviousData`를 쓴다. `filters`에는 요청에 쓰는 값(검색어는 디바운스한 값)을 넘긴다. 이 값이 바뀌면 첫 쪽으로 돌아간다. 모든 줄의 높이가 같다고 보고 계산하므로 줄 높이는 48(`TableCell` 기본)로 두고 칸 글자를 줄바꿈하지 않는다. 응답을 받기 전에도 `ListTable`을 그리고(`totalElements`에 `undefined`를 넘기면 스켈레톤이 나온다), `ListTable` 대신 `EmptyState`를 그리는 것은 `totalElements === 0`이거나 불러오기에 실패했을 때뿐이다. `ListTable`이 높이를 재야 `size`가 정해지므로 `isPending`일 때 다른 것을 그리면 요청이 나가지 않고, 지금 쪽의 행이 비었는지로 판단하면 마지막 쪽의 행을 모두 지웠을 때 앞쪽으로 옮기지 못하고 빈 화면에 갇힌다. 행을 고르는 표(학생 컬럼 초기화)는 `useListSelection(filters, isPlaceholderData)`의 `getCheckboxProps`를 쓴다. `isPlaceholderData`는 목록 query의 값으로, `keepPreviousData` 때문에 이전 필터의 행이 보이는 동안 체크박스를 막는다. `ListTable`의 `selectAll`에는 지금 쪽의 행을 모두 넣은 결과를 넘기고(첫 열 머리가 '전체 선택'으로 바뀐다), 줄마다 첫 칸에는 그 행만 넣은 결과를 `CheckboxOption padding="none"`에 펼친다. 고른 행(`selected`)은 쪽을 넘겨도 남고 `filters`가 바뀌면 풀리므로 `useListPaging`과 같은 `filters`를 넘긴다. 예외로 학생 컬럼 초기화는 여러 번 검색해 고른 학생을 한 번에 초기화하도록 바뀌지 않는 값을 넘겨 필터를 바꿔도 선택을 남긴다(고른 학생은 오른쪽 칸에 모두 보인다). `footer`는 수정·삭제처럼 칸 전체에 대한 버튼 자리라 페이지 번호를 두지 않는다.
- 스크롤 영역은 core `shared/ui/scroll-area`의 `ScrollArea`(Base UI 래퍼)로 만든다. 앱에서 `@base-ui/react`나 `overflow-auto`로 직접 만들지 않는다. 안쪽 스크롤 영역 끝에 닿은 휠은 바깥 칸으로 이어지는 것이 의도된 동작이라 `overscroll-behavior`로 막지 않는다.
- 브라우저와 Next는 문서(window) 스크롤만 복원하므로, 뒤로/앞으로 가기 때 칸 본문(`Panel`)과 셸 본문(`AppShell`)의 위치는 `ScrollArea`의 `restoreScroll`이 되돌린다. history 항목은 Navigation API의 entry key로 구분한다(Next가 `replaceState`로 `history.state`를 덮어써서 거기에 표시를 남길 수 없다). Navigation API가 없는 브라우저에서는 복원하지 않는다. 위치는 메모리에만 두어 새로고침하면 사라지고, 새 링크로 간 화면은 맨 위에서 시작한다. 영역은 body에서의 자식 순번 경로와 칸 이름(칸 제목 글자, 셸은 '본문')이 둘 다 같을 때만 되돌린다. 경로만 맞추면 칸 앞에 조건부 요소가 생겼을 때 다른 칸의 위치로 조용히 되돌리기 때문이다. 화면마다 수가 바뀌는 안쪽 목록(표, 코드 블록)에는 켜지 않는다.

## 필수 입력과 제출 버튼

모든 앱의 모달과 플로우에 적용한다(디자이너 확인, 2026-12-14). 새 화면도 이 기준으로 만든다.

- 필수 입력을 마치기 전에는 제출 버튼을 비활성화하고, 모두 입력하면 활성화한다. 버튼은 `!입력 완료 || 제출 중`일 때 비활성이다. 칸 값은 `useWatch`로 읽어 계산한다. `data-and-forms` 예시처럼 `disabled={isPending}`만 두지 않는다.
- 입력 완료는 필수 칸이 비어 있지 않은 것(앞뒤 공백 제외), 필수 체크박스가 체크된 것, 필수 선택 칸이 선택된 것이다.
- 형식(이메일 아이디 규칙, 비밀번호 규칙 등)과 비밀번호 확인 일치는 입력 완료에 넣지 않는다. 버튼을 누르면 칸 아래 오류 문구로 알린다. 형식까지 버튼을 막으면 사용자가 왜 누를 수 없는지 알 수 없다.
- 여러 단계로 된 모달·플로우는 단계마다 그 단계의 필수 입력으로 '다음' 버튼에 적용한다.
- 필수 입력이 없는 창(예: AI 하네스 설정 바꾸기)은 대상이 아니다.
- 칸 하나를 보내는 보조 버튼('코드 전송' 등)도 그 칸이 비어 있으면 비활성이다.
- 예외로 회원가입 인증 코드는 8자리를 모두 입력해야 완료로 본다. 8자리를 채우면 바로 확인하므로, 확인이 실패한 채 8자리가 남아 있으면 버튼이 켜지고 누르면 확인을 다시 보낸다.
- 브라우저가 저장된 값을 자동 완성하는 칸(로그인)은 자동 완성되면 값을 읽기 전이라도 채워진 것으로 본다. 크롬은 페이지를 열 때 채운 비밀번호를 사용자가 페이지와 상호작용하기 전까지 스크립트에 주지 않아(`useWatch` 값이 `''`) 버튼이 꺼진 채로 보이기 때문이다. core `TextField`의 input은 자동 완성되면(`:autofill`) `AUTOFILL_ANIMATION` 애니메이션을 시작하므로, `onAnimationStart`에서 `animationName`을 비교해 알아채고 사용자가 칸을 고치면 다시 값으로 판단한다(`LoginForm`). 애니메이션은 `shared-styles.css`의 `--animate-autofill`이고, 빈 `@keyframes`는 빌드가 지워 이벤트가 오지 않으므로 속성을 하나 둔다.

## API 연결

- 브라우저 요청은 `@/shared/api`, 서버(RSC, Server Function) 요청은 `@/shared/api/index.server`의 `get / post / patch / put / del`로 보낸다. 서버 쪽은 `server-only`라서 클라이언트 코드에서 import하면 빌드가 실패한다.
- 브라우저 인스턴스의 baseURL은 `/backend`다. 각 앱 `next.config.ts` rewrite가 `API_BASE_URL`로 넘기고, client·admin은 `proxy.ts`가 먼저 받아 토큰을 붙인다. `/api/*`는 Route Handler용으로 비워 둔다. 예외로 docs는 v1 문서 주소를 지키려고 `/api`, `/api/http/*`, `/api/sdk/*`를 문서 페이지로 쓴다. docs에 Route Handler가 필요해지면 이 경로와 겹치지 않는 곳에 둔다.
- core `entities`의 조회 코드는 앱의 HTTP 메서드를 가져올 수 없으므로 `get`(타입 `ApiGet`)을 인자로 받는다: `useQuery(accountQueries.my(get))`. 서버에서 미리 받을 때는 같은 함수에 `index.server`의 `get`을 넘긴다.
- 브라우저의 401은 `setOnUnauthorized(redirectToLogin)`가 로그인을 다시 시작한다(client·admin의 `shared/api/client.ts`). 서버 인스턴스에는 사용자별 훅을 등록하지 않는다.
- oauth 앱의 서버 인스턴스는 `API_BASE_URL`이 아니라 인가 서버(`OAUTH_AUTHORIZATION_BASE_URL`)를 본다. 세션 조회·로그인·계정 API가 모두 인가 서버에 있다.
- 예외로 oauth의 두 요청은 axios 메서드 대신 `fetch`를 직접 쓴다. 로그인 제출(`_pages/login/api/submitLogin.ts`, Server Function)은 302로 받은 핸드오프 주소를 따라가지 않고 `Location`만 읽어야 해서 `redirect: 'manual'`로 보낸다(axios는 Node에서 리다이렉트를 따라가고 `.data`만 돌려준다). 동의 요청(`_pages/consent/api/submitConsent.ts`)은 SSO 세션 쿠키가 인가 서버 호스트에만 있어 브라우저가 다른 origin으로 `credentials: 'include'`를 실어 보내야 한다(브라우저 인스턴스는 `/backend`로만 간다). 인가 서버 CORS가 oauth 앱 origin과 credentials를 허용해야 한다.

## 인증

로그인이 필요한 앱은 client와 admin뿐이다. 로그인 화면은 oauth 앱이 띄우고, client·admin은 인가 서버의 OAuth client 하나를 함께 쓴다. 기준 문서는 https://docs.datagsm.kr/oauth 이다. 공용 코드는 `@datagsm/core/shared/auth`(브라우저)와 `@datagsm/core/shared/auth/server`(Route Handler, Proxy, 서버 인스턴스)에 있고, 앱은 검증한 env를 넘겨 `createAuthRoutes`·`createAuthProxy`를 만들기만 한다.

- 흐름은 Authorization Code + PKCE S256이다: `GET /api/login?returnTo=` → 인가 서버 → `GET /api/callback`에서 Next 서버가 code를 토큰으로 바꾼다. `returnTo`는 같은 앱의 `/` 경로만 허용한다(open redirect 방지).
- 인가 서버는 SSO 세션이 없으면 oauth 앱 `/oauth/authorize?token=`으로 보낸다(경로는 인가 서버 코드에 고정). 화면은 `GET /v1/oauth/sessions/{token}`을 서버에서 조회해 그리고, 로그인은 Server Function이 `POST /v1/oauth/authorize`를 `redirect: 'manual'`로 보낸다. 인가 서버가 이 호출을 서버 간 요청으로 보고 302로 핸드오프 주소(`/v1/oauth/authorize/session?ticket=`)를 주므로, 따라가지 말고 브라우저를 그 주소로 보낸다. 거기서 SSO 세션 쿠키가 심긴다.
- `scope`는 보내지 않는다. client에 등록되지 않은 값을 보내면 `invalid_scope`로 로그인이 막힌다. 등록된 범위를 확인한 뒤에만 명시한다.
- 토큰은 앱 도메인의 host-only httpOnly 쿠키(SameSite=Lax)에만 둔다. 브라우저 코드는 토큰을 읽지 않는다. 쿠키 이름과 만료는 core `shared/auth/cookies.ts`가 정한다.
- 백엔드는 `Authorization: Bearer`만 읽는다. 브라우저 요청은 `proxy.ts`가 `/backend`와 `/backend/*`에서 쿠키를 헤더로 바꾸고(쿠키는 넘기지 않음), 서버 요청은 `withAccessToken`이 `cookies()`에서 읽어 붙인다.
- 각 앱 `proxy.ts`의 matcher는 보호할 경로를 직접 적는 allowlist다. 로그인이 필요한 페이지를 만들면 matcher에 더한다. "…을 뺀 전부" 같은 제외 패턴은 쓰지 않는다. matcher 밖의 페이지는 토큰을 갱신하지 않는다.
- CSRF: 쿠키가 자동 전송되므로 `/backend`·`/backend/*`의 상태 변경 요청과 `POST /api/logout`은 `Origin`이 앱 주소와 다르면 403이다.
- 갱신은 `proxy.ts`가 한다. refresh token은 갱신마다 바뀐다(회전). `invalid_grant`·401이면 토큰 쿠키를 지우고 다시 로그인하게 하고, 429·네트워크 오류면 refresh token을 남겨 다음에 다시 시도한다.
- 로그아웃은 core `features/logout`의 `LogoutButton` 하나로 한다. 브라우저가 인가 서버 `POST /v1/oauth/logout`(`credentials: 'include'`)으로 SSO 세션을 끝낸 뒤, 실패하더라도 이 앱의 `POST /api/logout` form을 제출한다. 이 Route Handler가 쿠키의 refresh token을 인가 서버 `POST /v1/oauth/revoke`로 폐기하고(core `oauth.ts`의 `revokeRefreshToken`), 폐기 결과와 상관없이 토큰 쿠키를 지운다. 폐기하지 않으면 토큰이 30일 동안 인가 서버에 남고, 계정·클라이언트마다 10개인 로그인 수를 차지한다. 사이드바에는 `AppShell`의 `idpLogoutUrl`(서버에서 `buildIdpLogoutUrl(env)`로 만든다)을 넘긴 앱(client, admin)에만 버튼이 생긴다. prefetch·이미지 태그로 실행될 수 있으므로 GET 링크로 만들지 않는다. refresh token은 로그인마다 따로 저장되므로 다른 앱(client·admin)이나 다른 기기의 로그인은 폐기되지 않고 남는다. 로컬(`localhost` → stage 인가 서버)은 다른 사이트라 SameSite=Lax 세션 쿠키가 실리지 않아 SSO 세션이 남는다.

## 환경 변수

- 서버 환경 변수는 각 앱 `src/shared/config/env.ts` 한 곳에서 검증하고 `env`로 꺼내 쓴다. `env`는 서버에서만 읽는다.
- 여러 앱이 함께 쓰는 변수는 core `shared/config`에 스키마와 `read…Env(process.env)` 도우미로 둔다(`AppEnvSchema`, `AppUrlsEnvSchema`, `OauthEnvSchema`, `StatusEnvSchema`). 앱 전용 변수는 `AppEnvSchema.extend({...})`로 더한다.
- `next.config.ts`가 `env`를 import하므로 필수 변수가 없으면 `dev`, `check-types`, `build`가 바로 실패한다.
- 새 변수를 추가하면 한 변경에서 함께 고친다: 스키마(공통이면 core, 앱 전용이면 앱의 `extend`)와 그 `env.test.ts`, 앱 `.env.example`, 앱 `playwright.config.ts`의 `webServer.env`, `ci.yml`의 `env`, `turbo.json` 작업의 `env`, 이 파일, README.
- 비밀값(`OAUTH_CLIENT_SECRET`)과 공개하지 않는 주소(서비스 상태를 재는 `STATUS_*_BASE_URL`. client 콘솔 `/status`와 status 홈이 core `widgets/server-status`로 함께 쓴다)는 `.env.local`과 Vercel에만 넣는다. `.env.example`과 CI에는 자리 표시용 값만 둔다.
- client·admin은 인가 서버의 client에 앱마다 `<앱 주소>/api/callback`을 redirect URI로 등록해야 로그인이 된다.

## 메타데이터와 검색 노출

- 각 앱 루트 레이아웃의 `metadata`는 core `shared/seo`의 `createSiteMetadata`로 만든다. 자기 주소(`APP_*_URL`)가 `metadataBase`가 되어 공유 미리보기(Open Graph) 이미지와 canonical·sitemap 주소가 절대 URL로 나간다. 미리보기 이미지는 모든 앱이 같은 `app/opengraph-image.png`(Figma "Open Graph Image" 프레임을 원본 크기 1920×1080 그대로 내보낸 것)다.
- 검색 노출은 공개 사이트(docs·status·projects)와 client 랜딩만 허용한다. 공개 사이트는 `app/robots.ts`(`createPublicRobots`)와 `app/sitemap.ts`(`createSitemap`)를 두고, 페이지마다 `alternates.canonical`을 정한다. canonical을 레이아웃에 두면 모든 하위 페이지가 같은 주소를 가리키므로 두지 않는다. 공개 페이지를 더하면 그 앱 `app/sitemap.ts`의 경로 목록에도 더한다.
- client·admin·oauth는 `indexable: false`로 모든 페이지에 `noindex, nofollow`를 붙인다. `app/robots.ts`(`PRIVATE_ROBOTS`)는 수집을 허용하고 sitemap만 두지 않는다. 예외로 client 랜딩(`/`)은 로그인 없이 보는 서비스 소개라 그 페이지 metadata에서만 `robots`를 `index, follow`로 덮어쓰고 canonical을 두며, client는 랜딩만 담은 sitemap과 그 주소를 알리는 robots(`createPublicRobots`)를 둔다. robots.txt로 막으면 검색 로봇이 페이지를 열지 않아 `noindex`를 읽지 못하고, 다른 곳에 링크된 주소가 내용 없이 검색 결과에 남는다. 404는 Next가 `noindex`를 자동으로 붙인다(E2E `seo.spec.ts`가 확인).
- `og:url`은 두지 않는다. 레이아웃에 두면 모든 하위 페이지가 같은 주소(홈)를 물려받아 canonical과 어긋나고, 없으면 공유 플랫폼이 공유한 주소를 그대로 쓴다.
- `openGraph`·`robots` 같은 중첩 필드는 하위 세그먼트가 정의하면 합쳐지지 않고 통째로 바뀐다. 페이지에서 정의하면 레이아웃 값을 함께 옮긴다.

## 보안 헤더와 배포

- 모든 앱 `next.config.ts`의 `headers()`가 모든 경로에 기본 보안 헤더를 붙이고 `X-Powered-By`를 끈다. CSP는 아직 없다. 헤더를 바꾸거나 CSP를 더하면 모든 앱의 `e2e/security-headers.spec.ts`도 고친다.
- 모든 앱의 `next.config.ts`는 같게 유지하고 공통 부분을 바꾸면 모든 앱에 똑같이 고친다. status만 `API_BASE_URL`을 쓰지 않아 `/backend` rewrite가 없고, MDX 설정은 문서 본문을 쓰는 앱에만 있다.
- 배포는 Vercel이다. 앱마다 프로젝트를 하나씩 두고 Root Directory를 `apps/<앱>`으로, 앱마다 서브도메인으로 배포한다. `API_BASE_URL`은 rewrite에 들어가 빌드 시 고정되므로 값을 바꾸면 다시 배포한다. Docker 설정은 두지 않는다.
- 앱을 추가하거나 지우면 앱 폴더 밖의 앱 목록도 고친다: 루트 `package.json`의 `lint:fsd`, `.lintstagedrc.mjs`, `.prettierrc` overrides, core `AppUrlsEnvSchema`와 그 앱(다른 앱이 링크하면 그 앱도)의 env·CI·Playwright의 `APP_*_URL`, Vercel 프로젝트의 자기 주소 변수, 이 파일과 README. 새 앱은 기존 앱을 복제한 뒤 `package.json` 이름·포트, `playwright.config.ts` 포트, `layout.tsx` 메타, 홈 제목과 그 테스트를 바꾸고, 마지막에 복제한 앱 이름으로 `rg`해 빠진 곳을 찾는다.

## 함정

겪었거나 코드가 막고 있는 문제다. 무엇을 잃는지와 함께 적는다.

- **turbo 캐시가 오류를 가린다.** 한 앱만 고친 뒤 다시 돌리면 다른 패키지는 캐시된 통과를 보여 준다. 형제 앱의 같은 import 정렬 오류를 놓친 적이 있다. 고친 뒤에는 `pnpm lint --force`처럼 `--force`로 다시 돌리고, 스크립트로 import를 더했다면 건드린 모든 앱에서 `pnpm exec eslint --fix`를 돌린다.
- **`.env.local`이 "변수 없이도 된다"는 확인을 오염시킨다.** Next는 셸에서 변수를 지워도 `.env.local`을 읽는다. 로컬 빌드 통과는 그 변수가 필요 없다는 증거가 아니다. 단위 테스트와 CI(env 파일 없음)로 확인한다.
- **E2E 포트가 고정이다.** `playwright.config.ts`가 포트를 고정하고 `reuseExistingServer: false`라서 같은 포트에 dev 서버가 떠 있으면 모든 E2E가 "already used"로 실패한다. 실행 전에 `lsof -nP -iTCP:3000-3005 -sTCP:LISTEN`으로 확인하고, 다른 사람이 띄운 서버는 끄지 않는다.
- **한 페이지만 쓰는 slice는 `lint:fsd`가 실패한다.** steiger의 `insignificant-slice` 경고가 `--fail-on-warnings`로 오류가 된다. 한 페이지만 쓰는 코드는 그 페이지의 세그먼트(`_pages/<page>/{api,model,config,ui}`)에 두고, 두 번째 소비처가 생길 때 entities나 core로 옮긴다. 서버 상태 측정은 client `_pages/status`에 있다가 status 홈도 쓰게 되어 core `widgets/server-status`로 옮겼다.
- **새 `--text-*`·`--blur-*` 토큰은 core `shared/lib/cn.ts` 목록에도 넣는다.** tailwind-merge가 모르는 `text-<이름>`을 글자색으로 보고 다른 `text-*`와 병합할 때 지우고, 모르는 `backdrop-blur-<이름>`은 기본 블러 클래스와 겹쳐 남긴다. `cn.test.ts`가 `shared-styles.css`와 목록이 어긋나면 실패한다.
- **외부 주소로 가는 next.config rewrite는 proxy가 붙인 `Set-Cookie`를 버린다.** 그래서 client·admin의 `/backend`와 `/backend/*`는 `proxy.ts`가 직접 rewrite한다. matcher `/backend/:path*`가 끝 `/` 없는 `/backend`에도 맞으므로 proxy 판정에서 `/backend`를 빼면 쿠키가 붙은 요청이 next.config rewrite로 그대로 API 서버에 간다. 같은 이유로 모든 앱 `next.config.ts`에 `experimental.caseSensitiveRoutes: true`를 둔다. 기본값이면 rewrite는 대소문자를 구분하지 않고 matcher는 구분해서, `/BACKEND/*`가 proxy를 건너뛰고 쿠키와 함께 API 서버로 넘어간다(client·admin `e2e/backend-proxy.spec.ts`가 확인한다). 이 경로를 next.config rewrite로 되돌리면 갱신한 토큰이 브라우저에 저장되지 않는다.
- **같은 refresh token으로 동시에 갱신하면 인가 서버가 토큰을 지운다.** 재사용으로 판단하기 때문이다. 갱신은 반드시 core `oauth.ts`의 `refreshTokens`로 해서 한 번으로 합친다. 합치기는 서버 인스턴스 하나 안에서만 되므로 인스턴스가 여럿이면 드물게 다시 로그인하게 된다.
- **요청 때마다 외부를 호출하는 서버 컴포넌트는 `await connection()`이 필요하다.** 없으면 `next build`가 prerender하면서 빌드 중에 외부를 호출하고 그 결과를 굳힌다.
- **응답 속도를 재는 요청은 캐시하지 않는다.** `fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(...) })`로 보내고 fetch 앞뒤만 잰다. 캐시가 필요해지면 측정 함수 전체(값과 측정 시각)를 캐시한다.

## 의존성

- 버전은 범위 없이 정확히 고정하고, 공통 버전은 `pnpm-workspace.yaml`의 `catalog` 한 곳에서 바꾼다(package.json은 `catalog:`로 참조). `minimumReleaseAge` 기간이 지나지 않은 버전은 올리지 않는다.
- Dependabot(`.github/dependabot.yml`)이 매주 PR을 연다. 자동 병합은 없으니 CI 통과를 확인하고 병합한다. `typescript`·`@types/node`의 major는 PR을 열지 않는다. TypeScript는 typescript-eslint가 새 메이저를 지원한 뒤에, `@types/node`는 Node 메이저를 올릴 때 직접 올린다.
- 알려진 취약점은 Dependency Audit 워크플로(`audit.yml`)가 `pnpm audit --audit-level high`로 검사한다. PR·push와 함께 매일 09:00(KST) `develop`을 검사하고, 정기 실행이 실패하면 Discord로 알린다. 개발 도구도 CI와 개발자 PC에서 실행되므로 포함한다. 결과는 코드가 아니라 공개 권고 데이터에 따라 바뀌어서, 새 권고가 나오면 PR의 변경과 상관없이 이 검사만 실패하고 코드 검증(Lint, Test and Build)은 그대로 돈다. low·moderate는 막지 않고 Dependabot 알림으로 본다. Dependabot 보안 업데이트는 기본 브랜치(`main`)로 PR을 열어 `develop`과 엇갈리므로 켜지 않는다.
- 검사가 실패하면 고친 버전으로 올리는 PR을 따로 연다. 경우별 처리는 다음과 같다.
  - 고친 버전이 상위 패키지의 버전 범위 안에 있으면 `pnpm update -r --depth Infinity <패키지>`로 올린다.
  - 범위 밖(다음 메이저 등)에만 있으면 `pnpm-workspace.yaml`의 `overrides`로 고정하고, 상위 패키지가 그 버전을 허용하면 지운다.
  - 고친 버전이 없거나 `minimumReleaseAge`가 지나지 않았으면 `pnpm-workspace.yaml`의 `auditConfig.ignoreGhsas`에 권고 ID를 넣고, 주석에 이유와 지울 조건(예: "x.y.z가 2026-12-17에 7일을 넘기면 올리고 지운다")을 적는다. 조건이 되면 올리고 지운다.
- 사용자 요청 없이 새 라이브러리를 추가하지 않는다.
- Next.js API가 기억과 다르면 `node_modules/next/dist/docs/`의 번들 문서를 확인한다.

## 에이전트 작업 규칙

- 커밋, 푸시, PR 생성, 리뷰 답글은 사용자가 요청한 경우에만 한다. 기존 브랜치와 작업 트리의 변경을 보존한다.
- 기본 작업 브랜치는 `develop`이다. 새 작업은 `develop`에서 브랜치를 만들어 `develop`으로 PR을 올린다. PR 본문은 `.github/PULL_REQUEST_TEMPLATE.md`를 따른다.
- `.env.local`을 비롯한 환경·자격 증명 파일은 열거나 출력하지 않는다. 필요한 값은 `.env.example`과 `src/shared/config/env.ts`에서 확인한다.
- 이 파일은 Codex·Gemini CLI(`.gemini/settings.json`)·Hermes가 직접 읽고, Claude Code는 `CLAUDE.md`의 `@AGENTS.md`로 읽는다. 지침은 이 파일 하나에만 쓴다. 스킬은 하네스가 동기화하므로 여기서 고치지 않는다.
