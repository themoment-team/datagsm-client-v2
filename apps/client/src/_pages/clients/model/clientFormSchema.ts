import { z } from 'zod';

import type { ClientRequest, OauthClient, UpdateClientRequest } from './types';

const NAME_MAX_LENGTH = 100;

// 서버 RedirectUrlPattern과 같은 규칙이다. 인가 서버가 등록한 주소 뒤에 code·state·error를 이어 붙이므로
// fragment(#)나 같은 이름의 쿼리 파라미터가 있으면 콜백이 값을 읽지 못한다.
const RESERVED_REDIRECT_URL_PATTERN = /#|[?&](?:code|state|error)(?:[=&]|$)/;

const isHttpUrl = (value: string) => {
  if (!/^https?:\/\//i.test(value)) return false;

  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

const redirectUrlSchema = z
  .string()
  .trim()
  .refine(isHttpUrl, 'http:// 또는 https://로 시작하는 주소를 입력하세요')
  .refine(
    (value) => !RESERVED_REDIRECT_URL_PATTERN.test(value),
    '#이나 code·state·error 쿼리 파라미터는 넣을 수 없습니다',
  );

// Figma "케이스 / OAuth 클라이언트" 입력 오류 문구를 쓴다. 리다이렉트 URL은 useFieldArray가 쓰도록 객체로 감싼다.
// minRedirectUrls: 만들 때는 1이다. 서버에는 리다이렉트 URL이 없는 클라이언트도 있어, 그 클라이언트를 수정할 때는
// 빈 목록을 그대로 두고 다른 필드만 저장할 수 있게 0이다(getClientFormSchema).
const createClientFormSchema = (minRedirectUrls: number) =>
  z.object({
    clientName: z
      .string()
      .trim()
      .min(1, '클라이언트 이름을 입력하세요')
      .max(NAME_MAX_LENGTH, `클라이언트 이름은 ${NAME_MAX_LENGTH}자까지 쓸 수 있습니다`),
    serviceName: z
      .string()
      .trim()
      .min(1, '서비스 이름을 입력하세요')
      .max(NAME_MAX_LENGTH, `서비스 이름은 ${NAME_MAX_LENGTH}자까지 쓸 수 있습니다`),
    redirectUrls: z.array(z.object({ value: redirectUrlSchema })).min(minRedirectUrls),
    scopes: z.array(z.string()).min(1, '권한 범위를 하나 이상 고르세요'),
  });

export const ClientFormSchema = createClientFormSchema(1);

// 리다이렉트 URL이 없는 기존 클라이언트를 수정할 때만 빈 목록을 허용한다.
export const allowsNoRedirectUrl = (client?: OauthClient) => client?.redirectUrl.length === 0;

export const getClientFormSchema = (client?: OauthClient) =>
  allowsNoRedirectUrl(client) ? createClientFormSchema(0) : ClientFormSchema;

export type ClientFormInput = z.input<typeof ClientFormSchema>;
export type ClientFormValues = z.output<typeof ClientFormSchema>;

export const EMPTY_CLIENT_FORM: ClientFormInput = {
  clientName: '',
  serviceName: '',
  redirectUrls: [{ value: '' }],
  scopes: [],
};

export const toClientFormInput = (client: OauthClient): ClientFormInput => ({
  clientName: client.clientName,
  serviceName: client.serviceName,
  redirectUrls: client.redirectUrl.map((value) => ({ value })),
  scopes: client.scopes,
});

// 서버는 리다이렉트 URL과 권한 범위를 Set으로 받으므로 같은 값은 한 번만 보낸다.
export const toClientRequest = (values: ClientFormValues): ClientRequest => ({
  clientName: values.clientName,
  serviceName: values.serviceName,
  redirectUrls: [...new Set(values.redirectUrls.map(({ value }) => value))],
  scopes: [...new Set(values.scopes)],
});

const sameSet = (a: string[], b: string[]) => {
  const left = new Set(a);
  const right = new Set(b);

  return left.size === right.size && [...left].every((value) => right.has(value));
};

// 수정은 바꾼 필드만 보낸다. 순서만 바뀐 목록은 서버에서 같은 Set이라 바뀌지 않은 것으로 본다.
// 빈 객체면 Figma "수정 · 바뀐 내용 없음"이다.
export const toUpdateClientRequest = (
  client: OauthClient,
  values: ClientFormValues,
): UpdateClientRequest => {
  const next = toClientRequest(values);
  const request: UpdateClientRequest = {};

  if (next.clientName !== client.clientName) request.clientName = next.clientName;
  if (next.serviceName !== client.serviceName) request.serviceName = next.serviceName;
  if (!sameSet(next.redirectUrls, client.redirectUrl)) request.redirectUrls = next.redirectUrls;
  if (!sameSet(next.scopes, client.scopes)) request.scopes = next.scopes;

  return request;
};
