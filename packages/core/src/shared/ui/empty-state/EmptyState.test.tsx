import { Button } from '@datagsm/core/shared/ui/button';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('제목과 내용을 Figma 글자 토큰으로 그린다', () => {
    render(
      <EmptyState title="등록된 클라이언트가 없습니다" description="새 클라이언트를 추가하세요" />,
    );

    expect(screen.getByText('등록된 클라이언트가 없습니다')).toHaveClass(
      'text-heading-20',
      'text-foreground',
    );
    expect(screen.getByText('새 클라이언트를 추가하세요')).toHaveClass(
      'text-body-16-regular',
      'text-foreground-muted',
    );
  });

  it('제목을 heading으로 만들지 않는다', () => {
    render(<EmptyState title="결과가 없습니다" />);

    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByText('결과가 없습니다').tagName).toBe('P');
  });

  it('description과 action이 없으면 제목만 그린다', () => {
    const { container } = render(<EmptyState title="결과가 없습니다" />);

    expect(container.querySelectorAll('p')).toHaveLength(1);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('action을 글 아래에 그린다', () => {
    const { container } = render(
      <EmptyState title="결과가 없습니다" action={<Button variant="secondary">추가</Button>} />,
    );
    const button = screen.getByRole('button', { name: '추가' });

    expect(button.parentElement).toBe(container.firstChild);
    expect(container.firstChild?.lastChild).toBe(button);
  });

  it('Figma 간격·폭으로 자리 가운데에 서고 className을 더한다', () => {
    const { container } = render(<EmptyState title="결과가 없습니다" className="py-10" />);

    expect(container.firstChild).toHaveClass(
      'm-auto',
      'max-w-100',
      'items-center',
      'gap-4',
      'py-10',
    );
    expect(container.firstChild?.firstChild).toHaveClass('gap-2', 'text-center');
  });
});
