import { createHash, randomBytes } from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { MoreThan } from 'typeorm';
import { AppDataSource } from '../config/database';
import { env } from '../config/env';
import { Session } from '../entities/session.entity';
import { User } from '../entities/user.entity';
import { HttpError } from '../utils/http-error';

interface LoginResponse {
  user: { id: number; email: string; name: string };
  accessToken: string;
  sessionToken: string;
}

export interface JwtPayload {
  userId: number;
  email: string;
}

// Se compara siempre contra algún hash para que la respuesta tarde lo mismo exista o no el usuario
const DUMMY_HASH = bcrypt.hashSync('lifetime-cv', 10);

export const SESSION_DAYS = 7;

const hash = (token: string): string => createHash('sha256').update(token).digest('hex');

export class AuthService {
  private readonly userRepository = AppDataSource.getRepository(User);
  private readonly sessionRepository = AppDataSource.getRepository(Session);

  async login(email: string, password: string): Promise<LoginResponse> {
    const user = await this.userRepository.findOneBy({ email });
    const isValid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user || !isValid) throw new HttpError(401, 'Invalid credentials');

    const sessionToken = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await this.sessionRepository.insert({ tokenHash: hash(sessionToken), user, expiresAt });

    return {
      user: { id: user.id, email: user.email, name: user.name },
      accessToken: this.accessToken(user),
      sessionToken,
    };
  }

  verifyAccessToken(token: string): JwtPayload {
    return jwt.verify(token, env.jwt.accessSecret, { algorithms: ['HS256'] }) as JwtPayload;
  }

  /** Token de acceso nuevo mientras la sesión siga abierta. */
  async refreshAccessToken(sessionToken: string): Promise<string> {
    const session = await this.sessionRepository.findOneBy({ tokenHash: hash(sessionToken), expiresAt: MoreThan(new Date()) });
    if (!session) throw new HttpError(401, 'Invalid or expired session');
    return this.accessToken(session.user);
  }

  /** Borra la sesión: aunque alguien tuviera la cookie, ya no sirve. */
  async logout(sessionToken: string): Promise<void> {
    await this.sessionRepository.delete({ tokenHash: hash(sessionToken) });
  }

  private accessToken(user: User): string {
    return jwt.sign({ userId: user.id, email: user.email }, env.jwt.accessSecret, { expiresIn: '15m' });
  }
}
