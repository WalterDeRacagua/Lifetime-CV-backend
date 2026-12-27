import { MailService } from './mail.service';
import { AppDataSource } from '../config/database';
import { ContactMessage } from '../entities/contact-message.entity';
import { notFound } from '../utils/http-error';

export class ContactMessageService {
  private readonly repository = AppDataSource.getRepository(ContactMessage);
  private readonly mail = new MailService();

  findAll(): Promise<ContactMessage[]> {
    return this.repository.find({ order: { createdAt: 'DESC' } });
  }

  async create(data: Partial<ContactMessage>): Promise<void> {
    const message = await this.repository.save(this.repository.create(data));
    // El mensaje ya está guardado: si falla el correo, no se pierde ni se muestra error al visitante
    this.mail.notifyContact(message).catch((error) => console.error('Contact email failed:', error.message));
  }

  async setRead(id: number, isRead: boolean): Promise<ContactMessage> {
    const message = await this.findOne(id);
    message.isRead = isRead;
    return this.repository.save(message);
  }

  async delete(id: number): Promise<void> {
    await this.repository.remove(await this.findOne(id));
  }

  private async findOne(id: number): Promise<ContactMessage> {
    const message = await this.repository.findOneBy({ id });
    if (!message) throw notFound('Message');
    return message;
  }
}
