import type { DocsNavItem } from '../model/docsNav';

// 이름과 구조는 Figma "05 · Prototype · Dark"의 문서 화면 목록을, 경로는 v1 문서를 따른다.
// 맨 위 묶음(OpenAPI·OAuth·이벤트)은 Figma에 자기 화면이 없어 v1 페이지를 '개요' 줄로 넣었다.
// 그 아래 묶음(HTTP·SDK·NEIS 데이터 등)은 Figma처럼 묶음 이름이 곧 그 페이지다(href).
// Figma에 없는 v1 페이지(권한 범위, OIDC 가이드, Client Credentials, OAuth Go SDK, 이벤트 Go SDK, 마이그레이션 등)도
// 이슈 범위(v1 문서를 모두 보이게)라 남겼고, 이름은 v1을 따랐다.
// '시작하기 > API 키 발급'과 '프로젝트' 묶음은 v1에 없고 Figma 화면(문서 / API 키 발급, 프로젝트 등록, AI 하네스)에만 있다.
// 경로는 Figma에 없어 v1 경로 모양(단수 영어 이름)에 맞춰 정했다.
export const DOCS_NAV: DocsNavItem[] = [
  {
    label: '시작하기',
    children: [
      { label: '개요', href: '/' },
      { label: 'API 키 발급', href: '/api-key' },
      { label: '변경 사항 및 마이그레이션', href: '/migration' },
    ],
  },
  {
    label: 'OpenAPI',
    children: [
      { label: '개요', href: '/api' },
      {
        label: 'HTTP',
        href: '/api/http',
        children: [
          { label: '학생 데이터', href: '/api/http/student' },
          { label: '동아리 데이터', href: '/api/http/club' },
          { label: '프로젝트 데이터', href: '/api/http/project' },
          {
            label: 'NEIS 데이터',
            href: '/api/http/neis',
            children: [
              { label: '급식', href: '/api/http/neis/meals' },
              { label: '학사일정', href: '/api/http/neis/schedules' },
              { label: '시간표', href: '/api/http/neis/timetables' },
            ],
          },
        ],
      },
      {
        label: 'SDK',
        href: '/api/sdk',
        children: [
          { label: 'Java / Kotlin', href: '/api/sdk/java' },
          { label: 'Python', href: '/api/sdk/python' },
          { label: 'JavaScript / TypeScript', href: '/api/sdk/javascript' },
          { label: '.NET', href: '/api/sdk/dotnet' },
          { label: 'Go', href: '/api/sdk/go' },
          { label: 'SDK 버저닝 컨벤션', href: '/api/sdk/versioning' },
        ],
      },
    ],
  },
  {
    label: 'OAuth',
    children: [
      { label: '개요', href: '/oauth' },
      { label: '권한 범위', href: '/oauth/scopes' },
      { label: 'OIDC 가이드', href: '/oauth/oidc' },
      { label: 'PKCE 가이드', href: '/oauth/pkce' },
      { label: '서드파티 권한 범위', href: '/oauth/thirdparty-scope' },
      { label: 'Design 가이드', href: '/oauth/design' },
      {
        label: 'HTTP',
        href: '/oauth/http',
        children: [
          { label: '인증 흐름 시작', href: '/oauth/http/authorize' },
          { label: '토큰 교환', href: '/oauth/http/token-exchange' },
          { label: '토큰 갱신', href: '/oauth/http/token-refresh' },
          { label: '토큰 폐기', href: '/oauth/http/token-revoke' },
          { label: 'Client Credentials', href: '/oauth/http/client-credentials' },
          { label: '사용자 데이터 조회', href: '/oauth/http/userinfo' },
        ],
      },
      {
        label: 'Examples',
        href: '/oauth/examples',
        children: [
          { label: 'React + Spring Boot (BFF)', href: '/oauth/examples/react-spring-boot' },
          { label: 'Next.js + Spring Boot', href: '/oauth/examples/nextjs-spring-boot' },
          {
            label: 'React + Spring Boot (Kotlin)',
            href: '/oauth/examples/react-spring-boot-kotlin',
          },
          { label: 'Vanilla JS + NestJS', href: '/oauth/examples/vanilla-nestjs' },
        ],
      },
      {
        label: 'SDK',
        href: '/oauth/sdk',
        children: [
          { label: 'React', href: '/oauth/sdk/react' },
          { label: 'Java / Kotlin', href: '/oauth/sdk/java' },
          { label: 'Go', href: '/oauth/sdk/go' },
          { label: 'SDK 버저닝 컨벤션', href: '/oauth/sdk/versioning' },
        ],
      },
    ],
  },
  {
    label: '이벤트',
    children: [
      { label: '개요', href: '/event' },
      {
        label: '이벤트 페이로드 명세',
        href: '/event/payloads',
        children: [
          { label: '학생', href: '/event/payloads/student' },
          { label: '동아리', href: '/event/payloads/club' },
          { label: '프로젝트', href: '/event/payloads/project' },
        ],
      },
      { label: '서명 검증 가이드', href: '/event/signature' },
      { label: 'Go SDK', href: '/event/sdk/go' },
    ],
  },
  {
    label: '프로젝트',
    children: [
      { label: '프로젝트 등록', href: '/project/register' },
      { label: 'AI 하네스', href: '/project/ai-harness' },
    ],
  },
];
