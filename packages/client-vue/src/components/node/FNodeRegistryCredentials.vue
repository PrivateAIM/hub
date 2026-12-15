<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Node } from '@privateaim/core-kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCFormGroup, VCFormInput } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import { useClipboard } from '@vueuse/core';
import {
    type PropType,
    defineComponent,
    onMounted,
    onUnmounted,
    ref,
    watch,
} from 'vue';
import { injectCoreHTTPClient } from '../../core';

export default defineComponent({
    components: {
        VCAlert,
        VCButton,
        VCIcon,
        VCFormGroup,
        VCFormInput,
    },
    props: {
        entity: {
            type: Object as PropType<Node>,
            required: true,
        },
    },
    emits: ['failed'],
    setup(props, { emit }) {
        const httpClient = injectCoreHTTPClient();
        const clipboard = useClipboard();

        const host = ref<string | null>(null);
        const externalName = ref<string | null>(null);
        const accountName = ref<string | null>(null);
        const accountSecret = ref<string | null>(null);
        const revealed = ref(false);
        const busy = ref(false);
        const loaded = ref(false);

        // Monotonic token identifying the most recent load(). The parent reuses
        // this component across node ids, so a slow in-flight request for a
        // previous node must never overwrite the credentials of the node that is
        // shown now — otherwise a node renders another node's registry host
        // (only noticeable when the nodes belong to registries with different
        // hosts). Only the response whose token still matches is applied.
        let loadToken = 0;

        // The robot account is provisioned over the message bus, a moment AFTER
        // the node create/update that assigned the registry project returned —
        // so the first read can come back without credentials. Re-read a few
        // times instead of showing an empty secret until the page is reloaded.
        let retryTimer: ReturnType<typeof setTimeout> | undefined;

        const load = async (attempt = 0) => {
            clearTimeout(retryTimer);

            const token = ++loadToken;
            const nodeId = props.entity.id;

            // Reset so a previous node's credentials never linger while the
            // current one is (re)loaded.
            revealed.value = false;
            host.value = null;
            externalName.value = null;
            accountName.value = null;
            accountSecret.value = null;

            if (!props.entity.registryProjectId) {
                busy.value = false;
                loaded.value = true;

                return;
            }

            busy.value = true;
            loaded.value = false;

            let retrying = false;

            try {
                const credentials = await httpClient.node.getRegistryCredentials(nodeId);

                if (token !== loadToken) {
                    // A newer load() superseded this request — drop the result.
                    return;
                }

                host.value = credentials.host;
                externalName.value = credentials.externalName;
                accountName.value = credentials.accountName;
                accountSecret.value = credentials.accountSecret;

                if (!credentials.accountSecret && attempt < 3) {
                    retrying = true;
                    retryTimer = setTimeout(() => load(attempt + 1), 1500);
                }
            } catch (e) {
                if (token === loadToken) {
                    emit('failed', e);
                }
            } finally {
                if (token === loadToken && !retrying) {
                    busy.value = false;
                    loaded.value = true;
                }
            }
        };

        onMounted(() => load());
        onUnmounted(() => {
            clearTimeout(retryTimer);
            loadToken++;
        });
        watch([() => props.entity.id, () => props.entity.registryProjectId], () => load());

        const copy = (value: string | null) => {
            if (!value) {
                return;
            }

            clipboard.copy(value);
        };

        const toggleReveal = () => {
            revealed.value = !revealed.value;
        };

        return {
            busy,
            loaded,
            host,
            externalName,
            accountName,
            accountSecret,
            revealed,
            copy,
            toggleReveal,
        };
    },
});
</script>
<template>
    <div>
        <h6>Registry Credentials</h6>

        <p>
            These credentials let the node authenticate against the docker registry of its
            registry project (robot account). Keep the secret confidential.
        </p>

        <VCAlert
            v-if="!entity.registryProjectId"
            color="warning"
            variant="soft"
            size="sm"
            class="mb-3"
        >
            The node has no registry project provisioned yet.
        </VCAlert>
        <div
            v-else-if="busy || !loaded"
            class="flex flex-row items-center gap-2"
        >
            <VCIcon
                name="fa6-solid:circle-notch"
                class="animate-spin"
            />
            <span>Loading credentials…</span>
        </div>
        <div
            v-else
            class="flex flex-col gap-2"
        >
            <!-- The copy and reveal actions stay outside each label: a
                 label names its input, and would name it "Host Copy". -->
            <VCFormGroup :label-class="'w-full mb-1'">
                <template #label>
                    Host
                </template>
                <template #default>
                    <div class="flex flex-row items-center gap-1">
                        <VCFormInput
                            class="min-w-0 flex-1"
                            :model-value="host"
                            :readonly="true"
                        />
                        <VCButton
                            size="xs"
                            color="neutral"
                            :disabled="!host"
                            @click.prevent="copy(host)"
                        >
                            <VCIcon name="fa6-solid:copy" /> Copy
                        </VCButton>
                    </div>
                </template>
            </VCFormGroup>

            <VCFormGroup :label-class="'w-full mb-1'">
                <template #label>
                    Project
                </template>
                <template #default>
                    <div class="flex flex-row items-center gap-1">
                        <VCFormInput
                            class="min-w-0 flex-1"
                            :model-value="externalName"
                            :readonly="true"
                        />
                        <VCButton
                            size="xs"
                            color="neutral"
                            :disabled="!externalName"
                            @click.prevent="copy(externalName)"
                        >
                            <VCIcon name="fa6-solid:copy" /> Copy
                        </VCButton>
                    </div>
                </template>
            </VCFormGroup>

            <VCFormGroup :label-class="'w-full mb-1'">
                <template #label>
                    Account Name
                </template>
                <template #default>
                    <div class="flex flex-row items-center gap-1">
                        <VCFormInput
                            class="min-w-0 flex-1"
                            :model-value="accountName"
                            :readonly="true"
                        />
                        <VCButton
                            size="xs"
                            color="neutral"
                            :disabled="!accountName"
                            @click.prevent="copy(accountName)"
                        >
                            <VCIcon name="fa6-solid:copy" /> Copy
                        </VCButton>
                    </div>
                </template>
            </VCFormGroup>

            <VCFormGroup :label-class="'w-full mb-1'">
                <template #label>
                    Secret
                </template>
                <template #default>
                    <div class="flex flex-row items-center gap-1">
                        <VCFormInput
                            class="min-w-0 flex-1"
                            :model-value="accountSecret"
                            :type="revealed ? 'text' : 'password'"
                            :readonly="true"
                        />
                        <VCButton
                            size="xs"
                            color="neutral"
                            @click.prevent="toggleReveal"
                        >
                            <VCIcon :name="revealed ? 'fa6-solid:eye-slash' : 'fa6-solid:eye'" />
                            {{ revealed ? 'Hide' : 'Reveal' }}
                        </VCButton>
                        <VCButton
                            size="xs"
                            color="neutral"
                            :disabled="!accountSecret"
                            @click.prevent="copy(accountSecret)"
                        >
                            <VCIcon name="fa6-solid:copy" /> Copy
                        </VCButton>
                    </div>
                </template>
            </VCFormGroup>
        </div>
    </div>
</template>
