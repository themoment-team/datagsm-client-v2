import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { RepositoryListPanel } from './RepositoryListPanel';

const get = vi.hoisted(() => vi.fn());

vi.mock('@/shared/api', () => ({ get }));

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });

const repositories = [
  {
    owner: 'themoment-team',
    repo: 'datagsm-server',
    fullName: 'themoment-team/datagsm-server',
    url: 'https://github.com/themoment-team/datagsm-server',
    supported: true,
    installed: true,
    enabled: true,
    projects: [{ id: 1, name: 'DataGSM' }],
  },
  {
    owner: 'kimyuchan',
    repo: 'gsm-meal-alert',
    fullName: 'kimyuchan/gsm-meal-alert',
    url: 'https://github.com/kimyuchan/gsm-meal-alert',
    supported: true,
    installed: false,
    enabled: null,
    projects: [{ id: 2, name: 'GSM 급식 알리미' }],
  },
  {
    owner: 'themoment-team',
    repo: 'dorm-check',
    fullName: 'themoment-team/dorm-check',
    url: 'https://github.com/themoment-team/dorm-check',
    supported: true,
    installed: true,
    enabled: false,
    projects: [{ id: 3, name: '기숙사 점호' }],
  },
  {
    owner: null,
    repo: null,
    fullName: null,
    url: 'https://gitlab.com/gsm/meal-bot',
    supported: false,
    installed: false,
    enabled: null,
    projects: [{ id: 2, name: 'GSM 급식 알리미' }],
  },
];

const renderList = (selected: { owner: string; repo: string } | null = null) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RepositoryListPanel selected={selected} projectsUrl="https://projects.datagsm.kr" />
    </QueryClientProvider>,
  );

beforeEach(() => {
  get.mockReset();
});

it('저장소마다 프로젝트·소유자와 동기화 상태를 보여 주고 그 저장소 주소로 연결한다', async () => {
  get.mockResolvedValue(ok({ totalElements: 4, repositories }));

  renderList({ owner: 'themoment-team', repo: 'datagsm-server' });

  const server = await screen.findByRole('link', { name: /datagsm-server/ });
  expect(server).toHaveAttribute('href', '/repositories/themoment-team/datagsm-server');
  expect(server).toHaveAttribute('aria-current', 'page');
  expect(server).toHaveTextContent('DataGSM · themoment-team');
  expect(server.closest('tr')).toHaveClass('bg-row-selected');

  const mealAlert = screen.getByRole('link', { name: /gsm-meal-alert/ });
  expect(mealAlert).not.toHaveAttribute('aria-current');
  expect(within(mealAlert.closest('tr')!).getByText('설치 전')).toBeInTheDocument();
  expect(within(server.closest('tr')!).getByText('켜짐')).toBeInTheDocument();
  const dormCheck = screen.getByRole('link', { name: /dorm-check/ });
  expect(within(dormCheck.closest('tr')!).getByText('꺼짐')).toBeInTheDocument();

  // GitHub가 아닌 주소는 주소에서 이름과 경로를 꺼낸다(Figma: meal-bot, GSM 급식 알리미 · gitlab.com/gsm).
  const mealBot = screen.getByRole('link', { name: /meal-bot/ });
  expect(mealBot).toHaveAttribute('href', '/repositories/gsm/meal-bot');
  expect(mealBot).toHaveTextContent('GSM 급식 알리미 · gitlab.com/gsm');
  expect(within(mealBot.closest('tr')!).getByText('지원 안 함')).toBeInTheDocument();
  expect(get).toHaveBeenCalledWith('/v1/harness/repositories');
});

it('저장소가 없으면 projects 앱으로 가는 빈 상태를 보여 준다', async () => {
  get.mockResolvedValue(ok({ totalElements: 0, repositories: [] }));

  renderList();

  expect(await screen.findByText('연결할 저장소가 없습니다')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '프로젝트로 이동' })).toHaveAttribute(
    'href',
    'https://projects.datagsm.kr',
  );
});

it('불러오지 못하면 다시 시도 버튼을 보여 준다', async () => {
  get.mockRejectedValue(new Error('network'));

  renderList();

  expect(await screen.findByText('저장소를 불러오지 못했습니다')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument();
});
