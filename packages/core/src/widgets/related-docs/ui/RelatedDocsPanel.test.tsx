import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { RelatedDocsPanel } from './RelatedDocsPanel';

// Vitest는 .mdx를 컴파일하지 못해 문서 본문 칸을 바꿔 둔다. 받은 문서와 절만 글자로 보여 준다.
vi.mock('@datagsm/core/entities/doc', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  DocView: ({ path, section }: { path: string; section?: string }) => (
    <p>
      보는 문서 {path} {section ?? '전체'}
    </p>
  ),
}));

const renderPanel = (props: { path?: '/project/ai-harness' | '/oauth/http'; section?: string }) =>
  render(
    <RelatedDocsPanel
      path={props.path ?? '/project/ai-harness'}
      section={props.section}
      collapsed={false}
      onCollapsedChange={() => {}}
      docsUrl="https://docs.datagsm.kr"
    />,
  );

it('연동 중이면 화면이 고른 문서와 절을 보여 주고 문서 사이트 링크도 그 절로 간다', () => {
  renderPanel({ section: '설치' });

  expect(screen.getByText('보는 문서 /project/ai-harness 설치')).toBeInTheDocument();
  expect(screen.queryByText('연동 꺼짐')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: '문서 사이트에서 열기' })).toHaveAttribute(
    'href',
    'https://docs.datagsm.kr/project/ai-harness#%EC%84%A4%EC%B9%98',
  );
});

it('연동 중에는 화면이 문서나 절을 바꾸면 따라 바뀐다', () => {
  const { rerender } = renderPanel({ section: '설치' });
  rerender(
    <RelatedDocsPanel
      path="/oauth/http"
      collapsed={false}
      onCollapsedChange={() => {}}
      docsUrl="https://docs.datagsm.kr"
    />,
  );

  expect(screen.getByText('보는 문서 /oauth/http 전체')).toBeInTheDocument();
});

it('검색하면 연동이 꺼지고 결과를 누르면 그 문서를 칸에 띄운다. 제목을 누르면 다시 연동한다', () => {
  renderPanel({ section: '설치' });

  fireEvent.change(screen.getByRole('searchbox', { name: '문서 검색' }), {
    target: { value: 'pkce' },
  });
  expect(screen.getByText('연동 꺼짐')).toBeInTheDocument();
  const result = screen.getByRole('link', { name: 'PKCE 가이드' });
  expect(result).toHaveAttribute('href', 'https://docs.datagsm.kr/oauth/pkce');

  fireEvent.click(result);
  expect(screen.getByText('보는 문서 /oauth/pkce 전체')).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: '문서 검색' })).toHaveValue('');

  fireEvent.click(screen.getByRole('button', { name: '관련 문서 연동 꺼짐' }));
  expect(screen.getByText('보는 문서 /project/ai-harness 설치')).toBeInTheDocument();
  expect(screen.queryByText('연동 꺼짐')).not.toBeInTheDocument();
});

it('맞는 문서가 없으면 빈 상태를 보여 준다', () => {
  renderPanel({});

  fireEvent.change(screen.getByRole('searchbox', { name: '문서 검색' }), {
    target: { value: '없는 문서 이름' },
  });
  expect(screen.getByText('검색 결과가 없습니다')).toBeInTheDocument();
});
