import type { Student } from '@datagsm/core/entities/student';
import { studentQueries } from '@datagsm/core/entities/student';
import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { StudentsScreen } from './StudentsScreen';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));
// 창과 Excel·졸업 버튼은 각자 테스트가 있다. 여기서는 화면이 콜백을 받아 무엇을 보여 주는지만 확인한다.
vi.mock('./StudentExcelActions', () => ({ StudentExcelActions: () => null }));
vi.mock('./GraduateThirdGradeButton', () => ({ GraduateThirdGradeButton: () => null }));
vi.mock('./StudentCreatedDialog', () => ({
  StudentCreatedDialog: ({ onClose }: { onClose: () => void }) => (
    <button onClick={onClose}>추가 완료 확인</button>
  ),
}));
vi.mock('./StudentFormDialog', () => ({
  StudentFormDialog: ({
    student,
    onCreated,
    onSaved,
  }: {
    student?: Student;
    onCreated: (student: Student) => void;
    onSaved: (saved?: Student) => void;
  }) => (
    <div role="dialog" aria-label={student ? `${student.name} 수정` : '학생 추가'}>
      <button onClick={() => (student ? onSaved(saved) : onCreated(createStudent(99)))}>
        제출
      </button>
    </div>
  ),
}));

const createStudent = (id: number, overrides: Partial<Student> = {}): Student => ({
  id,
  name: `학생${id}`,
  sex: 'MAN',
  email: `s${id}@gsm.hs.kr`,
  grade: 2,
  classNum: 1,
  number: 7,
  studentNumber: 2107,
  major: 'SW_DEVELOPMENT',
  specialty: null,
  role: 'GENERAL_STUDENT',
  dormitoryFloor: 3,
  dormitoryRoom: 315,
  majorClub: { id: 1, name: '더모먼트' },
  autonomousClub: null,
  githubId: null,
  githubUrl: null,
  ...overrides,
});

const respond = (students: Student[]) => ({
  status: '200 OK',
  code: 200,
  message: 'OK',
  data: { totalPages: 1, totalElements: students.length, students },
});

// 목록에 보이는 학생과, 추가한 학생을 이름으로 다시 찾을 때(name을 보냄) 나오는 학생.
let listed: Student[];
let searched: Student[];
// 수정 창이 저장하고 돌려주는 학생.
let saved: Student | undefined;
let queryClient: QueryClient;

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <StudentsScreen />
    </QueryClientProvider>,
  );

const detail = (name: string) => screen.findByRole('region', { name });
const refetchLists = () =>
  act(() => queryClient.invalidateQueries({ queryKey: studentQueries.lists() }));

const createNewStudent = async () => {
  await detail('학생1');
  fireEvent.click(screen.getByRole('button', { name: '추가' }));
  fireEvent.click(screen.getByRole('button', { name: '제출' }));
};

beforeEach(() => {
  vi.clearAllMocks();
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  listed = [createStudent(1), createStudent(2, { role: 'STUDENT_COUNCIL' })];
  searched = [createStudent(99)];
  saved = undefined;
  get.mockImplementation((_url: string, { params }: { params: { name?: string } }) =>
    Promise.resolve(respond(params.name ? searched : listed)),
  );
});

it('첫 학생을 골라 상세를 보여 주고, 다른 줄을 누르면 그 학생으로 바뀐다', async () => {
  renderScreen();
  expect(screen.getByText('학생 정보를 불러오는 중입니다')).toBeInTheDocument();

  const first = await detail('학생1');
  const rows = within(first).getAllByRole('row').slice(1);
  expect(rows.map((row) => row.textContent)).toEqual([
    '학번2107',
    '이메일s1@gsm.hs.kr',
    '성별남',
    '학과소프트웨어개발과',
    '기숙사 호실315호',
    '전공동아리더모먼트',
    '자율동아리—',
    '재학 여부재학',
  ]);
  expect(screen.getByRole('button', { name: '학생1' })).toHaveAttribute('aria-pressed', 'true');

  fireEvent.click(screen.getByRole('button', { name: '학생2' }));
  expect(within(await detail('학생2')).getByText('학생회')).toBeInTheDocument();
});

