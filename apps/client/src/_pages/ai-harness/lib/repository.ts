import type { SelectedRepository } from '../model/selectedRepository';
import type { HarnessRepository } from '../model/types';

// 지원하지 않는 주소(GitLab 등)는 owner·repo가 null이라 주소에서 꺼낸다. 예: https://gitlab.com/gsm/meal-bot
const splitUrl = (url: string) => {
  try {
    const { host, pathname } = new URL(url);

    return { host, segments: pathname.split('/').filter(Boolean) };
  } catch {
    return { host: url, segments: [] };
  }
};

// 목록과 상세 제목에 쓰는 이름(meal-bot)
export const getRepositoryName = (repository: HarnessRepository) => {
  if (repository.supported) return repository.repo;

  const { host, segments } = splitUrl(repository.url);

  return segments.at(-1) ?? host;
};

// 목록 둘째 줄의 소유자 자리. 지원하지 않는 주소는 Figma처럼 이름 앞까지의 주소다(gitlab.com/gsm).
export const getRepositoryOwnerLabel = (repository: HarnessRepository) => {
  if (repository.supported) return repository.owner;

  const { host, segments } = splitUrl(repository.url);

  return [host, ...segments.slice(0, -1)].join('/');
};

// 상세 주소(/ai-harness/repositories/<owner>/<repo>)에 쓰는 값. 지원하지 않는 주소는 owner 자리에 호스트와 앞 경로를 ~로 이어
// 넣는다(gitlab.com~gsm/meal-bot). 서버가 전체 주소로 구분하므로 끝 두 조각만 쓰면 gitlab.com/a/b와 bitbucket.org/a/b,
// GitHub a/b가 같은 주소가 된다. GitHub owner에는 .과 ~가 들어갈 수 없어 GitHub 저장소와도 겹치지 않는다.
export const getRepositoryRoute = (repository: HarnessRepository): SelectedRepository => {
  if (repository.supported) return { owner: repository.owner, repo: repository.repo };

  const { host, segments } = splitUrl(repository.url);

  return { owner: [host, ...segments.slice(0, -1)].join('~'), repo: segments.at(-1) ?? host };
};

export const isRepositoryAt = (repository: HarnessRepository, route: SelectedRepository | null) => {
  if (!route) return false;

  const { owner, repo } = getRepositoryRoute(repository);

  return owner === route.owner && repo === route.repo;
};
