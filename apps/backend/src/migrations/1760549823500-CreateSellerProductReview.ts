import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSellerProductReview1760549823500
  implements MigrationInterface
{
  name = 'CreateSellerProductReview1760549823500';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create Seller table
    await queryRunner.query(
      `CREATE TABLE "seller" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "email" character varying NOT NULL, "rating" numeric(3,2) NOT NULL DEFAULT '0', "description" text, "totalReviews" integer NOT NULL DEFAULT '0', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_seller" PRIMARY KEY ("id"))`,
    );

    // Create Product table
    await queryRunner.query(
      `CREATE TABLE "product" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "description" text NOT NULL, "price" numeric(10,2) NOT NULL, "images" text NOT NULL DEFAULT '', "category" character varying, "stock" integer NOT NULL DEFAULT '0', "averageRating" numeric(3,2) NOT NULL DEFAULT '0', "totalReviews" integer NOT NULL DEFAULT '0', "sellerId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_product" PRIMARY KEY ("id"))`,
    );

    // Create Review table
    await queryRunner.query(
      `CREATE TABLE "review" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "rating" integer NOT NULL, "comment" text, "productId" uuid NOT NULL, "userId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_review" PRIMARY KEY ("id"))`,
    );

    // Add foreign keys
    await queryRunner.query(
      `ALTER TABLE "product" ADD CONSTRAINT "FK_product_seller" FOREIGN KEY ("sellerId") REFERENCES "seller"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "review" ADD CONSTRAINT "FK_review_product" FOREIGN KEY ("productId") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "review" ADD CONSTRAINT "FK_review_user" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );

    // Create indexes for better query performance
    await queryRunner.query(
      `CREATE INDEX "IDX_product_sellerId" ON "product" ("sellerId")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_product_category" ON "product" ("category")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_review_productId" ON "review" ("productId")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_review_userId" ON "review" ("userId")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.query(`DROP INDEX "IDX_review_userId"`);
    await queryRunner.query(`DROP INDEX "IDX_review_productId"`);
    await queryRunner.query(`DROP INDEX "IDX_product_category"`);
    await queryRunner.query(`DROP INDEX "IDX_product_sellerId"`);

    // Drop foreign keys
    await queryRunner.query(
      `ALTER TABLE "review" DROP CONSTRAINT "FK_review_user"`,
    );
    await queryRunner.query(
      `ALTER TABLE "review" DROP CONSTRAINT "FK_review_product"`,
    );
    await queryRunner.query(
      `ALTER TABLE "product" DROP CONSTRAINT "FK_product_seller"`,
    );

    // Drop tables
    await queryRunner.query(`DROP TABLE "review"`);
    await queryRunner.query(`DROP TABLE "product"`);
    await queryRunner.query(`DROP TABLE "seller"`);
  }
}

