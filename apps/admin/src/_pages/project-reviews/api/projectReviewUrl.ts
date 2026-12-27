import type { ReviewGroup, ReviewTarget } from '../model/types';

const REVIEW_BASE_URL: Record<ReviewGroup, string> = {
  edit: '/v1/projects/requests',
  deletion: '/v1/projects/deletion-requests',
};

export const PROJECT_REVIEW_URL = {
  list: (group: ReviewGroup) => REVIEW_BASE_URL[group],
  detail: ({ group, id }: ReviewTarget) => `${REVIEW_BASE_URL[group]}/${id}`,
  accept: ({ group, id }: ReviewTarget) => `${REVIEW_BASE_URL[group]}/${id}/accept`,
  reject: ({ group, id }: ReviewTarget) => `${REVIEW_BASE_URL[group]}/${id}/reject`,
  projects: '/v1/projects',
  students: '/v1/students',
} as const;
