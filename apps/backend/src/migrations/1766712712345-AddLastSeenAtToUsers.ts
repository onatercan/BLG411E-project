import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddLastSeenAtToUsers1766712712345 implements MigrationInterface {
  name = 'AddLastSeenAtToUsers1766712712345';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "lastSeenAt" TIMESTAMP WITH TIME ZONE`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "lastSeenAt"`);
  }
}
