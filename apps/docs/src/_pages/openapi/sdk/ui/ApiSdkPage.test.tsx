import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ApiSdkPage } from './ApiSdkPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/api/sdk' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ApiSdkContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OpenAPI SDK 제목과 본문, OpenAPI 아래 이동 경로를 그린다', () => {
  render(<ApiSdkPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OpenAPI SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OpenAPI', 'SDK']);
});

it('관련 문서 칸에 Figma 순서대로 언어별 SDK와 버저닝 컨벤션 문서 링크를 그린다', () => {
  render(<ApiSdkPage />);

  const aside = screen.getByRole('region', { name: '관련 문서' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['Java / Kotlin SDK', '/api/sdk/java'],
    ['Python SDK', '/api/sdk/python'],
    ['JavaScript / TypeScript SDK', '/api/sdk/javascript'],
    ['.NET SDK', '/api/sdk/dotnet'],
    ['Go SDK', '/api/sdk/go'],
    ['SDK 버저닝 컨벤션', '/api/sdk/versioning'],
  ]);
});
