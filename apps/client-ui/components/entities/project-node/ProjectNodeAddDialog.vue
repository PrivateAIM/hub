<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { injectHTTPClient } from '@authup/client-web-kit';
import { injectCoreHTTPClient } from '@privateaim/client-vue';
import { getManyAll } from '@privateaim/core-http-kit';
import type { Project } from '@privateaim/core-kit';
import { NodeType } from '@privateaim/core-kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCFormCheckbox, VCFormInput } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import {
    VCModal,
    VCModalClose,
    VCModalContent,
    VCModalDescription,
    VCModalTitle,
} from '@vuecs/overlays';
import {
    onBeforeUnmount,
    watch,
} from 'vue';
import { useProjectManageCheck } from '../../../composables/entities/project/manage';
import { useProjectNodeCandidates } from '../../../composables/entities/project-node/candidates';
import { injectProjectNodes } from '../../../composables/entities/project/nodes';
import type { ProjectNodeCandidate } from '../../../composables/entities/project-node/types';

/**
 * The button and the dialog to add nodes to a project, for whoever manages it.
 * The dialog may be closed while it adds: the rest is still added, and what
 * failed is there again once it is opened.
 */
const props = defineProps<{ entity: Project }>();

const open = defineModel<boolean>('open', { default: false });

const canManage = useProjectManageCheck(() => props.entity);

const client = injectCoreHTTPClient();
const authupClient = injectHTTPClient();

const { add, revision } = injectProjectNodes();
const {
    busy,
    messages,
    selected,
    toggle,
    waiting,
} = add;

const {
    busy: loading,
    failed: outdated,
    items,
    load,
    matches,
    search,
} = useProjectNodeCandidates({
    client,
    projectId: props.entity.id,
    readRealms: () => getManyAll((pagination) => authupClient.realm.getMany({ sorts: { name: 'ASC' }, pagination })),
});

const refresh = async () => {
    await load();

    if (busy.value || !items.value) {
        return;
    }

    // somebody else added or hid a selected node
    const ids = new Set(items.value.map((item) => item.id));

    selected.value = selected.value.filter((id) => ids.has(id));
};

watch(open, (value) => {
    if (value) {
        search.value = '';
        void refresh();
    } else {
        add.reset();
    }
});

watch(revision, () => {
    if (open.value) {
        void refresh();
    }
});

watch(busy, (value) => {
    if (value || !open.value) {
        return;
    }

    if (messages.value.length === 0) {
        open.value = false;
    } else {
        void refresh();
    }
});

onBeforeUnmount(() => {
    // leaving with the dialog open discards the selection, as closing it does
    if (open.value) {
        add.reset();
    }
});

const handleSubmit = () => {
    if (!busy.value && selected.value.length > 0) {
        void add.submit();
    }
};

const handleOpenFocus = (event: Event) => {
    const input = event.target instanceof HTMLElement && event.target.querySelector<HTMLInputElement>('input[type="search"]');

    // the first control is the close button
    if (!input) {
        return;
    }

    event.preventDefault();
    input.focus();
};

const describeType = (item: ProjectNodeCandidate) => {
    const label = item.type === NodeType.AGGREGATOR ? 'Aggregator' : 'Default';

    return item.realm ? ` · ${label}` : label;
};

