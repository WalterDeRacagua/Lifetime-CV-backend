import { JsonObject } from 'swagger-ui-express';

const secured = [{ bearerAuth: [] }];
const idParam = [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }];

const operation = (tag: string, summary: string, isPrivate = false, extra: JsonObject = {}): JsonObject => ({
  tags: [tag],
  summary,
  ...(isPrivate && { security: secured }),
  responses: { 200: { description: 'OK' }, ...(isPrivate && { 401: { description: 'Authentication required' } }) },
  ...extra,
});

const jsonBody = (example: JsonObject): JsonObject => ({
  requestBody: { required: true, content: { 'application/json': { schema: { type: 'object' }, example } } },
});

const crud = (path: string, tag: string, example: JsonObject): JsonObject => ({
  [`/${path}`]: { get: operation(tag, 'List'), post: operation(tag, 'Create', true, jsonBody(example)) },
  [`/${path}/{id}`]: {
    parameters: idParam,
    get: operation(tag, 'Get one'),
    put: operation(tag, 'Update (only the fields sent)', true, jsonBody(example)),
    delete: operation(tag, 'Delete', true),
  },
  [`/${path}/order`]: { put: operation(tag, 'Reorder', true, jsonBody({ ids: [2, 1] })) },
});

export const openApiDocument: JsonObject = {
  openapi: '3.0.3',
  info: { title: 'Lifetime CV API', version: '1.0.0' },
  servers: [{ url: '/api/v1' }],
  components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
  paths: {
    '/auth/login': { post: operation('Auth', 'Log in', false, jsonBody({ email: 'you@example.com', password: '...' })) },
    '/auth/refresh': { post: operation('Auth', 'New access token, using the session cookie') },
    '/auth/logout': { post: operation('Auth', 'Close the session') },
    '/auth/me': { get: operation('Auth', 'Current user', true) },
    '/profile': {
      get: operation('Profile', 'Get the profile'),
      put: operation('Profile', 'Update the profile', true, jsonBody({ headline: 'Full Stack Developer' })),
    },
    ...crud('experiences', 'Experiences', {
      company: 'Company',
      position: 'Developer',
      description: '...',
      startDate: '2022-01-01',
      isCurrent: true,
      translations: { en: { position: 'Developer', description: '...' } },
    }),
    ...crud('projects', 'Projects', { name: 'Project', description: '...', technologies: ['Angular'], published: true }),
    '/projects/all': { get: operation('Projects', 'List, drafts included', true) },
    ...crud('skills', 'Skills', { name: 'Angular', category: 'Frontend', years: 1, usedIn: 'Digital55' }),
    ...crud('education', 'Education', { title: 'Degree', institution: 'University', kind: 'degree' }),
    '/contact': {
      post: operation(
        'Contact',
        'Send a message',
        false,
        jsonBody({ name: 'Ada', email: 'ada@example.com', subject: 'Hi', message: '...' }),
      ),
      get: operation('Contact', 'List messages', true),
    },
    '/contact/{id}/read': { parameters: idParam, patch: operation('Contact', 'Mark read or unread', true, jsonBody({ isRead: true })) },
    '/contact/{id}': { parameters: idParam, delete: operation('Contact', 'Delete a message', true) },
    '/analytics/visit': { post: operation('Analytics', 'Count an anonymous visit', false, jsonBody({ path: 'home', language: 'es' })) },
    '/analytics/stats': { get: operation('Analytics', 'Visits and unread messages', true) },
    '/analytics/github': { get: operation('Analytics', 'Latest GitHub repositories (cached for one hour)') },
  },
};
