export const API_KEY_URL = {
  list: '/v1/auth/api-keys',
  detail: (apiKeyId: number) => `/v1/auth/api-keys/${apiKeyId}`,
  expiration: (apiKeyId: number) => `/v1/auth/api-keys/${apiKeyId}/expiration`,
} as const;
