import { z } from 'zod';

// 학교 계정 도메인이다. 로그인·회원가입 입력칸은 아이디만 받고 이 값을 칸 안 오른쪽에 고정으로 보여 준다.
export const SCHOOL_EMAIL_DOMAIN = '@gsm.hs.kr';

// 이메일 전체를 붙여 넣는 경우가 있어 학교 도메인으로 끝나면 떼어 내고 아이디만 남긴다. 도메인은 대소문자를 가리지 않는다.
const stripSchoolDomain = (value: string) =>
  value.toLowerCase().endsWith(SCHOOL_EMAIL_DOMAIN)
    ? value.slice(0, -SCHOOL_EMAIL_DOMAIN.length)
    : value;

// 이메일 아이디 칸의 값이다. 도메인을 떼고도 @가 남으면 형식이 틀린 것이다(Figma "케이스 / 로그인 · 이메일 형식 오류").
export const SchoolEmailIdSchema = z
  .string()
  .trim()
  .transform(stripSchoolDomain)
  .pipe(
    z
      .string()
      .trim()
      .min(1, '이메일 아이디를 입력하세요')
      .refine((value) => !value.includes('@'), '이메일 형식을 확인하세요'),
  );

export const toSchoolEmail = (emailId: string) => `${emailId}${SCHOOL_EMAIL_DOMAIN}`;

// 폼의 원본 값(getValues)에서 이메일을 만든다. 원본은 스키마 변환 전이라 붙여 넣은 도메인이 남아 있을 수 있으므로
// 스키마를 다시 태워 아이디만 남긴다. 검증(trigger)을 통과한 값에만 쓴다. 통과하지 않은 값이면 던진다.
export const parseSchoolEmail = (rawEmailId: string) =>
  toSchoolEmail(SchoolEmailIdSchema.parse(rawEmailId));
