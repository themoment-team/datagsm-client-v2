// 문서 본문(MDX)의 CodeBlock에 넣는 코드다. 오른쪽 칸이 링크 목록인 문서가 본문에 코드를 둘 때 쓴다.
// MDX 안에 템플릿 문자열로 적으면 빈 줄에서 마크다운이 JSX를 끝난 것으로 보고, Prettier가 그 뒤 줄의 들여쓰기를 지운다.
// 그래서 코드는 여기에 두고 본문은 <CodeBlock title="…" code={API_SDK_CODE.typeCheck} />처럼 가져다 쓴다.

// OpenAPI SDK 개요 'SDK를 쓰면'. v1 '상세 비교'의 Java 코드 4개다.
export const API_SDK_CODE = {
  typeCheck: `// SDK: 컴파일할 때 타입을 검사합니다
StudentListResDto students = client.students().getStudents(
    new StudentApi.StudentRequest()
        .grade(1)
        .classNum(1)
);
StudentResDto firstStudent = students.getStudents().get(0);
String name = firstStudent.getName(); // IDE 자동 완성을 쓸 수 있습니다

// 직접 HTTP 호출: 실행해야 오류를 알 수 있습니다
JSONObject response = makeHttpRequest(...);
String name = response.getJSONObject("data")
    .getJSONArray("students")
    .getJSONObject(0)
    .getString("name"); // 필드 이름 오타나 구조 변경은 실행할 때 오류가 납니다`,
  errorHandling: `// SDK: 상황별 예외로 나눠 처리합니다
try {
    StudentListResDto students = client.students().getStudents(request);
} catch (UnauthorizedException e) {
    // 401: API 키를 새로 발급해야 합니다
    log.error("API key expired", e);
    renewApiKey();
} catch (ConflictException e) {
    // 409: 이메일, 이름 등이 겹칩니다 (쓰기 API)
    log.warn("Duplicated resource", e);
} catch (RateLimitException e) {
    // 429: 요청 한도를 넘었습니다. 잠시 뒤 다시 시도합니다
    log.warn("Rate limit exceeded", e);
} catch (DataGsmException e) {
    // 그 밖의 API 오류
    log.error("API error: {}", e.getMessage());
}

// 직접 HTTP 호출: 상태 코드를 직접 읽어야 합니다
if (response.statusCode() == 401) {
    // 인증 오류 처리
} else if (response.statusCode() == 429) {
    // 요청 한도 처리
} else if (response.statusCode() >= 500) {
    // 서버 오류 처리
}`,
  boilerplate: `// SDK: 클라이언트를 만들고 바로 호출합니다
DataGsmOpenApiClient client = DataGsmOpenApiClient.builder(System.getenv("DATAGSM_API_KEY")).build();
MealResDto meals = client.neis().getMeals(
    new NeisApi.MealRequest()
        .date(LocalDate.now())
);

// 직접 HTTP 호출: 요청, 헤더, JSON 변환을 모두 직접 씁니다
HttpClient httpClient = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder()
    .uri(URI.create("https://openapi.datagsm.kr/v1/neis/meals?date=2025-01-02"))
    .header("X-API-KEY", System.getenv("DATAGSM_API_KEY"))
    .GET()
    .build();
HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
ObjectMapper mapper = new ObjectMapper();
JsonNode meals = mapper.readTree(response.body()).path("data").path("meals");
// 여기에 오류 처리와 리소스 정리 코드가 더 필요합니다`,
  sameShape: `// 모든 API를 같은 패턴으로 호출합니다
StudentListResDto students = client.students().getStudents(studentRequest);
ClubListResDto clubs = client.clubs().getClubs(clubRequest);
ProjectListResDto projects = client.projects().getProjects(projectRequest);
MealResDto meals = client.neis().getMeals(mealRequest);`,
};

