import type { HistoryStatus } from '../model/types';

// 막대, 시간 칸, 범례가 함께 쓴다. 범례 순서대로 둔다.
// Figma 범례의 '정상'은 막대와 다른 색(text-muted)이지만, 범례는 막대 색을 설명하므로 막대 색에 맞춘다.
export const STATUS_STYLES: Record<HistoryStatus, { label: string; fill: string }> = {
  OPERATIONAL: { label: '정상', fill: 'bg-selected' },
  DEPLOYING: { label: '배포 중', fill: 'bg-strong' },
  OUTAGE: { label: '장애', fill: 'bg-error' },
  NO_DATA: { label: '기록 없음', fill: 'bg-subtle' },
};
