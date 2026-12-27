import { Column, Entity } from 'typeorm';
import { BaseContent, Translations } from './base.entity';

@Entity('experiences')
export class Experience extends BaseContent {
  @Column()
  company!: string;

  @Column()
  position!: string;

  // text en lugar de varchar para no limitar la longitud
  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'varchar', nullable: true })
  location!: string | null;

  @Column({ type: 'date' })
  startDate!: string;

  @Column({ type: 'date', nullable: true })
  endDate!: string | null;

  @Column({ default: false })
  isCurrent!: boolean;

  @Column({ type: 'simple-json', nullable: true })
  translations!: Translations | null;
}
