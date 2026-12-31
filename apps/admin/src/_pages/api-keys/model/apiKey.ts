// 관리자 목록 API가 주는 API 키다. 키 값은 서버가 가운데를 가려서 준다.
// 발급한 계정은 응답에 없다. 서버가 주기 시작하면 상세 칸에 더한다(이슈 #107).
export interface ApiKey {
  id: number;
  apiKey: string;
  // 시간대 표시가 없는 한국 시각이다('2026-08-19T09:30:00').
  expiresAt: string;
  // 만료까지 남은 일수. 이미 만료됐으면 0이다.
  expiresInDays: number;
  scopes: string[];
  description: string | null;
}

export interface ApiKeyList {
  totalPages: number;
  totalElements: number;
  apiKeys: ApiKey[];
}

export interface ApiKeyListParams {
  isExpired?: boolean;
  isRenewable?: boolean;
  page: number;
  size: number;
}
