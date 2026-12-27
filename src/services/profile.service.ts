import { AppDataSource } from '../config/database';
import { Profile } from '../entities/profile.entity';
import { notFound } from '../utils/http-error';

export class ProfileService {
  private readonly repository = AppDataSource.getRepository(Profile);

  async get(): Promise<Profile> {
    const profile = await this.repository.findOneBy({ id: 1 });
    if (!profile) throw notFound('Profile');
    return profile;
  }

  async update(data: Partial<Profile>): Promise<Profile> {
    const current = await this.repository.findOneBy({ id: 1 });
    return this.repository.save({ ...current, ...data, id: 1 });
  }
}
