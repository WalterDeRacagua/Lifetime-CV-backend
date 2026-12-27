import { NextFunction, Request, RequestHandler, Response } from 'express';
import { matchedData, ValidationChain, validationResult } from 'express-validator';

/** Ejecuta las reglas y deja en request.body solo los campos validados: cualquier otro se descarta. */
export const validate = (chains: ValidationChain[]): RequestHandler[] => [
  ...chains,
  (request: Request, response: Response, next: NextFunction): void => {
    const errors = validationResult(request);
    if (!errors.isEmpty()) {
      response.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array().map((error) => ({ field: 'path' in error ? error.path : 'unknown', message: error.msg })),
      });
      return;
    }
    const data = matchedData(request, { locations: ['body'], includeOptionals: true });
    request.body = Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
    next();
  },
];
