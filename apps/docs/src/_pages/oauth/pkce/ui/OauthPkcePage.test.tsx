import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthPkcePage } from './OauthPkcePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/pkce' }));

it('PKCE 가이드 제목과 본문을 그린다', () => {
  render(<OauthPkcePage />);

  expect(screen.getByRole('heading', { level: 1, name: 'PKCE 가이드' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 HTTP 예시 다음으로 v1에서 옮긴 코드 블록을 차례로 그린다', () => {
  render(<OauthPkcePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  const titles = [
    '인가 요청',
    '토큰 교환',
    'code_verifier·code_challenge 만들기 · TypeScript',
    '인가 시작과 콜백 · TypeScript',
    '토큰 교환 · Node.js',
    'app/api/auth/login/route.ts · Next.js',
    'app/api/auth/callback/route.ts · Next.js',
    'iOS · Swift',
    'Android · Kotlin',
    '디버깅 · verifySHA256',
  ];
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  const codeOf = (index: number) => blocks[index]?.querySelector('code')?.textContent;
  expect(blocks[0]?.querySelector('code')).toHaveTextContent(
    'GET /v1/oauth/authorize?client_id=your-client-id',
  );
  expect(codeOf(1)).toContain('"client_id": "your-client-id"');
  expect(codeOf(1)).toContain('"code_verifier": "<보관한 code_verifier>"');
  expect(codeOf(2)).toContain('function generateCodeVerifier(): string {');
  expect(codeOf(3)).toContain("sessionStorage.removeItem('oauth_code_verifier');");
  expect(codeOf(4)).toContain('code_verifier: codeVerifier,');
  expect(codeOf(6)).toContain("cookieStore.delete('oauth_code_verifier');");
  expect(codeOf(7)).toContain('SHA256.hash(data: data)');
  expect(codeOf(8)).toContain('Base64.getUrlEncoder()');
  expect(codeOf(9)).toContain('async function verifySHA256(verifier, expectedChallenge) {');
});
