import { ApiError } from '@datagsm/core/shared/api';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { type Student, studentQueries } from '@/entities/student';

import { StudentFormDialog } from './StudentFormDialog';

const { get, post, put, patch } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
}));
const toast = vi.hoisted(() => Object.assign(vi.fn(), { error: vi.fn() }));

vi.mock('@/shared/api', () => ({ get, post, put, patch }));
vi.mock('@datagsm/core/shared/ui/toast', () => ({ toast }));

const ok = <T,>(data: T) => ({ status: '200 OK', code: 200, message: 'OK', data });

const student: Student = {
  id: 7,
  name: '김유찬',
  sex: 'MAN',
  email: 's25008@gsm.hs.kr',
  grade: 2,
  classNum: 1,
  number: 7,
  studentNumber: 2107,
  major: 'SW_DEVELOPMENT',
  specialty: '백엔드',
  role: 'GENERAL_STUDENT',
  dormitoryFloor: 3,
  dormitoryRoom: 315,
  // 운영 중인 동아리 목록에 없는(폐지된) 동아리다.
  majorClub: { id: 9, name: '옛동아리' },
  autonomousClub: { id: 2, name: '그순간' },
  githubId: 'octocat',
  githubUrl: 'https://github.com/octocat',
};

const graduate: Student = {
  ...student,
  role: 'GRADUATE',
  grade: null,
  classNum: null,
  number: null,
  studentNumber: null,
  major: null,
  dormitoryFloor: null,
  dormitoryRoom: null,
  majorClub: null,
  autonomousClub: null,
};

const clubs = [
  { id: 1, name: '더모먼트', type: 'MAJOR_CLUB', status: 'ACTIVE' },
  { id: 2, name: '그순간', type: 'AUTONOMOUS_CLUB', status: 'ACTIVE' },
];

const serverError = new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '오류' });

const conflict = (message: string) =>
  new ApiError({ status: 409, code: 'ERR_BAD_REQUEST', message });
const PARTLY_SAVED = /재학생으로는 바뀌었지만 학번 등 나머지 정보는 저장되지 않았습니다/;

const onClose = vi.fn();
const onCreated = vi.fn();
const onSaved = vi.fn();

// 저장 직전에 다시 받는 학생. 따로 정하지 않으면 창을 연 학생과 같다.
let latest: Student | undefined;
const getStudents = vi.fn();
const getClubs = vi.fn();

const renderDialog = (editing?: Student) => {
  latest ??= editing;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidate = vi.spyOn(client, 'invalidateQueries');

  const { unmount } = render(
    <QueryClientProvider client={client}>
      <StudentFormDialog
        student={editing}
        onClose={onClose}
        onCreated={onCreated}
        onSaved={onSaved}
      />
    </QueryClientProvider>,
  );

  return { invalidate, unmount };
};

const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const waitForClubs = () => waitFor(() => expect(screen.getByLabelText('전공동아리')).toBeEnabled());

const fillRequired = () => {
  change('이름', '오지후');
  change('이메일', 's26022@gsm.hs.kr');
  change('성별', 'WOMAN');
  change('구분', 'GENERAL_STUDENT');
  change('학번', '1305');
};

beforeEach(() => {
  vi.resetAllMocks();
  latest = undefined;
  getClubs.mockResolvedValue(ok({ totalPages: 1, totalElements: clubs.length, clubs }));
  getStudents.mockImplementation(() =>
    Promise.resolve(ok({ totalPages: 1, totalElements: 1, students: latest ? [latest] : [] })),
  );
  get.mockImplementation((url: string, config: unknown) =>
    url === '/v1/students' ? getStudents(config) : getClubs(),
  );
  post.mockResolvedValue(ok(student));
  put.mockResolvedValue(ok(student));
  patch.mockResolvedValue(undefined);
});

