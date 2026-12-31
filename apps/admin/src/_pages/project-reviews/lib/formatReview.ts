import type { ProjectReview, ReviewKind } from '../model/types';

// 서버 날짜는 시간대 없는 문자열("2026-11-18T14:02:00")이다.
// Date로 바꾸면 브라우저 시간대가 끼어들 수 있어 적힌 숫자를 그대로 잘라 쓴다.
const getDateParts = (dateTime: string) => dateTime.slice(0, 10).split('-').map(Number);

// 예: 11월 18일
export const formatReviewDate = (dateTime: string): string => {
  const [, month, day] = getDateParts(dateTime);

  return `${month}월 ${day}일`;
};

// 예: 2026년 11월 18일 14:02
export const formatReviewDateTime = (dateTime: string): string => {
  const [year] = getDateParts(dateTime);

  return `${year}년 ${formatReviewDate(dateTime)} ${dateTime.slice(11, 16)}`;
};

export const getReviewKind = (review: ProjectReview): ReviewKind => {
  if (review.group === 'deletion') return 'delete';

  return review.request.originalProjectId === null ? 'create' : 'update';
};

export const getReviewName = (review: ProjectReview): string =>
  review.group === 'deletion' ? review.request.projectName : review.request.name;
