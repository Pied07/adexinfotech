import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "careers" ALTER COLUMN "description" SET DATA TYPE jsonb USING CASE
    WHEN "description" IS NULL THEN NULL
    ELSE jsonb_build_object('root', jsonb_build_object(
      'children', jsonb_build_array(jsonb_build_object(
        'children', jsonb_build_array(jsonb_build_object('detail', 0, 'format', 0, 'mode', 'normal', 'style', '', 'text', "description", 'type', 'text', 'version', 1)),
        'direction', NULL, 'format', '', 'indent', 0, 'type', 'paragraph', 'version', 1
      )),
      'direction', NULL, 'format', '', 'indent', 0, 'type', 'root', 'version', 1
    ))
  END;
  ALTER TABLE "_careers_v" ALTER COLUMN "version_description" SET DATA TYPE jsonb USING CASE
    WHEN "version_description" IS NULL THEN NULL
    ELSE jsonb_build_object('root', jsonb_build_object(
      'children', jsonb_build_array(jsonb_build_object(
        'children', jsonb_build_array(jsonb_build_object('detail', 0, 'format', 0, 'mode', 'normal', 'style', '', 'text', "version_description", 'type', 'text', 'version', 1)),
        'direction', NULL, 'format', '', 'indent', 0, 'type', 'paragraph', 'version', 1
      )),
      'direction', NULL, 'format', '', 'indent', 0, 'type', 'root', 'version', 1
    ))
  END;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "careers" ALTER COLUMN "description" SET DATA TYPE varchar USING "description"::text;
  ALTER TABLE "_careers_v" ALTER COLUMN "version_description" SET DATA TYPE varchar USING "version_description"::text;`)
}
