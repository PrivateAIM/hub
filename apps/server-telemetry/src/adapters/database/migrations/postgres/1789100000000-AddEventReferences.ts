import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Add `event_references`: one row per entity an audit event touches
 * (`ref_type`, `ref_id`), owned by the event (`ON DELETE CASCADE`, so the
 * retention sweep removes them too). Unique per `(event_id, ref_type, ref_id)`;
 * the `(ref_type, ref_id)` and `(ref_id)` indexes serve the lookup by entity. Existing events
 * get no rows.
 */
export class AddEventReferences1789100000000 implements MigrationInterface {
    name = 'AddEventReferences1789100000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "event_references" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "event_id" uuid NOT NULL,
                "ref_type" character varying(64) NOT NULL,
                "ref_id" character varying(64) NOT NULL,
                CONSTRAINT "UQ_526fa351a50f8130c7ddafd5d16" UNIQUE ("event_id", "ref_type", "ref_id"),
                CONSTRAINT "PK_a56250c994fd1a4740fb5222d2f" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_e64f102224c8fe8640532a9858" ON "event_references" ("ref_type", "ref_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_93a4ce36d8da68cf6f04391a62" ON "event_references" ("ref_id")
        `);
        await queryRunner.query(`
            ALTER TABLE "event_references"
            ADD CONSTRAINT "FK_ac9000a600f10e64392b4911120" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "event_references" DROP CONSTRAINT "FK_ac9000a600f10e64392b4911120"
        `);
        await queryRunner.query(`
            DROP INDEX "IDX_93a4ce36d8da68cf6f04391a62"
        `);
        await queryRunner.query(`
            DROP INDEX "IDX_e64f102224c8fe8640532a9858"
        `);
        await queryRunner.query(`
            DROP TABLE "event_references"
        `);
    }
}
