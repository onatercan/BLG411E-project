import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductFields1760549823600 implements MigrationInterface {
  name = 'AddProductFields1760549823600';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Add new columns to product table
    await queryRunner.query(
      `ALTER TABLE "product" ADD "shortDescription" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "salePrice" numeric(10,2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "tags" text NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "specifications" jsonb`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "shippingInfo" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "estimatedDeliveryDays" integer`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "product" DROP COLUMN "estimatedDeliveryDays"`,
    );
    await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "shippingInfo"`);
    await queryRunner.query(
      `ALTER TABLE "product" DROP COLUMN "specifications"`,
    );
    await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "tags"`);
    await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "salePrice"`);
    await queryRunner.query(
      `ALTER TABLE "product" DROP COLUMN "shortDescription"`,
    );
  }
}

