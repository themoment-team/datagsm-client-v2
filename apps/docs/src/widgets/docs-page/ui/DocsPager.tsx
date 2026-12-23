import Link from 'next/link';

import { type DocPath, DOCS, DOCS_NAV, getDocsNavNeighbors } from '@datagsm/core/entities/doc';
import { ChevronLeftIcon, ChevronRightIcon } from '@datagsm/core/shared/ui/icon';

interface DocsPagerProps {
  path: DocPath;
}

// 본문 끝에서 문서 목록 순서의 이전·다음 문서로 가는 링크다(이슈 #28 완료 기준 '이전·다음 이동').
// Figma 문서 화면에 이 부분이 없어 기존 토큰으로 만들었다(디자이너 확인 필요):
// 위 1px line 선과 간격 24, 두 칸 나란히(간격 16), 칸은 모서리 4·1px line 선·안쪽 여백 가로 16·세로 12, hover 때 row-hover 칠.
// 칸 안은 caption-12 '이전'·'다음'과 chevron, 그 아래 body-16 문서 제목이다. 다음 칸은 늘 오른쪽에 오른쪽 정렬로 둔다.
// 이름은 문서 목록 이름이 아니라 화면 제목(DOCS)을 쓴다. 목록에는 '개요'가 여러 개라 어디로 가는지 알 수 없다.
export const DocsPager = ({ path }: DocsPagerProps) => {
  const { prev, next } = getDocsNavNeighbors(DOCS_NAV, path);
  if (!prev && !next) return null;

  return (
    // 본문 높이가 소수점이면 스크롤 끝에서 칸 아래 선이 1px 잘려 아래 여백 4를 둔다.
    <nav
      aria-label="이전·다음 문서"
      className="grid grid-cols-2 gap-4 border-t border-line pt-6 pb-1"
    >
      {prev && <PagerLink direction="prev" href={prev.href} />}
      {next && <PagerLink direction="next" href={next.href} />}
    </nav>
  );
};

interface PagerLinkProps {
  direction: 'prev' | 'next';
  // 문서 목록의 경로라 모두 DOCS에 있다(core docs.test.ts가 확인한다).
  href: string;
}

const PagerLink = ({ direction, href }: PagerLinkProps) => {
  const isNext = direction === 'next';
  const label = isNext ? '다음' : '이전';
  const title = DOCS[href as DocPath].title;

  return (
    <Link
      href={href}
      // 두 줄이 붙어 '이전OIDC 가이드'로 읽히지 않게 이름을 띄어 준다.
      aria-label={`${label} ${title}`}
      className={
        isNext
          ? 'col-start-2 flex flex-col items-end gap-1 rounded border border-line px-4 py-3 text-right hover:bg-row-hover'
          : 'flex flex-col items-start gap-1 rounded border border-line px-4 py-3 hover:bg-row-hover'
      }
    >
      <span className="flex items-center gap-1 text-caption-12 text-foreground-muted">
        {!isNext && <ChevronLeftIcon />}
        {label}
        {isNext && <ChevronRightIcon />}
      </span>
      <span className="text-body-16 text-foreground">{title}</span>
    </Link>
  );
};
