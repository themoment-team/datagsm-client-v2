import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpAuthorizePage } from './OauthHttpAuthorizePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http/authorize' }));

it('인증 흐름 시작 제목과 본문, OAuth > HTTP 아래 이동 경로를 그린다', () => {
  render(<OauthHttpAuthorizePage />);

  expect(screen.getByRole('heading', { level: 1, name: '인증 흐름 시작' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'HTTP', '인증 흐름 시작']);
});

it('예시 칸에 요청과 응답 코드 블록을 차례로 그린다', () => {
  render(<OauthHttpAuthorizePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  const titles = [
    '요청 URL',
    'URL 만들기 · JavaScript',
    'URL 만들기 · 서드파티 권한 범위 (JavaScript)',
    '콜백 주소',
    '콜백 처리 · JavaScript',
  ];
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  const codeOf = (index: number) => blocks[index]?.querySelector('code')?.textContent;
  expect(codeOf(0)).toContain('GET https://oauth.authorization.datagsm.kr/v1/oauth/authorize');
  expect(codeOf(2)).toContain("scope: '7a1e5c3b-2f4d-4c1a-9b8e-3d5f6a7b8c9d:meal-alert',");
  // 콜백 처리 예제가 state와 code_verifier를 확인하므로 서드파티 예제도 함께 보낸다.
  expect(codeOf(2)).toContain('  state,');
  expect(codeOf(2)).toContain('  code_challenge: codeChallenge,');
  expect(codeOf(2)).toContain("  code_challenge_method: 'S256',");
});
