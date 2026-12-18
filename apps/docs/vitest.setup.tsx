import type * as Doc from '@datagsm/core/entities/doc';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

import '@testing-library/jest-dom/vitest';

// Vitest는 .mdx를 컴파일하지 못해 문서 본문(core DocBody, DocContent)을 바꿔 둔다. 본문 모양은 core 테스트가 확인한다.
vi.mock('@datagsm/core/entities/doc', async (importOriginal) => ({
  ...(await importOriginal<typeof Doc>()),
  DocBody: () => <p>본문</p>,
  DocContent: () => <p>본문</p>,
}));

afterEach(() => {
  cleanup();
});
