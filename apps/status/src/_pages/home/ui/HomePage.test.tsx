import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { HomePage } from './HomePage';

// 상태 목록은 서버에서 env를 읽고 외부 서버를 호출한다. 단위 테스트에서는 빈 컴포넌트로 바꾼다.
vi.mock('@datagsm/core/widgets/server-status/server', () => ({
  ServerStatusList: () => <ul aria-label="서버 상태" />,
}));
vi.mock('@/shared/config', () => ({ env: {} }));

it('HomePage가 heading과 서버 상태 목록을 렌더한다', () => {
  render(<HomePage />);

  expect(screen.getByRole('heading', { level: 1, name: 'DataGSM Status' })).toBeInTheDocument();
  expect(screen.getByRole('list', { name: '서버 상태' })).toBeInTheDocument();
});
