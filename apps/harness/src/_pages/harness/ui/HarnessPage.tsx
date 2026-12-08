import { toAppUrls } from '@datagsm/core/shared/config';

import { env } from '@/shared/config';

import { HarnessScreen } from './HarnessScreen';

// 목록과 상세는 서버가 GitHub를 거쳐 읽어서 느리고 실패할 수 있다. 서버에서 미리 받으면 화면 전체가 그만큼 늦게 뜨므로
// 칸을 먼저 그리고 데이터는 브라우저에서 불러온다.
// '문서 사이트에서 열기'는 문서 사이트에 AI 하네스 문서 경로가 생기면 그 주소로 바꾼다.
const appLinks = () => {
  const { docs, projects } = toAppUrls(env);

  return { docsUrl: docs, projectsUrl: projects };
};

export const HarnessPage = () => <HarnessScreen selected={null} {...appLinks()} />;

export const HarnessRepositoryPage = async ({
  params,
}: PageProps<'/repositories/[owner]/[repo]'>) => {
  const { owner, repo } = await params;

  return <HarnessScreen selected={{ owner, repo }} {...appLinks()} />;
};
