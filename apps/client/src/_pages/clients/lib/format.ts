import { ApiError } from '@datagsm/core/shared/api';
import { toast } from '@datagsm/core/shared/ui/toast';

// 이름 뒤에 붙일 목적격 조사(을/를)를 고른다. 클라이언트 이름은 사용자가 정하므로 받침에 맞춘다.
// "'급식 알리미 웹'을"처럼 따옴표 뒤에 붙이므로 조사만 돌려준다.
// 한글로 끝나지 않으면(영문·숫자) 읽는 법을 알 수 없어 "을(를)"로 둔다.
export const objectParticle = (name: string) => {
  const code = name.charCodeAt(name.length - 1) - 0xac00;
  if (Number.isNaN(code) || code < 0 || code > 11171) return '을(를)';

  return code % 28 === 0 ? '를' : '을';
};

// API 실패 토스트. 4xx면 서버 문구(검증 실패 등)를 제목으로 쓰고, 5xx와 응답이 없는 실패는
// Figma "만들기 실패"·"삭제 실패"처럼 정한 제목에 다시 시도하라는 설명을 붙인다.
export const toastClientError = (error: unknown, fallback: string) => {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    toast.error(error.message);
    return;
  }

  toast.error(fallback, { description: '잠시 뒤 다시 시도하세요.' });
};
