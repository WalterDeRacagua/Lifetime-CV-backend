import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** Visita anónima: página e idioma. No se guarda IP, navegador ni ningún identificador. */
@Entity('visits')
export class Visit {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  path!: string;

  @Column()
  language!: string;

  @Index('IDX_visits_createdAt')
  @CreateDateColumn()
  createdAt!: Date;
}