// OAuth SDK 개요 'SDK를 쓰면'. v1 '상세 비교'의 코드 3개다. 토큰 교환은 v2 Java SDK처럼 codeVerifier를 넘긴다.
export const OAUTH_SDK_CODE = {
  userInfo: `// SDK: 타입이 있는 클래스로 받아 컴파일할 때 검사합니다
UserInfo userInfo = client.getUserInfo(accessToken);
String email = userInfo.getEmail();
if (userInfo.getObjectType() == AccountObjectType.STUDENT && userInfo.getStudent() != null) {
    Major major = userInfo.getStudent().getMajor();
}

// 직접 HTTP 호출: 문자열 키와 형변환을 써서 구조가 바뀌면 실행할 때 오류가 납니다
Map<String, Object> response = makeRequest(...);
String major = (String) ((Map<String, Object>) response.get("student")).get("major");`,
  react: `// SDK: 컴포넌트로 로그인을 붙입니다
<OAuthProvider
  clientId="YOUR_CLIENT_ID"
  redirectUri="YOUR_REDIRECT_URI"
  scope={['datagsm:account_read', 'datagsm:student_read']}
>
  <OAuthLoginButton />
</OAuthProvider>

// 직접 구현: 인가 URL 만들기, state와 PKCE 값 만들기·검증을 모두 직접 씁니다
const handleLogin = () => {
  const url = \`https://oauth.authorization.datagsm.kr/v1/oauth/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code\`;
  window.location.href = url;
};`,
  exceptions: `try {
    TokenResponse tokens = client.exchangeCodeForToken(code, redirectUri, codeVerifier);
} catch (UnauthorizedException e) {
    // 401: 클라이언트 인증 실패 (invalid_client)
} catch (BadRequestException e) {
    // 400: 잘못됐거나 만료된 인가 코드 (invalid_grant), 잘못된 파라미터
    String errorCode = e.getErrorCode(); // 예: invalid_grant
} catch (DataGsmException e) {
    // 그 밖의 API 오류
}`,
};

// OAuth 구현 예제 개요 '보안 권장사항'. v1의 PKCE 값 만들기와 .env·.gitignore 예다.
// v1에 없던 base64UrlEncode는 PKCE 가이드 예시와 같게 더했다.
export const OAUTH_EXAMPLES_CODE = {
  pkce: `const base64UrlEncode = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');

// code_verifier: 43~128자 무작위 문자열
const array = new Uint8Array(32);
crypto.getRandomValues(array);
const codeVerifier = base64UrlEncode(array);

// code_challenge: code_verifier의 SHA-256 해시
const data = new TextEncoder().encode(codeVerifier);
const hash = await crypto.subtle.digest('SHA-256', data);
const codeChallenge = base64UrlEncode(new Uint8Array(hash));`,
  env: `DATAGSM_CLIENT_ID=your-client-id
DATAGSM_CLIENT_SECRET=your-client-secret`,
  gitignore: `.env
.env.local`,
};

// 로그인 버튼 디자인 가이드 'CSS 속성'. v1의 배경별 CSS 6개를 버튼 종류마다 하나로 모았다(로고 종류와 상관없이 같은 값이다).
export const OAUTH_DESIGN_CODE = {
  defaultButton: `.datagsm-button {
    display: inline-flex;
    align-items: center;
    height: 40px;
    padding: 0 12px;
    gap: 16px;
    border-radius: 8px;
    font-family: "Pretendard", sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease-in-out;
}

/* 검정 배경에 둘 때 */
.datagsm-button.on-black {
    background-color: #FFFFFF;
    color: #000000;
}

/* 흰 배경에 둘 때 */
.datagsm-button.on-white {
    background-color: #000000;
    color: #FFFFFF;
}

/* 흰 배경에 회색 버튼으로 둘 때 */
.datagsm-button.on-white-gray {
    background-color: #EFEFEF;
    color: #000000;
    border: 1px solid #E5E5E5;
}`,
  iconButton: `.datagsm-button-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    cursor: pointer;
    transition: all 0.2s ease-in-out;
}

/* 검정 배경에 둘 때 */
.datagsm-button-icon.on-black {
    background-color: #FFFFFF;
}

/* 흰 배경에 둘 때 */
.datagsm-button-icon.on-white {
    background-color: #000000;
}

/* 흰 배경에 회색 버튼으로 둘 때 */
.datagsm-button-icon.on-white-gray {
    background-color: #EFEFEF;
    border: 1px solid #E5E5E5;
}`,
};
