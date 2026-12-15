<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { IFieldValidation } from '@ilingo/validup-vue';
import type { Analysis, Project } from '@privateaim/core-kit';
import { AnalysisValidator, DomainType } from '@privateaim/core-kit';
import { ValidatorGroup, generateName } from '@privateaim/kit';
import { useValidup } from '@validup/vue';
import type { QueryBuildInput } from '@rapiq/core';
import type { PropType } from 'vue';
import {
    computed,
    defineComponent,
    onMounted,
    reactive,
    ref,
    watch,
} from 'vue';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCFormGroup, VCFormInput, VCFormTextarea } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import { useUpdatedAt } from '../../composables';
import {
    createEntityManager,
    defineEntityManagerEvents,
    initFormAttributesFromSource,
    wrapFnWithBusyState,
} from '../../core';
import { FProjects } from '../project';
import { FSearch } from '../utility';

export default defineComponent({
    components: {
        FSearch,
        IFieldValidation,
        VCAlert,
        VCButton,
        VCFormInput,
        VCIcon,
        FProjects,
        VCFormGroup,
        VCFormTextarea,
    },
    props: {
        entity: { type: Object as PropType<Analysis> },
        projectId: { type: String as PropType<string | undefined | null> },
        realmId: { type: String },
    },
    emits: defineEntityManagerEvents<Analysis>(),
    setup(props, setup) {
        const busy = ref(false);
        const form = reactive({
            projectId: '',
            name: '',
            displayName: '',
            description: '',
        });

        const proposalQuery = computed<QueryBuildInput<Project, 3>>(() => ({ filters: { ...(props.realmId ? { realmId: props.realmId } : {}) } }));

        const manager = createEntityManager({
            type: DomainType.ANALYSIS,
            setup,
            props,
        });

        const isEditing = computed(() => !!manager.data.value);

        const v = useValidup(
            new AnalysisValidator(),
            form,
            { group: computed(() => (isEditing.value ? ValidatorGroup.UPDATE : ValidatorGroup.CREATE)) },
        );

        if (props.projectId) {
            form.projectId = props.projectId as string;
        }

        const initFromProperties = () => {
            if (!manager.data.value) {
                return;
            }

            initFormAttributesFromSource(form, manager.data.value);
        };

        initFromProperties();

        // Pre-fill an editable, generated name suggestion when creating a new
        // analysis. Runs client-side only to avoid SSR hydration mismatches.
        onMounted(() => {
            if (!props.entity && !form.name) {
                form.name = generateName();
            }
        });

        const updatedAt = useUpdatedAt(props.entity);

        watch(updatedAt, (val, oldVal) => {
            if (!val || val === oldVal) {
                return;
            }

            manager.data.value = props.entity ?? null;

            initFromProperties();
        });

        const add = wrapFnWithBusyState(busy, async () => {
            // Normalize the slug exactly like the backend (trim + lowercase) so
            // the value that was validated is the value that gets submitted and
            // stored.
            if (form.name) {
                form.name = form.name.trim().toLowerCase();
            }

            await manager.createOrUpdate(form);
        });

        const toggle = (key: keyof typeof form, id: any) => {
            if (form[key] === id) {
                form[key] = null as any;
            } else {
                form[key] = id;
            }
        };

        return {
            v,
            form,
            add,
            toggle,
            proposalQuery,
            busy,
            isEditing,
        };
    },
});
</script>
<template>
    <form @submit.prevent="add">
        <div class="flex flex-wrap -mx-2">
            <div class="flex-1 basis-0 px-2">
                <IFieldValidation
                    v-slot="{ value }"
                    :field="v.fields.displayName"
                >
                    <VCFormGroup :validation="value">
                        <template #label>
                            Display Name
                        </template>
                        <VCFormInput
                            :model-value="v.fields.displayName.$model.value ?? ''"
                            @update:model-value="(next: string) => { v.fields.displayName.$model.value = next; }"
                        />
                    </VCFormGroup>
                </IFieldValidation>

                <hr>

                <IFieldValidation
                    v-slot="{ value }"
                    :field="v.fields.name"
                >
                    <VCFormGroup :validation="value">
                        <template #label>
                            Name
                        </template>
                        <VCFormInput
                            :model-value="v.fields.name.$model.value ?? ''"
                            @update:model-value="(next: string) => { v.fields.name.$model.value = next; }"
                        />
                        <template #hint>
                            URL-friendly identifier (letters, numbers, - _ .).
                            A suggestion is filled in automatically — edit it if you like.
                        </template>
                    </VCFormGroup>
                </IFieldValidation>

                <hr>

                <IFieldValidation
                    v-slot="{ value }"
                    :field="v.fields.description"
                >
                    <VCFormGroup :validation="value">
                        <template #label>
                            Description
                        </template>
                        <VCFormTextarea
                            :model-value="v.fields.description.$model.value ?? ''"
                            rows="4"
                            @update:model-value="(next: string) => { v.fields.description.$model.value = next; }"
                        />
                    </VCFormGroup>
                </IFieldValidation>

                <div>
                    <VCButton
                        type="submit"
                        size="xs"
                        color="primary"
                        :disabled="v.$invalid.value || busy"
                        @click.prevent="add"
                    >
                        <template v-if="isEditing">
                            <VCIcon name="fa6-solid:floppy-disk" /> update
                        </template>
                        <template v-else>
                            <VCIcon name="fa6-solid:plus" /> create
                        </template>
                    </VCButton>
                </div>
            </div>
            <div
                v-if="!projectId && !isEditing"
                class="flex-1 basis-0 px-2"
            >
                <FProjects :query="proposalQuery">
                    <template #header="props">
                        <label>Projects</label>

                        <FSearch
                            :load="props.load"
                            :meta="props.meta"
                        />
                    </template>
                    <template #itemActions="props">
                        <VCButton
                            :disabled="props.busy"
                            size="xs"
                            :color="form.projectId !== props.data.id ? 'neutral' : 'warning'"
                            @click.prevent="toggle('projectId', props.data.id)"
                        >
                            <VCIcon :name="form.projectId !== props.data.id ? 'fa6-solid:plus' : 'fa6-solid:minus'" />
                        </VCButton>
                    </template>
                </FProjects>

                <VCAlert
                    v-if="!v.fields.projectId.$model.value"
                    color="warning"
                    variant="soft"
                    size="sm"
                    class="mb-3"
                >
                    Choose a project as base of your analysis
                </VCAlert>
            </div>
        </div>
    </form>
</template>
