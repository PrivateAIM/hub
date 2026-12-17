import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Drop `analysis_node_events`. Nothing ever wrote the table: the events of an
 * analysis and its nodes are found through server-telemetry's
 * `event_references` (#2061).
 *
 * `down()` recreates the table as the preceding migrations left it. The
 * indexes come before the foreign keys, so MySQL adds none of its own.
 */
export class DropAnalysisNodeEvents1789200000000 implements MigrationInterface {
    name = 'DropAnalysisNodeEvents1789200000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE "analysis_node_events"
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "analysis_node_events" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "event_id" uuid,
                "analysis_id" uuid NOT NULL,
                "analysis_realm_id" uuid NOT NULL,
                "node_id" uuid NOT NULL,
                "node_realm_id" uuid NOT NULL,
                CONSTRAINT "PK_526eac9c3957c65840d9af79c10" PRIMARY KEY ("id")
            )
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_cfcb9cfaf829db2cdff5f6c030" ON "analysis_node_events" ("analysis_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_df239b990efca7eedf3e2a9bb5" ON "analysis_node_events" ("node_id")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_3a171e8f9f45a4eb7fbf552f06" ON "analysis_node_events" ("created_at")
        `);
        await queryRunner.query(`
            CREATE INDEX "IDX_e4f41d4112b851de6e97ba8f08" ON "analysis_node_events" ("updated_at")
        `);
        await queryRunner.query(`
            ALTER TABLE "analysis_node_events"
            ADD CONSTRAINT "FK_cfcb9cfaf829db2cdff5f6c0303" FOREIGN KEY ("analysis_id") REFERENCES "analyses"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
        await queryRunner.query(`
            ALTER TABLE "analysis_node_events"
            ADD CONSTRAINT "FK_df239b990efca7eedf3e2a9bb57" FOREIGN KEY ("node_id") REFERENCES "nodes"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    }
}
