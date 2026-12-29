'use client';

import { useState } from 'react';

import { cn } from '@datagsm/core/shared/lib';

import { STATUS_STYLES } from '../config/statusStyles';
import { getDayLabel } from '../lib/history';
import type { DailyStatus, Incident, ServerType } from '../model/types';

interface DailyBarsProps {
  serverType: ServerType;
  serverName: string;
  days: DailyStatus[];
  incidents: Incident[];
  // 이 서버의 막대에서 고른 날. 다른 서버의 막대를 골랐으면 null이다.
  selectedDate: string | null;
  onSelect: (date: string) => void;
}

// 최근 90일 막대다. 올리면 그날 상태를 띄우고, 누르면 오른쪽 칸에 그날 기록을 연다 (Figma "Flow 24").
// 서버마다 버튼이 90개라 Tab은 막대 묶음에 한 번만 멈추고, 묶음 안에서는 ←→로 옮긴다.
export const DailyBars = ({
  serverType,
  serverName,
  days,
  incidents,
  selectedDate,
  onSelect,
}: DailyBarsProps) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeDay = activeIndex === null ? undefined : days[activeIndex];
  const tabStopDate = selectedDate ?? days.at(-1)?.date;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const { nextElementSibling, previousElementSibling } = event.currentTarget;
    const target =
      event.key === 'ArrowRight'
        ? nextElementSibling
        : event.key === 'ArrowLeft'
          ? previousElementSibling
          : null;
    if (!(target instanceof HTMLButtonElement)) return;

    event.preventDefault();
    target.focus();
  };

  return (
    <div className="relative">
      <div
        role="group"
        aria-label={`${serverName} 최근 90일 상태`}
        className="flex h-8 gap-[1.5px]"
      >
        {days.map((day, index) => {
          const isSelected = day.date === selectedDate;

          return (
            <button
              key={day.date}
              type="button"
              aria-label={getDayLabel(day, serverType, incidents)}
              aria-pressed={isSelected}
              tabIndex={day.date === tabStopDate ? 0 : -1}
              onClick={() => onSelect(day.date)}
              onKeyDown={handleKeyDown}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
              className={cn(
                'min-w-0 flex-1 cursor-pointer rounded-[1px] outline-foreground hover:outline focus-visible:outline-2',
                STATUS_STYLES[day.status].fill,
                isSelected && 'outline',
              )}
            />
          );
        })}
      </div>
      {activeIndex !== null && activeDay && (
        // 막대 위치와 같은 비율만큼 툴팁을 왼쪽으로 당겨, 양 끝 막대에서도 칸 밖으로 나가지 않는다.
        // 같은 내용이 버튼 이름에 있어 보조기기에는 숨긴다.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full z-10 mb-1.5 rounded bg-strong px-2 py-1 text-caption-12 whitespace-nowrap text-on-strong"
          style={{
            left: `${((activeIndex + 0.5) / days.length) * 100}%`,
            transform: `translateX(-${((activeIndex + 0.5) / days.length) * 100}%)`,
          }}
        >
          {getDayLabel(activeDay, serverType, incidents)}
        </div>
      )}
    </div>
  );
};
