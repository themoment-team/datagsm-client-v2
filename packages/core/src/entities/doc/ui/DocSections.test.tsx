import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DocHeading } from './docMdxComponents';
import { DocSections, getDocSectionId } from './DocSections';

// MDX 본문을 함수로 부른 결과처럼, 요소 사이 줄바꿈 글자가 섞인 Fragment를 만든다.
const content = (
  <>
    {[
      <p key="intro">머리말</p>,
      '\n',
      <DocHeading key="h1">설치</DocHeading>,
      '\n',
      <p key="p1">설치 내용</p>,
      <DocHeading key="h2">동기화 항목</DocHeading>,
      <p key="p2">항목 내용</p>,
      <DocHeading key="h3">오류</DocHeading>,
      <p key="p3">오류 내용</p>,
    ]}
  </>
);

describe('DocSections', () => {
  it('소제목마다 절로 묶고 소제목 글자로 id를 붙인다', () => {
    const { container } = render(<DocSections content={content} />);

    const sections = container.querySelectorAll('section');
    expect([...sections].map((section) => section.id)).toEqual(['설치', '동기화-항목', '오류']);
    expect(sections[0]).toHaveTextContent('설치설치 내용');
    expect(screen.getByText('머리말').closest('section')).toBeNull();
  });

  it('강조할 절은 row-selected로 칠하고 앞의 머리말과 절도 함께 그린다', () => {
    const { container } = render(<DocSections content={content} section="동기화 항목" />);

    expect(screen.getByText('머리말')).toBeInTheDocument();
    expect(screen.getByText('설치 내용')).toBeInTheDocument();
    const sections = container.querySelectorAll('section');
    expect(sections).toHaveLength(3);
    expect(sections[1]).toHaveAttribute('data-highlighted');
    expect(sections[1]).toHaveClass('bg-row-selected', 'px-3', 'py-2');
    expect(sections[0]).not.toHaveAttribute('data-highlighted');
    expect(sections[2]).not.toHaveClass('bg-row-selected');
  });

  it('맞는 절이 없으면 본문 전체를 강조 없이 그린다', () => {
    const { container } = render(<DocSections content={content} section="없는 절" />);

    expect(screen.getByText('머리말')).toBeInTheDocument();
    expect(container.querySelector('[data-highlighted]')).toBeNull();
  });

  it('같은 소제목이 또 나오면 id 뒤에 번호를 붙인다', () => {
    const { container } = render(
      <DocSections
        content={
          <>
            <DocHeading>요청</DocHeading>
            <DocHeading>요청</DocHeading>
          </>
        }
      />,
    );

    expect([...container.querySelectorAll('section')].map((section) => section.id)).toEqual([
      '요청',
      '요청-1',
    ]);
  });

  it('절 id는 소제목 앞뒤 공백을 지우고 사이 공백을 -로 바꾼다', () => {
    expect(getDocSectionId('  토큰  갱신 ')).toBe('토큰-갱신');
  });
});
