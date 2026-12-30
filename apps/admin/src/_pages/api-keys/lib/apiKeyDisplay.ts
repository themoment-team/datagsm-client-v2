import type { ApiKey } from '../model/apiKey';

export type ApiKeyStatus = 'expired' | 'expiringSoon' | 'active';

// v1 사용자 화면이 만료 경고를 보이던 기준과 같다. Figma 예시(만료 9일 전이 '만료 임박')와도 맞는다.
const EXPIRING_SOON_DAYS = 10;
const DIALOG_NAME_LENGTH = 40;

// expiresInDays는 만료된 키와 하루가 안 남은 키가 모두 0이라, 만료됐는지는 만료 시각으로 가린다.
// 서버 시각은 한국 시각이므로 브라우저 시간대와 상관없이 +09:00으로 읽는다.
export const getApiKeyStatus = ({
  expiresAt,
  expiresInDays,
}: Pick<ApiKey, 'expiresAt' | 'expiresInDays'>): ApiKeyStatus => {
  if (Date.parse(`${expiresAt.slice(0, 19)}+09:00`) <= Date.now()) return 'expired';

  return expiresInDays <= EXPIRING_SOON_DAYS ? 'expiringSoon' : 'active';
};

// 설명은 비어 있을 수 있어, 없으면 ID로 부른다.
export const getApiKeyName = ({ id, description }: Pick<ApiKey, 'id' | 'description'>) =>
  description?.trim() || `API 키 ${id}`;

// 설명은 500자까지라 그대로 창 제목에 넣으면 버튼이 화면 밖으로 밀린다.
export const getDialogName = (apiKey: Pick<ApiKey, 'id' | 'description'>) => {
  const name = getApiKeyName(apiKey);

  return name.length > DIALOG_NAME_LENGTH ? `${name.slice(0, DIALOG_NAME_LENGTH)}…` : name;
};

// Date로 바꾸면 브라우저 시간대에 따라 날짜가 달라질 수 있어 글자를 잘라 쓴다.
// '2026-08-19T09:30:00' → '2026.08.19'
export const formatDate = (dateTime: string) => dateTime.slice(0, 10).replaceAll('-', '.');

// '2026-08-19T09:30:00' → '2026년 8월 19일'
export const formatLongDate = (dateTime: string) => {
  const [year, month, day] = dateTime.slice(0, 10).split('-').map(Number);

  return `${year}년 ${month}월 ${day}일`;
};
