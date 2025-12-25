import { MigrationInterface, QueryRunner } from "typeorm";

export class Raffle1704585607000 implements MigrationInterface {
    name = 'Raffle1704585607000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Check which table exists: "user" or "users"
        const usersTableExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'users')`,
        );
        const userTableExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'user')`,
        );
        const userTableName = usersTableExists[0].exists ? 'users' : 'user';

        // Create enum types if they don't exist
        const usersRolesEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'users_roles_enum')`,
        );
        if (!usersRolesEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."users_roles_enum" AS ENUM('admin', 'customer', 'staff')`);
        }

        const usersStatusEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'users_status_enum')`,
        );
        if (!usersStatusEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."users_status_enum" AS ENUM('active', 'inactive')`);
        }

        const usersLevelEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'users_level_enum')`,
        );
        if (!usersLevelEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."users_level_enum" AS ENUM('Hobbyist', 'Enthusiast', 'Sneakerhead')`);
        }

        // Create users table if it doesn't exist
        if (!usersTableExists[0].exists && !userTableExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "passwordHash" character varying NOT NULL, "passwordChangedAt" TIMESTAMP NOT NULL, "roles" "public"."users_roles_enum" array NOT NULL DEFAULT '{customer}', "status" "public"."users_status_enum" NOT NULL DEFAULT 'active', "xp" integer NOT NULL DEFAULT '0', "level" "public"."users_level_enum" NOT NULL DEFAULT 'Hobbyist', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        }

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

        const reviewExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'review')`,
        );
        if (!reviewExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "review" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "rating" integer NOT NULL, "comment" text, "productId" uuid NOT NULL, "userId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_2e4299a343a81574217255c00ca" PRIMARY KEY ("id"))`);
        }

        const productVariantExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'product_variant')`,
        );
        if (!productVariantExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "product_variant" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "productId" uuid NOT NULL, "sku" character varying NOT NULL, "size" character varying NOT NULL, "color" character varying NOT NULL, "stockQuantity" integer NOT NULL DEFAULT '0', "priceModifier" numeric(10,2) NOT NULL DEFAULT '0', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_1ab69c9935c61f7c70791ae0a9f" PRIMARY KEY ("id"))`);
        }

        const productExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'product')`,
        );
        if (!productExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "product" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "shortDescription" text, "description" text NOT NULL, "price" numeric(10,2) NOT NULL, "salePrice" numeric(10,2), "images" text NOT NULL DEFAULT '', "category" character varying, "tags" text NOT NULL DEFAULT '', "specifications" jsonb, "stock" integer NOT NULL DEFAULT '0', "shippingInfo" text, "estimatedDeliveryDays" integer, "averageRating" numeric(3,2) NOT NULL DEFAULT '0', "totalReviews" integer NOT NULL DEFAULT '0', "sellerId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_bebc9158e480b949565b4dc7a82" PRIMARY KEY ("id"))`);
        }

        const sellerExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'seller')`,
        );
        if (!sellerExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "seller" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "email" character varying NOT NULL, "rating" numeric(3,2) NOT NULL DEFAULT '0', "description" text, "totalReviews" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_36445a9c6e794945a4a4a8d3c9d" PRIMARY KEY ("id"))`);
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

        const orderItemExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'order_item')`,
        );
        if (!orderItemExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "order_item" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "orderId" uuid NOT NULL, "productVariantId" uuid, "productName" character varying NOT NULL, "quantity" integer NOT NULL, "price" numeric(10,2) NOT NULL, CONSTRAINT "PK_d01158fe15b1ead5c26fd7f4e90" PRIMARY KEY ("id"))`);
        }

        const orderStatusEnumExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'order_status_enum')`,
        );
        if (!orderStatusEnumExists[0].exists) {
            await queryRunner.query(`CREATE TYPE "public"."order_status_enum" AS ENUM('PENDING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED')`);
        }

        const orderExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'order')`,
        );
        if (!orderExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "order" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid, "status" "public"."order_status_enum" NOT NULL DEFAULT 'PENDING_PAYMENT', "totalAmount" numeric(10,2) NOT NULL, "shippingAddress" jsonb NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_1031171c13130102495201e3e20" PRIMARY KEY ("id"))`);
        }

        const addressExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'address')`,
        );
        if (!addressExists[0].exists) {
            await queryRunner.query(`CREATE TABLE "address" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "street" character varying NOT NULL, "city" character varying NOT NULL, "state" character varying NOT NULL, "zipCode" character varying NOT NULL, "country" character varying NOT NULL, "label" character varying, "isDefault" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_d92de1f82754668b5f5f5dd4fd5" PRIMARY KEY ("id"))`);
        }

        // Add foreign keys if they don't exist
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

        const fkReviewProductExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_2a11d3c0ea1b2b5b1790f762b9a' AND table_name = 'review')`,
        );
        if (!fkReviewProductExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "review" ADD CONSTRAINT "FK_2a11d3c0ea1b2b5b1790f762b9a" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        }

        const fkReviewUserExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_1337f93918c70837d3cea105d39' AND table_name = 'review')`,
        );
        if (!fkReviewUserExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "review" ADD CONSTRAINT "FK_1337f93918c70837d3cea105d39" FOREIGN KEY ("userId") REFERENCES "${userTableName}"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }

        const fkProductVariantProductExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_6e420052844edf3a5506d863ce6' AND table_name = 'product_variant')`,
        );
        if (!fkProductVariantProductExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "product_variant" ADD CONSTRAINT "FK_6e420052844edf3a5506d863ce6" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        }

        const fkProductSellerExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_d5cac481d22dacaf4d53f900a3f' AND table_name = 'product')`,
        );
        if (!fkProductSellerExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "product" ADD CONSTRAINT "FK_d5cac481d22dacaf4d53f900a3f" FOREIGN KEY ("sellerId") REFERENCES "seller"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }

        const fkPaymentMethodUserExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_34a4419ef2010224d7ff600659d' AND table_name = 'payment_method')`,
        );
        if (!fkPaymentMethodUserExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "payment_method" ADD CONSTRAINT "FK_34a4419ef2010224d7ff600659d" FOREIGN KEY ("userId") REFERENCES "${userTableName}"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }

        const fkOrderItemOrderExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_646bf9ece6f45dbe41c203e06e0' AND table_name = 'order_item')`,
        );
        if (!fkOrderItemOrderExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "order_item" ADD CONSTRAINT "FK_646bf9ece6f45dbe41c203e06e0" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        }

        const fkOrderItemVariantExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_7e2fe82497aa29798b51511ada4' AND table_name = 'order_item')`,
        );
        if (!fkOrderItemVariantExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "order_item" ADD CONSTRAINT "FK_7e2fe82497aa29798b51511ada4" FOREIGN KEY ("productVariantId") REFERENCES "product_variant"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        }

        const fkOrderUserExists = await queryRunner.query(
            `SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'FK_caabe91507b3379c7ba73637b84' AND table_name = 'order')`,
        );
        if (!fkOrderUserExists[0].exists) {
            await queryRunner.query(`ALTER TABLE "order" ADD CONSTRAINT "FK_caabe91507b3379c7ba73637b84" FOREIGN KEY ("userId") REFERENCES "${userTableName}"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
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
        await queryRunner.query(`ALTER TABLE "order" DROP CONSTRAINT "FK_caabe91507b3379c7ba73637b84"`);
        await queryRunner.query(`ALTER TABLE "order_item" DROP CONSTRAINT "FK_7e2fe82497aa29798b51511ada4"`);
        await queryRunner.query(`ALTER TABLE "order_item" DROP CONSTRAINT "FK_646bf9ece6f45dbe41c203e06e0"`);
        await queryRunner.query(`ALTER TABLE "payment_method" DROP CONSTRAINT "FK_34a4419ef2010224d7ff600659d"`);
        await queryRunner.query(`ALTER TABLE "product" DROP CONSTRAINT "FK_d5cac481d22dacaf4d53f900a3f"`);
        await queryRunner.query(`ALTER TABLE "product_variant" DROP CONSTRAINT "FK_6e420052844edf3a5506d863ce6"`);
        await queryRunner.query(`ALTER TABLE "review" DROP CONSTRAINT "FK_1337f93918c70837d3cea105d39"`);
        await queryRunner.query(`ALTER TABLE "review" DROP CONSTRAINT "FK_2a11d3c0ea1b2b5b1790f762b9a"`);
        await queryRunner.query(`ALTER TABLE "user_badge" DROP CONSTRAINT "FK_8a49533f303db990198b8c9ddf7"`);
        await queryRunner.query(`ALTER TABLE "user_badge" DROP CONSTRAINT "FK_dc6bb11dce7a0a591b5cae0af25"`);
        await queryRunner.query(`DROP TABLE "address"`);
        await queryRunner.query(`DROP TABLE "order"`);
        await queryRunner.query(`DROP TYPE "public"."order_status_enum"`);
        await queryRunner.query(`DROP TABLE "order_item"`);
        await queryRunner.query(`DROP TABLE "payment_method"`);
        await queryRunner.query(`DROP TABLE "raffle"`);
        await queryRunner.query(`DROP TYPE "public"."raffle_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."raffle_requiredlevel_enum"`);
        await queryRunner.query(`DROP TYPE "public"."raffle_type_enum"`);
        await queryRunner.query(`DROP TABLE "seller"`);
        await queryRunner.query(`DROP TABLE "product"`);
        await queryRunner.query(`DROP TABLE "product_variant"`);
        await queryRunner.query(`DROP TABLE "review"`);
        await queryRunner.query(`DROP TABLE "user_badge"`);
        await queryRunner.query(`DROP TYPE "public"."user_badge_status_enum"`);
        await queryRunner.query(`DROP TABLE "badge"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_level_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."users_roles_enum"`);
    }

}
