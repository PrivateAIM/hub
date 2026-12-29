<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import { ARealm } from '@authup/client-web-components';
import { FDisplayName, FMasterImage, FProjectCreator } from '@privateaim/client-vue';
import type { Project } from '@privateaim/core-kit';
import { VCTimeago } from '@vuecs/timeago';

defineProps<{
    entity: Project,
}>();
</script>
<template>
    <section
        aria-label="Details"
        class="rounded-md border border-border bg-bg-elevated text-sm"
    >
        <h2 class="border-b border-border px-3.5 py-3 text-xs font-bold uppercase tracking-wide">
            Details
        </h2>
        <dl
            class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 px-3.5 py-3
                   [&_dd]:break-words [&_dd]:text-right [&_dt]:text-fg-muted"
        >
            <dt>Realm</dt>
            <dd>
                <ARealm :entity-id="entity.realmId">
                    <template #default="scope">
                        <FDisplayName
                            v-if="scope?.data"
                            :name="scope.data.name"
                            :display-name="scope.data.displayName"
                        />
                    </template>
                    <template #error>
                        <span class="text-fg-muted">Not visible</span>
                    </template>
                </ARealm>
            </dd>
            <template v-if="entity.userId || entity.clientId || entity.robotId">
                <dt>Creator</dt>
                <dd>
                    <FProjectCreator :entity="entity">
                        <template #error>
                            <span class="text-fg-muted">Not visible</span>
                        </template>
                    </FProjectCreator>
                </dd>
            </template>
            <template v-if="entity.masterImageId">
                <dt>Image</dt>
                <dd class="font-mono text-xs leading-5">
                    <FMasterImage :entity-id="entity.masterImageId">
                        <template #default="{ data }">
                            <template v-if="data">
                                {{ data.virtualPath || data.name }}
                            </template>
                        </template>
                        <template #error>
                            <span class="font-sans text-sm text-fg-muted">Not visible</span>
                        </template>
                    </FMasterImage>
                </dd>
            </template>
            <dt>Created</dt>
            <dd>
                <VCTimeago :datetime="entity.createdAt" />
            </dd>
            <dt>Updated</dt>
            <dd>
                <VCTimeago :datetime="entity.updatedAt" />
            </dd>
        </dl>
    </section>
</template>
