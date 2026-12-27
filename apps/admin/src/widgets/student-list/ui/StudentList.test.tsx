import { useState } from 'react';

import type { Student } from '@datagsm/core/entities/student';
import { ApiError } from '@datagsm/core/shared/api';
import { useListSelection } from '@datagsm/core/shared/ui/list-table';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { useStudentList } from '../model/useStudentList';
import { StudentList } from './StudentList';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/shared/api', () => ({ get }));

const student = (id: number, overrides: Partial<Student> = {}): Student => ({
  id,
  name: `학생${id}`,
  sex: 'MAN',
  email: `s${id}@gsm.hs.kr`,
  grade: 2,
  classNum: 1,
  number: id,
  studentNumber: 2100 + id,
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

const respond = (students: Student[], totalElements = students.length) => ({
  status: '200 OK',
  code: 200,
  message: 'OK',
  data: { totalPages: 1, totalElements, students },
});

const lastParams = () => get.mock.lastCall?.[1].params;

const SelectScreen = () => {
  const list = useStudentList();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  return <StudentList list={list} selectedId={selectedId} onSelect={setSelectedId} />;
};

const CheckScreen = () => {
  const list = useStudentList();
  const { selected, getCheckboxProps } = useListSelection<Student>({}, list.isPlaceholderData);

  return (
    <>
      <p data-testid="selected">{selected.map(({ name }) => name).join()}</p>
      <StudentList list={list} getCheckboxProps={getCheckboxProps} />
    </>
  );
};

const renderScreen = (ui: React.ReactNode) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      {ui}
    </QueryClientProvider>,
  );

const select = (name: string, value: string) =>
  fireEvent.change(screen.getByRole('combobox', { name }), { target: { value } });

beforeEach(() => {
  get.mockReset();
  get.mockResolvedValue(respond([student(1), student(2)]));
});

it('학번순 첫 쪽을 요청해 학생을 보여 주고, 줄을 누르면 고른 줄로 표시한다', async () => {
  renderScreen(<SelectScreen />);

  const row = await screen.findByRole('button', { name: '학생2' });
  expect(get).toHaveBeenCalledWith('/v1/students', {
    params: expect.objectContaining({ page: 0, size: 17, sortBy: 'STUDENT_NUMBER' }),
  });
  expect(screen.getAllByText('소프트웨어개발과')).toHaveLength(2);
  expect(screen.getAllByText('315호')).toHaveLength(2);

  fireEvent.click(row);
  expect(row).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
});

it('학번·학과·호실이 비어 있으면 줄표를 보여 준다', async () => {
  get.mockResolvedValue(
    respond([
      student(1, { studentNumber: null, major: null, dormitoryRoom: null, majorClub: null }),
    ]),
  );
  renderScreen(<SelectScreen />);

  await screen.findByRole('button', { name: '학생1' });
  expect(screen.getAllByText('—')).toHaveLength(5);
});

it('필터를 고르면 그 값으로 첫 쪽을 다시 요청한다', async () => {
  get.mockResolvedValue(respond([student(1)], 40));
  renderScreen(<SelectScreen />);
  await screen.findByRole('button', { name: '학생1' });

  fireEvent.click(screen.getByRole('button', { name: /^2/ }));
  await waitFor(() => expect(lastParams()).toMatchObject({ page: 1 }));

  select('학년', '2');
  await waitFor(() => expect(lastParams()).toMatchObject({ page: 0, grade: 2 }));

  fireEvent.change(screen.getByRole('textbox', { name: '학생 이름' }), {
    target: { value: '김' },
  });
  await waitFor(() => expect(lastParams()).toMatchObject({ grade: 2, name: '김' }));
});

it('졸업을 고르면 학년·반·구분을 비우고 막는다', async () => {
  renderScreen(<SelectScreen />);
  await screen.findByRole('button', { name: '학생1' });
  select('학년', '2');
  select('재학 여부', 'GRADUATE');

  expect(screen.getByRole('combobox', { name: '학년' })).toBeDisabled();
  expect(screen.getByRole('combobox', { name: '학년' })).toHaveValue('');
  await waitFor(() =>
    expect(lastParams()).toMatchObject({
      grade: undefined,
      role: 'GRADUATE',
      includeGraduates: true,
    }),
  );
});

it('맞는 학생이 없으면 빈 상태를 보여 주고 필터는 남긴다', async () => {
  get.mockResolvedValue(respond([]));
  renderScreen(<SelectScreen />);

  expect(await screen.findByText('조건에 맞는 학생이 없습니다')).toBeInTheDocument();
  expect(screen.getByRole('combobox', { name: '학년' })).toBeEnabled();
});

it('불러오지 못하면 다시 시도할 수 있다', async () => {
  get.mockRejectedValue(new ApiError({ status: 500, code: 'ERR_BAD_RESPONSE', message: '오류' }));
  renderScreen(<SelectScreen />);
  const retry = await screen.findByRole('button', { name: '다시 시도' });

  get.mockResolvedValue(respond([student(1)]));
  fireEvent.click(retry);
  expect(await screen.findByRole('button', { name: '학생1' })).toBeInTheDocument();
});

it('체크박스를 켜면 여러 학생과 지금 쪽 전체를 고를 수 있다', async () => {
  renderScreen(<CheckScreen />);

  fireEvent.click(await screen.findByRole('checkbox', { name: '학생2' }));
  expect(screen.getByTestId('selected')).toHaveTextContent('학생2');

  fireEvent.click(screen.getByRole('checkbox', { name: '전체 선택' }));
  expect(screen.getByTestId('selected')).toHaveTextContent('학생2,학생1');
});
