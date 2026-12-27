import { describe, expect, it } from 'vitest';

import type { Project, Student } from '../model/types';
import { diffProject } from './diffProject';

const student = (id: number, name: string): Student => ({
  id,
  name,
  email: `s${id}@gsm.hs.kr`,
  studentNumber: 2100 + id,
  major: 'AI',
});

const original: Project = {
  id: 1,
  status: 'ACTIVE',
  endYear: null,
  name: '급식 알리미',
  description: '급식을 알려 준다',
  startYear: 2025,
  categories: ['TEAM', 'CLUB'],
  iconUrl: 'https://cdn.example.com/icons/a.png',
  iconKey: 'icons/a.png',
  deploymentUrl: 'https://meal.example.com',
  club: { id: 1, name: '더모먼트' },
  participants: [student(1, '김하나'), student(2, '이두리')],
  repositories: ['https://github.com/a/web', 'https://github.com/a/server'],
  techStacks: ['React', 'Kotlin'],
};

describe('diffProject', () => {
  it('목록 값의 순서와 아이콘 주소만 다르면 바뀐 것으로 보지 않는다', () => {
    expect(
      diffProject(original, {
        ...original,
        categories: ['CLUB', 'TEAM'],
        participants: [student(2, '이두리'), student(1, '김하나')],
        repositories: [...original.repositories].reverse(),
        techStacks: ['Kotlin', 'React'],
        iconUrl: 'https://cdn2.example.com/icons/a.png',
      }),
    ).toEqual([]);
  });

  it('바뀐 항목을 정한 순서와 이름으로 돌려준다', () => {
    expect(
      diffProject(original, {
        name: '급식 알리미 2',
        description: '급식과 간식을 알려 준다',
        startYear: 2026,
        categories: ['TEAM', 'IDEA_FESTIVAL'],
        iconUrl: 'https://cdn.example.com/icons/b.png',
        iconKey: 'icons/b.png',
        deploymentUrl: 'https://meal2.example.com',
        club: { id: 2, name: '다른 동아리' },
        participants: [student(1, '김하나')],
        repositories: ['https://github.com/a/web'],
        techStacks: ['React', 'Kotlin', 'Redis'],
      }),
    ).toEqual([
      { label: '이름', before: '급식 알리미', after: '급식 알리미 2' },
      { label: '설명', before: '급식을 알려 준다', after: '급식과 간식을 알려 준다' },
      { label: '시작 연도', before: '2025', after: '2026' },
      {
        label: '카테고리',
        before: '팀 프로젝트, 동아리 프로젝트',
        after: '팀 프로젝트, 아이디어페스티벌',
      },
      { label: '동아리', before: '더모먼트', after: '다른 동아리' },
      {
        label: '사이트 주소',
        before: 'https://meal.example.com',
        after: 'https://meal2.example.com',
      },
      {
        label: '저장소',
        before: 'https://github.com/a/web, https://github.com/a/server',
        after: 'https://github.com/a/web',
      },
      { label: '기술 스택', before: 'React, Kotlin', after: 'React, Kotlin, Redis' },
      { label: '참여자', before: '김하나, 이두리', after: '김하나' },
      { label: '아이콘', before: '지금 아이콘', after: '새 아이콘' },
    ]);
  });

  it('지운 값은 빈 값 문구로 적는다', () => {
    expect(
      diffProject(original, {
        ...original,
        categories: [],
        iconUrl: null,
        iconKey: null,
        deploymentUrl: null,
        club: null,
        participants: [],
        repositories: [],
        techStacks: [],
      }).map(({ label, after }) => [label, after]),
    ).toEqual([
      ['카테고리', '입력하지 않음'],
      ['동아리', '무소속'],
      ['사이트 주소', '입력하지 않음'],
      ['저장소', '입력하지 않음'],
      ['기술 스택', '입력하지 않음'],
      ['참여자', '입력하지 않음'],
      ['아이콘', '없음'],
    ]);
  });

  it('없던 아이콘을 넣으면 없음에서 새 아이콘으로 적는다', () => {
    expect(diffProject({ ...original, iconUrl: null, iconKey: null }, original)).toEqual([
      { label: '아이콘', before: '없음', after: '새 아이콘' },
    ]);
  });

  it('이름이 같아도 다른 학생이면 참여자가 바뀐 것이다', () => {
    const changes = diffProject(original, {
      ...original,
      participants: [student(1, '김하나'), student(3, '이두리')],
    });

    expect(changes.map(({ label }) => label)).toEqual(['참여자']);
  });
});
