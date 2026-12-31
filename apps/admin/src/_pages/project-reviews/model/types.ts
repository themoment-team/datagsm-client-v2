export type ProjectRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type ProjectStatus = 'ACTIVE' | 'ENDED';
export type ProjectCategory = 'TOY_PROJECT' | 'TEAM' | 'CLUB' | 'IDEA_FESTIVAL' | 'NOT_DEPLOYED';
export type Major = 'SW_DEVELOPMENT' | 'SMART_IOT' | 'AI';

// 신규·수정 신청과 삭제 신청은 API가 다르고 ID가 서로 겹칠 수 있다. 그래서 신청은 늘 group과 id로 가리킨다.
export type ReviewGroup = 'edit' | 'deletion';
export type ReviewKind = 'create' | 'update' | 'delete';

export interface ReviewTarget {
  group: ReviewGroup;
  id: number;
}

export interface Student {
  id: number;
  name: string;
  email: string;
  studentNumber: number | null;
  major: Major | null;
}

export interface ProjectClub {
  id: number;
  name: string;
}

// 신청 내용과 등록된 프로젝트가 함께 가지는 항목이다.
export interface ProjectContent {
  name: string;
  description: string;
  startYear: number;
  categories: ProjectCategory[];
  iconUrl: string | null;
  iconKey: string | null;
  deploymentUrl: string | null;
  club: ProjectClub | null;
  participants: Student[];
  repositories: string[];
  techStacks: string[];
}

export interface Project extends ProjectContent {
  id: number;
  status: ProjectStatus;
  endYear: number | null;
}

interface ReviewRequestBase {
  id: number;
  requestStatus: ProjectRequestStatus;
  rejectReason: string | null;
  requestedAt: string;
  processedAt: string | null;
}

export interface ProjectEditRequest extends ProjectContent, ReviewRequestBase {
  // null이면 신규 신청이다.
  originalProjectId: number | null;
  requestedBy: Student;
}

// 신청자는 학생 ID만 온다(datagsm-server#532). 이름 등은 학생 조회로 채운다.
export interface ProjectDeletionRequest extends ReviewRequestBase {
  projectId: number;
  projectName: string;
  requestedById: number;
}

export type ProjectReview =
  | { group: 'edit'; request: ProjectEditRequest }
  | { group: 'deletion'; request: ProjectDeletionRequest };

// 목록 한 줄. 삭제 신청은 아이콘과 신청자가 응답에 없어 null이다.
export interface ProjectReviewSummary extends ReviewTarget {
  kind: ReviewKind;
  name: string;
  iconUrl: string | null;
  requester: Pick<Student, 'name' | 'studentNumber'> | null;
  requestedAt: string;
  status: ProjectRequestStatus;
}

export interface ProjectReviewList {
  totalElements: number;
  reviews: ProjectReviewSummary[];
}

export interface ProjectReviewListParams {
  requestStatus: ProjectRequestStatus;
  page: number;
  size: number;
}
