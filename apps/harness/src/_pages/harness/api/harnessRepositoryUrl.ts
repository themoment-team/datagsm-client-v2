// owner·repo는 GitHub 이름이라 보통 안전한 글자지만, 경로에 그대로 넣으므로 인코딩한다.
const repositoryPath = (owner: string, repo: string) =>
  `/v1/harness/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

export const HARNESS_REPOSITORY_URL = {
  list: '/v1/harness/repositories',
  detail: repositoryPath,
  installUrl: (owner: string, repo: string) => `${repositoryPath(owner, repo)}/install-url`,
  configPreview: (owner: string, repo: string) => `${repositoryPath(owner, repo)}/config/preview`,
  configPullRequests: (owner: string, repo: string) =>
    `${repositoryPath(owner, repo)}/config/pull-requests`,
  sync: (owner: string, repo: string) => `${repositoryPath(owner, repo)}/sync`,
};
