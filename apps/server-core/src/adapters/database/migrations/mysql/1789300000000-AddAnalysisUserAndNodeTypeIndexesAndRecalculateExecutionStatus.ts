import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Index `analyses.user_id` and `nodes.type`, which the query surface filters by.
 *
 * Recalculate `analyses.execution_status` from the statuses of the analysis'
 * nodes, by the rule of `aggregateProcessStatus` (@privateaim/kit): an analysis
 * is `executed` only when all of its nodes are, and `stopped` ranks after every
 * status in progress. The recalculator writes that value on the next change of
 * a node, which a finished analysis never sees. Only rows whose value differs
 * are written, and `updated_at` (the default sort) keeps its value:
 * without the assignment, its ON UPDATE clause would restamp every such row.
 *
 * The recalculation comes first: it can run again if creating the first index
 * fails. MySQL commits each index at once, so after a failure of the second
 * one the first has to be dropped before a new attempt.
 *
 * `down()` drops the indexes and keeps the statuses: the replaced ones are not
 * recorded, and each is a valid status.
 */
export class AddAnalysisUserAndNodeTypeIndexesAndRecalculateExecutionStatus1789300000000 implements MigrationInterface {
    name = 'AddAnalysisUserAndNodeTypeIndexesAndRecalculateExecutionStatus1789300000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        const status = `
            CASE
                WHEN counts.nodes_failed > 0 THEN 'failed'
                WHEN counts.nodes_starting > 0 THEN 'starting'
                WHEN counts.nodes_started > 0 THEN 'started'
                WHEN counts.nodes_stopping > 0 THEN 'stopping'
                WHEN counts.nodes_executing > 0 THEN 'executing'
                WHEN counts.nodes_stopped > 0 THEN 'stopped'
                WHEN counts.nodes_executed = 0 THEN NULL
                WHEN counts.nodes_executed = counts.nodes_total THEN 'executed'
                ELSE 'executing'
            END
        `;

        await queryRunner.query(`
            UPDATE \`analyses\`
            INNER JOIN (
                SELECT
                    \`analyses\`.\`id\`,
                    COUNT(\`analysis_nodes\`.\`id\`) AS nodes_total,
                    COUNT(CASE WHEN \`analysis_nodes\`.\`execution_status\` = 'failed' THEN 1 END) AS nodes_failed,
                    COUNT(CASE WHEN \`analysis_nodes\`.\`execution_status\` = 'starting' THEN 1 END) AS nodes_starting,
                    COUNT(CASE WHEN \`analysis_nodes\`.\`execution_status\` = 'started' THEN 1 END) AS nodes_started,
                    COUNT(CASE WHEN \`analysis_nodes\`.\`execution_status\` = 'stopping' THEN 1 END) AS nodes_stopping,
                    COUNT(CASE WHEN \`analysis_nodes\`.\`execution_status\` = 'executing' THEN 1 END) AS nodes_executing,
                    COUNT(CASE WHEN \`analysis_nodes\`.\`execution_status\` = 'stopped' THEN 1 END) AS nodes_stopped,
                    COUNT(CASE WHEN \`analysis_nodes\`.\`execution_status\` = 'executed' THEN 1 END) AS nodes_executed
                FROM \`analyses\`
                LEFT JOIN \`analysis_nodes\` ON \`analysis_nodes\`.\`analysis_id\` = \`analyses\`.\`id\`
                GROUP BY \`analyses\`.\`id\`
            ) counts ON counts.\`id\` = \`analyses\`.\`id\`
            SET
                \`analyses\`.\`execution_status\` = ${status},
                \`analyses\`.\`updated_at\` = \`analyses\`.\`updated_at\`
            WHERE NOT (\`analyses\`.\`execution_status\` <=> ${status})
        `);
        await queryRunner.query(`
            CREATE INDEX \`IDX_ead6a3f3c5808babebb808ca56\` ON \`analyses\` (\`user_id\`)
        `);
        await queryRunner.query(`
            CREATE INDEX \`IDX_bacf4193653cb8a31012a6de9d\` ON \`nodes\` (\`type\`)
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP INDEX \`IDX_bacf4193653cb8a31012a6de9d\` ON \`nodes\`
        `);
        await queryRunner.query(`
            DROP INDEX \`IDX_ead6a3f3c5808babebb808ca56\` ON \`analyses\`
        `);
    }
}
