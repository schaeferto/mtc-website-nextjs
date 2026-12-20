import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('de', 'en');
  CREATE TABLE "email_templates_locales" (
  	"subject" varchar NOT NULL,
  	"html" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "league_seasons_locales" (
  	"heading" varchar NOT NULL,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "news_locales" (
  	"header" varchar NOT NULL,
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "email_templates_locales" ADD CONSTRAINT "email_templates_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."email_templates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "league_seasons_locales" ADD CONSTRAINT "league_seasons_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."league_seasons"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news_locales" ADD CONSTRAINT "news_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "email_templates_locales_locale_parent_id_unique" ON "email_templates_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "league_seasons_locales_locale_parent_id_unique" ON "league_seasons_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "news_locales_locale_parent_id_unique" ON "news_locales" USING btree ("_locale","_parent_id");
  -- Preserve existing (German) content in the new locale tables
  INSERT INTO "email_templates_locales" ("subject", "html", "_locale", "_parent_id") SELECT "subject", "html", 'de', "id" FROM "email_templates";
  INSERT INTO "league_seasons_locales" ("heading", "caption", "_locale", "_parent_id") SELECT "heading", "caption", 'de', "id" FROM "league_seasons";
  INSERT INTO "news_locales" ("header", "content", "_locale", "_parent_id") SELECT "header", "content", 'de', "id" FROM "news";
  ALTER TABLE "email_templates" DROP COLUMN "subject";
  ALTER TABLE "email_templates" DROP COLUMN "html";
  ALTER TABLE "league_seasons" DROP COLUMN "heading";
  ALTER TABLE "league_seasons" DROP COLUMN "caption";
  ALTER TABLE "news" DROP COLUMN "header";
  ALTER TABLE "news" DROP COLUMN "content";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "email_templates" ADD COLUMN "subject" varchar;
  ALTER TABLE "email_templates" ADD COLUMN "html" varchar;
  ALTER TABLE "league_seasons" ADD COLUMN "heading" varchar;
  ALTER TABLE "league_seasons" ADD COLUMN "caption" varchar;
  ALTER TABLE "news" ADD COLUMN "header" varchar;
  ALTER TABLE "news" ADD COLUMN "content" jsonb;
  UPDATE "email_templates" t SET "subject" = l."subject", "html" = l."html" FROM "email_templates_locales" l WHERE l."_parent_id" = t."id" AND l."_locale" = 'de';
  UPDATE "league_seasons" t SET "heading" = l."heading", "caption" = l."caption" FROM "league_seasons_locales" l WHERE l."_parent_id" = t."id" AND l."_locale" = 'de';
  UPDATE "news" t SET "header" = l."header", "content" = l."content" FROM "news_locales" l WHERE l."_parent_id" = t."id" AND l."_locale" = 'de';
  ALTER TABLE "email_templates" ALTER COLUMN "subject" SET NOT NULL;
  ALTER TABLE "email_templates" ALTER COLUMN "html" SET NOT NULL;
  ALTER TABLE "league_seasons" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "news" ALTER COLUMN "header" SET NOT NULL;
  DROP TABLE "email_templates_locales" CASCADE;
  DROP TABLE "league_seasons_locales" CASCADE;
  DROP TABLE "news_locales" CASCADE;
  DROP TYPE "public"."_locales";`)
}
