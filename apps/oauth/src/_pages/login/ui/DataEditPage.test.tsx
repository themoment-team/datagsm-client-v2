import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ComponentProps } from 'react';
import { expect, it, vi } from 'vitest';

import type { DataEditField } from '../model/dataEdit';
import { DataEditPage } from './DataEditPage';

const TEXT_STEP: DataEditField[] = [{ name: 'STUDENT_NUMBER' }, { name: 'DORMITORY_ROOM_NUMBER' }];
const CLUB_STEP: DataEditField[] = [
  {
    name: 'AUTONOMOUS_CLUB',
    options: [
      { value: 0, label: '무소속' },
      { value: 3, label: '자율 동아리' },
    ],
  },
  {
    name: 'MAJOR_CLUB',
    options: [
      { value: 0, label: '무소속' },
      { value: 7, label: '전공 동아리' },
    ],
  },
];

const renderPage = (props: Partial<ComponentProps<typeof DataEditPage>> = {}) => {
  const onSubmit = vi.fn();
  render(
    <DataEditPage
      step={1}
      totalSteps={2}
      fields={TEXT_STEP}
      submitLabel="다음"
      onSubmit={onSubmit}
      {...props}
    />,
  );
  return { onSubmit };
};

const submit = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

it('제목, 단계 배지, 안내 문구, 입력칸, 버튼을 그린다', () => {
  renderPage();

  expect(screen.getByRole('heading', { level: 1, name: '정보 변경' })).toBeInTheDocument();
  expect(screen.getByText('1 / 2')).toBeInTheDocument();
  expect(
    screen.getByText(
      '관리자가 정보 변경을 요청했습니다. 바뀐 정보가 없으면 지금 정보를 그대로 입력하세요.',
    ),
  ).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: '학번' })).toHaveAttribute(
    'placeholder',
    '학번을 입력하세요',
  );
  expect(screen.getByRole('textbox', { name: '기숙사 호실' })).toHaveAttribute(
    'placeholder',
    '기숙사 호실을 입력하세요',
  );
  expect(screen.getByRole('button', { name: '다음' })).toBeInTheDocument();
});

it('단계가 하나면 배지를 그리지 않는다', () => {
  renderPage({ totalSteps: 1 });

  expect(screen.queryByText('1 / 1')).not.toBeInTheDocument();
});

it('이 단계의 항목을 모두 채워야 버튼을 켜고, 하나라도 비우면 다시 막는다', () => {
  renderPage();
  const button = screen.getByRole('button', { name: '다음' });
  expect(button).toBeDisabled();

  fireEvent.change(screen.getByRole('textbox', { name: '학번' }), { target: { value: '2103' } });
  expect(button).toBeDisabled();

  fireEvent.change(screen.getByRole('textbox', { name: '기숙사 호실' }), {
    target: { value: '301' },
  });
  expect(button).toBeEnabled();

  fireEvent.change(screen.getByRole('textbox', { name: '학번' }), { target: { value: '  ' } });
  expect(button).toBeDisabled();
});

it('동아리 단계는 선택칸을 모두 골라야 버튼을 켠다', () => {
  renderPage({ step: 2, fields: CLUB_STEP, submitLabel: '저장' });
  const button = screen.getByRole('button', { name: '저장' });

  fireEvent.change(screen.getByRole('combobox', { name: '자율동아리' }), {
    target: { value: '0' },
  });
  expect(button).toBeDisabled();

  fireEvent.change(screen.getByRole('combobox', { name: '전공동아리' }), {
    target: { value: '0' },
  });
  expect(button).toBeEnabled();
});

it('형식이 틀리면 누른 뒤 칸마다 오류를 보이고 onSubmit을 부르지 않는다', async () => {
  const { onSubmit } = renderPage();

  fireEvent.change(screen.getByRole('textbox', { name: '학번' }), { target: { value: '21' } });
  fireEvent.change(screen.getByRole('textbox', { name: '기숙사 호실' }), {
    target: { value: '1' },
  });
  submit('다음');

  expect(await screen.findByText('학번은 네 자리 숫자입니다')).toBeInTheDocument();
  expect(screen.getByText('호실은 세 자리 숫자입니다')).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

it('값을 채워 제출하면 항목 이름을 키로 onSubmit을 부른다', async () => {
  const { onSubmit } = renderPage();

  fireEvent.change(screen.getByRole('textbox', { name: '학번' }), { target: { value: '2103' } });
  fireEvent.change(screen.getByRole('textbox', { name: '기숙사 호실' }), {
    target: { value: '301' },
  });
  submit('다음');

  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      { STUDENT_NUMBER: '2103', DORMITORY_ROOM_NUMBER: '301' },
      expect.anything(),
    ),
  );
});

it('동아리 단계는 서버가 준 선택지로 선택칸을 그린다', async () => {
  const { onSubmit } = renderPage({ step: 2, fields: CLUB_STEP, submitLabel: '저장' });

  const autonomous = screen.getByRole('combobox', { name: '자율동아리' });
  expect(autonomous).toHaveDisplayValue('자율동아리를 고르세요');
  expect(screen.getByRole('combobox', { name: '전공동아리' })).toHaveDisplayValue(
    '전공동아리를 고르세요',
  );

  fireEvent.change(autonomous, { target: { value: '0' } });
  fireEvent.change(screen.getByRole('combobox', { name: '전공동아리' }), {
    target: { value: '7' },
  });
  submit('저장');

  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      { AUTONOMOUS_CLUB: '0', MAJOR_CLUB: '7' },
      expect.anything(),
    ),
  );
});

it('서버가 거절한 항목 문구를 그 칸에 보인다', () => {
  renderPage({
    defaultValues: { STUDENT_NUMBER: '2103' },
    fieldErrors: { STUDENT_NUMBER: '이미 등록된 학번입니다' },
  });

  expect(screen.getByRole('textbox', { name: '학번' })).toHaveValue('2103');
  expect(screen.getByRole('textbox', { name: '학번' })).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByText('이미 등록된 학번입니다')).toBeInTheDocument();
});

it('저장 중이면 버튼을 막고 문구를 바꾼다', () => {
  renderPage({ submitLabel: '저장', submitting: true });

  expect(screen.getByRole('button', { name: '저장하는 중…' })).toBeDisabled();
});

it('서버가 거절한 항목 문구는 그 칸을 고치면 숨기고, 같은 값으로 되돌리면 다시 보인다', () => {
  renderPage({
    defaultValues: { STUDENT_NUMBER: '2103' },
    fieldErrors: { STUDENT_NUMBER: '이미 등록된 학번입니다' },
  });

  fireEvent.change(screen.getByRole('textbox', { name: '학번' }), { target: { value: '2104' } });
  expect(screen.queryByText('이미 등록된 학번입니다')).not.toBeInTheDocument();

  fireEvent.change(screen.getByRole('textbox', { name: '학번' }), { target: { value: '2103' } });
  expect(screen.getByText('이미 등록된 학번입니다')).toBeInTheDocument();
});
