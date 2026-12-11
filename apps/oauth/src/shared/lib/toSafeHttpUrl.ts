// 서버가 준 이동 주소라도 javascript: 같은 스킴이면 이동하지 않는다. http(s)만 통과시키고 나머지는 null이다.
// 상대 주소는 base로 풀어 절대 주소로 돌려준다.
export const toSafeHttpUrl = (value: unknown, base?: string) => {
  if (typeof value !== 'string' || value === '') return null;

  try {
    const url = new URL(value, base);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
};
