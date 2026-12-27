import { body, ValidationChain } from 'express-validator';
import { PROJECT_KINDS } from '../entities/project.entity';
import { SKILL_CATEGORIES } from '../entities/skill.entity';

const LANGUAGES = ['en', 'fr', 'de'];

/** `partial` = actualización: todo es opcional, pero lo que llega se valida igual. */
type Rules = (partial: boolean) => ValidationChain[];

const field = (name: string, partial: boolean): ValidationChain => (partial ? body(name).optional() : body(name));
const nullable = (name: string): ValidationChain => body(name).optional({ values: 'null' });

const text = (name: string, partial: boolean, max = 200): ValidationChain =>
  field(name, partial).isString().trim().isLength({ min: 1, max }).withMessage(`${name} must have between 1 and ${max} characters`);
const optionalText = (name: string, max = 200): ValidationChain => nullable(name).isString().trim().isLength({ max });
const flag = (name: string): ValidationChain => body(name).optional().isBoolean({ strict: true }).withMessage(`${name} must be a boolean`);
const integer = (name: string, min: number, max: number): ValidationChain =>
  body(name).optional().isInt({ min, max }).withMessage(`${name} must be between ${min} and ${max}`).toInt();
const url = (name: string): ValidationChain =>
  nullable(name)
    .isURL({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
    .withMessage(`${name} must start with http:// or https://`);
const date = (chain: ValidationChain): ValidationChain =>
  chain.isISO8601({ strict: true }).withMessage('Date must use the format YYYY-MM-DD').isLength({ min: 10, max: 10 });

/** Solo pasan los idiomas conocidos y los campos traducibles de cada entidad. */
const translations = (fields: string[]): ValidationChain =>
  nullable('translations')
    .isObject()
    .customSanitizer((value: Record<string, Record<string, unknown>>) =>
      Object.fromEntries(
        LANGUAGES.filter((language) => value?.[language] && typeof value[language] === 'object').map((language) => [
          language,
          Object.fromEntries(
            fields
              .map((name) => [name, value[language]?.[name]] as const)
              .filter(([, content]) => typeof content === 'string' && content.trim() !== '')
              .map(([name, content]) => [name, String(content).trim().slice(0, 5000)]),
          ),
        ]),
      ),
    );

export const experienceRules: Rules = (partial) => [
  text('company', partial),
  text('position', partial),
  text('description', partial, 5000),
  optionalText('location'),
  date(field('startDate', partial)),
  date(nullable('endDate')),
  flag('isCurrent'),
  integer('order', 0, 9999),
  translations(['position', 'description']),
];

export const projectRules: Rules = (partial) => [
  text('name', partial),
  body('kind')
    .optional()
    .isIn([...PROJECT_KINDS]),
  text('description', partial, 500),
  optionalText('fullDescription', 5000),
  field('technologies', partial).isArray({ max: 30 }),
  // simple-array separa por comas al guardar
  body('technologies.*').isString().trim().isLength({ min: 1, max: 60 }).not().contains(','),
  url('demoUrl'),
  url('githubUrl'),
  nullable('imageUrls').isArray({ max: 10 }),
  body('imageUrls.*')
    .isString()
    .matches(/^(https?:\/\/\S+|[\w-][\w\-./]*)$/)
    .withMessage('Images must be an http(s) URL or a relative path'),
  flag('featured'),
  flag('published'),
  integer('order', 0, 9999),
  translations(['description', 'fullDescription']),
];

export const skillRules: Rules = (partial) => [
  text('name', partial, 80),
  field('category', partial)
    .isIn([...SKILL_CATEGORIES])
    .withMessage(`category must be one of: ${SKILL_CATEGORIES.join(', ')}`),
  integer('level', 0, 5),
  integer('years', 0, 60),
  optionalText('usedIn'),
  nullable('icon')
    .isString()
    .matches(/^[a-z]{1,30}$/),
  optionalText('example', 300),
  url('iconUrl'),
  integer('order', 0, 9999),
  translations(['name', 'usedIn', 'example']),
];

export const educationRules: Rules = (partial) => [
  text('title', partial),
  optionalText('institution'),
  optionalText('description', 5000),
  body('kind').optional().isIn(['degree', 'certification']),
  date(nullable('startDate')),
  date(nullable('endDate')),
  url('url'),
  integer('order', 0, 9999),
  translations(['title', 'description']),
];

export const profileRules: Rules = (partial) => [
  text('fullName', partial),
  text('headline', partial),
  text('intro', partial, 1000),
  text('about', partial, 5000),
  field('email', partial).isEmail(),
  optionalText('location'),
  url('linkedinUrl'),
  nullable('githubUsername')
    .matches(/^[a-z\d](?:[a-z\d-]{0,38})$/i)
    .withMessage('Invalid GitHub username'),
  flag('availableForWork'),
  translations(['headline', 'intro', 'about']),
];

export const contactRules: ValidationChain[] = [
  text('name', false, 120).isLength({ min: 2 }),
  body('email').isEmail().withMessage('Email must be valid').isLength({ max: 200 }),
  text('subject', false, 200).isLength({ min: 3 }),
  text('message', false, 5000).isLength({ min: 10 }),
];

export const loginRules: ValidationChain[] = [
  body('email').isEmail().withMessage('Email must be valid'),
  body('password').isString().isLength({ min: 1, max: 72 }).withMessage('Password is required'),
];

export const refreshRules: ValidationChain[] = [body('refreshToken').isJWT().withMessage('Refresh token is required')];

export const visitRules: ValidationChain[] = [
  body('path').isIn(['home', 'experiences', 'projects', 'skills', 'contact', 'cv']),
  body('language').isIn(['es', ...LANGUAGES]),
];

export const reorderRules: ValidationChain[] = [body('ids').isArray({ min: 1, max: 500 }), body('ids.*').isInt({ min: 1 }).toInt()];
