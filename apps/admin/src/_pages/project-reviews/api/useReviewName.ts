import { useQuery } from '@tanstack/react-query';

import { getReviewName } from '../lib/formatReview';
import type { ProjectReview } from '../model/types';
import { projectReviewQueries } from './projectReviewQueries';

// 상세와 확인 창에 보여 줄 프로젝트 이름.
// 삭제 신청의 projectName은 신청할 때 이름이라 그 뒤에 바뀌었을 수 있다. 실제로 삭제되는 프로젝트의 지금 이름을 쓴다.
export const useReviewName = (review: ProjectReview) => {
  const { group, request } = review;
  // 승인된 삭제는 찾을 프로젝트가 없다.
  const projectId =
    group === 'deletion' && request.requestStatus !== 'ACCEPTED' ? request.projectId : null;
  const { data: project, isError } = useQuery({
    ...projectReviewQueries.project(projectId ?? 0),
    enabled: projectId !== null,
    // 삭제는 되돌릴 수 없으므로 창을 열 때마다 지금 이름을 다시 확인한다.
    staleTime: 0,
  });

  const requestedName = getReviewName(review);
  const name = project?.name ?? requestedName;

  return {
    name,
    // 지금 이름과 다를 때만 있다.
    previousName: name === requestedName ? null : requestedName,
    // 지금 이름을 확인하지 못해 신청할 때 이름을 대신 쓴다.
    isUnverified: project === undefined && isError,
  };
};
