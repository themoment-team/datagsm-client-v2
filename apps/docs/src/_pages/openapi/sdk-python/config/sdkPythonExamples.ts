import type { DocsExample } from '@/widgets/docs-page';

// v1 'Python SDK' 문서의 코드 블록을 옮겼다. 쿼리·본문 필드는 서버 datagsm-common DTO 이름을 snake_case로 바꾼 것이다.
export const SDK_PYTHON_EXAMPLES: DocsExample[] = [
  {
    title: '설치',
    code: `pip install datagsm-openapi-sdk

# uv
uv pip install datagsm-openapi-sdk

# Poetry
poetry add datagsm-openapi-sdk`,
  },
  {
    title: '클라이언트 생성',
    code: `import os

from datagsm_openapi import DataGsmClient

with DataGsmClient(
    api_key=os.environ["DATAGSM_API_KEY"],
    base_url="https://openapi.datagsm.kr",  # 생략하면 이 주소
    timeout=10.0,  # 초, 기본값 30.0
) as client:
    ...  # API 호출

# with문을 쓰지 않으면 다 쓴 뒤 client.close()를 호출합니다`,
  },
  {
    title: '학생 조회',
    code: `from datagsm_openapi import StudentRequest
from datagsm_openapi.models import Major

response = client.students.get_students(
    StudentRequest(
        grade=1,
        class_num=1,
        major=Major.SW_DEVELOPMENT,  # enum 값을 넘깁니다
        page=0,
        size=50,
    )
)

for student in response.students:
    print(student.name, student.student_number)  # 없으면 None

# 한 명 조회. 졸업생, 자퇴생도 찾고 없으면 None
student = client.students.get_student(1)`,
  },
  {
    title: '동아리·프로젝트 조회',
    code: `from datagsm_openapi import ClubRequest, ProjectRequest
from datagsm_openapi.models import ClubStatus, ProjectCategory, ProjectStatus

clubs = client.clubs.get_clubs(ClubRequest(status=ClubStatus.ACTIVE))

projects = client.projects.get_projects(
    ProjectRequest(status=ProjectStatus.ENDED, category=ProjectCategory.TEAM)
)

project = client.projects.get_project(1)  # ACTIVE, ENDED 모두 찾음`,
  },
  {
    title: 'NEIS 조회',
    code: `from datetime import date

from datagsm_openapi import MealRequest, ScheduleRequest, TimetableRequest

meals = client.neis.get_meals(MealRequest(date=date.today()))
for meal in meals:
    print(meal.meal_type, meal.meal_menu)

schedules = client.neis.get_schedules(
    ScheduleRequest(from_date=date(2026, 3, 1), to_date=date(2026, 3, 31))
)

# grade, class_num은 필수이고 날짜 조건도 하나 이상 필요합니다
timetables = client.neis.get_timetables(
    TimetableRequest(grade=1, class_num=1, from_date=date(2026, 4, 6), to_date=date(2026, 4, 10))
)`,
  },
  {
    title: '쓰기 API',
    code: `from datagsm_openapi import (
    ClubWriteRequest,
    CreateStudentRequest,
    EndProjectRequest,
    ProjectWriteRequest,
    UpdateStudentRequest,
)
from datagsm_openapi.models import (
    ClubStatus, ClubType, ProjectCategory, Sex, StudentRole,
)

created = client.students.create_student(
    CreateStudentRequest(
        name="홍길동", sex=Sex.MAN, email="s25001@gsm.hs.kr",
        grade=1, class_num=1, number=1,
    )
)

# 전체 교체. 생략한 선택 필드는 비워집니다
client.students.update_student(
    created.id,
    UpdateStudentRequest(
        name="홍길동", sex=Sex.MAN, email="s25001@gsm.hs.kr",
        grade=1, class_num=1, number=2, role=StudentRole.GENERAL_STUDENT,
    ),
)

club = client.clubs.create_club(
    ClubWriteRequest(
        name="SW개발동아리", type=ClubType.MAJOR_CLUB,
        founded_year=2022, status=ClubStatus.ACTIVE,
        leader_id=1, participant_ids=[2, 3],
    )
)

project = client.projects.create_project(
    ProjectWriteRequest(
        name="DataGSM", description="학교 데이터를 제공하는 API 서비스",
        start_year=2024, club_id=club.id, participant_ids=[1, 2],
        categories=[ProjectCategory.TEAM, ProjectCategory.CLUB],
    )
)

# 운영 상태는 전용 메서드로 바꿉니다
client.projects.end_project(project.id, EndProjectRequest(end_year=2025))
client.projects.reactivate_project(project.id)
client.projects.delete_project(project.id)`,
  },
  {
    title: '예외 처리',
    code: `from datagsm_openapi.exceptions import (
    ConflictException,
    DataGsmException,
    ForbiddenException,
    NotFoundException,
    RateLimitException,
    UnauthorizedException,
)

try:
    students = client.students.get_students(request)
except UnauthorizedException:
    ...  # 401: API 키를 갱신하거나 다시 발급합니다
except ForbiddenException:
    ...  # 403: 키의 권한 범위를 확인합니다
except (NotFoundException, ConflictException) as e:
    ...  # 404, 409: 쓰기 API의 대상 ID나 중복 값을 확인합니다
except RateLimitException:
    ...  # 429: 잠시 기다렸다가 다시 시도합니다
except DataGsmException as e:
    logger.error("API error %s: %s", e.status_code, e.message)`,
  },
  {
    title: 'FastAPI',
    code: `import os
from functools import lru_cache
from typing import Annotated

from fastapi import Depends, FastAPI
from datagsm_openapi import DataGsmClient, StudentRequest

app = FastAPI()

@lru_cache
def get_datagsm_client() -> DataGsmClient:
    # 클라이언트 하나를 만들어 재사용합니다
    return DataGsmClient(api_key=os.environ["DATAGSM_API_KEY"])

DataGsmClientDep = Annotated[DataGsmClient, Depends(get_datagsm_client)]

@app.get("/students")
def get_students(grade: int, class_num: int, client: DataGsmClientDep):
    response = client.students.get_students(
        StudentRequest(grade=grade, class_num=class_num)
    )
    return {"students": [s.model_dump() for s in response.students]}`,
  },
];
