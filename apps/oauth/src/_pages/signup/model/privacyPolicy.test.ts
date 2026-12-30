import { expect, it } from 'vitest';

import { PRIVACY_POLICY } from './privacyPolicy';

// 「개인정보 보호법」 제30조제1항과 시행령 제31조제1항이 정한 기재 사항 중 DataGSM에 해당하는 것이다.
it.each([
  '처리 목적',
  '동의를 받아 처리하는 항목',
  '동의 없이 처리하는 항목',
  '처리 및 보유 기간',
  '파기 절차와 방법',
  '제3자 제공',
  '처리 위탁',
  '국외 이전',
  '안전성 확보 조치',
  '쿠키',
  '이용자의 권리와 행사 방법',
  '개인정보 보호 담당 부서',
])('처리방침에 법정 기재 사항 "%s"이 있다', (name) => {
  expect(PRIVACY_POLICY.sections.some(({ title }) => title.endsWith(`. ${name}`))).toBe(true);
});
