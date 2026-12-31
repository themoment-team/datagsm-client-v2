import { expect, it } from 'vitest';

import { REJECT_REASON_MAX_LENGTH, RejectReasonSchema } from './rejectReasonSchema';

const getMessage = (reason: string) =>
  RejectReasonSchema.safeParse({ reason }).error?.issues[0]?.message;

it('앞뒤 공백을 뗀 사유를 돌려준다', () => {
  expect(RejectReasonSchema.parse({ reason: '  저장소가 비공개입니다.  ' })).toEqual({
    reason: '저장소가 비공개입니다.',
  });
});

it.each(['', '   '])('비었거나 공백뿐인 사유(%j)는 받지 않는다', (reason) => {
  expect(getMessage(reason)).toBe('거절 사유를 입력하세요');
});

it('공백을 뗀 길이로 500자까지 받는다', () => {
  const longest = '가'.repeat(REJECT_REASON_MAX_LENGTH);

  expect(getMessage(` ${longest} `)).toBeUndefined();
  expect(getMessage(`${longest}가`)).toBe('거절 사유는 500자까지 쓸 수 있습니다');
});
