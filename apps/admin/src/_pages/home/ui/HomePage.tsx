import { redirect } from 'next/navigation';

// 관리자 웹은 홈 화면이 따로 없다. 첫 메뉴인 학생 관리로 넘기고, 로그인은 그 경로에서 proxy.ts가 확인한다.
export const HomePage = () => redirect('/students');
