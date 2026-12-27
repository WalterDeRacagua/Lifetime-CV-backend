import { env } from '../config/env';
import { HttpError } from '../utils/http-error';

interface GithubRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
}

export interface GithubSummary {
  username: string;
  publicRepos: number;
  repos: { name: string; url: string; description: string | null; language: string | null; stars: number; pushedAt: string }[];
}

const CACHE_MS = 60 * 60 * 1000;

/** Se consulta desde el servidor y se guarda una hora para no agotar el límite de la API de GitHub. */
export class GithubService {
  private cache?: { key: string; expires: number; value: GithubSummary };

  async summary(username: string): Promise<GithubSummary> {
    if (this.cache?.key === username && this.cache.expires > Date.now()) return this.cache.value;

    const [user, repos] = await Promise.all([
      this.request<{ login: string; public_repos: number }>(`/users/${encodeURIComponent(username)}`),
      this.request<GithubRepo[]>(`/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`),
    ]);
    const value: GithubSummary = {
      username: user.login,
      publicRepos: user.public_repos,
      repos: repos
        .filter((repo) => !repo.fork)
        .slice(0, 6)
        .map((repo) => ({
          name: repo.name,
          url: repo.html_url,
          description: repo.description,
          language: repo.language,
          stars: repo.stargazers_count,
          pushedAt: repo.pushed_at,
        })),
    };
    this.cache = { key: username, expires: Date.now() + CACHE_MS, value };
    return value;
  }

  private async request<T>(path: string): Promise<T> {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'lifetime-cv',
        ...(env.github.token && { Authorization: `Bearer ${env.github.token}` }),
      },
      signal: AbortSignal.timeout(8000),
    }).catch(() => undefined);
    if (!response?.ok) throw new HttpError(502, 'GitHub is not available right now');
    return (await response.json()) as T;
  }
}
