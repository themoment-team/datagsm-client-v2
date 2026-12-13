'use client';

import { Button } from '@datagsm/core/shared/ui/button';
import { CopyIcon } from '@datagsm/core/shared/ui/icon';
import { toast } from '@datagsm/core/shared/ui/toast';

import { diffLines } from '../lib/diffLines';

const PREFIX = { same: ' ', add: '+', remove: '-' } as const;

interface ConfigDiffProps {
  before: string | null;
  after: string;
}

// Figma "Flow 34 · 3. 변경 미리보기"의 diff. 바뀐 줄 앞에 +, 빠진 줄 앞에 -를 붙인다.
// '복사'는 바뀐 뒤 파일 전체를 복사한다.
export const ConfigDiff = ({ before, after }: ConfigDiffProps) => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(after);
      toast('복사했습니다', { icon: <CopyIcon /> });
    } catch {
      toast.error('복사하지 못했습니다');
    }
  };

  return (
    <div className="overflow-clip rounded bg-table-head">
      <div className="flex h-10 items-center gap-2 border-b border-line pr-2 pl-4">
        <p className="min-w-0 flex-1 text-label-14 text-foreground-muted">.harness/sync.yml</p>
        <Button variant="ghost" aria-label=".harness/sync.yml 복사" onClick={() => void copy()}>
          <CopyIcon />
          복사
        </Button>
      </div>
      <pre className="p-4 font-mono text-code-12 break-all whitespace-pre-wrap text-foreground">
        {diffLines(before, after)
          .map(({ type, text }) => `${PREFIX[type]} ${text}`)
          .join('\n')}
      </pre>
    </div>
  );
};