it('필수 칸을 모두 채우면 추가할 수 있고, 추가한 학생을 넘긴다', async () => {
  const { invalidate } = renderDialog();
  await waitForClubs();
  expect(screen.getByRole('button', { name: '추가' })).toBeDisabled();
  expect(screen.queryByRole('option', { name: '졸업생' })).not.toBeInTheDocument();

  fillRequired();
  expect(screen.getByLabelText('학과')).toHaveValue('스마트IoT과');
  change('전공동아리', '1');
  click('추가');

  await waitFor(() => expect(onCreated).toHaveBeenCalledWith(student));
  expect(post).toHaveBeenCalledWith('/v1/students', {
    name: '오지후',
    email: 's26022@gsm.hs.kr',
    sex: 'WOMAN',
    role: 'GENERAL_STUDENT',
    grade: 1,
    classNum: 3,
    number: 5,
    dormitoryRoomNumber: null,
    majorClubId: 1,
    autonomousClubId: null,
  });
  expect(invalidate).toHaveBeenCalledWith({ queryKey: studentQueries.lists() });
});

it('형식이 틀리면 버튼은 켜 두고, 누른 뒤 칸 아래에 알린다', async () => {
  renderDialog();
  fillRequired();
  change('학번', '4101');
  click('추가');

  expect(await screen.findByRole('alert')).toHaveTextContent('1~3학년, 1~4반, 1~18번');
  expect(post).not.toHaveBeenCalled();
});

it.each([
  ['이미 존재하는 이메일입니다.', '이메일'],
  ['이미 존재하는 학번입니다.', '학번'],
])('409 "%s"는 %s 칸 아래에 보여 준다', async (message, label) => {
  post.mockRejectedValue(new ApiError({ status: 409, code: 'ERR_BAD_REQUEST', message }));
  renderDialog();
  fillRequired();
  click('추가');

  expect(await screen.findByRole('alert')).toHaveTextContent(message);
  expect(screen.getByLabelText(label)).toHaveAttribute('aria-invalid', 'true');
  expect(toast.error).not.toHaveBeenCalled();
});

it('재학생 수정은 PUT만 보내고 폐지된 동아리와 화면에 없는 값을 남긴다', async () => {
  renderDialog(student);
  await waitForClubs();
  expect(screen.getByLabelText('전공동아리')).toHaveDisplayValue('옛동아리');

  change('구분', 'STUDENT_COUNCIL');
  click('저장');

  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(put).toHaveBeenCalledWith(
    '/v1/students/7',
    expect.objectContaining({
      role: 'STUDENT_COUNCIL',
      dormitoryRoomNumber: 315,
      majorClubId: 9,
      autonomousClubId: 2,
      specialty: '백엔드',
      githubId: 'octocat',
    }),
  );
  expect(patch).not.toHaveBeenCalled();
});

it('창을 연 뒤 바뀐 값은 남기고 고친 칸만 덮어쓴다', async () => {
  latest = { ...student, githubId: 'new-id', specialty: '인프라', autonomousClub: null };
  renderDialog(student);
  await waitForClubs();
  change('기숙사 호실', '401');
  click('저장');

  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(getStudents).toHaveBeenCalledWith({
    params: expect.objectContaining({
      studentId: 7,
      includeGraduates: true,
      includeWithdrawn: true,
    }),
  });
  expect(put.mock.lastCall?.[1]).toMatchObject({
    dormitoryRoomNumber: 401,
    majorClubId: 9,
    autonomousClubId: null,
    specialty: '인프라',
    githubId: 'new-id',
  });
});

it.each([
  ['학번이 지워졌으면', { ...student, studentNumber: null }],
  ['졸업했으면', graduate],
])('창을 연 뒤 %s 보내지 않고 알린다', async (_case, changed) => {
  latest = changed;
  renderDialog(student);
  change('기숙사 호실', '401');
  click('저장');

  expect(await screen.findByText(/^그 사이 학생 정보가 바뀌어/)).toBeInTheDocument();
  expect(put).not.toHaveBeenCalled();
  expect(patch).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});

