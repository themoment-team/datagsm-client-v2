// 서버 상태 이력 API(datagsm-server /v1/server-status)의 응답이다.
// 날짜와 시각은 시간대 표시가 없는 한국 시간이다(예: 2026-12-05, 2026-12-05T14:02:00).
export type ServerType = 'WEB' | 'OPENAPI' | 'OAUTH_AUTHORIZATION' | 'OAUTH_USERINFO';

// 한 구간의 대표 상태는 장애 > 배포 중 > 정상 > 기록 없음 순으로 서버가 정한다.
export type HistoryStatus = 'OPERATIONAL' | 'DEPLOYING' | 'OUTAGE' | 'NO_DATA';

export interface DailyStatus {
  date: string;
  status: HistoryStatus;
  uptime: number | null;
}

export interface DailyStatusList {
  startDate: string;
  endDate: string;
  servers: {
    serverType: ServerType;
    serverName: string;
    uptime: number | null;
    // 오래된 날짜부터 90일이다.
    days: DailyStatus[];
  }[];
}

export interface HourlyStatus {
  hour: number;
  status: HistoryStatus;
  uptime: number | null;
  averageResponseTimeMs: number | null;
}

export interface StatusChange {
  changedAt: string;
  previousStatus: HistoryStatus | null;
  currentStatus: HistoryStatus;
}

export interface ServerDayStatus {
  serverType: ServerType;
  serverName: string;
  status: HistoryStatus;
  uptime: number | null;
  // 0시부터 23시까지 24개다. 아직 지나지 않은 시간은 NO_DATA다.
  hours: HourlyStatus[];
  // 오래된 순이다.
  changes: StatusChange[];
}

export interface DayStatusDetail {
  date: string;
  servers: ServerDayStatus[];
}

export interface Incident {
  serverType: ServerType;
  serverName: string;
  startedAt: string;
  endedAt: string | null;
  // 진행 중이면 지금까지의 시간이다.
  durationSeconds: number;
  ongoing: boolean;
}

export interface IncidentList {
  // 최근 순이다.
  incidents: Incident[];
}

// 막대나 최근 장애 줄에서 고른 날이다. 고른 막대 하나만 테두리로 표시하려고 서버도 함께 둔다.
export interface SelectedDay {
  date: string;
  serverType: ServerType;
}
