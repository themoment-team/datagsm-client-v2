// 회원가입·비밀번호 초기화를 마친 탭을 닫는다. 로그인 화면이 두 화면을 새 탭으로 열어서, 닫으면 로그인하던 탭이 남는다.
// 브라우저는 스크립트가 열지 않은 탭(주소를 직접 연 탭 등)을 닫지 않을 수 있어, 닫히지 않았으면 fallbackUrl로 보낸다(v1과 같다).
export const closeWindow = (fallbackUrl: string) => {
  window.close();
  setTimeout(() => {
    if (!window.closed) window.location.assign(fallbackUrl);
  }, 100);
};
