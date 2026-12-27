import { CookieOptions, Request, Router } from 'express';
import { env } from '../config/env';
import { authMiddleware } from '../middlewares/auth.middleware';
import { loginLimiter } from '../middlewares/rate-limit.middleware';
import { AuthService, SESSION_DAYS } from '../services/auth.service';
import { asyncHandler } from '../utils/async-handler';
import { loginRules } from '../validators/content.validator';
import { validate } from '../validators/validate';

const router = Router();
const auth = new AuthService();

// HttpOnly: el JavaScript de la página no puede leerla. Strict: no viaja en peticiones iniciadas desde otra web
const COOKIE = 'lcv_session';
const cookie: CookieOptions = { httpOnly: true, sameSite: 'strict', secure: env.isProduction, path: '/api/v1/auth' };
const sessionToken = (request: Request): string => request.headers.cookie?.match(/(?:^|;\s*)lcv_session=([\w-]+)/)?.[1] ?? '';

router.post(
  '/login',
  loginLimiter,
  ...validate(loginRules),
  asyncHandler(async (request, response) => {
    const { email, password } = request.body;
    const { sessionToken: token, ...data } = await auth.login(email, password);
    response.cookie(COOKIE, token, { ...cookie, maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
    response.json({ status: 'success', data });
  }),
);

router.post(
  '/refresh',
  asyncHandler(async (request, response) => {
    response.json({ status: 'success', data: { accessToken: await auth.refreshAccessToken(sessionToken(request)) } });
  }),
);

router.post(
  '/logout',
  asyncHandler(async (request, response) => {
    await auth.logout(sessionToken(request));
    response.clearCookie(COOKIE, cookie);
    response.status(204).send();
  }),
);

router.get('/me', authMiddleware, (request, response) => {
  response.json({ status: 'success', data: { user: request.user } });
});

export default router;
