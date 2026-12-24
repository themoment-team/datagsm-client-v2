import type { DocPath } from '@datagsm/core/entities/doc';

// 문서마다 검색 결과에 보일 설명(<meta name="description">)이다. 문서 첫 문단을 한두 문장으로 줄였다.
// 문서 목록(DOCS)에 문서를 더하면 타입 오류가 나므로 여기에도 더한다.
// 문서 앱에서만 쓰므로 core DOCS가 아니라 여기에 둔다. 관련 문서 칸(client)은 설명을 쓰지 않는다.
export const DOCS_DESCRIPTIONS: Record<DocPath, string> = {
  '/': '광주소프트웨어마이스터고등학교의 학생·동아리·프로젝트·NEIS 데이터를 OpenAPI로 제공하고 재학생 로그인(OAuth)을 지원하는 DataGSM의 소개와 빠른 시작입니다.',
  '/api':
    '학생, 동아리, 프로젝트, NEIS 데이터를 조회하고 바꾸는 DataGSM OpenAPI의 데이터 범위, 기본 URL, 인증, 권한 범위, 요청량 제한을 안내합니다.',
  '/api-key':
    'DataGSM OpenAPI를 쓰는 데 필요한 API 키를 발급하는 방법과 권한 범위, 유효기간과 갱신, 관리 권장 사항을 안내합니다.',
  '/api/http':
    'DataGSM HTTP OpenAPI의 기본 URL, 인증 방식, 사용 가능한 엔드포인트, Rate Limiting과 캐싱 전략을 정리한 개요입니다.',
  '/api/http/club':
    '재학생이 속한 동아리 데이터를 HTTP로 조회하는 방법과 요청 파라미터, 응답 필드, 동아리 생성·수정·삭제 API를 설명합니다.',
  '/api/http/neis':
    '나이스(NEIS)의 급식, 학사일정, 시간표 데이터를 HTTP로 조회하는 API의 인증, 권한 범위, 공통 오류, 날짜 파라미터 규칙을 설명합니다.',
  '/api/http/neis/meals':
    '학교 급식 메뉴와 알레르기 정보, 영양 정보를 조회하는 급식 데이터 API의 요청 파라미터와 응답 필드를 설명합니다.',
  '/api/http/neis/schedules':
    '학교 학사일정과 행사 데이터를 조회하는 학사일정 데이터 API의 요청 파라미터, 날짜 규칙과 정렬, 응답 필드를 설명합니다.',
  '/api/http/neis/timetables':
    '학년·반별 교시와 과목 시간표를 조회하는 시간표 데이터 API의 요청 파라미터, 파라미터 규칙, 응답 필드를 설명합니다.',
  '/api/http/project':
    '동아리 프로젝트 데이터를 HTTP로 조회하는 방법과 프로젝트 생성·수정·삭제·종료·재개 API, 응답 필드, 카테고리를 설명합니다.',
  '/api/http/student':
    '학생 데이터를 HTTP로 조회하는 방법과 졸업생·자퇴생 조회, 응답 필드, 학생 생성·수정 API를 설명합니다.',
  '/api/sdk':
    'Java / Kotlin, Python, JavaScript / TypeScript 공식 SDK와 Go 파트너 SDK, .NET 비공식 패키지로 DataGSM OpenAPI를 쓰는 방법을 비교합니다.',
  '/api/sdk/dotnet':
    '.NET에서 타입 있는 비동기 클라이언트로 DataGSM OpenAPI의 학생, 동아리, 프로젝트, NEIS 데이터를 조회하는 비공식 SDK 사용법입니다.',
  '/api/sdk/go':
    'Go에서 DataGSM OpenAPI의 조회·쓰기 기능을 쓰는 파트너 SDK의 설치, 클라이언트 설정, API 레퍼런스, 오류 처리를 안내합니다.',
  '/api/sdk/java':
    'Java와 Kotlin에서 DataGSM OpenAPI를 쓰는 공식 SDK의 설치, 클라이언트 생성, API 레퍼런스, 예외 처리를 안내합니다.',
  '/api/sdk/javascript':
    'Node.js와 브라우저에서 DataGSM OpenAPI를 쓰는 TypeScript 공식 SDK의 설치, 클라이언트 생성, API 레퍼런스, 예외 처리를 안내합니다.',
  '/api/sdk/python':
    'Python에서 DataGSM OpenAPI를 쓰는 공식 SDK의 설치, 클라이언트 생성, API 레퍼런스, 예외 처리를 안내합니다.',
  '/api/sdk/versioning':
    'DataGSM OpenAPI SDK가 쓰는 X.Y.Z 버전 형식에서 Major, Minor, Patch가 각각 어떤 변경과 하위 호환성을 뜻하는지 설명합니다.',
  '/event':
    '학생, 동아리, 프로젝트 데이터가 바뀌면 등록한 수신 URL로 HTTP POST를 보내는 DataGSM 이벤트의 동작 방식과 등록 방법을 안내합니다.',
  '/event/payloads':
    'DataGSM 이벤트 페이로드의 공통 봉투 구조와 EventType, 생성·수정·삭제 판별 방법, 받을 때 유의사항을 정리합니다.',
  '/event/payloads/club':
    '동아리가 생성·수정·삭제될 때 오는 club.updated 이벤트의 object 필드, enum 값, 보내는 때를 설명합니다.',
  '/event/payloads/project':
    '프로젝트가 생성·수정·삭제·종료·재개될 때 오는 project.updated 이벤트의 object 필드, enum 값, 보내는 때를 설명합니다.',
  '/event/payloads/student':
    '학생이 생성되거나 정보가 바뀔 때 오는 student.updated 이벤트의 object 필드, enum 값, 보내는 때를 설명합니다.',
  '/event/sdk/go':
    'Go 파트너 SDK로 DataGSM 이벤트 구독을 등록하고 HTTP로 받아 변경 데이터를 읽고 중복 수신과 오류를 처리하는 방법을 안내합니다.',
  '/event/signature':
    'DataGSM 이벤트 요청의 HMAC-SHA256 서명을 검증하는 절차와 서명 계산 방식, 상수 시간 비교, 재전송 공격 방지 방법을 안내합니다.',
  '/migration':
    'DataGSM 서버와 SDK 명세 변경으로 계속 동작하는 항목과 대응이 필요한 항목, SDK 변경 사항을 정리한 마이그레이션 안내입니다.',
  '/oauth':
    'OAuth 2.0 Authorization Code 흐름과 OpenID Connect를 지원하는 DataGSM OAuth의 기본 개념, 권한 범위, 인증 흐름, 보안 가이드라인을 안내합니다.',
  '/oauth/design':
    'DataGSM 로그인 버튼의 로고, 버튼 종류, Hover 상태, 레이아웃, 배경별 색을 정한 디자인 가이드입니다.',
  '/oauth/examples':
    'React, Next.js, Spring Boot, NestJS 등으로 만든 DataGSM OAuth 구현 예제를 시나리오별로 고르는 방법과 공통 개념을 안내합니다.',
  '/oauth/examples/nextjs-spring-boot':
    'Next.js가 PKCE로 인가 코드를 받고 Spring Boot가 토큰 교환과 자체 JWT 발급을 맡는 DataGSM OAuth 구현 예제입니다.',
  '/oauth/examples/react-spring-boot':
    'Spring Boot 서버(BFF)가 PKCE로 OAuth 흐름 전체를 맡고 토큰을 HttpOnly 쿠키에 담는 React + Spring Boot 구현 예제입니다.',
  '/oauth/examples/react-spring-boot-kotlin':
    'React는 인가 요청과 콜백만 하고 Spring Boot(Kotlin)가 client_secret으로 토큰을 교환해 자체 JWT를 발급하는 구현 예제입니다.',
  '/oauth/examples/vanilla-nestjs':
    '프레임워크 없는 JavaScript와 NestJS로 토큰을 교환하고 서버 세션을 만드는 DataGSM OAuth 구현 예제입니다.',
  '/oauth/http':
    'SDK 없이 HTTP 요청으로 DataGSM OAuth 인증 흐름을 구현할 때 쓰는 모든 엔드포인트와 토큰 응답, 클라이언트 인증 방식을 정리합니다.',
  '/oauth/http/authorize':
    'DataGSM OAuth 인증 흐름을 시작하는 인가 엔드포인트의 요청 파라미터, 권한 범위 정하기, 응답, 동의 거부와 오류 처리를 설명합니다.',
  '/oauth/http/client-credentials':
    '사용자 없이 클라이언트 자격으로 Access Token을 받는 Client Credentials 요청의 파라미터, 응답, 클레임, 보안 주의 사항을 설명합니다.',
  '/oauth/http/token-exchange':
    'Authorization Code를 Access Token과 Refresh Token으로 바꾸는 토큰 교환 요청의 파라미터, 응답, 오류, 보안 주의 사항을 설명합니다.',
  '/oauth/http/token-refresh':
    'Refresh Token으로 새 Access Token을 받는 토큰 갱신 요청의 파라미터, 응답, 토큰 회전, 오류를 설명합니다.',
  '/oauth/http/token-revoke':
    '로그아웃할 때 로그인 하나의 Refresh Token을 인가 서버에서 폐기하는 토큰 폐기 요청의 파라미터, 응답, 폐기 범위, 오류를 설명합니다.',
  '/oauth/http/userinfo':
    'Access Token으로 로그인한 사용자의 계정·학생·선생님·동아리·프로젝트 데이터를 조회하는 /userinfo의 권한 범위와 응답 필드를 설명합니다.',
  '/oauth/oidc':
    'DataGSM OAuth의 OpenID Connect 지원, Discovery 문서, id_token 발급과 클레임, nonce, 검증 방법을 안내합니다.',
  '/oauth/pkce':
    'client_secret 대신 일회성 검증자로 인가 코드 흐름을 보호하는 PKCE(RFC 7636)의 흐름과 code_verifier·code_challenge 만드는 방법을 안내합니다.',
  '/oauth/scopes':
    'DataGSM OAuth Access Token으로 읽을 수 있는 데이터를 정하는 권한 범위 목록과 범위별 /userinfo 응답, scope 결정 규칙을 설명합니다.',
  '/oauth/sdk':
    'React, Java / Kotlin 공식 SDK와 Go 파트너 SDK로 DataGSM OAuth 로그인을 붙이는 방법과 기능별 지원, 직접 구현과의 차이를 비교합니다.',
  '/oauth/sdk/go':
    'Go 파트너 SDK의 oauth 패키지로 PKCE, 인증 코드 교환, 토큰 갱신, Client Credentials, UserInfo, OIDC 토큰 검증을 쓰는 방법을 안내합니다.',
  '/oauth/sdk/java':
    'Java와 Kotlin 앱에서 DataGSM OAuth 로그인 URL 생성, 토큰 교환과 갱신, OpenID Connect, 사용자 데이터 조회를 하는 공식 SDK 사용법입니다.',
  '/oauth/sdk/react':
    'React 앱에서 PKCE가 기본 적용된 DataGSM OAuth 로그인을 붙이는 공식 SDK의 OAuthProvider 설정, 로그인 버튼, 동작 흐름을 안내합니다.',
  '/oauth/sdk/versioning':
    'DataGSM OAuth SDK가 쓰는 X.Y.Z 버전 형식에서 Major, Minor, Patch가 각각 어떤 변경과 하위 호환 여부를 뜻하는지 설명합니다.',
  '/oauth/thirdparty-scope':
    '서드파티 애플리케이션이 자기만의 OAuth 권한 범위를 정의하고 등록해 인증 요청과 Access Token에서 쓰는 방법을 안내합니다.',
  '/project/ai-harness':
    '승인된 프로젝트의 GitHub 저장소에 Claude·Codex·Gemini 설정(스킬, 에이전트, 훅)을 PR로 나눠 주는 AI 하네스의 설치와 동기화 방법을 안내합니다.',
  '/project/register':
    'DataGSM에 프로젝트를 신청하고 승인받는 과정과 입력 항목, 아이콘, 수정과 삭제 방법을 안내합니다.',
};
