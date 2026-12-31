import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import type { Student } from '@/entities/student';

import { ColumnResetScreen } from './ColumnResetScreen';

const { get, post } = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, post }));
vi.mock('next/navigation', () => ({ useRouter: () => router }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const student = (id: number, name: string, studentNumber: number | null): Student => ({
  id,
  name,
  sex: 'MAN',
  email: `s${id}@gsm.hs.kr`,
  grade: 2,
  classNum: 1,
  number: id,
  studentNumber,
  major: 'SW_DEVELOPMENT',
  specialty: null,
  role: 'GENERAL_STUDENT',
  dormitoryFloor: 3,
  dormitoryRoom: 315,
  majorClub: { id: 1, name: '더모먼트' },
  autonomousClub: null,
  githubId: null,
  githubUrl: null,
});

const students = [
  student(1, '김유찬', 2107),
  student(2, '강태현', 2101),
  student(3, '윤서아', null),
];

const renderScreen = async () => {
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ColumnResetScreen />
    </QueryClientProvider>,
  );
  await screen.findByRole('checkbox', { name: '김유찬' });
};

const check = (name: string) => fireEvent.click(screen.getByRole('checkbox', { name }));
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const selectedPanel = () => screen.getByRole('region', { name: '컬럼 초기화' });

const openConfirm = async () => {
  await renderScreen();
  check('김유찬');
  check('윤서아');
  click('다음');
  await screen.findByRole('dialog', { name: '컬럼 초기화' });
  check('자율동아리');
  check('전공동아리');
  click('초기화');

  return screen.findByRole('dialog', {
    name: '학생 2명의 전공동아리·자율동아리를 초기화할까요?',
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  get.mockImplementation((_url: string, { params }: { params: { name?: string } }) => {
    const found = students.filter(({ name }) => name.includes(params.name ?? ''));
    return Promise.resolve({
      status: '200 OK',
      code: 200,
      message: 'OK',
      data: { totalPages: 1, totalElements: found.length, students: found },
    });
  });
  post.mockResolvedValue(undefined);
});

it('학생과 비울 정보를 고르고 확인하면 요청을 한 번 보내고 학생 관리로 돌아가 알린다', async () => {
  await openConfirm();
  expect(screen.getByText(/선택한 학생은 최대 1시간 안에 로그아웃됩니다/)).toBeInTheDocument();
  click('초기화');
  // 응답을 기다리는 동안과 화면이 넘어가는 동안 다시 누를 수 없다.
  await waitFor(() => expect(screen.getByRole('button', { name: '초기화' })).toBeDisabled());
  click('초기화');

  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/students'));
  expect(post).toHaveBeenCalledExactlyOnceWith(
    '/v1/students/data-edit-requests',
    { studentIds: [1, 3], fields: ['MAJOR_CLUB', 'AUTONOMOUS_CLUB'] },
    { timeout: 60_000 },
  );
  expect(toast).toHaveBeenCalledWith('학생 2명의 정보를 초기화했습니다');
  expect(screen.getByRole('button', { name: '초기화' })).toBeDisabled();
});

it('고른 학생을 오른쪽에 보여 주고, 고르기 전에는 다음으로 갈 수 없다', async () => {
  await renderScreen();
  expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  expect(within(selectedPanel()).getByText('0명')).toBeInTheDocument();

  check('김유찬');
  check('윤서아');
  expect(within(selectedPanel()).getByText('2명')).toBeInTheDocument();
  expect(within(selectedPanel()).getByRole('row', { name: '2107 김유찬' })).toBeInTheDocument();
  expect(within(selectedPanel()).getByRole('row', { name: '— 윤서아' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
});

it('재학생만 고르도록 재학 여부 필터를 두지 않는다', async () => {
  await renderScreen();

  expect(screen.getByRole('combobox', { name: '구분' })).toBeInTheDocument();
  expect(screen.queryByRole('combobox', { name: '재학 여부' })).not.toBeInTheDocument();
  const { params } = get.mock.lastCall![1];
  expect(params.includeGraduates).toBeUndefined();
  expect(params.includeWithdrawn).toBeUndefined();
});

it('검색어를 바꿔도 고른 학생이 남는다', async () => {
  await renderScreen();
  check('김유찬');
  fireEvent.change(screen.getByRole('textbox', { name: '학생 이름' }), {
    target: { value: '강태현' },
  });
  await waitFor(() =>
    expect(screen.queryByRole('checkbox', { name: '김유찬' })).not.toBeInTheDocument(),
  );
  check('강태현');

  expect(within(selectedPanel()).getByText('2명')).toBeInTheDocument();
  expect(within(selectedPanel()).getByText('김유찬')).toBeInTheDocument();
});

it('왼쪽 목록에 없는 학생도 오른쪽 칸에서 뺄 수 있다', async () => {
  await renderScreen();
  check('김유찬');
  check('강태현');
  fireEvent.change(screen.getByRole('textbox', { name: '학생 이름' }), {
    target: { value: '강태현' },
  });
  await waitFor(() =>
    expect(screen.queryByRole('checkbox', { name: '김유찬' })).not.toBeInTheDocument(),
  );

  click('김유찬 빼기');
  expect(within(selectedPanel()).getByText('1명')).toBeInTheDocument();
  expect(within(selectedPanel()).queryByText('김유찬')).not.toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: '강태현' })).toBeChecked();

  click('강태현 빼기');
  expect(screen.getByRole('checkbox', { name: '강태현' })).not.toBeChecked();
  expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
});

it('비울 정보를 고르기 전에는 초기화를 누를 수 없고, 이전으로 가도 고른 것이 남는다', async () => {
  await renderScreen();
  check('김유찬');
  click('다음');
  await screen.findByRole('dialog', { name: '컬럼 초기화' });
  expect(screen.getByRole('button', { name: '초기화' })).toBeDisabled();

  check('학번');
  click('초기화');
  await screen.findByRole('dialog', { name: '학생 1명의 학번을 초기화할까요?' });
  click('이전');
  await screen.findByRole('dialog', { name: '컬럼 초기화' });
  expect(screen.getByRole('checkbox', { name: '학번' })).toBeChecked();

  click('이전');
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(screen.getByRole('checkbox', { name: '김유찬' })).toBeChecked();
  expect(post).not.toHaveBeenCalled();
});

it('실패하면 알리고 확인 단계에 남아 다시 보낼 수 있다', async () => {
  post.mockRejectedValueOnce(
    new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '서버 오류' }),
  );
  await openConfirm();
  const listRequests = get.mock.calls.length;
  click('초기화');

  await waitFor(() =>
    expect(toast.error).toHaveBeenCalledWith('학생 정보를 초기화하지 못했습니다', {
      description: '잠시 뒤 다시 시도하세요.',
    }),
  );
  expect(router.replace).not.toHaveBeenCalled();
  // 서버에서는 처리됐을 수 있어 목록을 다시 받는다.
  await waitFor(() => expect(get.mock.calls.length).toBeGreaterThan(listRequests));

  await waitFor(() => expect(screen.getByRole('button', { name: '초기화' })).toBeEnabled());
  click('초기화');
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/students'));
  expect(post).toHaveBeenCalledTimes(2);
});

it('취소와 닫기는 학생 관리로 돌아간다', async () => {
  await renderScreen();
  expect(screen.getByRole('link', { name: '취소' })).toHaveAttribute('href', '/students');
  expect(screen.getByRole('link', { name: '닫기' })).toHaveAttribute('href', '/students');

  check('김유찬');
  click('다음');
  await screen.findByRole('dialog', { name: '컬럼 초기화' });
  click('닫기');
  expect(router.push).toHaveBeenCalledWith('/students');
});
