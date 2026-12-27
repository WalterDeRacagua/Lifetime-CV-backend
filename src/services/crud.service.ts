import { DeepPartial, EntityTarget, FindOptionsWhere, Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { BaseContent } from '../entities/base.entity';
import { notFound } from '../utils/http-error';

/** Operaciones comunes a todo el contenido del CV (experiencias, proyectos, habilidades y formación). */
export abstract class CrudService<T extends BaseContent> {
  protected readonly repository: Repository<T>;

  constructor(
    entity: EntityTarget<T>,
    private readonly label: string,
  ) {
    this.repository = AppDataSource.getRepository(entity);
  }

  findAll(where: FindOptionsWhere<T> = {}): Promise<T[]> {
    return this.repository.createQueryBuilder('item').where(where).orderBy('item.order', 'ASC').addOrderBy('item.id', 'ASC').getMany();
  }

  async findOne(id: number): Promise<T> {
    const item = await this.repository.findOneBy({ id } as FindOptionsWhere<T>);
    if (!item) throw notFound(this.label);
    return item;
  }

  create(data: DeepPartial<T>): Promise<T> {
    return this.repository.save(this.repository.create(data));
  }

  async update(id: number, data: DeepPartial<T>): Promise<T> {
    const item = await this.findOne(id);
    return this.repository.save(Object.assign(item, data));
  }

  async delete(id: number): Promise<void> {
    await this.repository.remove(await this.findOne(id));
  }

  /** Guarda el orden recibido: el primer id queda en primer lugar. */
  async reorder(ids: number[]): Promise<void> {
    await this.repository.manager.transaction(async (manager) => {
      for (const [index, id] of ids.entries()) {
        await manager.query(`UPDATE "${this.repository.metadata.tableName}" SET "order" = $1 WHERE "id" = $2`, [index + 1, id]);
      }
    });
  }
}
