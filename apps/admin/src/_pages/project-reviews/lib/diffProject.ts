import { PROJECT_CATEGORY_LABEL } from '../config/labels';
import type { Project, ProjectContent } from '../model/types';

export interface ProjectChange {
  label: string;
  before: string;
  after: string;
}

const toText = (value: string | null) => value || '입력하지 않음';

// 서버가 Set으로 주는 값이라 순서는 뜻이 없다.
const hasSameItems = <T>(before: T[], after: T[]) =>
  before.length === after.length && before.every((item) => after.includes(item));

const toChange = (
  label: string,
  before: string,
  after: string,
  isSame = before === after,
): ProjectChange[] => (isSame ? [] : [{ label, before, after }]);

const toListChange = (label: string, before: string[], after: string[]) =>
  toChange(label, toText(before.join(', ')), toText(after.join(', ')), hasSameItems(before, after));

const getCategoryLabels = ({ categories }: ProjectContent) =>
  categories.map((category) => PROJECT_CATEGORY_LABEL[category]);

const getParticipantNames = ({ participants }: ProjectContent) =>
  toText(participants.map(({ name }) => name).join(', '));

const getParticipantIds = ({ participants }: ProjectContent) => participants.map(({ id }) => id);

export const diffProject = (original: Project, next: ProjectContent): ProjectChange[] => [
  ...toChange('이름', toText(original.name), toText(next.name)),
  ...toChange('설명', toText(original.description), toText(next.description)),
  ...toChange('시작 연도', String(original.startYear), String(next.startYear)),
  ...toListChange('카테고리', getCategoryLabels(original), getCategoryLabels(next)),
  ...toChange(
    '동아리',
    original.club?.name ?? '무소속',
    next.club?.name ?? '무소속',
    original.club?.id === next.club?.id,
  ),
  ...toChange('사이트 주소', toText(original.deploymentUrl), toText(next.deploymentUrl)),
  ...toListChange('저장소', original.repositories, next.repositories),
  ...toListChange('기술 스택', original.techStacks, next.techStacks),
  // 이름이 같은 학생이 있을 수 있어 id로 비교한다.
  ...toChange(
    '참여자',
    getParticipantNames(original),
    getParticipantNames(next),
    hasSameItems(getParticipantIds(original), getParticipantIds(next)),
  ),
  ...toChange(
    '아이콘',
    original.iconKey ? '지금 아이콘' : '없음',
    next.iconKey ? '새 아이콘' : '없음',
    original.iconKey === next.iconKey,
  ),
];
