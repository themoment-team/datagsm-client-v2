import { toast } from '@datagsm/core/shared/ui/toast';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CodeBlock } from './CodeBlock';

vi.mock('@datagsm/core/shared/ui/toast', () => ({
  toast: Object.assign(vi.fn(), { error: vi.fn() }),
}));

const CODE = `curl https://openapi.datagsm.kr/v1/students \\
  -H "X-API-KEY: <API 키>"`;

// jsdom에는 navigator.clipboard가 없어서 테스트마다 넣고 지운다.
const stubClipboard = (writeText?: (text: string) => Promise<void>) => {
  Object.defineProperty(navigator, 'clipboard', {
    value: writeText ? { writeText } : undefined,
    configurable: true,
  });
};

afterEach(() => {
  stubClipboard();
  vi.clearAllMocks();
});

describe('CodeBlock', () => {
  it('제목과 코드를 그리고 코드의 줄바꿈·들여쓰기를 그대로 둔다', () => {
    const { container } = render(<CodeBlock title="cURL" code={CODE} />);

    expect(screen.getByText('cURL')).toHaveClass('text-label-14', 'text-foreground-muted');
    const code = container.querySelector('pre > code');
    expect(code?.textContent).toBe(CODE);
    expect(code?.parentElement).toHaveClass('font-mono', 'text-code-12', 'text-foreground');
  });

  // figcaption은 figure의 첫째 자식이어야 제목이 코드 블록의 이름으로 연결된다.
  it('머리 줄이 figure의 첫째 자식 figcaption이고 figure 이름은 제목이다', () => {
    render(<CodeBlock title="cURL" code={CODE} />);
    const figure = screen.getByRole('figure', { name: 'cURL' });

    expect(figure.firstElementChild?.tagName).toBe('FIGCAPTION');
    expect(figure.firstElementChild).toContainElement(
      screen.getByRole('button', { name: 'cURL 복사' }),
    );
  });

  it('긴 줄은 접지 않고 이름 있는 가로 스크롤 영역에 둔다', () => {
    render(<CodeBlock title="cURL" code={CODE} />);

    expect(screen.getByRole('region', { name: 'cURL 코드' })).toHaveClass('overflow-y-hidden!');
  });

  it('복사 버튼은 무엇을 복사하는지 이름에 담고 화면 글자는 "복사"다', () => {
    render(<CodeBlock title="cURL" code={CODE} />);

    expect(screen.getByRole('button', { name: 'cURL 복사' })).toHaveTextContent('복사');
  });

  it('복사 버튼을 누르면 코드 전체를 복사하고 토스트로 알린다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);

    render(<CodeBlock title="cURL" code={CODE} />);
    fireEvent.click(screen.getByRole('button', { name: 'cURL 복사' }));

    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith('코드를 복사했습니다', expect.anything()),
    );
    expect(writeText).toHaveBeenCalledWith(CODE);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('복사가 거부되거나 clipboard API가 없으면 실패 토스트를 띄운다', async () => {
    render(<CodeBlock title="cURL" code={CODE} />);
    fireEvent.click(screen.getByRole('button', { name: 'cURL 복사' }));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('코드를 복사하지 못했습니다'));
    expect(toast).not.toHaveBeenCalled();
  });
});
