import { expect, it } from 'vitest';

import { SIGN_UP_AGREEMENTS } from './signUpAgreements';
import { REQUIRED_AGREEMENTS } from './signUpSchema';

it.each(['STUDENT', 'TEACHER'] as const)(
  '%s 화면에 보이는 동의와 스키마가 요구하는 동의가 같다',
  (objectType) => {
    expect(SIGN_UP_AGREEMENTS[objectType].map(({ name }) => name)).toEqual(
      REQUIRED_AGREEMENTS[objectType],
    );
  },
);
