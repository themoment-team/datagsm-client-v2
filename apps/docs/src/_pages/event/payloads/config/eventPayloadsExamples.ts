import type { DocsExample } from '@/widgets/docs-page';

// Figma "Pane/예시"(1089:130170)의 코드 블록이 바탕이다.
// Figma 예시는 object에 바뀐 값만("room": "312") 담았지만, 서버(StudentEventObject)는 object에 학생 전체 정보를 담고
// 호실 필드 이름도 dormitory_room(숫자)이라 서버에 맞게 고쳤다. 줄 수를 줄이려고 필드를 몇 개씩 한 줄에 묶었다.
export const EVENT_PAYLOADS_EXAMPLES: DocsExample[] = [
  {
    title: '페이로드 예',
    code: [
      '{',
      '  "id": "evt_3f1c9a2b7d4e4f6a8b0c1d2e3f4a5b6c",',
      '  "event": "student.updated",',
      '  "timestamp": "2026-08-02T09:30:00Z",',
      '  "data": {',
      '    "old": [',
      '      { "index": 0, "object": {',
      '        "student_id": 42, "name": "홍길동",',
      '        "email": "s24080@gsm.hs.kr", "sex": "MAN",',
      '        "grade": 2, "class_num": 1, "number": 5,',
      '        "student_number": 2105,',
      '        "major": "SW_DEVELOPMENT", "specialty": null,',
      '        "role": "GENERAL_STUDENT",',
      '        "dormitory_floor": 3, "dormitory_room": 312,',
      '        "major_club_name": "더모먼트",',
      '        "autonomous_club_name": null, "github_id": "hong"',
      '      } }',
      '    ],',
      '    "new": [',
      '      { "index": 0, "object": {',
      '        "student_id": 42, "name": "홍길동",',
      '        "email": "s24080@gsm.hs.kr", "sex": "MAN",',
      '        "grade": 2, "class_num": 1, "number": 5,',
      '        "student_number": 2105,',
      '        "major": "SW_DEVELOPMENT", "specialty": null,',
      '        "role": "GENERAL_STUDENT",',
      '        "dormitory_floor": 3, "dormitory_room": 315,',
      '        "major_club_name": "더모먼트",',
      '        "autonomous_club_name": null, "github_id": "hong"',
      '      } }',
      '    ]',
      '  }',
      '}',
    ].join('\n'),
  },
];
