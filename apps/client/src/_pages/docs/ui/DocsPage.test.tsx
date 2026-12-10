import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { DocsPage } from './DocsPage';

it('DocsPage가 heading을 렌더한다', () => {
  render(<DocsPage />);

  expect(screen.getByRole('heading', { level: 1, name: '문서' })).toBeInTheDocument();
});
