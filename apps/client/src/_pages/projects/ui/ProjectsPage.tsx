// 콘솔의 프로젝트 화면이다. 내가 신청한 프로젝트와 심사 상태를 보여 줄 자리이고, 화면 구성은 디자인이 나오면 바꾼다.
// 다른 사람의 프로젝트를 포함한 전체 목록은 로그인 없이 보는 projects 앱(projects.datagsm.kr)에 있다.
export const ProjectsPage = () => {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8">
      <h1 className="text-heading-20">프로젝트</h1>
    </main>
  );
};
