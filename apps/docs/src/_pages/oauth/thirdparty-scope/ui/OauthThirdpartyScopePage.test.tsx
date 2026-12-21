import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthThirdpartyScopePage } from './OauthThirdpartyScopePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/thirdparty-scope' }));

it('서드파티 권한 범위 제목과 본문, OAuth 아래 이동 경로를 그린다', () => {
  render(<OauthThirdpartyScopePage />);

  expect(screen.getByRole('heading', { level: 1, name: '서드파티 권한 범위' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', '서드파티 권한 범위']);
});

it('예시 칸에 인가 요청과 JWT 헤더·페이로드, 언어별 검증 코드 블록을 차례로 그린다', () => {
  render(<OauthThirdpartyScopePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(11);
  expect(blocks[0]).toHaveAccessibleName('인가 요청 · 권한 범위 여러 개');
  expect(blocks[1]).toHaveAccessibleName('인가 요청 · JavaScript');
  expect(blocks[2]).toHaveAccessibleName('인가 요청 · Python');
  expect(blocks[3]).toHaveAccessibleName('인가 요청 · Java');
  expect(blocks[4]).toHaveAccessibleName('인가 요청 · Kotlin');
  expect(blocks[5]).toHaveAccessibleName('JWT 헤더');
  expect(blocks[6]).toHaveAccessibleName('Access Token 페이로드');
  expect(blocks[7]).toHaveAccessibleName('JavaScript · 서명과 권한 범위 확인');
  expect(blocks[8]).toHaveAccessibleName('Python · 서명과 권한 범위 확인');
  expect(blocks[9]).toHaveAccessibleName('Java · 서명과 권한 범위 확인');
  expect(blocks[10]).toHaveAccessibleName('Kotlin · 서명과 권한 범위 확인');

  const codeOf = (index: number) => blocks[index]?.querySelector('code')?.textContent;
  expect(codeOf(0)).toContain(
    '&scope=datagsm:account_read 7a1e5c3b-2f4d-4c1a-9b8e-3d5f6a7b8c9d:meal-alert',
  );
  // v1 MDX의 이스케이프 문자(\\)를 걷어 내 실제로 동작하는 템플릿 식으로 옮겼다.
  expect(codeOf(1)).toContain('/v1/oauth/authorize?${params}');
  expect(codeOf(4)).toContain('"?client_id=$clientId" +');
  expect(codeOf(5)).toContain('"alg": "RS256"');
  expect(codeOf(6)).toContain('"scopes": [');
  expect(codeOf(8)).toContain("jwt.decode(access_token, public_key, algorithms=['RS256'])");
  expect(codeOf(9)).toContain('new URL("https://oauth.authorization.datagsm.kr/v1/oauth/jwks")');
  expect(codeOf(10)).toContain('JWT.require(algorithm).build().verify(accessToken)');
});