const describe = (count: number) => (count === 1 ? '1 node' : `${count} nodes`);
</script>
<template>
    <VCButton
        v-if="canManage"
        size="sm"
        aria-haspopup="dialog"
        @click="open = true"
    >
        <VCIcon name="fa6-solid:plus" /> Add nodes
    </VCButton>
    <VCModal v-model:open="open">
        <VCModalContent
            class="modal-md"
            @open-auto-focus="handleOpenFocus"
        >
            <div class="modal-header">
                <VCModalTitle class="modal-title">
                    Add nodes
                </VCModalTitle>
                <VCModalClose class="btn-close" />
            </div>
            <div class="modal-body flex min-w-0 flex-col gap-3">
                <VCModalDescription class="text-sm text-fg-muted">
                    Each node decides whether it takes part. Aggregators are approved right away.
                </VCModalDescription>
                <div class="flex items-center gap-3">
                    <VCFormInput
                        v-model="search"
                        type="search"
                        class="min-w-0 flex-1"
                        placeholder="Search nodes by name or realm"
                        aria-label="Search nodes"
                    />
                    <span
                        class="whitespace-nowrap text-xs text-fg-muted"
                        aria-live="polite"
                    >{{ selected.length }} selected</span>
                </div>
                <VCAlert
                    v-if="messages.length > 0"
                    color="error"
                    variant="soft"
                    size="sm"
                >
                    <ul>
                        <li
                            v-for="message in messages"
                            :key="message"
                            class="break-words"
                        >
                            {{ message }}
                        </li>
                    </ul>
                </VCAlert>
                <VCAlert
                    v-if="items && outdated"
                    color="warning"
                    variant="soft"
                    size="sm"
                >
                    The nodes could not be loaded again, the list may be outdated.
                    <template #actions>
                        <VCButton
                            size="sm"
                            color="neutral"
                            variant="outline"
                            :disabled="loading"
                            @click="refresh"
                        >
                            Try again
                        </VCButton>
                    </template>
                </VCAlert>
                <ul
                    v-if="matches.length > 0"
                    aria-label="Nodes"
                    class="max-h-[45vh] divide-y divide-border overflow-y-auto rounded-md border border-border"
                >
                    <li
                        v-for="item in matches"
                        :key="item.id"
                        class="px-3 hover:bg-bg-muted"
                    >
                        <VCFormCheckbox
                            :model-value="selected.includes(item.id)"
                            :disabled="busy"
                            :label="true"
                            :theme-class="{ group: 'flex items-center gap-2.5' }"
                            @update:model-value="toggle(item)"
                        >
                            <template #label="{ id }">
                                <label
                                    :for="id"
                                    class="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 py-2 text-sm"
                                >
                                    <span
                                        class="truncate font-bold"
                                        :title="item.name"
                                    >{{ item.name }}</span>
                                    <span class="flex max-w-[55%] flex-none text-xs text-fg-muted">
                                        <span
                                            v-if="item.realm"
                                            class="truncate"
                                            :title="item.realm"
                                        >{{ item.realm }}</span>
                                        <span class="whitespace-pre">{{ describeType(item) }}</span>
                                    </span>
                                </label>
                            </template>
                        </VCFormCheckbox>
                    </li>
                </ul>
                <div
                    v-else
                    role="status"
                    class="rounded-md border border-border px-3 py-6 text-center text-sm text-fg-muted"
                >
                    <template v-if="items">
                        {{ items.length > 0 ? 'No nodes match this search' : 'Every visible node is part of the project' }}
                    </template>
                    <template v-else-if="loading">
                        Loading nodes …
                    </template>
                    <template v-else-if="outdated">
                        <p class="mb-2">
                            The nodes could not be loaded.
                        </p>
                        <VCButton
                            size="sm"
                            color="neutral"
                            variant="outline"
                            @click="refresh"
                        >
                            Try again
                        </VCButton>
                    </template>
                    <template v-else>
                        The nodes are not available.
                    </template>
                </div>
            </div>
            <div class="modal-footer">
                <VCButton
                    size="sm"
                    color="neutral"
                    variant="outline"
                    @click="open = false"
                >
                    {{ busy ? 'Close' : 'Cancel' }}
                </VCButton>
                <!-- not disabled while it adds: that would drop the focus -->
                <VCButton
                    size="sm"
                    :disabled="selected.length === 0"
                    :aria-busy="busy"
                    @click="handleSubmit"
                >
                    <template v-if="busy">
                        Adding {{ describe(waiting) }} …
                    </template>
                    <template v-else>
                        {{ selected.length > 0 ? `Invite ${describe(selected.length)}` : 'Invite nodes' }}
                    </template>
                </VCButton>
            </div>
        </VCModalContent>
    </VCModal>
</template>
