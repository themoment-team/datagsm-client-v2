import { Suspense } from 'react';

import { ServerStatusList } from './ServerStatusList';

// 콘솔의 서비스 상태 화면이다. 화면 구성은 디자인이 나오면 바꾼다.
// 공개 사이트(status 앱)도 같은 내용을 보여 주게 되면 측정 코드를 core로 옮긴다.
export const StatusPage = () => {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-heading-20">서비스 상태</h1>
      {/* 상태 확인은 최대 3초 걸린다. 제목은 먼저 보여 주고 결과는 도착하면 채운다. */}
      <Suspense fallback={<p>서버 상태를 확인하는 중입니다.</p>}>
        <ServerStatusList />
      </Suspense>
    </main>
  );
};
