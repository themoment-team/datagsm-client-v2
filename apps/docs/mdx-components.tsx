import type { MDXComponents } from 'mdx/types';

// @next/mdx가 App Router에서 요구하는 파일이다. MDX 요소의 스타일과 컴포넌트는 여기서 정한다.
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
