import { AppDataSource } from '../config/database';
import { ContactMessage } from '../entities/contact-message.entity';
import { Visit } from '../entities/visit.entity';

export interface Stats {
  totalVisits: number;
  visitsLast30Days: number;
  unreadMessages: number;
  byDay: { day: string; visits: number }[];
  byPath: { path: string; visits: number }[];
  byLanguage: { language: string; visits: number }[];
}

export class AnalyticsService {
  private readonly visits = AppDataSource.getRepository(Visit);

  async track(path: string, language: string): Promise<void> {
    await this.visits.insert({ path, language });
  }

  async stats(): Promise<Stats> {
    const since = `"createdAt" >= CURRENT_DATE - 29`;
    const [totalVisits, unreadMessages, byDay, byPath, byLanguage] = await Promise.all([
      this.visits.count(),
      AppDataSource.getRepository(ContactMessage).countBy({ isRead: false }),
      this.visits.query(
        `SELECT to_char(d, 'YYYY-MM-DD') AS day, count(v.id)::int AS visits
           FROM generate_series(CURRENT_DATE - 29, CURRENT_DATE, interval '1 day') d
           LEFT JOIN visits v ON v."createdAt"::date = d::date
          GROUP BY d ORDER BY d`,
      ) as Promise<Stats['byDay']>,
      this.visits.query(`SELECT path, count(*)::int AS visits FROM visits WHERE ${since} GROUP BY path ORDER BY visits DESC`) as Promise<
        Stats['byPath']
      >,
      this.visits.query(
        `SELECT language, count(*)::int AS visits FROM visits WHERE ${since} GROUP BY language ORDER BY visits DESC`,
      ) as Promise<Stats['byLanguage']>,
    ]);
    const visitsLast30Days = byDay.reduce((sum, { visits }) => sum + visits, 0);
    return { totalVisits, visitsLast30Days, unreadMessages, byDay, byPath, byLanguage };
  }
}
