import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { ClientUsage, OauthClient } from '../model/types';
import { ClientsScreen } from './ClientsScreen';

const { get, post, patch, del } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  del: vi.fn(),
}));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, post, patch, del }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));
// 관련 문서 칸은 MDX 본문을 불러오므로 Vitest에서 그리지 않고, 고른 문서와 절만 확인한다.
vi.mock('@datagsm/core/widgets/related-docs', () => ({
  RelatedDocsLayout: ({
    layout,
    path,
    section,
    children,
  }: {
    layout: string;
    path: string;
    section?: string;
    children: React.ReactNode;
  }) => (
    <div data-testid="layout" data-layout={layout} data-path={path} data-section={section ?? ''}>
      {children}
    </div>
  ),
}));

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });

const clients: OauthClient[] = [
  {
    id: '9f3a1c2e-acav-weqr-adfe-a1b2c3d4e5f6',
    clientName: '급식 알리미 웹',
    serviceName: '급식 알리미',
    redirectUrl: ['https://meal.gsm.app/auth/callback'],
    scopes: ['app-1:self_read'],
  },
  {
    id: '3c81f0aa-71de-4c2b-9e0f-5d6a7b8c9d01',
    clientName: '동아리 출결',
    serviceName: '동아리 출결',
    redirectUrl: ['https://club.gsm.app/callback'],
    scopes: ['app-1:self_read'],
  },
];

const availableScopes = [
  { scope: 'app-1:self_read', description: '내 정보 읽기', applicationName: 'DataGSM' },
  { scope: 'app-1:email_read', description: '이메일 읽기', applicationName: 'DataGSM' },
  {
    scope: 'app-2:meal-alert:read',
    description: '내 알림 설정 읽기',
    applicationName: '급식 알리미',
  },
];

const usage = (overrides: Partial<ClientUsage> = {}): ClientUsage => ({
  clientId: clients[0]!.id,
  period: '24h',
  bucketSize: '1h',
  from: '2026-12-20T00:00:00Z',
  to: '2026-12-21T00:00:00Z',
  totalRequests: 12480,
  errorRequests: 50,
  peakUsagePercent: 72,
  errorRatePercent: 0.4,
  hasFullCoverage: true,
  series: [
    { from: 'a', to: 'b', totalRequests: 10, hasFullCoverage: true },
    { from: 'b', to: 'c', totalRequests: 40, hasFullCoverage: true },
  ],
  ...overrides,
});

let list: OauthClient[];
// 서버에 있는 전체 개수. 없으면 받은 목록 길이와 같다.
let listTotal: number | undefined;
let usageFor: (url: string) => ClientUsage | Error;

beforeEach(() => {
  list = clients;
  listTotal = undefined;
  usageFor = () => usage();
  get.mockReset();
  post.mockReset();
  patch.mockReset();
  del.mockReset();
  toast.mockReset();
  toast.error.mockReset();
  get.mockImplementation(async (url: string) => {
    if (url === '/v1/clients/my')
      return ok({ totalPages: 1, totalElements: listTotal ?? list.length, clients: list });
    if (url === '/v1/clients/available-scopes') return ok({ list: availableScopes });
    if (url.includes('/usage')) {
      const result = usageFor(url);
      if (result instanceof Error) throw result;
      return ok(result);
    }
    throw new Error(`unexpected ${url}`);
  });
});

const renderScreen = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ClientsScreen />
    </QueryClientProvider>,
  );

it('목록을 그리고 첫 클라이언트의 상세와 사용량을 보여 준다', async () => {
  renderScreen();

  const listPanel = screen.getByRole('region', { name: 'OAuth 클라이언트' });
  expect(await within(listPanel).findByText('급식 알리미 웹')).toBeInTheDocument();
  expect(within(listPanel).getByText('9f3a1c2e…')).toBeInTheDocument();
  // 두 줄 모두 같은 사용량 응답을 받는다.
  expect(await within(listPanel).findAllByText('12,480')).toHaveLength(2);
  expect(within(listPanel).getAllByText('72%')).toHaveLength(2);
  expect(screen.getByTestId('layout')).toHaveAttribute('data-layout', 'triple');
  expect(screen.getByTestId('layout')).toHaveAttribute('data-path', '/oauth/http');

  const pane = screen.getByRole('region', { name: '급식 알리미 웹' });
  expect(await within(pane).findByText('0.4%')).toBeInTheDocument();
  expect(within(pane).getByText('요청량 제한은 분당 300회입니다.')).toBeInTheDocument();
  expect(within(pane).getByText('self_read')).toBeInTheDocument();
  expect(await within(pane).findByText('내 정보 읽기')).toBeInTheDocument();
  expect(within(pane).getByText('https://meal.gsm.app/auth/callback')).toBeInTheDocument();
});

