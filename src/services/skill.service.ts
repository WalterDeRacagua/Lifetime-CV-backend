import { CrudService } from './crud.service';
import { Skill } from '../entities/skill.entity';

export class SkillService extends CrudService<Skill> {
  constructor() {
    super(Skill, 'Skill');
  }
}
