// 로그인 없이 보는 공개 서비스 상태 사이트의 홈이다. 화면 구성은 디자인이 확정되면 바꾼다.
// 서버 상태를 재는 화면은 지금 client의 콘솔(/status)에 있다. 여기서도 보여 주게 되면 측정 코드를 core로 옮긴다.
export const HomePage = () => {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8">
      <h1 className="text-2xl font-semibold">DataGSM Status</h1>
    </main>
  );
};
