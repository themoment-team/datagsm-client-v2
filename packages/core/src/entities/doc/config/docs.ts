// .mdx 모듈 타입(@types/mdx)을 불러온다. 이 파일을 컴파일하는 앱 tsconfig에 types를 따로 적지 않아도 되게 여기서 연다.
/// <reference types="mdx" />

import type { DocEntry } from '../model/doc';

// 문서 경로(문서 앱 주소)마다 화면 제목과 본문(MDX)을 둔다. 문서 앱 화면과 관련 문서 칸이 함께 쓴다.
// 본문은 열 때 불러온다(import()). 관련 문서 칸이 있는 앱이 문서 50여 개를 한 번에 받지 않게 하려는 것이다.
// 제목은 문서 목록(DOCS_NAV)의 이름과 다를 수 있다(여러 '개요').
export const DOCS = {
  '/': { title: '개요', load: () => import('../ui/content/HomeContent.mdx') },
  '/api': { title: 'OpenAPI', load: () => import('../ui/content/ApiOverviewContent.mdx') },
  '/api-key': { title: 'API 키 발급', load: () => import('../ui/content/ApiKeyContent.mdx') },
  '/api/http': { title: 'HTTP API 개요', load: () => import('../ui/content/ApiHttpContent.mdx') },
  '/api/http/club': {
    title: '동아리 데이터 OpenAPI',
    load: () => import('../ui/content/ApiHttpClubContent.mdx'),
  },
  '/api/http/neis': {
    title: 'NEIS 데이터 OpenAPI',
    load: () => import('../ui/content/ApiHttpNeisContent.mdx'),
  },
  '/api/http/neis/meals': {
    title: '급식 데이터 API',
    load: () => import('../ui/content/ApiHttpNeisMealsContent.mdx'),
  },
  '/api/http/neis/schedules': {
    title: '학사일정 데이터 API',
    load: () => import('../ui/content/ApiHttpNeisSchedulesContent.mdx'),
  },
  '/api/http/neis/timetables': {
    title: '시간표 데이터 API',
    load: () => import('../ui/content/ApiHttpNeisTimetablesContent.mdx'),
  },
  '/api/http/project': {
    title: '프로젝트 데이터 OpenAPI',
    load: () => import('../ui/content/ApiHttpProjectContent.mdx'),
  },
  '/api/http/student': {
    title: '학생 데이터 OpenAPI',
    load: () => import('../ui/content/ApiHttpStudentContent.mdx'),
  },
  '/api/sdk': { title: 'OpenAPI SDK', load: () => import('../ui/content/ApiSdkContent.mdx') },
  '/api/sdk/dotnet': {
    title: '.NET SDK',
    load: () => import('../ui/content/ApiSdkDotnetContent.mdx'),
  },
  '/api/sdk/go': { title: 'Go SDK', load: () => import('../ui/content/ApiSdkGoContent.mdx') },
  '/api/sdk/java': {
    title: 'Java / Kotlin SDK',
    load: () => import('../ui/content/ApiSdkJavaContent.mdx'),
  },
  '/api/sdk/javascript': {
    title: 'JavaScript / TypeScript SDK',
    load: () => import('../ui/content/ApiSdkJavascriptContent.mdx'),
  },
  '/api/sdk/python': {
    title: 'Python SDK',
    load: () => import('../ui/content/ApiSdkPythonContent.mdx'),
  },
  '/api/sdk/versioning': {
    title: 'SDK 버저닝 컨벤션',
    load: () => import('../ui/content/ApiSdkVersioningContent.mdx'),
  },
  '/event': { title: '이벤트 개요', load: () => import('../ui/content/EventOverviewContent.mdx') },
  '/event/payloads': {
    title: '이벤트 페이로드 명세',
    load: () => import('../ui/content/EventPayloadsContent.mdx'),
  },
  '/event/payloads/club': {
    title: '동아리 이벤트 페이로드',
    load: () => import('../ui/content/EventPayloadsClubContent.mdx'),
  },
  '/event/payloads/project': {
    title: '프로젝트 이벤트 페이로드',
    load: () => import('../ui/content/EventPayloadsProjectContent.mdx'),
  },
  '/event/payloads/student': {
    title: '학생 이벤트 페이로드',
    load: () => import('../ui/content/EventPayloadsStudentContent.mdx'),
  },
  '/event/sdk/go': {
    title: '이벤트 Go SDK',
    load: () => import('../ui/content/EventSdkGoContent.mdx'),
  },
  '/event/signature': {
    title: '서명 검증 가이드',
    load: () => import('../ui/content/EventSignatureContent.mdx'),
  },
  '/migration': {
    title: '변경 사항 및 마이그레이션',
    load: () => import('../ui/content/MigrationContent.mdx'),
  },
  '/oauth': { title: 'OAuth', load: () => import('../ui/content/OauthOverviewContent.mdx') },
  '/oauth/design': {
    title: '로그인 버튼 디자인 가이드',
    load: () => import('../ui/content/OauthDesignContent.mdx'),
  },
  '/oauth/examples': {
    title: 'OAuth 구현 예제',
    load: () => import('../ui/content/OauthExamplesContent.mdx'),
  },
  '/oauth/examples/nextjs-spring-boot': {
    title: 'Next.js + Spring Boot',
    load: () => import('../ui/content/OauthExamplesNextjsSpringBootContent.mdx'),
  },
  '/oauth/examples/react-spring-boot': {
    title: 'React + Spring Boot (BFF)',
    load: () => import('../ui/content/OauthExamplesReactSpringBootContent.mdx'),
  },
  '/oauth/examples/react-spring-boot-kotlin': {
    title: 'React + Spring Boot (Kotlin)',
    load: () => import('../ui/content/OauthExamplesReactSpringBootKotlinContent.mdx'),
  },
  '/oauth/examples/vanilla-nestjs': {
    title: 'Vanilla JS + NestJS',
    load: () => import('../ui/content/OauthExamplesVanillaNestjsContent.mdx'),
  },
  '/oauth/http': {
    title: 'OAuth HTTP API',
    load: () => import('../ui/content/OauthHttpContent.mdx'),
  },
  '/oauth/http/authorize': {
    title: '인증 흐름 시작',
    load: () => import('../ui/content/OauthHttpAuthorizeContent.mdx'),
  },
  '/oauth/http/client-credentials': {
    title: 'Client Credentials',
    load: () => import('../ui/content/OauthHttpClientCredentialsContent.mdx'),
  },
  '/oauth/http/token-exchange': {
    title: '토큰 교환',
    load: () => import('../ui/content/OauthHttpTokenExchangeContent.mdx'),
  },
  '/oauth/http/token-refresh': {
    title: '토큰 갱신',
    load: () => import('../ui/content/OauthHttpTokenRefreshContent.mdx'),
  },
  '/oauth/http/token-revoke': {
    title: '토큰 폐기',
    load: () => import('../ui/content/OauthHttpTokenRevokeContent.mdx'),
  },
  '/oauth/http/userinfo': {
    title: '사용자 데이터 조회',
    load: () => import('../ui/content/OauthHttpUserinfoContent.mdx'),
  },
  '/oauth/oidc': { title: 'OIDC 가이드', load: () => import('../ui/content/OauthOidcContent.mdx') },
  '/oauth/pkce': { title: 'PKCE 가이드', load: () => import('../ui/content/OauthPkceContent.mdx') },
  '/oauth/scopes': {
    title: '권한 범위',
    load: () => import('../ui/content/OauthScopesContent.mdx'),
  },
  '/oauth/sdk': { title: 'OAuth SDK', load: () => import('../ui/content/OauthSdkContent.mdx') },
  '/oauth/sdk/go': {
    title: 'OAuth Go SDK',
    load: () => import('../ui/content/OauthSdkGoContent.mdx'),
  },
  '/oauth/sdk/java': {
    title: 'OAuth Java / Kotlin SDK',
    load: () => import('../ui/content/OauthSdkJavaContent.mdx'),
  },
  '/oauth/sdk/react': {
    title: 'OAuth React SDK',
    load: () => import('../ui/content/OauthSdkReactContent.mdx'),
  },
  '/oauth/sdk/versioning': {
    title: 'OAuth SDK 버저닝 컨벤션',
    load: () => import('../ui/content/OauthSdkVersioningContent.mdx'),
  },
  '/oauth/thirdparty-scope': {
    title: '서드파티 권한 범위',
    load: () => import('../ui/content/OauthThirdpartyScopeContent.mdx'),
  },
  '/project/ai-harness': {
    title: 'AI 하네스',
    load: () => import('../ui/content/ProjectAiHarnessContent.mdx'),
  },
  '/project/register': {
    title: '프로젝트 등록',
    load: () => import('../ui/content/ProjectRegisterContent.mdx'),
  },
} as const satisfies Record<string, DocEntry>;

// 문서 앱에 있는 문서 경로다. 관련 문서 칸에 띄울 문서를 고를 때 쓴다.
export type DocPath = keyof typeof DOCS;
