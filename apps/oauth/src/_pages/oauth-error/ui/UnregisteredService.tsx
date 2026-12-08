import { NotFoundCard } from '@datagsm/core/shared/ui/not-found';

interface UnregisteredServiceProps {
  // 로그인 요청의 client_id. 인가 서버는 발급 형식(UUID)일 때만 넘기므로 없을 수 있다.
  // 사용자가 주소에 직접 넣을 수 있는 값이라 글자로만 보여 준다.
  clientId?: string;
}

// Figma "케이스 / OAuth · 등록되지 않은 서비스 (404)"(1760:46843). 이동 버튼은 없다.
// client_id가 없으면 그 줄을 빼고, 본문도 화면에 없는 "이 client_id"를 가리키지 않게 바꾼다.
export const UnregisteredService = ({ clientId }: UnregisteredServiceProps) => (
  <NotFoundCard
    title="서비스를 찾을 수 없습니다"
    description={
      clientId
        ? '이 client_id로 등록된 서비스가 없습니다. 서비스 관리자에게 문의하세요.'
        : '이 로그인 요청을 처리할 서비스를 찾을 수 없습니다. 서비스 관리자에게 문의하세요.'
    }
  >
    {clientId && (
      <p className="flex gap-2 font-mono text-code-12 text-foreground-muted">
        <span className="shrink-0">client_id</span>
        <span className="min-w-0 break-all">{clientId}</span>
      </p>
    )}
  </NotFoundCard>
);
