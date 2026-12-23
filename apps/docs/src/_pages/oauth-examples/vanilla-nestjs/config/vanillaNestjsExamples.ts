import type { DocsExample } from '@/widgets/docs-page';

// v1 oauth/examples/vanilla-nestjs의 예제 코드를 파일별 코드 블록으로 옮겼다.
// 파일이 길어 줄 배열 대신 템플릿 문자열로 적는다. 코드 속 `${`는 \${로 적는다.
// v1에서 고친 것: 대시보드의 innerHTML 출력(XSS), 로그인 때 세션 ID 재발급(세션 고정),
// SESSION_SECRET 기본값, 서버 오류 문구 노출, 지원이 끝난 csurf.
// v1의 session-timeout.ts를 옮기고, csrf-protection.ts는 csurf 대신 Origin 확인으로 바꿔 옮겼다.
export const VANILLA_NESTJS_EXAMPLES: DocsExample[] = [
  {
    title: 'index.html',
    code: `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>로그인</title>
</head>
<body>
  <h1>로그인</h1>
  <p id="errorMessage" role="alert" hidden></p>
  <button id="loginBtn" type="button">DataGSM으로 로그인</button>
  <script src="auth.js"></script>
</body>
</html>`,
  },
  {
    title: 'callback.html',
    code: `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>로그인 처리 중</title>
</head>
<body>
  <p id="progressText">로그인 처리 중...</p>
  <p id="errorMessage" role="alert" hidden></p>
  <script src="callback.js"></script>
</body>
</html>`,
  },
  {
    title: 'dashboard.html',
    code: `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <title>대시보드</title>
</head>
<body>
  <div id="userProfile"></div>
  <script src="dashboard.js"></script>
</body>
</html>`,
  },
  {
    title: 'auth.js',
    code: `const CONFIG = {
  CLIENT_ID: 'your-client-id',
  // 콘솔에 등록한 리다이렉트 URI와 같아야 합니다.
  REDIRECT_URI: 'http://localhost:3000/callback.html',
  AUTHORIZE_URL: 'https://oauth.authorization.datagsm.kr/v1/oauth/authorize',
  // 콘솔에서 클라이언트에 등록한 scope만 요청할 수 있습니다.
  SCOPE: 'datagsm:account_read datagsm:student_read',
  API_URL: 'http://localhost:4000',
};

// CSRF 방지용 state. 콜백에서 한 번 확인하고 지웁니다.
function generateState() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

// client_secret은 프론트엔드에 두지 않습니다. 인가 요청만 시작합니다.
function startOAuthLogin() {
  const state = generateState();
  sessionStorage.setItem('oauth_state', state);

  const url = new URL(CONFIG.AUTHORIZE_URL);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', CONFIG.CLIENT_ID);
  url.searchParams.set('redirect_uri', CONFIG.REDIRECT_URI);
  url.searchParams.set('scope', CONFIG.SCOPE);
  url.searchParams.set('state', state);

  window.location.href = url.toString();
}

// 이미 로그인했으면 대시보드로 보냅니다.
async function checkLoginStatus() {
  try {
    const response = await fetch(CONFIG.API_URL + '/api/auth/me', { credentials: 'include' });
    if (response.ok) {
      window.location.href = '/dashboard.html';
    }
  } catch {
    // 로그인하지 않은 상태입니다.
  }
}

document.getElementById('loginBtn').addEventListener('click', startOAuthLogin);
checkLoginStatus();`,
  },
  {
    title: 'callback.js',
    code: `const API_URL = 'http://localhost:4000';

// 정해진 문구만 보여 줍니다. 서버의 원래 문구는 보여 주지 않습니다.
const ERROR_MESSAGES = {
  invalid_state: '로그인 요청을 확인할 수 없습니다. 다시 시도해 주세요.',
  access_denied: '권한 요청을 거부했습니다. 로그인하려면 권한을 허용해 주세요.',
  rate_limited: '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
  auth_failed: '로그인에 실패했습니다. 다시 시도해 주세요.',
};

function fail(code) {
  document.getElementById('progressText').hidden = true;
  const errorMessage = document.getElementById('errorMessage');
  errorMessage.textContent = ERROR_MESSAGES[code] || ERROR_MESSAGES.auth_failed;
  errorMessage.hidden = false;
  setTimeout(() => {
    window.location.href = '/index.html';
  }, 3000);
}

async function handleOAuthCallback() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('code');
  const error = params.get('error');
  const savedState = sessionStorage.getItem('oauth_state');
  sessionStorage.removeItem('oauth_state');

  // 오류 응답에도 state가 붙으므로 error보다 먼저 확인합니다.
  if (!savedState || params.get('state') !== savedState) return fail('invalid_state');
  // 동의 거부는 access_denied, 요청 한도 초과는 temporarily_unavailable로 옵니다.
  if (error === 'access_denied') return fail('access_denied');
  if (error === 'temporarily_unavailable') return fail('rate_limited');
  if (error || !code) return fail('auth_failed');

  try {
    // 백엔드가 client_secret으로 토큰을 교환하고 세션을 만듭니다.
    const response = await fetch(API_URL + '/api/auth/callback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ code }),
    });
    if (!response.ok) return fail(response.status === 429 ? 'rate_limited' : 'auth_failed');

    window.location.replace('/dashboard.html');
  } catch {
    fail('auth_failed');
  }
}

handleOAuthCallback();`,
  },
  {
    title: 'dashboard.js',
    code: `const API_URL = 'http://localhost:4000';

async function getCurrentUser() {
  const response = await fetch(API_URL + '/api/auth/me', { credentials: 'include' });
  if (response.status === 401) {
    window.location.href = '/index.html';
    return null;
  }
  if (!response.ok) {
    throw new Error('Failed to load user');
  }
  return response.json();
}

async function logout() {
  await fetch(API_URL + '/api/auth/logout', { method: 'POST', credentials: 'include' });
  window.location.href = '/index.html';
}

// 사용자 데이터는 textContent로만 넣습니다. innerHTML에 넣으면 이름 같은 값으로 스크립트가 실행될 수 있습니다(XSS).
function renderUserProfile(user) {
  const name = document.createElement('h2');
  name.textContent = user.name;

  const email = document.createElement('p');
  email.textContent = user.email;

  const logoutBtn = document.createElement('button');
  logoutBtn.type = 'button';
  logoutBtn.textContent = '로그아웃';
  logoutBtn.addEventListener('click', logout);

  const container = document.getElementById('userProfile');
  container.replaceChildren(name, email);
  if (user.objectType === 'STUDENT' && user.grade !== null) {
    const info = document.createElement('p');
    info.textContent = user.grade + '학년 ' + user.classNum + '반 ' + user.number + '번';
    container.append(info);
  }
  container.append(logoutBtn);
}

getCurrentUser()
  .then((user) => user && renderUserProfile(user))
  .catch(() => alert('페이지를 불러오지 못했습니다.'));`,
  },
  {
    title: 'auth/auth.controller.ts',
    code: `import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  Logger,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { User } from '../user/user.entity';
import { AuthService } from './auth.service';
import { CallbackDto } from './dto/callback.dto';
import { SESSION_COOKIE_NAME, SessionGuard } from './guards/session.guard';

const toUserResponse = (user: User) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  objectType: user.objectType,
  grade: user.grade,
  classNum: user.classNum,
  number: user.number,
});

// 로그인 전에 쓰던 세션 ID를 버리고 새로 받습니다(세션 고정 공격 방지).
const regenerateSession = (req: Request) =>
  new Promise<void>((resolve, reject) =>
    req.session.regenerate((err) => (err ? reject(err) : resolve())),
  );

@Controller('api/auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  // code로 로그인하고 세션을 만듭니다. 브라우저에는 HttpOnly 세션 쿠키만 갑니다.
  @Post('callback')
  @HttpCode(HttpStatus.OK)
  async callback(@Body() dto: CallbackDto, @Req() req: Request) {
    try {
      const user = await this.authService.processOAuthCallback(dto.code);
      await regenerateSession(req);
      req.session.userId = user.id;
      // 유휴 만료(session-timeout.ts)가 로그인한 때부터 재도록 함께 넣습니다.
      req.session.lastActivity = Date.now();
      return { user: toUserResponse(user) };
    } catch (error) {
      // 429·401처럼 정해 둔 예외는 그대로 보냅니다.
      if (error instanceof HttpException) throw error;
      // 그 밖의 원인은 서버 로그에만 남기고 응답에는 정해진 문구만 보냅니다.
      this.logger.error('OAuth callback failed', error instanceof Error ? error.stack : undefined);
      throw new InternalServerErrorException('로그인 처리 중 오류가 발생했습니다.');
    }
  }

  @Get('me')
  @UseGuards(SessionGuard)
  async me(@Req() req: Request) {
    const user = await this.authService.getUserById(req.session.userId!);
    return toUserResponse(user);
  }

  // 이 앱의 세션만 끝냅니다. DataGSM SSO 세션은 남습니다.
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await new Promise<void>((resolve, reject) =>
      req.session.destroy((err) => (err ? reject(err) : resolve())),
    );
    res.clearCookie(SESSION_COOKIE_NAME);
  }
}`,
  },
  {
    title: 'auth/auth.service.ts',
    code: `import { HttpException, HttpStatus, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../user/user.service';
import { DataGsmUserInfo } from './dto/user-info.dto';

// POST /v1/oauth/token 응답 (래퍼 없는 JSON)
interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string | null;
  scope: string;
  // scope에 openid를 요청한 코드 교환에서만 값이 있습니다.
  id_token?: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly http: HttpService,
    private readonly userService: UserService,
  ) {}

  // Code -> Token -> UserInfo -> DB 동기화. DataGSM 토큰은 브라우저로 보내지 않습니다.
  async processOAuthCallback(code: string) {
    const token = await this.exchangeCodeForToken(code);
    const userInfo = await this.fetchUserInfo(token.access_token);
    return this.userService.syncUser(userInfo);
  }

  getUserById(id: number) {
    return this.userService.findById(id);
  }

  // 백엔드가 있는 기밀 클라이언트라 client_secret으로 인증합니다. 시크릿이 없으면 예외가 납니다.
  private async exchangeCodeForToken(code: string): Promise<TokenResponse> {
    try {
      const response = await firstValueFrom(
        this.http.post<TokenResponse>(this.config.getOrThrow<string>('DATAGSM_TOKEN_URL'), {
          grant_type: 'authorization_code',
          code,
          client_id: this.config.getOrThrow<string>('DATAGSM_CLIENT_ID'),
          client_secret: this.config.getOrThrow<string>('DATAGSM_CLIENT_SECRET'),
          // 인가 요청에 보낸 redirect_uri와 같아야 합니다.
          redirect_uri: this.config.getOrThrow<string>('DATAGSM_REDIRECT_URI'),
        }),
      );
      return response.data;
    } catch (error) {
      this.handleUpstreamError('Token exchange', error);
    }
  }

  // GET /userinfo (datagsm:account_read가 없으면 403)
  private async fetchUserInfo(accessToken: string): Promise<DataGsmUserInfo> {
    try {
      const response = await firstValueFrom(
        this.http.get<DataGsmUserInfo>(this.config.getOrThrow<string>('DATAGSM_USERINFO_URL'), {
          headers: { Authorization: 'Bearer ' + accessToken },
        }),
      );
      return response.data;
    } catch (error) {
      this.handleUpstreamError('Userinfo', error);
    }
  }

  // DataGSM의 오류 본문은 서버 로그에만 남기고, 응답에는 정해진 문구만 보냅니다.
  // 429는 로그인 실패가 아니므로 따로 구분해 잠시 뒤 다시 시도하게 합니다.
  private handleUpstreamError(action: string, error: unknown): never {
    if (!isAxiosError(error)) throw error;

    this.logger.error(action + ' failed: status=' + error.response?.status, JSON.stringify(error.response?.data));
    if (error.response?.status === HttpStatus.TOO_MANY_REQUESTS) {
      throw new HttpException('요청이 많습니다. 잠시 후 다시 시도해 주세요.', HttpStatus.TOO_MANY_REQUESTS);
    }
    throw new UnauthorizedException('로그인에 실패했습니다. 다시 시도해 주세요.');
  }
}`,
  },
  {
    title: 'auth/dto/callback.dto.ts',
    code: `import { IsNotEmpty, IsString } from 'class-validator';

export class CallbackDto {
  @IsString()
  @IsNotEmpty()
  code: string;
}`,
  },
  {
    title: 'auth/dto/user-info.dto.ts',
    code: `// GET /userinfo 응답 중 이 예제가 쓰는 필드만 적었습니다.
// 전체 필드는 '사용자 데이터 조회' 문서를 참고하세요.
export interface DataGsmUserInfo {
  sub: string;
  id: number;
  email: string;
  role: 'ROOT' | 'ADMIN' | 'USER';
  status: 'PENDING' | 'ACTIVE';
  objectType: 'STUDENT' | 'TEACHER' | null;
  // datagsm:student_read가 없으면 student와 teacher는 null입니다.
  student: {
    id: number;
    name: string;
    grade: number | null;
    classNum: number | null;
    number: number | null;
  } | null;
  teacher: { id: number; name: string; department: string } | null;
}`,
  },
  {
    title: 'auth/guards/session.guard.ts',
    code: `import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';

export const SESSION_COOKIE_NAME = 'session.id';

// req.session.userId의 타입을 알려 줍니다.
declare module 'express-session' {
  interface SessionData {
    userId: number;
  }
}

@Injectable()
export class SessionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (!request.session?.userId) {
      throw new UnauthorizedException();
    }
    return true;
  }
}`,
  },
  {
    title: 'user/user.service.ts',
    code: `import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DataGsmUserInfo } from '../auth/dto/user-info.dto';
import { User } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // DataGSM 사용자 데이터를 자체 DB에 맞춥니다. 처음이면 만들고, 있으면 고칩니다.
  async syncUser(info: DataGsmUserInfo): Promise<User> {
    const user =
      (await this.userRepository.findOne({ where: { email: info.email } })) ??
      this.userRepository.create({ email: info.email });

    user.name = this.resolveName(info);
    user.objectType = info.objectType;
    user.grade = info.student?.grade ?? null;
    user.classNum = info.student?.classNum ?? null;
    user.number = info.student?.number ?? null;
    return this.userRepository.save(user);
  }

  async findById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException();
    }
    return user;
  }

  // objectType에 따라 표시 이름을 정합니다.
  private resolveName(info: DataGsmUserInfo): string {
    if (info.objectType === 'STUDENT' && info.student) return info.student.name;
    if (info.objectType === 'TEACHER' && info.teacher) return info.teacher.name;
    return info.email;
  }
}`,
  },
  {
    title: 'user/user.entity.ts',
    code: `import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @Column({ name: 'object_type', type: 'varchar', nullable: true })
  objectType: string | null;

  // 학생이 아니면 null입니다.
  @Column({ type: 'int', nullable: true })
  grade: number | null;

  @Column({ name: 'class_num', type: 'int', nullable: true })
  classNum: number | null;

  @Column({ type: 'int', nullable: true })
  number: number | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}`,
  },
  {
    title: 'app.module.ts',
    code: `import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { User } from './user/user.entity';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DATABASE_HOST'),
        port: Number(config.get<string>('DATABASE_PORT')),
        username: config.get<string>('DATABASE_USERNAME'),
        password: config.get<string>('DATABASE_PASSWORD'),
        database: config.get<string>('DATABASE_NAME'),
        entities: [User],
        synchronize: config.get<string>('NODE_ENV') !== 'production',
      }),
    }),
    AuthModule,
    UserModule,
  ],
})
export class AppModule {}`,
  },
  {
    title: 'auth/auth.module.ts',
    code: `import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  imports: [HttpModule, UserModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}`,
  },
  {
    title: 'user/user.module.ts',
    code: `import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}`,
  },
  {
    title: 'main.ts',
    code: `import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as session from 'express-session';
import { AppModule } from './app.module';
import { SESSION_COOKIE_NAME } from './auth/guards/session.guard';
import { originCheck } from './csrf-protection';
import { sessionTimeout } from './session-timeout';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 기본값을 두지 않습니다. 값이 없으면 서버가 뜨지 않습니다.
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret) {
    throw new Error('SESSION_SECRET is required');
  }

  // CORS와 Origin 검사가 함께 씁니다. 값이 없으면 Origin 없는 요청이 검사를 통과하므로 서버를 띄우지 않습니다.
  const frontendUrl = process.env.FRONTEND_URL;
  if (!frontendUrl) {
    throw new Error('FRONTEND_URL is required');
  }

  // 쿠키를 실은 요청을 받으므로 출처 하나만 허용합니다. *는 쓰지 않습니다.
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));

  app.use(
    session({
      name: SESSION_COOKIE_NAME,
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: Number(process.env.SESSION_MAX_AGE ?? 1000 * 60 * 60 * 24 * 7),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
      },
      // 메모리 저장소는 개발용입니다. 배포에서는 store에 Redis 등 공유 저장소를 넣습니다.
    }),
  );
  app.use(originCheck(frontendUrl));
  app.use(sessionTimeout(30 * 60 * 1000));

  await app.listen(process.env.PORT ?? 4000);
}

bootstrap();`,
  },
  {
    title: 'main.ts (Redis 세션 저장소)',
    code: `import RedisStore from 'connect-redis';
import { Redis } from 'ioredis';

const redisClient = new Redis({
  host: process.env.REDIS_HOST ?? 'localhost',
  port: Number(process.env.REDIS_PORT ?? 6379),
  password: process.env.REDIS_PASSWORD,
});

// main.ts의 session({ ... })에 store만 더합니다. 서버를 여러 대 띄워도 세션을 함께 씁니다.
app.use(
  session({
    store: new RedisStore({ client: redisClient, prefix: 'sess:' }),
    name: SESSION_COOKIE_NAME,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' },
  }),
);`,
  },
  {
    title: 'csrf-protection.ts',
    code: `import type { NextFunction, Request, Response } from 'express';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// 상태를 바꾸는 요청은 Origin 헤더가 프론트엔드 주소일 때만 받습니다.
// 브라우저는 POST에 Origin을 붙이므로 다른 사이트가 세션 쿠키를 실어 보낸 요청을 막습니다.
// main.ts에서 확인한 FRONTEND_URL로 app.use(originCheck(frontendUrl))처럼 붙입니다.
export function originCheck(allowedOrigin: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (SAFE_METHODS.has(req.method) || req.get('origin') === allowedOrigin) {
      return next();
    }
    res.status(403).json({ message: '허용하지 않은 요청입니다.' });
  };
}`,
  },
  {
    title: 'session-timeout.ts',
    code: `import type { NextFunction, Request, Response } from 'express';
import { SESSION_COOKIE_NAME } from './auth/guards/session.guard';

declare module 'express-session' {
  interface SessionData {
    lastActivity: number;
  }
}

// 마지막 요청 뒤 timeoutMs 동안 요청이 없으면 세션을 끝냅니다(쿠키 maxAge와 별개인 유휴 만료).
// main.ts에서 session(...) 다음에 app.use(sessionTimeout(30 * 60 * 1000))로 붙입니다.
// 로그인할 때 lastActivity를 넣어야 로그인 직후부터 잽니다(auth.controller.ts).
export function sessionTimeout(timeoutMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    // 로그인한 세션만 봅니다.
    if (!req.session.userId) {
      return next();
    }

    const now = Date.now();
    const lastActivity = req.session.lastActivity ?? now;
    if (now - lastActivity > timeoutMs) {
      // 세션을 지운 뒤 401을 보내면 dashboard.js가 로그인 페이지로 보냅니다.
      return req.session.destroy(() => {
        res.clearCookie(SESSION_COOKIE_NAME);
        res.status(401).json({ message: '세션이 만료되었습니다. 다시 로그인해 주세요.' });
      });
    }

    req.session.lastActivity = now;
    next();
  };
}`,
  },
  {
    title: '.env',
    code: `# DataGSM OAuth (서버에만 둡니다)
DATAGSM_CLIENT_ID=your-client-id
DATAGSM_CLIENT_SECRET=your-client-secret
DATAGSM_REDIRECT_URI=http://localhost:3000/callback.html
DATAGSM_TOKEN_URL=https://oauth.authorization.datagsm.kr/v1/oauth/token
DATAGSM_USERINFO_URL=https://oauth.resource.datagsm.kr/userinfo

# 32자 이상의 임의 값
SESSION_SECRET=
SESSION_MAX_AGE=604800000

DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your-password
DATABASE_NAME=myapp

NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000`,
  },
  {
    title: 'package.json',
    code: `{
  "name": "nestjs-oauth-session",
  "scripts": {
    "start": "nest start",
    "start:dev": "nest start --watch",
    "build": "nest build"
  },
  "dependencies": {
    "@nestjs/axios": "^3.0.1",
    "@nestjs/common": "^10.0.0",
    "@nestjs/config": "^3.1.1",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/typeorm": "^10.0.0",
    "axios": "^1.6.0",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.0",
    "connect-redis": "^7.1.0",
    "express-session": "^1.17.3",
    "ioredis": "^5.3.2",
    "pg": "^8.11.3",
    "reflect-metadata": "^0.1.13",
    "rxjs": "^7.8.1",
    "typeorm": "^0.3.17"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@types/express": "^4.17.21",
    "@types/express-session": "^1.17.10",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0"
  }
}`,
  },
];
