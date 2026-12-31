import { cn } from '@datagsm/core/shared/lib';
import { SelectField } from '@datagsm/core/shared/ui/select-field';
import { TextField } from '@datagsm/core/shared/ui/text-field';

import { STUDENT_ROLE_LABEL, STUDENT_SEX_LABEL, type StudentSortBy } from '@/entities/student';

import type { StudentFilters, StudentStatus } from '../model/studentFilters';

type Options<T extends string> = readonly (readonly [value: T, label: string])[];

// 고르지 않은 상태('')의 글자는 Figma처럼 칸 이름이다. 다시 고르면 필터가 풀린다.
const GRADES: Options<StudentFilters['grade']> = [
  ['', '학년'],
  ['1', '1학년'],
  ['2', '2학년'],
  ['3', '3학년'],
];
const CLASS_NUMS: Options<StudentFilters['classNum']> = [
  ['', '반'],
  ['1', '1반'],
  ['2', '2반'],
  ['3', '3반'],
  ['4', '4반'],
];
const SEXES: Options<StudentFilters['sex']> = [
  ['', '성별'],
  ['MAN', STUDENT_SEX_LABEL.MAN],
  ['WOMAN', STUDENT_SEX_LABEL.WOMAN],
];
const ROLES: Options<StudentFilters['role']> = [
  ['', '구분'],
  ['GENERAL_STUDENT', STUDENT_ROLE_LABEL.GENERAL_STUDENT],
  ['STUDENT_COUNCIL', STUDENT_ROLE_LABEL.STUDENT_COUNCIL],
  ['DORMITORY_MANAGER', STUDENT_ROLE_LABEL.DORMITORY_MANAGER],
];
const STATUSES: Options<StudentStatus> = [
  ['ENROLLED', '재학'],
  ['GRADUATE', '졸업'],
  ['WITHDRAWN', '자퇴'],
];
// 서버는 성별·구분·학과순도 받지만, 운영 서버는 값이 같은 학생끼리 순서를 정하지 않아 쪽을 넘길 때 학생이 겹치거나 빠진다.
// 서버 develop은 모든 정렬에 ID를 보조 기준으로 더해 고쳤다(datagsm-server#535). 운영에 배포되면 세 정렬을 더할 수 있다.
const SORTS: Options<StudentSortBy> = [
  ['STUDENT_NUMBER', '학번순'],
  ['NAME', '이름순'],
  ['EMAIL', '이메일순'],
  ['DORMITORY_ROOM', '호실순'],
  ['ID', '등록순'],
];

const FilterSelect = <T extends string>({
  label,
  options,
  value,
  disabled,
  className,
  onChange,
}: {
  label: string;
  options: Options<T>;
  value: T;
  disabled?: boolean;
  className?: string;
  onChange: (value: T) => void;
}) => (
  <SelectField
    aria-label={label}
    value={value}
    disabled={disabled}
    className={cn('min-w-0 flex-auto min-[1800px]:w-30 min-[1800px]:flex-none', className)}
    onChange={(event) => onChange(event.target.value as T)}
  >
    {options.map(([option, text]) => (
      <option key={option} value={option}>
        {text}
      </option>
    ))}
  </SelectField>
);

interface StudentFilterBarProps {
  filters: StudentFilters;
  // 재학생만 다루는 화면은 재학 여부 칸을 숨긴다. 필터의 기본값이 재학이다.
  enrolledOnly?: boolean;
  onChange: (change: Partial<StudentFilters>) => void;
}

// Figma 학생 관리(1089:51368)의 검색·필터 줄. 1920에서 필터 폭은 120, 재학 여부만 128이고 검색 칸이 나머지를 채운다.
// 1800보다 좁으면 한 줄에 다 들어가지 않아 검색 칸을 윗줄로 올리고, 필터는 가장 긴 글자 폭부터 남는 폭을 나눠 가진다.
export const StudentFilterBar = ({ filters, enrolledOnly, onChange }: StudentFilterBarProps) => {
  const isEnrolled = filters.status === 'ENROLLED';

  return (
    <div
      role="search"
      aria-label="학생 검색"
      className="flex flex-wrap gap-x-1 gap-y-2 min-[1440px]:gap-x-2"
    >
      <TextField
        aria-label="학생 이름"
        placeholder="학생 이름으로 검색하세요"
        className="min-w-0 basis-full min-[1800px]:flex-1 min-[1800px]:basis-0"
        value={filters.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <FilterSelect
        label="학년"
        options={GRADES}
        value={filters.grade}
        disabled={!isEnrolled}
        onChange={(grade) => onChange({ grade })}
      />
      <FilterSelect
        label="반"
        options={CLASS_NUMS}
        value={filters.classNum}
        disabled={!isEnrolled}
        onChange={(classNum) => onChange({ classNum })}
      />
      <FilterSelect
        label="성별"
        options={SEXES}
        value={filters.sex}
        onChange={(sex) => onChange({ sex })}
      />
      <FilterSelect
        label="구분"
        options={ROLES}
        value={filters.role}
        disabled={!isEnrolled}
        onChange={(role) => onChange({ role })}
      />
      {!enrolledOnly && (
        <FilterSelect
          label="재학 여부"
          options={STATUSES}
          value={filters.status}
          className="min-[1800px]:w-32"
          onChange={(status) => onChange({ status })}
        />
      )}
      <FilterSelect
        label="정렬"
        options={SORTS}
        value={filters.sortBy}
        onChange={(sortBy) => onChange({ sortBy })}
      />
    </div>
  );
};
