import { Column, Entity } from 'typeorm';
import { BaseContent, Translations } from './base.entity';

@Entity('education')
export class Education extends BaseContent {
  @Column()
  title!: string;

  @Column({ type: 'varchar', nullable: true })
  institution!: string | null;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ default: 'degree' })
  kind!: 'degree' | 'certification';

  @Column({ type: 'date', nullable: true })
  startDate!: string | null;

  @Column({ type: 'date', nullable: true })
  endDate!: string | null;

  @Column({ type: 'varchar', nullable: true })
  url!: string | null;

  @Column({ type: 'simple-json', nullable: true })
  translations!: Translations | null;
}
