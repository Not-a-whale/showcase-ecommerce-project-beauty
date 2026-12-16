import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateContactMessages1797400000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "contact_messages_status_enum" AS ENUM ('new', 'read', 'replied')
    `);
    await queryRunner.query(`
      CREATE TABLE "contact_messages" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" varchar(80) NOT NULL,
        "email" varchar(254) NOT NULL,
        "subject" varchar(120) NOT NULL,
        "message" text NOT NULL,
        "status" "contact_messages_status_enum" NOT NULL DEFAULT 'new',
        "ip" varchar(45),
        "createdAt" timestamptz(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_contact_messages" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_contact_messages_status_createdAt"
        ON "contact_messages" ("status", "createdAt")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_contact_messages_status_createdAt"`);
    await queryRunner.query(`DROP TABLE "contact_messages"`);
    await queryRunner.query(`DROP TYPE "contact_messages_status_enum"`);
  }
}
