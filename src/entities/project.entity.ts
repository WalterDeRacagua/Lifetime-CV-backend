import { Column, Entity } from 'typeorm';
import { BaseContent, Translations } from './base.entity';

export const PROJECT_KINDS = ['work', 'personal', 'university'] as const;

@Entity('projects')
export class Project extends BaseContent {
  @Column()
  name!: string;

  @Column({ default: 'personal' })
  kind!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'text', nullable: true })
  fullDescription!: string | null;

  @Column({ type: 'simple-array' })
  technologies!: string[];

  @Column({ type: 'varchar', nullable: true })
  demoUrl!: string | null;

  @Column({ type: 'varchar', nullable: true })
  githubUrl!: string | null;

  @Column({ type: 'simple-json', nullable: true })
  imageUrls!: string[] | null;

  @Column({ default: false })
  featured!: boolean;

  // Los borradores (published = false) solo se ven en el panel
  @Column({ default: true })
  published!: boolean;

  @Column({ type: 'simple-json', nullable: true })
  translations!: Translations | null;
}
