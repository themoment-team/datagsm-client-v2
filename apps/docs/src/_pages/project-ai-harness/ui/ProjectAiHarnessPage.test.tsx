import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ProjectAiHarnessPage } from './ProjectAiHarnessPage';

vi.mock('next/navigation', () => ({ usePathname: () => '/project/ai-harness' }));
// Vitest는 .mdx를 컴파일하지 못해 본문을 바꿔 둔다. 본문 모양은 mdx-components.tsx가 정한다.
vi.mock('./ProjectAiHarnessContent.mdx', () => ({ default: () => <p>본문</p> }));

it('AI 하네스 제목과 본문, 프로젝트 아래 이동 경로를 그린다', () => {
  render(<ProjectAiHarnessPage />);

  expect(screen.getByRole('heading', { level: 1, name: 'AI 하네스' })).toBeInTheDocument();
  expect(screen.getByText('본문')).toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: '현재 위치' });
  expect(
    within(breadcrumb)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['문서', '프로젝트', 'AI 하네스']);
});

it('예시 칸에 고정 선택과 자동 수신 sync.yml 코드 블록을 차례로 그린다', () => {
  render(<ProjectAiHarnessPage />);

  const aside = screen.getByRole('region', { name: '예시' });
  const blocks = within(aside).getAllByRole('figure');
  expect(blocks).toHaveLength(2);
  expect(blocks[0]).toHaveAccessibleName('.harness/sync.yml · 고정 선택');
  expect(blocks[1]).toHaveAccessibleName('.harness/sync.yml · 자동 수신');
  expect(blocks[0]?.querySelector('code')?.textContent).toContain('groups: []');
  expect(blocks[1]?.querySelector('code')?.textContent).toContain('groups:\n  - claude\n  - codex');
});
