import { act } from 'react';

import type { ServerStatus } from '@datagsm/core/widgets/server-status';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { HistoryStatus, ServerType, StatusChange } from '../model/types';
import { StatusScreen } from './StatusScreen';

const get = vi.hoisted(() => vi.fn());
const refresh = vi.hoisted(() => vi.fn());

vi.mock('@/shared/api', () => ({ get }));
// 실제 useRouter처럼 늘 같은 객체를 준다.
vi.mock('next/navigation', () => {
  const router = { refresh };
  return { useRouter: () => router };
});

const TODAY = '2026-11-16';
const SERVERS: { serverType: ServerType; serverName: string }[] = [
  { serverType: 'WEB', serverName: 'Web' },
  { serverType: 'OPENAPI', serverName: 'OpenAPI' },
  { serverType: 'OAUTH_AUTHORIZATION', serverName: 'OAuth Authorization' },
  { serverType: 'OAUTH_USERINFO', serverName: 'OAuth Resource' },
];

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });

const live = (down: ServerStatus['id'][] = []): ServerStatus[] =>
  (
    [
      ['web', 'Web'],
      ['openapi', 'OpenAPI'],
      ['oauth-authorization', 'OAuth Authorization'],
      ['oauth-resource', 'OAuth Resource'],
    ] as const
  ).map(([id, label]) => ({
    id,
    label,
    state: down.includes(id) ? 'down' : 'up',
    latencyMs: 50,
    checkedAt: '2026-11-16T01:30:12.000Z',
  }));

const daily = {
  startDate: '2026-11-14',
  endDate: TODAY,
  servers: SERVERS.map((server) => ({
    ...server,
    uptime: 99.97,
    days: ['2026-11-14', '2026-11-15', TODAY].map((date) => ({
      date,
      status:
        date === '2026-11-14' && server.serverType === 'OAUTH_USERINFO' ? 'OUTAGE' : 'OPERATIONAL',
      uptime: 100,
    })),
  })),
};

const incidents = {
  incidents: [
    {
      serverType: 'OAUTH_USERINFO',
      serverName: 'OAuth Resource',
      startedAt: '2026-11-14T14:02:00',
      endedAt: '2026-11-14T14:40:00',
      durationSeconds: 2280,
      ongoing: false,
    },
  ],
};

const day = (date: string, resourceChanges: StatusChange[] = []) => ({
  date,
  servers: SERVERS.map((server) => ({
    ...server,
    status: 'OPERATIONAL',
    uptime: 100,
    hours: Array.from({ length: 24 }, (_, hour) => ({
      hour,
      status: 'OPERATIONAL',
      uptime: 100,
      averageResponseTimeMs: 70,
    })),
    changes: server.serverType === 'OAUTH_USERINFO' ? resourceChanges : [],
  })),
});

const change = (time: string, currentStatus: HistoryStatus): StatusChange => ({
  changedAt: `2026-11-14T${time}:00`,
  previousStatus: null,
  currentStatus,
});

const mockHistory = (todayChanges: StatusChange[] = []) =>
  get.mockImplementation((url: string) => {
    if (url.endsWith('/daily')) return Promise.resolve(ok(daily));
    if (url.endsWith('/incidents')) return Promise.resolve(ok(incidents));
    if (url.endsWith(TODAY)) return Promise.resolve(ok(day(TODAY, todayChanges)));
    return Promise.resolve(
      ok(day('2026-11-14', [change('14:02', 'OUTAGE'), change('14:40', 'OPERATIONAL')])),
    );
  });

const renderScreen = async (statuses = live()) => {
  const liveStatuses = Promise.resolve(statuses);

  await act(async () => {
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <StatusScreen liveStatuses={liveStatuses} today={TODAY} />
      </QueryClientProvider>,
    );
    await liveStatuses;
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  mockHistory();
});

it('지금 상태와 오늘 기록을 보여 준다', async () => {
  await renderScreen();

  expect(screen.getByRole('heading', { level: 1, name: '서비스 상태' })).toBeInTheDocument();
  expect(screen.getByText('모든 서비스 정상')).toBeInTheDocument();
  expect(screen.getByText('마지막 확인 오전 10:30:12')).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: '11월 16일' })).toBeInTheDocument();
  expect(await screen.findByRole('list', { name: 'Web 시간별 상태' })).toBeInTheDocument();
  expect(screen.getAllByText('가동률 100% · 평균 70ms')).toHaveLength(4);
  expect(screen.getByText('이날 상태가 바뀐 기록이 없습니다.')).toBeInTheDocument();
});

