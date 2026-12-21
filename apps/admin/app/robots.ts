import { PRIVATE_ROBOTS } from '@datagsm/core/shared/seo';

// 로그인 뒤에 쓰는 앱이다. 검색 결과에서 빼는 noindex는 루트 레이아웃 metadata가 붙이고,
// 로봇이 그 noindex를 읽을 수 있게 수집은 막지 않는다(core PRIVATE_ROBOTS 주석 참고).
const robots = () => PRIVATE_ROBOTS;

export default robots;
