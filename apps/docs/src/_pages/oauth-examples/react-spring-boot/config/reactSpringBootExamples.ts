import type { DocsExample } from '@/widgets/docs-page';

// v1 oauth/examples/react-spring-boot의 예제 코드를 파일별 코드 블록으로 옮겼다.
// 파일이 길어 줄 배열 대신 템플릿 문자열로 적는다. 코드 속 `${`와 백틱은 \${, \`로 적는다.
// 요청 필드와 응답 필드는 서버(datagsm-oauth-authorization, datagsm-oauth-userinfo)와 맞췄다.
// v1의 hooks/__tests__/useAuth.test.ts를 지금 useAuth(쿠키, 401 뒤 갱신)에 맞춰 옮겼다.
export const REACT_SPRING_BOOT_EXAMPLES: DocsExample[] = [
  {
    title: 'build.gradle.kts',
    code: `dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-security")
    // DataGSM 호출용 WebClient
    implementation("org.springframework.boot:spring-boot-starter-webflux")
    implementation("com.fasterxml.jackson.module:jackson-module-kotlin")
    implementation("org.jetbrains.kotlin:kotlin-reflect")
    implementation("io.github.microutils:kotlin-logging-jvm:3.0.5")
}`,
  },
  {
    title: 'service/PkceService.kt',
    code: `package com.example.oauth.service

import org.springframework.stereotype.Service
import java.security.MessageDigest
import java.security.SecureRandom
import java.util.Base64

@Service
class PkceService {
    private val random = SecureRandom()

    // 32바이트 난수를 Base64URL로 인코딩한 43자 문자열(RFC 7636의 43~128자)
    fun generateCodeVerifier(): String {
        val bytes = ByteArray(32)
        random.nextBytes(bytes)
        return base64UrlEncode(bytes)
    }

    // code_verifier의 SHA-256 해시를 Base64URL로 인코딩(S256)
    fun generateCodeChallenge(verifier: String): String {
        val hash = MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray(Charsets.US_ASCII))
        return base64UrlEncode(hash)
    }

    private fun base64UrlEncode(bytes: ByteArray): String =
        Base64.getUrlEncoder().withoutPadding().encodeToString(bytes)
}`,
  },
  {
    title: 'service/OAuthService.kt',
    code: `package com.example.oauth.service

import com.example.oauth.dto.TokenResponse
import com.example.oauth.dto.UserInfo
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import org.springframework.web.reactive.function.client.WebClient
import org.springframework.web.reactive.function.client.bodyToMono
import org.springframework.web.util.UriComponentsBuilder
import java.time.Duration

@Service
class OAuthService(
    @Value("\\\${oauth.client-id}") private val clientId: String,
    @Value("\\\${oauth.callback-uri}") private val callbackUri: String,
) {
    private val webClient = WebClient.create()
    private val authorizationBaseUrl = "https://oauth.authorization.datagsm.kr"
    private val userinfoUrl = "https://oauth.resource.datagsm.kr/userinfo"

    // 콘솔에서 클라이언트에 등록한 scope만 요청할 수 있습니다.
    private val scope = "datagsm:account_read datagsm:student_read"

    // GET /v1/oauth/authorize로 보낼 주소
    fun buildAuthorizeUrl(state: String, codeChallenge: String): String =
        UriComponentsBuilder
            .fromUriString(authorizationBaseUrl)
            .path("/v1/oauth/authorize")
            .queryParam("response_type", "code")
            .queryParam("client_id", clientId)
            .queryParam("redirect_uri", callbackUri)
            .queryParam("scope", scope)
            .queryParam("state", state)
            .queryParam("code_challenge", codeChallenge)
            .queryParam("code_challenge_method", "S256")
            .build()
            .encode()
            .toUriString()

    // PKCE로 받은 코드는 client_secret 없이 code_verifier로 교환합니다.
    fun exchangeToken(code: String, codeVerifier: String): TokenResponse =
        requestToken(
            mapOf(
                "grant_type" to "authorization_code",
                "code" to code,
                "client_id" to clientId,
                // 인가 요청에 보낸 값과 같아야 합니다.
                "redirect_uri" to callbackUri,
                "code_verifier" to codeVerifier,
            ),
        )

    // Refresh Token은 회전 방식입니다. 응답의 새 refresh_token으로 바꿔 저장해야 합니다.
    fun refreshToken(refreshToken: String): TokenResponse =
        requestToken(
            mapOf(
                "grant_type" to "refresh_token",
                "client_id" to clientId,
                "refresh_token" to refreshToken,
            ),
        )

    // POST /v1/oauth/revoke: 이 로그인의 Refresh Token을 폐기합니다. 다른 기기의 로그인은 남습니다.
    // 이미 만료됐거나 없는 토큰도 200으로 응답합니다.
    fun revokeToken(refreshToken: String) {
        webClient.post()
            .uri("$authorizationBaseUrl/v1/oauth/revoke")
            .bodyValue(mapOf("token" to refreshToken, "client_id" to clientId))
            .retrieve()
            .toBodilessEntity()
            // 인가 서버가 응답하지 않아도 로그아웃이 멈추지 않게 제한 시간을 둡니다.
            .block(Duration.ofSeconds(5))
    }

    // GET /userinfo (datagsm:account_read가 없으면 403)
    fun getUserInfo(accessToken: String): UserInfo =
        webClient.get()
            .uri(userinfoUrl)
            .header("Authorization", "Bearer $accessToken")
            .retrieve()
            .bodyToMono<UserInfo>()
            .block() ?: throw IllegalStateException("Empty userinfo response")

    // POST /v1/oauth/token (JSON 본문)
    private fun requestToken(body: Map<String, String>): TokenResponse =
        webClient.post()
            .uri("$authorizationBaseUrl/v1/oauth/token")
            .bodyValue(body)
            .retrieve()
            .bodyToMono<TokenResponse>()
            .block() ?: throw IllegalStateException("Empty token response")
}`,
  },
  {
    title: 'dto/TokenResponse.kt',
    code: `package com.example.oauth.dto

import com.fasterxml.jackson.annotation.JsonProperty

// POST /v1/oauth/token 응답 (래퍼 없는 JSON)
data class TokenResponse(
    @JsonProperty("access_token") val accessToken: String,
    @JsonProperty("token_type") val tokenType: String,
    @JsonProperty("expires_in") val expiresIn: Long,
    @JsonProperty("refresh_token") val refreshToken: String?,
    @JsonProperty("scope") val scope: String,
    // scope에 openid를 요청한 코드 교환에서만 값이 있습니다.
    @JsonProperty("id_token") val idToken: String? = null,
)

// GET /userinfo 응답 (래퍼 없는 JSON)
data class UserInfo(
    val sub: String,
    val id: Long,
    val email: String,
    val role: String,
    val status: String,
    val objectType: String?,
    // Deprecated: objectType == "STUDENT"의 파생값입니다. 신규 연동은 objectType을 쓰세요.
    val isStudent: Boolean,
    // datagsm:student_read가 없으면 student와 teacher는 null입니다.
    val student: StudentInfo?,
    val teacher: TeacherInfo?,
    // club_read, project_read를 요청해야 채워지며 그렇지 않으면 빈 배열입니다.
    val clubs: List<ClubSummary> = emptyList(),
    val projects: List<ProjectSummary> = emptyList(),
)

data class StudentInfo(
    val id: Long,
    val name: String,
    val sex: String,
    val email: String,
    val grade: Int?,
    val classNum: Int?,
    val number: Int?,
    val studentNumber: Int?,
    val major: String?,
    val specialty: String?,
    val role: String,
    val dormitoryFloor: Int?,
    val dormitoryRoom: Int?,
    // club_read가 없으면 null입니다.
    val majorClub: ClubSummary?,
    val autonomousClub: ClubSummary?,
    val githubId: String?,
    val githubUrl: String?,
)

data class TeacherInfo(
    val id: Long,
    val name: String,
    val email: String,
    val department: String,
    val description: String?,
)

data class ClubSummary(val id: Long, val name: String, val type: String)

data class ProjectSummary(val id: Long, val name: String, val status: String, val club: ClubSummary?)`,
  },
  {
    title: 'controller/AuthController.kt',
    code: `package com.example.oauth.controller

import com.example.oauth.dto.TokenResponse
import com.example.oauth.service.OAuthService
import com.example.oauth.service.PkceService
import jakarta.servlet.http.Cookie
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import jakarta.servlet.http.HttpSession
import mu.KotlinLogging
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpStatus
import org.springframework.http.HttpStatusCode
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.reactive.function.client.WebClientResponseException
import java.util.UUID

private val logger = KotlinLogging.logger {}

private const val ACCESS_TOKEN = "access_token"
private const val REFRESH_TOKEN = "refresh_token"
// refresh_token 쿠키는 갱신·로그아웃 요청에만 실리도록 경로를 좁힙니다.
private const val REFRESH_TOKEN_PATH = "/api/auth"
// 인가 서버의 Refresh Token 유효 기간(30일)과 같게 둡니다.
private const val REFRESH_TOKEN_MAX_AGE = 30 * 24 * 3600

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val oauthService: OAuthService,
    private val pkceService: PkceService,
    @Value("\\\${oauth.frontend-url}") private val frontendUrl: String,
    @Value("\\\${oauth.cookie-secure}") private val cookieSecure: Boolean,
) {
    // GET /api/auth/initiate: code_verifier와 state를 서버 세션에 두고 인가 서버로 보냅니다.
    @GetMapping("/initiate")
    fun initiate(session: HttpSession, response: HttpServletResponse) {
        val codeVerifier = pkceService.generateCodeVerifier()
        val state = UUID.randomUUID().toString()
        session.setAttribute("code_verifier", codeVerifier)
        session.setAttribute("oauth_state", state)

        response.sendRedirect(
            oauthService.buildAuthorizeUrl(state, pkceService.generateCodeChallenge(codeVerifier)),
        )
    }

    // GET /api/auth/callback: 콘솔에 등록한 redirect_uri입니다.
    // 성공하면 code, 실패하면 error가 state와 함께 옵니다.
    @GetMapping("/callback")
    fun callback(
        @RequestParam(required = false) code: String?,
        @RequestParam(required = false) state: String?,
        @RequestParam(required = false) error: String?,
        session: HttpSession,
        response: HttpServletResponse,
    ) {
        val savedState = session.getAttribute("oauth_state") as? String
        val codeVerifier = session.getAttribute("code_verifier") as? String
        // 한 번만 쓰도록 바로 지웁니다.
        session.removeAttribute("oauth_state")
        session.removeAttribute("code_verifier")

        // 오류 응답에도 state가 붙으므로 error보다 먼저 확인합니다(CSRF 방지).
        if (savedState == null || state != savedState) {
            return redirectToLogin(response, "invalid_state")
        }
        if (error != null) {
            val reason = when (error) {
                "access_denied" -> "access_denied" // 사용자가 동의를 거부함
                "temporarily_unavailable" -> "rate_limited" // 요청 한도 초과
                else -> "auth_failed"
            }
            logger.warn { "OAuth authorization failed: $error" }
            return redirectToLogin(response, reason)
        }
        if (code == null || codeVerifier == null) {
            return redirectToLogin(response, "auth_failed")
        }

        try {
            setTokenCookies(response, oauthService.exchangeToken(code, codeVerifier))
            response.sendRedirect(frontendUrl)
        } catch (e: WebClientResponseException.TooManyRequests) {
            redirectToLogin(response, "rate_limited")
        } catch (e: Exception) {
            // 원인은 서버 로그에만 남기고 브라우저에는 정해진 오류 코드만 넘깁니다.
            logger.error(e) { "Token exchange failed" }
            redirectToLogin(response, "auth_failed")
        }
    }

    // POST /api/auth/refresh: 회전된 새 토큰으로 쿠키를 바꿉니다.
    @PostMapping("/refresh")
    fun refresh(request: HttpServletRequest, response: HttpServletResponse): ResponseEntity<*> {
        val refreshToken = request.cookieValue(REFRESH_TOKEN)
            ?: return errorResponse(HttpStatus.UNAUTHORIZED, "login_required")

        return try {
            setTokenCookies(response, oauthService.refreshToken(refreshToken))
            ResponseEntity.ok(mapOf("result" to "refreshed"))
        } catch (e: WebClientResponseException.TooManyRequests) {
            // 요청 한도 초과는 로그인 만료가 아니므로 쿠키를 남깁니다.
            errorResponse(HttpStatus.TOO_MANY_REQUESTS, "rate_limited")
        } catch (e: WebClientResponseException) {
            if (e.statusCode.is5xxServerError()) {
                logger.error(e) { "Token refresh failed" }
                errorResponse(HttpStatus.BAD_GATEWAY, "server_error")
            } else {
                // invalid_grant(만료, 이미 쓴 토큰, 로그인 수 초과로 폐기됨)는 다시 로그인해야 합니다.
                clearTokenCookies(response)
                errorResponse(HttpStatus.UNAUTHORIZED, "login_required")
            }
        } catch (e: Exception) {
            // 네트워크 오류도 쿠키를 남기고 다음에 다시 시도합니다.
            logger.error(e) { "Token refresh failed" }
            errorResponse(HttpStatus.BAD_GATEWAY, "server_error")
        }
    }

    // POST /api/auth/logout: 인가 서버에서 이 로그인의 Refresh Token을 폐기하고 토큰 쿠키를 지웁니다.
    // DataGSM SSO 세션은 남습니다.
    @PostMapping("/logout")
    fun logout(request: HttpServletRequest, response: HttpServletResponse): ResponseEntity<*> {
        request.cookieValue(REFRESH_TOKEN)?.let { refreshToken ->
            try {
                oauthService.revokeToken(refreshToken)
            } catch (e: Exception) {
                // 폐기에 실패해도 로그아웃은 계속합니다. 토큰은 만료(30일)까지 인가 서버에 남습니다.
                logger.warn(e) { "Token revoke failed" }
            }
        }
        clearTokenCookies(response)
        return ResponseEntity.ok(mapOf("result" to "logged_out"))
    }

    // GET /api/auth/me: 쿠키의 Access Token으로 /userinfo를 대신 부릅니다.
    @GetMapping("/me")
    fun me(request: HttpServletRequest): ResponseEntity<*> {
        val accessToken = request.cookieValue(ACCESS_TOKEN)
            ?: return errorResponse(HttpStatus.UNAUTHORIZED, "login_required")

        return try {
            ResponseEntity.ok(oauthService.getUserInfo(accessToken))
        } catch (e: WebClientResponseException) {
            if (e.statusCode.is5xxServerError()) {
                logger.error(e) { "userinfo failed" }
                errorResponse(HttpStatus.BAD_GATEWAY, "server_error")
            } else {
                // 401(토큰 만료)·403(scope 부족)·429(요청 한도)는 상태 코드만 넘기고 본문은 넘기지 않습니다.
                errorResponse(e.statusCode, "userinfo_failed")
            }
        }
    }

    private fun setTokenCookies(response: HttpServletResponse, tokens: TokenResponse) {
        response.addCookie(tokenCookie(ACCESS_TOKEN, tokens.accessToken, "/", tokens.expiresIn.toInt()))
        tokens.refreshToken?.let {
            response.addCookie(tokenCookie(REFRESH_TOKEN, it, REFRESH_TOKEN_PATH, REFRESH_TOKEN_MAX_AGE))
        }
    }

    private fun clearTokenCookies(response: HttpServletResponse) {
        response.addCookie(tokenCookie(ACCESS_TOKEN, "", "/", 0))
        response.addCookie(tokenCookie(REFRESH_TOKEN, "", REFRESH_TOKEN_PATH, 0))
    }

    private fun tokenCookie(name: String, value: String, cookiePath: String, maxAgeSeconds: Int) =
        Cookie(name, value).apply {
            isHttpOnly = true
            secure = cookieSecure
            path = cookiePath
            maxAge = maxAgeSeconds
            setAttribute("SameSite", "Lax")
        }

    private fun redirectToLogin(response: HttpServletResponse, reason: String) =
        response.sendRedirect("$frontendUrl/login?error=$reason")

    private fun errorResponse(status: HttpStatusCode, code: String): ResponseEntity<Map<String, String>> =
        ResponseEntity.status(status).body(mapOf("error" to code))

    private fun HttpServletRequest.cookieValue(name: String): String? =
        cookies?.firstOrNull { it.name == name }?.value
}`,
  },
  {
    title: 'config/SecurityConfig.kt',
    code: `package com.example.oauth.config

import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.Customizer
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.web.SecurityFilterChain
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.CorsConfigurationSource
import org.springframework.web.cors.UrlBasedCorsConfigurationSource

@Configuration
@EnableWebSecurity
class SecurityConfig(
    @Value("\\\${oauth.frontend-url}") private val frontendUrl: String,
) {
    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
        http
            // 토큰 쿠키는 SameSite=Lax라 다른 사이트에서 보낸 POST에는 실리지 않습니다.
            // 같은 사이트의 다른 서브도메인을 믿을 수 없다면 Origin 검사나 CSRF 토큰을 더하세요.
            .csrf { it.disable() }
            .cors(Customizer.withDefaults())
            .authorizeHttpRequests { auth ->
                auth
                    .requestMatchers("/api/auth/**").permitAll()
                    .anyRequest().authenticated()
            }
        return http.build()
    }

    // 프론트엔드가 쿠키를 실어 호출할 수 있도록 출처 하나만 허용합니다. *는 쓰지 않습니다.
    @Bean
    fun corsConfigurationSource(): CorsConfigurationSource {
        val config = CorsConfiguration().apply {
            allowedOrigins = listOf(frontendUrl)
            allowedMethods = listOf("GET", "POST", "OPTIONS")
            allowedHeaders = listOf("Content-Type")
            allowCredentials = true
        }
        return UrlBasedCorsConfigurationSource().apply {
            registerCorsConfiguration("/api/**", config)
        }
    }
}`,
  },
  {
    title: 'application.properties',
    code: `# backend/의 상위 폴더(프로젝트 루트)에 있는 .env를 읽습니다.
spring.config.import=optional:file:../.env[.properties]

oauth.client-id=\${OAUTH_CLIENT_ID}
oauth.callback-uri=\${OAUTH_CALLBACK_URI:http://localhost:8080/api/auth/callback}
oauth.frontend-url=\${OAUTH_FRONTEND_URL:http://localhost:3000}
oauth.cookie-secure=\${OAUTH_COOKIE_SECURE:true}

server.port=8080`,
  },
  {
    title: '.env',
    code: `OAUTH_CLIENT_ID=your-client-id
# 콘솔에 등록한 리다이렉트 URI와 정확히 같아야 합니다.
OAUTH_CALLBACK_URI=http://localhost:8080/api/auth/callback
OAUTH_FRONTEND_URL=http://localhost:3000
# 로컬 HTTP 개발에서만 false로 둡니다.
OAUTH_COOKIE_SECURE=false`,
  },
  {
    title: 'hooks/useAuth.ts',
    code: `import { useCallback, useEffect, useState } from 'react';

const API_BASE_URL = 'http://localhost:8080/api/auth';
const RATE_LIMIT_RETRY_MS = 60 * 1000;

interface ClubSummary {
  id: number;
  name: string;
  type: 'MAJOR_CLUB' | 'AUTONOMOUS_CLUB';
}

interface ProjectSummary {
  id: number;
  name: string;
  status: 'ACTIVE' | 'ENDED';
  club: ClubSummary | null;
}

interface StudentInfo {
  id: number;
  name: string;
  sex: 'MAN' | 'WOMAN';
  email: string;
  grade: number | null;
  classNum: number | null;
  number: number | null;
  studentNumber: number | null;
  major: 'SW_DEVELOPMENT' | 'SMART_IOT' | 'AI' | null;
  specialty: string | null;
  role: 'STUDENT_COUNCIL' | 'DORMITORY_MANAGER' | 'GENERAL_STUDENT' | 'GRADUATE' | 'WITHDRAWN';
  dormitoryFloor: number | null;
  dormitoryRoom: number | null;
  majorClub: ClubSummary | null;
  autonomousClub: ClubSummary | null;
  githubId: string | null;
  githubUrl: string | null;
}

interface TeacherInfo {
  id: number;
  name: string;
  email: string;
  department: string;
  description: string | null;
}

export interface UserInfo {
  sub: string;
  id: number;
  email: string;
  role: 'ROOT' | 'ADMIN' | 'USER';
  status: 'PENDING' | 'ACTIVE';
  objectType: 'STUDENT' | 'TEACHER' | null;
  /** @deprecated objectType === 'STUDENT'의 파생값입니다. */
  isStudent: boolean;
  student: StudentInfo | null;
  teacher: TeacherInfo | null;
  clubs: ClubSummary[];
  projects: ProjectSummary[];
}

// 토큰은 BFF가 HttpOnly 쿠키로 관리합니다. 브라우저 코드는 토큰을 읽지 않고 쿠키만 실어 보냅니다.
const requestCurrentUser = () => fetch(API_BASE_URL + '/me', { credentials: 'include' });

export function useAuth() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  // Refresh Token은 회전 방식이라 여러 탭이 같은 토큰으로 동시에 갱신하면
  // 재사용으로 판단되어 로그인이 끊깁니다. Web Locks로 한 번에 하나만 갱신합니다.
  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      return await navigator.locks.request('datagsm-token-refresh', async () => {
        const response = await fetch(API_BASE_URL + '/refresh', {
          method: 'POST',
          credentials: 'include',
        });

        if (response.status === 401) {
          setUser(null);
        }
        // 429는 로그인 만료가 아니므로 사용자 상태를 두고 잠시 뒤 다시 시도합니다.
        if (response.status === 429) {
          setTimeout(refreshToken, RATE_LIMIT_RETRY_MS);
        }
        return response.ok;
      });
    } catch {
      return false;
    }
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      let response = await requestCurrentUser();

      // access_token 쿠키가 만료됐으면 갱신한 뒤 한 번 더 시도합니다.
      if (response.status === 401 && (await refreshToken())) {
        response = await requestCurrentUser();
      }

      if (response.ok) {
        setUser(await response.json());
      } else if (response.status === 401) {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [refreshToken]);

  // 로그인은 BFF의 /initiate로 이동하기만 합니다. PKCE와 state는 BFF가 만듭니다.
  const login = () => {
    window.location.href = API_BASE_URL + '/initiate';
  };

  const logout = async () => {
    await fetch(API_BASE_URL + '/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
  };

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Access Token(1시간)이 만료되기 10분 전마다 갱신합니다.
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(refreshToken, 50 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user, refreshToken]);

  return { user, loading, login, logout, isAuthenticated: !!user };
}`,
  },
  {
    title: 'components/LoginButton.tsx',
    code: `// BFF가 /login?error=로 넘긴 정해진 오류 코드만 문구로 바꿉니다.
const ERROR_MESSAGES: Record<string, string> = {
  access_denied: '권한 요청을 거부했습니다. 로그인하려면 권한을 허용해 주세요.',
  invalid_state: '로그인 요청을 확인할 수 없습니다. 다시 시도해 주세요.',
  rate_limited: '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
  auth_failed: '로그인에 실패했습니다. 다시 시도해 주세요.',
};

interface LoginButtonProps {
  onLogin: () => void;
}

export function LoginButton({ onLogin }: LoginButtonProps) {
  const errorCode = new URLSearchParams(window.location.search).get('error');
  const errorMessage = errorCode ? (ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.auth_failed) : null;

  return (
    <div>
      <h2>DataGSM 로그인</h2>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      <button type="button" onClick={onLogin}>
        DataGSM으로 로그인
      </button>
    </div>
  );
}`,
  },
  {
    title: 'components/UserProfile.tsx',
    code: `import type { UserInfo } from '../hooks/useAuth';

interface UserProfileProps {
  user: UserInfo;
  onLogout: () => void;
}

export function UserProfile({ user, onLogout }: UserProfileProps) {
  const student = user.objectType === 'STUDENT' ? user.student : null;
  const teacher = user.objectType === 'TEACHER' ? user.teacher : null;
  const name = student?.name ?? teacher?.name ?? '사용자';

  return (
    <div>
      <h2>{name}</h2>
      <p>{user.email}</p>
      {student && (
        <p>
          {student.grade ?? '-'}학년 {student.classNum ?? '-'}반 {student.number ?? '-'}번
        </p>
      )}
      {teacher && <p>{teacher.department}</p>}
      <button type="button" onClick={onLogout}>
        로그아웃
      </button>
    </div>
  );
}`,
  },
  {
    title: 'App.tsx',
    code: `import { LoginButton } from './components/LoginButton';
import { UserProfile } from './components/UserProfile';
import { useAuth } from './hooks/useAuth';

// 인증 상태와 갱신 타이머가 하나만 있도록 useAuth는 여기서 한 번만 부르고 props로 넘깁니다.
export default function App() {
  const { user, loading, login, logout } = useAuth();

  if (loading) {
    return <p>로딩 중...</p>;
  }

  return user ? <UserProfile user={user} onLogout={logout} /> : <LoginButton onLogin={login} />;
}`,
  },
  {
    title: 'test/service/PkceServiceTest.kt',
    code: `package com.example.oauth.service

import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test

class PkceServiceTest {
    private val pkceService = PkceService()

    @Test
    fun generatesVerifierOfValidLength() {
        val verifier = pkceService.generateCodeVerifier()

        assertTrue(verifier.length in 43..128)
        assertTrue(verifier.matches(Regex("^[A-Za-z0-9_-]+$")))
    }

    @Test
    fun matchesRfc7636Example() {
        // RFC 7636 부록 B의 예시 값
        val challenge = pkceService.generateCodeChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")

        assertEquals("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM", challenge)
    }
}`,
  },
  {
    title: 'hooks/__tests__/useAuth.test.ts',
    code: `import { act, renderHook, waitFor } from '@testing-library/react';

import { useAuth } from '../useAuth';

const API_BASE_URL = 'http://localhost:8080/api/auth';

const USER = {
  sub: 'test@gsm.hs.kr',
  id: 1,
  email: 'test@gsm.hs.kr',
  role: 'USER',
  status: 'ACTIVE',
  objectType: 'STUDENT',
  isStudent: true,
  student: { id: 1, name: '홍길동', grade: 1, classNum: 1, number: 1 },
  teacher: null,
  clubs: [],
  projects: [],
};

// fetch 응답에서 useAuth가 읽는 값(ok, status, json)만 흉내 냅니다.
const response = (status: number, body: unknown = {}) =>
  Promise.resolve({ ok: status >= 200 && status < 300, status, json: async () => body });

const fetchMock = jest.fn();

beforeAll(() => {
  global.fetch = fetchMock;
  // jsdom에는 Web Locks가 없으므로 콜백을 바로 실행하게 바꿉니다.
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: { request: (_name: string, callback: () => unknown) => callback() },
  });
});

beforeEach(() => {
  fetchMock.mockReset();
});

it('쿠키를 실어 현재 사용자를 불러온다', async () => {
  fetchMock.mockReturnValueOnce(response(200, USER));

  const { result } = renderHook(() => useAuth());

  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  expect(result.current.user?.student?.name).toBe('홍길동');
  expect(fetchMock).toHaveBeenCalledWith(API_BASE_URL + '/me', { credentials: 'include' });
});

it('access_token이 만료되면 갱신한 뒤 한 번 더 부른다', async () => {
  fetchMock
    .mockReturnValueOnce(response(401))
    .mockReturnValueOnce(response(200))
    .mockReturnValueOnce(response(200, USER));

  const { result } = renderHook(() => useAuth());

  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
  expect(fetchMock).toHaveBeenNthCalledWith(2, API_BASE_URL + '/refresh', {
    method: 'POST',
    credentials: 'include',
  });
});

it('갱신도 401이면 로그인하지 않은 상태로 둔다', async () => {
  fetchMock.mockReturnValueOnce(response(401)).mockReturnValueOnce(response(401));

  const { result } = renderHook(() => useAuth());

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.isAuthenticated).toBe(false);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('로그아웃하면 BFF에 알리고 사용자를 지운다', async () => {
  fetchMock.mockReturnValueOnce(response(200, USER)).mockReturnValueOnce(response(204));

  const { result } = renderHook(() => useAuth());
  await waitFor(() => expect(result.current.isAuthenticated).toBe(true));

  await act(() => result.current.logout());

  expect(result.current.user).toBeNull();
  expect(fetchMock).toHaveBeenLastCalledWith(API_BASE_URL + '/logout', {
    method: 'POST',
    credentials: 'include',
  });
});`,
  },
  {
    title: '실행',
    code: `# 백엔드 (http://localhost:8080)
cd backend
./gradlew bootRun

# 프론트엔드 (http://localhost:3000)
cd frontend
npm install
npm start`,
  },
];
