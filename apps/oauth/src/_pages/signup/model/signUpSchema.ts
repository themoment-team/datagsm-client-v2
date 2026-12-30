import { z } from 'zod';

import { checkNewPassword, CODE_LENGTH, SchoolEmailIdSchema, toSchoolEmail } from '@/shared/lib';

export type SignUpObjectType = 'STUDENT' | 'TEACHER';

// 선생님 소속 부서. 서버 TeacherDepartment enum과 같은 값이고 이름은 서버가 정한 표시 이름이다.
export const TEACHER_DEPARTMENTS = [
  { value: 'MEISTER', label: '마이스터부' },
  { value: 'DORMITORY', label: '사감선생님' },
  { value: 'GRADE', label: '학년부' },
  { value: 'ACADEMIC_AFFAIRS', label: '교무부' },
  { value: 'PROFESSIONAL_EDUCATION', label: '전문교육부' },
  { value: 'EMPLOYMENT_CAREER', label: '취업진로부' },
  { value: 'ADMINISTRATION', label: '행정실' },
] as const;

export type TeacherDepartment = (typeof TEACHER_DEPARTMENTS)[number]['value'];

const DEPARTMENT_VALUES = TEACHER_DEPARTMENTS.map(({ value }) => value) as [
  TeacherDepartment,
  ...TeacherDepartment[],
];

// 가입할 때 받는 동의다. 제3자 제공은 학생 데이터에만 해당해 선생님에게는 받지 않는다.
const AGREEMENT_MESSAGE = {
  agreedTerms: '이용약관에 동의하세요',
  agreedCollection: '개인정보 수집·이용에 동의하세요',
  agreedProvision: '개인정보 제3자 제공에 동의하세요',
} as const;

export type SignUpAgreementName = keyof typeof AGREEMENT_MESSAGE;

export const REQUIRED_AGREEMENTS: Record<SignUpObjectType, readonly SignUpAgreementName[]> = {
  STUDENT: ['agreedTerms', 'agreedCollection', 'agreedProvision'],
  TEACHER: ['agreedTerms', 'agreedCollection'],
};

// 칸 순서대로 검사해 위에서부터 오류를 보인다. 범위는 서버 CreateAccountReqDto 검증과 같다(비밀번호 8~100자, 이름 10자, 소개 100자).
// verified는 입력칸이 아니라 이메일 인증을 마쳤는지다. 마치지 않았으면 인증 코드 칸에 알린다.
const createSignUpSchema = (objectType: SignUpObjectType) =>
  z
    .object({
      emailId: SchoolEmailIdSchema,
      code: z.string(),
      verified: z.boolean(),
      password: z.string(),
      passwordConfirm: z.string(),
      name: z.string().trim().max(10, '성함은 10자까지 입력할 수 있습니다'),
      department: z.string(),
      description: z.string().trim().max(100, '소개는 100자까지 입력할 수 있습니다'),
      agreedTerms: z.boolean(),
      agreedCollection: z.boolean(),
      agreedProvision: z.boolean(),
    })
    .superRefine((values, ctx) => {
      const issue = (path: string, message: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message });

      if (!values.verified) {
        issue(
          'code',
          values.code !== '' && values.code.length !== CODE_LENGTH
            ? `인증 코드는 ${CODE_LENGTH}자리입니다`
            : '이메일 인증을 마치세요',
        );
      }

      checkNewPassword(ctx, values);

      if (objectType === 'TEACHER') {
        if (values.name === '') issue('name', '성함을 입력하세요');
        if (!(DEPARTMENT_VALUES as string[]).includes(values.department)) {
          issue('department', '소속 부서를 고르세요');
        }
      }

      for (const name of REQUIRED_AGREEMENTS[objectType]) {
        if (!values[name]) issue(name, AGREEMENT_MESSAGE[name]);
      }
    });

export const STUDENT_SIGN_UP_SCHEMA = createSignUpSchema('STUDENT');
export const TEACHER_SIGN_UP_SCHEMA = createSignUpSchema('TEACHER');

export type SignUpFormValues = z.input<typeof STUDENT_SIGN_UP_SCHEMA>;

export const SIGN_UP_DEFAULT_VALUES: SignUpFormValues = {
  emailId: '',
  code: '',
  verified: false,
  password: '',
  passwordConfirm: '',
  name: '',
  department: '',
  description: '',
  agreedTerms: false,
  agreedCollection: false,
  agreedProvision: false,
};

// 인가 서버 POST /v1/accounts 본문(CreateAccountReqDto)이다. 학생은 선생님 항목을 보내지 않는다.
export type CreateAccountRequest =
  | { objectType: 'STUDENT'; email: string; password: string; code: string }
  | {
      objectType: 'TEACHER';
      email: string;
      password: string;
      code: string;
      name: string;
      department: TeacherDepartment;
      description?: string;
    };

export const toCreateAccountRequest = (
  objectType: SignUpObjectType,
  values: z.output<typeof STUDENT_SIGN_UP_SCHEMA>,
): CreateAccountRequest => {
  const account = {
    email: toSchoolEmail(values.emailId),
    password: values.password,
    code: values.code,
  };

  if (objectType === 'STUDENT') return { objectType, ...account };

  return {
    objectType,
    ...account,
    name: values.name,
    department: values.department as TeacherDepartment,
    description: values.description || undefined,
  };
};
