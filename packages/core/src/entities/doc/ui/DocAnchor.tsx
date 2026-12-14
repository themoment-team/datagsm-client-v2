import Link from 'next/link';

import type { ComponentProps, MouseEvent } from 'react';

import { type DocPath, DOCS } from '../config/docs';
import { getDocHref } from '../lib/docHref';

export const docAnchorClassName =
  'underline-offset-from-font text-foreground underline decoration-from-font';

export interface DocLinkOptions {
  // 지금 앱에서 문서를 보여 주는 경로의 접두어. 콘솔은 문서 화면 경로('/docs')다.
  // 본문의 문서 링크(/oauth/pkce 등)는 문서 앱 기준 경로라 이 접두어를 붙인다(getDocHref).
  basePath: string;
  // 본문의 문서 링크를 그냥 눌렀을 때 그 주소로 가는 대신 부른다. 관련 문서 칸은 그 문서를 칸 안에 띄운다.
  // 새 탭 열기(가운데 버튼, Ctrl·⌘ 누르고 누르기)는 그대로 그 주소를 연다.
  onOpenDoc?: (path: DocPath) => void;
}

const isDocPath = (path: string): path is DocPath => Object.hasOwn(DOCS, path);

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

// 문서 앱 밖(관련 문서 칸)에서 쓰는 본문 링크다. 문서 링크는 지금 앱의 문서 경로로 바꿔 next/link로 그리고,
// 바깥 주소(GitHub 등)는 지금 화면을 떠나지 않도록 새 탭에서 연다.
export const DocAnchor = ({
  href = '',
  basePath,
  onOpenDoc,
  ...props
}: ComponentProps<'a'> & DocLinkOptions) => {
  if (!href.startsWith('/')) {
    const external = /^https?:/.test(href);
    return (
      <a
        href={href}
        className={docAnchorClassName}
        {...(external && { target: '_blank', rel: 'noreferrer' })}
        {...props}
      />
    );
  }

  const [path = ''] = href.split('#');
  const open = isDocPath(path) ? onOpenDoc : undefined;
  return (
    <Link
      href={getDocHref(basePath, href)}
      className={docAnchorClassName}
      onClick={
        open &&
        ((event) => {
          if (!isPlainClick(event)) return;
          event.preventDefault();
          open(path as DocPath);
        })
      }
      {...props}
    />
  );
};
