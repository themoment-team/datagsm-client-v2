'use client';

import { use, useEffect, useRef } from 'react';

import type { MDXContent } from 'mdx/types';

import { type DocPath, DOCS } from '../config/docs';
import { DocAnchor, type DocLinkOptions } from './DocAnchor';
import { DOC_MDX_COMPONENTS } from './docMdxComponents';
import { DocSections } from './DocSections';
import { renderDoc } from './renderDoc';

interface DocContentProps {
  path: DocPath;
  // 강조할 절의 소제목. 그 절로 칸을 내린다(DocSections).
  section?: string;
  // 본문의 문서 링크를 지금 앱의 문서 경로로 바꾸고, 누르면 칸 안에 띄운다(DocAnchor).
  links: DocLinkOptions;
}

// 문서마다 본문을 한 번만 불러온다. use()가 같은 Promise를 받아야 다시 불러오지 않는다.
// 불러오기가 실패하면 캐시에서 지워 다음에 다시 불러온다. 남겨 두면 새로고침 전까지 그 문서가 계속 실패한다.
const loaded = new Map<DocPath, Promise<{ default: MDXContent }>>();
const loadDoc = (path: DocPath) => {
  let promise = loaded.get(path);
  if (!promise) {
    const loading = DOCS[path].load();
    loading.catch(() => {
      if (loaded.get(path) === loading) loaded.delete(path);
    });
    loaded.set(path, loading);
    promise = loading;
  }
  return promise;
};

// 세로로 스크롤되는 가장 가까운 조상. 가로 스크롤(좁은 화면의 본문)은 건드리지 않으려고 scrollIntoView를 쓰지 않는다.
const findScrollParent = (element: HTMLElement) => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) {
      return node;
    }
  }
  return null;
};

// 관련 문서 칸의 본문이다. 칸 안에서 문서를 바꾸므로 클라이언트에서 불러온다. 불러오는 동안 멈추므로 위에 Suspense를 둔다.
// 문서 앱 화면은 서버에서 그리는 DocBody를 쓴다.
// 다른 문서나 절로 바뀌면 칸을 맨 위로 올리고, 강조한 절이 있으면 그 절이 칸 맨 위에 오도록 내린다.
export const DocContent = ({ path, section, links }: DocContentProps) => {
  const { default: Content } = use(loadDoc(path));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const scrollParent = root && findScrollParent(root);
    if (!root || !scrollParent) return;
    const target = root.querySelector<HTMLElement>('[data-highlighted]');
    scrollParent.scrollTop = target
      ? scrollParent.scrollTop +
        target.getBoundingClientRect().top -
        scrollParent.getBoundingClientRect().top
      : 0;
  }, [path, section]);

  const content = renderDoc(Content, {
    ...DOC_MDX_COMPONENTS,
    a: (props) => <DocAnchor {...props} {...links} />,
  });

  return <DocSections ref={ref} content={content} section={section} />;
};
