import { Router } from 'express';
import { crudRoutes } from './crud.routes';
import { CrudController } from '../controllers/crud.controller';
import { ProjectController } from '../controllers/project.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { EducationService } from '../services/education.service';
import { ExperienceService } from '../services/experience.service';
import { ProfileService } from '../services/profile.service';
import { SkillService } from '../services/skill.service';
import { asyncHandler } from '../utils/async-handler';
import { educationRules, experienceRules, profileRules, projectRules, skillRules } from '../validators/content.validator';
import { validate } from '../validators/validate';

const router = Router();

router.use('/experiences', crudRoutes(new CrudController(new ExperienceService()), experienceRules));
router.use('/skills', crudRoutes(new CrudController(new SkillService()), skillRules));
router.use('/education', crudRoutes(new CrudController(new EducationService()), educationRules));

// Las lecturas públicas de proyectos se registran antes que las genéricas para dejar fuera los borradores
const projects = new ProjectController();
const projectRouter = Router();
projectRouter.get('/', projects.getPublished);
projectRouter.get('/all', authMiddleware, projects.getAll);
projectRouter.get('/:id', projects.getPublishedOne);
router.use('/projects', crudRoutes(projects, projectRules, projectRouter));

const profile = new ProfileService();
router.get(
  '/profile',
  asyncHandler(async (_request, response) => {
    response.json({ status: 'success', data: await profile.get() });
  }),
);
router.put(
  '/profile',
  authMiddleware,
  ...validate(profileRules(true)),
  asyncHandler(async (request, response) => {
    response.json({ status: 'success', data: await profile.update(request.body) });
  }),
);

export default router;
