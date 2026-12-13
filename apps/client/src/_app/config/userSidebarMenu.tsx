import {
  BellIcon,
  BookIcon,
  FolderIcon,
  HeartRateIcon,
  KeyIcon,
  LoginIcon,
  ModuleIcon,
  RobotIcon,
  UserIcon,
} from '@datagsm/core/shared/ui/icon';
import type { SidebarItem } from '@datagsm/core/widgets/app-shell';

import { CONSOLE_ROUTES } from '@/shared/routes';

// 콘솔 사이드바 메뉴다. 모두 이 앱 안 경로다.
// 공개 사이트(docs·status·projects 앱)는 로그인 없이 랜딩에 딸리므로 이 메뉴로 가지 않는다.
// 아이콘은 Figma DataGSMv2 "WF/Sidebar"(node 536:7102)의 메뉴별 아이콘이다.
export const USER_SIDEBAR_ITEMS: SidebarItem[] = [
  { label: '애플리케이션', path: CONSOLE_ROUTES.applications, icon: <ModuleIcon /> },
  { label: 'OAuth 클라이언트', path: CONSOLE_ROUTES.clients, icon: <LoginIcon /> },
  { label: 'API 키', path: CONSOLE_ROUTES.apiKeys, icon: <KeyIcon /> },
  { label: '이벤트', path: CONSOLE_ROUTES.events, icon: <BellIcon /> },
  { label: '프로젝트', path: CONSOLE_ROUTES.projects, icon: <FolderIcon /> },
  { label: 'AI 하네스', path: CONSOLE_ROUTES.aiHarness, icon: <RobotIcon /> },
  { label: '서비스 상태', path: CONSOLE_ROUTES.status, icon: <HeartRateIcon /> },
  { label: '문서', path: CONSOLE_ROUTES.docs, icon: <BookIcon /> },
];

export const USER_SIDEBAR_FOOTER_ITEMS: SidebarItem[] = [
  { label: '내 정보', path: CONSOLE_ROUTES.me, icon: <UserIcon /> },
];
