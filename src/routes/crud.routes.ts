import { Router } from 'express';
import { ValidationChain } from 'express-validator';
import { CrudController } from '../controllers/crud.controller';
import { BaseContent } from '../entities/base.entity';
import { authMiddleware } from '../middlewares/auth.middleware';
import { reorderRules } from '../validators/content.validator';
import { validate } from '../validators/validate';

/** Lectura pública y escritura solo con sesión. */
export const crudRoutes = <T extends BaseContent>(
  controller: CrudController<T>,
  rules: (partial: boolean) => ValidationChain[],
  router = Router(),
): Router => {
  router.get('/', controller.getAll);
  router.get('/:id', controller.getOne);

  router.post('/', authMiddleware, ...validate(rules(false)), controller.create);
  router.put('/order', authMiddleware, ...validate(reorderRules), controller.reorder);
  router.put('/:id', authMiddleware, ...validate(rules(true)), controller.update);
  router.delete('/:id', authMiddleware, controller.delete);
  return router;
};
