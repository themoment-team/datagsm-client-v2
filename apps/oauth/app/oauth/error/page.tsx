import { OauthErrorPage } from '@/_pages/oauth-error';

// 같은 이름의 쿼리가 여러 번 오면 첫 값만 쓴다.
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const OauthError = async ({ searchParams }: PageProps<'/oauth/error'>) => {
  const { error, client_id: clientId } = await searchParams;

  return <OauthErrorPage error={first(error)} clientId={first(clientId)} />;
};

export default OauthError;
