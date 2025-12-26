import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRaffleSystem1766719419278 implements MigrationInterface {
  name = 'AddRaffleSystem1766719419278';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "raffle_entry" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "raffleId" uuid NOT NULL, "userId" uuid NOT NULL, "enteredAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "isWinner" boolean NOT NULL DEFAULT false, "winnerSelectedAt" TIMESTAMP WITH TIME ZONE, "purchasedAt" TIMESTAMP WITH TIME ZONE, "removedFromPool" boolean NOT NULL DEFAULT false, "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_b44663d6fb5a10b340e3a2fb027" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" ADD "isPublic" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(`ALTER TABLE "raffle" ADD "productId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "raffle" ADD "winnerSelectionStartedAt" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`ALTER TABLE "raffle" ADD "currentWinnerId" uuid`);
    await queryRunner.query(
      `ALTER TABLE "raffle" ADD "winnerPurchaseDeadline" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle" ADD CONSTRAINT "FK_eda53bf13b6f469e4ad9e48a180" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle" ADD CONSTRAINT "FK_9237199c8d2516c88d5cdb9a533" FOREIGN KEY ("currentWinnerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle_entry" ADD CONSTRAINT "FK_07341d1d5a6c721ca3970607f36" FOREIGN KEY ("raffleId") REFERENCES "raffle"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle_entry" ADD CONSTRAINT "FK_ac6c928ba0ba2e8154d4dad5f19" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "raffle_entry" DROP CONSTRAINT "FK_ac6c928ba0ba2e8154d4dad5f19"`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle_entry" DROP CONSTRAINT "FK_07341d1d5a6c721ca3970607f36"`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle" DROP CONSTRAINT "FK_9237199c8d2516c88d5cdb9a533"`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle" DROP CONSTRAINT "FK_eda53bf13b6f469e4ad9e48a180"`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle" DROP COLUMN "winnerPurchaseDeadline"`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle" DROP COLUMN "currentWinnerId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "raffle" DROP COLUMN "winnerSelectionStartedAt"`,
    );
    await queryRunner.query(`ALTER TABLE "raffle" DROP COLUMN "productId"`);
    await queryRunner.query(`ALTER TABLE "product" DROP COLUMN "isPublic"`);
    await queryRunner.query(`DROP TABLE "raffle_entry"`);
  }
}
