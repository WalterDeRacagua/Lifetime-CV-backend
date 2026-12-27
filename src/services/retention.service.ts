import { LessThan } from 'typeorm';
import { AppDataSource } from '../config/database';
import { ContactMessage } from '../entities/contact-message.entity';
import { Session } from '../entities/session.entity';

/** El plazo que promete la página de privacidad. Si lo cambias, cámbialo también allí. */
export const MESSAGE_MONTHS = 12;

/** Borra los mensajes que han cumplido el plazo y las sesiones caducadas. */
export const purgeExpired = async (now = new Date()): Promise<void> => {
  const limit = new Date(now);
  limit.setMonth(limit.getMonth() - MESSAGE_MONTHS);
  await AppDataSource.getRepository(ContactMessage).delete({ createdAt: LessThan(limit) });
  await AppDataSource.getRepository(Session).delete({ expiresAt: LessThan(now) });
};
