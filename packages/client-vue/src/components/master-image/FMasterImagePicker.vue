<!--
  - Copyright (c) 2025.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { isServerRuntime } from '@authup/client-web-kit';
import type { MasterImage, MasterImageGroup } from '@privateaim/core-kit';
import { DomainType } from '@privateaim/core-kit';
import { IFieldValidation } from '@ilingo/validup-vue';
import { ProcessStatus, TypedContainer } from '@privateaim/kit';
import type { QueryBuildInput } from '@rapiq/core';
import { and, contains, eq } from '@rapiq/core';
import { useValidup } from '@validup/vue';
import { createValidator } from '@validup/zod';
import type { FormOption } from '@vuecs/forms';
import { VCFormGroup, VCFormSelectSearch } from '@vuecs/forms';
import { z } from 'zod';
import {
    type PropType,
    computed,
    defineComponent,
    onMounted,
    reactive,
    ref,
    toRef,
    watch,
} from 'vue';
import { createEntityManager, defineEntityManagerEvents, injectCoreHTTPClient } from '../../core';

class MasterImagePickerValidator extends TypedContainer<{
    groupVirtualPath: string;
    masterImageId: string;
}> {
    protected override initialize() {
        super.initialize();
        this.mount('groupVirtualPath', createValidator(z.string().min(1)));
        this.mount('masterImageId', createValidator(z.string().min(1)));
    }
}

/**
 * Options per search; the server caps a page at 50 as well.
 */
const SEARCH_LIMIT = 50;

/**
 * The options of one remote select. Only the latest search may set them:
 * the select debounces input, but an older, slower response would
 * otherwise overwrite the matches of a newer term.
 */
function useRemoteOptions(load: (term: string) => Promise<FormOption[]>) {
    const options = ref<FormOption[]>([]);
    const busy = ref(false);
    let latest = 0;
    // The current selection: kept in front of every result, so a search
    // that completes after it was pinned cannot drop its label.
    let pinned: FormOption | undefined;

    const withPinned = (list: FormOption[]) => {
        if (!pinned) {
            return list;
        }

        const { value } = pinned;
        const known = list.some((el) => el.value === value);

        return known ? list : [pinned, ...list];
    };

    const search = async (term: string) => {
        latest += 1;

        const request = latest;

        busy.value = true;

        try {
            const next = await load(term);

            if (request === latest) {
                options.value = withPinned(next);
            }
        } catch {
            // A failed search keeps the previous options.
        } finally {
            if (request === latest) {
                busy.value = false;
            }
        }
    };

    /**
     * Drop the options and any search in flight, keeping only `pinned`
     * (the current selection, so the select can show its label).
     */
    const reset = (option?: FormOption) => {
        latest += 1;
        busy.value = false;
        pinned = option;
        options.value = withPinned([]);
    };

    const pin = (option: FormOption) => {
        pinned = option;
        options.value = withPinned(options.value);
    };

    return {
        options,
        busy,
        search,
        reset,
        pin,
    };
}

const toGroupOption = (virtualPath: string) : FormOption => ({ value: virtualPath, label: virtualPath });

const toImageOption = (entity: MasterImage) : FormOption => ({
    value: entity.id,
    label: entity.name,
    // An unbuilt image cannot run an analysis.
    disabled: entity.buildStatus !== ProcessStatus.EXECUTED,
});

