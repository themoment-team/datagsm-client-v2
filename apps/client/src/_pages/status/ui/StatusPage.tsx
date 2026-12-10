import { Suspense } from 'react';

import { ServerStatusList } from '@datagsm/core/widgets/server-status/server';

import { env } from '@/shared/config';

// 콘솔의 서비스 상태 화면이다. 화면 구성은 디자인이 나오면 바꾼다.
// 측정과 목록은 공개 status 사이트와 함께 쓰므로 core widgets/server-status에 있다.
export const StatusPage = () => {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-heading-20">서비스 상태</h1>
      {/* 상태 확인은 최대 3초 걸린다. 제목은 먼저 보여 주고 결과는 도착하면 채운다. */}
      <Suspense fallback={<p>서버 상태를 확인하는 중입니다.</p>}>
        <ServerStatusList env={env} />
      </Suspense>
    </main>
  );
};
