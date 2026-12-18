import type { MDXComponents, MDXContent } from 'mdx/types';
import type { ReactElement, ReactNode } from 'react';

// MDX 본문을 요소(<Content />)가 아닌 함수로 불러 본문 요소 목록을 얻는다. DocSections가 이 목록을 절로 나눈다.
// 본문은 훅을 쓰지 않는다(MDX components 자리를 쓰지 않고 components를 직접 넘기기 때문이다).
export const renderDoc = (Content: MDXContent, components: MDXComponents) =>
  Content({ components }) as ReactElement<{ children?: ReactNode }>;
