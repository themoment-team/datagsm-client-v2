'use client';

import { type ReactElement, type ReactNode, use } from 'react';

import type { MDXContent } from 'mdx/types';

import { type DocPath, DOCS } from '../config/docs';
import { DocAnchor, type DocLinkOptions } from './DocAnchor';
import { DOC_MDX_COMPONENTS } from './docMdxComponents';
import { DocSections } from './DocSections';

interface DocContentProps {
  path: DocPath;
  // 강조할 절의 소제목. 그 앞 내용은 숨긴다(DocSections).
  section?: string;
  // 문서 앱 밖에서 띄울 때 넘긴다. 본문 링크를 문서 사이트 주소로 바꾼다(DocAnchor).
  links?: DocLinkOptions;
}

// 문서마다 본문을 한 번만 불러온다. use()가 같은 Promise를 받아야 다시 불러오지 않는다.
const loaded = new Map<DocPath, Promise<{ default: MDXContent }>>();
const loadDoc = (path: DocPath) => {
  let promise = loaded.get(path);
  if (!promise) {
    promise = DOCS[path].load();
    loaded.set(path, promise);
  }
  return promise;
};

// 문서 본문을 그린다. 문서 앱 화면과 관련 문서 칸이 함께 쓴다. 불러오는 동안 멈추므로 위에 Suspense를 둔다.
// 서버에서 먼저 그리므로(SSR) 문서 앱의 HTML에는 본문이 그대로 들어간다.
export const DocContent = ({ path, section, links }: DocContentProps) => {
  const { default: Content } = use(loadDoc(path));
  // 절로 나누려면 본문 요소 목록이 필요해서 MDX 본문을 요소(<Content />)가 아닌 함수로 부른다.
  // 본문은 훅을 쓰지 않는다(MDX components 자리를 쓰지 않고 components를 직접 넘기기 때문이다).
  const content = Content({
    components: links
      ? { ...DOC_MDX_COMPONENTS, a: (props) => <DocAnchor {...props} {...links} /> }
      : DOC_MDX_COMPONENTS,
  }) as ReactElement<{ children?: ReactNode }>;

  return <DocSections content={content} section={section} />;
};
