import { cn } from '@datagsm/core/shared/lib';
import { buttonVariants } from '@datagsm/core/shared/ui/button';

import { AuthWindow } from '@/shared/ui/auth-window';

interface ServiceUnavailableWindowProps {
  docsUrl: string;
  statusUrl: string;
}

// Figma DataGSMv2 "WF/OAuth modal" Unavailable(node 1037:532)이다. 인가 서버에서 세션(서비스) 정보를 불러오지 못했을 때
// 로그인·동의 화면이 함께 쓴다. 다시 시도해도 안 되면 기술문서·서버 상태로 안내한다.
export const ServiceUnavailableWindow = ({ docsUrl, statusUrl }: ServiceUnavailableWindowProps) => (
  <AuthWindow
    title="서비스 정보를 불러오지 못했습니다"
    description={
      <>
        잠시 뒤 다시 시도하세요.
        <br />
        문제가 계속되면 서버 장애일 수 있습니다. 기술문서나 서버 상태를 확인하세요.
      </>
    }
  >
    {/* 다른 앱으로 가는 이동이라 Link가 아닌 <a>에 버튼 모양만 입힌다. */}
    <div className="flex gap-2">
      <a href={docsUrl} className={cn(buttonVariants({ variant: 'secondary' }), 'flex-1')}>
        기술문서
      </a>
      <a href={statusUrl} className={cn(buttonVariants({ variant: 'secondary' }), 'flex-1')}>
        서버 상태 확인
      </a>
    </div>
  </AuthWindow>
);
