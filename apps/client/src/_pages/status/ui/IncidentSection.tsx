import { cn } from '@datagsm/core/shared/lib';
import { TableCell, TableHeaderCell, TableRow } from '@datagsm/core/shared/ui/table';

import { formatDate, formatDuration } from '../lib/format';
import type { Incident, SelectedDay } from '../model/types';
import { ScrollTable } from './ScrollTable';

const TITLE_ID = 'status-incidents-title';

interface IncidentSectionProps {
  incidents: Incident[];
  selected: SelectedDay | null;
  onSelect: (day: SelectedDay) => void;
}

// Figma "section/최근 장애". 줄을 누르면 장애가 시작된 날의 기록을 연다.
export const IncidentSection = ({ incidents, selected, onSelect }: IncidentSectionProps) => (
  <section aria-labelledby={TITLE_ID} className="flex flex-col gap-2">
    <h2 id={TITLE_ID} className="text-heading-20 text-foreground">
      최근 장애
    </h2>
    {incidents.length === 0 ? (
      <p className="text-label-14 text-foreground-muted">최근 90일 동안 장애가 없습니다.</p>
    ) : (
      <ScrollTable
        label="최근 장애"
        head={
          <>
            <TableHeaderCell className="w-27">날짜</TableHeaderCell>
            <TableHeaderCell>서버</TableHeaderCell>
            <TableHeaderCell className="w-28">시간</TableHeaderCell>
          </>
        }
      >
        {incidents.map(({ serverType, serverName, startedAt, durationSeconds, ongoing }) => {
          const date = startedAt.slice(0, 10);
          const isSelected = selected?.date === date && selected.serverType === serverType;

          return (
            <TableRow
              key={`${serverType}-${startedAt}`}
              // 줄 전체를 누를 수 있게 첫 칸의 버튼이 줄 위에 투명하게 펼쳐진다(after:inset-0).
              className={cn('relative', isSelected ? 'bg-row-selected' : 'hover:bg-row-hover')}
            >
              <TableCell>
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelect({ date, serverType })}
                  className="cursor-pointer after:absolute after:inset-0"
                >
                  {formatDate(date)}
                </button>
              </TableCell>
              <TableCell>{serverName}</TableCell>
              <TableCell>{ongoing ? '진행 중' : formatDuration(durationSeconds)}</TableCell>
            </TableRow>
          );
        })}
      </ScrollTable>
    )}
  </section>
);
