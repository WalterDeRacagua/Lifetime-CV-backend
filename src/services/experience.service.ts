import { CrudService } from './crud.service';
import { Experience } from '../entities/experience.entity';

export class ExperienceService extends CrudService<Experience> {
  constructor() {
    super(Experience, 'Experience');
  }
}
