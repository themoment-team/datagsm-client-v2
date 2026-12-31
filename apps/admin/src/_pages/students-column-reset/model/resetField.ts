// 비울 수 있는 정보. 화면과 확인 문구에 이 순서로 나온다(Figma 1089:58482).
// particle은 확인 문구에서 이 정보가 마지막에 올 때 붙는 조사다.
export const RESET_FIELDS = [
  { value: 'STUDENT_NUMBER', label: '학번', particle: '을' },
  { value: 'DORMITORY_ROOM_NUMBER', label: '기숙사 호실', particle: '을' },
  { value: 'MAJOR_CLUB', label: '전공동아리', particle: '를' },
  { value: 'AUTONOMOUS_CLUB', label: '자율동아리', particle: '를' },
] as const;

export type ResetField = (typeof RESET_FIELDS)[number]['value'];

export const toggleResetField = (fields: ResetField[], field: ResetField) =>
  RESET_FIELDS.map(({ value }) => value).filter((value) =>
    value === field ? !fields.includes(value) : fields.includes(value),
  );

export const getResetConfirmTitle = (studentCount: number, fields: ResetField[]) => {
  const selected = RESET_FIELDS.filter(({ value }) => fields.includes(value));
  const labels = selected.map(({ label }) => label).join('·');

  return `학생 ${studentCount}명의 ${labels}${selected.at(-1)?.particle ?? ''} 초기화할까요?`;
};
