import { cn } from '@datagsm/core/shared/lib';

import { formatPercent, isNearLimit } from '../lib/usage';

// Figma 목록 표의 '사용률' 칸. 폭 56·높이 6 막대에 요청 한도 소진율을 칠하고 옆에 숫자를 쓴다.
// 한도에 가까우면 막대와 숫자를 오류색으로 바꾼다. 막대는 숫자와 같은 내용이라 화면 리더에서 숨긴다.
export const UsageRate = ({ percent }: { percent: number | null }) => {
  const nearLimit = isNearLimit(percent);

  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="flex h-1.5 w-14 shrink-0 rounded bg-subtle">
        <span
          className={cn('rounded', nearLimit ? 'bg-error' : 'bg-foreground-muted')}
          style={{ width: `${Math.min(percent ?? 0, 100)}%` }}
        />
      </span>
      <span className={cn('whitespace-nowrap', nearLimit ? 'text-error' : 'text-foreground')}>
        {formatPercent(percent)}
      </span>
    </span>
  );
};
