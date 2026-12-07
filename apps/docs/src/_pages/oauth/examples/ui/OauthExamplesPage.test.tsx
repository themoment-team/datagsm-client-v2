import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthExamplesPage } from './OauthExamplesPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/examples' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthExamplesContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OAuth 구현 예제 제목과 본문, OAuth 아래 이동 경로를 그린다', () => {
  render(<OauthExamplesPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth 구현 예제' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'Examples']);
});

it('예제 보기 칸에 Figma 순서대로 예제 문서 링크를 그린다', () => {
  render(<OauthExamplesPage />);

  const aside = screen.getByRole('region', { name: '예제 보기' });
  expect(
    within(aside)
      .getAllByRole('link')
      .map((link) => [link.textContent, link.getAttribute('href')]),
  ).toEqual([
    ['React + Spring Boot (BFF)', '/oauth/examples/react-spring-boot'],
    ['Next.js + Spring Boot', '/oauth/examples/nextjs-spring-boot'],
    ['React + Spring Boot (Kotlin)', '/oauth/examples/react-spring-boot-kotlin'],
    ['Vanilla JS + NestJS', '/oauth/examples/vanilla-nestjs'],
  ]);
});
