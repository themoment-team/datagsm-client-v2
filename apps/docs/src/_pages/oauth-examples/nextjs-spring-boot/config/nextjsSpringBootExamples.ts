import type { DocsExample } from '@/widgets/docs-page';

// v1 oauth/examples/nextjs-spring-boot의 예제 코드를 파일별 코드 블록으로 옮겼다.
// 파일이 길어 줄 배열 대신 템플릿 문자열로 적는다. 코드 속 `${`와 백슬래시는 \${, \\로 적는다.
// v1은 자체 JWT를 sessionStorage에 두었는데, Next.js API Route가 HttpOnly 쿠키로 두도록 바꿨다.
// v1에서 빠졌던 Next.js package.json을 옮겼다. 화면 코드에 Tailwind를 쓰지 않아 tailwindcss는 뺐다.
export const NEXTJS_SPRING_BOOT_EXAMPLES: DocsExample[] = [
  {
    title: 'pages/login.tsx',
    code: `import { useState } from 'react';

// PKCE 도구
function base64UrlEncode(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\\+/g, '-')
    .replace(/\\//g, '_')
    .replace(/=/g, '');
}

function generateCodeVerifier(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

async function generateCodeChallenge(verifier: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return base64UrlEncode(new Uint8Array(hash));
}

// 콘솔에서 클라이언트에 등록한 scope만 요청할 수 있습니다.
const OAUTH_SCOPE = 'datagsm:account_read datagsm:student_read';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);

    // state(CSRF 방지)와 code_verifier는 콜백에서 한 번 쓰고 지웁니다.
    const state = crypto.randomUUID();
    const codeVerifier = generateCodeVerifier();
    sessionStorage.setItem('oauth_state', state);
    sessionStorage.setItem('code_verifier', codeVerifier);

    const authUrl = new URL('https://oauth.authorization.datagsm.kr/v1/oauth/authorize');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('client_id', process.env.NEXT_PUBLIC_DATAGSM_CLIENT_ID!);
    authUrl.searchParams.set('redirect_uri', process.env.NEXT_PUBLIC_REDIRECT_URI!);
    authUrl.searchParams.set('scope', OAUTH_SCOPE);
    authUrl.searchParams.set('state', state);
    authUrl.searchParams.set('code_challenge', await generateCodeChallenge(codeVerifier));
    authUrl.searchParams.set('code_challenge_method', 'S256');

    window.location.href = authUrl.toString();
  };

  return (
    <main>
      <h1>로그인</h1>
      <button type="button" onClick={handleLogin} disabled={isLoading}>
        {isLoading ? '처리 중...' : 'DataGSM으로 로그인'}
      </button>
    </main>
  );
}`,
  },
  {
    title: 'pages/callback.tsx',
    code: `import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from 'react';

// 서버가 돌려준 정해진 오류 코드만 문구로 바꿉니다. 서버의 원래 문구는 보여 주지 않습니다.
const ERROR_MESSAGES: Record<string, string> = {
  invalid_state: '로그인 요청을 확인할 수 없습니다. 다시 시도해 주세요.',
  access_denied: '권한 요청을 거부했습니다. 로그인하려면 권한을 허용해 주세요.',
  rate_limited: '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
  auth_failed: '로그인에 실패했습니다. 다시 시도해 주세요.',
};

export default function CallbackPage() {
  const router = useRouter();
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    // Strict Mode에서 effect가 두 번 실행되어도 한 번만 처리합니다.
    if (!router.isReady || handledRef.current) return;
    handledRef.current = true;

    const fail = (code: string) => {
      setErrorCode(code);
      setTimeout(() => router.replace('/login'), 3000);
    };

    const handleCallback = async () => {
      const { code, state, error } = router.query;
      const savedState = sessionStorage.getItem('oauth_state');
      const codeVerifier = sessionStorage.getItem('code_verifier');
      sessionStorage.removeItem('oauth_state');
      sessionStorage.removeItem('code_verifier');

      // 오류 응답에도 state가 붙으므로 error보다 먼저 확인합니다.
      if (!savedState || state !== savedState) return fail('invalid_state');
      // 동의 거부는 access_denied, 요청 한도 초과는 temporarily_unavailable로 옵니다.
      if (error === 'access_denied') return fail('access_denied');
      if (error === 'temporarily_unavailable') return fail('rate_limited');
      if (error || typeof code !== 'string' || !codeVerifier) return fail('auth_failed');

      try {
        // 같은 출처의 API Route가 토큰 교환을 맡고, 자체 JWT를 HttpOnly 쿠키로 심습니다.
        const response = await fetch('/api/auth/callback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, codeVerifier }),
        });
        if (!response.ok) return fail(response.status === 429 ? 'rate_limited' : 'auth_failed');

        router.replace('/');
      } catch {
        fail('auth_failed');
      }
    };

    handleCallback();
  }, [router]);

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
    title: 'pages/api/auth/callback.ts',
    code: `import type { NextApiRequest, NextApiResponse } from 'next';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8080';
// 자체 JWT 유효 기간(Spring Boot jwt.expiration)과 같게 둡니다.
const APP_TOKEN_MAX_AGE = 60 * 60;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const { code, codeVerifier } = req.body ?? {};
  if (typeof code !== 'string' || typeof codeVerifier !== 'string') {
    return res.status(400).json({ error: 'auth_failed' });
  }

  try {
    const response = await fetch(BACKEND_URL + '/api/auth/oauth/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, codeVerifier }),
    });

    // 백엔드의 응답 본문은 넘기지 않고 상태에 맞는 정해진 코드만 보냅니다.
    if (!response.ok) {
      const status = response.status === 429 ? 429 : 401;
      return res.status(status).json({ error: status === 429 ? 'rate_limited' : 'auth_failed' });
    }

    const { token, user } = await response.json();

    // JWT는 브라우저 코드가 읽지 못하도록 HttpOnly 쿠키에만 둡니다.
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader(
      'Set-Cookie',
      'app_token=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + APP_TOKEN_MAX_AGE + secure,
    );
    return res.status(200).json({ user });
  } catch (error) {
    // 원인은 서버 로그에만 남깁니다.
    console.error('OAuth callback failed', error);
    return res.status(500).json({ error: 'auth_failed' });
  }
}`,
  },
  {
    title: 'pages/api/auth/me.ts',
    code: `import type { NextApiRequest, NextApiResponse } from 'next';

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:8080';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const token = req.cookies.app_token;
  if (!token) {
    return res.status(401).json({ error: 'login_required' });
  }

  try {
    const response = await fetch(BACKEND_URL + '/api/auth/me', {
      headers: { Authorization: 'Bearer ' + token },
    });

    if (response.status === 401) {
      return res.status(401).json({ error: 'login_required' });
    }
    if (!response.ok) {
      return res.status(502).json({ error: 'server_error' });
    }

    return res.status(200).json(await response.json());
  } catch (error) {
    console.error('Get current user failed', error);
    return res.status(502).json({ error: 'server_error' });
  }
}`,
  },
  {
    title: 'pages/api/auth/logout.ts',
    code: `import type { NextApiRequest, NextApiResponse } from 'next';

