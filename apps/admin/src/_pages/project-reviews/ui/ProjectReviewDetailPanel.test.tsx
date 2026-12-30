import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  Project,
  ProjectContent,
  ProjectDeletionRequest,
  ProjectEditRequest,
  ProjectReview,
  ReviewTarget,
  Student,
} from '../model/types';
import { ProjectReviewDetailPanel } from './ProjectReviewDetailPanel';

const { getDetail, getProject, getRequester } = vi.hoisted(() => ({
  getDetail: vi.fn(),
  getProject: vi.fn(),
  getRequester: vi.fn(),
}));

vi.mock('../api/projectReviewQueries', () => ({
  projectReviewQueries: {
    detail: (target: ReviewTarget) => ({
      queryKey: ['detail', target.group, target.id],
      queryFn: () => getDetail(target),
    }),
    project: (id: number) => ({ queryKey: ['project', id], queryFn: () => getProject(id) }),
    requester: (id: number) => ({ queryKey: ['requester', id], queryFn: () => getRequester(id) }),
  },
}));

const student: Student = {
  id: 7,
  name: '김학생',
  email: 's25001@gsm.hs.kr',
  studentNumber: 2101,
  major: 'SW_DEVELOPMENT',
};

const content: ProjectContent = {
  name: 'GSM 버스',
  description: '버스 도착 시간을 보여 줍니다.',
  startYear: 2024,
  categories: ['TEAM', 'CLUB'],
  iconUrl: null,
  iconKey: null,
  deploymentUrl: 'https://bus.example.com',
  club: { id: 1, name: '더모먼트' },
  participants: [{ ...student, id: 8, name: '이참여', studentNumber: 3105, major: 'AI' }],
  repositories: ['https://github.com/example/bus'],
  techStacks: ['Kotlin', 'Next.js'],
};

const project: Project = { ...content, id: 30, status: 'ACTIVE', endYear: null };

const edit = (overrides: Partial<ProjectEditRequest> = {}): ProjectReview => ({
  group: 'edit',
  request: {
    ...content,
    id: 1,
    originalProjectId: null,
    requestedBy: student,
    requestStatus: 'PENDING',
    rejectReason: null,
    requestedAt: '2026-11-18T14:02:00',
    processedAt: null,
    ...overrides,
  },
});

const deletion = (overrides: Partial<ProjectDeletionRequest> = {}): ProjectReview => ({
  group: 'deletion',
  request: {
    id: 1,
    projectId: 30,
    projectName: '기숙사 점호',
    requestedById: 7,
    requestStatus: 'PENDING',
    rejectReason: null,
    requestedAt: '2026-11-17T18:40:00',
    processedAt: null,
    ...overrides,
  },
});

const onAccept = vi.fn();
const onReject = vi.fn();

const createClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

const renderPanel = (group: ReviewTarget['group'] = 'edit', queryClient = createClient()) =>
  render(
    <QueryClientProvider client={queryClient}>
      <ProjectReviewDetailPanel target={{ group, id: 1 }} onAccept={onAccept} onReject={onReject} />
    </QueryClientProvider>,
  );

const renderReview = async (review: ProjectReview) => {
  getDetail.mockResolvedValue(review);
  const view = renderPanel(review.group);
  await screen.findByRole('heading', { level: 2 });
  return view;
};

const section = (name: string) => screen.findByRole('region', { name });
// '항목' 칸의 글자로 줄을 찾는다.
const row = (container: HTMLElement, label: string) =>
  within(container).getByRole('cell', { name: label }).closest('tr')!;

beforeEach(() => {
  vi.resetAllMocks();
  getProject.mockResolvedValue(project);
  getRequester.mockResolvedValue(student);
});

