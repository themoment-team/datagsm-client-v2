import { z } from 'zod';

// 관리자가 학생에게 정보 변경을 요청하면 로그인이 422로 막힌다. 그때 받아야 할 항목이다.
// 인가 서버 POST /v1/oauth/authorize/data-edit-requirements 응답(StudentDataEditRequestResDto)과 같다.
export const DATA_EDIT_FIELDS = [
  'STUDENT_NUMBER',
  'DORMITORY_ROOM_NUMBER',
  'AUTONOMOUS_CLUB',
  'MAJOR_CLUB',
] as const;

export type DataEditFieldName = (typeof DATA_EDIT_FIELDS)[number];

export interface DataEditOption {
  // 동아리 ID. 무소속은 0이고 서버가 목록 맨 앞에 넣어 준다.
  value: number;
  label: string;
}

export interface DataEditField {
  name: DataEditFieldName;
  // 동아리 항목에만 있다.
  options?: DataEditOption[];
}

// 항목 이름은 서버 enum을 손으로 맞춘 값이라 화면이 모르는 이름이 올 수 있다.
// 모르는 항목을 빼고 제출하면 서버가 다시 422로 막아 같은 화면을 오가게 되므로, 하나라도 모르면 쓰지 않는다.
export const isKnownDataEditField = (field: { name: string }): field is DataEditField =>
  (DATA_EDIT_FIELDS as readonly string[]).includes(field.name);

// Figma "Modal/info1"·"Modal/info2"처럼 입력칸(학번, 기숙사 호실)과 동아리 선택을 두 단계로 나눈다.
// 요청받지 않은 항목은 그리지 않고, 항목이 하나도 없는 단계는 건너뛴다.
export const DATA_EDIT_STEPS: DataEditFieldName[][] = [
  ['STUDENT_NUMBER', 'DORMITORY_ROOM_NUMBER'],
  ['AUTONOMOUS_CLUB', 'MAJOR_CLUB'],
];

// 학번은 학년(1) + 반(1) + 번호(2) 네 자리로 받는다. 예: 2103 = 2학년 1반 3번.
// 범위는 서버 OauthAuthorizeSubmitReqDto의 검증(학년 1~3, 반 1~4, 번호 1~18, 호실 201~518)과 같다.
const StudentNumberSchema = z
  .string()
  .trim()
  .min(1, '학번을 입력하세요')
  .regex(/^\d{4}$/, '학번은 네 자리 숫자입니다')
  .refine((value) => {
    const grade = Number(value[0]);
    const classNumber = Number(value[1]);
    const number = Number(value.slice(2));
    return (
      grade >= 1 &&
      grade <= 3 &&
      classNumber >= 1 &&
      classNumber <= 4 &&
      number >= 1 &&
      number <= 18
    );
  }, '학년 1~3, 반 1~4, 번호 01~18로 입력하세요');

const DormitoryRoomSchema = z
  .string()
  .trim()
  .min(1, '기숙사 호실을 입력하세요')
  .regex(/^\d{3}$/, '호실은 세 자리 숫자입니다')
  .refine(
    (value) => Number(value) >= 201 && Number(value) <= 518,
    '201호부터 518호 사이로 입력하세요',
  );

// 선택칸 값은 문자열이다. 무소속(0)도 골라야 하므로 빈 값만 막는다.
const ClubSchema = (label: string) => z.string().min(1, `${label}를 고르세요`);

const FIELD_SCHEMAS: Record<DataEditFieldName, z.ZodType<string>> = {
  STUDENT_NUMBER: StudentNumberSchema,
  DORMITORY_ROOM_NUMBER: DormitoryRoomSchema,
  AUTONOMOUS_CLUB: ClubSchema('자율동아리'),
  MAJOR_CLUB: ClubSchema('전공동아리'),
};

// 폼 값은 항목 이름을 키로 하는 문자열이다. 요청된 항목만 검증한다.
export type DataEditValues = Partial<Record<DataEditFieldName, string>>;

export const createDataEditSchema = (names: DataEditFieldName[]) =>
  z.object(Object.fromEntries(names.map((name) => [name, FIELD_SCHEMAS[name]]))) as z.ZodType<
    DataEditValues,
    DataEditValues
  >;

// 로그인 요청(POST /v1/oauth/authorize)에 함께 싣는 값이다. 서버 OauthAuthorizeSubmitReqDto의 선택 필드와 같다.
export interface DataEditPayload {
  studentGrade?: number;
  studentClass?: number;
  studentNumber?: number;
  dormitoryRoomNumber?: number;
  majorClubId?: number;
  autonomousClubId?: number;
}

export const toDataEditPayload = (values: DataEditValues): DataEditPayload => {
  const payload: DataEditPayload = {};
  const { STUDENT_NUMBER, DORMITORY_ROOM_NUMBER, AUTONOMOUS_CLUB, MAJOR_CLUB } = values;

  if (STUDENT_NUMBER) {
    payload.studentGrade = Number(STUDENT_NUMBER[0]);
    payload.studentClass = Number(STUDENT_NUMBER[1]);
    payload.studentNumber = Number(STUDENT_NUMBER.slice(2));
  }
  if (DORMITORY_ROOM_NUMBER) payload.dormitoryRoomNumber = Number(DORMITORY_ROOM_NUMBER);
  if (AUTONOMOUS_CLUB) payload.autonomousClubId = Number(AUTONOMOUS_CLUB);
  if (MAJOR_CLUB) payload.majorClubId = Number(MAJOR_CLUB);

  return payload;
};
