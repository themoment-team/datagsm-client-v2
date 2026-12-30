import { useState } from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { HelpPanel } from './HelpPanel';

// 앱 안 이동(next/link)과 다른 배포로 가는 일반 <a>를 구분하려고 Link에 표시를 붙인다.
vi.mock('next/link', () => ({
  default: ({ href, ...props }: React.ComponentProps<'a'>) => (
    <a data-next-link href={href} {...props} />
  ),
}));

const renderPanel = (props: Partial<React.ComponentProps<typeof HelpPanel>> = {}) =>
  render(
    <HelpPanel
      collapsed={false}
      onCollapsedChange={vi.fn()}
      synced
      onSync={vi.fn()}
      searchValue=""
      onSearchChange={vi.fn()}
      docHref="https://docs.datagsm.kr"
      {...props}
    >
      <p>문서 본문</p>
    </HelpPanel>,
  );

// 페이지처럼 접힘 상태를 바깥 useState로 들고 있는 경우다.
const StatefulPanel = () => {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <HelpPanel
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      synced
      onSync={() => {}}
      searchValue=""
      onSearchChange={() => {}}
      docHref="https://docs.datagsm.kr"
    >
      <p>문서 본문</p>
    </HelpPanel>
  );
};

describe('HelpPanel', () => {
  it('펼침 상태에서 제목·문서 검색·본문·문서 사이트 링크를 그린다', () => {
    const onSearchChange = vi.fn();
    renderPanel({ onSearchChange });

    expect(screen.getByRole('region', { name: '관련 문서' })).toBeInTheDocument();
    expect(screen.getByText('관련 문서')).toBeInTheDocument();
    expect(screen.getByText('문서 본문')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '문서 사이트에서 열기' })).toHaveAttribute(
      'href',
      'https://docs.datagsm.kr',
    );

    fireEvent.change(screen.getByRole('searchbox', { name: '문서 검색' }), {
      target: { value: 'OAuth' },
    });
    expect(onSearchChange).toHaveBeenCalledWith('OAuth');
  });

  it('문서 주소가 같은 앱 경로면 Link로, 절대 주소면 일반 <a>로 그린다', () => {
    const { unmount } = renderPanel({ docHref: '/docs' });
    const inApp = screen.getByRole('link', { name: '문서 사이트에서 열기' });
    expect(inApp).toHaveAttribute('href', '/docs');
    expect(inApp).toHaveAttribute('data-next-link');
    unmount();

    renderPanel({ docHref: 'https://docs.datagsm.kr' });
    expect(screen.getByRole('link', { name: '문서 사이트에서 열기' })).not.toHaveAttribute(
      'data-next-link',
    );
  });

  it('접기 버튼은 aria-expanded=true이고 누르면 접기를 요청한다', () => {
    const onCollapsedChange = vi.fn();
    renderPanel({ onCollapsedChange });

    const collapse = screen.getByRole('button', { name: '관련 문서 접기' });
    expect(collapse).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(collapse);
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
  });

  it('접힘 상태는 칸 전체가 펼치기 버튼 하나다', () => {
    const onCollapsedChange = vi.fn();
    renderPanel({ collapsed: true, onCollapsedChange });

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toHaveAccessibleName('관련 문서 펼치기');
    expect(buttons[0]).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('문서 본문')).not.toBeInTheDocument();

    fireEvent.click(buttons[0]!);
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
  });

  // 누른 버튼이 사라져도 키보드 포커스를 잃지 않게 새로 그려진 반대 버튼으로 옮긴다.
  it('접고 펼 때 포커스가 새로 그려진 토글 버튼으로 옮겨 간다', () => {
    render(<StatefulPanel />);

    const collapse = screen.getByRole('button', { name: '관련 문서 접기' });
    collapse.focus();
    fireEvent.click(collapse);

    const expand = screen.getByRole('button', { name: '관련 문서 펼치기' });
    expect(expand).toHaveFocus();

    fireEvent.click(expand);
    expect(screen.getByRole('button', { name: '관련 문서 접기' })).toHaveFocus();
  });

  // 누른 기억이 남으면, 나중에 다른 이유로 접힘이 바뀔 때 포커스를 가져간다.
  it('누른 뒤 부모가 값을 바꾸지 않았다면 나중에 접힘이 바뀌어도 포커스를 가져가지 않는다', () => {
    const panel = (collapsed: boolean, searchValue: string) => (
      <HelpPanel
        collapsed={collapsed}
        // 요청을 받아도 값을 바꾸지 않는 부모
        onCollapsedChange={vi.fn()}
        synced
        onSync={vi.fn()}
        searchValue={searchValue}
        onSearchChange={vi.fn()}
        docHref="https://docs.datagsm.kr"
      >
        <p>문서 본문</p>
      </HelpPanel>
    );
    const { rerender } = render(panel(true, ''));

    fireEvent.click(screen.getByRole('button', { name: '관련 문서 펼치기' }));
    // 접힘과 상관없는 이유(검색어)로 한 번 다시 그린 뒤, 부모가 다른 이유로 펼친다.
    rerender(panel(true, '토큰'));
    rerender(panel(false, '토큰'));

    expect(screen.getByRole('button', { name: '관련 문서 접기' })).not.toHaveFocus();
  });

  // 화면 폭이 1440을 넘나들면 버튼을 누르지 않아도 접히거나 펼쳐진다(useHelpCollapsed).
  describe('버튼을 누르지 않고 접힘이 바뀔 때', () => {
    const panel = (collapsed: boolean) => (
      <>
        <HelpPanel
          collapsed={collapsed}
          onCollapsedChange={vi.fn()}
          synced
          onSync={vi.fn()}
          searchValue="토큰"
          onSearchChange={vi.fn()}
          docHref="https://docs.datagsm.kr"
        >
          <p>문서 본문</p>
        </HelpPanel>
        <button>칸 밖</button>
      </>
    );

    it('칸 안에 있던 포커스는 새로 그려진 토글 버튼으로 옮겨 간다', () => {
      const { rerender } = render(panel(false));
      act(() => screen.getByRole('searchbox', { name: '문서 검색' }).focus());

      rerender(panel(true));
      expect(screen.getByRole('button', { name: '관련 문서 펼치기' })).toHaveFocus();

      rerender(panel(false));
      expect(screen.getByRole('button', { name: '관련 문서 접기' })).toHaveFocus();
    });

    it('포커스가 칸 밖으로 나갔으면 가져가지 않는다', () => {
      const { rerender } = render(panel(false));
      act(() => screen.getByRole('searchbox', { name: '문서 검색' }).focus());
      act(() => screen.getByRole('button', { name: '칸 밖' }).focus());

      rerender(panel(true));
      expect(screen.getByRole('button', { name: '칸 밖' })).toHaveFocus();
    });
  });

  // 폭 전환(PanelLayout 300ms) 동안 좁은 칸에서 글자가 줄바꿈되며 움직이지 않도록 내용은 그 뒤에 나타난다.
  it('처음 그릴 때는 바로 보이고, 접거나 펼친 뒤 새로 그려진 내용만 폭 전환 뒤에 나타난다', () => {
    render(<StatefulPanel />);

    const panel = screen.getByRole('region', { name: '관련 문서' });
    expect(panel).not.toHaveClass('*:starting:opacity-0');

    fireEvent.click(screen.getByRole('button', { name: '관련 문서 접기' }));
    const icon = screen.getByRole('button', { name: '관련 문서 펼치기' }).querySelector('svg');
    expect(icon).toHaveClass('starting:opacity-0', 'delay-300', 'motion-reduce:transition-none');

    fireEvent.click(screen.getByRole('button', { name: '관련 문서 펼치기' }));
    expect(screen.getByRole('region', { name: '관련 문서' })).toHaveClass(
      '*:starting:opacity-0',
      '*:delay-300',
      'motion-reduce:*:transition-none',
    );
  });

  // 서버 HTML에만 붙는 표시다. 서버 HTML이 좁은 화면에서 접혀 보이는지는 client e2e/console-layout.spec.ts가 확인한다.
  it('브라우저에서 그린 칸에는 하이드레이션 전 표시가 없다', () => {
    renderPanel();

    const panel = screen.getByRole('region', { name: '관련 문서' });
    expect(panel).not.toHaveAttribute('data-help-prerendered');
    expect(panel).not.toHaveClass('max-[1439.98px]:*:invisible');
  });

  it('처음 그릴 때는 포커스를 가져가지 않는다', () => {
    renderPanel({ collapsed: true });

    expect(document.body).toHaveFocus();
  });
});
