<script lang="ts">
import { AClientScopes } from '@authup/client-web-components';
import type { Client, ClientScope } from '@authup/core-kit';
import { FDisplayName } from '@privateaim/client-vue';
import {
    VCFormCheckbox,
    VCFormInput,
} from '@vuecs/forms';
import type { EntityListQueryInput } from '@authup/client-web-kit';
import type { PropType } from 'vue';
import { computed, ref } from 'vue';
import { useRuntimeConfig } from '#app';
import { defineNuxtComponent } from '#imports';

export default defineNuxtComponent({
    components: {
        FDisplayName,
        VCFormInput,
        VCFormCheckbox,
        AClientScopes,
    },
    props: {
        entity: {
            type: Object as PropType<Client>,
            required: true,
        },
    },
    setup(props) {
        const scopes = ref<string[]>([]);
        const redirectUri = ref<string>('');

        const config = useRuntimeConfig();

        const generatedUrl = computed(() => {
            const link = new URL('authorize', config.public.authupUrl);

            link.searchParams.set('client_id', props.entity.id);

            if (scopes.value.length > 0) {
                link.searchParams.set('scope', encodeURIComponent(scopes.value.join(' ')));
            }

            if (redirectUri.value) {
                link.searchParams.set('redirect_uri', encodeURIComponent(redirectUri.value));
            }

            return link.href;
        });

        const toggleScope = (scope: string) => {
            const index = scopes.value.indexOf(scope);

            if (index === -1) {
                scopes.value.push(scope);
            } else {
                scopes.value.splice(index, 1);
            }
        };

        const query : EntityListQueryInput<ClientScope> = {
            filters: { clientId: props.entity.id },
            relations: ['scope'],
        };

        return {
            toggleScope,
            query,
            redirectUri,
            generatedUrl,
            scopes,
        };
    },
});
</script>
<template>
    <div>
        <h6>URL Generator</h6>
        <div class="mb-1">
            Generate an authorize url by picking the scopes it needs to function.
        </div>

        <hr>

        <AClientScopes
            :header="false"
            :query="query"
            :item="{class: ''}"
        >
            <template #item="props">
                <VCFormCheckbox
                    :label="true"
                    :group-class="'inline-flex items-center gap-2'"
                    :model-value="scopes.includes(props.data.scope.name)"
                    @update:model-value="toggleScope(props.data.scope.name)"
                >
                    <template #label="iProps">
                        <label :for="iProps.id">
                            <FDisplayName
                                :name="props.data.scope.name"
                                :display-name="props.data.scope.displayName"
                            />
                        </label>
                    </template>
                </VCFormCheckbox>
            </template>
        </AClientScopes>

        <hr>

        <VCFormGroup>
            <template #label>
                Redirect URL
            </template>
            <template #default>
                <VCFormInput
                    v-model="redirectUri"
                    placeholder="..."
                />
            </template>
        </VCFormGroup>

        <hr>
        <VCFormGroup>
            <template #label>
                Generated URL
            </template>
            <template #default>
                <VCFormInput
                    v-model="generatedUrl"
                    :disabled="true"
                />
            </template>
        </VCFormGroup>
    </div>
</template>
