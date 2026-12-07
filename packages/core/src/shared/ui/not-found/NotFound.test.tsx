import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { NotFoundCard } from './NotFoundCard';
import { NotFoundLink } from './NotFoundLink';
import { NotFoundPane } from './NotFoundPane';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

// jsdom에는 Navigation API가 없어서 canGoBack 값을 정해 넣는다.
const stubCanGoBack = (canGoBack: boolean) => vi.stubGlobal('navigation', { canGoBack });

it('본문 칸은 404 안내와 주 버튼, 이전 페이지 버튼을 그린다', () => {
  render(<NotFoundPane homeLabel="학생 관리로 이동" homeHref="/students" />);

  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { level: 1, name: '페이지를 찾을 수 없습니다' }),
  ).toBeInTheDocument();
  expect(screen.getByText('404')).toBeInTheDocument();
  expect(
    screen.getByText('주소가 바뀌었거나 삭제된 페이지입니다. 주소를 확인하세요.'),
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '학생 관리로 이동' })).toHaveAttribute(
    'href',
    '/students',
  );
});

it('본문 칸은 제목과 안내 문구를 바꾸고 이전 페이지 버튼을 뺄 수 있다', () => {
  render(
    <NotFoundPane
      title="문서를 찾을 수 없습니다"
      description="주소가 바뀌었거나 삭제된 문서입니다."
      homeLabel="문서 개요로 이동"
      homeHref="/"
      showBack={false}
    />,
  );

  expect(
    screen.getByRole('heading', { level: 1, name: '문서를 찾을 수 없습니다' }),
  ).toBeInTheDocument();
  expect(screen.getByText('주소가 바뀌었거나 삭제된 문서입니다.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '문서 개요로 이동' })).toHaveAttribute('href', '/');
  expect(screen.queryByRole('link', { name: '이전 페이지' })).not.toBeInTheDocument();
});

it('이전 페이지는 앱 안에서 돌아갈 기록이 없으면 주 버튼과 같은 곳으로 이동한다', () => {
  const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
  // 첫 기록으로 뒤로 돌아온 경우처럼 history.length는 1보다 커도 canGoBack은 false다.
  window.history.pushState(null, '', '/next');
  stubCanGoBack(false);
  render(<NotFoundPane homeLabel="애플리케이션으로 이동" homeHref="/applications" />);

  const link = screen.getByRole('link', { name: '이전 페이지' });
  // fireEvent는 기본 동작을 막지 않았으면 true를 준다. 막지 않았으므로 href로 이동한다.
  expect(fireEvent.click(link)).toBe(true);
  expect(link).toHaveAttribute('href', '/applications');
  expect(back).not.toHaveBeenCalled();
});

it('이전 페이지는 Navigation API가 없는 브라우저에서 주 버튼과 같은 곳으로 이동한다', () => {
  const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
  window.history.pushState(null, '', '/next');
  expect('navigation' in window).toBe(false);
  render(<NotFoundPane homeLabel="애플리케이션으로 이동" homeHref="/applications" />);

  expect(fireEvent.click(screen.getByRole('link', { name: '이전 페이지' }))).toBe(true);
  expect(back).not.toHaveBeenCalled();
});

it('이전 페이지는 앱 안에서 돌아갈 기록이 있으면 링크 이동을 막고 뒤로 간다', () => {
  const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
  stubCanGoBack(true);
  render(<NotFoundPane homeLabel="애플리케이션으로 이동" homeHref="/applications" />);

  expect(fireEvent.click(screen.getByRole('link', { name: '이전 페이지' }))).toBe(false);
  expect(back).toHaveBeenCalledTimes(1);
});

it('이전 페이지는 다른 앱 주소로 가는 fallback도 같은 규칙으로 동작한다', () => {
  const back = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
  stubCanGoBack(true);
  render(
    <NotFoundPane homeLabel="애플리케이션으로 이동" homeHref="https://datagsm.kr/applications" />,
  );

  const link = screen.getByRole('link', { name: '이전 페이지' });
  expect(link).toHaveAttribute('href', 'https://datagsm.kr/applications');
  expect(fireEvent.click(link)).toBe(false);
  expect(back).toHaveBeenCalledTimes(1);
});

it('가운데 카드는 브랜드, 404 제목, 안내 문구와 children을 그린다', () => {
  render(
    <NotFoundCard title="서비스를 찾을 수 없습니다" description="서비스 관리자에게 문의하세요.">
      <p>client_id dg_123</p>
    </NotFoundCard>,
  );

  expect(screen.getByText('DATA GSM')).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { level: 1, name: '서비스를 찾을 수 없습니다' }),
  ).toBeInTheDocument();
  expect(screen.getByText('404')).toBeInTheDocument();
  expect(screen.getByText('서비스 관리자에게 문의하세요.')).toBeInTheDocument();
  expect(screen.getByText('client_id dg_123')).toBeInTheDocument();
});

it('이동 링크는 앱 안 경로와 다른 앱 주소를 모두 그 주소로 연결한다', () => {
  render(
    <>
      <NotFoundLink href="/" className="">
        앱 안
      </NotFoundLink>
      <NotFoundLink href="https://datagsm.kr" className="">
        다른 앱
      </NotFoundLink>
    </>,
  );

  expect(screen.getByRole('link', { name: '앱 안' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('link', { name: '다른 앱' })).toHaveAttribute(
    'href',
    'https://datagsm.kr',
  );
});
