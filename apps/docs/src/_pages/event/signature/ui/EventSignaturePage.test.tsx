import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { EventSignaturePage } from './EventSignaturePage';

vi.mock('next/navigation', () => ({ usePathname: () => '/event/signature' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./EventSignatureContent.mdx', () => ({ default: () => <p>본문</p> }));

it('서명 검증 가이드 제목과 본문, 이벤트 아래 이동 경로를 그린다', () => {
  render(<EventSignaturePage />);

  expect(screen.getByRole('heading', { level: 1, name: '서명 검증 가이드' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '이벤트', '서명 검증 가이드']);
});

it('예시 칸에 Node.js, Python, Java, Kotlin 검증 예제 코드 블록을 그린다', () => {
  render(<EventSignaturePage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(4);
  expect(blocks[0]).toHaveAccessibleName('검증 예제 · Node.js');
  expect(blocks[1]).toHaveAccessibleName('검증 예제 · Python (Flask)');
  expect(blocks[2]).toHaveAccessibleName('검증 예제 · Java');
  expect(blocks[3]).toHaveAccessibleName('검증 예제 · Kotlin (Spring Boot)');
  // 길이가 다르면 timingSafeEqual이 예외를 던지므로 길이를 먼저 비교한다.
  expect(blocks[0]?.querySelector('code')?.textContent).toContain(
    'return sig.length === mac.length && crypto.timingSafeEqual(sig, mac);',
  );
});
