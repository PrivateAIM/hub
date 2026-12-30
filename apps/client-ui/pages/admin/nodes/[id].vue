<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { usePermissionCheck } from '@authup/client-web-kit';
import { PermissionName } from '@authup/core-kit';
import { createEntityManager } from '@privateaim/client-vue';
import type {
    Node,
} from '@privateaim/core-kit';
import {
    DomainType,
} from '@privateaim/core-kit';
import { VCIcon } from '@vuecs/icon';
import type { NavigationItem } from '@vuecs/navigation';
import { computed, defineComponent } from 'vue';
import {
    useRoute,
    useToast,
} from '#imports';
import { createError, navigateTo } from '#app';

export default defineComponent({
    components: { VCIcon },
    async setup() {
        const toast = useToast();

        const route = useRoute('admin-nodes-id');

        // Must run before the first await — the injection context is only
        // available synchronously in setup().
        // The node's client is a plain authup client, so admins who may manage
        // clients are sent to the full client view. Everyone else — a node admin
        // holding NODE_UPDATE but no CLIENT_* permission — keeps the node-local
        // credential view, which goes through the node API instead.
        // One-of semantics: the checker evaluates the names as a disjunction.
        const canManageClient = usePermissionCheck({
            name: [
                PermissionName.CLIENT_READ,
                PermissionName.CLIENT_UPDATE,
                PermissionName.CLIENT_DELETE,
            ],
        });

        const manager = createEntityManager({
            type: DomainType.NODE,
            props: { entityId: route.params.id as string },
            onFailed(e) {
                if (toast) {
                    toast.show({ variant: 'warning', body: e.message });
                }
            },
            onUpdated() {
                if (toast) {
                    toast.show({ variant: 'success', body: 'The node was successfully updated.' });
                }
            },
        });

        await manager.resolve({
            query: {
                fields: [
                    '+registryId',
                    '+registryProjectId',
                    '+externalName',
                ],
            },
        });

        if (!manager.data.value) {
            await navigateTo({ path: '/admin/nodes' });

            throw createError({});
        }

        const entity = manager.data.value as Node;
        const base = `/admin/nodes/${entity.id}`;

        const tabs = computed<NavigationItem[]>(() => [
            {
                name: '',
                icon: 'fa6-solid:arrow-left',
                url: '/admin/nodes',
            },
            {
                name: 'Overview',
                url: base,
            },
            {
                name: 'Crypto',
                url: `${base}/crypto`,
            },
            {
                name: 'Client',
                url: entity.clientId && canManageClient.value ?
                    `/admin/clients/${entity.clientId}` :
                    `${base}/client`,
            },
            {
                name: 'Registry',
                url: `${base}/registry`,
            },
        ]);

        return {
            tabs,
            entity,
            handleUpdated: manager.updated,
            handleFailed: manager.failed,
        };
    },
});
</script>
<template>
    <div>
        <h1 class="title no-border mb-3">
            <VCIcon name="fa6-solid:server" /> {{ entity.name }} <span class="sub-title">Details</span>
        </h1>

        <VCNavItems
            :data="tabs"
            variant="pills"
        />
        <NuxtPage
            :entity="entity"
            @updated="handleUpdated"
            @failed="handleFailed"
        />
    </div>
</template>
