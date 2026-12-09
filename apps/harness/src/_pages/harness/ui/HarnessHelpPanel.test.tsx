import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { HarnessHelpPanel } from './HarnessHelpPanel';

const scrollIntoView = vi.fn();

// jsdom에는 scrollIntoView가 없다.
beforeEach(() => {
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});

const sectionOf = (title: string) => screen.getByRole('heading', { name: title }).parentElement;

const renderPanel = (section: 'install' | 'items' | 'config-pr' | 'sync' | null) =>
  render(
    <HarnessHelpPanel
      collapsed={false}
      onCollapsedChange={() => {}}
      docHref="https://docs.datagsm.kr"
      section={section}
    />,
  );

it('관련 절을 강조하고 그 절까지 내린다', () => {
  renderPanel('config-pr');

  expect(sectionOf('설정 PR')).toHaveClass('bg-row-selected');
  expect(sectionOf('설치')).not.toHaveClass('bg-row-selected');
  expect(scrollIntoView).toHaveBeenCalledOnce();
});

it('지금 동기화를 누르면 지금 동기화 절을 강조한다', () => {
  renderPanel('sync');

  expect(sectionOf('지금 동기화')).toHaveClass('bg-row-selected');
});

it('관련 절이 없으면 아무 절도 강조하지 않는다', () => {
  renderPanel(null);

  expect(sectionOf('설치')).not.toHaveClass('bg-row-selected');
  expect(scrollIntoView).not.toHaveBeenCalled();
});

it('문서를 검색해 연동이 꺼지면 강조를 풀고, 제목을 눌러 다시 연동하면 강조한다', () => {
  renderPanel('install');
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '오류' } });

  expect(sectionOf('설치')).not.toHaveClass('bg-row-selected');

  fireEvent.click(screen.getByRole('button', { name: /연동 꺼짐/ }));

  expect(sectionOf('설치')).toHaveClass('bg-row-selected');
});
