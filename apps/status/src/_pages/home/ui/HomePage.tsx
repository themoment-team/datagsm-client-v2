import { Suspense } from 'react';

import { ServerStatusList } from '@datagsm/core/widgets/server-status/server';

import { env } from '@/shared/config';

// 로그인 없이 보는 공개 서비스 상태 사이트의 홈이다. oauth 로그인·동의 화면의 장애 안내('서버 상태 확인')가
// 이 페이지로 오므로, 로그인할 수 없을 때도 서버 상태를 볼 수 있어야 한다. 화면 구성은 디자인이 확정되면 바꾼다.
export const HomePage = () => {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-title-24">DataGSM Status</h1>
      {/* 상태 확인은 최대 3초 걸린다. 제목은 먼저 보여 주고 결과는 도착하면 채운다. */}
      <Suspense fallback={<p>서버 상태를 확인하는 중입니다.</p>}>
        <ServerStatusList env={env} />
      </Suspense>
    </main>
  );
};
