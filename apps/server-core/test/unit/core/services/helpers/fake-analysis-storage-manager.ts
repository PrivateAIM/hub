/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Analysis } from '@privateaim/core-kit';
import type {
    AnalysisStorageMangerClearOptions,
    IAnalysisStorageManager,
} from '../../../../../src/core/services/analysis-storage-manager/types.ts';
import { createFullAnalysis } from '../../../../utils/domains/index.ts';

export type FakeStorageClearCall = {
    analysisId: string;
    options?: AnalysisStorageMangerClearOptions;
};

/** Records `clear` calls; analyses in `failOn` make it throw. */
export class FakeAnalysisStorageManager implements Pick<IAnalysisStorageManager, 'clear'> {
    readonly clearCalls: FakeStorageClearCall[] = [];

    readonly failOn = new Set<string>();

    /** Runs inside `clear`, before it resolves: stands in for a write racing the bus round-trip. */
    onClear: ((analysisId: string) => Promise<void>) | undefined;

    async clear(input: string | Analysis, options?: AnalysisStorageMangerClearOptions): Promise<Analysis> {
        const analysisId = typeof input === 'string' ? input : input.id;

        this.clearCalls.push({ analysisId, options });

        await this.onClear?.(analysisId);

        if (this.failOn.has(analysisId)) {
            throw new Error('message bus unavailable');
        }

        return createFullAnalysis({ id: analysisId });
    }
}
