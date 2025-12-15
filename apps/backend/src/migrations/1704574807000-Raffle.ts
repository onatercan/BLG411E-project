import { MigrationInterface, QueryRunner } from "typeorm";

export class Raffle1704574807000 implements MigrationInterface {
    name = 'Raffle1704574807000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        const badgeExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'badge')`,
        );
        if (!badgeExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "badge" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" text NOT NULL, "xpRequired" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_76b7011c864d4521a14a5196c49" PRIMARY KEY ("id"))`);
        }

        const userBadgeStatusEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_badge_status_enum')`,
        );
        if (!userBadgeStatusEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."user_badge_status_enum" AS ENUM('Unlocked', 'Pending', 'Locked')`);
        }

        const userBadgeExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user_badge')`,
        );
        if (!userBadgeExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "user_badge" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "badgeId" uuid NOT NULL, "status" "public"."user_badge_status_enum" NOT NULL DEFAULT 'Locked', "unlockedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c5db2542e028558c5306c9d7f42" PRIMARY KEY ("id"))`);
        }

        const raffleTypeEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'raffle_type_enum')`,
        );
        if (!raffleTypeEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."raffle_type_enum" AS ENUM('sneaker', 'event')`);
        }

        const raffleRequiredLevelEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'raffle_requiredlevel_enum')`,
        );
        if (!raffleRequiredLevelEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."raffle_requiredlevel_enum" AS ENUM('Hobbyist', 'Enthusiast', 'Sneakerhead')`);
        }

        const raffleStatusEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'raffle_status_enum')`,
        );
        if (!raffleStatusEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."raffle_status_enum" AS ENUM('active', 'upcoming', 'ended')`);
        }

        const raffleExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'raffle')`,
        );
        if (!raffleExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "raffle" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "type" "public"."raffle_type_enum" NOT NULL, "name" character varying NOT NULL, "description" text NOT NULL, "imageUrl" character varying NOT NULL, "entryPrice" numeric(10,2) NOT NULL, "xpReward" integer NOT NULL, "requiredLevel" "public"."raffle_requiredlevel_enum" NOT NULL DEFAULT 'Hobbyist', "releaseDate" TIMESTAMP WITH TIME ZONE, "eventDate" TIMESTAMP WITH TIME ZONE, "location" text, "capacity" integer, "status" "public"."raffle_status_enum" NOT NULL DEFAULT 'active', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f9dee47f552e25482a1f65c282e" PRIMARY KEY ("id"))`);
        }

        const paymentMethodExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'payment_method')`,
        );
        if (!paymentMethodExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "payment_method" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "type" character varying NOT NULL, "last4" character varying NOT NULL, "brand" character varying NOT NULL, "expiryMonth" integer, "expiryYear" integer, "holderName" character varying, "isDefault" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_7744c2b2dd932c9cf42f2b9bc3a" PRIMARY KEY ("id"))`);
        }

        const addressExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'address')`,
        );
        if (!addressExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "address" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "street" character varying NOT NULL, "city" character varying NOT NULL, "state" character varying NOT NULL, "zipCode" character varying NOT NULL, "country" character varying NOT NULL, "label" character varying, "isDefault" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_d92de1f82754668b5f5f5dd4fd5" PRIMARY KEY ("id"))`);
        }

        // Check which table exists: "user" or "users"
        const usersTableExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users')`,
        );
        const userTableExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user')`,
        );
        const userTableName = usersTableExists[0].exists ? 'users' : 'user';
        
        const userColumns = await queryRunner.query(
            `SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = '${userTableName}'`,
        );
        const userColumnNames = userColumns.map((c: any) => c.column_name);

        if (!userColumnNames.includes('xp')) {
            await queryRunner.query(`ALTER TABLE "${userTableName}" ADD "xp" integer NOT NULL DEFAULT '0'`);
        }

        const userLevelEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_level_enum')`,
        );
        if (!userLevelEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."user_level_enum" AS ENUM('Hobbyist', 'Enthusiast', 'Sneakerhead')`);
        }

        if (!userColumnNames.includes('level')) {
            await queryRunner.query(`ALTER TABLE "${userTableName}" ADD "level" "public"."user_level_enum" NOT NULL DEFAULT 'Hobbyist'`);
        }

        const fkUserBadgeUserExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_dc6bb11dce7a0a591b5cae0af25' AND table_name = 'user_badge')`,
        );
        if (!fkUserBadgeUserExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "user_badge" ADD CONSTRAINT "FK_dc6bb11dce7a0a591b5cae0af25" FOREIGN KEY ("userId") REFERENCES "${userTableName}"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }

        const fkUserBadgeBadgeExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_8a49533f303db990198b8c9ddf7' AND table_name = 'user_badge')`,
        );
        if (!fkUserBadgeBadgeExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "user_badge" ADD CONSTRAINT "FK_8a49533f303db990198b8c9ddf7" FOREIGN KEY ("badgeId") REFERENCES "badge"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }

        const fkPaymentMethodUserExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_34a4419ef2010224d7ff600659d' AND table_name = 'payment_method')`,
        );
        if (!fkPaymentMethodUserExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "payment_method" ADD CONSTRAINT "FK_34a4419ef2010224d7ff600659d" FOREIGN KEY ("userId") REFERENCES "${userTableName}"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }

        const fkAddressUserExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_d25f1ea79e282cc8a42bd616aa3' AND table_name = 'address')`,
        );
        if (!fkAddressUserExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "address" ADD CONSTRAINT "FK_d25f1ea79e282cc8a42bd616aa3" FOREIGN KEY ("userId") REFERENCES "${userTableName}"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "address" DROP CONSTRAINT "FK_d25f1ea79e282cc8a42bd616aa3"`);
        await queryRunner.query(`ALTER TABLE "payment_method" DROP CONSTRAINT "FK_34a4419ef2010224d7ff600659d"`);
        await queryRunner.query(`ALTER TABLE "user_badge" DROP CONSTRAINT "FK_8a49533f303db990198b8c9ddf7"`);
        await queryRunner.query(`ALTER TABLE "user_badge" DROP CONSTRAINT "FK_dc6bb11dce7a0a591b5cae0af25"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "level"`);
        await queryRunner.query(`DROP TYPE "public"."user_level_enum"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "xp"`);
        await queryRunner.query(`DROP TABLE "address"`);
        await queryRunner.query(`DROP TABLE "payment_method"`);
        await queryRunner.query(`DROP TABLE "raffle"`);
        await queryRunner.query(`DROP TYPE "public"."raffle_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."raffle_requiredlevel_enum"`);
        await queryRunner.query(`DROP TYPE "public"."raffle_type_enum"`);
        await queryRunner.query(`DROP TABLE "user_badge"`);
        await queryRunner.query(`DROP TYPE "public"."user_badge_status_enum"`);
        await queryRunner.query(`DROP TABLE "badge"`);
    }

}
