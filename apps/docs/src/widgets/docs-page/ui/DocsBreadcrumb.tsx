'use client';

import { Fragment } from 'react';

import { usePathname } from 'next/navigation';

import { ChevronRightIcon } from '@datagsm/core/shared/ui/icon';

import { DOCS_NAV } from '../config/docsNav';
import { getDocsNavTrail } from '../lib/docsNav';

// Figma 문서 화면 "breadcrumb"(예: 919:20777). '문서 > 묶음 > 페이지'를 간격 4, chevron-right로 잇는다.
// 글자는 label-14이고 지금 페이지만 text, 나머지는 text-muted다. Figma에서 링크가 아니라 글자라 링크로 만들지 않는다.
// 경로는 문서 목록(DOCS_NAV)에서 지금 주소를 찾아 만든다. 목록에 없는 주소면 '문서'만 보인다.
export const DocsBreadcrumb = () => {
  const pathname = usePathname();
  const trail = ['문서', ...getDocsNavTrail(DOCS_NAV, pathname)];

  return (
    <nav aria-label="현재 위치">
      <ol className="flex flex-wrap items-center gap-1 text-label-14 text-foreground-muted">
        {trail.map((label, index) => {
          const current = index === trail.length - 1;
          return (
            <Fragment key={`${index}-${label}`}>
              {index > 0 && (
                <li aria-hidden className="flex">
                  <ChevronRightIcon />
                </li>
              )}
              <li
                aria-current={current ? 'page' : undefined}
                className={current ? 'text-foreground' : undefined}
              >
                {label}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