it('저장 직전 조회에 실패하면 구분도 바꾸지 않고 멈춘다', async () => {
  getStudents.mockRejectedValueOnce(serverError);
  renderDialog(graduate);
  change('구분', 'GENERAL_STUDENT');
  change('학번', '3101');
  click('저장');

  expect(await screen.findByText(/^학생 정보를 저장하지 못했습니다/)).toBeInTheDocument();
  expect(screen.queryByText(PARTLY_SAVED)).not.toBeInTheDocument();
  expect(patch).not.toHaveBeenCalled();
  expect(put).not.toHaveBeenCalled();
});

it('동아리를 불러오지 못하면 칸을 막고, 저장해도 지금 동아리를 남긴다', async () => {
  getClubs.mockRejectedValue(serverError);
  renderDialog(student);
  expect(await screen.findByRole('button', { name: '다시 시도' })).toBeInTheDocument();
  expect(screen.getByLabelText('자율동아리')).toBeDisabled();
  expect(screen.getByLabelText('자율동아리')).toHaveDisplayValue('그순간');

  change('이름', '김유진');
  click('저장');

  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(put.mock.lastCall?.[1]).toMatchObject({
    name: '김유진',
    majorClubId: 9,
    autonomousClubId: 2,
  });
});

it('바뀐 내용이 없으면 보내지 않고 알린다', async () => {
  renderDialog(student);
  click('저장');

  await waitFor(() =>
    expect(toast).toHaveBeenCalledWith('바뀐 내용이 없습니다', expect.anything()),
  );
  expect(put).not.toHaveBeenCalled();
});

it('졸업생으로 바꾸면 확인을 받은 뒤 구분만 보낸다', async () => {
  renderDialog(student);
  await waitForClubs();
  change('학번', '');
  change('구분', 'GRADUATE');
  expect(screen.getByLabelText('이름')).toBeDisabled();
  click('저장');

  expect(screen.getByRole('alertdialog')).toHaveTextContent('김유찬 학생을 졸업생으로 바꿀까요?');
  expect(screen.getByRole('alertdialog')).toHaveTextContent(/전공, .*동아리 부장이면 부장 지정도/);
  expect(patch).not.toHaveBeenCalled();

  click('이전');
  expect(screen.getByLabelText('구분')).toHaveValue('GRADUATE');
  expect(screen.getByLabelText('이름')).toHaveValue('김유찬');

  click('저장');
  click('바꾸기');
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(patch).toHaveBeenCalledExactlyOnceWith('/v1/students/7/status', { status: 'GRADUATE' });
  expect(put).not.toHaveBeenCalled();
});

it('졸업생을 그대로 저장하면 보내지 않고, 자퇴생으로는 확인 없이 바꾼다', async () => {
  renderDialog(graduate);
  click('저장');
  expect(toast).toHaveBeenCalledWith('바뀐 내용이 없습니다', expect.anything());
  expect(patch).not.toHaveBeenCalled();

  change('구분', 'WITHDRAWN');
  click('저장');
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(patch).toHaveBeenCalledWith('/v1/students/7/status', { status: 'WITHDRAWN' });
  expect(put).not.toHaveBeenCalled();
});

it('졸업생을 재학생으로 되돌리다 PUT만 실패하면 목록을 다시 받고, 다시 저장할 때 PUT만 보낸다', async () => {
  put.mockRejectedValueOnce(serverError);
  const { invalidate } = renderDialog(graduate);
  change('구분', 'GENERAL_STUDENT');
  await waitForClubs();
  expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
  change('학번', '3101');
  click('저장');

  expect(await screen.findByText(PARTLY_SAVED)).toBeInTheDocument();
  expect(
    screen.getByText('학생 정보를 저장하지 못했습니다. 잠시 뒤 다시 시도하세요.'),
  ).toBeInTheDocument();
  expect(patch).toHaveBeenCalledWith('/v1/students/7/status', { status: 'GENERAL_STUDENT' });
  expect(patch.mock.invocationCallOrder[0]).toBeLessThan(put.mock.invocationCallOrder[0]!);
  expect(invalidate).toHaveBeenCalledWith({ queryKey: studentQueries.lists() });
  expect(onSaved).not.toHaveBeenCalled();

  await waitFor(() => expect(screen.getByRole('button', { name: '저장' })).toBeEnabled());
  click('저장');
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(patch).toHaveBeenCalledTimes(1);
  expect(put).toHaveBeenCalledTimes(2);
});

