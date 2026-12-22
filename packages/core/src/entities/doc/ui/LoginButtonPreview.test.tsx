import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';

import { LoginButtonPreview } from './LoginButtonPreview';

it('배경 3가지마다 Default Button 2개와 Icon Button 2개를 배경별 색으로 그린다', () => {
  render(<LoginButtonPreview />);

  const items = within(screen.getByRole('list', { name: '로그인 버튼 미리보기' })).getAllByRole(
    'listitem',
  );
  expect(items.map((item) => item.textContent?.replaceAll('DataGSM으로 로그인', ''))).toEqual([
    '검정 배경',
    '흰 배경',
    '흰 배경 (회색)',
  ]);

  for (const item of items) {
    expect(within(item).getAllByText('DataGSM으로 로그인')).toHaveLength(2);
    expect(
      within(item).getAllByRole('img', { name: 'DataGSM으로 로그인 (Icon Button)' }),
    ).toHaveLength(2);
  }

  // 흰 배경 (회색): 버튼 #EFEFEF, 문구 #000000, 테두리 1px #E5E5E5 ('배경별 색' 표와 같다)
  const grayButton = within(items[2]!).getAllByText('DataGSM으로 로그인')[0]!;
  expect(grayButton).toHaveStyle({
    backgroundColor: '#EFEFEF',
    color: '#000000',
    border: '1px solid #E5E5E5',
  });
});
