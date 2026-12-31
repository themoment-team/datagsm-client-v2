import { z } from 'zod';

import {
  type EnrolledStudentRole,
  getMajorByClassNum,
  type Student,
  type StudentMajor,
  type StudentSex,
} from '@/entities/student';

// 서버 CreateStudentReqDto·UpdateStudentReqDto와 같은 규칙이다.
const NAME_MAX_LENGTH = 30;
const EMAIL_MAX_LENGTH = 50;
const DORMITORY_ROOM_MIN = 201;
const DORMITORY_ROOM_MAX = 518;

export const ENROLLED_STUDENT_ROLES = [
  'GENERAL_STUDENT',
  'STUDENT_COUNCIL',
  'DORMITORY_MANAGER',
] as const satisfies EnrolledStudentRole[];

export const STUDENT_SEXES = ['MAN', 'WOMAN'] as const satisfies StudentSex[];

// 선택 칸의 값(문자열)을 정해진 값 하나로 바꾼다. 고르지 않은 칸은 ''이다.
const selectSchema = <T extends string>(values: readonly T[], message: string) =>
  z.string().transform((value, context): T => {
    const selected = values.find((candidate) => candidate === value);

    if (selected === undefined) {
      context.addIssue({ code: 'custom', message });
      return z.NEVER;
    }

    return selected;
  });

// 네 자리 학번(2107)을 학년·반·번호로 나눈다. 서버는 1~3학년, 1~4반, 1~18번만 받는다.
const parseStudentNumber = (value: string) => {
  const match = /^([1-3])([1-4])(\d{2})$/.exec(value.trim());
  const number = Number(match?.[3]);

  if (!match || number < 1 || number > 18) return null;

  return { grade: Number(match[1]), classNum: Number(match[2]), number };
};

const studentNumberSchema = z.string().transform((value, context) => {
  const parsed = parseStudentNumber(value);

  if (!parsed) {
    context.addIssue({
      code: 'custom',
      message: /^\d{4}$/.test(value.trim())
        ? '1~3학년, 1~4반, 1~18번만 쓸 수 있습니다'
        : '학번을 네 자리로 입력하세요(예: 2107)',
    });
    return z.NEVER;
  }

  return parsed;
});

// Figma는 '315호'로 보여 준다. '호'는 붙여도, 붙이지 않아도 받는다.
const dormitoryRoomSchema = z.string().transform((value, context) => {
  const text = value.trim();

  if (text === '') return null;

  const room = /^\d{3}\s*호?$/.test(text) ? parseInt(text, 10) : NaN;

  if (!(room >= DORMITORY_ROOM_MIN && room <= DORMITORY_ROOM_MAX)) {
    context.addIssue({
      code: 'custom',
      message: `${DORMITORY_ROOM_MIN}~${DORMITORY_ROOM_MAX} 사이의 호실을 입력하세요`,
    });
    return z.NEVER;
  }

  return room;
});

const clubIdSchema = z.string().transform((value) => (value === '' ? null : Number(value)));

// 재학생으로 저장할 때만 쓴다. 졸업·자퇴로 바꾸는 요청은 구분 하나만 보내므로 다른 칸을 검사하지 않는다.
export const StudentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, '이름을 입력하세요')
    .max(NAME_MAX_LENGTH, `이름은 ${NAME_MAX_LENGTH}자까지 쓸 수 있습니다`),
  email: z
    .string()
    .trim()
    .max(EMAIL_MAX_LENGTH, `이메일은 ${EMAIL_MAX_LENGTH}자까지 쓸 수 있습니다`)
    .pipe(z.email('이메일 주소를 바르게 입력하세요')),
  sex: selectSchema(STUDENT_SEXES, '성별을 고르세요'),
  role: selectSchema(ENROLLED_STUDENT_ROLES, '구분을 고르세요'),
  studentNumber: studentNumberSchema,
  dormitoryRoom: dormitoryRoomSchema,
  majorClubId: clubIdSchema,
  autonomousClubId: clubIdSchema,
});

export type StudentFormInput = z.input<typeof StudentFormSchema>;
export type StudentFormValues = z.output<typeof StudentFormSchema>;

const REQUIRED_FIELDS = ['name', 'email', 'sex', 'role', 'studentNumber'] as const;

export const isStudentFormFilled = (input: Partial<StudentFormInput>) =>
  REQUIRED_FIELDS.every((field) => Boolean(input[field]?.trim()));

export const EMPTY_STUDENT_FORM: StudentFormInput = {
  name: '',
  email: '',
  sex: '',
  role: '',
  studentNumber: '',
  dormitoryRoom: '',
  majorClubId: '',
  autonomousClubId: '',
};

export const toStudentFormInput = (student: Student): StudentFormInput => ({
  name: student.name,
  email: student.email,
  sex: student.sex,
  role: student.role,
  studentNumber: student.studentNumber?.toString() ?? '',
  dormitoryRoom: student.dormitoryRoom === null ? '' : `${student.dormitoryRoom}호`,
  majorClubId: student.majorClub?.id.toString() ?? '',
  autonomousClubId: student.autonomousClub?.id.toString() ?? '',
});

// 학과는 서버가 반으로 정하므로 입력한 학번에서 읽어 보여 주기만 한다.
export const getMajorByStudentNumber = (studentNumber: string): StudentMajor | null => {
  const parsed = parseStudentNumber(studentNumber);

  return parsed && getMajorByClassNum(parsed.classNum);
};

export interface CreateStudentRequest {
  name: string;
  sex: StudentSex;
  email: string;
  grade: number;
  classNum: number;
  number: number;
  role: EnrolledStudentRole;
  dormitoryRoomNumber: number | null;
  majorClubId: number | null;
  autonomousClubId: number | null;
}

export interface UpdateStudentRequest extends CreateStudentRequest {
  specialty: string | null;
  githubId: string | null;
}

export const toCreateStudentRequest = ({
  studentNumber,
  dormitoryRoom,
  ...values
}: StudentFormValues): CreateStudentRequest => ({
  ...values,
  ...studentNumber,
  dormitoryRoomNumber: dormitoryRoom,
});

// 서버 PUT은 모든 값을 바꾸고 빠진 선택 값을 지운다. 창을 연 뒤 바뀐 값을 되돌리지 않게, 저장 직전에 받은 학생(latest)에
// 고친 칸만 덮어쓴다. 화면에 없는 전공과 GitHub 아이디도 latest의 값을 보낸다.
// 그 사이 졸업·자퇴하거나 학번이 지워져 고친 칸만으로는 재학생으로 저장할 수 없으면 null을 준다.
export const toUpdateStudentRequest = (
  latest: Student,
  input: StudentFormInput,
  dirtyFields: Partial<Record<keyof StudentFormInput, boolean>>,
): UpdateStudentRequest | null => {
  const changed = Object.fromEntries(
    Object.entries(input).filter(([field]) => dirtyFields[field as keyof StudentFormInput]),
  );
  const { data: values } = StudentFormSchema.safeParse({
    ...toStudentFormInput(latest),
    ...changed,
  });

  return values
    ? {
        ...toCreateStudentRequest(values),
        specialty: latest.specialty,
        githubId: latest.githubId,
      }
    : null;
};