it('줄을 누르면 그 클라이언트 상세로 바뀐다', async () => {
  renderScreen();

  fireEvent.click(await screen.findByRole('button', { name: /동아리 출결/ }));

  expect(screen.getByRole('region', { name: '동아리 출결' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /동아리 출결/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

it('클라이언트가 없으면 빈 상태와 구현 예제 문서를 두 칸으로 보여 준다', async () => {
  list = [];
  renderScreen();

  expect(await screen.findByText('클라이언트가 없습니다')).toBeInTheDocument();
  expect(screen.getByTestId('layout')).toHaveAttribute('data-layout', 'half');
  expect(screen.getByTestId('layout')).toHaveAttribute('data-path', '/oauth/examples');

  // 폼을 열면 강조할 절이 있는 /oauth/http로 바꾼다.
  fireEvent.click(screen.getByRole('button', { name: '추가' }));
  await screen.findByRole('dialog', { name: '클라이언트 만들기' });
  expect(screen.getByTestId('layout')).toHaveAttribute('data-path', '/oauth/http');
  expect(screen.getByTestId('layout')).toHaveAttribute('data-section', '사용 가능한 엔드포인트');
});

it('사용률이 한도에 가까우면 알리고 관련 문서의 요청 한도 절을 강조한다', async () => {
  usageFor = () => usage({ peakUsagePercent: 96 });
  renderScreen();

  expect(await screen.findByText(/이 기간에 요청량 제한의 96%까지 썼습니다/)).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.getByTestId('layout')).toHaveAttribute('data-section', '요청 한도'),
  );
  // 최고 사용률은 기간 전체 값이라 어느 구간인지 모른다. 요청이 가장 많은 막대를 오류색으로 칠하지 않는다.
  const chart = screen.getByRole('img', { name: /구간별 요청 수/ });
  expect(chart.querySelector('.bg-error')).toBeNull();
  expect(chart.querySelector('.bg-strong')).not.toBeNull();
});

it('서버가 첫 페이지보다 많은 클라이언트를 알려 주면 일부만 보인다고 알린다', async () => {
  listTotal = 101;
  renderScreen();

  expect(await screen.findByText(/클라이언트 101개 중 2개만 보입니다/)).toBeInTheDocument();
});

it('클라이언트가 모두 오면 개수 안내를 띄우지 않는다', async () => {
  renderScreen();

  await screen.findByRole('button', { name: /급식 알리미 웹/ });
  expect(screen.queryByText(/개만 보입니다/)).not.toBeInTheDocument();
});

it('집계되지 않은 구간이 있으면 알리고 그 구간 막대를 따로 표시한다', async () => {
  usageFor = () =>
    usage({
      hasFullCoverage: false,
      series: [
        { from: 'a', to: 'b', totalRequests: 10, hasFullCoverage: false },
        { from: 'b', to: 'c', totalRequests: 40, hasFullCoverage: true },
      ],
    });
  renderScreen();

  const section = await screen.findByRole('region', { name: '사용량' });
  expect(await within(section).findByText(/일부 구간이 집계되지 않아/)).toBeInTheDocument();
  const chart = within(section).getByRole('img');
  expect(chart).toHaveAccessibleName(/집계되지 않은 구간은 점선으로 표시합니다/);
  const bars = chart.querySelectorAll('[data-covered]');
  expect(bars[0]).toHaveAttribute('data-covered', 'false');
  expect(bars[0]).toHaveClass('border-dashed');
  expect(bars[1]).toHaveAttribute('data-covered', 'true');
});

it('모든 구간이 집계되었으면 집계 안내를 띄우지 않는다', async () => {
  renderScreen();

  const section = await screen.findByRole('region', { name: '사용량' });
  await within(section).findByText('0.4%');
  expect(within(section).queryByText(/일부 구간이 집계되지 않아/)).not.toBeInTheDocument();
});

it('사용량을 받지 못해도 목록과 상세는 보이고 사용량 자리만 실패를 알린다', async () => {
  usageFor = () => new ApiError({ status: 404, code: 'ERR_BAD_REQUEST', message: 'Not Found' });
  renderScreen();

  expect(await screen.findByText('사용량을 불러오지 못했습니다.')).toBeInTheDocument();
  expect(screen.getByRole('region', { name: '급식 알리미 웹' })).toBeInTheDocument();
});

it('기간을 바꾸면 그 기간 사용량을 받고, 받는 동안 이전 기간 값을 바쁨으로 표시한다', async () => {
  const getDefault = get.getMockImplementation()!;
  let resolveWeek = () => {};
  get.mockImplementation((url: string) =>
    url.endsWith('period=7d')
      ? new Promise((resolve) => {
          resolveWeek = () =>
            resolve(
              ok(
                usage({
                  period: '7d',
                  bucketSize: '1d',
                  errorRatePercent: 1.2,
                  series: [
                    {
                      from: '2026-12-19T00:00:00Z',
                      to: '2026-12-20T00:00:00Z',
                      totalRequests: 10,
                      hasFullCoverage: true,
                    },
                    {
                      from: '2026-12-20T00:00:00Z',
                      to: '2026-12-21T00:00:00Z',
                      totalRequests: 40,
                      hasFullCoverage: true,
                    },
                  ],
                }),
              ),
            );
        })
      : getDefault(url),
  );
  renderScreen();
  await screen.findByText('0.4%');
  const section = screen.getByRole('region', { name: '사용량' });
  expect(section).toHaveAttribute('aria-busy', 'false');

  fireEvent.click(screen.getByRole('button', { name: '7일' }));

  await waitFor(() =>
    expect(get).toHaveBeenCalledWith(`/v1/clients/${clients[0]!.id}/usage?period=7d`),
  );
  expect(screen.getByRole('button', { name: '7일' })).toHaveAttribute('aria-pressed', 'true');
  expect(section).toHaveAttribute('aria-busy', 'true');
  expect(within(section).getByText('0.4%')).toBeInTheDocument();

  resolveWeek();
  expect(await within(section).findByText('1.2%')).toBeInTheDocument();
  expect(section).toHaveAttribute('aria-busy', 'false');
});

it('빈 폼을 제출하면 입력 오류를 보여 주고 만들지 않는다', async () => {
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '추가' }));

  const dialog = await screen.findByRole('dialog', { name: '클라이언트 만들기' });
  expect(screen.getByTestId('layout')).toHaveAttribute('data-section', '사용 가능한 엔드포인트');
  fireEvent.click(within(dialog).getByRole('button', { name: '만들기' }));

  expect(
    await within(dialog).findByText('클라이언트 이름을 입력하세요', { selector: 'span' }),
  ).toBeInTheDocument();
  expect(within(dialog).getByText('서비스 이름을 입력하세요')).toBeInTheDocument();
  expect(
    within(dialog).getByText('http:// 또는 https://로 시작하는 주소를 입력하세요'),
  ).toBeInTheDocument();
  expect(within(dialog).getByText('권한 범위를 하나 이상 고르세요')).toBeInTheDocument();
  expect(post).not.toHaveBeenCalled();
});

