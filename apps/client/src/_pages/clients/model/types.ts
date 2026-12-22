// 서버 datagsm-web ClientController의 응답이다(CommonApiResponse로 감싸져 온다).
// 조회·수정 응답은 리다이렉트 URL 필드명이 redirectUrl이고, 생성 응답만 redirectUrls다(ClientResDto, CreateClientResDto).
export interface OauthClient {
  id: string;
  clientName: string;
  serviceName: string;
  redirectUrl: string[];
  // {applicationId}:{scopeName} 형식이다.
  scopes: string[];
}

export interface OauthClientList {
  totalPages: number;
  totalElements: number;
  clients: OauthClient[];
}

// client secret은 생성 응답에만 온다. 서버는 해시만 저장하므로 다시 받을 수 없다.
export interface CreatedOauthClient {
  clientId: string;
  clientSecret: string;
  clientName: string;
  serviceName: string;
  redirectUrls: string[];
  scopes: string[];
}

// GET /v1/clients/available-scopes. 애플리케이션 이름을 포함한 평면 목록이다.
export interface AvailableScope {
  scope: string;
  description: string;
  applicationName: string;
}

export interface AvailableScopeList {
  list: AvailableScope[];
}

export interface ClientRequest {
  clientName: string;
  serviceName: string;
  redirectUrls: string[];
  scopes: string[];
}

// 수정은 바꾼 필드만 보낸다. 빠진 필드는 서버가 그대로 둔다(ModifyClientReqDto).
export type UpdateClientRequest = Partial<ClientRequest>;

export type UsagePeriod = '24h' | '7d' | '30d';

// GET /v1/clients/{clientId}/usage(서버 PR #521, 아직 develop에 없음). 시각은 ISO 문자열(UTC)이다.
// 24h는 1시간 구간 24개, 7d·30d는 1일 구간 7·30개이고 구간은 지금 시각에서 거꾸로 잘라 만든다(달력 날짜가 아니다).
// hasFullCoverage가 false면 서버가 그 구간의 일부 분을 기록하지 못했다(기록 실패, 서버 중단). 그 구간 값은 일부만 센 것이다.
// 기간의 hasFullCoverage는 모든 구간이 true일 때만 true다.
export interface ClientUsagePoint {
  from: string;
  to: string;
  totalRequests: number;
  hasFullCoverage: boolean;
}

export interface ClientUsage {
  clientId: string;
  period: UsagePeriod;
  bucketSize: string;
  from: string;
  to: string;
  totalRequests: number;
  errorRequests: number;
  // 기간 중 관측한 요청 한도 최대 소진율(%). 측정값이 없으면 null이다.
  peakUsagePercent: number | null;
  errorRatePercent: number;
  hasFullCoverage: boolean;
  series: ClientUsagePoint[];
}
