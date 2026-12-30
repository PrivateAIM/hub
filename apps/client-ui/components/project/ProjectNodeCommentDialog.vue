<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { FDisplayName, FProjectInForm } from '@privateaim/client-vue';
import type { ProjectNode } from '@privateaim/core-kit';
import { VCIcon } from '@vuecs/icon';
import {
    VCModal,
    VCModalClose,
    VCModalContent,
    VCModalTitle,
} from '@vuecs/overlays';

/**
 * The decision on an incoming project with a comment. It belongs outside of
 * the list: a live change moves or removes the row, and a dialog in it would
 * close with what was typed. For the same reason `entity` is a copy of the
 * row, as the form starts over when its record changes.
 */
defineProps<{ entity: ProjectNode | null }>();

const emit = defineEmits<{
    updated: [entity: ProjectNode],
    failed: [error: Error],
}>();

const open = defineModel<boolean>('open', { default: false });

const handleUpdated = (entity: ProjectNode) => {
    open.value = false;
    emit('updated', entity);
};
</script>
<template>
    <VCModal v-model:open="open">
        <!-- the form holds in-progress approval input: escape and a click
             outside must not discard it. -->
        <VCModalContent
            v-if="entity"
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
                    @failed="emit('failed', $event)"
                />
            </div>
        </VCModalContent>
    </VCModal>
</template>
