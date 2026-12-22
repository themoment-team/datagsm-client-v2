import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthHttpPage } from './OauthHttpPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/http' }));

it('OAuth HTTP API 제목과 본문을 그린다', () => {
  render(<OauthHttpPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth HTTP API' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
});

it('예시 칸에 인가 URL, 토큰 교환, 토큰 응답, 사용자 데이터 조회, 오류 응답 코드 블록을 차례로 그린다', () => {
  render(<OauthHttpPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  const titles = [
    '인가 URL',
    '토큰 교환',
    '토큰 교환 · Basic 인증 (-u)',
    '토큰 응답 · 200',
    '사용자 데이터 조회 · cURL',
    '토큰 오류 응답 · 400',
    '사용자 데이터 조회 오류 · 401',
  ];
  expect(blocks).toHaveLength(titles.length);
  titles.forEach((title, index) => expect(blocks[index]).toHaveAccessibleName(title));

  const codeOf = (index: number) => blocks[index]?.querySelector('code')?.textContent;
  expect(codeOf(0)).toContain('GET https://oauth.authorization.datagsm.kr/v1/oauth/authorize');
  expect(codeOf(1)).toContain('"grant_type": "authorization_code"');
  expect(codeOf(2)).toContain('-u "your-client-id:your-client-secret"');
  expect(codeOf(3)).toContain('"expires_in": 3600');
  // /userinfo는 인가 서버가 아니라 사용자 정보 서버에 있다.
  expect(codeOf(4)).toContain('https://oauth.resource.datagsm.kr/userinfo');
  // 토큰 발급 오류는 OAuth 표준 형식, /userinfo 인증 실패는 공통 응답 형식이다.
  expect(codeOf(5)).toContain('"error": "invalid_request"');
  expect(codeOf(5)).toContain('"error_description": "code 파라미터가 필요합니다."');
  expect(codeOf(6)).toContain('"status": "401 UNAUTHORIZED"');
  expect(codeOf(6)).toContain('"message": "만료된 토큰입니다."');
});
