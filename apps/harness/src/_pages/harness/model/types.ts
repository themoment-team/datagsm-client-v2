// DataGSM 서버 /v1/harness/repositories 응답(datagsm-common domain/harness/dto/response)을 옮겼다.

export type HarnessDomain = 'FRONTEND' | 'BACKEND' | 'COMMON';

export type HarnessPullRequestState = 'OPEN' | 'CLOSED' | 'MERGED';

export interface HarnessProject {
  id: number;
  name: string;
}

interface HarnessRepositoryBase {
  // 지원하는 레포는 GitHub 주소, 지원하지 않는 레포는 프로젝트에 등록된 http(s) 주소 그대로다.
  url: string;
  // 이 레포를 등록한 내 프로젝트
  projects: HarnessProject[];
}

// github.com/<owner>/<repo> 주소라 AI 하네스를 쓸 수 있는 레포다.
export interface SupportedHarnessRepository extends HarnessRepositoryBase {
  supported: true;
  owner: string;
  repo: string;
  // owner/repo
  fullName: string;
  // AI 하네스 GitHub App 설치 여부
  installed: boolean;
  // 기본 브랜치 .harness/sync.yml 기준 동기화 여부. 설치 전이거나 설정을 읽지 못했으면 null이다.
  // 서버가 레포마다 1분 동안 캐시해서 설정 PR을 병합한 직후에는 상세와 다를 수 있다.
  enabled: boolean | null;
}

// GitLab 등 GitHub가 아닌 주소다. 목록 뒤쪽에 오고 이름을 주소에서 꺼내야 한다.
export interface UnsupportedHarnessRepository extends HarnessRepositoryBase {
  supported: false;
  owner: null;
  repo: null;
  fullName: null;
  installed: false;
  enabled: null;
}

export type HarnessRepository = SupportedHarnessRepository | UnsupportedHarnessRepository;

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

export type HarnessSyncRunState = 'IN_PROGRESS' | 'SUCCEEDED' | 'FAILED';

// '지금 동기화'로 요청한 실행
export interface HarnessSyncRun {
  requestedAt: string;
  state: HarnessSyncRunState;
  // GitHub Actions 실행 주소. 드물게 워크플로 실행 목록 주소다.
  url: string;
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
  // 이 레포만 대상으로 요청한 가장 최근 동기화. 기록이 없거나 읽지 못했으면 null이다.
  latestSyncRun: HarnessSyncRun | null;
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
