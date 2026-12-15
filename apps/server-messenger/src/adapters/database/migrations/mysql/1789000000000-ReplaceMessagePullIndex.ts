/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Replaces the pull index (recipient_id, created_at, id) on `messages` with
 * (recipient_id, id): a pull orders and pages by id, a UUIDv7.
 */
export class ReplaceMessagePullIndex1789000000000 implements MigrationInterface {
    name = 'ReplaceMessagePullIndex1789000000000';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE INDEX \`IDX_35770cddf671bac74c8c4c87d2\` ON \`messages\` (\`recipient_id\`, \`id\`)
        `);
        await queryRunner.query(`
            DROP INDEX \`IDX_f4070ef2c27d60b10b2083ffcc\` ON \`messages\`
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE INDEX \`IDX_f4070ef2c27d60b10b2083ffcc\` ON \`messages\` (\`recipient_id\`, \`created_at\`, \`id\`)
        `);
        await queryRunner.query(`
            DROP INDEX \`IDX_35770cddf671bac74c8c4c87d2\` ON \`messages\`
        `);
    }
}