it('클라이언트를 만들면 시크릿을 한 번 보여 주고 새 클라이언트를 고른다', async () => {
  const created = {
    clientId: 'new-client-id',
    clientSecret: 'c4f839e2-5747-4a55-83c8-a9c583d7b905',
    clientName: '새 클라이언트',
    serviceName: '새 서비스',
    redirectUrls: ['https://new.app/cb', 'http://localhost:3000/cb'],
    scopes: ['app-2:meal-alert:read'],
  };
  post.mockImplementation(async () => {
    list = [
      ...clients,
      {
        id: created.clientId,
        clientName: created.clientName,
        serviceName: created.serviceName,
        redirectUrl: created.redirectUrls,
        scopes: created.scopes,
      },
    ];
    return ok(created);
  });
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '추가' }));
  const dialog = await screen.findByRole('dialog', { name: '클라이언트 만들기' });

  fireEvent.change(within(dialog).getByLabelText('클라이언트 이름'), {
    target: { value: '새 클라이언트' },
  });
  fireEvent.change(within(dialog).getByLabelText('서비스 이름'), {
    target: { value: '새 서비스' },
  });
  fireEvent.change(within(dialog).getByLabelText('리다이렉트 URL 1'), {
    target: { value: 'https://new.app/cb' },
  });
  fireEvent.click(within(dialog).getByRole('button', { name: '리다이렉트 URL 추가' }));
  fireEvent.change(within(dialog).getByLabelText('리다이렉트 URL 2'), {
    target: { value: 'http://localhost:3000/cb' },
  });
  fireEvent.click(await within(dialog).findByRole('checkbox', { name: '내 알림 설정 읽기' }));
  fireEvent.click(within(dialog).getByRole('button', { name: '만들기' }));

  const done = await screen.findByRole('dialog', { name: '클라이언트를 만들었습니다' });
  expect(post).toHaveBeenCalledWith('/v1/clients', {
    clientName: '새 클라이언트',
    serviceName: '새 서비스',
    redirectUrls: ['https://new.app/cb', 'http://localhost:3000/cb'],
    scopes: ['app-2:meal-alert:read'],
  });
  expect(within(done).getByText(created.clientSecret)).toBeInTheDocument();
  expect(within(done).getByText(/클라이언트 시크릿은 다시 볼 수 없습니다/)).toBeInTheDocument();
  expect(screen.getByTestId('layout')).toHaveAttribute('data-section', '보안');

  // 시크릿을 복사하기 전에 ESC로 실수로 닫지 않게 한다.
  fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
  expect(screen.getByRole('dialog', { name: '클라이언트를 만들었습니다' })).toBeInTheDocument();

  fireEvent.click(within(done).getByRole('button', { name: '확인' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(await screen.findByRole('region', { name: '새 클라이언트' })).toBeInTheDocument();
});

it('첫 목록 조회가 끝나기 전에 만들어도 새 클라이언트가 목록에 나온다', async () => {
  // 첫 조회는 만들기 전 빈 목록을 들고 만들기 성공 뒤에 도착한다.
  let resolveFirst: (value: unknown) => void = () => {};
  const firstList = new Promise((resolve) => (resolveFirst = resolve));
  const defaultGet = get.getMockImplementation()!;
  get.mockImplementationOnce(async (url: string) => {
    if (url !== '/v1/clients/my') return defaultGet(url);
    await firstList;
    return ok({ totalPages: 1, totalElements: 0, clients: [] });
  });
  list = [];
  post.mockImplementation(async () => {
    list = [{ ...clients[0]!, id: 'new-client-id', clientName: '새 클라이언트' }];
    return ok({ clientId: 'new-client-id', clientSecret: 'secret', clientName: '새 클라이언트' });
  });
  renderScreen();

  fireEvent.click(screen.getByRole('button', { name: '추가' }));
  const dialog = await screen.findByRole('dialog', { name: '클라이언트 만들기' });
  fireEvent.change(within(dialog).getByLabelText('클라이언트 이름'), {
    target: { value: '새 클라이언트' },
  });
  fireEvent.change(within(dialog).getByLabelText('서비스 이름'), { target: { value: '서비스' } });
  fireEvent.change(within(dialog).getByLabelText('리다이렉트 URL 1'), {
    target: { value: 'https://new.app/cb' },
  });
  fireEvent.click(await within(dialog).findByRole('checkbox', { name: /내 정보 읽기/ }));
  fireEvent.click(within(dialog).getByRole('button', { name: '만들기' }));
  const done = await screen.findByRole('dialog', { name: '클라이언트를 만들었습니다' });
  resolveFirst(undefined);
  fireEvent.click(within(done).getByRole('button', { name: '확인' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  const listPanel = screen.getByRole('region', { name: 'OAuth 클라이언트' });
  expect(await within(listPanel).findByText('새 클라이언트')).toBeInTheDocument();
  expect(within(listPanel).queryByText('클라이언트가 없습니다')).not.toBeInTheDocument();
});

it('만들기에 실패하면 토스트로 알리고 폼을 남긴다', async () => {
  post.mockRejectedValue(new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: 'x' }));
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '추가' }));
  const dialog = await screen.findByRole('dialog', { name: '클라이언트 만들기' });
  fireEvent.change(within(dialog).getByLabelText('클라이언트 이름'), { target: { value: 'a' } });
  fireEvent.change(within(dialog).getByLabelText('서비스 이름'), { target: { value: 'b' } });
  fireEvent.change(within(dialog).getByLabelText('리다이렉트 URL 1'), {
    target: { value: 'https://a.app/cb' },
  });
  fireEvent.click(await within(dialog).findByRole('checkbox', { name: '내 정보 읽기' }));
  fireEvent.click(within(dialog).getByRole('button', { name: '만들기' }));

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('클라이언트를 만들지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    }),
  );
  expect(screen.getByRole('dialog', { name: '클라이언트 만들기' })).toBeInTheDocument();
});

