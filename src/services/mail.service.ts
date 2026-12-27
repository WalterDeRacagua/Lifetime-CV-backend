import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { ContactMessage } from '../entities/contact-message.entity';

/** Aviso por correo opcional: sin SMTP configurado, los mensajes se leen solo en el panel. */
export class MailService {
  private readonly transport =
    env.smtp.host && env.smtp.notifyTo
      ? nodemailer.createTransport({
          host: env.smtp.host,
          port: env.smtp.port,
          secure: env.smtp.port === 465,
          auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.password } : undefined,
        })
      : undefined;

  async notifyContact(message: ContactMessage): Promise<void> {
    await this.transport?.sendMail({
      from: env.smtp.from,
      to: env.smtp.notifyTo,
      replyTo: { name: message.name, address: message.email },
      subject: `[Lifetime CV] ${message.subject}`,
      text: `${message.name} <${message.email}>\n\n${message.message}`,
    });
  }
}
