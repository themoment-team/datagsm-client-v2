import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { DocView } from './DocView';

// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 DocSections 테스트가 확인한다.
vi.mock('./DocContent', () => ({
  DocContent: ({ section }: { section?: string }) => <p>본문 {section}</p>,
}));

it('문서 경로와 문서 제목 아래에 본문을 그린다', () => {
  render(<DocView path="/project/ai-harness" section="설치" links={{ basePath: '/docs' }} />);

  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '프로젝트', 'AI 하네스']);
  expect(screen.getByRole('heading', { level: 2, name: 'AI 하네스' })).toHaveClass('text-title-24');
  expect(screen.getByText('본문 설치')).toBeInTheDocument();
});
