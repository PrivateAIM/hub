<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import { VCLink } from '@vuecs/link';
import type { ProjectNode } from '@privateaim/core-kit';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';
import { FProjectNodeApprovalCommand } from './FProjectNodeApprovalCommand';
import { toProjectNodeApprovalState } from './helpers';

/**
 * The decision on one incoming project invitation, as one row of buttons:
 * the commands that change its state (a decided invitation offers only the
 * other one), a comment (`comment`, the caller opens the invitation form
 * outside of the list, whose rows move) and a link to the project.
 */
export default defineComponent({
    components: {
        FProjectNodeApprovalCommand,
        VCButton,
        VCIcon,
    },
    props: {
        entity: {
            type: Object as PropType<ProjectNode>,
            required: true,
        },
        busy: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['comment', 'failed', 'updated'],
    setup(props, { emit }) {
        const approvalState = computed(() => toProjectNodeApprovalState(props.entity.approvalStatus));

        const handleUpdated = (data: ProjectNode) => emit('updated', data);
        const handleFailed = (data: Error) => emit('failed', data);

        return {
            VCLink,
            approvalState,
            handleFailed,
            handleUpdated,
        };
    },
});
</script>
<template>
    <div class="flex flex-row flex-wrap items-center justify-end gap-1.5">
        <span
            v-if="approvalState !== 'pending'"
            class="me-1 text-xs font-bold"
            :class="approvalState === 'approved' ? 'text-success-700 dark:text-success-300' : 'text-error-700 dark:text-error-300'"
        >{{ approvalState }}</span>
        <FProjectNodeApprovalCommand
            v-if="approvalState !== 'rejected'"
            :entity-id="entity.id"
            :approval-status="entity.approvalStatus"
            :with-icon="true"
            :element-type="'button'"
            :command="'reject'"
            @updated="handleUpdated"
            @failed="handleFailed"
        />
        <FProjectNodeApprovalCommand
            v-if="approvalState !== 'approved'"
            :entity-id="entity.id"
            :approval-status="entity.approvalStatus"
            :with-icon="true"
            :element-type="'button'"
            :command="'approve'"
            @updated="handleUpdated"
            @failed="handleFailed"
        />
        <VCButton
            size="xs"
            color="neutral"
            variant="outline"
            aria-label="Comment"
            @click.prevent="$emit('comment')"
        >
            <VCIcon name="fa6-solid:comment" />
        </VCButton>
        <VCButton
            :as="VCLink"
            :to="'/projects/' + entity.projectId"
            :disabled="busy"
            size="xs"
            color="neutral"
            aria-label="Open project"
        >
            <VCIcon name="fa6-solid:bars" />
        </VCButton>
    </div>
</template>
