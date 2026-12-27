import { NextFunction, Request, Response } from 'express';
import { AuthService, JwtPayload } from '../services/auth.service';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: Pick<JwtPayload, 'userId' | 'email'>;
    }
  }
}

const authService = new AuthService();

/** Exige un token de acceso válido en la cabecera Authorization: Bearer <token>. */
export const authMiddleware = (request: Request, response: Response, next: NextFunction): void => {
  const [scheme, token] = (request.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    response.status(401).json({ status: 'error', message: 'Authentication required' });
    return;
  }
  try {
    const { userId, email } = authService.verifyAccessToken(token);
    request.user = { userId, email };
  } catch {
    response.status(401).json({ status: 'error', message: 'Invalid or expired token' });
    return;
  }
  next();
};
