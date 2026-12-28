import type { ApiResponse } from '@datagsm/core/shared/api';
import { queryOptions } from '@tanstack/react-query';

import { get } from '@/shared/api';

import { getReviewKind, getReviewName } from '../lib/formatReview';
import type {
  Project,
  ProjectDeletionRequest,
  ProjectEditRequest,
  ProjectReview,
  ProjectReviewList,
  ProjectReviewListParams,
  ProjectReviewSummary,
  ProjectStatus,
  ReviewGroup,
  ReviewTarget,
  Student,
} from '../model/types';
import { PROJECT_REVIEW_URL } from './projectReviewUrl';

interface RequestListResponse<TRequest> {
  totalPages: number;
  totalElements: number;
  requests: TRequest[];
}

const toSummary = (review: ProjectReview): ProjectReviewSummary => ({
  group: review.group,
  id: review.request.id,
  kind: getReviewKind(review),
  name: getReviewName(review),
  iconUrl: review.group === 'edit' ? review.request.iconUrl : null,
  requester:
    review.group === 'edit'
      ? {
          name: review.request.requestedBy.name,
          studentNumber: review.request.requestedBy.studentNumber,
        }
      : null,
  requestedAt: review.request.requestedAt,
  status: review.request.requestStatus,
});

const getReviewList = async (
  group: ReviewGroup,
  params: ProjectReviewListParams,
): Promise<ProjectReviewList> => {
  const url = PROJECT_REVIEW_URL.list(group);

  if (group === 'edit') {
    const { data } = await get<ApiResponse<RequestListResponse<ProjectEditRequest>>>(url, {
      params,
    });

    return {
      totalElements: data.totalElements,
      reviews: data.requests.map((request) => toSummary({ group, request })),
    };
  }

  const { data } = await get<ApiResponse<RequestListResponse<ProjectDeletionRequest>>>(url, {
    params,
  });

  return {
    totalElements: data.totalElements,
    reviews: data.requests.map((request) => toSummary({ group, request })),
  };
};

const getReview = async ({ group, id }: ReviewTarget): Promise<ProjectReview> => {
  const url = PROJECT_REVIEW_URL.detail({ group, id });

  return group === 'edit'
    ? { group, request: (await get<ApiResponse<ProjectEditRequest>>(url)).data }
    : { group, request: (await get<ApiResponse<ProjectDeletionRequest>>(url)).data };
};

const findProject = async (projectId: number, status: ProjectStatus) => {
  const { data } = await get<ApiResponse<{ projects: Project[] }>>(PROJECT_REVIEW_URL.projects, {
    params: { projectId, status },
  });

  return data.projects.at(0) ?? null;
};

export const projectReviewQueries = {
  all: () => ['project-reviews'] as const,
  lists: () => [...projectReviewQueries.all(), 'list'] as const,
  groupLists: (group: ReviewGroup) => [...projectReviewQueries.lists(), group] as const,
  list: (group: ReviewGroup, params: ProjectReviewListParams) =>
    queryOptions({
      queryKey: [...projectReviewQueries.groupLists(group), params] as const,
      queryFn: () => getReviewList(group, params),
    }),
  details: () => [...projectReviewQueries.all(), 'detail'] as const,
  groupDetails: (group: ReviewGroup) => [...projectReviewQueries.details(), group] as const,
  detail: ({ group, id }: ReviewTarget) =>
    queryOptions({
      queryKey: [...projectReviewQueries.groupDetails(group), id],
      queryFn: () => getReview({ group, id }),
    }),
  // 지금 등록된 프로젝트. 이미 삭제됐으면 null이다.
  // 단건 API가 없고, 목록은 status를 보내지 않으면 운영 중만 준다. 그래서 종료된 프로젝트는 한 번 더 찾는다.
  project: (projectId: number) =>
    queryOptions({
      queryKey: [...projectReviewQueries.all(), 'project', projectId],
      queryFn: async () =>
        (await findProject(projectId, 'ACTIVE')) ?? (await findProject(projectId, 'ENDED')),
    }),
  // 삭제 신청의 신청자. 찾지 못하면 null이다.
  // 서버는 기본으로 졸업생과 자퇴생을 빼므로 둘 다 포함해 찾는다.
  requester: (studentId: number) =>
    queryOptions({
      queryKey: [...projectReviewQueries.all(), 'requester', studentId],
      queryFn: async (): Promise<Student | null> => {
        const { data } = await get<ApiResponse<{ students: Student[] }>>(
          PROJECT_REVIEW_URL.students,
          { params: { studentId, includeGraduates: true, includeWithdrawn: true } },
        );

        return data.students.at(0) ?? null;
      },
    }),
};
