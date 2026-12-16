import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateNewsletterSubscribers1797400000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "newsletter_subscribers_status_enum" AS ENUM ('pending', 'confirmed', 'unsubscribed')
    `);
    await queryRunner.query(`
      CREATE TABLE "newsletter_subscribers" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "email" varchar(254) NOT NULL,
        "status" "newsletter_subscribers_status_enum" NOT NULL DEFAULT 'pending',
        "token" varchar(64) NOT NULL,
        "confirmedAt" timestamptz,
        "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
        "updatedAt" timestamptz(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_newsletter_subscribers" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_newsletter_subscribers_email" ON "newsletter_subscribers" ("email")
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_newsletter_subscribers_token" ON "newsletter_subscribers" ("token")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "UQ_newsletter_subscribers_token"`);
    await queryRunner.query(`DROP INDEX "UQ_newsletter_subscribers_email"`);
    await queryRunner.query(`DROP TABLE "newsletter_subscribers"`);
    await queryRunner.query(`DROP TYPE "newsletter_subscribers_status_enum"`);
  }
}
