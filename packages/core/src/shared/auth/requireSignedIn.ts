import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { LOGIN_PATH, SIGNED_IN_COOKIE } from './cookies';

// 로그인하지 않는 앱(docs·status·projects)의 레이아웃이 부른다. client의 로그인 표시 쿠키가 없으면 client 로그인으로 보낸다.
// 로그아웃 상태의 화면이 디자인되기 전까지 쓰는 임시 처리다. 화면만 가리며, 데이터 보호는 각 API가 토큰으로 한다.
// 로그인한 뒤에는 client로 돌아간다. client의 returnTo는 같은 앱 경로만 받기 때문이다.
export const requireSignedIn = async (clientUrl: string) => {
  const cookieStore = await cookies();

  if (!cookieStore.has(SIGNED_IN_COOKIE)) {
    redirect(new URL(LOGIN_PATH, clientUrl).toString());
  }
};
