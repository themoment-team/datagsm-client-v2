export const SERVER_STATUS_URL = {
  daily: '/v1/server-status/daily',
  day: (date: string) => `/v1/server-status/daily/${date}`,
  incidents: '/v1/server-status/incidents',
};
