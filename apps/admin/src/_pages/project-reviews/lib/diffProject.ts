import { PROJECT_CATEGORY_LABEL } from '../config/labels';
import type { Project, ProjectContent } from '../model/types';

export interface ProjectChange {
  label: string;
  // null이면 입력하지 않은 값이다. 문구는 화면이 정한다.
  before: string | null;
  after: string | null;
}

// 서버는 입력하지 않은 값을 null이나 빈 문자열로 준다. 둘은 같은 값으로 본다.
const toValue = (value: string | null) => value || null;

// 서버가 Set으로 주는 값이라 순서는 뜻이 없다.
const hasSameItems = <T>(before: T[], after: T[]) =>
  before.length === after.length && before.every((item) => after.includes(item));

const toChange = (
  label: string,
  before: string | null,
  after: string | null,
  isSame = before === after,
): ProjectChange[] => (isSame ? [] : [{ label, before, after }]);

const toListChange = (label: string, before: string[], after: string[]) =>
  toChange(
    label,
    toValue(before.join(', ')),
    toValue(after.join(', ')),
    hasSameItems(before, after),
  );

const getCategoryLabels = ({ categories }: ProjectContent) =>
  categories.map((category) => PROJECT_CATEGORY_LABEL[category]);

// 이름이 같은 학생을 구분하도록 학번을 붙인다. 학번이 없는 학생(졸업생 등)은 이메일을 붙인다.
const getParticipantLabels = ({ participants }: ProjectContent) =>
  toValue(
    participants
      .map(({ name, studentNumber, email }) => `${name}(${studentNumber ?? email})`)
      .join(', '),
  );

const getParticipantIds = ({ participants }: ProjectContent) => participants.map(({ id }) => id);

export const diffProject = (original: Project, next: ProjectContent): ProjectChange[] => [
  ...toChange('이름', original.name, next.name),
  ...toChange('설명', toValue(original.description), toValue(next.description)),
  ...toChange('시작 연도', String(original.startYear), String(next.startYear)),
  ...toListChange('카테고리', getCategoryLabels(original), getCategoryLabels(next)),
  ...toChange(
    '동아리',
    original.club?.name ?? '무소속',
    next.club?.name ?? '무소속',
    original.club?.id === next.club?.id,
  ),
  ...toChange('사이트 주소', toValue(original.deploymentUrl), toValue(next.deploymentUrl)),
  ...toListChange('저장소', original.repositories, next.repositories),
  ...toListChange('기술 스택', original.techStacks, next.techStacks),
  // 이름이 같은 학생이 있을 수 있어 id로 비교한다.
  ...toChange(
    '참여자',
    getParticipantLabels(original),
    getParticipantLabels(next),
    hasSameItems(getParticipantIds(original), getParticipantIds(next)),
  ),
  ...toChange(
    '아이콘',
    original.iconKey ? '지금 아이콘' : '없음',
    next.iconKey ? '새 아이콘' : '없음',
    original.iconKey === next.iconKey,
  ),
];
