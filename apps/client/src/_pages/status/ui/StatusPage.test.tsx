import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { StatusPage } from './StatusPage';

// 상태 목록은 서버에서 env를 읽고 외부 서버를 호출한다. 단위 테스트에서는 빈 컴포넌트로 바꾼다.
vi.mock('@datagsm/core/widgets/server-status/server', () => ({ ServerStatusList: () => null }));
vi.mock('@/shared/config', () => ({ env: {} }));

it('StatusPage가 heading을 렌더한다', () => {
  render(<StatusPage />);

  expect(screen.getByRole('heading', { level: 1, name: '서비스 상태' })).toBeInTheDocument();
});
