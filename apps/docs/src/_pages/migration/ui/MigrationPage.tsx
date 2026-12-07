import { DocsPage } from '@/widgets/docs-page';

import { MIGRATION_ASIDE } from '../config/migrationAside';
import MigrationContent from './MigrationContent.mdx';

// 문서 '시작하기 > 변경 사항 및 마이그레이션' 화면이다. Figma 화면이 없어 v1 migration 문서를 옮겼다.
export const MigrationPage = () => (
  <DocsPage title="변경 사항 및 마이그레이션" aside={MIGRATION_ASIDE}>
    <MigrationContent />
  </DocsPage>
);
