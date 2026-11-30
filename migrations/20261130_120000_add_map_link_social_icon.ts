import { sql } from '@payloadcms/db-postgres'
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/** Add a map URL to site settings and an optional icon to social links. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings" ADD COLUMN IF NOT EXISTS "map_link" varchar;
    ALTER TABLE "site_settings_social_links" ADD COLUMN IF NOT EXISTS "icon" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings_social_links" DROP COLUMN IF EXISTS "icon";
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "map_link";
  `)
}
