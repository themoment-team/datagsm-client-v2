import { STUDENT_URL } from '@datagsm/core/entities/student';
import { useMutation } from '@tanstack/react-query';

import { get } from '@/shared/api';

import { downloadFile } from '../lib/downloadFile';

// 서버가 Content-Disposition으로 주는 이름과 같은 형식이다. HTTP 메서드가 본문만 돌려줘 헤더를 읽을 수 없다.
const getFileName = () => {
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
  return `학생_현황_${today.replaceAll('-', '')}.xlsx`;
};

// 재학생만 받는다(서버 기본값). includeGraduates를 켜면 '졸업생' 시트가 더해지는데,
// 업로드는 1·2·3학년 시트만 있는 파일을 받으므로 내려받아 고친 파일을 다시 올릴 수 없게 된다.
export const useExportStudents = () =>
  useMutation({
    mutationFn: async () => {
      // 서버가 요청마다 파일을 만들므로 공통 timeout(10초)보다 오래 기다린다.
      const file = await get<Blob>(STUDENT_URL.exportExcel, {
        responseType: 'blob',
        timeout: 60_000,
      });
      downloadFile(file, getFileName());
    },
  });
