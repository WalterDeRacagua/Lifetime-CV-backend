import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { loginLimiter } from '../middlewares/rate-limit.middleware';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../utils/async-handler';
import { loginRules, refreshRules } from '../validators/content.validator';
import { validate } from '../validators/validate';

const router = Router();
const auth = new AuthService();

router.post(
  '/login',
  loginLimiter,
  ...validate(loginRules),
  asyncHandler(async (request, response) => {
    const { email, password } = request.body;
    response.json({ status: 'success', data: await auth.login(email, password) });
  }),
);

router.post(
  '/refresh',
  ...validate(refreshRules),
  asyncHandler(async (request, response) => {
    response.json({ status: 'success', data: { accessToken: await auth.refreshAccessToken(request.body.refreshToken) } });
  }),
);

router.get('/me', authMiddleware, (request, response) => {
  response.json({ status: 'success', data: { user: request.user } });
});

export default router;
