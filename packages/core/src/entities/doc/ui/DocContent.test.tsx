import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { afterEach, expect, it, vi } from 'vitest';

import { DocView } from './DocView';

// Vitest는 .mdx를 컴파일하지 못해 본문 불러오기를 바꿔 둔다. 불러온 본문은 문서마다 캐시되므로 테스트마다 다른 문서를 연다.
const load = vi.hoisted(() => vi.fn());
vi.mock('../config/docs', () => ({
  DOCS: {
    '/oauth/pkce': { title: 'PKCE 가이드', load },
    '/oauth/http': { title: 'HTTP 가이드', load },
  },
}));
vi.mock('./DocBreadcrumb', () => ({ DocBreadcrumb: () => null }));

afterEach(() => {
  vi.restoreAllMocks();
});

it('본문을 불러오지 못하면 칸 안에 오류를 보여 주고, 다시 시도하면 새로 불러온다', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  load.mockRejectedValue(new Error('청크를 받지 못했습니다'));

  await act(async () => {
    render(<DocView path="/oauth/pkce" links={{ basePath: '/docs' }} />);
  });
  expect(await screen.findByText('문서를 불러오지 못했습니다')).toBeInTheDocument();
  const failedCalls = load.mock.calls.length;

  load.mockResolvedValue({ default: () => <p>PKCE 본문</p> });
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  });

  expect(await screen.findByText('PKCE 본문')).toBeInTheDocument();
  expect(load).toHaveBeenCalledTimes(failedCalls + 1);
});

it('강조할 절이 있으면 스크롤되는 칸을 그 절이 맨 위에 오도록 내린다', async () => {
  load.mockResolvedValue({
    default: ({ components }: { components: { h2: (props: object) => ReactElement } }) => (
      <>
        <p>머리말</p>
        <components.h2>설치</components.h2>
        <p>설치 내용</p>
      </>
    ),
  });
  const scroller = document.createElement('div');
  scroller.style.overflowY = 'auto';
  Object.defineProperties(scroller, {
    scrollHeight: { value: 1000 },
    clientHeight: { value: 300 },
    getBoundingClientRect: { value: () => ({ top: 100 }) },
  });
  document.body.append(scroller);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top: 340 } as DOMRect);

  await act(async () => {
    render(<DocView path="/oauth/http" section="설치" links={{ basePath: '/docs' }} />, {
      container: scroller.appendChild(document.createElement('div')),
    });
  });

  expect(await screen.findByText('설치 내용')).toBeInTheDocument();
  expect(scroller.scrollTop).toBe(240);
  scroller.remove();
});