describe('신규 신청', () => {
  it('신청 정보와 신청 내용을 보여 주고 프로젝트를 따로 부르지 않는다', async () => {
    await renderReview(edit());

    const panel = screen.getByRole('region', { name: 'GSM 버스' });
    expect(within(panel).getByText('신규')).toBeInTheDocument();
    expect(within(panel).getByText('심사 대기')).toBeInTheDocument();
    expect(row(panel, '신청자')).toHaveTextContent('김학생소프트웨어개발과 · 2101');
    expect(row(panel, '이메일')).toHaveTextContent('s25001@gsm.hs.kr');
    expect(row(panel, '신청일')).toHaveTextContent('2026년 11월 18일 14:02');
    expect(within(panel).queryByText('처리일')).not.toBeInTheDocument();

    const body = await section('신청 내용');
    expect(row(body, '시작 연도')).toHaveTextContent('2024');
    expect(row(body, '카테고리')).toHaveTextContent('팀 프로젝트동아리 프로젝트');
    expect(row(body, '동아리')).toHaveTextContent('더모먼트');
    expect(within(body).queryByText('운영 상태')).not.toBeInTheDocument();

    const link = within(body).getByRole('link', { name: 'https://bus.example.com' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    expect(await section('설명')).toHaveTextContent('버스 도착 시간을 보여 줍니다.');
    expect(await section('저장소')).toHaveTextContent('1개');
    expect(await section('기술 스택')).toHaveTextContent('2개');
    expect(
      within(await section('참여자')).getByRole('row', { name: '3105 이참여 인공지능과' }),
    ).toBeInTheDocument();
    expect(getProject).not.toHaveBeenCalled();
    expect(getRequester).not.toHaveBeenCalled();
  });

  it('빈 값은 입력하지 않음, 동아리가 없으면 무소속으로 보여 준다', async () => {
    await renderReview(
      edit({
        requestedBy: { ...student, studentNumber: null, major: null },
        description: '',
        categories: [],
        deploymentUrl: null,
        club: null,
        participants: [],
        repositories: [],
        techStacks: [],
      }),
    );

    expect(row(screen.getByRole('region', { name: 'GSM 버스' }), '신청자')).toHaveTextContent(
      /^신청자김학생$/,
    );
    const body = await section('신청 내용');
    expect(row(body, '카테고리')).toHaveTextContent('입력하지 않음');
    expect(row(body, '사이트 주소')).toHaveTextContent('입력하지 않음');
    expect(row(body, '동아리')).toHaveTextContent('무소속');
    for (const name of ['설명', '저장소', '기술 스택', '참여자']) {
      expect(await section(name)).toHaveTextContent(`${name}입력하지 않음`);
    }
  });

  it('http(s)가 아닌 주소는 링크로 만들지 않는다', async () => {
    await renderReview(
      edit({
        deploymentUrl: 'javascript:alert(1)',
        repositories: ['javascript:alert(2)', 'github.com/example/bus', 'http://git.example.com/a'],
      }),
    );

    expect(screen.getByText('javascript:alert(1)')).toBeInTheDocument();
    expect(screen.getByText('javascript:alert(2)')).toBeInTheDocument();
    expect(screen.getByText('github.com/example/bus')).toBeInTheDocument();
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'http://git.example.com/a',
    ]);
  });

  it('거절과 승인을 누르면 받은 신청을 넘긴다', async () => {
    const review = edit();
    await renderReview(review);

    fireEvent.click(screen.getByRole('button', { name: '거절' }));
    expect(onReject).toHaveBeenCalledWith(review);
    expect(onAccept).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '승인' }));
    expect(onAccept).toHaveBeenCalledWith(review);
  });
});

