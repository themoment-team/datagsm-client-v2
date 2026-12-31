import { describe, expect, it } from 'vitest';

import type { ProjectDeletionRequest, ProjectEditRequest } from '../model/types';
import {
  formatReviewDate,
  formatReviewDateTime,
  getReviewKind,
  getReviewName,
} from './formatReview';

describe('formatReviewDate, formatReviewDateTime', () => {
  // 서버(LocalDateTime)는 초가 0이면 초를 빼고, 소수 초가 있으면 붙여 보낼 수 있다.
  it.each([
    ['2026-11-18T14:02:00', '11월 18일', '2026년 11월 18일 14:02'],
    ['2026-11-18T14:02:31.123456', '11월 18일', '2026년 11월 18일 14:02'],
    ['2026-01-05T00:00', '1월 5일', '2026년 1월 5일 00:00'],
    ['2026-12-31T23:59:59', '12월 31일', '2026년 12월 31일 23:59'],
  ])('%s를 적힌 그대로 보여 준다', (value, date, dateTime) => {
    expect(formatReviewDate(value)).toBe(date);
    expect(formatReviewDateTime(value)).toBe(dateTime);
  });
});

describe('getReviewKind, getReviewName', () => {
  const edit = (originalProjectId: number | null) => ({
    group: 'edit' as const,
    request: { originalProjectId, name: '급식 알리미' } as ProjectEditRequest,
  });
  const deletion = {
    group: 'deletion' as const,
    request: { projectName: '옛 프로젝트' } as ProjectDeletionRequest,
  };

  it('원본 프로젝트가 없으면 신규, 있으면 수정이다', () => {
    expect(getReviewKind(edit(null))).toBe('create');
    expect(getReviewKind(edit(3))).toBe('update');
    expect(getReviewKind(deletion)).toBe('delete');
  });

  it('프로젝트 이름을 꺼낸다', () => {
    expect(getReviewName(edit(null))).toBe('급식 알리미');
    expect(getReviewName(deletion)).toBe('옛 프로젝트');
  });
});
