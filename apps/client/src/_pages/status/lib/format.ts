const koreanTimeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Seoul',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

// 직접 측정한 시각(UTC ISO)을 한국 시간으로 쓴다. 예: 오전 10:30:12
// '오전/오후'는 Node와 브라우저의 언어 데이터에 따라 AM/PM으로 나오기도 해서 직접 붙인다.
export const formatCheckedTime = (iso: string) => {
  const [hour = '', minute, second] = koreanTimeFormat.format(new Date(iso)).split(':');
  const hour24 = Number(hour);

  return `${hour24 < 12 ? '오전' : '오후'} ${hour24 % 12 || 12}:${minute}:${second}`;
};

// 스웨덴어 날짜 형식이 YYYY-MM-DD라 API가 쓰는 날짜 형식과 같다.
const isoDateFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });

export const toKoreanDate = (date: Date) => isoDateFormat.format(date);

// API의 날짜와 시각은 이미 한국 시간이라 시간대를 바꾸지 않고 글자에서 잘라 쓴다. 예: 11월 14일
export const formatDate = (localDate: string) =>
  `${Number(localDate.slice(5, 7))}월 ${Number(localDate.slice(8, 10))}일`;

// 예: 14:02
export const formatTime = (localDateTime: string) => localDateTime.slice(11, 16);

export const formatUptime = (uptime: number | null) =>
  uptime === null ? '가동률 –' : `가동률 ${Number(uptime.toFixed(2))}%`;

export const formatDuration = (seconds: number) => {
  const totalMinutes = Math.floor(seconds / 60);
  if (totalMinutes === 0) return '1분 미만';

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return [hours > 0 && `${hours}시간`, minutes > 0 && `${minutes}분`].filter(Boolean).join(' ');
};
