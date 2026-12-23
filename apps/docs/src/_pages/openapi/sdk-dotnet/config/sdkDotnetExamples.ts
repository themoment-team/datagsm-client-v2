import type { DocsExample } from '@/widgets/docs-page';

// v1 '.NET SDK' 문서의 코드 블록을 옮겼다. 비공식 패키지라 SDK 소스로 확인하지 못했고, v1 문서 그대로다.
// v1에서 빠져 있던 NuGet 콘솔 설치, 환경 변수 설정, appsettings.json, 서비스·컨트롤러 예시를 더 옮겼다.
export const SDK_DOTNET_EXAMPLES: DocsExample[] = [
  {
    title: '설치',
    code: `dotnet add package Datagsm.OpenApi

# PackageReference
<PackageReference Include="Datagsm.OpenApi" Version="1.1.1" />

# NuGet 패키지 관리자 콘솔
Install-Package Datagsm.OpenApi`,
  },
  {
    title: '환경 변수 · bash / PowerShell',
    code: `# Linux, macOS
export DATAGSM_API_KEY="<API 키>"
dotnet run

# Windows PowerShell
$env:DATAGSM_API_KEY="<API 키>"
dotnet run`,
  },
  {
    title: '클라이언트 생성',
    code: `using Datagsm.OpenApi;

var apiKey = Environment.GetEnvironmentVariable("DATAGSM_API_KEY")
    ?? throw new InvalidOperationException("DATAGSM_API_KEY가 없습니다.");

// using으로 다 쓴 뒤 정리합니다
using var client = new DataGsmClient(
    apiKey: apiKey,
    baseUrl: "https://openapi.datagsm.kr" // 생략하면 이 주소
);`,
  },
  {
    title: '학생·동아리·프로젝트 조회',
    code: `using Datagsm.OpenApi.Models;

var students = await client.Students.GetStudentsAsync(new StudentRequest
{
    Grade = 1,
    ClassNum = 1,
    Page = 0,
    Size = 50
});

foreach (var student in students.Students)
{
    Console.WriteLine($"{student.Name} - {student.Email}");
}

var clubs = await client.Clubs.GetClubsAsync(new ClubRequest
{
    ClubType = ClubType.MajorClub
});

var projects = await client.Projects.GetProjectsAsync();`,
  },
  {
    title: 'NEIS 조회',
    code: `var meals = await client.Neis.GetMealsAsync();

var schedules = await client.Neis.GetSchedulesAsync(new ScheduleRequest
{
    FromDate = new DateOnly(2026, 3, 1),
    ToDate = new DateOnly(2026, 3, 31)
});

var timetables = await client.Neis.GetTimetablesAsync(new TimetableRequest
{
    Grade = 2,
    ClassNum = 3,
    Date = new DateOnly(2026, 3, 2)
});`,
  },
  {
    title: '예외 처리',
    code: `using Datagsm.OpenApi.Exceptions;

try
{
    var students = await client.Students.GetStudentsAsync(request);
}
catch (UnauthorizedException)
{
    // 401: API 키를 갱신하거나 다시 발급합니다
}
catch (ForbiddenException)
{
    // 403: 키의 권한 범위를 확인합니다
}
catch (RateLimitException)
{
    // 429: 잠시 기다렸다가 다시 시도합니다
}
catch (DataGsmException e)
{
    logger.LogError(e, "API error: {Message}", e.Message);
}`,
  },
  {
    title: 'ASP.NET Core 등록',
    code: `// Program.cs
var apiKey = builder.Configuration["DataGsm:ApiKey"]
    ?? throw new InvalidOperationException("DataGsm:ApiKey가 없습니다.");

// HttpClient를 재사용하도록 싱글톤으로 등록합니다
builder.Services.AddSingleton(new DataGsmClient(apiKey));

// 개발 환경에서는 Secret Manager로 키를 넣습니다
// dotnet user-secrets set "DataGsm:ApiKey" "<API 키>"`,
  },
  {
    title: '설정 파일 · appsettings.json',
    code: `// appsettings.json
{
  "DataGsm": {
    "ApiKey": "" // 실제 키는 환경 변수나 Secret Manager로 넣습니다
  }
}

# 환경 변수로 넣을 때는 :를 __로 바꿉니다
DataGsm__ApiKey=<API 키>`,
  },
  {
    title: '서비스·컨트롤러 · ASP.NET Core',
    code: `using Datagsm.OpenApi;
using Datagsm.OpenApi.Models;
using Microsoft.AspNetCore.Mvc;

public class SchoolDataService
{
    private readonly DataGsmClient _dataGsmClient;

    // 싱글톤으로 등록한 클라이언트를 주입받습니다
    public SchoolDataService(DataGsmClient dataGsmClient)
    {
        _dataGsmClient = dataGsmClient;
    }

    public async Task<IList<Student>> GetStudentsByClassAsync(int grade, int classNum)
    {
        var response = await _dataGsmClient.Students.GetStudentsAsync(new StudentRequest
        {
            Grade = grade,
            ClassNum = classNum,
            Size = 50
        });
        return response.Students;
    }
}

[ApiController]
[Route("api/[controller]")]
public class StudentsController : ControllerBase
{
    private readonly SchoolDataService _schoolDataService;

    public StudentsController(SchoolDataService schoolDataService)
    {
        _schoolDataService = schoolDataService;
    }

    [HttpGet]
    public async Task<IActionResult> GetStudents([FromQuery] int grade, [FromQuery] int classNum)
    {
        var students = await _schoolDataService.GetStudentsByClassAsync(grade, classNum);
        return Ok(students);
    }
}

// Program.cs에서 서비스도 등록합니다
// builder.Services.AddScoped<SchoolDataService>();`,
  },
];
