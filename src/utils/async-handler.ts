import { NextFunction, Request, RequestHandler, Response } from 'express';

/** Express 4 no captura los rechazos de las funciones async: esto los lleva al middleware de errores. */
export const asyncHandler =
  (handler: (request: Request, response: Response) => Promise<void>): RequestHandler =>
  (request: Request, response: Response, next: NextFunction): void => {
    handler(request, response).catch(next);
  };
