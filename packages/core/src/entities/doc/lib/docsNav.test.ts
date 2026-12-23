import { describe, expect, it } from 'vitest';

import type { DocsNavItem } from '../model/docsNav';
import {
  filterDocsNav,
  getActiveDocsNavGroupKeys,
  getDocsNavNeighbors,
  getDocsNavTrail,
} from './docsNav';

const NAV: DocsNavItem[] = [
  { label: '시작하기', children: [{ label: '개요', href: '/' }] },
  {
    label: 'OpenAPI',
    children: [
      { label: '개요', href: '/api' },
      {
        label: 'HTTP',
        children: [
          { label: '학생 데이터 OpenAPI', href: '/api/http/student' },
          { label: '동아리 데이터 OpenAPI', href: '/api/http/club' },
        ],
      },
    ],
  },
  {
    label: 'OAuth',
    children: [{ label: 'HTTP', children: [{ label: '토큰', href: '/oauth/t' }] }],
  },
];

describe('getActiveDocsNavGroupKeys', () => {
  it('지금 페이지를 담은 묶음을 바깥부터 모두 돌려준다', () => {
    expect(getActiveDocsNavGroupKeys(NAV, '/api/http/club')).toEqual(['OpenAPI', 'OpenAPI/HTTP']);
  });

  it('목록에 없는 페이지면 빈 배열이다', () => {
    expect(getActiveDocsNavGroupKeys(NAV, '/nope')).toEqual([]);
  });
});

describe('filterDocsNav', () => {
  it('맞는 아래 줄만 남기고 비는 묶음은 지운다', () => {
    expect(filterDocsNav(NAV, '학생')).toEqual([
      {
        label: 'OpenAPI',
        children: [
          {
            label: 'HTTP',
            children: [{ label: '학생 데이터 OpenAPI', href: '/api/http/student' }],
          },
        ],
      },
    ]);
  });

  it('묶음 이름이 맞으면 묶음을 통째로 남기고 대소문자를 가리지 않는다', () => {
    expect(filterDocsNav(NAV, 'openapi')).toEqual([NAV[1]]);
  });

  it('검색어가 비었거나 공백뿐이면 목록을 그대로 돌려준다', () => {
    expect(filterDocsNav(NAV, '  ')).toBe(NAV);
  });
});

describe('getDocsNavTrail', () => {
  it('바깥 묶음부터 페이지 이름까지 돌려준다', () => {
    expect(getDocsNavTrail(NAV, '/api/http/club')).toEqual([
      'OpenAPI',
      'HTTP',
      '동아리 데이터 OpenAPI',
    ]);
  });

  it('목록에 없는 페이지면 빈 배열이다', () => {
    expect(getDocsNavTrail(NAV, '/nope')).toEqual([]);
  });
});

describe('묶음 자신의 페이지', () => {
  const GROUP_PAGE_NAV: DocsNavItem[] = [
    {
      label: 'OpenAPI',
      children: [{ label: 'HTTP', href: '/api/http', children: [{ label: '학생', href: '/s' }] }],
    },
  ];

  it('묶음 페이지에서는 그 묶음까지 펼치고 이동 경로는 묶음 이름에서 끝난다', () => {
    expect(getActiveDocsNavGroupKeys(GROUP_PAGE_NAV, '/api/http')).toEqual([
      'OpenAPI',
      'OpenAPI/HTTP',
    ]);
    expect(getDocsNavTrail(GROUP_PAGE_NAV, '/api/http')).toEqual(['OpenAPI', 'HTTP']);
  });
});

describe('getDocsNavNeighbors', () => {
  const GROUPED: DocsNavItem[] = [
    { label: '시작하기', children: [{ label: '개요', href: '/' }] },
    {
      label: 'OpenAPI',
      children: [
        { label: '개요', href: '/api' },
        {
          label: 'HTTP',
          href: '/api/http',
          children: [{ label: '학생 데이터', href: '/api/http/student' }],
        },
      ],
    },
  ];

  it('묶음 경계를 넘어 목록 순서대로 앞뒤 페이지를 돌려준다', () => {
    expect(getDocsNavNeighbors(GROUPED, '/')).toEqual({
      prev: undefined,
      next: { label: '개요', href: '/api' },
    });
    expect(getDocsNavNeighbors(GROUPED, '/api')).toEqual({
      prev: { label: '개요', href: '/' },
      next: { label: 'HTTP', href: '/api/http' },
    });
  });

  it('묶음 자신의 페이지는 그 아래 줄보다 앞이다', () => {
    expect(getDocsNavNeighbors(GROUPED, '/api/http/student')).toEqual({
      prev: { label: 'HTTP', href: '/api/http' },
      next: undefined,
    });
  });

  it('목록에 없는 페이지면 앞뒤가 없다', () => {
    expect(getDocsNavNeighbors(GROUPED, '/missing')).toEqual({});
  });
});
