import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { get } from '@/shared/api';

import { projectReviewQueries } from './projectReviewQueries';

vi.mock('@/shared/api', () => ({ get: vi.fn() }));

const getMock = vi.mocked(get);
const respond = (data: unknown) => getMock.mockResolvedValueOnce({ data });

let queryClient: QueryClient;

beforeEach(() => {
  getMock.mockReset();
  queryClient = new QueryClient();
});

describe('list', () => {
  const params = { requestStatus: 'PENDING', page: 0, size: 20 } as const;

  it('신규·수정 신청을 목록 줄로 바꾼다', async () => {
    const request = {
      name: '급식 알리미',
      iconUrl: 'https://cdn.example.com/a.png',
      requestedBy: {
        id: 7,
        name: '김하나',
        email: 'a@gsm.hs.kr',
        studentNumber: 2101,
        major: 'AI',
      },
      requestedAt: '2026-11-18T14:02:00',
      requestStatus: 'PENDING',
    };
    respond({
      totalPages: 1,
      totalElements: 2,
      requests: [
        { ...request, id: 2, originalProjectId: null },
        { ...request, id: 1, originalProjectId: 10 },
      ],
    });

    const row = {
      group: 'edit',
      name: '급식 알리미',
      iconUrl: 'https://cdn.example.com/a.png',
      requester: { name: '김하나', studentNumber: 2101 },
      requestedAt: '2026-11-18T14:02:00',
      status: 'PENDING',
    };
    await expect(queryClient.query(projectReviewQueries.list('edit', params))).resolves.toEqual({
      totalElements: 2,
      reviews: [
        { ...row, id: 2, kind: 'create' },
        { ...row, id: 1, kind: 'update' },
      ],
    });
    expect(getMock).toHaveBeenCalledWith('/v1/projects/requests', { params });
  });

  it('삭제 신청은 아이콘과 신청자를 null로 둔다', async () => {
    respond({
      totalPages: 1,
      totalElements: 1,
      requests: [
        {
          id: 3,
          projectId: 10,
          projectName: '옛 프로젝트',
          requestedById: 7,
          requestedAt: '2026-11-18T14:02:00',
          requestStatus: 'PENDING',
        },
      ],
    });

    await expect(queryClient.query(projectReviewQueries.list('deletion', params))).resolves.toEqual(
      {
        totalElements: 1,
        reviews: [
          {
            group: 'deletion',
            id: 3,
            kind: 'delete',
            name: '옛 프로젝트',
            iconUrl: null,
            requester: null,
            requestedAt: '2026-11-18T14:02:00',
            status: 'PENDING',
          },
        ],
      },
    );
    expect(getMock).toHaveBeenCalledWith('/v1/projects/deletion-requests', { params });
  });
});

describe('detail', () => {
  it.each([
    ['edit', '/v1/projects/requests/3'],
    ['deletion', '/v1/projects/deletion-requests/3'],
  ] as const)('%s 상세를 group과 함께 돌려준다', async (group, url) => {
    respond({ id: 3 });

    await expect(queryClient.query(projectReviewQueries.detail({ group, id: 3 }))).resolves.toEqual(
      { group, request: { id: 3 } },
    );
    expect(getMock).toHaveBeenCalledWith(url);
  });
});

describe('project', () => {
  it('운영 중인 프로젝트를 찾으면 다시 찾지 않는다', async () => {
    respond({ projects: [{ id: 10 }] });

    await expect(queryClient.query(projectReviewQueries.project(10))).resolves.toEqual({ id: 10 });
    expect(getMock.mock.calls).toEqual([
      ['/v1/projects', { params: { projectId: 10, status: 'ACTIVE' } }],
    ]);
  });

  it('운영 중에 없으면 종료된 프로젝트에서 찾는다', async () => {
    respond({ projects: [] });
    respond({ projects: [{ id: 10 }] });

    await expect(queryClient.query(projectReviewQueries.project(10))).resolves.toEqual({ id: 10 });
    expect(getMock).toHaveBeenLastCalledWith('/v1/projects', {
      params: { projectId: 10, status: 'ENDED' },
    });
  });

  it('둘 다 없으면 null이다', async () => {
    respond({ projects: [] });
    respond({ projects: [] });

    await expect(queryClient.query(projectReviewQueries.project(10))).resolves.toBeNull();
  });
});

describe('requester', () => {
  it('졸업생과 자퇴생까지 포함해 학생을 찾는다', async () => {
    respond({ students: [{ id: 7 }] });

    await expect(queryClient.query(projectReviewQueries.requester(7))).resolves.toEqual({ id: 7 });
    expect(getMock).toHaveBeenCalledWith('/v1/students', {
      params: { studentId: 7, includeGraduates: true, includeWithdrawn: true },
    });
  });

  it('없으면 null이다', async () => {
    respond({ students: [] });

    await expect(queryClient.query(projectReviewQueries.requester(7))).resolves.toBeNull();
  });
});
