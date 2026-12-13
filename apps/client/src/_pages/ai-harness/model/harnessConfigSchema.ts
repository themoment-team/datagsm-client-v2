import { z } from 'zod';

// 설정 바꾸기 1단계 폼이다. 서버는 대상 브랜치(baseBranch)도 받지만 Figma 화면에 고르는 칸이 없어 보내지 않는다.
export const HarnessConfigSchema = z.object({
  enabled: z.boolean(),
  // 받을 항목 ID 전체 목록이다. 그룹으로 자동으로 받는 항목도 모두 넣는다.
  selectedItemIds: z.array(z.string()).max(500, '항목은 500개까지 고를 수 있습니다.'),
  // 자동으로 받을 도구(그룹). 빈 목록이면 고른 항목만 받는 고정 선택이다.
  groups: z.array(z.string()).max(50),
});

export type HarnessConfigFormValues = z.infer<typeof HarnessConfigSchema>;

// 미리보기와 설정 PR 생성이 같은 본문을 받는다(PreviewHarnessConfigReqDto, CreateHarnessConfigPullRequestReqDto).
// groups는 늘 보낸다. 빼면 서버가 항목이 0개일 때 고정 선택으로 바꾸고, 지금과 같은 그룹을 보내면 기존 설정(기본 그룹 따름 포함)을 그대로 둔다.
export type HarnessConfigRequest = HarnessConfigFormValues;
