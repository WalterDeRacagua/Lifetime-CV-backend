import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { AnalyticsService } from '../services/analytics.service';
import { GithubService } from '../services/github.service';
import { ProfileService } from '../services/profile.service';
import { asyncHandler } from '../utils/async-handler';
import { notFound } from '../utils/http-error';
import { visitRules } from '../validators/content.validator';
import { validate } from '../validators/validate';

const router = Router();
const analytics = new AnalyticsService();
const github = new GithubService();
const profile = new ProfileService();

router.post(
  '/visit',
  ...validate(visitRules),
  asyncHandler(async (request, response) => {
    await analytics.track(request.body.path, request.body.language);
    response.status(204).send();
  }),
);

router.get(
  '/stats',
  authMiddleware,
  asyncHandler(async (_request, response) => {
    response.json({ status: 'success', data: await analytics.stats() });
  }),
);

router.get(
  '/github',
  asyncHandler(async (_request, response) => {
    const { githubUsername } = await profile.get();
    if (!githubUsername) throw notFound('GitHub username');
    response.json({ status: 'success', data: await github.summary(githubUsername) });
  }),
);

export default router;
