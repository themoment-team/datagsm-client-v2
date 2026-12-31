'use client';

import { type ChangeEvent, useRef } from 'react';

import { Button } from '@datagsm/core/shared/ui/button';
import { UploadIcon } from '@datagsm/core/shared/ui/icon';
import { toast } from '@datagsm/core/shared/ui/toast';

import { toastApiError } from '@/shared/lib/toast-api-error';

import { useExportStudents } from '../api/useExportStudents';
import { useImportStudents } from '../api/useImportStudents';

// 업로드의 진행·성공·실패는 토스트로 알린다(디자이너 확인).
export const StudentExcelActions = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const importStudents = useImportStudents();
  const exportStudents = useExportStudents();

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 값을 비워야 고친 같은 파일을 다시 골라도 change가 일어난다.
    event.target.value = '';
    if (!file) return;

    const progressId = toast('Excel을 업로드하는 중입니다', { icon: <UploadIcon />, timeout: 0 });
    try {
      await importStudents.mutateAsync(file);
      toast('Excel로 학생 정보를 수정했습니다');
    } catch (error) {
      toastApiError(error, 'Excel을 업로드하지 못했습니다');
    }
    toast.close(progressId);
  };

  const handleExport = () =>
    exportStudents.mutate(undefined, {
      // blob 요청은 오류 본문도 Blob이라 서버 문구를 읽을 수 없다. toastApiError 대신 정한 문구를 쓴다.
      onError: () =>
        toast.error('Excel을 다운로드하지 못했습니다', {
          description: '잠시 뒤 다시 시도하세요.',
        }),
    });

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        aria-label="학생 Excel 파일"
        className="hidden"
        onChange={(event) => void handleFileChange(event)}
      />
      <Button
        variant="secondary"
        disabled={importStudents.isPending}
        onClick={() => inputRef.current?.click()}
      >
        Excel 업로드
      </Button>
      <Button variant="secondary" disabled={exportStudents.isPending} onClick={handleExport}>
        {exportStudents.isPending ? '다운로드하는 중…' : 'Excel 다운로드'}
      </Button>
    </>
  );
};
