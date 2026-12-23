import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiSdkJavaPage } from './ApiSdkJavaPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/sdk/java' }));

it('Java / Kotlin SDK 제목과 본문, OpenAPI > SDK 아래 이동 경로를 그린다', () => {
  render(<ApiSdkJavaPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'Java / Kotlin SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'SDK', 'Java / Kotlin']);
});

it('예시 칸에 설치부터 오류 처리까지 코드 블록을 차례로 그린다', () => {
  render(<ApiSdkJavaPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(
    blocks.map(
      (block) => document.getElementById(block.getAttribute('aria-labelledby') ?? '')?.textContent,
    ),
  ).toEqual([
    'Gradle (Kotlin DSL)',
    'Gradle (Groovy)',
    'Maven',
    '환경 변수 · bash / PowerShell',
    '클라이언트 생성 · Java',
    '클라이언트 생성 · Kotlin',
    '학생 조회 · Java',
    '학생 조회 · Kotlin',
    '재학 상태 필터 · Java',
    '동아리·프로젝트 조회 · Java',
    'NEIS 조회 · Java',
    '쓰기 API · Java',
    '예외 처리 · Java',
    'Spring Boot 설정 · Java',
    'application.yml',
    'Spring Boot 서비스 · Java',
    'Spring Boot 설정·서비스 · Kotlin',
  ]);
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'io.github.themoment-team:datagsm-openapi-sdk-java:3.0.1',
  );
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('$env:DATAGSM_API_KEY');
  expect(blocks[8]?.querySelector('code')?.textContent).toContain(
    'EnrollmentFilter.detailed().includeWithdrawn(true)',
  );
  expect(blocks[16]?.querySelector('code')?.textContent).toContain(
    '@ConfigurationProperties(prefix = "datagsm.api")',
  );
});
