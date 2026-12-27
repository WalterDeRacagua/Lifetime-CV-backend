import { Router } from 'express';
import { body } from 'express-validator';
import { parseId } from '../controllers/crud.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { contactLimiter } from '../middlewares/rate-limit.middleware';
import { ContactMessageService } from '../services/contact-message.service';
import { asyncHandler } from '../utils/async-handler';
import { contactRules } from '../validators/content.validator';
import { validate } from '../validators/validate';

const router = Router();
const messages = new ContactMessageService();

// Ruta PÚBLICA (formulario de contacto)
router.post(
  '/',
  contactLimiter,
  ...validate(contactRules),
  asyncHandler(async (request, response) => {
    await messages.create(request.body);
    response.status(201).json({ status: 'success', message: 'Message sent successfully' });
  }),
);

// Rutas PRIVADAS (panel admin)
router.use(authMiddleware);

router.get(
  '/',
  asyncHandler(async (_request, response) => {
    response.json({ status: 'success', data: await messages.findAll() });
  }),
);

router.patch(
  '/:id/read',
  ...validate([body('isRead').isBoolean({ strict: true })]),
  asyncHandler(async (request, response) => {
    response.json({ status: 'success', data: await messages.setRead(parseId(request), request.body.isRead) });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (request, response) => {
    await messages.delete(parseId(request));
    response.status(204).send();
  }),
);

export default router;