// 이 앱의 JWT 쿠키만 지웁니다. DataGSM SSO 세션은 남습니다.
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  res.setHeader('Set-Cookie', 'app_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
  return res.status(204).end();
}`,
  },
  {
    title: 'controller/AuthController.java',
    code: `package com.example.app.controller;

import com.example.app.dto.AuthResponse;
import com.example.app.dto.OAuthCallbackRequest;
import com.example.app.service.OAuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

// Next.js API Route만 부르는 내부 API입니다. 브라우저에 직접 열지 않습니다.
@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final OAuthService oAuthService;

    // code와 code_verifier로 토큰을 교환하고 자체 JWT를 발급합니다.
    @PostMapping("/oauth/callback")
    public ResponseEntity<AuthResponse> handleOAuthCallback(@RequestBody OAuthCallbackRequest request) {
        try {
            return ResponseEntity.ok(oAuthService.processOAuthCallback(request.code(), request.codeVerifier()));
        } catch (ResponseStatusException e) {
            // 상태 코드(429 또는 401)만 넘깁니다.
            return ResponseEntity.status(e.getStatusCode()).build();
        } catch (Exception e) {
            log.error("OAuth callback failed", e);
            return ResponseEntity.internalServerError().build();
        }
    }

    // 자체 JWT로 현재 사용자를 조회합니다.
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        try {
            return ResponseEntity.ok(oAuthService.getUserFromToken(authHeader.substring(7)));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }
}`,
  },
  {
    title: 'service/OAuthService.java',
    code: `package com.example.app.service;

