import type { HarnessDomain, HarnessItem } from '../model/types';

// 항목 ID는 <도구>/<종류>/<이름>이다(claude/skills/git-commit). codex/config처럼 이름이 없는 ID도 있다.
// 화면 글자는 Figma "AI 하네스" 화면을 따른다(Claude · Skills, Next.js · FSD, Frontend·Backend·공통).
const TOOL_LABELS: Record<string, string> = {
  claude: 'Claude',
  codex: 'Codex',
  gemini: 'Gemini',
  nextjs: 'Next.js',
};

const KIND_LABELS: Record<string, string> = {
  skills: 'Skills',
  agents: 'Agents',
  hooks: 'Hooks',
  settings: 'Settings',
  config: 'Config',
  fsd: 'FSD',
};

const DOMAIN_LABELS: Record<HarnessDomain, string> = {
  FRONTEND: 'Frontend',
  BACKEND: 'Backend',
  COMMON: '공통',
};

const DOMAIN_ORDER: HarnessDomain[] = ['FRONTEND', 'BACKEND', 'COMMON'];

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

const toolLabel = (tool: string) => TOOL_LABELS[tool] ?? capitalize(tool);

const kindLabel = (kind: string) => KIND_LABELS[kind] ?? capitalize(kind);

const splitId = (id: string) => {
  const [tool = id, kind = '', ...name] = id.split('/');

  return { tool, kind, name: name.join('/') };
};

// 묶음 안에서 보여 줄 이름이다. 이름이 없는 ID는 ID 그대로 보여 준다.
export const getHarnessItemName = (item: HarnessItem) => splitId(item.id).name || item.id;

export interface HarnessItemSection {
  // Frontend·Backend·공통. 분류가 없는 항목(훅·설정)은 null이다.
  label: string | null;
  items: HarnessItem[];
}

export interface HarnessItemGroup {
  // <도구>/<종류>
  key: string;
  // Claude · Skills
  label: string;
  items: HarnessItem[];
  sections: HarnessItemSection[];
}

// 항목 고르기 카드의 묶음이다. 도구·종류별로 서버 순서대로 묶고, 묶음 안은 분류(Frontend·Backend·공통) 순서로 나눈다.
export const groupHarnessItems = (items: HarnessItem[]): HarnessItemGroup[] => {
  const groups = new Map<string, HarnessItem[]>();

  for (const item of items) {
    const { tool, kind } = splitId(item.id);
    const key = `${tool}/${kind}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  return [...groups].map(([key, groupItems]) => {
    const { tool, kind } = splitId(key);
    const sections: HarnessItemSection[] = DOMAIN_ORDER.map((domain) => ({
      label: DOMAIN_LABELS[domain],
      items: groupItems.filter((item) => item.domain === domain),
    }));
    sections.push({ label: null, items: groupItems.filter((item) => item.domain === null) });

    return {
      key,
      label: `${toolLabel(tool)} · ${kindLabel(kind)}`,
      items: groupItems,
      sections: sections.filter((section) => section.items.length > 0),
    };
  });
};

export interface ReceivedItemRow {
  tool: string;
  kind: string;
  count: number;
}

// 상세의 '받는 항목' 표다. 지금 받는 항목만 도구별로 센다. Skills·Agents는 따로, 나머지 종류(훅·설정 등)는
// Figma처럼 한 줄로 합친다(Claude · Hooks · Settings).
export const summarizeReceivedItems = (items: HarnessItem[]): ReceivedItemRow[] => {
  const rows = new Map<string, { tool: string; kinds: string[]; count: number }>();

  for (const item of items.filter((candidate) => candidate.selected)) {
    const { tool, kind } = splitId(item.id);
    const separate = kind === 'skills' || kind === 'agents';
    const key = separate ? `${tool}/${kind}` : `${tool}/*`;
    const row = rows.get(key) ?? { tool, kinds: [], count: 0 };

    if (!row.kinds.includes(kind)) row.kinds.push(kind);
    row.count += 1;
    rows.set(key, row);
  }

  return [...rows.values()].map(({ tool, kinds, count }) => ({
    tool: toolLabel(tool),
    kind: kinds.map(kindLabel).join(' · '),
    count,
  }));
};
