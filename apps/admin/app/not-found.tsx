import { ShellLayout } from '@/_app/shell-layout';
import { NotFoundPage } from '@/_pages/not-found';

// 없는 주소는 루트 레이아웃만 씌워지므로 사이드바를 여기서 깐다. 로그인 없이도 열리는 화면이라 권한은 확인하지 않는다.
const NotFound = () => (
  <ShellLayout>
    <NotFoundPage />
  </ShellLayout>
);

export default NotFound;