import com.example.app.dto.*;
import com.example.app.entity.User;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class OAuthService {

    private final UserService userService;
    private final JwtService jwtService;
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper()
            .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

    @Value("\${datagsm.oauth.token-url}")
    private String tokenUrl;

    @Value("\${datagsm.oauth.userinfo-url}")
    private String userInfoUrl;

    @Value("\${datagsm.oauth.client-id}")
    private String clientId;

    @Value("\${datagsm.oauth.redirect-uri}")
    private String redirectUri;

    // Code -> Token -> UserInfo -> DB 동기화 -> 자체 JWT
    @Transactional
    public AuthResponse processOAuthCallback(String code, String codeVerifier) throws Exception {
        TokenResponse token = exchangeCodeForToken(code, codeVerifier);
        DataGsmUserInfo userInfo = fetchUserInfo(token.accessToken());
        User user = userService.syncUser(userInfo);
        return new AuthResponse(jwtService.generateToken(user), UserInfoResponse.from(user));
    }

    public UserInfoResponse getUserFromToken(String token) {
        return UserInfoResponse.from(userService.findById(jwtService.extractUserId(token)));
    }

    // POST /v1/oauth/token. PKCE로 받은 코드라 client_secret 없이 code_verifier를 보냅니다.
    private TokenResponse exchangeCodeForToken(String code, String codeVerifier) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
                "grant_type", "authorization_code",
                "code", code,
                "client_id", clientId,
                // 인가 요청에 보낸 redirect_uri와 같아야 합니다.
                "redirect_uri", redirectUri,
                "code_verifier", codeVerifier
        ));

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(tokenUrl))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        assertSuccess(response, "exchange token");

        return objectMapper.readValue(response.body(), TokenResponse.class);
    }

    // GET /userinfo (datagsm:account_read가 없으면 403)
    private DataGsmUserInfo fetchUserInfo(String accessToken) throws Exception {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(userInfoUrl))
                .header("Authorization", "Bearer " + accessToken)
                .GET()
                .build();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        assertSuccess(response, "fetch user info");

        return objectMapper.readValue(response.body(), DataGsmUserInfo.class);
    }

    // DataGSM의 오류 본문은 서버 로그에만 남기고, 호출한 쪽에는 상태 코드만 알립니다.
    // 429는 로그인 실패가 아니므로 따로 구분해 잠시 뒤 다시 시도하게 합니다.
    private void assertSuccess(HttpResponse<String> response, String action) {
        if (response.statusCode() == 200) {
            return;
        }
        log.error("Failed to {}: status={}, body={}", action, response.statusCode(), response.body());

        if (response.statusCode() == 429) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
}`,
  },
  {
    title: 'service/UserService.java',
    code: `package com.example.app.service;

import com.example.app.dto.DataGsmUserInfo;
import com.example.app.entity.User;
import com.example.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    // DataGSM 사용자 데이터를 자체 DB에 맞춥니다. 처음이면 만들고, 있으면 고칩니다.
    @Transactional
    public User syncUser(DataGsmUserInfo info) {
        User user = userRepository.findByEmail(info.email()).orElseGet(User::new);
        DataGsmUserInfo.Student student = info.student();

        user.setEmail(info.email());
        user.setName(resolveName(info));
        user.setObjectType(info.objectType());
        user.setGrade(student != null ? student.grade() : null);
        user.setClassNum(student != null ? student.classNum() : null);
        user.setNumber(student != null ? student.number() : null);
        return userRepository.save(user);
    }

    public User findById(Long id) {
        return userRepository.findById(id).orElseThrow();
    }

    // objectType에 따라 표시 이름을 정합니다. student_read가 없으면 student·teacher가 null입니다.
    private String resolveName(DataGsmUserInfo info) {
        if ("STUDENT".equals(info.objectType()) && info.student() != null) {
            return info.student().name();
        }
        if ("TEACHER".equals(info.objectType()) && info.teacher() != null) {
            return info.teacher().name();
        }
        return info.email();
    }
}`,
  },
  {
    title: 'service/JwtService.java',
    code: `package com.example.app.service;

import com.example.app.entity.User;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey signingKey;
    private final long expirationMs;

    // 서명 키는 환경 변수로만 받습니다. HS256은 32바이트 이상이어야 합니다.
    public JwtService(@Value("\${jwt.secret}") String secret,
                      @Value("\${jwt.expiration}") long expirationMs) {
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
    }

    public String generateToken(User user) {
        Date now = new Date();
        return Jwts.builder()
                .subject(String.valueOf(user.getId()))
                .issuedAt(now)
                .expiration(new Date(now.getTime() + expirationMs))
                .signWith(signingKey, Jwts.SIG.HS256)
                .compact();
    }

    // 서명과 만료를 검증하고 사용자 ID를 꺼냅니다. 실패하면 예외가 납니다.
    public Long extractUserId(String token) {
        String subject = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
        return Long.valueOf(subject);
    }
}`,
  },
  {
    title: 'dto/OAuthCallbackRequest.java',
    code: `package com.example.app.dto;

public record OAuthCallbackRequest(String code, String codeVerifier) {
}`,
  },
  {
    title: 'dto/TokenResponse.java',
    code: `package com.example.app.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

