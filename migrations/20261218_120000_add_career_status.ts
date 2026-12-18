import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_careers_publication_status" AS ENUM('published', 'unpublished');
    CREATE TYPE "public"."enum__careers_v_version_publication_status" AS ENUM('published', 'unpublished');
    ALTER TABLE "careers" ADD COLUMN "publication_status" "enum_careers_publication_status" DEFAULT 'published' NOT NULL;
    ALTER TABLE "_careers_v" ADD COLUMN "version_publication_status" "enum__careers_v_version_publication_status" DEFAULT 'published';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "careers" DROP COLUMN "publication_status";
    ALTER TABLE "_careers_v" DROP COLUMN "version_publication_status";
    DROP TYPE "public"."enum_careers_publication_status";
    DROP TYPE "public"."enum__careers_v_version_publication_status";
  `)
}
