import { expect, it } from 'vitest';

import { searchDocs } from './searchDocs';

it('제목이나 문서 목록 경로에 검색어가 들어간 문서를 찾는다(대소문자 무시)', () => {
  expect(searchDocs('pkce')).toContain('/oauth/pkce');
  // '학생 데이터 OpenAPI'는 제목에, '학생 이벤트 페이로드'도 제목에 '학생'이 있다.
  expect(searchDocs('학생')).toEqual(
    expect.arrayContaining(['/api/http/student', '/event/payloads/student']),
  );
});

it('빈 검색어는 아무것도 찾지 않는다', () => {
  expect(searchDocs('  ')).toEqual([]);
});
