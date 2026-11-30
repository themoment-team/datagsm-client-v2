'use client';

import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';

import { cn } from '@datagsm/core/shared/lib';
import { ChevronLeftIcon, ChevronRightIcon } from '@datagsm/core/shared/ui/icon';
import { IconButton } from '@datagsm/core/shared/ui/icon-button';

import { getPageItems, type PageItem } from './getPageItems';

type Ellipsis = Exclude<PageItem, number>;

// 입력을 닫은 뒤 포커스를 둘 곳. 입력이 사라지면 포커스가 body로 빠지므로 렌더 뒤에 옮긴다.
type PendingFocus = { kind: 'ellipsis'; ellipsis: Ellipsis } | { kind: 'page'; page: number };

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
//   이때 aria-invalid를 켜고 '1~N쪽 사이만 입력할 수 있습니다'를 role="alert"로 알린다(Figma에 오류 모양이 없어 화면 리더용 글자만 둔다).
//   허용 범위는 입력의 설명(aria-describedby)으로 처음부터 읽힌다.
//   이동한 뒤에는 새 지금 쪽 버튼으로 포커스를 옮긴다. page가 router.push·startTransition처럼 늦게 바뀌어도
//   목표 쪽이 지금 쪽이 되는 렌더까지 기다렸다가 옮긴다.
//   Esc는 취소하고 '…'에 포커스를 돌려준다. 다른 곳을 누르면(blur) 취소한다.
// - 쪽 번호는 링크가 아니라 버튼이다. 주소와 연결은 쓰는 쪽(onPageChange)이 정한다.
export const Pagination = ({ page, totalPages, onPageChange, className }: PaginationProps) => {
  const [editing, setEditing] = useState<Ellipsis | null>(null);
  const [draft, setDraft] = useState('');
  const [invalid, setInvalid] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const pendingFocusRef = useRef<PendingFocus | null>(null);
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const items = getPageItems(page, totalPages);
  const total = Math.max(1, Math.floor(totalPages));
  const current = Math.min(Math.max(1, Math.floor(page)), total);

  const goTo = (target: number) => {
    if (target !== current) onPageChange(target);
  };

  // 숫자·이전·다음 버튼은 누른 버튼에 포커스가 이미 있으므로 기다리던 포커스 이동을 지운다.
  const goToByButton = (target: number) => {
    pendingFocusRef.current = null;
    goTo(target);
  };

  const openInput = (ellipsis: Ellipsis) => {
    pendingFocusRef.current = null;
    setDraft('');
    setInvalid(false);
    setEditing(ellipsis);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>, ellipsis: Ellipsis) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      pendingFocusRef.current = { kind: 'ellipsis', ellipsis };
      setEditing(null);
      return;
    }
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const target = Number(draft);
    if (draft === '' || target < 1 || target > total) {
      setInvalid(true);
      return;
    }
    pendingFocusRef.current = { kind: 'page', page: target };
    setEditing(null);
    goTo(target);
  };

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    // 목표 쪽이 아직 지금 쪽이 아니면(부모가 page를 늦게 바꿈) 다음 렌더까지 기다린다.
    if (pending.kind === 'page' && pending.page !== current) return;
    pendingFocusRef.current = null;
    const selector =
      pending.kind === 'page' ? '[aria-current="page"]' : `[data-ellipsis="${pending.ellipsis}"]`;
    navRef.current?.querySelector<HTMLElement>(selector)?.focus();
  });

  return (
    <nav ref={navRef} aria-label="페이지" className={cn('flex', className)}>
      <ul className="flex items-center gap-1">
        <li>
          <IconButton
            aria-label="이전 쪽"
            disabled={current <= 1}
            onClick={() => goToByButton(current - 1)}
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
                  onClick={() => goToByButton(item)}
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
                  aria-describedby={invalid ? `${hintId} ${errorId}` : hintId}
                  aria-invalid={invalid || undefined}
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value.replace(/\D/g, ''));
                    setInvalid(false);
                  }}
                  onKeyDown={(event) => handleInputKeyDown(event, item)}
                  onBlur={() => setEditing(null)}
                  className="h-8 w-12 rounded border-2 border-strong bg-transparent text-center text-label-14 text-foreground caret-foreground outline-none"
                />
                <span id={hintId} className="sr-only">
                  1~{total}쪽 중 하나를 입력하고 Enter를 누르세요
                </span>
                {invalid && (
                  <span id={errorId} role="alert" className="sr-only">
                    1~{total}쪽 사이만 입력할 수 있습니다
                  </span>
                )}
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
            onClick={() => goToByButton(current + 1)}
          >
            <ChevronRightIcon />
          </IconButton>
        </li>
      </ul>
    </nav>
  );
};
