import 'reflect-metadata';
import bcrypt from 'bcrypt';
import { EntityTarget } from 'typeorm';
import content from './content.json';
import { AppDataSource } from '../config/database';
import { BaseContent } from '../entities/base.entity';
import { Education } from '../entities/education.entity';
import { Experience } from '../entities/experience.entity';
import { Profile } from '../entities/profile.entity';
import { Project } from '../entities/project.entity';
import { Skill } from '../entities/skill.entity';
import { User } from '../entities/user.entity';

/** Se puede repetir sin miedo: solo rellena lo que está vacío y nunca pisa cambios hechos desde el panel. */
const seed = async (): Promise<void> => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 10) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (10 characters or more) in .env before running the seed');
  }

  await AppDataSource.initialize();
  await AppDataSource.transaction(async (manager) => {
    if (await manager.existsBy(User, { email })) {
      console.log(`Admin ${email}: already exists`);
    } else {
      await manager.save(User, { email, password: await bcrypt.hash(password, 12), name: 'Administrator' });
      console.log(`Admin ${email}: created`);
    }
    if (!(await manager.count(Profile))) await manager.save(Profile, { ...content.profile, id: 1 });
    for (const [entity, rows] of [
      [Experience, content.experiences],
      [Project, content.projects],
      [Skill, content.skills],
      [Education, content.education],
    ] as [EntityTarget<BaseContent>, object[]][]) {
      if (await manager.count(entity)) continue;
      await manager.save(
        entity,
        rows.map((row, index) => ({ ...row, order: index + 1 })),
      );
      console.log(`${AppDataSource.getMetadata(entity).name}: ${rows.length} rows`);
    }
  });
};

seed()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => AppDataSource.isInitialized && AppDataSource.destroy());
