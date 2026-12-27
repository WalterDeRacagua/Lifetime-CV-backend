import { Column, CreateDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

/** El texto principal está en español; aquí van las versiones en el resto de idiomas. */
export type Translations = Partial<Record<'en' | 'fr' | 'de', Record<string, string>>>;

export abstract class BaseContent {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ default: 0 })
  order!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
