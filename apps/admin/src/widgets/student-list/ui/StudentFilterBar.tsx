import {
  STUDENT_ROLE_LABEL,
  STUDENT_SEX_LABEL,
  type StudentSortBy,
} from '@datagsm/core/entities/student';
import { SelectField } from '@datagsm/core/shared/ui/select-field';
import { TextField } from '@datagsm/core/shared/ui/text-field';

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
// 서버는 성별·구분·학과순도 받지만, 값이 같은 학생끼리는 순서가 정해지지 않아 쪽을 넘길 때 학생이 겹치거나 빠진다. 그래서 두지 않는다.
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
  onChange,
}: {
  label: string;
  options: Options<T>;
  value: T;
  disabled?: boolean;
  onChange: (value: T) => void;
}) => (
  <SelectField
    aria-label={label}
    value={value}
    disabled={disabled}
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
  onChange: (change: Partial<StudentFilters>) => void;
}

// Figma 학생 관리(1089:51368)의 검색·필터 줄. 1920에서 필터 폭은 120, 재학 여부만 128이고 검색 칸이 나머지를 채운다.
// 좁은 화면(1536)에서는 필터를 줄여 검색 칸 자리를 남긴다.
export const StudentFilterBar = ({ filters, onChange }: StudentFilterBarProps) => {
  const isEnrolled = filters.status === 'ENROLLED';

  return (
    <div
      role="search"
      aria-label="학생 검색"
      className="grid grid-cols-[minmax(0,1fr)_repeat(3,6rem)_7rem_6rem_7rem] gap-2 min-[1800px]:grid-cols-[minmax(0,1fr)_repeat(4,7.5rem)_8rem_7.5rem]"
    >
      <TextField
        aria-label="학생 이름"
        placeholder="학생 이름으로 검색하세요"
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
      <FilterSelect
        label="재학 여부"
        options={STATUSES}
        value={filters.status}
        onChange={(status) => onChange({ status })}
      />
      <FilterSelect
        label="정렬"
        options={SORTS}
        value={filters.sortBy}
        onChange={(sortBy) => onChange({ sortBy })}
      />
    </div>
  );
};
