// DataGSM 서버 /v1/harness/repositories 응답(datagsm-common domain/harness/dto/response)을 옮겼다.

export type HarnessDomain = 'FRONTEND' | 'BACKEND' | 'COMMON';

export type HarnessPullRequestState = 'OPEN' | 'CLOSED' | 'MERGED';

export interface HarnessProject {
  id: number;
  name: string;
}

export interface HarnessRepository {
  owner: string;
  repo: string;
  // owner/repo
  fullName: string;
  // GitHub 레포 주소
  url: string;
  // AI 하네스 GitHub App 설치 여부
  installed: boolean;
  // 이 레포를 등록한 내 프로젝트
  projects: HarnessProject[];
}

export interface HarnessRepositoryList {
  totalElements: number;
  repositories: HarnessRepository[];
}

export interface HarnessSyncConfig {
  enabled: boolean;
  // 자동으로 받는 그룹. 설정하지 않았으면 하네스 기본 그룹이다.
  groups: string[];
  usesDefaultGroups: boolean;
  // sync PR 대상 브랜치. null이면 레포 기본 브랜치다.
  baseBranch: string | null;
  branchPrefix: string | null;
  language: string | null;
  prLabel: boolean | null;
}

export interface HarnessItem {
  // claude/skills/git-commit 처럼 <도구>/<종류>/<이름>이다.
  id: string;
  // 훅·설정 항목은 null이다.
  domain: HarnessDomain | null;
  // 비어 있으면 직접 선택해야만 받는다.
  groups: string[];
  // 현재 설정으로 동기화되는지 여부
  selected: boolean;
  // 고정된 버전. 최신을 받으면 null이다.
  pinnedVersion: string | null;
  availableVersions: string[];
}

export interface HarnessPullRequest {
  number: number;
  title: string;
  url: string;
  state: HarnessPullRequestState;
  headBranch: string;
  baseBranch: string;
  createdAt: string;
  updatedAt: string;
  mergedAt: string | null;
}

export interface HarnessRepositoryDetail {
  owner: string;
  repo: string;
  fullName: string;
  // 동기화는 이 브랜치의 .harness/sync.yml을 읽는다.
  defaultBranch: string;
  // 기본 브랜치의 .harness/sync.yml 원문. 파일이 없으면 null이다.
  configSource: string | null;
  config: HarnessSyncConfig;
  items: HarnessItem[];
  // manifest에 없는 항목·버전을 가리키는 override. 설정 PR을 만들면 정리된다.
  staleOverrideIds: string[];
  openConfigPullRequest: HarnessPullRequest | null;
  // 최근 동기화 PR(최대 10개, 최신순)
  recentSyncPullRequests: HarnessPullRequest[];
}

export interface HarnessInstallUrl {
  // GitHub App 설치 화면 주소. 설치할 레포는 GitHub 화면에서 직접 고른다.
  installUrl: string;
  // 이미 설치돼 있어도 이 주소에서 설치 범위를 바꿀 수 있다.
  installed: boolean;
}

export interface HarnessConfigPreview {
  // 선택대로 만든 .harness/sync.yml
  content: string;
  // 대상 브랜치의 현재 .harness/sync.yml. 파일이 없으면 null이다.
  currentContent: string | null;
  // false면 설정 PR을 만들 수 없다.
  changed: boolean;
  addedItemIds: string[];
  removedItemIds: string[];
  removedStaleOverrideIds: string[];
}