it('막대에 올리면 그날 상태를 띄우고, 누르면 그날 기록을 최근 순으로 연다', async () => {
  await renderScreen();
  const bars = await screen.findByRole('group', { name: 'OAuth Resource 최근 90일 상태' });
  const bar = within(bars).getByRole('button', { name: '11월 14일 · 장애 38분' });

  fireEvent.mouseEnter(bar);
  expect(screen.getByText('11월 14일 · 장애 38분')).toBeInTheDocument();

  fireEvent.click(bar);
  expect(bar).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('heading', { level: 2, name: '11월 14일' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { level: 2, name: '11월 16일' })).not.toBeInTheDocument();
  // 같은 날의 장애 줄도 고른 것으로 보인다.
  expect(screen.getByRole('button', { name: '11월 14일' })).toHaveAttribute('aria-pressed', 'true');

  // 절(section)과 스크롤 영역이 같은 이름을 쓴다. 바깥 절을 고른다.
  const [records] = await screen.findAllByRole('region', { name: '기록' });
  const times = within(records!)
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.textContent);
  expect(times).toEqual(['14:40OAuth Resource정상', '14:02OAuth Resource장애']);
});

it('최근 장애 줄을 누르면 그날 기록을 연다', async () => {
  await renderScreen();

  fireEvent.click(await screen.findByRole('button', { name: '11월 14일' }));

  expect(screen.getByRole('heading', { level: 2, name: '11월 14일' })).toBeInTheDocument();
  await waitFor(() => expect(get).toHaveBeenCalledWith('/v1/server-status/daily/2026-11-14'));
});

it('막대 묶음은 Tab에 한 번만 멈추고 화살표로 옮긴다', async () => {
  await renderScreen();
  const bars = await screen.findByRole('group', { name: 'Web 최근 90일 상태' });
  const buttons = within(bars).getAllByRole('button');

  expect(buttons.map((button) => button.tabIndex)).toEqual([-1, -1, 0]);

  buttons[2]?.focus();
  fireEvent.keyDown(buttons[2]!, { key: 'ArrowLeft' });
  expect(buttons[1]).toHaveFocus();
});

it('응답하지 않는 서버가 있으면 장애로 알린다', async () => {
  await renderScreen(live(['oauth-resource']));

  expect(screen.getByText('일부 서비스 장애')).toBeInTheDocument();
  expect(screen.getByText(/^OAuth Resource 서버가 응답하지 않습니다/)).toBeInTheDocument();
});

it('배포 때문에 응답하지 않으면 배포 중으로 알린다', async () => {
  mockHistory([change('10:29', 'DEPLOYING')]);
  await renderScreen(live(['oauth-resource']));

  expect(await screen.findByText('배포 진행 중')).toBeInTheDocument();
  expect(screen.getByText(/^OAuth Resource 서버를 배포하고 있습니다/)).toBeInTheDocument();
});

it('기록을 받지 못해도 지금 상태는 보여 준다', async () => {
  get.mockRejectedValue(new Error('network'));
  await renderScreen();

  expect(await screen.findByText(/^상태 기록을 불러오지 못했습니다/)).toBeInTheDocument();
  expect(screen.getByText('모든 서비스 정상')).toBeInTheDocument();
  expect(screen.getByText('기록을 불러오지 못했습니다')).toBeInTheDocument();
});

it('새로고침하면 지금 상태와 기록을 다시 받고, 실패하면 받은 기록을 두고 알린다', async () => {
  await renderScreen();
  await screen.findByRole('group', { name: 'Web 최근 90일 상태' });
  get.mockRejectedValue(new Error('network'));

  fireEvent.click(screen.getByRole('button', { name: '새로고침' }));

  expect(refresh).toHaveBeenCalledOnce();
  expect(await screen.findByText(/^최신 상태를 확인하지 못했습니다/)).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Web 최근 90일 상태' })).toBeInTheDocument();
});
