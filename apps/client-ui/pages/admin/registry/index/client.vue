<!--
  - Copyright (c) 2021-2025.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { AClientForm } from '@authup/client-web-components';
import { injectHTTPClient } from '@authup/client-web-kit';
import type { Client } from '@authup/core-kit';
import { h, ref } from 'vue';
import { ServiceID } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { definePageMeta, useToast } from '#imports';
import { createError, defineNuxtComponent, navigateTo } from '#app';
import { LayoutKey, LayoutNavigationID } from '~/config/layout';

export default defineNuxtComponent({
    async setup() {
        definePageMeta({
            [LayoutKey.NAVIGATION_ID]: LayoutNavigationID.ADMIN,
            [LayoutKey.REQUIRED_LOGGED_IN]: true,
            [LayoutKey.REQUIRED_PERMISSIONS]: [
                PermissionName.REGISTRY_MANAGE,
            ],
        });

        const toast = useToast();

        const entity = ref<Client | null>(null);

        try {
            const response = await injectHTTPClient().client.getMany({
                filters: { name: ServiceID.REGISTRY },
                fields: ['+secret'],
            });

            const client = response.data.pop();

            if (!client) {
                throw new Error('The client was not found.');
            }

            entity.value = client;
        } catch {
            await navigateTo({ path: '/admin/registry' });

            throw createError({});
        }

        const handleUpdated = (item: Client) => {
            if (entity.value) {
                entity.value = { ...entity.value, ...item };
            }

            toast.show({ variant: 'success', body: 'The client was successfully updated.' });
        };

        return () => h(AClientForm, {
            name: ServiceID.REGISTRY,
            realmId: entity.value?.realmId,
            entity: entity.value ?? undefined,
            onUpdated: (item) => {
                handleUpdated(item);
            },
        });
    },
});
</script>
