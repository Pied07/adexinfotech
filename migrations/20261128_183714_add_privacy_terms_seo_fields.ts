import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "privacy_seo_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "privacy_seo_description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "terms_seo_title" varchar;
  ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "terms_seo_description" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "privacy_seo_title";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "privacy_seo_description";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "terms_seo_title";
  ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "terms_seo_description";`)
}
