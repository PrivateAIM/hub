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
import { computed, defineComponent, ref } from 'vue';
import FDisplayName from '../FDisplayName';
import { FProjectInForm } from '../project/FProjectInForm';
import { FProjectNodeApprovalCommand } from './FProjectNodeApprovalCommand';
import { toProjectNodeApprovalState } from './helpers';

/**
 * The decision on one incoming project invitation, as one row of buttons:
 * the commands that change its state (a decided invitation offers only the
 * other one), a comment (opens the invitation form) and a link to the
 * project.
 */
export default defineComponent({
    components: {
        FDisplayName,
        FProjectInForm,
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
    emits: ['failed', 'updated'],
    setup(props, { emit }) {
        const modal = ref(false);
        const toggleModal = () => {
            modal.value = !modal.value;
        };

        const approvalState = computed(() => toProjectNodeApprovalState(props.entity.approvalStatus));

        const handleUpdated = (data: ProjectNode) => emit('updated', data);
        const handleFailed = (data: Error) => emit('failed', data);

        return {
            VCLink,
            approvalState,
            handleFailed,
            handleUpdated,
            modal,
            toggleModal,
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
            @click.prevent="toggleModal"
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
        <VCModal v-model:open="modal">
            <!-- the form holds in-progress approval input: escape and a
                 click outside must not discard it. -->
            <VCModalContent
                class="modal-lg"
                @escape-key-down="(event: Event) => event.preventDefault()"
                @interact-outside="(event: Event) => event.preventDefault()"
            >
                <div class="modal-header">
                    <VCModalTitle class="modal-title">
                        <VCIcon name="fa6-solid:file-import" /> Project
                        <FDisplayName
                            v-if="entity.project"
                            :name="entity.project.name"
                            :display-name="entity.project.displayName"
                        />
                    </VCModalTitle>
                    <VCModalClose class="btn-close" />
                </div>
                <div class="modal-body">
                    <FProjectInForm
                        :entity="entity"
                        @updated="handleUpdated"
                        @failed="handleFailed"
                    />
                </div>
            </VCModalContent>
        </VCModal>
    </div>
</template>
