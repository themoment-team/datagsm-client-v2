'use client';

import { createContext, useContext, useEffect } from 'react';

// 관련 문서 칸에서 강조할 절이다. Figma "WF/Help panel" 설명대로 제일 최근에 조작한 카드에 맞는 절을 고른다.
// 설치 전 칸은 '설치', 설정 바꾸기 1단계는 '동기화 항목', 2·3단계는 '설정 PR'이다.
export type HelpSection = 'install' | 'items' | 'config-pr' | 'sync';

export const RelatedHelpSectionContext = createContext<(section: HelpSection | null) => void>(
  () => {},
);

// 화면에 떠 있는 동안 관련 문서 칸에 그 절을 알린다. 사라지면 다시 비운다.
export const useRelatedHelpSection = (section: HelpSection | null) => {
  const setSection = useContext(RelatedHelpSectionContext);

  useEffect(() => {
    if (!section) return;

    setSection(section);

    return () => setSection(null);
  }, [section, setSection]);
};
