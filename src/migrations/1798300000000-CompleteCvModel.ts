import { MigrationInterface, QueryRunner } from 'typeorm';

export class CompleteCvModel1798300000000 implements MigrationInterface {
  name = 'CompleteCvModel1798300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "experiences" ADD "translations" text`);
    await queryRunner.query(
      `ALTER TABLE "projects" ADD "fullDescription" text, ADD "kind" character varying NOT NULL DEFAULT 'personal', ADD "published" boolean NOT NULL DEFAULT true, ADD "translations" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "skills" ADD "years" integer NOT NULL DEFAULT '0', ADD "usedIn" character varying, ADD "icon" character varying, ADD "example" text, ADD "translations" text`,
    );
    await queryRunner.query(
      `CREATE TABLE "education" ("id" SERIAL NOT NULL, "order" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "title" character varying NOT NULL, "institution" character varying, "description" text, "kind" character varying NOT NULL DEFAULT 'degree', "startDate" date, "endDate" date, "url" character varying, "translations" text, CONSTRAINT "PK_education" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "profile" ("id" integer NOT NULL DEFAULT '1', "fullName" character varying NOT NULL, "headline" character varying NOT NULL, "intro" text NOT NULL, "about" text NOT NULL, "email" character varying NOT NULL, "location" character varying, "linkedinUrl" character varying, "githubUsername" character varying, "availableForWork" boolean NOT NULL DEFAULT true, "translations" text, "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_profile" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "visits" ("id" SERIAL NOT NULL, "path" character varying NOT NULL, "language" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_visits" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_visits_createdAt" ON "visits" ("createdAt")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "visits"`);
    await queryRunner.query(`DROP TABLE "profile"`);
    await queryRunner.query(`DROP TABLE "education"`);
    await queryRunner.query(
      `ALTER TABLE "skills" DROP COLUMN "translations", DROP COLUMN "example", DROP COLUMN "icon", DROP COLUMN "usedIn", DROP COLUMN "years"`,
    );
    await queryRunner.query(
      `ALTER TABLE "projects" DROP COLUMN "translations", DROP COLUMN "published", DROP COLUMN "kind", DROP COLUMN "fullDescription"`,
    );
    await queryRunner.query(`ALTER TABLE "experiences" DROP COLUMN "translations"`);
  }
}
