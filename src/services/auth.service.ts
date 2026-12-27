import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { AppDataSource } from '../config/database';
import { env } from '../config/env';
import { User } from '../entities/user.entity';
import { HttpError } from '../utils/http-error';

interface LoginResponse {
  user: { id: number; email: string; name: string };
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayload {
  userId: number;
  email: string;
}

// Se compara siempre contra algún hash para que la respuesta tarde lo mismo exista o no el usuario
const DUMMY_HASH = bcrypt.hashSync('lifetime-cv', 10);

export class AuthService {
  private readonly userRepository = AppDataSource.getRepository(User);

  async login(email: string, password: string): Promise<LoginResponse> {
    const user = await this.userRepository.findOneBy({ email });
    const isValid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user || !isValid) throw new HttpError(401, 'Invalid credentials');

    return {
      user: { id: user.id, email: user.email, name: user.name },
      accessToken: this.accessToken(user),
      refreshToken: jwt.sign({ userId: user.id, email: user.email }, env.jwt.refreshSecret, { expiresIn: '7d' }),
    };
  }

  verifyAccessToken(token: string): JwtPayload {
    return jwt.verify(token, env.jwt.accessSecret) as JwtPayload;
  }

  async refreshAccessToken(refreshToken: string): Promise<string> {
    let payload: JwtPayload;
    try {
      payload = jwt.verify(refreshToken, env.jwt.refreshSecret) as JwtPayload;
    } catch {
      throw new HttpError(401, 'Invalid or expired refresh token');
    }
    const user = await this.userRepository.findOneBy({ id: payload.userId });
    if (!user) throw new HttpError(401, 'Invalid or expired refresh token');
    return this.accessToken(user);
  }

  private accessToken(user: User): string {
    return jwt.sign({ userId: user.id, email: user.email }, env.jwt.accessSecret, { expiresIn: '15m' });
  }
}
