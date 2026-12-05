// 인가 서버 GET /v1/oauth/sessions/{token} 응답의 data다.
// token은 인가 서버가 로그인 화면으로 보낼 때 붙이는 값(/oauth/authorize?token=...)이다.
export interface OauthSession {
  serviceName: string;
  // 조회 시각에 세션 유효 시간(10분)을 더한 epoch ms다. 실제로 남은 시간이 아니라 조회할 때마다 늘어난다.
  expiresAt: number;
  requestedScopes: OauthRequestedScope[];
}

export interface OauthRequestedScope {
  // `{applicationId}:{scopeName}` 형태다.
  scope: string;
  description: string;
  applicationName: string;
}