export default defineComponent({
    components: {
        IFieldValidation,
        VCFormGroup,
        VCFormSelectSearch,
    },
    props: {
        entityId: { type: String },
        entity: { type: Object as PropType<MasterImage> },
        readonly: {
            type: Boolean,
            default: false,
        },
    },
    emits: { ...defineEntityManagerEvents<MasterImage>() },
    setup(props, setup) {
        const client = injectCoreHTTPClient();
        const entityId = toRef(props, 'entityId');

        const form = reactive({
            groupVirtualPath: '',
            masterImageId: '',
        });

        const groups = useRemoteOptions(async (term) => {
            const query : QueryBuildInput<MasterImageGroup, 3> = {
                sorts: { virtualPath: 'ASC' },
                pagination: { limit: SEARCH_LIMIT },
            };

            if (term.length > 0) {
                query.filters = contains('virtualPath', term);
            }

            const { data } = await client.masterImageGroup.getMany(query);

            return data.map((el) => toGroupOption(el.virtualPath));
        });

        const images = useRemoteOptions(async (term) => {
            const groupFilter = eq('groupVirtualPath', form.groupVirtualPath);
            const query : QueryBuildInput<MasterImage, 3> = {
                filters: term.length > 0 ?
                    and(groupFilter, contains('name', term)) :
                    groupFilter,
                sorts: { name: 'ASC' },
                pagination: { limit: SEARCH_LIMIT },
            };

            const { data } = await client.masterImage.getMany(query);

            return data.map(toImageOption);
        });

        const resolved = ref(false);

        const manager = createEntityManager({
            type: DomainType.MASTER_IMAGE,
            props,
            setup,
            onResolved: (entity) => {
                if (entity) {
                    // Preload the selection's options: it need not be on
                    // the first page of either search.
                    groups.pin(toGroupOption(entity.groupVirtualPath));
                    images.pin(toImageOption(entity));

                    form.groupVirtualPath = entity.groupVirtualPath;
                    form.masterImageId = entity.id;
                } else {
                    form.groupVirtualPath = '';
                    form.masterImageId = '';
                }

                resolved.value = true;

                setup.emit('resolved', entity ?? undefined);
            },
        });

        if (props.entityId) {
            form.masterImageId = props.entityId;
        }

        if (props.entity) {
            form.masterImageId = props.entity.id;
        }

        // Client only: the server render does not await this fetch, so
        // its result would never reach the HTML.
        if (!isServerRuntime()) {
            Promise.resolve().then(() => manager.resolve());
        }

        onMounted(() => groups.search(''));

        const v = useValidup(new MasterImagePickerValidator(), form, { detached: true });

        const isVirtualGroupPathDefined = computed(() => !!form.groupVirtualPath &&
            form.groupVirtualPath.length > 0);

        watch(entityId, (val, oldValue) => {
            if (
                val &&
                val !== oldValue &&
                manager.data.value?.id !== val
            ) {
                manager.resolveByRest({ id: val, reset: true });
            }
        });

        watch(() => form.groupVirtualPath, (val, oldValue) => {
            if (val === oldValue) {
                return;
            }

            const current = manager.data.value;

            images.reset(current && current.groupVirtualPath === val ? toImageOption(current) : undefined);

            if (val) {
                images.search('');
            }
        });

        const selectGroup = (input: unknown) => {
            if (typeof input !== 'string' || input.length === 0) {
                form.masterImageId = '';
                form.groupVirtualPath = '';

                return;
            }

            form.groupVirtualPath = input;

            form.masterImageId = '';
        };

        const selectImage = (input: unknown) => {
            const id = typeof input === 'string' && input.length > 0 ? input : null;

            form.masterImageId = id ?? '';

            manager.data.value = null;

            manager.resolveByRest({ reset: true, id });
        };

        return {
            isVirtualGroupPathDefined,

            groupOptions: groups.options,
            groupsBusy: groups.busy,
            searchGroups: groups.search,

            imageOptions: images.options,
            imagesBusy: images.busy,
            searchImages: images.search,

            selectImage,
            selectGroup,

            v,

            busy: manager.busy,
            data: manager.data,

            resolved,
        };
    },
});
</script>
<template>
    <div class="flex flex-wrap -mx-2">
        <div class="flex-1 basis-0 px-2">
            <IFieldValidation
                v-slot="{ value }"
                :field="v.fields.groupVirtualPath"
            >
                <VCFormGroup :validation="value">
                    <template #label>
                        Group
                        <template v-if="isVirtualGroupPathDefined">
                            <VCIcon
                                name="fa6-solid:check"
                                class="text-success-600"
                            />
                        </template>
                    </template>
                    <template #default>
                        <VCFormSelectSearch
                            :model-value="v.fields.groupVirtualPath.$model.value || undefined"
                            :options="groupOptions"
                            :remote="true"
                            :busy="groupsBusy"
                            :disabled="readonly || busy"
                            placeholder="Search a group..."
                            @update:search="searchGroups"
                            @update:model-value="selectGroup"
                        />
                    </template>
                </VCFormGroup>
            </IFieldValidation>
        </div>
        <div class="flex-1 basis-0 px-2">
            <template v-if="isVirtualGroupPathDefined">
                <IFieldValidation
                    v-slot="{ value }"
                    :field="v.fields.masterImageId"
                >
                    <VCFormGroup :validation="value">
                        <template #label>
                            Image
                            <template v-if="v.fields.masterImageId.$model.value">
                                <VCIcon
                                    name="fa6-solid:check"
                                    class="text-success-600"
                                />
                            </template>
                        </template>
                        <template #default>
                            <VCFormSelectSearch
                                :model-value="v.fields.masterImageId.$model.value || undefined"
                                :options="imageOptions"
                                :remote="true"
                                :busy="imagesBusy"
                                :disabled="readonly || busy"
                                placeholder="Search an image..."
                                @update:search="searchImages"
                                @update:model-value="selectImage"
                            />
                        </template>
                    </VCFormGroup>
                </IFieldValidation>
            </template>
        </div>
    </div>
</template>
