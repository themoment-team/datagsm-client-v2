import type { DocsExample } from '@/widgets/docs-page';

// v1 'Go SDK' 문서(v0.3.0)의 코드 블록을 옮겼다. 쿼리·본문 필드는 서버 datagsm-common DTO와 맞다.
export const SDK_GO_EXAMPLES: DocsExample[] = [
  {
    title: '설치',
    code: `go get github.com/tmp-it-play/datagsm-sdk-go@v0.3.0`,
  },
  {
    title: '빠른 시작',
    code: `package main

import (
    "context"
    "fmt"
    "log"
    "os"
    "time"

    datagsm "github.com/tmp-it-play/datagsm-sdk-go"
    "github.com/tmp-it-play/datagsm-sdk-go/openapi"
)

func main() {
    client, err := openapi.NewClient(openapi.Config{
        APIKey: os.Getenv("DATAGSM_API_KEY"),
    })
    if err != nil {
        log.Fatal(err)
    }
    defer client.Close()

    ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()

    page, err := client.Students.List(ctx, openapi.StudentQuery{
        Grade:  datagsm.Ptr(1),
        Size:   20,
        SortBy: datagsm.StudentSortByName,
    })
    if err != nil {
        log.Fatal(err)
    }
    fmt.Printf("학생 %d명, 전체 %d페이지\\n", page.TotalElements, page.TotalPages)
    for _, student := range page.Students {
        fmt.Println(student.ID, student.Name)
    }
}`,
  },
  {
    title: '학생 조회·생성',
    code: `page, err := client.Students.List(ctx, openapi.StudentQuery{
    StudentID:        datagsm.Ptr(int64(123)),
    IncludeGraduates: datagsm.Ptr(true),
    IncludeWithdrawn: datagsm.Ptr(true),
})
if err != nil {
    return err
}
for _, student := range page.Students {
    if student.StudentNumber != nil { // 포인터라 nil을 확인합니다
        fmt.Println(*student.StudentNumber)
    }
}

student, err := client.Students.Create(ctx, openapi.CreateStudentRequest{
    Name:     "홍길동",
    Sex:      datagsm.SexMan,
    Email:    "student@gsm.hs.kr",
    Grade:    datagsm.Ptr(1),
    ClassNum: datagsm.Ptr(1),
    Number:   datagsm.Ptr(1),
})`,
  },
  {
    title: '동아리·프로젝트',
    code: `clubs, err := client.Clubs.List(ctx, openapi.ClubQuery{
    ClubStatus:                  datagsm.Ptr(datagsm.ClubStatusActive),
    IncludeLeaderInParticipants: datagsm.Ptr(true),
})

project, err := client.Projects.Create(ctx, openapi.ProjectRequest{
    Name:           "학교 서비스",
    Description:    "학생을 위한 서비스",
    StartYear:      2026,
    ParticipantIDs: []int64{1, 2},
    Categories:     []datagsm.ProjectCategory{datagsm.ProjectCategoryTeam},
})

// 운영 상태는 End, Reactivate로 바꿉니다
err = client.Projects.End(ctx, project.ID, 2026)
err = client.Projects.Reactivate(ctx, project.ID)`,
  },
  {
    title: 'NEIS 조회',
    code: `meals, err := client.NEIS.Meals(ctx, openapi.DateQuery{Date: "2026-11-05"})

schedules, err := client.NEIS.Schedules(ctx, openapi.DateQuery{
    FromDate: "2026-11-01",
    ToDate:   "2026-11-30",
})

// Grade, ClassNum과 날짜 조건이 필수입니다
timetables, err := client.NEIS.Timetables(ctx, openapi.TimetableQuery{
    Grade:    1,
    ClassNum: 2,
    Date:     "2026-11-05",
})`,
  },
  {
    title: '오류 처리',
    code: `import "errors"

var apiErr *datagsm.APIError
if errors.As(err, &apiErr) {
    switch apiErr.StatusCode {
    case 401:
        fmt.Println("API 키가 유효하지 않거나 만료되었습니다")
    case 403:
        fmt.Println("API 키의 권한 범위를 확인하세요")
    case 429:
        fmt.Println("요청량 제한 초과, 대기:", apiErr.RetryAfter)
    default:
        fmt.Println(apiErr.StatusCode, apiErr.Message)
    }
}`,
  },
];
