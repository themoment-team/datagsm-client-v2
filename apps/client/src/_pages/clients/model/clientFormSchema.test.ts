import { describe, expect, it } from 'vitest';

import {
  ClientFormSchema,
  getClientFormSchema,
  toClientFormInput,
  toClientRequest,
  toUpdateClientRequest,
} from './clientFormSchema';
import type { OauthClient } from './types';

const valid = {
  clientName: '급식 알리미 웹',
  serviceName: '급식 알리미',
  redirectUrls: [{ value: 'https://meal.gsm.app/auth/callback' }],
  scopes: ['app-1:self_read'],
};

const firstError = (input: unknown) => {
  const result = ClientFormSchema.safeParse(input);
  return result.success ? null : result.error.issues[0]?.message;
};

const client: OauthClient = {
  id: '9f3a1c2e-acav-weqr-adfe-a1b2c3d4e5f6',
  clientName: '급식 알리미 웹',
  serviceName: '급식 알리미',
  redirectUrl: ['https://meal.gsm.app/auth/callback', 'http://localhost:3000/callback'],
  scopes: ['app-1:self_read', 'app-1:email_read'],
};

describe('ClientFormSchema', () => {
  it('이름을 앞뒤 공백 없이 받는다', () => {
    expect(ClientFormSchema.parse({ ...valid, clientName: '  웹  ' }).clientName).toBe('웹');
  });

  it('빈 이름과 공백만 있는 이름은 Figma 문구로 막는다', () => {
    expect(firstError({ ...valid, clientName: '   ' })).toBe('클라이언트 이름을 입력하세요');
    expect(firstError({ ...valid, serviceName: '' })).toBe('서비스 이름을 입력하세요');
  });

  it('이름은 서버처럼 100자까지 받는다', () => {
    expect(firstError({ ...valid, clientName: '가'.repeat(100) })).toBeNull();
    expect(firstError({ ...valid, clientName: '가'.repeat(101) })).toBe(
      '클라이언트 이름은 100자까지 쓸 수 있습니다',
    );
  });

  it.each(['meal.gsm.app/auth/callback', 'ftp://meal.gsm.app', '', 'https://'])(
    'http(s)로 시작하는 주소가 아닌 %s는 막는다',
    (value) => {
      expect(firstError({ ...valid, redirectUrls: [{ value }] })).toBe(
        'http:// 또는 https://로 시작하는 주소를 입력하세요',
      );
    },
  );

  it.each([
    'https://meal.gsm.app/callback#done',
    'https://meal.gsm.app/callback?code=1',
    'https://meal.gsm.app/callback?a=1&state',
    'https://meal.gsm.app/callback?error=x',
  ])('인가 서버가 붙이는 값과 겹치는 %s는 막는다', (value) => {
    expect(firstError({ ...valid, redirectUrls: [{ value }] })).toBe(
      '#이나 code·state·error 쿼리 파라미터는 넣을 수 없습니다',
    );
  });

  it('비슷한 이름의 쿼리 파라미터와 localhost 주소는 받는다', () => {
    expect(
      firstError({
        ...valid,
        redirectUrls: [
          { value: 'https://meal.gsm.app/callback?codex=1' },
          { value: 'http://localhost:3000/callback' },
        ],
      }),
    ).toBeNull();
  });

  it('권한 범위를 하나도 고르지 않으면 막는다', () => {
    expect(firstError({ ...valid, scopes: [] })).toBe('권한 범위를 하나 이상 고르세요');
  });
});

describe('toClientRequest', () => {
  it('같은 리다이렉트 URL과 권한 범위는 한 번만 보낸다', () => {
    const values = ClientFormSchema.parse({
      ...valid,
      redirectUrls: [{ value: 'https://a.com/cb' }, { value: ' https://a.com/cb ' }],
      scopes: ['app-1:self_read', 'app-1:self_read'],
    });

    expect(toClientRequest(values)).toEqual({
      clientName: '급식 알리미 웹',
      serviceName: '급식 알리미',
      redirectUrls: ['https://a.com/cb'],
      scopes: ['app-1:self_read'],
    });
  });
});

describe('toUpdateClientRequest', () => {
  const parse = (overrides: Record<string, unknown> = {}) =>
    ClientFormSchema.parse({ ...toClientFormInput(client), ...overrides });

  it('바뀐 것이 없으면 빈 요청이다. 목록 순서만 바뀐 것도 같은 값으로 본다', () => {
    expect(toUpdateClientRequest(client, parse())).toEqual({});
    expect(
      toUpdateClientRequest(
        client,
        parse({
          redirectUrls: [
            { value: 'http://localhost:3000/callback' },
            { value: 'https://meal.gsm.app/auth/callback' },
          ],
          scopes: ['app-1:email_read', 'app-1:self_read'],
        }),
      ),
    ).toEqual({});
  });

  it('바뀐 필드만 보낸다', () => {
    expect(
      toUpdateClientRequest(client, parse({ serviceName: '급식 알리미 2', scopes: ['app-1:x'] })),
    ).toEqual({ serviceName: '급식 알리미 2', scopes: ['app-1:x'] });
  });
});

describe('getClientFormSchema', () => {
  const noRedirect: OauthClient = { ...client, redirectUrl: [] };

  it('만들 때와 리다이렉트 URL이 있는 클라이언트를 수정할 때는 빈 목록을 받지 않는다', () => {
    expect(getClientFormSchema().safeParse({ ...valid, redirectUrls: [] }).success).toBe(false);
    expect(getClientFormSchema(client).safeParse({ ...valid, redirectUrls: [] }).success).toBe(
      false,
    );
  });

  it('리다이렉트 URL이 없는 클라이언트는 빈 목록 그대로 다른 필드만 바꿔 보낼 수 있다', () => {
    const values = getClientFormSchema(noRedirect).parse({
      ...toClientFormInput(noRedirect),
      clientName: '새 이름',
    });

    expect(toUpdateClientRequest(noRedirect, values)).toEqual({ clientName: '새 이름' });
  });
});
