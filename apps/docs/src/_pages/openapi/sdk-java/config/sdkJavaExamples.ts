import type { DocsExample } from '@/widgets/docs-page';

// v1 'Java / Kotlin SDK' 문서의 코드 블록을 옮겼다. 쿼리·본문 필드 이름은 서버 datagsm-common DTO와 맞다.
// v1에서 빠져 있던 환경 변수 설정, 재학 상태 필터, Spring Boot 서비스와 Kotlin 설정 예시를 더 옮겼다.
export const SDK_JAVA_EXAMPLES: DocsExample[] = [
  {
    title: 'Gradle (Kotlin DSL)',
    code: `repositories {
    mavenCentral()
}

dependencies {
    implementation("io.github.themoment-team:datagsm-openapi-sdk-java:3.0.1")
}`,
  },
  {
    title: 'Gradle (Groovy)',
    code: `repositories {
    mavenCentral()
}

dependencies {
    implementation 'io.github.themoment-team:datagsm-openapi-sdk-java:3.0.1'
}`,
  },
  {
    title: 'Maven',
    code: `<dependency>
    <groupId>io.github.themoment-team</groupId>
    <artifactId>datagsm-openapi-sdk-java</artifactId>
    <version>3.0.1</version>
</dependency>`,
  },
  {
    title: '환경 변수 · bash / PowerShell',
    code: `# Linux, macOS
export DATAGSM_API_KEY="<API 키>"
java -jar your-application.jar

# Windows PowerShell
$env:DATAGSM_API_KEY="<API 키>"
java -jar your-application.jar`,
  },
  {
    title: '클라이언트 생성 · Java',
    code: `import team.themoment.datagsm.sdk.openapi.DataGsmOpenApiClient;

// try-with-resources로 쓰고 나면 정리합니다
try (DataGsmOpenApiClient client = DataGsmOpenApiClient
        .builder(System.getenv("DATAGSM_API_KEY"))
        .baseUrl("https://openapi.datagsm.kr") // 생략하면 이 주소
        .build()) {
    // API 호출
}`,
  },
  {
    title: '클라이언트 생성 · Kotlin',
    code: `import team.themoment.datagsm.sdk.openapi.DataGsmOpenApiClient

DataGsmOpenApiClient.builder(System.getenv("DATAGSM_API_KEY"))
    .build()
    .use { client ->
        // API 호출
    }`,
  },
  {
    title: '학생 조회 · Java',
    code: `import team.themoment.datagsm.sdk.openapi.client.StudentApi;
import team.themoment.datagsm.sdk.openapi.model.EnrollmentFilter;
import team.themoment.datagsm.shared.domain.student.dto.response.StudentListResDto;
import team.themoment.datagsm.shared.domain.student.dto.response.StudentResDto;

StudentListResDto response = client.students().getStudents(
    new StudentApi.StudentRequest()
        .grade(1)
        .classNum(1)
        .enrollmentFilter(EnrollmentFilter.detailed().includeGraduates(true))
        .page(0)
        .size(50));

for (StudentResDto student : response.getStudents()) {
    Integer studentNumber = student.getStudentNumber(); // 없으면 null
    System.out.printf("%s (%s)%n", student.getName(), studentNumber);
}

// 한 명 조회. 졸업생, 자퇴생도 찾고 없으면 null
StudentResDto student = client.students().getStudent(1L);`,
  },
  {
    title: '학생 조회 · Kotlin',
    code: `import team.themoment.datagsm.sdk.openapi.client.StudentApi

val response = client.students().getStudents(
    StudentApi.StudentRequest()
        .grade(1)
        .classNum(1)
        .size(50)
)

response.students.forEach { student ->
    println("\${student.name} - \${student.studentNumber ?: "N/A"}")
}`,
  },
  {
    title: '재학 상태 필터 · Java',
    code: `import team.themoment.datagsm.sdk.openapi.client.StudentApi;
import team.themoment.datagsm.sdk.openapi.model.EnrollmentFilter;

// 재학생만 조회
new StudentApi.StudentRequest()
    .enrollmentFilter(EnrollmentFilter.onlyEnrolled());

// 졸업생 포함 조회
new StudentApi.StudentRequest()
    .enrollmentFilter(EnrollmentFilter.detailed().includeGraduates(true));

// 자퇴생 포함 조회
new StudentApi.StudentRequest()
    .enrollmentFilter(EnrollmentFilter.detailed().includeWithdrawn(true));

// 필터를 지정하지 않으면 서버 기본값(졸업생, 자퇴생 제외)을 씁니다
new StudentApi.StudentRequest();`,
  },
  {
    title: '동아리·프로젝트 조회 · Java',
    code: `ClubListResDto clubs = client.clubs().getClubs(
    new ClubApi.ClubRequest().clubStatus(ClubStatus.ACTIVE));

ProjectListResDto projects = client.projects().getProjects(
    new ProjectApi.ProjectRequest()
        .status(ProjectStatus.ENDED)
        .category(ProjectCategory.TEAM));

ProjectResDto project = client.projects().getProject(1L);`,
  },
  {
    title: 'NEIS 조회 · Java',
    code: `import java.time.LocalDate;
import team.themoment.datagsm.sdk.openapi.client.NeisApi;

MealResDto meals = client.neis().getMeals(
    new NeisApi.MealRequest().date(LocalDate.now()));

for (MealInfoResDto meal : meals.getMeals()) {
    System.out.println(meal.getMealType() + ": " + meal.getMealMenu());
}

ScheduleResDto schedules = client.neis().getSchedules(
    new NeisApi.ScheduleRequest()
        .fromDate(LocalDate.of(2026, 3, 1))
        .toDate(LocalDate.of(2026, 3, 31)));

// 학년, 반은 필수이고 날짜 조건도 하나 이상 필요합니다
TimetableResDto timetables = client.neis().getTimetables(
    new NeisApi.TimetableRequest(1, 1).date(LocalDate.now()));`,
  },
  {
    title: '쓰기 API · Java',
    code: `import java.util.List;
import team.themoment.datagsm.sdk.openapi.model.request.*;

// 학생 생성 (재학생은 grade, classNum, number 필수)
StudentResDto student = client.students().createStudent(
    new CreateStudentReqDto("홍길동", Sex.MAN, "s25001@gsm.hs.kr")
        .grade(1)
        .classNum(1)
        .number(1));

// 학생 수정 (전체 교체, 지정하지 않은 선택 필드는 비워집니다)
client.students().updateStudent(student.getId(),
    new UpdateStudentReqDto("홍길동", Sex.MAN, "s25001@gsm.hs.kr",
        1, 1, 2, StudentRole.GENERAL_STUDENT));

// 동아리 생성
ClubResDto club = client.clubs().createClub(
    new ClubReqDto("SW개발동아리", ClubType.MAJOR_CLUB, 2022, ClubStatus.ACTIVE)
        .leaderId(1L)
        .participantIds(List.of(2L, 3L)));

// 프로젝트 생성
ProjectResDto project = client.projects().createProject(
    new ProjectReqDto("DataGSM", "학교 데이터를 제공하는 API 서비스", 2024)
        .clubId(club.getId())
        .participantIds(List.of(1L, 2L))
        .categories(ProjectCategory.TEAM, ProjectCategory.CLUB)
        .techStacks(List.of("Kotlin", "Spring Boot")));

// 수정할 때 유지할 값은 함께 보냅니다. 카테고리는 모두 해제
client.projects().updateProject(project.getId(),
    new ProjectReqDto("DataGSM", "설명 수정", 2024)
        .clubId(club.getId())
        .participantIds(List.of(1L, 2L))
        .techStacks(List.of("Kotlin", "Spring Boot"))
        .clearCategories());

// 운영 상태는 전용 메서드로 바꿉니다
client.projects().endProject(project.getId(), new EndProjectReqDto(2025));
client.projects().reactivateProject(project.getId());
client.projects().deleteProject(project.getId());`,
  },
  {
    title: '예외 처리 · Java',
    code: `import team.themoment.datagsm.sdk.openapi.exception.*;

try {
    StudentListResDto students = client.students().getStudents(request);
} catch (UnauthorizedException e) {
    // 401: API 키를 갱신하거나 다시 발급합니다
} catch (ForbiddenException e) {
    // 403: 키의 권한 범위를 확인합니다
} catch (NotFoundException | ConflictException e) {
    // 404, 409: 쓰기 API의 대상 ID나 중복 값을 확인합니다
} catch (RateLimitException e) {
    // 429: 잠시 기다렸다가 다시 시도합니다
} catch (DataGsmException e) {
    // 그 밖의 오류. 모든 예외의 부모입니다
    log.error("API error {}: {}", e.getStatusCode(), e.getMessage());
}`,
  },
  {
    title: 'Spring Boot 설정 · Java',
    code: `@Configuration
public class DataGsmConfig {

    @Bean
    public DataGsmOpenApiClient dataGsmClient(
            @Value("\${datagsm.api.key}") String apiKey,
            @Value("\${datagsm.api.base-url}") String baseUrl) {
        return DataGsmOpenApiClient.builder(apiKey)
            .baseUrl(baseUrl)
            .build();
    }
}`,
  },
  {
    title: 'application.yml',
    code: `datagsm:
  api:
    key: \${DATAGSM_API_KEY} # 환경 변수에서 읽습니다
    base-url: https://openapi.datagsm.kr`,
  },
  {
    title: 'Spring Boot 서비스 · Java',
    code: `import java.util.List;
import org.springframework.stereotype.Service;
import team.themoment.datagsm.sdk.openapi.DataGsmOpenApiClient;
import team.themoment.datagsm.sdk.openapi.client.StudentApi;
import team.themoment.datagsm.shared.domain.student.dto.response.StudentListResDto;
import team.themoment.datagsm.shared.domain.student.dto.response.StudentResDto;

@Service
public class SchoolDataService {

    private final DataGsmOpenApiClient dataGsmClient;

    // Bean으로 등록한 클라이언트를 생성자로 주입받습니다
    public SchoolDataService(DataGsmOpenApiClient dataGsmClient) {
        this.dataGsmClient = dataGsmClient;
    }

    public List<StudentResDto> getStudentsByClass(int grade, int classNum) {
        StudentListResDto response = dataGsmClient.students().getStudents(
            new StudentApi.StudentRequest()
                .grade(grade)
                .classNum(classNum)
                .size(50));
        return response.getStudents();
    }
}`,
  },
  {
    title: 'Spring Boot 설정·서비스 · Kotlin',
    code: `import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.stereotype.Service
import team.themoment.datagsm.sdk.openapi.DataGsmOpenApiClient
import team.themoment.datagsm.sdk.openapi.client.StudentApi
import team.themoment.datagsm.shared.domain.student.dto.response.StudentResDto

// application.yml의 datagsm.api.key, datagsm.api.base-url을 읽습니다
data class DataGsmProperties(
    var key: String = "",
    var baseUrl: String = "",
)

@Configuration
class DataGsmConfig {

    @Bean
    @ConfigurationProperties(prefix = "datagsm.api")
    fun dataGsmProperties() = DataGsmProperties()

    @Bean
    fun dataGsmClient(properties: DataGsmProperties): DataGsmOpenApiClient =
        DataGsmOpenApiClient.builder(properties.key)
            .baseUrl(properties.baseUrl)
            .build()
}

@Service
class SchoolDataService(
    private val dataGsmClient: DataGsmOpenApiClient,
) {
    fun getStudentsByClass(grade: Int, classNum: Int): List<StudentResDto> =
        dataGsmClient.students().getStudents(
            StudentApi.StudentRequest()
                .grade(grade)
                .classNum(classNum)
                .size(50)
        ).students
}`,
  },
];
