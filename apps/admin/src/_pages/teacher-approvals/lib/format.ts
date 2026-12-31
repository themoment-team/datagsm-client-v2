import type { Account } from '@datagsm/core/entities/account';

export const EMPTY_VALUE = '—';

// 선생님 정보가 없는 계정은 이메일로 부른다.
export const getApplicantName = ({ teacher, email }: Account) => teacher?.name ?? email;

// createdAt은 시간대 표시가 없는 한국 시각이다. Date로 바꾸면 브라우저 시간대에 따라 날짜가 달라질 수 있어 글자를 잘라 쓴다.
// '2026-08-02T09:00:00' → '2026.08.02'
export const formatDate = (dateTime: string | null) =>
  dateTime?.slice(0, 10).replaceAll('-', '.') ?? EMPTY_VALUE;

// '2026-08-02T09:00:00' → '2026년 8월 2일'
export const formatLongDate = (dateTime: string | null) => {
  if (dateTime === null) return EMPTY_VALUE;
  const [year, month, day] = dateTime.slice(0, 10).split('-').map(Number);

  return `${year}년 ${month}월 ${day}일`;
};
