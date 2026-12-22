import type { DocsExample } from '@/widgets/docs-page';

// v1 'JavaScript / TypeScript SDK' 문서의 코드 블록을 옮겼다. 쿼리·본문 필드 이름은 서버 datagsm-common DTO와 맞다.
// v1에서 빠져 있던 .env 설정, 동아리·프로젝트 조회, 프로젝트 수정 예시를 더 옮겼다.
export const SDK_JAVASCRIPT_EXAMPLES: DocsExample[] = [
  {
    title: '설치',
    code: `npm install @themoment-team/datagsm-openapi
# pnpm add @themoment-team/datagsm-openapi
# yarn add @themoment-team/datagsm-openapi`,
  },
  {
    title: '환경 변수 · .env',
    code: `# 서버에서만 읽습니다. 브라우저 코드에 API 키를 넣지 마세요
DATAGSM_API_KEY=<API 키>`,
  },
  {
    title: '클라이언트 생성',
    code: `import { DataGsmClient } from '@themoment-team/datagsm-openapi';

const client = new DataGsmClient({
  apiKey: process.env.DATAGSM_API_KEY!,
  baseUrl: 'https://openapi.datagsm.kr', // 생략하면 이 주소
  timeout: 5000, // ms, 기본값 30초
  headers: { 'X-Request-Source': 'my-app' }, // 모든 요청에 붙일 헤더
});`,
  },
  {
    title: '학생 조회',
    code: `import type { Student } from '@themoment-team/datagsm-openapi';

const response = await client.students().getStudents({
  grade: 1,
  classNum: 1,
  size: 50,
});

// 서버 공통 응답({ status, code, message, data })을 그대로 돌려줍니다
response.data.students.forEach((student: Student) => {
  console.log(student.name, student.studentNumber ?? 'N/A');
});`,
  },
  {
    title: '동아리·프로젝트 조회',
    code: `const clubs = await client.clubs().getClubs({
  clubType: 'MAJOR_CLUB',
});

const projects = await client.projects().getProjects({
  projectName: 'DataGSM',
});

// status를 생략하면 ACTIVE만 조회합니다. 종료된 팀 프로젝트 조회
const ended = await client.projects().getProjects({ status: 'ENDED', category: 'TEAM' });
ended.data.projects.forEach((project) => console.log(project.name, project.categories));`,
  },
  {
    title: 'NEIS 조회',
    code: `const meals = await client.neis().getMeals({ date: '2026-02-04' });
meals.data.meals.forEach((meal) => {
  console.log(meal.mealType, meal.mealMenu);
});

const schedules = await client.neis().getSchedules({
  fromDate: '2026-03-01',
  toDate: '2026-03-31',
});

// grade, classNum은 필수이고 날짜 조건도 하나 이상 필요합니다
const timetables = await client.neis().getTimetables({
  grade: 2,
  classNum: 3,
  date: '2026-03-02',
});`,
  },
  {
    title: '학생 생성·수정',
    code: `const created = await client.students().createStudent({
  name: '홍길동',
  sex: 'MAN',
  email: 's25001@gsm.hs.kr',
  grade: 1,
  classNum: 1,
  number: 1,
});

// 전체 교체. 생략한 선택 필드는 비워집니다
await client.students().updateStudent(created.data.id, {
  name: '홍길동',
  sex: 'MAN',
  email: 's25001@gsm.hs.kr',
  grade: 1,
  classNum: 1,
  number: 2,
  role: 'GENERAL_STUDENT',
});`,
  },
  {
    title: '동아리·프로젝트 쓰기',
    code: `await client.clubs().updateClub(3, {
  name: 'SW개발동아리',
  type: 'MAJOR_CLUB',
  leaderId: 1,
  participantIds: [2, 3, 4],
  foundedYear: 2022,
  status: 'ACTIVE',
});

const project = await client.projects().createProject({
  name: 'DataGSM',
  description: '학교 데이터를 제공하는 API 서비스',
  startYear: 2024,
  clubId: 3,
  participantIds: [1, 2],
  categories: ['TEAM', 'CLUB'],
  deploymentUrl: 'https://datagsm.kr',
});

// 유지할 값은 함께 보냅니다. categories를 빈 배열로 보내면 카테고리를 모두 해제합니다
await client.projects().updateProject(project.data.id, {
  name: 'DataGSM',
  description: '설명 수정',
  startYear: 2024,
  clubId: 3,
  participantIds: [1, 2],
  categories: [],
});

// 삭제, 종료, 재개는 본문이 없어 Promise<void>입니다
await client.projects().endProject(project.data.id, { endYear: 2025 });
await client.projects().reactivateProject(project.data.id);`,
  },
  {
    title: '예외 처리',
    code: `import {
  ConflictError,
  DataGsmError,
  RateLimitError,
  UnauthorizedError,
} from '@themoment-team/datagsm-openapi';

try {
  await client.students().getStudents();
} catch (error) {
  if (error instanceof UnauthorizedError) {
    // 401: API 키를 확인합니다
  } else if (error instanceof ConflictError) {
    // 409: 이미 있는 데이터입니다
  } else if (error instanceof RateLimitError) {
    console.log(\`\${error.retryAfter}초 뒤에 다시 시도\`);
  } else if (error instanceof DataGsmError) {
    console.error(error.statusCode, error.message);
  }
}`,
  },
];
