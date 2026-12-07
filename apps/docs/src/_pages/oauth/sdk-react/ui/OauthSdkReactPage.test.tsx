import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { OauthSdkReactPage } from './OauthSdkReactPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/oauth/sdk/react' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./OauthSdkReactContent.mdx', () => ({ default: () => <p>본문</p> }));

it('OAuth React SDK 제목과 본문, OAuth > SDK 아래 이동 경로를 그린다', () => {
  render(<OauthSdkReactPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'OAuth React SDK' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', 'OAuth', 'SDK', 'React']);
});

it('예시 칸에 설치부터 커스텀 버튼까지 코드 블록을 차례로 그린다', () => {
  render(<OauthSdkReactPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(6);
  expect(blocks[0]).toHaveAccessibleName('설치');
  expect(blocks[1]).toHaveAccessibleName('src/main.jsx');
  expect(blocks[2]).toHaveAccessibleName('src/App.jsx');
  expect(blocks[3]).toHaveAccessibleName('src/pages/OAuthCallbackPage.jsx');
  expect(blocks[4]).toHaveAccessibleName('앱 백엔드 · 토큰 교환 (Node.js)');
  expect(blocks[5]).toHaveAccessibleName('src/components/CustomLoginButton.jsx');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'npm install @themoment-team/datagsm-oauth-react',
  );
  expect(blocks[3]?.querySelector('code')?.textContent).toContain('handleOAuthCallback()');
  expect(blocks[4]?.querySelector('code')?.textContent).toContain('code_verifier: codeVerifier');
});
