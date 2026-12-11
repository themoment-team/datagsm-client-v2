import type { ComponentProps, MouseEvent } from 'react';

import { type DocPath, DOCS } from '../config/docs';

export const docAnchorClassName =
  'underline-offset-from-font text-foreground underline decoration-from-font';

export interface DocLinkOptions {
  // 문서 사이트 주소(APP_DOCS_URL). 문서 앱 밖에서 본문을 띄울 때 넘긴다. 본문의 문서 링크(/oauth/pkce 등)는
  // 문서 앱 안 경로라 그대로 두면 지금 앱의 없는 주소로 가므로, 이 주소 아래로 바꾼다.
  docsUrl: string;
  // 본문의 문서 링크를 그냥 눌렀을 때 문서 사이트로 가는 대신 부른다. 관련 문서 칸은 그 문서를 칸 안에 띄운다.
  // 새 탭 열기(가운데 버튼, Ctrl·⌘ 누르고 누르기)는 그대로 문서 사이트를 연다.
  onOpenDoc?: (path: DocPath) => void;
}

const isDocPath = (path: string): path is DocPath => Object.hasOwn(DOCS, path);

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

// 문서 앱 밖(관련 문서 칸)에서 쓰는 본문 링크다. 문서 링크는 문서 사이트 주소로 바꾸고,
// 바깥 주소(GitHub 등)는 지금 화면을 떠나지 않도록 새 탭에서 연다.
export const DocAnchor = ({
  href = '',
  docsUrl,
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
    <a
      href={new URL(href, docsUrl).toString()}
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
