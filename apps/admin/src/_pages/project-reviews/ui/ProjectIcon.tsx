import Image from 'next/image';

import { ImageIcon } from '@datagsm/core/shared/ui/icon';

// Figma 프로젝트 심사 목록과 상세 제목의 32px 아이콘. 바로 옆에 프로젝트 이름이 있어 대체 글자는 비운다.
// 사용자가 올린 이미지라 최적화 서버를 거치지 않고 그대로 보여 준다.
export const ProjectIcon = ({ iconUrl }: { iconUrl: string | null }) => (
  <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded bg-subtle text-foreground-muted">
    {iconUrl ? (
      <Image
        src={iconUrl}
        alt=""
        width={32}
        height={32}
        unoptimized
        className="size-full object-cover"
      />
    ) : (
      <ImageIcon />
    )}
  </span>
);
