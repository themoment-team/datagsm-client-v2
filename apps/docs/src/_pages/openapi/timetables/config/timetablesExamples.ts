import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:128564)의 코드 블록이다. 줄바꿈과 들여쓰기는 Figma를 따른다.
// 응답은 서버 TimetableInfoResDto의 모든 필드로 채웠고 학교·교육청 코드는 openapi application.yml 기본값에 맞췄다.
// 기간 조회 블록은 v1(api/http/neis/timetables)을 옮겨 더했다.
export const TIMETABLES_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/neis/timetables?grade=2&classNum=3&date=2025-12-15" \\',
      '  -H "X-API-KEY: <API 키>"',
    ].join('\n'),
  },
  {
    title: '응답 · 200',
    code: [
      '{',
      '  "status": "200 OK",',
      '  "code": 200,',
      '  "message": "OK",',
      '  "data": {',
      '    "timetables": [',
      '      {',
      '        "timetableId": "7380292_20251215_2_3_1",',
      '        "schoolCode": "7380292",',
      '        "schoolName": "광주소프트웨어마이스터고등학교",',
      '        "officeCode": "F10",',
      '        "officeName": "광주광역시교육청",',
      '        "timetableDate": "2025-12-15",',
      '        "academicYear": "2025",',
      '        "semester": "2",',
      '        "grade": 2,',
      '        "classNum": 3,',
      '        "period": 1,',
      '        "subject": "자료구조"',
      '      }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
  {
    title: '기간 조회 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/neis/timetables?grade=2&classNum=3&fromDate=2025-12-01&toDate=2025-12-31" \\',
      '  -H "X-API-KEY: <API 키>"',
    ].join('\n'),
  },
];
