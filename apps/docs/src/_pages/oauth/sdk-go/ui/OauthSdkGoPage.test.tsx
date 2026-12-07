import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthSdkGoPage } from './OauthSdkGoPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/sdk/go' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthSdkGoContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OAuth Go SDK 제목과 본문, OAuth > SDK 아래 이동 경로를 그린다', () => {
  render(<OauthSdkGoPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth Go SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'SDK', 'Go']);
});

it('예시 칸에 설치부터 오류 처리까지 코드 블록을 차례로 그린다', () => {
  render(<OauthSdkGoPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(7);
  expect(blocks[0]).toHaveAccessibleName('설치');
  expect(blocks[1]).toHaveAccessibleName('클라이언트 설정');
  expect(blocks[2]).toHaveAccessibleName('로그인 시작');
  expect(blocks[3]).toHaveAccessibleName('login/complete.go');
  expect(blocks[4]).toHaveAccessibleName('토큰 갱신');
  expect(blocks[5]).toHaveAccessibleName('Client Credentials');
  expect(blocks[6]).toHaveAccessibleName('오류 처리');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'go get github.com/tmp-it-play/datagsm-sdk-go@v0.3.0',
  );
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('keys.VerifyIDToken(');
});
