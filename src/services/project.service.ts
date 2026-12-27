import { CrudService } from './crud.service';
import { Project } from '../entities/project.entity';

export class ProjectService extends CrudService<Project> {
  constructor() {
    super(Project, 'Project');
  }

  /** Lo que ve cualquiera que visite el CV: los borradores quedan fuera. */
  findPublished(): Promise<Project[]> {
    return this.findAll({ published: true });
  }
}