it('컬럼 초기화는 그 화면으로 가는 링크다', async () => {
  renderScreen();
  await detail('학생1');

  expect(screen.getByRole('link', { name: '컬럼 초기화' })).toHaveAttribute(
    'href',
    '/students/column-reset',
  );
});

it('조건에 맞는 학생이 없거나 불러오지 못하면 상세에 학생이 없다고 알린다', async () => {
  listed = [];
  const { unmount } = renderScreen();
  expect(await screen.findByText('보여 줄 학생이 없습니다')).toBeInTheDocument();
  unmount();

  queryClient.clear();
  get.mockRejectedValue(new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '오류' }));
  renderScreen();
  expect(await screen.findByText('학생을 불러오지 못했습니다')).toBeInTheDocument();
  expect(screen.getByText('보여 줄 학생이 없습니다')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: '수정' })).not.toBeInTheDocument();
});

it('수정을 저장하면 창을 닫고 토스트를 띄운다. 목록에서 빠진 학생은 상세에 남지 않는다', async () => {
  renderScreen();
  fireEvent.click(await screen.findByRole('button', { name: '학생2' }));
  fireEvent.click(screen.getByRole('button', { name: '수정' }));
  expect(screen.getByRole('dialog', { name: '학생2 수정' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '제출' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(toast).toHaveBeenCalledWith('학생 정보를 저장했습니다');

  listed = [createStudent(1)];
  await refetchLists();
  expect(await detail('학생1')).toBeInTheDocument();
  expect(screen.queryByText('s2@gsm.hs.kr')).not.toBeInTheDocument();
});

it('추가한 학생은 지금 쪽에 없어도 상세에 보여 주고, 완료 창을 닫아도 남는다', async () => {
  renderScreen();
  await createNewStudent();

  expect(await detail('학생99')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '추가 완료 확인' }));
  expect(screen.queryByRole('button', { name: '추가 완료 확인' })).not.toBeInTheDocument();
  expect(await detail('학생99')).toBeInTheDocument();
});

it('지금 쪽에 없는 추가한 학생도 다시 받은 최신 값으로 바뀌고, 재학생에서 빠지면 사라진다', async () => {
  renderScreen();
  await createNewStudent();
  await detail('학생99');

  searched = [createStudent(99, { dormitoryRoom: 401 })];
  await refetchLists();
  expect(await screen.findByText('401호')).toBeInTheDocument();

  searched = [];
  await refetchLists();
  expect(await detail('학생1')).toBeInTheDocument();
});

it('지금 쪽에 없는 추가한 학생의 이름을 고쳐도 새 이름으로 찾아 계속 보여 준다', async () => {
  get.mockImplementation((_url: string, { params }: { params: { name?: string } }) =>
    Promise.resolve(
      respond(params.name ? searched.filter(({ name }) => name === params.name) : listed),
    ),
  );
  renderScreen();
  await createNewStudent();
  await detail('학생99');

  saved = createStudent(99, { name: '새이름' });
  searched = [saved];
  fireEvent.click(screen.getByRole('button', { name: '추가 완료 확인' }));
  fireEvent.click(screen.getByRole('button', { name: '수정' }));
  fireEvent.click(screen.getByRole('button', { name: '제출' }));
  await refetchLists();

  expect(await detail('새이름')).toBeInTheDocument();
});

it('추가한 뒤 필터를 바꾸면 목록의 첫 학생으로 돌아간다', async () => {
  renderScreen();
  await createNewStudent();
  await detail('학생99');

  fireEvent.change(screen.getByRole('combobox', { name: '학년' }), { target: { value: '2' } });
  await waitFor(() => expect(screen.getByRole('region', { name: '학생1' })).toBeInTheDocument());
});
