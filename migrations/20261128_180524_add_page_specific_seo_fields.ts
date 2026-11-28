import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "home_seo_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "home_seo_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "about_seo_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "about_seo_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "services_seo_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "services_seo_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "blog_seo_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "blog_seo_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "contact_seo_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "contact_seo_description" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "home_seo_title";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "home_seo_description";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "about_seo_title";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "about_seo_description";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "services_seo_title";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "services_seo_description";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "blog_seo_title";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "blog_seo_description";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "contact_seo_title";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "contact_seo_description";`)
}
