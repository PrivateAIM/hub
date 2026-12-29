<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import {
    FAnalysisBucket,
    FAnalysisBucketDownload,
    FAnalysisNodeApprovalCommand,
    resolveAnalysisNodeApprovalState,
} from '@privateaim/client-vue';
import type { AnalysisBucket, AnalysisNode } from '@privateaim/core-kit';
import { AnalysisBucketType } from '@privateaim/core-kit';
import type { QueryBuildInput } from '@rapiq/core';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import { computed } from 'vue';
import { TONE_CLASS } from './helpers';

/**
 * The decision on one request to run an analysis on a node: its code, the
 * commands that change the decision (a decided request offers only the other
 * one) and a link to the analysis. Key it by the row id.
 */
const props = defineProps<{
    entity: AnalysisNode,
}>();

const emit = defineEmits<{
    updated: [],
    failed: [error: Error],
}>();

const state = computed(() => resolveAnalysisNodeApprovalState(props.entity));

const bucketQuery = computed<QueryBuildInput<AnalysisBucket, 3>>(() => ({
    filters: {
        type: AnalysisBucketType.CODE,
        analysisId: props.entity.analysisId,
    },
}));
</script>
<template>
    <div class="flex items-center justify-end gap-1.5 whitespace-nowrap">
        <span
            v-if="state !== 'pending'"
            class="me-1 text-sm font-bold"
            :class="state === 'approved' ? TONE_CLASS.success : TONE_CLASS.error"
        >{{ state === 'approved' ? 'Approved' : 'Rejected' }}</span>
        <FAnalysisNodeApprovalCommand
            v-if="state !== 'rejected'"
            :entity-id="entity.id"
            :approval-status="entity.approvalStatus"
            :analysis-build-status="entity.analysis?.buildStatus"
            :with-icon="true"
            command="reject"
            @updated="emit('updated')"
            @failed="emit('failed', $event)"
        />
        <FAnalysisNodeApprovalCommand
            v-if="state !== 'approved'"
            :entity-id="entity.id"
            :approval-status="entity.approvalStatus"
            :analysis-build-status="entity.analysis?.buildStatus"
            :with-icon="true"
            command="approve"
            @updated="emit('updated')"
            @failed="emit('failed', $event)"
        />
        <FAnalysisBucket :query="bucketQuery">
            <template #default="{ data: bucket }">
                <span
                    v-if="bucket"
                    title="Download the code"
                >
                    <FAnalysisBucketDownload
                        :entity="bucket"
                        :with-icon="true"
                        :with-text="false"
                        aria-label="Download the code"
                        @failed="emit('failed', $event)"
                    />
                </span>
            </template>
            <!-- the code may not be readable, or not exist yet -->
            <template #error>
                <span />
            </template>
        </FAnalysisBucket>
        <VCButton
            :as="VCLink"
            :to="'/analyses/' + entity.analysisId"
            size="xs"
            color="neutral"
            aria-label="Open analysis"
        >
            <VCIcon name="fa6-solid:bars" />
        </VCButton>
    </div>
</template>