// POST /v1/oauth/token 응답 (래퍼 없는 JSON)
public record TokenResponse(
        @JsonProperty("access_token") String accessToken,
        @JsonProperty("token_type") String tokenType,
        @JsonProperty("expires_in") Long expiresIn,
        @JsonProperty("refresh_token") String refreshToken,
        @JsonProperty("scope") String scope,
        // scope에 openid를 요청한 코드 교환에서만 값이 있습니다.
        @JsonProperty("id_token") String idToken
) {
}`,
  },
  {
    title: 'dto/DataGsmUserInfo.java',
    code: `package com.example.app.dto;

// GET /userinfo 응답 중 이 예제가 쓰는 필드만 받습니다(나머지는 무시).
// 전체 필드는 '사용자 데이터 조회' 문서를 참고하세요.
public record DataGsmUserInfo(
        String sub,
        Long id,
        String email,
        String role,
        String status,
        String objectType,
        // datagsm:student_read가 없으면 null입니다.
        Student student,
        Teacher teacher
) {
    public record Student(Long id, String name, Integer grade, Integer classNum, Integer number) {
    }

    public record Teacher(Long id, String name, String department) {
    }
}`,
  },
  {
    title: 'dto/AuthResponse.java',
    code: `package com.example.app.dto;

// Next.js API Route가 token은 쿠키에 담고 user만 브라우저에 넘깁니다.
public record AuthResponse(String token, UserInfoResponse user) {
}`,
  },
  {
    title: 'dto/UserInfoResponse.java',
    code: `package com.example.app.dto;

import com.example.app.entity.User;

public record UserInfoResponse(
        Long id,
        String email,
        String name,
        String objectType,
        Integer grade,
        Integer classNum,
        Integer number
) {
    public static UserInfoResponse from(User user) {
        return new UserInfoResponse(user.getId(), user.getEmail(), user.getName(), user.getObjectType(),
                user.getGrade(), user.getClassNum(), user.getNumber());
    }
}`,
  },
  {
    title: 'entity/User.java',
    code: `package com.example.app.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "users")
@Getter
@Setter
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String name;

    private String objectType;

    // 학생이 아니면 null입니다.
    private Integer grade;
    private Integer classNum;
    private Integer number;
}`,
  },
  {
    title: 'repository/UserRepository.java',
    code: `package com.example.app.repository;

import com.example.app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}`,
  },
  {
    title: '.env.local',
    code: `# NEXT_PUBLIC_ 값은 브라우저 번들에 들어갑니다. 시크릿을 넣지 않습니다.
NEXT_PUBLIC_DATAGSM_CLIENT_ID=your-client-id
# 콘솔에 등록한 리다이렉트 URI와 같아야 합니다.
NEXT_PUBLIC_REDIRECT_URI=http://localhost:3000/callback

# Next.js 서버에서만 읽는 백엔드 주소
BACKEND_URL=http://localhost:8080`,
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
    client-id: \${OAUTH_CLIENT_ID}
    # NEXT_PUBLIC_REDIRECT_URI와 같은 값이어야 합니다.
    redirect-uri: \${OAUTH_REDIRECT_URI:http://localhost:3000/callback}

jwt:
  # 기본값을 두지 않습니다. 32바이트 이상의 임의 값을 환경 변수로 넣습니다.
  secret: \${JWT_SECRET}
  expiration: 3600000 # 1시간(밀리초)`,
  },
  {
    title: 'package.json',
    code: `{
  "name": "nextjs-oauth-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.3.0",
    "typescript": "^5.0.0"
  }
}`,
  },
  {
    title: 'pom.xml',
    code: `<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.2.0</version>
</parent>

<properties>
    <java.version>17</java.version>
</properties>

<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
        <scope>runtime</scope>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-api</artifactId>
        <version>0.12.5</version>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-impl</artifactId>
        <version>0.12.5</version>
        <scope>runtime</scope>
    </dependency>
    <dependency>
        <groupId>io.jsonwebtoken</groupId>
        <artifactId>jjwt-jackson</artifactId>
        <version>0.12.5</version>
        <scope>runtime</scope>
    </dependency>
    <dependency>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <optional>true</optional>
    </dependency>
</dependencies>`,
  },
  {
    title: '실행',
    code: `# Spring Boot (http://localhost:8080)
export OAUTH_CLIENT_ID=your-client-id
export JWT_SECRET=$(openssl rand -base64 32)
export DB_USERNAME=root DB_PASSWORD=your-password
./mvnw spring-boot:run

# Next.js (http://localhost:3000)
npm install
npm run dev`,
  },
];
