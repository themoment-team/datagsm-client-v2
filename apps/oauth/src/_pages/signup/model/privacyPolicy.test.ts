import { expect, it } from 'vitest';

import { COLLECTION_CONSENT } from './consentDocuments';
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

// 계정 항목에는 이메일이 들어 있어, '계정'의 기간을 따로 적으면 학생 이메일의 기간이 두 가지로 읽힌다.
it.each([
  { name: '처리방침', document: PRIVACY_POLICY },
  { name: '학생 동의서', document: COLLECTION_CONSENT.STUDENT },
])('학생 이메일의 보유 기간을 한 가지로만 안내한다 ($name)', ({ document }) => {
  const items = document.sections.find(({ title }) => title.endsWith('기간'))?.items ?? [];

  expect(items.filter((item) => /^학생의 .*이메일/.test(item))).toHaveLength(1);
  expect(items.filter((item) => item.startsWith('계정'))).toEqual([]);
});
