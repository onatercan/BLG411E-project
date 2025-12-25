import { MigrationInterface, QueryRunner } from 'typeorm';

export class RaffleChanges1764893910541 implements MigrationInterface {
  name = 'RaffleChanges1764893910541';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check which table exists: "user" or "users"
    const usersTableExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users')`,
    );
    const userTableExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user')`,
    );
    const userTableName = usersTableExists[0].exists ? 'users' : 'user';

    const userLevelEnumExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_level_enum')`,
    );
    if (!userLevelEnumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."user_level_enum" AS ENUM('Hobbyist', 'Enthusiast', 'Sneakerhead')`,
      );
    }

    const userColumns = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = '${userTableName}'`,
    );
    const userColumnNames = userColumns.map((c: any) => c.column_name);

    if (!userColumnNames.includes('xp')) {
      await queryRunner.query(
        `ALTER TABLE "${userTableName}" ADD "xp" integer NOT NULL DEFAULT '0'`,
      );
    }

    if (!userColumnNames.includes('level')) {
      await queryRunner.query(
        `ALTER TABLE "${userTableName}" ADD "level" "public"."user_level_enum" NOT NULL DEFAULT 'Hobbyist'`,
      );
    }

    const raffleTypeEnumExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'raffle_type_enum')`,
    );
    if (!raffleTypeEnumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."raffle_type_enum" AS ENUM('sneaker', 'event')`,
      );
    }

    const raffleRequiredLevelEnumExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'raffle_requiredlevel_enum')`,
    );
    if (!raffleRequiredLevelEnumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."raffle_requiredlevel_enum" AS ENUM('Hobbyist', 'Enthusiast', 'Sneakerhead')`,
      );
    }

    const raffleStatusEnumExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'raffle_status_enum')`,
    );
    if (!raffleStatusEnumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."raffle_status_enum" AS ENUM('active', 'upcoming', 'ended')`,
      );
    }

    const raffleExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'raffle')`,
    );
    if (!raffleExists[0].exists) {
      await queryRunner.query(
        `CREATE TABLE "raffle" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "type" "public"."raffle_type_enum" NOT NULL, "name" character varying NOT NULL, "description" text NOT NULL, "imageUrl" character varying NOT NULL, "entryPrice" numeric(10,2) NOT NULL, "xpReward" integer NOT NULL, "requiredLevel" "public"."raffle_requiredlevel_enum" NOT NULL DEFAULT 'Hobbyist', "releaseDate" TIMESTAMP WITH TIME ZONE, "eventDate" TIMESTAMP WITH TIME ZONE, "location" text, "capacity" integer, "status" "public"."raffle_status_enum" NOT NULL DEFAULT 'active', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f9dee47f552e25482a1f65c282e" PRIMARY KEY ("id"))`,
      );
    }

    const badgeExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'badge')`,
    );
    if (!badgeExists[0].exists) {
      await queryRunner.query(
        `CREATE TABLE "badge" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" text NOT NULL, "xpRequired" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_76b7011c864d4521a14a5196c49" PRIMARY KEY ("id"))`,
      );
    }

    const userBadgeStatusEnumExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_badge_status_enum')`,
    );
    if (!userBadgeStatusEnumExists[0].exists) {
      await queryRunner.query(
        `CREATE TYPE "public"."user_badge_status_enum" AS ENUM('Unlocked', 'Pending', 'Locked')`,
      );
    }

    const userBadgeExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_badge')`,
    );
    if (!userBadgeExists[0].exists) {
      await queryRunner.query(
        `CREATE TABLE "user_badge" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "badgeId" uuid NOT NULL, "status" "public"."user_badge_status_enum" NOT NULL DEFAULT 'Locked', "unlockedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c5db2542e028558c5306c9d7f42" PRIMARY KEY ("id"))`,
      );
    }

    const fkUserBadgeUserExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_dc6bb11dce7a0a591b5cae0af25' AND table_name = 'user_badge')`,
    );
    if (!fkUserBadgeUserExists[0].exists) {
      await queryRunner.query(
        `ALTER TABLE "user_badge" ADD CONSTRAINT "FK_dc6bb11dce7a0a591b5cae0af25" FOREIGN KEY ("userId") REFERENCES "${userTableName}"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
      );
    }

    const fkUserBadgeBadgeExists = await queryRunner.query(
      `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_8a49533f303db990198b8c9ddf7' AND table_name = 'user_badge')`,
    );
    if (!fkUserBadgeBadgeExists[0].exists) {
      await queryRunner.query(
        `ALTER TABLE "user_badge" ADD CONSTRAINT "FK_8a49533f303db990198b8c9ddf7" FOREIGN KEY ("badgeId") REFERENCES "badge"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_badge" DROP CONSTRAINT "FK_8a49533f303db990198b8c9ddf7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_badge" DROP CONSTRAINT "FK_dc6bb11dce7a0a591b5cae0af25"`,
    );
    await queryRunner.query(`DROP TABLE "user_badge"`);
    await queryRunner.query(`DROP TYPE "public"."user_badge_status_enum"`);
    await queryRunner.query(`DROP TABLE "badge"`);
    await queryRunner.query(`DROP TABLE "raffle"`);
    await queryRunner.query(`DROP TYPE "public"."raffle_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."raffle_requiredlevel_enum"`);
    await queryRunner.query(`DROP TYPE "public"."raffle_type_enum"`);
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "level"`);
    await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "xp"`);
    await queryRunner.query(`DROP TYPE "public"."user_level_enum"`);
  }
}
