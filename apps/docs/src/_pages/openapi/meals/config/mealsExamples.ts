import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:128060)의 코드 블록이다. 줄바꿈과 들여쓰기는 Figma를 따른다.
// 응답 필드 이름(menu → mealMenu)과 학교·교육청 코드는 서버 MealInfoResDto와 openapi application.yml 기본값에 맞췄고,
// 기간 조회 블록은 v1(api/http/neis/meals)을 옮겨 더했다.
export const MEALS_EXAMPLES: DocsExample[] = [
  {
    title: '요청 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/neis/meals?date=2025-12-15" \\',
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
      '    "meals": [',
      '      {',
      '        "mealId": "7380292_20251215_2",',
      '        "schoolCode": "7380292",',
      '        "schoolName": "광주소프트웨어마이스터고등학교",',
      '        "officeCode": "F10",',
      '        "officeName": "광주광역시교육청",',
      '        "mealDate": "2025-12-15",',
      '        "mealType": "LUNCH",',
      '        "mealMenu": ["현미밥", "미역국", "제육볶음 (5.6.10.13.)"],',
      '        "mealAllergyInfo": ["5", "6", "10", "13"],',
      '        "mealCalories": "650.8 Kcal",',
      '        "originInfo": "쌀 : 국내산\\n돼지고기 : 국내산",',
      '        "nutritionInfo": "탄수화물(g) : 90.0\\n단백질(g) : 25.0",',
      '        "mealServeCount": 450',
      '      }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
  {
    title: '기간 조회 · cURL',
    code: [
      'curl -X GET "https://openapi.datagsm.kr/v1/neis/meals?fromDate=2025-12-01&toDate=2025-12-31" \\',
      '  -H "X-API-KEY: <API 키>"',
    ].join('\n'),
  },
];
