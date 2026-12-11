import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DocAnchor } from './DocAnchor';

const DOCS_URL = 'https://docs.datagsm.kr';

describe('DocAnchor', () => {
  it('문서 링크는 문서 사이트 주소로 바꾸고, 그냥 누르면 onOpenDoc으로 칸 안에서 연다', () => {
    const onOpenDoc = vi.fn();
    render(
      <DocAnchor href="/oauth/pkce#흐름" docsUrl={DOCS_URL} onOpenDoc={onOpenDoc}>
        PKCE
      </DocAnchor>,
    );

    const link = screen.getByRole('link', { name: 'PKCE' });
    expect(link).toHaveAttribute('href', `${DOCS_URL}/oauth/pkce#%ED%9D%90%EB%A6%84`);
    expect(fireEvent.click(link)).toBe(false);
    expect(onOpenDoc).toHaveBeenCalledWith('/oauth/pkce');
  });

  it('Ctrl을 누르고 누르면 막지 않아 문서 사이트를 새 탭에서 연다', () => {
    const onOpenDoc = vi.fn();
    render(
      <DocAnchor href="/oauth/pkce" docsUrl={DOCS_URL} onOpenDoc={onOpenDoc}>
        PKCE
      </DocAnchor>,
    );

    expect(fireEvent.click(screen.getByRole('link'), { ctrlKey: true })).toBe(true);
    expect(onOpenDoc).not.toHaveBeenCalled();
  });

  it('문서 목록에 없는 앱 안 경로는 문서 사이트 주소로만 바꾼다', () => {
    const onOpenDoc = vi.fn();
    render(
      <DocAnchor href="/images/logo.zip" docsUrl={DOCS_URL} onOpenDoc={onOpenDoc}>
        로고
      </DocAnchor>,
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', `${DOCS_URL}/images/logo.zip`);
    fireEvent.click(link);
    expect(onOpenDoc).not.toHaveBeenCalled();
  });

  it('바깥 주소는 새 탭에서 연다', () => {
    render(
      <DocAnchor href="https://github.com/themoment-team" docsUrl={DOCS_URL}>
        GitHub
      </DocAnchor>,
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noreferrer');
  });
});
