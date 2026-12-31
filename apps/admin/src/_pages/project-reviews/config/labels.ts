import type {
  Major,
  ProjectCategory,
  ProjectRequestStatus,
  ProjectStatus,
  ReviewGroup,
  ReviewKind,
} from '../model/types';

export const REQUEST_STATUS_LABEL: Record<ProjectRequestStatus, string> = {
  PENDING: '심사 대기',
  ACCEPTED: '승인',
  REJECTED: '거절',
};

export const REVIEW_KIND_LABEL: Record<ReviewKind, string> = {
  create: '신규',
  update: '수정',
  delete: '삭제',
};

// 목록 API가 신규·수정과 삭제로 나뉘어 있어 종류도 둘로만 고른다.
// 서버가 통합 목록을 주면(datagsm-server#533) 신규·수정·삭제로 나눈다.
export const REVIEW_GROUP_LABEL: Record<ReviewGroup, string> = {
  edit: '신규·수정',
  deletion: '삭제',
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  ACTIVE: '운영 중',
  ENDED: '종료',
};

export const PROJECT_CATEGORY_LABEL: Record<ProjectCategory, string> = {
  TOY_PROJECT: '토이 프로젝트',
  TEAM: '팀 프로젝트',
  CLUB: '동아리 프로젝트',
  IDEA_FESTIVAL: '아이디어페스티벌',
  NOT_DEPLOYED: '미배포',
};

export const MAJOR_LABEL: Record<Major, string> = {
  SW_DEVELOPMENT: '소프트웨어개발과',
  SMART_IOT: '스마트IoT과',
  AI: '인공지능과',
};
