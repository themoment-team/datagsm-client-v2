import type { AgreementDocument } from './agreementDocument';
import { COLLECTION_CONSENT, PROVISION_CONSENT } from './consentDocuments';
import type { SignUpAgreementName, SignUpObjectType } from './signUpSchema';
import { TERMS_OF_SERVICE } from './termsOfService';

interface SignUpAgreement {
  name: SignUpAgreementName;
  label: string;
  document: AgreementDocument;
}

const TERMS: SignUpAgreement = {
  name: 'agreedTerms',
  label: '[필수] 이용약관 동의',
  document: TERMS_OF_SERVICE,
};

const collection = (objectType: SignUpObjectType): SignUpAgreement => ({
  name: 'agreedCollection',
  label: '[필수] 개인정보 수집·이용 동의',
  document: COLLECTION_CONSENT[objectType],
});

// 가입 API가 동의 여부를 받지 않아 거부한 학생을 제공 대상에서 뺄 수 없다. 그래서 선택이 아니라 필수로 받는다.
const PROVISION: SignUpAgreement = {
  name: 'agreedProvision',
  label: '[필수] 개인정보 제3자 제공 동의',
  document: PROVISION_CONSENT,
};

// 가입 화면에 보이는 순서다. 어떤 동의가 필수인지는 signUpSchema의 REQUIRED_AGREEMENTS가 정한다.
export const SIGN_UP_AGREEMENTS: Record<SignUpObjectType, readonly SignUpAgreement[]> = {
  STUDENT: [TERMS, collection('STUDENT'), PROVISION],
  TEACHER: [TERMS, collection('TEACHER')],
};
