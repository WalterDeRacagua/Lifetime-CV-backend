import { Request, RequestHandler, Response } from 'express';
import { CrudController, parseId } from './crud.controller';
import { Project } from '../entities/project.entity';
import { ProjectService } from '../services/project.service';
import { asyncHandler } from '../utils/async-handler';
import { notFound } from '../utils/http-error';

export class ProjectController extends CrudController<Project> {
  constructor(private readonly projects = new ProjectService()) {
    super(projects);
  }

  getPublished: RequestHandler = asyncHandler(async (_request: Request, response: Response) => {
    response.json({ status: 'success', data: await this.projects.findPublished() });
  });

  /** Un borrador responde lo mismo que un proyecto inexistente. */
  getPublishedOne: RequestHandler = asyncHandler(async (request: Request, response: Response) => {
    const project = await this.projects.findOne(parseId(request));
    if (!project.published) throw notFound('Project');
    response.json({ status: 'success', data: project });
  });
}
