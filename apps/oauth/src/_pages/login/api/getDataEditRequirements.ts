'use server';

import { ApiError, type ApiResponse } from '@datagsm/core/shared/api';

import { post } from '@/shared/api/index.server';

import { type DataEditField, isKnownDataEditField } from '../model/dataEdit';
import type { LoginRequest } from '../model/loginSchema';

export type DataEditRequirementsResult =
  | { ok: true; fields: DataEditField[] }
  | { ok: false; reason: 'unsupported' | 'too-many-attempts' | 'unavailable' };

interface DataEditRequirementsResponse {
  fields: { name: string; options?: DataEditField['options'] }[];
}

// 로그인이 422(정보 변경 요청)로 막혔을 때 받아야 할 항목과 동아리 선택지를 가져온다.
// 인가 서버가 비밀번호를 다시 확인하므로 로그인에 쓴 이메일·비밀번호를 그대로 보낸다.
export const getDataEditRequirements = async ({
  email,
  password,
}: LoginRequest): Promise<DataEditRequirementsResult> => {
  try {
    const { data } = await post<ApiResponse<DataEditRequirementsResponse>, LoginRequest>(
      '/v1/oauth/authorize/data-edit-requirements',
      { email, password },
    );

    if (data.fields.length === 0 || !data.fields.every(isKnownDataEditField)) {
      return { ok: false, reason: 'unsupported' };
    }

    return { ok: true, fields: data.fields };
  } catch (error) {
    if (error instanceof ApiError && error.status === 429) {
      return { ok: false, reason: 'too-many-attempts' };
    }
    return { ok: false, reason: 'unavailable' };
  }
};
