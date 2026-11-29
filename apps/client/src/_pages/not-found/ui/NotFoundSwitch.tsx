'use client';

import { usePathname } from 'next/navigation';

import type { ReactNode } from 'react';

import { isConsolePath } from '../lib/isConsolePath';

interface NotFoundSwitchProps {
  // 사이드바가 있는 콘솔 404
  consoleNotFound: ReactNode;
  // 사이드바 없는 카드 404
  landingNotFound: ReactNode;
}

// 없는 주소를 경로로 나눈다(디자이너 확인). 콘솔 메뉴 경로 아래면 콘솔 404, 그 밖이면 카드 404다.
// 콘솔 경로는 proxy.ts가 로그인을 먼저 확인하므로, 콘솔 404는 로그인한 사용자만 본다.
// 루트 not-found는 요청 주소를 props로 받지 못해서 클라이언트 컴포넌트에서 usePathname으로 고른다. 서버 렌더에서도 주소가 있어 HTML에 바로 그려진다.
// 두 트리를 모두 props로 받으므로 서버는 둘 다 렌더해 RSC payload에 넣는다(화면에는 한쪽만 보인다).
// 서버에서 고르려면 요청 경로가 필요한데 not-found와 headers()에는 경로가 없다. proxy가 헤더로 넘기게 하면
// 404가 인증 proxy matcher에 묶이므로, 사이드바 데이터만큼 응답이 커지는 비용을 받아들인다.
export const NotFoundSwitch = ({ consoleNotFound, landingNotFound }: NotFoundSwitchProps) =>
  isConsolePath(usePathname()) ? consoleNotFound : landingNotFound;
