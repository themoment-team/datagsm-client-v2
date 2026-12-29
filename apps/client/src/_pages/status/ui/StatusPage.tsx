import { connection } from 'next/server';

import { getServerStatuses } from '@datagsm/core/widgets/server-status/server';

import { env } from '@/shared/config';

import { toKoreanDate } from '../lib/format';
import { StatusScreen } from './StatusScreen';

// 콘솔의 서비스 상태 화면이다. 지금 상태는 여기서(앱 서버) 재고, 기록은 브라우저가 상태 이력 API에서 받는다.
// 기록까지 서버에서 미리 받으면 Web 서버가 멈췄을 때 이 화면도 함께 늦어지므로 미리 받지 않는다.
export const StatusPage = async () => {
  // 요청마다 잰다. 빌드할 때 서버를 호출해 그 결과가 고정되지 않도록 미리 렌더하지 않는다.
  await connection();

  // 기다리지 않고 넘겨 칸과 제목을 먼저 보여 준다.
  return <StatusScreen liveStatuses={getServerStatuses(env)} today={toKoreanDate(new Date())} />;
};
