import { CrudService } from './crud.service';
import { Education } from '../entities/education.entity';

export class EducationService extends CrudService<Education> {
  constructor() {
    super(Education, 'Education');
  }
}
