import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';

/** Sesión del panel. Se guarda el hash del token, así que leer la tabla no permite entrar. */
@Entity('sessions')
export class Session {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index('IDX_sessions_tokenHash', { unique: true })
  @Column()
  tokenHash!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE', nullable: false, eager: true })
  user!: User;

  @Column({ type: 'timestamptz' })
  expiresAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;
}
