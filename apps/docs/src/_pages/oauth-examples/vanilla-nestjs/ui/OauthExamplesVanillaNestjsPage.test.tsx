import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthExamplesVanillaNestjsPage } from './OauthExamplesVanillaNestjsPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/examples/vanilla-nestjs' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthExamplesVanillaNestjsContent.mdx', () => ({ default: () => <p>본문</p> }));

it('Vanilla JS + NestJS 제목과 본문, Examples 아래 이동 경로를 그린다', () => {
  render(<OauthExamplesVanillaNestjsPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: 'Vanilla JS + NestJS' }),
  ).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'Examples', 'Vanilla JS + NestJS']);
});

it('예시 칸에 프론트엔드와 NestJS 파일을 파일 이름 제목으로 차례로 그린다', () => {
  render(<OauthExamplesVanillaNestjsPage />);

  const titles = [
    'index.html',
    'callback.html',
    'dashboard.html',
    'auth.js',
    'callback.js',
    'dashboard.js',
    'auth/auth.controller.ts',
    'auth/auth.service.ts',
    'auth/dto/callback.dto.ts',
    'auth/dto/user-info.dto.ts',
    'auth/guards/session.guard.ts',
    'user/user.service.ts',
    'user/user.entity.ts',
    'app.module.ts',
    'auth/auth.module.ts',
    'user/user.module.ts',
    'main.ts',
    'main.ts (Redis 세션 저장소)',
    '.env',
    'package.json',
  ];
  const blocks = within(screen.getByRole('region', { name: '예시' })).getAllByRole('figure');
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  // 사용자 데이터는 innerHTML이 아니라 textContent로 넣고, 로그인 때 세션 ID를 새로 발급한다.
  const dashboard = blocks[5]?.querySelector('code')?.textContent;
  expect(dashboard).toContain('name.textContent = user.name');
  expect(dashboard).not.toContain('innerHTML =');
  expect(blocks[6]?.querySelector('code')?.textContent).toContain('req.session.regenerate');
});
