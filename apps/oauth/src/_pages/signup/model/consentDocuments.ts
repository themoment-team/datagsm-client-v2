import type { AgreementDocument } from './agreementDocument';
import {
  ACCOUNT_ITEMS,
  DATA_RECIPIENT,
  STUDENT_OPTIONAL_ITEMS,
  STUDENT_RETENTION,
  STUDENT_SCHOOL_ITEMS,
  TEACHER_REQUIRED_ITEMS,
} from './privacyPolicy';
import type { SignUpObjectType } from './signUpSchema';

const REFUSAL = '4. 동의를 거부할 권리';

// 「개인정보 보호법」 제15조제2항이 동의받을 때 알리라고 정한 네 가지(목적, 항목, 기간, 거부권)다.
export const COLLECTION_CONSENT: Record<SignUpObjectType, AgreementDocument> = {
  STUDENT: {
    title: '개인정보 수집·이용 동의',
    sections: [
      {
        title: '1. 수집·이용 목적',
        items: [
          '학교 구성원 확인, 회원 관리, 로그인',
          '교내 서비스 개발에 필요한 학생 데이터 관리',
          '프로젝트 등록과 참여자 확인',
        ],
      },
      {
        title: '2. 수집 항목',
        items: [
          `가입할 때 입력(필수): ${ACCOUNT_ITEMS}`,
          `선생님이 학교 디스코드에 올린 자료를 운영팀이 모아 정리(필수): ${STUDENT_SCHOOL_ITEMS}`,
          `가입한 뒤 입력(선택): ${STUDENT_OPTIONAL_ITEMS}`,
        ],
      },
      {
        title: '3. 보유 및 이용 기간',
        items: ['계정 정보: 회원 탈퇴 때까지', ...STUDENT_RETENTION],
      },
      {
        title: REFUSAL,
        body: '동의하지 않을 수 있습니다. 다만 필수 항목은 서비스 제공에 꼭 필요해 동의하지 않으면 가입할 수 없습니다. 선택 항목은 입력하지 않아도 가입하고 이용할 수 있습니다.',
      },
    ],
  },
  TEACHER: {
    title: '개인정보 수집·이용 동의',
    sections: [
      {
        title: '1. 수집·이용 목적',
        items: ['학교 구성원 확인과 가입 승인', '회원 관리, 로그인'],
      },
      {
        title: '2. 수집 항목',
        items: [`필수: ${ACCOUNT_ITEMS}, ${TEACHER_REQUIRED_ITEMS}`, '선택: 소개'],
      },
      { title: '3. 보유 및 이용 기간', body: '회원 탈퇴 때까지 보관합니다.' },
      {
        title: REFUSAL,
        body: '동의하지 않을 수 있습니다. 다만 필수 항목은 서비스 제공에 꼭 필요해 동의하지 않으면 가입할 수 없습니다. 소개는 입력하지 않아도 가입할 수 있습니다.',
      },
    ],
  },
};

// 「개인정보 보호법」 제17조제2항이 알리라고 정한 다섯 가지(받는 자, 목적, 항목, 기간, 거부권)다.
// OpenAPI와 이벤트가 제공하는 것은 학생 데이터뿐이라 학생에게만 받는다.
export const PROVISION_CONSENT: AgreementDocument = {
  title: '개인정보 제3자 제공 동의',
  sections: [
    { title: '1. 제공받는 자', body: `${DATA_RECIPIENT.name}에게 제공합니다.` },
    { title: '2. 이용 목적', body: `${DATA_RECIPIENT.purpose}에 이용합니다.` },
    { title: '3. 제공 항목', body: DATA_RECIPIENT.items },
    { title: '4. 보유 및 이용 기간', body: DATA_RECIPIENT.retention },
    {
      title: '5. 동의를 거부할 권리',
      body: '동의하지 않을 수 있습니다. 다만 DataGSM은 학생 데이터를 교내 서비스에 제공하는 서비스라 동의하지 않으면 가입할 수 없습니다.',
    },
    {
      title: '6. DataGSM 계정으로 다른 서비스에 로그인할 때',
      body: '로그인하는 서비스에 제공하는 정보는 여기서 동의받지 않습니다. 로그인할 때 나오는 동의 화면에서 서비스와 제공 항목을 확인하고 따로 동의합니다.',
    },
  ],
};