it('이미 쓰는 학번으로 되돌리면 구분만 바뀌었다고 알리고, 닫았다 다시 열어도 PUT만으로 저장한다', async () => {
  put.mockRejectedValueOnce(conflict('이미 존재하는 학번입니다.'));
  const { unmount } = renderDialog(graduate);
  change('구분', 'GENERAL_STUDENT');
  change('학번', '3101');
  click('저장');

  expect(await screen.findByText(PARTLY_SAVED)).toBeInTheDocument();
  expect(screen.getByText('이미 존재하는 학번입니다.')).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole('button', { name: '취소' })).toBeEnabled());
  click('취소');
  expect(onClose).toHaveBeenCalled();
  unmount();

  // 목록을 다시 받으면 학번이 없는 재학생으로 온다.
  latest = { ...graduate, role: 'GENERAL_STUDENT' };
  renderDialog(latest);
  expect(screen.queryByText(PARTLY_SAVED)).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();
  change('학번', '3102');
  click('저장');
  await waitFor(() => expect(onSaved).toHaveBeenCalled());
  expect(patch).toHaveBeenCalledTimes(1);
  expect(put).toHaveBeenLastCalledWith(
    '/v1/students/7',
    expect.objectContaining({ grade: 3, classNum: 1, number: 2, role: 'GENERAL_STUDENT' }),
  );
});

it('구분을 바꾸는 요청부터 실패하면 일부만 저장됐다고 알리지 않는다', async () => {
  patch.mockRejectedValueOnce(serverError);
  renderDialog(graduate);
  change('구분', 'GENERAL_STUDENT');
  change('학번', '3101');
  click('저장');

  expect(await screen.findByText(/^학생 정보를 저장하지 못했습니다/)).toBeInTheDocument();
  expect(screen.queryByText(PARTLY_SAVED)).not.toBeInTheDocument();
  expect(put).not.toHaveBeenCalled();
});

it('칸을 알 수 없는 서버 오류는 창 안에 보여 주고, 다시 보내면 지운다', async () => {
  post.mockRejectedValueOnce(conflict('지금은 추가할 수 없습니다.'));
  const { invalidate } = renderDialog();
  fillRequired();
  click('추가');

  const message = await screen.findByText('지금은 추가할 수 없습니다.');
  expect(message.closest('[role="alert"]')).toBeInTheDocument();
  // 응답만 받지 못한 실패일 수 있어 목록도 다시 받는다.
  expect(invalidate).toHaveBeenCalledWith({ queryKey: studentQueries.lists() });
  expect(toast.error).not.toHaveBeenCalled();

  await waitFor(() => expect(screen.getByRole('button', { name: '추가' })).toBeEnabled());
  click('추가');
  await waitFor(() => expect(onCreated).toHaveBeenCalled());
  expect(screen.queryByText('지금은 추가할 수 없습니다.')).not.toBeInTheDocument();
});

it('졸업·자퇴로 바꾸지 못하면 확인 창 안에 알린다', async () => {
  patch.mockRejectedValueOnce(serverError);
  renderDialog(student);
  change('구분', 'WITHDRAWN');
  click('저장');
  click('바꾸기');

  expect(await screen.findByText(/^학생 정보를 저장하지 못했습니다/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '바꾸기' })).toBeInTheDocument();
  expect(onSaved).not.toHaveBeenCalled();
});
