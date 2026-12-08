import { z } from 'zod';

// 미리보기와 설정 PR 생성이 같은 본문을 받는다(PreviewHarnessConfigReqDto, CreateHarnessConfigPullRequestReqDto).
// 서버는 대상 브랜치(baseBranch)도 받지만 Figma 화면에 고르는 칸이 없어 보내지 않는다.
export const HarnessConfigSchema = z.object({
  enabled: z.boolean(),
  // 받을 항목 ID 전체 목록이다. 그룹으로 자동으로 받는 항목도 모두 넣는다.
  selectedItemIds: z.array(z.string()).max(500, '항목은 500개까지 고를 수 있습니다.'),
});

export type HarnessConfigRequest = z.infer<typeof HarnessConfigSchema>;
