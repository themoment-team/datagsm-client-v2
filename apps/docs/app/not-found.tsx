import { IridescenceBackground } from '@datagsm/core/shared/ui/iridescence-background';

import { NotFoundPage } from '@/_pages/not-found';
import { env } from '@/shared/config';

// 공개 사이트는 사이드바가 없어 client 랜딩의 콘솔 밖 404처럼 공통 배경 위에 카드 404를 보여 준다.
const NotFound = () => (
  <>
    <IridescenceBackground />
    <NotFoundPage clientUrl={env.APP_CLIENT_URL} />
  </>
);

export default NotFound;