it('수정에서 바뀐 내용이 없으면 요청하지 않고 알린다', async () => {
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '수정' }));
  const dialog = await screen.findByRole('dialog', { name: '클라이언트 수정' });

  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }));

  await waitFor(() =>
    expect(toast).toHaveBeenCalledWith('바뀐 내용이 없습니다', expect.anything()),
  );
  expect(patch).not.toHaveBeenCalled();
});

it('수정하면 바뀐 필드만 보낸다', async () => {
  patch.mockResolvedValue(ok(clients[0]));
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '수정' }));
  const dialog = await screen.findByRole('dialog', { name: '클라이언트 수정' });

  fireEvent.change(within(dialog).getByLabelText('서비스 이름'), {
    target: { value: '급식 알리미 2' },
  });
  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }));

  await waitFor(() =>
    expect(patch).toHaveBeenCalledWith(`/v1/clients/${clients[0]!.id}`, {
      serviceName: '급식 알리미 2',
    }),
  );
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
});

it('리다이렉트 URL이 없는 클라이언트도 다른 필드만 바꿔 저장할 수 있다', async () => {
  list = [{ ...clients[0]!, redirectUrl: [] }];
  patch.mockResolvedValue(ok(list[0]));
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '수정' }));
  const dialog = await screen.findByRole('dialog', { name: '클라이언트 수정' });

  expect(within(dialog).queryByRole('textbox', { name: /리다이렉트 URL/ })).not.toBeInTheDocument();
  fireEvent.change(within(dialog).getByLabelText('클라이언트 이름'), {
    target: { value: '새 이름' },
  });
  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }));

  await waitFor(() =>
    expect(patch).toHaveBeenCalledWith(`/v1/clients/${clients[0]!.id}`, {
      clientName: '새 이름',
    }),
  );
});

