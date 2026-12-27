export const STUDENT_URL = {
  list: '/v1/students',
  detail: (studentId: number) => `/v1/students/${studentId}`,
  status: (studentId: number) => `/v1/students/${studentId}/status`,
  graduateThirdGrade: '/v1/students/graduate/third-grade',
  imports: '/v1/students/imports',
  exportExcel: '/v1/students/exports/excel',
  dataEditRequests: '/v1/students/data-edit-requests',
} as const;
