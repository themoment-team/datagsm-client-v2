import { Button } from '@datagsm/core/shared/ui/button';
import { CloseIcon } from '@datagsm/core/shared/ui/icon';
import { ScrollArea } from '@datagsm/core/shared/ui/scroll-area';
import type { Ref } from 'react';

import { AuthPanel } from '@/shared/ui/auth-window';

import { PRIVACY_POLICY } from '../model/privacyPolicy';

interface PrivacyPolicyPanelProps {
  // 창을 여는 '전문 보기'의 aria-controls가 가리키는 id다.
  id: string;
  // 창을 열면 포커스를 옮길 제목이다.
  titleRef: Ref<HTMLHeadingElement>;
  onAgree: () => void;
  onClose: () => void;
}

// Figma DataGSMv2 "Flow 9 · 4. 개인정보 처리방침"의 오른쪽 창(Modal/개인정보 처리방침)이다.
// 제목 줄(제목 + 고스트 '닫기') → 조항(간격 16, 조항 안 제목·본문 간격 8) → 전체폭 '동의합니다'. 브랜드는 없다.
// 전문이 길어 창 높이를 화면(위아래 여백 16씩)에 맞추고 조항만 스크롤한다. 제목 줄과 '동의합니다'는 늘 보인다.
// 회원가입 창 옆에 나란히 뜨는 보조 창이라 화면을 막지 않는다(모달이 아니다).
export const PrivacyPolicyPanel = ({ id, titleRef, onAgree, onClose }: PrivacyPolicyPanelProps) => {
  const titleId = `${id}-title`;

  return (
    <AuthPanel id={id} aria-labelledby={titleId} className="max-h-[calc(100dvh-2rem)]">
      <div className="flex items-start gap-4">
        <h2 ref={titleRef} id={titleId} tabIndex={-1} className="flex-1 text-title-24">
          개인정보 처리방침
        </h2>
        <Button variant="ghost" onClick={onClose}>
          <CloseIcon />
          닫기
        </Button>
      </div>
      <ScrollArea label="처리방침 조항" contentClassName="flex flex-col gap-4 pr-4">
        {PRIVACY_POLICY.sections.map(({ title, body, items }) => (
          <section key={title} className="flex flex-col gap-2">
            <h3 className="text-body-16">{title}</h3>
            {body && <p className="text-body-16-regular text-foreground-muted">{body}</p>}
            {items && (
              <ul className="flex list-disc flex-col gap-1 pl-5 text-body-16-regular text-foreground-muted">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </ScrollArea>
      <Button className="w-full shrink-0" onClick={onAgree}>
        동의합니다
      </Button>
    </AuthPanel>
  );
};
