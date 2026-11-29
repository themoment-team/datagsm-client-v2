'use client';

import { type KeyboardEvent, useEffect, useRef, useState } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { ChevronLeftIcon, ChevronRightIcon } from '@datagsm/core/shared/ui/icon';
import { IconButton } from '@datagsm/core/shared/ui/icon-button';

import { getPageItems, type PageItem } from './getPageItems';

type Ellipsis = Exclude<PageItem, number>;

interface PaginationProps {
  // 지금 쪽. 1부터 센다. 서버가 0부터 센다면 쓰는 쪽에서 바꿔 넘긴다.
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

const slotClass =
  'inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded px-1 text-label-14 whitespace-nowrap';
const idleSlotClass = 'text-foreground-muted hover:bg-row-hover hover:text-foreground';

// Figma DataGSMv2 "WF/Pagination"을 옮겼다. 관리자 목록 표 바로 아래(간격 8)에 둔다.
// - 칸: 32 × 32, 모서리 4, 칸 사이 4, 글자 label-14. 쪽 번호가 길면 칸이 옆으로 늘어난다.
// - 기본 글자는 text-muted, 지금 쪽은 row-selected 칠에 text 글자, Hover는 row-hover 칠에 text 글자.
// - 이전·다음은 WF/Icon button(chevron 16px)이다. Figma에 끝 쪽 상태가 없어 첫·끝 쪽에서는 disabled로 둔다.
// - 표시 규칙은 getPageItems가 정한다. totalPages가 1 이하여도 1쪽 하나를 보여 표 아래 자리가 흔들리지 않게 한다.
// - '…'을 누르면 그 칸이 폭 48, strong 2px 테두리의 숫자 입력으로 바뀐다.
//   Enter는 1~totalPages 안의 숫자면 그 쪽으로 이동하고 닫는다. 범위 밖이거나 비었으면 이동하지 않고 입력을 남겨 고칠 수 있게 한다.
//   Esc는 취소하고 '…'에 포커스를 돌려준다. 다른 곳을 누르면(blur) 취소한다.
// - 쪽 번호는 링크가 아니라 버튼이다. 주소와 연결은 쓰는 쪽(onPageChange)이 정한다.
export const Pagination = ({ page, totalPages, onPageChange, className }: PaginationProps) => {
  const [editing, setEditing] = useState<Ellipsis | null>(null);
  const [draft, setDraft] = useState('');
  const navRef = useRef<HTMLElement>(null);
  // 입력을 닫은 뒤 포커스를 둘 곳(선택자). 입력이 사라지면 포커스가 body로 빠지므로 다음 렌더 뒤에 옮긴다.
  const pendingFocusRef = useRef<string | null>(null);

  const items = getPageItems(page, totalPages);
  const total = Math.max(1, Math.floor(totalPages));
  const current = Math.min(Math.max(1, Math.floor(page)), total);

  const goTo = (target: number) => {
    if (target !== current) onPageChange(target);
  };

  const openInput = (ellipsis: Ellipsis) => {
    setDraft('');
    setEditing(ellipsis);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>, ellipsis: Ellipsis) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      pendingFocusRef.current = `[data-ellipsis="${ellipsis}"]`;
      setEditing(null);
      return;
    }
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const target = Number(draft);
    if (draft === '' || target < 1 || target > total) return;
    pendingFocusRef.current = '[aria-current="page"]';
    setEditing(null);
    goTo(target);
  };

  useEffect(() => {
    if (!pendingFocusRef.current) return;
    navRef.current?.querySelector<HTMLElement>(pendingFocusRef.current)?.focus();
    pendingFocusRef.current = null;
  });

  return (
    <nav ref={navRef} aria-label="페이지" className={cn('flex', className)}>
      <ul className="flex items-center gap-1">
        <li>
          <IconButton
            aria-label="이전 쪽"
            disabled={current <= 1}
            onClick={() => goTo(current - 1)}
          >
            <ChevronLeftIcon />
          </IconButton>
        </li>
        {items.map((item, index) => {
          if (typeof item === 'number') {
            const isCurrent = item === current;
            return (
              <li key={item}>
                <button
                  type="button"
                  aria-label={`${item}쪽`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(
                    slotClass,
                    isCurrent ? 'bg-row-selected text-foreground' : idleSlotClass,
                  )}
                  onClick={() => goTo(item)}
                >
                  {item}
                </button>
              </li>
            );
          }

          if (editing === item) {
            return (
              <li key={item}>
                <input
                  // 누른 '…' 자리에 바로 입력하도록 열릴 때 포커스를 둔다.
                  autoFocus
                  type="text"
                  inputMode="numeric"
                  enterKeyHint="go"
                  aria-label="이동할 쪽 번호"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value.replace(/\D/g, ''))}
                  onKeyDown={(event) => handleInputKeyDown(event, item)}
                  onBlur={() => setEditing(null)}
                  className="h-8 w-12 rounded border-2 border-strong bg-transparent text-center text-label-14 text-foreground caret-foreground outline-none"
                />
              </li>
            );
          }

          // '…' 앞뒤 칸은 항상 숫자다(getPageItems가 양 끝을 숫자로 둔다).
          const from = (items[index - 1] as number) + 1;
          const to = (items[index + 1] as number) - 1;
          return (
            <li key={item}>
              <button
                type="button"
                aria-label={`쪽 번호 입력(${from}~${to}쪽 생략)`}
                data-ellipsis={item}
                className={cn(slotClass, idleSlotClass)}
                onClick={() => openInput(item)}
              >
                …
              </button>
            </li>
          );
        })}
        <li>
          <IconButton
            aria-label="다음 쪽"
            disabled={current >= total}
            onClick={() => goTo(current + 1)}
          >
            <ChevronRightIcon />
          </IconButton>
        </li>
      </ul>
    </nav>
  );
};
