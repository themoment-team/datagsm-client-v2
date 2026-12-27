// 메모리에 있는 파일을 브라우저 다운로드로 저장한다. API가 토큰 쿠키와 오류 처리를 거쳐야 해서 링크로 바로 열지 않는다.
export const downloadFile = (file: Blob, fileName: string) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};
