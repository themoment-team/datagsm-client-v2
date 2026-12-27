import { clubQueries, type ClubType } from '@datagsm/core/entities/club';
import type { Student, StudentClub } from '@datagsm/core/entities/student';
import { SelectField } from '@datagsm/core/shared/ui/select-field';
import { TextButton } from '@datagsm/core/shared/ui/text-button';
import { useQuery } from '@tanstack/react-query';
import type { UseFormRegister } from 'react-hook-form';

import { get } from '@/shared/api';

import type { StudentFormInput } from '../model/studentFormSchema';

interface StudentFormClubFieldsProps {
  student?: Student;
  register: UseFormRegister<StudentFormInput>;
  // 전공동아리를 고르지 않았을 때만 첫 항목을 안내 문구로 보여 준다.
  hasMajorClub: boolean;
  disabled: boolean;
}

// 목록에 없는 지금 동아리(폐지됐거나 목록을 아직 못 받음)도 항목으로 둔다. 빠지면 선택 칸이 비어 보인다.
const withCurrentClub = (clubs: StudentClub[], current?: StudentClub | null) =>
  !current || clubs.some(({ id }) => id === current.id) ? clubs : [current, ...clubs];

const renderOptions = (clubs: StudentClub[]) =>
  clubs.map(({ id, name }) => (
    <option key={id} value={id}>
      {name}
    </option>
  ));

export const StudentFormClubFields = ({
  student,
  register,
  hasMajorClub,
  disabled,
}: StudentFormClubFieldsProps) => {
  const { data, isError, refetch } = useQuery(
    clubQueries.list(get, { page: 0, size: 1000, sortBy: 'NAME', clubStatus: 'ACTIVE' }),
  );
  const getClubs = (type: ClubType, current?: StudentClub | null) =>
    withCurrentClub(data?.clubs.filter((club) => club.type === type) ?? [], current);
  // 목록이 없으면 칸을 막는다. 폼 값은 그대로라 저장해도 지금 동아리가 남는다.
  const isDisabled = disabled || !data;

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="전공동아리"
          disabled={isDisabled}
          className="min-w-0"
          {...register('majorClubId')}
        >
          <option value="">{hasMajorClub ? '없음' : '전공동아리를 고르세요'}</option>
          {renderOptions(getClubs('MAJOR_CLUB', student?.majorClub))}
        </SelectField>
        <SelectField
          label="자율동아리"
          disabled={isDisabled}
          className="min-w-0"
          {...register('autonomousClubId')}
        >
          <option value="">없음</option>
          {renderOptions(getClubs('AUTONOMOUS_CLUB', student?.autonomousClub))}
        </SelectField>
      </div>
      {isError && !data && (
        <div role="alert" className="flex items-center gap-2 text-label-14 text-foreground-muted">
          <p>동아리를 불러오지 못해 지금은 바꿀 수 없습니다</p>
          <TextButton onClick={() => void refetch()}>다시 시도</TextButton>
        </div>
      )}
    </div>
  );
};
