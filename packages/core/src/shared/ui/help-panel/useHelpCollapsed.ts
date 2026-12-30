'use client';

import { useState, useSyncExternalStore } from 'react';

// 이 폭(1440)보다 좁으면 관련 문서 칸까지 펼칠 자리가 없다. HelpPanel과 PanelLayout의 max-[1439.98px] 클래스와 같은 값이다.
const NARROW_QUERY = '(max-width: 1439.98px)';

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const getSnapshot = () => window.matchMedia(NARROW_QUERY).matches;
// 서버는 화면 폭을 모르므로 펼친 채로 그린다. 하이드레이션 전에 좁은 화면에서 접혀 보이게 하는 것은 CSS가 맡는다(HelpPanel).
const getServerSnapshot = () => false;

// 관련 문서 칸의 접힘 여부다. 1440보다 좁은 화면에서는 접힌 채로 시작하고, 사용자가 접거나 펼치면 그 뒤로는 그 선택을 따른다.
// 저장하지 않으므로 화면을 옮기거나 새로고침하면 다시 화면 폭을 따른다(이슈 #54).
export const useHelpCollapsed = () => {
  const [choice, setChoice] = useState<boolean | null>(null);
  const narrow = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return [choice ?? narrow, setChoice] as const;
};