describe('수정 신청', () => {
  const update = (overrides: Partial<ProjectEditRequest> = {}) =>
    edit({ originalProjectId: 30, name: 'GSM 버스 2', techStacks: ['Kotlin'], ...overrides });

  it('종료된 프로젝트면 바꾼 뒤 내용에 등록된 종료 연도를 보여 준다', async () => {
    getProject.mockResolvedValue({ ...project, status: 'ENDED', endYear: 2025 });
    await renderReview(update());

    const body = await section('바꾼 뒤 내용');
    await waitFor(() => expect(row(body, '운영 상태')).toHaveTextContent('종료'));
    expect(row(body, '종료 연도')).toHaveTextContent('2025');
  });

  it('지금 프로젝트와 비교한 표와 바꾼 뒤 내용을 보여 준다', async () => {
    await renderReview(update());

    const table = within(await section('바뀐 항목'));
    expect(await table.findByRole('row', { name: '이름 GSM 버스 GSM 버스 2' })).toBeInTheDocument();
    expect(
      table.getByRole('row', { name: '기술 스택 Kotlin, Next.js Kotlin' }),
    ).toBeInTheDocument();
    expect(table.getByText('2개')).toBeInTheDocument();
    expect(row(await section('바꾼 뒤 내용'), '운영 상태')).toHaveTextContent('운영 중');
    expect(getProject).toHaveBeenCalledWith(30);
  });

  it('비교 표에서 비운 값은 입력하지 않음으로 적는다', async () => {
    await renderReview(edit({ originalProjectId: 30, techStacks: [] }));

    expect(
      await within(await section('바뀐 항목')).findByRole('row', {
        name: '기술 스택 Kotlin, Next.js 입력하지 않음',
      }),
    ).toBeInTheDocument();
  });

  it('바뀐 항목이 없으면 표 대신 알린다', async () => {
    await renderReview(edit({ originalProjectId: 30 }));

    const changes = within(await section('바뀐 항목'));
    expect(await changes.findByText('바뀐 항목이 없습니다.')).toBeInTheDocument();
    expect(changes.getByText('0개')).toBeInTheDocument();
    expect(changes.queryByRole('table')).not.toBeInTheDocument();
  });

  it('지금 프로젝트를 불러오지 못하면 알리고 다시 시도할 수 있다', async () => {
    getProject.mockRejectedValueOnce(new Error('failed'));
    await renderReview(update());

    const changes = within(await section('바뀐 항목'));
    fireEvent.click(await changes.findByRole('button', { name: '다시 시도' }));
    // 비교하지 못해도 바꾼 뒤 내용과 심사 버튼은 남는다.
    expect(await section('바꾼 뒤 내용')).toHaveTextContent('더모먼트');
    expect(screen.getByRole('button', { name: '승인' })).toBeEnabled();

    expect(
      await within(await section('바뀐 항목')).findByRole('row', {
        name: '이름 GSM 버스 GSM 버스 2',
      }),
    ).toBeInTheDocument();
  });

  it('지금 프로젝트가 없으면 비교할 수 없다고 알린다', async () => {
    getProject.mockResolvedValue(null);
    await renderReview(update());

    expect(await screen.findByText(/지금 프로젝트를 찾지 못해/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '다시 시도' })).not.toBeInTheDocument();
    expect(await section('바꾼 뒤 내용')).not.toHaveTextContent('운영 상태');
  });

  it('승인된 신청은 비교 표와 버튼이 없고 처리일이 있다', async () => {
    await renderReview(update({ requestStatus: 'ACCEPTED', processedAt: '2026-11-19T09:30:00' }));

    expect(await screen.findByText('운영 중')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: '2026년 11월 19일 09:30' })).toBeInTheDocument();
    expect(screen.queryByText('바뀐 항목')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('거절된 신청은 사유와 비교 표를 보여 주고 버튼이 없다', async () => {
    await renderReview(
      update({
        requestStatus: 'REJECTED',
        rejectReason: '저장소 주소가 열리지 않습니다.',
        processedAt: '2026-11-19T09:30:00',
      }),
    );

    expect(screen.getByText('거절 사유: 저장소 주소가 열리지 않습니다.')).toBeInTheDocument();
    expect(await within(await section('바뀐 항목')).findByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('삭제 신청', () => {
  const published: Project = {
    ...project,
    status: 'ENDED',
    endYear: 2025,
    iconUrl: 'https://cdn.example.com/icon.png',
  };

  it('경고, 신청자, 지금 공개된 내용, 원본 아이콘을 보여 준다', async () => {
    getProject.mockResolvedValue(published);
    const { container } = await renderReview(deletion());

    expect(
      screen.getByText('승인하면 공개 목록과 OpenAPI에서 빠집니다. 신청 이력도 함께 정리됩니다.'),
    ).toBeInTheDocument();
    expect(await screen.findByText('소프트웨어개발과 · 2101')).toBeInTheDocument();
    expect(getRequester).toHaveBeenCalledWith(7);

    await screen.findByRole('cell', { name: '운영 상태' });
    const body = await section('지금 공개된 내용');
    expect(row(body, '운영 상태')).toHaveTextContent('종료');
    expect(row(body, '종료 연도')).toHaveTextContent('2025');
    expect(container.querySelector('h2 img')).toHaveAttribute('src', published.iconUrl);

    fireEvent.click(screen.getByRole('button', { name: '삭제 승인' }));
    expect(onAccept).toHaveBeenCalledWith(deletion());
  });

  it.each([
    ['찾지 못하면', () => getRequester.mockResolvedValue(null), '신청자를 찾지 못했습니다'],
    [
      '불러오지 못하면',
      () => getRequester.mockRejectedValue(new Error('failed')),
      '신청자를 불러오지 못했습니다',
    ],
  ])('신청자를 %s 알리고 심사는 막지 않는다', async (_case, arrange, message) => {
    arrange();
    await renderReview(deletion());

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '삭제 승인' })).toBeEnabled();
  });

  it('신청한 뒤 이름이 바뀌었으면 지금 이름을 제목으로 쓰고 신청할 때 이름도 보여 준다', async () => {
    getProject.mockResolvedValue({ ...published, name: '기숙사 점호 2' });
    await renderReview(deletion());

    const panel = await screen.findByRole('region', { name: '기숙사 점호 2' });
    expect(row(panel, '신청할 때 이름')).toHaveTextContent('기숙사 점호');
  });

  it('이름이 그대로면 신청할 때 이름을 따로 적지 않는다', async () => {
    getProject.mockResolvedValue({ ...published, name: '기숙사 점호' });
    await renderReview(deletion());

    expect(await screen.findByRole('cell', { name: '운영 상태' })).toBeInTheDocument();
    expect(screen.queryByText('신청할 때 이름')).not.toBeInTheDocument();
  });

  it('지금 공개된 내용을 불러오지 못하면 다시 시도할 수 있다', async () => {
    getProject.mockRejectedValueOnce(new Error('failed'));
    await renderReview(deletion());

    fireEvent.click(await screen.findByRole('button', { name: '다시 시도' }));

    expect(await screen.findByRole('cell', { name: '운영 상태' })).toBeInTheDocument();
  });

  it('승인된 삭제는 공개된 내용을 숨기고 프로젝트를 부르지 않는다', async () => {
    await renderReview(deletion({ requestStatus: 'ACCEPTED', processedAt: '2026-11-18T09:30:00' }));

    expect(await screen.findByText('소프트웨어개발과 · 2101')).toBeInTheDocument();
    expect(screen.queryByText('지금 공개된 내용')).not.toBeInTheDocument();
    expect(screen.queryByText(/승인하면 공개 목록/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(getProject).not.toHaveBeenCalled();
  });
});

describe('상세 불러오기', () => {
  it('보는 동안 다시 신청돼 내용이 바뀌면 알린다', async () => {
    const queryClient = createClient();
    getDetail.mockResolvedValue(edit());
    renderPanel('edit', queryClient);
    await screen.findByRole('heading', { level: 2, name: 'GSM 버스' });
    expect(screen.queryByText(/보는 동안/)).not.toBeInTheDocument();

    getDetail.mockResolvedValue(edit({ name: '새 버스', requestedAt: '2026-11-18T15:30:00' }));
    await act(() => queryClient.refetchQueries({ queryKey: ['detail'] }));

    expect(await screen.findByRole('heading', { level: 2, name: '새 버스' })).toBeInTheDocument();
    expect(screen.getByText(/보는 동안 학생이 다시 신청해/)).toBeInTheDocument();
  });

  it('불러오는 중이라고 알린다', () => {
    getDetail.mockReturnValue(new Promise(() => {}));
    renderPanel();

    const panel = screen.getByRole('region', { name: '신청 상세' });
    expect(within(panel).getByRole('status')).toHaveTextContent('신청 상세를 불러오는 중입니다.');
  });

  it('실패하면 알리고 다시 시도한다', async () => {
    getDetail.mockRejectedValueOnce(new Error('failed')).mockResolvedValue(edit());
    renderPanel();

    expect(await screen.findByText('신청 상세를 불러오지 못했습니다')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '승인' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByRole('heading', { level: 2, name: 'GSM 버스' })).toBeInTheDocument();
    await waitFor(() => expect(getDetail).toHaveBeenCalledTimes(2));
  });
});