it('사용 가능한 목록에서 빠진 기존 권한을 보여 주고 해제해 저장할 수 있다', async () => {
  // 애플리케이션에서 app-1:before가 app-1:email_read로 바뀌었지만 클라이언트에는 예전 값이 남았다.
  list = [{ ...clients[0]!, scopes: ['app-1:self_read', 'app-1:before'] }];
  patch.mockResolvedValue(ok(list[0]));
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '수정' }));
  const dialog = await screen.findByRole('dialog', { name: '클라이언트 수정' });

  const unavailable = await within(dialog).findByRole('region', { name: '제공하지 않는 권한' });
  const stale = within(unavailable).getByRole('checkbox');
  expect(stale).toBeChecked();

  fireEvent.click(stale);
  fireEvent.click(within(dialog).getByRole('checkbox', { name: /이메일 읽기/ }));
  // 해제해도 줄은 남아 다시 고를 수 있다.
  expect(within(unavailable).getByRole('checkbox')).not.toBeChecked();
  fireEvent.click(within(dialog).getByRole('button', { name: '저장' }));

  await waitFor(() =>
    expect(patch).toHaveBeenCalledWith(`/v1/clients/${clients[0]!.id}`, {
      scopes: ['app-1:self_read', 'app-1:email_read'],
    }),
  );
});

it('삭제를 확인하면 지우고 알린다', async () => {
  del.mockImplementation(async () => {
    list = clients.slice(1);
    return { status: '200 OK', code: 200, message: 'Client를 성공적으로 삭제했습니다.' };
  });
  renderScreen();
  fireEvent.click(
    await within(await screen.findByRole('region', { name: '급식 알리미 웹' })).findByRole(
      'button',
      { name: '삭제' },
    ),
  );

  const confirm = await screen.findByRole('alertdialog', {
    name: "'급식 알리미 웹'을 삭제할까요?",
  });
  fireEvent.click(within(confirm).getByRole('button', { name: '삭제' }));

  await waitFor(() =>
    expect(toast).toHaveBeenCalledWith('삭제했습니다', {
      description: "'급식 알리미 웹' 클라이언트를 지웠습니다.",
      icon: expect.anything(),
    }),
  );
  expect(del).toHaveBeenCalledWith(`/v1/clients/${clients[0]!.id}`);
  expect(await screen.findByRole('region', { name: '동아리 출결' })).toBeInTheDocument();
});
