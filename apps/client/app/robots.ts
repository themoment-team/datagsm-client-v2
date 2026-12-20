import { PRIVATE_ROBOTS } from '@datagsm/core/shared/seo';

// 로그인 뒤에 쓰는 앱이라 검색 엔진 수집을 막는다. 페이지의 noindex는 루트 레이아웃 metadata가 붙인다.
const robots = () => PRIVATE_ROBOTS;

export default robots;
