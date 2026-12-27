import { Request, RequestHandler, Response } from 'express';
import { DeepPartial } from 'typeorm';
import { BaseContent } from '../entities/base.entity';
import { CrudService } from '../services/crud.service';
import { asyncHandler } from '../utils/async-handler';
import { HttpError } from '../utils/http-error';

export const parseId = (request: Request): number => {
  const id = Number(request.params['id']);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new HttpError(400, 'Invalid id');
  return id;
};

export class CrudController<T extends BaseContent> {
  constructor(protected readonly service: CrudService<T>) {}

  getAll: RequestHandler = asyncHandler(async (_request: Request, response: Response) => {
    response.json({ status: 'success', data: await this.service.findAll() });
  });

  getOne: RequestHandler = asyncHandler(async (request: Request, response: Response) => {
    response.json({ status: 'success', data: await this.service.findOne(parseId(request)) });
  });

  create: RequestHandler = asyncHandler(async (request: Request, response: Response) => {
    response.status(201).json({ status: 'success', data: await this.service.create(request.body as DeepPartial<T>) });
  });

  update: RequestHandler = asyncHandler(async (request: Request, response: Response) => {
    response.json({ status: 'success', data: await this.service.update(parseId(request), request.body as DeepPartial<T>) });
  });

  delete: RequestHandler = asyncHandler(async (request: Request, response: Response) => {
    await this.service.delete(parseId(request));
    response.status(204).send();
  });

  reorder: RequestHandler = asyncHandler(async (request: Request, response: Response) => {
    await this.service.reorder(request.body.ids as number[]);
    response.json({ status: 'success', data: await this.service.findAll() });
  });
}
