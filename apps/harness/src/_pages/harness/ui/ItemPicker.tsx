'use client';

import { useState } from 'react';

import { CheckboxOption } from '@datagsm/core/shared/ui/checkbox-option';
import { ChevronDownIcon, ChevronRightIcon } from '@datagsm/core/shared/ui/icon';

import { getHarnessItemName, groupHarnessItems } from '../lib/harnessItems';
import type { HarnessItem } from '../model/types';

interface ItemPickerProps {
  items: HarnessItem[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
}

// Figma "Flow 34 · 2. 항목 고르기"의 '항목' 절. 도구·종류 묶음을 접고 펼치며 항목을 고른다.
// 처음에는 첫 묶음만 펼친다(Figma). 묶음 줄 오른쪽에 그 묶음에서 고른 수 / 전체 수를 보여 준다.
export const ItemPicker = ({ items, selectedIds, onChange }: ItemPickerProps) => {
  const groups = groupHarnessItems(items);
  const [expanded, setExpanded] = useState<string[]>(groups.slice(0, 1).map((group) => group.key));

  const toggleGroup = (key: string) => {
    setExpanded((current) =>
      current.includes(key) ? current.filter((value) => value !== key) : [...current, key],
    );
  };

  const toggleItem = (id: string, checked: boolean) => {
    onChange(checked ? [...selectedIds, id] : selectedIds.filter((value) => value !== id));
  };

  return (
    <section aria-labelledby="harness-items-title" className="flex flex-col gap-2">
      <h3 id="harness-items-title" className="flex gap-1 text-label-14 text-foreground">
        항목{' '}
        <span className="text-foreground-muted">
          {selectedIds.length} / {items.length}개
        </span>
      </h3>
      {groups.map((group) => {
        const isExpanded = expanded.includes(group.key);
        const panelId = `harness-items-${group.key}`;
        const selectedCount = group.items.filter((item) => selectedIds.includes(item.id)).length;

        return (
          <div key={group.key} className="flex flex-col">
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls={panelId}
              onClick={() => toggleGroup(group.key)}
              className="flex w-full cursor-pointer items-center gap-2 border-t border-line py-2 text-left"
            >
              {isExpanded ? <ChevronDownIcon /> : <ChevronRightIcon />}
              <span className="min-w-0 flex-1 text-body-16 text-foreground">{group.label}</span>
              <span className="text-label-14 text-foreground-muted">
                {selectedCount} / {group.items.length}
              </span>
            </button>
            {isExpanded && (
              <div id={panelId}>
                {group.sections.map((section) => (
                  <div key={section.label ?? 'none'} className="flex flex-col pb-2 pl-6">
                    {section.label && (
                      <p className="text-label-14 text-foreground-muted">{section.label}</p>
                    )}
                    <ul>
                      {section.items.map((item) => (
                        <li key={item.id} className="border-t border-line py-2">
                          <CheckboxOption
                            label={getHarnessItemName(item)}
                            description={
                              item.groups.length === 0 ? '기본으로 받지 않는 항목' : undefined
                            }
                            checked={selectedIds.includes(item.id)}
                            onChange={(event) => toggleItem(item.id, event.target.checked)}
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
};
