import type { DocsExample } from '@/widgets/docs-page';

// v1 oauth/examples/react-spring-boot-kotlin의 예제 코드를 파일별 코드 블록으로 옮겼다.
// 파일이 길어 줄 배열 대신 템플릿 문자열로 적는다. 코드 속 `${`와 백슬래시는 \${, \\로 적는다.
// v1은 자체 JWT를 sessionStorage에 두었는데, Spring Boot가 HttpOnly 쿠키로 심도록 바꿨다.
// v1의 services/authFlow.ts, services/apiClient.ts, package.json을 쿠키 방식에 맞춰 옮겼다(콜백 처리는 authFlow로 모았다).
export const REACT_SPRING_BOOT_KOTLIN_EXAMPLES: DocsExample[] = [
  {
    title: 'hooks/useOAuthLogin.ts',
    code: `import { useCallback } from 'react';

const AUTHORIZE_URL = 'https://oauth.authorization.datagsm.kr/v1/oauth/authorize';
// 콘솔에서 클라이언트에 등록한 scope만 요청할 수 있습니다.
const SCOPE = 'datagsm:account_read datagsm:student_read';

// 인가 요청만 시작합니다. client_secret은 프론트엔드에 두지 않습니다.
export const useOAuthLogin = () =>
  useCallback(() => {
    // state는 CSRF 방지용입니다. 콜백에서 한 번 확인하고 지웁니다.
    const state = crypto.randomUUID();
    sessionStorage.setItem('oauth_state', state);

    const url = new URL(AUTHORIZE_URL);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('client_id', process.env.REACT_APP_DATAGSM_CLIENT_ID!);
    url.searchParams.set('redirect_uri', process.env.REACT_APP_REDIRECT_URI!);
    url.searchParams.set('scope', SCOPE);
    url.searchParams.set('state', state);

    window.location.href = url.toString();
  }, []);`,
  },
  {
    title: 'services/authApi.ts',
    code: `const BACKEND_URL = process.env.REACT_APP_BACKEND_URL ?? 'http://localhost:8080';

export interface AppUser {
  id: number;
  email: string;
  name: string;
  objectType: 'STUDENT' | 'TEACHER' | null;
  grade: number | null;
  classNum: number | null;
  number: number | null;
}

// 서버가 정한 오류 코드(rate_limited, auth_failed)만 담습니다.
export class AuthError extends Error {}

// 자체 JWT는 서버가 HttpOnly 쿠키로 심습니다. 브라우저 코드는 토큰을 읽지 않고 쿠키만 실어 보냅니다.
const request = (path: string, init?: RequestInit) =>
  fetch(BACKEND_URL + path, { ...init, credentials: 'include' });

// code를 서버에 넘기면 서버가 client_secret으로 토큰을 교환합니다.
export async function loginWithCode(code: string): Promise<AppUser> {
  const response = await request('/api/auth/callback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  });
  if (!response.ok) {
    throw new AuthError(response.status === 429 ? 'rate_limited' : 'auth_failed');
  }
  return response.json();
}

// 로그인하지 않았거나 JWT가 만료됐으면 null입니다.
export async function getMe(): Promise<AppUser | null> {
  const response = await request('/api/auth/me');
  return response.ok ? response.json() : null;
}

export async function logout(): Promise<void> {
  await request('/api/auth/logout', { method: 'POST' });
}`,
  },
  {
    title: 'services/authFlow.ts',
    code: `import { type AppUser, AuthError, loginWithCode } from './authApi';

export type AuthFlowResult =
  | { success: true; user: AppUser }
  | { success: false; errorCode: string };

const fail = (errorCode: string): AuthFlowResult => ({ success: false, errorCode });

// 콜백 주소의 값으로 로그인을 끝냅니다. 실패하면 화면이 문구로 바꿀 정해진 오류 코드만 돌려줍니다.
export async function completeOAuthFlow(params: URLSearchParams): Promise<AuthFlowResult> {
  const savedState = sessionStorage.getItem('oauth_state');
  sessionStorage.removeItem('oauth_state');
  const code = params.get('code');
  const error = params.get('error');

  // 오류 응답에도 state가 붙으므로 error보다 먼저 확인합니다.
  if (!savedState || params.get('state') !== savedState) return fail('invalid_state');
  // 동의 거부는 access_denied, 요청 한도 초과는 temporarily_unavailable로 옵니다.
  if (error === 'access_denied') return fail('access_denied');
  if (error === 'temporarily_unavailable') return fail('rate_limited');
  if (error || !code) return fail('auth_failed');

  try {
    // 자체 JWT는 서버가 HttpOnly 쿠키로 심으므로 여기서 따로 저장하지 않습니다.
    return { success: true, user: await loginWithCode(code) };
  } catch (err) {
    return fail(err instanceof AuthError ? err.message : 'auth_failed');
  }
}`,
  },
  {
    title: 'services/apiClient.ts',
    code: `const BACKEND_URL = process.env.REACT_APP_BACKEND_URL ?? 'http://localhost:8080';

// 로그인이 필요한 API를 부릅니다. 자체 JWT는 HttpOnly 쿠키에 있으므로
// Authorization 헤더를 붙이지 않고 쿠키만 실어 보냅니다.
export async function authenticatedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(BACKEND_URL + path, { ...init, credentials: 'include' });

  // JWT가 없거나 만료됐으면 다시 로그인하게 합니다.
  if (response.status === 401) {
    window.location.href = '/login';
    throw new Error('login_required');
  }
  return response;
}

// 사용 예: 백엔드에 더한 보호 API의 JSON 응답을 받습니다.
export async function getJson<T>(path: string): Promise<T> {
  const response = await authenticatedFetch(path);
  if (!response.ok) {
    throw new Error('request_failed');
  }
  return response.json();
}`,
  },
  {
    title: 'pages/LoginPage.tsx',
    code: `import { useOAuthLogin } from '../hooks/useOAuthLogin';

export default function LoginPage() {
  const login = useOAuthLogin();

  return (
    <main>
      <h1>로그인</h1>
      <button type="button" onClick={login}>
        DataGSM으로 로그인
      </button>
    </main>
  );
}`,
  },
  {
    title: 'pages/CallbackPage.tsx',
    code: `import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { completeOAuthFlow } from '../services/authFlow';

// 정해진 오류 코드만 문구로 바꿉니다. 서버의 원래 문구는 보여 주지 않습니다.
const ERROR_MESSAGES: Record<string, string> = {
  invalid_state: '로그인 요청을 확인할 수 없습니다. 다시 시도해 주세요.',
  access_denied: '권한 요청을 거부했습니다. 로그인하려면 권한을 허용해 주세요.',
  rate_limited: '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
  auth_failed: '로그인에 실패했습니다. 다시 시도해 주세요.',
};

export default function CallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    // Strict Mode에서 effect가 두 번 실행되어도 한 번만 처리합니다.
    if (handledRef.current) return;
    handledRef.current = true;

    completeOAuthFlow(searchParams).then((result) => {
      if (result.success) {
        navigate('/', { replace: true });
        return;
      }
      setErrorCode(result.errorCode);
      setTimeout(() => navigate('/login'), 3000);
    });
  }, [searchParams, navigate]);

  if (errorCode) {
    return (
      <main>
        <h1>로그인 실패</h1>
        <p role="alert">{ERROR_MESSAGES[errorCode] ?? ERROR_MESSAGES.auth_failed}</p>
        <p>잠시 후 로그인 페이지로 이동합니다.</p>
      </main>
    );
  }

  return <p>로그인 처리 중...</p>;
}`,
  },
  {
    title: 'controller/AuthController.kt',
    code: `package com.example.app.controller

import com.example.app.dto.OAuthCallbackRequest
import com.example.app.service.OAuthService
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpHeaders
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseCookie
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.time.Duration

private const val APP_TOKEN = "app_token"

@RestController
@RequestMapping("/api/auth")
class AuthController(
    private val oAuthService: OAuthService,
    @Value("\\\${jwt.expiration}") private val jwtExpirationMs: Long,
    @Value("\\\${app.cookie-secure}") private val cookieSecure: Boolean,
) {
    private val logger = LoggerFactory.getLogger(AuthController::class.java)

    // POST /api/auth/callback: code로 로그인하고 자체 JWT를 HttpOnly 쿠키로 심습니다.
    @PostMapping("/callback")
    fun callback(@RequestBody request: OAuthCallbackRequest): ResponseEntity<*> =
        try {
            val result = oAuthService.processOAuthCallback(request.code)
            ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, appTokenCookie(result.token, Duration.ofMillis(jwtExpirationMs)))
                .body(result.user)
        } catch (e: ResponseStatusException) {
            // 상태 코드와 정해진 오류 코드(rate_limited, auth_failed)만 넘깁니다.
            ResponseEntity.status(e.statusCode).body(mapOf("error" to e.reason))
        } catch (e: Exception) {
            // 원인은 서버 로그에만 남깁니다.
            logger.error("OAuth callback failed", e)
            ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(mapOf("error" to "auth_failed"))
        }

    // GET /api/auth/me: 쿠키의 JWT로 현재 사용자를 조회합니다.
    @GetMapping("/me")
    fun me(@CookieValue(APP_TOKEN, required = false) token: String?): ResponseEntity<*> {
        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build<Any>()
        }
        return try {
            ResponseEntity.ok(oAuthService.getUserFromToken(token))
        } catch (e: Exception) {
            ResponseEntity.status(HttpStatus.UNAUTHORIZED).build<Any>()
        }
    }

    // POST /api/auth/logout: 이 앱의 JWT 쿠키만 지웁니다. DataGSM SSO 세션은 남습니다.
    @PostMapping("/logout")
    fun logout(): ResponseEntity<Void> =
        ResponseEntity.noContent()
            .header(HttpHeaders.SET_COOKIE, appTokenCookie("", Duration.ZERO))
            .build()

    private fun appTokenCookie(value: String, maxAge: Duration): String =
        ResponseCookie.from(APP_TOKEN, value)
            .httpOnly(true)
            .secure(cookieSecure)
            .sameSite("Lax")
            .path("/")
            .maxAge(maxAge)
            .build()
            .toString()
}`,
  },
  {
    title: 'service/OAuthService.kt',
    code: `package com.example.app.service

import com.example.app.dto.AuthResult
import com.example.app.dto.DataGsmUserInfo
import com.example.app.dto.TokenResponse
import com.example.app.dto.UserInfoResponse
import com.fasterxml.jackson.databind.ObjectMapper
import org.slf4j.LoggerFactory
import org.springframework.beans.factory.annotation.Value
import org.springframework.http.HttpStatus
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.server.ResponseStatusException
import java.net.URI
import java.net.http.HttpClient
import java.net.http.HttpRequest
import java.net.http.HttpResponse

@Service
class OAuthService(
    private val userService: UserService,
    private val jwtService: JwtService,
    private val objectMapper: ObjectMapper,
    @Value("\\\${datagsm.oauth.token-url}") private val tokenUrl: String,
    @Value("\\\${datagsm.oauth.userinfo-url}") private val userInfoUrl: String,
    @Value("\\\${datagsm.oauth.client-id}") private val clientId: String,
    @Value("\\\${datagsm.oauth.client-secret}") private val clientSecret: String,
    @Value("\\\${datagsm.oauth.redirect-uri}") private val redirectUri: String,
) {
    private val logger = LoggerFactory.getLogger(OAuthService::class.java)
    private val httpClient: HttpClient = HttpClient.newHttpClient()

    // Code -> Token -> UserInfo -> DB 동기화 -> 자체 JWT. DataGSM 토큰은 프론트엔드로 보내지 않습니다.
    @Transactional
    fun processOAuthCallback(code: String): AuthResult {
        val token = exchangeCodeForToken(code)
        val userInfo = fetchUserInfo(token.accessToken)
        val user = userService.syncUser(userInfo)
        return AuthResult(token = jwtService.generateToken(user), user = UserInfoResponse.from(user))
    }

    fun getUserFromToken(token: String): UserInfoResponse =
        UserInfoResponse.from(userService.findById(jwtService.extractUserId(token)))

    // POST /v1/oauth/token. 백엔드가 있는 기밀 클라이언트라 client_secret으로 인증합니다.
    private fun exchangeCodeForToken(code: String): TokenResponse {
        val body = objectMapper.writeValueAsString(
            mapOf(
                "grant_type" to "authorization_code",
                "code" to code,
                "client_id" to clientId,
                "client_secret" to clientSecret,
                // 인가 요청에 보낸 redirect_uri와 같아야 합니다.
                "redirect_uri" to redirectUri,
            ),
        )
        val request = HttpRequest.newBuilder()
            .uri(URI.create(tokenUrl))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(body))
            .build()
        val response = httpClient.send(request, HttpResponse.BodyHandlers.ofString())
        assertSuccess(response, "exchange token")

        return objectMapper.readValue(response.body(), TokenResponse::class.java)
    }

    // GET /userinfo (datagsm:account_read가 없으면 403)
    private fun fetchUserInfo(accessToken: String): DataGsmUserInfo {
        val request = HttpRequest.newBuilder()
            .uri(URI.create(userInfoUrl))
            .header("Authorization", "Bearer $accessToken")
            .GET()
            .build()
        val response = httpClient.send(request, HttpResponse.BodyHandlers.ofString())
        assertSuccess(response, "fetch user info")

        return objectMapper.readValue(response.body(), DataGsmUserInfo::class.java)
    }

    // DataGSM의 오류 본문은 서버 로그에만 남기고, 프론트엔드에는 정해진 오류 코드만 보냅니다.
    private fun assertSuccess(response: HttpResponse<String>, action: String) {
        if (response.statusCode() == 200) return

        logger.error("Failed to {}: status={}, body={}", action, response.statusCode(), response.body())
        // 429는 로그인 실패가 아니므로 따로 구분해 잠시 뒤 다시 시도하게 합니다.
        if (response.statusCode() == 429) {
            throw ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "rate_limited")
        }
        throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "auth_failed")
    }
}`,
  },
  {
    title: 'service/UserService.kt',
    code: `package com.example.app.service

import com.example.app.dto.DataGsmUserInfo
import com.example.app.entity.User
import com.example.app.repository.UserRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class UserService(
    private val userRepository: UserRepository,
) {
    // DataGSM 사용자 데이터를 자체 DB에 맞춥니다. 처음이면 만들고, 있으면 고칩니다.
    @Transactional
    fun syncUser(info: DataGsmUserInfo): User {
        val user = userRepository.findByEmail(info.email) ?: User(email = info.email, name = info.email)
        user.apply {
            name = resolveName(info)
            objectType = info.objectType
            grade = info.student?.grade
            classNum = info.student?.classNum
            number = info.student?.number
        }
        return userRepository.save(user)
    }

    fun findById(id: Long): User = userRepository.findById(id).orElseThrow()

    // objectType에 따라 표시 이름을 정합니다. student_read가 없으면 student·teacher가 null입니다.
    private fun resolveName(info: DataGsmUserInfo): String =
        when (info.objectType) {
            "STUDENT" -> info.student?.name
            "TEACHER" -> info.teacher?.name
            else -> null
        } ?: info.email
}`,
  },
  {
    title: 'service/JwtService.kt',
    code: `package com.example.app.service

import com.example.app.entity.User
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.util.Date

@Service
class JwtService(
    // 서명 키는 환경 변수로만 받습니다. HS256은 32바이트 이상이어야 합니다.
    @Value("\\\${jwt.secret}") secret: String,
    @Value("\\\${jwt.expiration}") private val expirationMs: Long,
) {
    private val signingKey = Keys.hmacShaKeyFor(secret.toByteArray())

    fun generateToken(user: User): String {
        val now = Date()
        return Jwts.builder()
            .subject(user.id.toString())
            .issuedAt(now)
            .expiration(Date(now.time + expirationMs))
            .signWith(signingKey, Jwts.SIG.HS256)
            .compact()
    }

    // 서명과 만료를 검증하고 사용자 ID를 꺼냅니다. 실패하면 예외가 납니다.
    fun extractUserId(token: String): Long =
        Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .payload
            .subject
            .toLong()
}`,
  },
  {
    title: 'dto/DTOs.kt',
    code: `package com.example.app.dto

import com.example.app.entity.User
import com.fasterxml.jackson.annotation.JsonProperty

data class OAuthCallbackRequest(val code: String)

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

// GET /userinfo 응답 중 이 예제가 쓰는 필드만 받습니다(나머지는 무시).
// 전체 필드는 '사용자 데이터 조회' 문서를 참고하세요.
data class DataGsmUserInfo(
    val sub: String,
    val id: Long,
    val email: String,
    val objectType: String?,
    // datagsm:student_read가 없으면 null입니다.
    val student: Student?,
    val teacher: Teacher?,
) {
    data class Student(val id: Long, val name: String, val grade: Int?, val classNum: Int?, val number: Int?)

    data class Teacher(val id: Long, val name: String, val department: String)
}

// 서비스 안에서만 쓰는 결과입니다. token은 쿠키로, user만 응답 본문으로 나갑니다.
data class AuthResult(val token: String, val user: UserInfoResponse)

data class UserInfoResponse(
    val id: Long,
    val email: String,
    val name: String,
    val objectType: String?,
    val grade: Int?,
    val classNum: Int?,
    val number: Int?,
) {
    companion object {
        fun from(user: User) = UserInfoResponse(
            id = user.id!!,
            email = user.email,
            name = user.name,
            objectType = user.objectType,
            grade = user.grade,
            classNum = user.classNum,
            number = user.number,
        )
    }
}`,
  },
  {
    title: 'entity/User.kt',
    code: `package com.example.app.entity

import jakarta.persistence.*

@Entity
@Table(name = "users")
class User(
    @Column(nullable = false, unique = true)
    var email: String,

    @Column(nullable = false)
    var name: String,

    var objectType: String? = null,

    // 학생이 아니면 null입니다.
    var grade: Int? = null,
    var classNum: Int? = null,
    var number: Int? = null,

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,
)`,
  },
  {
    title: 'repository/UserRepository.kt',
    code: `package com.example.app.repository

import com.example.app.entity.User
import org.springframework.data.jpa.repository.JpaRepository

interface UserRepository : JpaRepository<User, Long> {
    fun findByEmail(email: String): User?
}`,
  },
  {
    title: 'config/CorsConfig.kt',
    code: `package com.example.app.config

import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.UrlBasedCorsConfigurationSource
import org.springframework.web.filter.CorsFilter

@Configuration
class CorsConfig(
    @Value("\\\${cors.allowed-origin}") private val allowedOrigin: String,
) {
    // 쿠키를 실은 요청을 받으므로 출처 하나만 허용합니다. *는 쓰지 않습니다.
    @Bean
    fun corsFilter(): CorsFilter {
        val config = CorsConfiguration().apply {
            allowedOrigins = listOf(allowedOrigin)
            allowedMethods = listOf("GET", "POST", "OPTIONS")
            allowedHeaders = listOf("Content-Type")
            allowCredentials = true
        }
        val source = UrlBasedCorsConfigurationSource().apply {
            registerCorsConfiguration("/api/**", config)
        }
        return CorsFilter(source)
    }
}`,
  },
  {
    title: '.env (React)',
    code: `# REACT_APP_ 값은 빌드 결과에 그대로 들어갑니다. client_secret을 넣지 않습니다.
REACT_APP_DATAGSM_CLIENT_ID=your-client-id
# 콘솔에 등록한 리다이렉트 URI와 같아야 합니다.
REACT_APP_REDIRECT_URI=http://localhost:3000/callback
REACT_APP_BACKEND_URL=http://localhost:8080`,
  },
  {
    title: 'application.yml',
    code: `spring:
  datasource:
    url: jdbc:mysql://localhost:3306/myapp
    username: \${DB_USERNAME}
    password: \${DB_PASSWORD}
  jpa:
    hibernate:
      ddl-auto: update

datagsm:
  oauth:
    token-url: https://oauth.authorization.datagsm.kr/v1/oauth/token
    userinfo-url: https://oauth.resource.datagsm.kr/userinfo
    client-id: \${DATAGSM_CLIENT_ID}
    # 시크릿은 서버 환경 변수로만 받습니다.
    client-secret: \${DATAGSM_CLIENT_SECRET}
    # REACT_APP_REDIRECT_URI와 같은 값이어야 합니다.
    redirect-uri: \${DATAGSM_REDIRECT_URI:http://localhost:3000/callback}

jwt:
  # 기본값을 두지 않습니다.
  secret: \${JWT_SECRET}
  expiration: 3600000 # 1시간(밀리초)

cors:
  allowed-origin: \${FRONTEND_URL:http://localhost:3000}

app:
  # 로컬 HTTP 개발에서만 false로 둡니다.
  cookie-secure: \${COOKIE_SECURE:true}`,
  },
  {
    title: '서버 환경 변수',
    code: `export DATAGSM_CLIENT_ID=your-client-id
export DATAGSM_CLIENT_SECRET=your-client-secret
export DATAGSM_REDIRECT_URI=http://localhost:3000/callback
# HS256 서명 키는 32바이트 이상이어야 합니다.
export JWT_SECRET=$(openssl rand -base64 32)
export DB_USERNAME=root
export DB_PASSWORD=your-password
export FRONTEND_URL=http://localhost:3000
export COOKIE_SECURE=false`,
  },
  {
    title: 'package.json',
    code: `{
  "name": "react-oauth-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "react-scripts": "5.0.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "typescript": "^4.9.5"
  }
}`,
  },
  {
    title: 'build.gradle.kts',
    code: `plugins {
    id("org.springframework.boot") version "3.2.0"
    id("io.spring.dependency-management") version "1.1.4"
    kotlin("jvm") version "1.9.21"
    kotlin("plugin.spring") version "1.9.21"
    kotlin("plugin.jpa") version "1.9.21"
}

java.sourceCompatibility = JavaVersion.VERSION_17

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("com.fasterxml.jackson.module:jackson-module-kotlin")
    implementation("org.jetbrains.kotlin:kotlin-reflect")
    runtimeOnly("com.mysql:mysql-connector-j")

    implementation("io.jsonwebtoken:jjwt-api:0.12.5")
    runtimeOnly("io.jsonwebtoken:jjwt-impl:0.12.5")
    runtimeOnly("io.jsonwebtoken:jjwt-jackson:0.12.5")
}`,
  },
];
