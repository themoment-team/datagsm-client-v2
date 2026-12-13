import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import { ProjectsPage } from './ProjectsPage';

it('ProjectsPage가 heading을 렌더한다', () => {
  render(<ProjectsPage />);

  expect(screen.getByRole('heading', { level: 1, name: '프로젝트' })).toBeInTheDocument();
});
