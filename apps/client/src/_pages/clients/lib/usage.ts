import type { ClientUsage, UsagePeriod } from '../model/types';

// 서버(datagsm-oauth-userinfo application.yml)의 OAuth 클라이언트 요청 한도다. 문서 /oauth/http '요청 한도'와 같다.
// Figma 문구는 분당 600회지만 서버 값을 따른다.
export const RATE_LIMIT_PER_MINUTE = 300;

// 이 이상이면 사용률을 오류색으로 칠하고 한도에 가깝다고 알린다(Figma 96%는 오류색, 72%·81%는 기본색).
export const NEAR_LIMIT_PERCENT = 90;

export const USAGE_PERIODS: { value: UsagePeriod; label: string }[] = [
  { value: '24h', label: '24시간' },
  { value: '7d', label: '7일' },
  { value: '30d', label: '30일' },
];

const countFormat = new Intl.NumberFormat('ko-KR');
const percentFormat = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });

export const formatCount = (value: number) => countFormat.format(value);

// 측정값이 없으면(null) 줄표로 둔다.
export const formatPercent = (value: number | null) =>
  value === null ? '–' : `${percentFormat.format(value)}%`;

export const isNearLimit = (peakUsagePercent: number | null) =>
  peakUsagePercent !== null && peakUsagePercent >= NEAR_LIMIT_PERCENT;

// 사용자는 모두 한국에 있으므로 날짜를 한국 시간으로 쓴다. 예: 11월 10일
const dayFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'long',
  day: 'numeric',
});

export interface UsageAxis {
  // bars면 막대마다 아래에 이름을 둔다(Figma 7일). spread면 몇 개만 양 끝까지 고르게 벌린다(Figma 24시간).
  kind: 'bars' | 'spread';
  labels: string[];
}

// 7일은 구간이 지금에서 하루씩 거꾸로 잘린 것이라 구간 끝 날짜로 이름을 짓고, 마지막(지금으로 끝나는) 구간은 '오늘'이다.
// 30일 축은 Figma에 없어 24시간처럼 몇 개만 고르게 둔다.
export const getUsageAxis = (usage: ClientUsage): UsageAxis => {
  if (usage.period === '7d') {
    return {
      kind: 'bars',
      labels: usage.series.map((point, index) =>
        index === usage.series.length - 1 ? '오늘' : dayFormat.format(new Date(point.to)),
      ),
    };
  }

  if (usage.period === '30d') {
    return { kind: 'spread', labels: ['30일 전', '20일 전', '10일 전', '오늘'] };
  }

  return { kind: 'spread', labels: ['24시간 전', '18시간 전', '12시간 전', '6시간 전', '지금'] };
};
