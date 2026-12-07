import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:128304)의 코드 블록이다. 줄바꿈과 들여쓰기는 Figma를 따른다.
// 응답 필드 이름(date → scheduleDate)과 scheduleId 형식, 학교·교육청 코드는 서버 ScheduleInfoResDto,
// SyncScheduleServiceImpl, openapi application.yml 기본값에 맞췄고, 기간 조회 블록은 v1(api/http/neis/schedules)을 옮겨 더했다.
export const SCHEDULES_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/neis/schedules?date=2025-12-15" \\',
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
      '    "schedules": [',
      '      {',
      '        "scheduleId": "7380292_20251215_3f9a1c2b7e4d8a06",',
      '        "schoolCode": "7380292",',
      '        "schoolName": "광주소프트웨어마이스터고등학교",',
      '        "officeCode": "F10",',
      '        "officeName": "광주광역시교육청",',
      '        "scheduleDate": "2025-12-15",',
      '        "academicYear": "2025",',
      '        "eventName": "2학기 기말고사",',
      '        "eventContent": null,',
      '        "dayCategory": null,',
      '        "schoolCourseType": "고등학교",',
      '        "dayNightType": "주간",',
      '        "targetGrades": [1, 2, 3]',
      '      }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
  {
    title: '기간 조회 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/neis/schedules?fromDate=2025-12-01&toDate=2025-12-31" \\',
      '  -H "X-API-KEY: <API 키>"',
    ].join('\n'),
  },
];
