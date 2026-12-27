import { Column, Entity, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { Translations } from './base.entity';

/** Una sola fila (id = 1): la persona dueña del CV. */
@Entity('profile')
export class Profile {
  @PrimaryColumn({ default: 1 })
  id!: number;

  @Column()
  fullName!: string;

  @Column()
  headline!: string;

  @Column({ type: 'text' })
  intro!: string;

  @Column({ type: 'text' })
  about!: string;

  @Column()
  email!: string;

  @Column({ type: 'varchar', nullable: true })
  location!: string | null;

  @Column({ type: 'varchar', nullable: true })
  linkedinUrl!: string | null;

  @Column({ type: 'varchar', nullable: true })
  githubUsername!: string | null;

  @Column({ default: true })
  availableForWork!: boolean;

  @Column({ type: 'simple-json', nullable: true })
  translations!: Translations | null;

  @UpdateDateColumn()
  updatedAt!: Date;
}
