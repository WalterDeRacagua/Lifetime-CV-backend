import { Column, Entity } from 'typeorm';
import { BaseContent, Translations } from './base.entity';

export const SKILL_CATEGORIES = ['Frontend', 'Backend', 'Database', 'DevOps', 'AI', 'Personal'] as const;

@Entity('skills')
export class Skill extends BaseContent {
  @Column()
  name!: string;

  @Column()
  category!: string;

  // De 0 a 5. En la categoría Personal no se muestra
  @Column({ default: 0 })
  level!: number;

  @Column({ default: 0 })
  years!: number;

  // Dónde se ha usado: «Universidad, Digital55»
  @Column({ type: 'varchar', nullable: true })
  usedIn!: string | null;

  // Solo en la categoría Personal: nombre del dibujo de la tarjeta y frase que lo demuestra
  @Column({ type: 'varchar', nullable: true })
  icon!: string | null;

  @Column({ type: 'text', nullable: true })
  example!: string | null;

  @Column({ type: 'varchar', nullable: true })
  iconUrl!: string | null;

  @Column({ type: 'simple-json', nullable: true })
  translations!: Translations | null;
}
