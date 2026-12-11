import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';

import { cn } from '@datagsm/core/shared/lib';

import { DocHeading } from './docMdxComponents';

interface DocSectionsProps {
  // MDX 본문을 함수로 불러 얻은 요소. 맨 위 Fragment의 자식이 본문 요소(문단, 소제목, 표…)들이다.
  content: ReactElement<{ children?: ReactNode }>;
  // 이 소제목의 절을 강조하고 앞 내용은 숨긴다. 없거나 맞는 절이 없으면 본문 전체를 그대로 보여 준다.
  section?: string;
}

interface DocSection {
  id: string;
  title: string;
  nodes: ReactNode[];
}

const getText = (node: ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return getText(node.props.children);
  return '';
};

// 절의 id(주소의 #)다. 소제목 글자의 공백만 -로 바꾼다. 문서 사이트의 같은 절로 갈 때 쓴다.
export const getDocSectionId = (title: string) => title.trim().replace(/\s+/g, '-');

// 본문을 소제목(##)부터 다음 소제목 전까지 절(section)로 묶는다. 첫 소제목 앞은 머리말이다.
// 간격(Figma "Doc/*"): 머리말과 절 사이 24, 절 안(소제목과 내용, 내용끼리) 8.
// 강조할 절(Figma 1089:107758 "section/설치"): 모서리 4, wf/row-selected 칠, 안쪽 여백 가로 12·세로 8.
// Figma 설명대로 강조한 절까지 내린 것처럼 그 앞(머리말과 앞 절)은 그리지 않는다.
// MDX는 본문을 평평한 요소 목록으로 내보내서 절을 묶으려면 빌드 플러그인이나 이렇게 그린 결과를 나누는 방법뿐이다.
// 플러그인은 문서를 띄우는 모든 앱의 빌드 설정에 들어가야 해서, 그린 결과를 나눈다.
export const DocSections = ({ content, section }: DocSectionsProps) => {
  const intro: ReactNode[] = [];
  const sections: DocSection[] = [];
  const idCounts = new Map<string, number>();

  for (const node of Children.toArray(content.props.children)) {
    // MDX는 요소 사이 줄바꿈을 글자("\n")로 남긴다.
    if (typeof node === 'string' && !node.trim()) continue;
    if (isValidElement<{ children?: ReactNode }>(node) && node.type === DocHeading) {
      const title = getText(node.props.children);
      const baseId = getDocSectionId(title);
      const count = idCounts.get(baseId) ?? 0;
      idCounts.set(baseId, count + 1);
      sections.push({ id: count ? `${baseId}-${count}` : baseId, title, nodes: [node] });
      continue;
    }
    (sections.at(-1)?.nodes ?? intro).push(node);
  }

  const highlightIndex = section ? sections.findIndex((item) => item.title === section) : -1;
  const highlighted = highlightIndex >= 0;
  const visibleSections = highlighted ? sections.slice(highlightIndex) : sections;

  return (
    <div className="flex flex-col gap-6">
      {!highlighted && intro.length > 0 && <div className="flex flex-col gap-2">{intro}</div>}
      {visibleSections.map((item, index) => (
        <section
          key={item.id}
          id={item.id}
          className={cn(
            'flex flex-col gap-2',
            highlighted && index === 0 && 'rounded bg-row-selected px-3 py-2',
          )}
        >
          {item.nodes}
        </section>
      ))}
    </div>
  );
};
