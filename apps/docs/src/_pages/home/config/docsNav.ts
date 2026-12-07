import type { DocsNavItem } from '../model/docsNav';

// 맨 위 묶음 이름과 순서는 Figma "Pane/문서 목록"(node 1101:113041)을, 그 아래 페이지와 경로는 v1 문서를 따른다.
// v1에서 자기 페이지와 하위 페이지를 함께 가진 항목(OpenAPI 등)은 묶음으로 바꾸고 그 페이지를 '개요'로 넣었다.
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
        children: [
          { label: '개요', href: '/api/http' },
          { label: '학생 데이터 OpenAPI', href: '/api/http/student' },
          { label: '동아리 데이터 OpenAPI', href: '/api/http/club' },
          { label: '프로젝트 데이터 OpenAPI', href: '/api/http/project' },
          {
            label: 'NEIS 데이터 OpenAPI',
            children: [
              { label: '개요', href: '/api/http/neis' },
              { label: '급식 데이터 API', href: '/api/http/neis/meals' },
              { label: '학사일정 데이터 API', href: '/api/http/neis/schedules' },
              { label: '시간표 데이터 API', href: '/api/http/neis/timetables' },
            ],
          },
        ],
      },
      {
        label: 'SDK',
        children: [
          { label: '개요', href: '/api/sdk' },
          { label: 'Java / Kotlin SDK', href: '/api/sdk/java' },
          { label: 'Python SDK', href: '/api/sdk/python' },
          { label: 'JavaScript / TypeScript SDK', href: '/api/sdk/javascript' },
          { label: '.NET SDK', href: '/api/sdk/dotnet' },
          { label: 'Go SDK', href: '/api/sdk/go' },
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
        children: [
          { label: '개요', href: '/oauth/http' },
          { label: '인증 흐름 시작', href: '/oauth/http/authorize' },
          { label: '토큰 교환', href: '/oauth/http/token-exchange' },
          { label: '토큰 갱신', href: '/oauth/http/token-refresh' },
          { label: 'Client Credentials', href: '/oauth/http/client-credentials' },
          { label: '사용자 데이터 조회', href: '/oauth/http/userinfo' },
        ],
      },
      {
        label: 'Examples',
        children: [
          { label: '개요', href: '/oauth/examples' },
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
        children: [
          { label: '개요', href: '/oauth/sdk' },
          { label: 'React', href: '/oauth/sdk/react' },
          { label: 'Java / Kotlin SDK', href: '/oauth/sdk/java' },
          { label: 'Go SDK', href: '/oauth/sdk/go' },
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
        children: [
          { label: '개요', href: '/event/payloads' },
          { label: 'student.updated', href: '/event/payloads/student' },
          { label: 'club.updated', href: '/event/payloads/club' },
          { label: 'project.updated', href: '/event/payloads/project' },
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
