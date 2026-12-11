import { buttonVariants } from '@datagsm/core/shared/ui/button';
import { NotFoundCard, NotFoundLink } from '@datagsm/core/shared/ui/not-found';

interface NotFoundPageProps {
  // client 앱 주소(APP_CLIENT_URL). 서버의 app/not-found.tsx가 env에서 꺼내 넘긴다.
  clientUrl: string;
}

// 사이드바 없는 카드 404다. client의 콘솔 밖 404(Figma 1760:46829 모양, 디자이너 확인)와 같은 문구로 랜딩에 보낸다.
export const NotFoundPage = ({ clientUrl }: NotFoundPageProps) => (
  <NotFoundCard
    title="페이지를 찾을 수 없습니다"
    description="주소가 바뀌었거나 삭제된 페이지입니다. 주소를 확인하세요."
  >
    <NotFoundLink href={clientUrl} className={buttonVariants({ variant: 'secondary' })}>
      DataGSM으로 이동
    </NotFoundLink>
  </NotFoundCard>
);
