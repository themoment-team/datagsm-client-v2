// 문서 경로(/oauth/pkce, /oauth/pkce#흐름)를 문서를 띄우는 곳의 주소로 바꾼다.
// basePath는 문서 경로 앞에 붙는 접두어다. 문서 앱은 '', 콘솔은 문서 화면 경로('/docs')다.
// new URL(path, base)는 /로 시작하는 경로가 base의 경로를 버려서 쓰지 않는다.
export const getDocHref = (basePath: string, href: string) => {
  const [path = '', hash] = href.split('#');
  const base = path === '/' ? basePath || '/' : `${basePath}${path}`;
  return hash === undefined ? base : `${base}#${hash}`;
};
