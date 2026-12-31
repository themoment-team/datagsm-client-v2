import type { ApiKey } from '../model/apiKey';

export type ApiKeyStatus = 'expired' | 'expiringSoon' | 'active';

// v1 사용자 화면이 만료 경고를 보이던 기준과 같다. Figma 예시(만료 9일 전이 '만료 임박')와도 맞는다.
const EXPIRING_SOON_DAYS = 10;
const DIALOG_NAME_LENGTH = 40;
// 서버의 갱신 기간(renewal-period-days)과 같다.
export const RENEWAL_PERIOD_DAYS = 15;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// 서버 시각은 한국 시각이므로 브라우저 시간대와 상관없이 +09:00으로 읽는다.
const parseServerTime = (dateTime: string) => Date.parse(`${dateTime.slice(0, 19)}+09:00`);

// expiresInDays는 만료된 키와 하루가 안 남은 키가 모두 0이라, 만료됐는지는 만료 시각으로 가린다.
export const getApiKeyStatus = ({
  expiresAt,
  expiresInDays,
}: Pick<ApiKey, 'expiresAt' | 'expiresInDays'>): ApiKeyStatus => {
  if (parseServerTime(expiresAt) <= Date.now()) return 'expired';

  return expiresInDays <= EXPIRING_SOON_DAYS ? 'expiringSoon' : 'active';
};

// 갱신 기간이 지난 키를 연장하려 하면 서버가 그 키를 삭제하므로, 요청하기 전에 막는 데 쓴다.
export const isRenewalPeriodOver = ({ expiresAt }: Pick<ApiKey, 'expiresAt'>) =>
  parseServerTime(expiresAt) + RENEWAL_PERIOD_DAYS * DAY < Date.now();

// 서버는 원래 만료일이 아니라 지금부터 days일 뒤를 새 만료 시각으로 정한다. 서버와 같은 한국 시각 글자로 준다.
export const getExtendedExpiresAt = (days: number) =>
  new Date(Date.now() + days * DAY + 9 * HOUR).toISOString().slice(0, 19);

// 화면에는 날짜만 보이므로 날짜로 비교한다. 앞당겨지면 음수, 같은 날이면 0, 미뤄지면 양수다.
export const compareDate = (a: string, b: string) => a.slice(0, 10).localeCompare(b.slice(0, 10));

// 설명은 비어 있을 수 있어, 없으면 ID로 부른다.
export const getApiKeyName = ({ id, description }: Pick<ApiKey, 'id' | 'description'>) =>
  description?.trim() || `API 키 ${id}`;

// 설명은 500자까지라 그대로 창 제목에 넣으면 버튼이 화면 밖으로 밀린다.
export const getDialogName = (apiKey: Pick<ApiKey, 'id' | 'description'>) => {
  const name = getApiKeyName(apiKey);
  // 글자(코드 포인트) 단위로 나눈다. slice로 자르면 경계에 걸린 이모지가 깨진다.
  const characters = Array.from(name);

  return characters.length > DIALOG_NAME_LENGTH
    ? `${characters.slice(0, DIALOG_NAME_LENGTH).join('')}…`
    : name;
};

// Date로 바꾸면 브라우저 시간대에 따라 날짜가 달라질 수 있어 글자를 잘라 쓴다.
// '2026-08-19T09:30:00' → '2026.08.19'
export const formatDate = (dateTime: string) => dateTime.slice(0, 10).replaceAll('-', '.');

// '2026-08-19T09:30:00' → '2026년 8월 19일'
export const formatLongDate = (dateTime: string) => {
  const [year, month, day] = dateTime.slice(0, 10).split('-').map(Number);

  return `${year}년 ${month}월 ${day}일`;
};
