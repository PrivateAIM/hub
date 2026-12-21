/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */
import { usePermissionCheck } from '@authup/client-web-kit';
import { useFieldValidation } from '@ilingo/validup-vue';
import { useServerIssues } from '@authup/client-web-components';
import { useValidup } from '@validup/vue';
import type { Severity } from '@validup/vue';
import { VCAlert } from '@vuecs/elements';
import {
    VCFormGroup,
    VCFormInput,
    VCFormSection,
    VCFormTextarea,
} from '@vuecs/forms';
import {
    computed,
    defineComponent,
    h,
    onMounted,
    reactive,
    ref,
    watch,
} from 'vue';
import type {
    PropType,
} from 'vue';

import type { MasterImage, Node, Project } from '@privateaim/core-kit';
import { DomainType, ProjectValidator } from '@privateaim/core-kit';
import { PermissionName, ValidatorGroup, generateName } from '@privateaim/kit';
import { useUpdatedAt } from '../../composables';
import type {
    ListFooterSlotProps,
    ListHeaderSlotProps,
    ListItemSlotProps,
    ListProps,
} from '../../core';
import {
    EntityListSlotName,
    buildFormSubmit,
    createEntityManager,
    defineEntityManagerEvents,
    initFormAttributesFromSource,
    injectCoreHTTPClient,
    renderEntityAssignAction,
    wrapFnWithBusyState,
} from '../../core';
import { FMasterImagePicker } from '../master-image';
import FNodes from '../node/FNodes';
import { FProjectNodeAssignAction } from '../project-node';
import { FPagination, FSearch } from '../utility';

const FProjectForm = defineComponent({
    props: {
        entity: {
            type: Object as PropType<Project>,
            default: undefined,
        },
    },
    emits: defineEntityManagerEvents<Project>(),
    setup(props, setup) {
        const apiClient = injectCoreHTTPClient();
        const busy = ref(false);
        const form = reactive({
            name: '',
            displayName: '',
            description: '',
            masterImageId: '',
        });

        const nodeIds = ref<string[]>([]);

        // Attaching a node changes the project's composition: the server
        // requires PROJECT_UPDATE for it, on create as well as on edit.
        const canAssignNodes = usePermissionCheck({ name: PermissionName.PROJECT_UPDATE });

        const manager = createEntityManager({
            type: `${DomainType.PROJECT}`,
            setup,
            props,
            onFailed: (error) => showServerIssues(error),
        });

        const $v = useValidup(
            new ProjectValidator(),
            form,
            { group: computed(() => (manager.data.value ? ValidatorGroup.UPDATE : ValidatorGroup.CREATE)) },
        );

        const showServerIssues = useServerIssues($v);

        const nameValidation = useFieldValidation($v.fields.name);
        const displayNameValidation = useFieldValidation($v.fields.displayName);
        const descriptionValidation = useFieldValidation($v.fields.description);

        const toSeverity = (input: Severity) => (input === 'error' || input === 'warning' ? input : undefined);

        const initFromProperties = () => {
            if (!manager.data.value) {
                return;
            }

            initFormAttributesFromSource(form, manager.data.value);
        };

        initFromProperties();

        // Pre-fill an editable, generated name suggestion when creating a new
        // project. Runs client-side only to avoid SSR hydration mismatches.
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

        const handleMasterImagePicker = (item: MasterImage | null) => {
            if (item) {
                form.masterImageId = item.id;
            } else {
                form.masterImageId = '';
            }
        };

        const submit = wrapFnWithBusyState(busy, async () => {
            if ($v.$invalid.value) {
                return;
            }

            // Normalize the slug like the backend (trim + lowercase) so the
            // validated value is what gets submitted and stored.
            if (form.name) {
                form.name = form.name.trim().toLowerCase();
            }

            const existed = !!manager.data.value;

            await manager.createOrUpdate(form);

            if (!existed && manager.data.value) {
                for (let i = 0; i < nodeIds.value.length; i++) {
                    const nodeId = nodeIds.value[i];

                    if (!nodeId) {
                        continue;
                    }

                    await apiClient.projectNode.create({
                        projectId: manager.data.value.id,
                        nodeId,
                    });
                }
            }
        });

        const toggleNodeIds = (id: string) => {
            const index = nodeIds.value.indexOf(id);

            if (index === -1) {
                nodeIds.value.push(id);
            } else {
                nodeIds.value.splice(index, 1);
            }
        };


        return () => {
            const displayName = h(
                VCFormGroup,
                {
                    label: true,
                    labelContent: 'Display Name',
                    validationMessages: displayNameValidation.messages,
                    validationSeverity: toSeverity(displayNameValidation.severity),
                },
                {
                    default: () => h(VCFormInput, {
                        modelValue: form.displayName == null ? '' : String(form.displayName),
                        'onUpdate:modelValue': (input: string) => {
                            form.displayName = input;
                        },
                    }),
                },
            );

            const name = h(
                VCFormGroup,
                {
                    label: true,
                    labelContent: 'Name',
                    validationMessages: nameValidation.messages,
                    validationSeverity: toSeverity(nameValidation.severity),
                },
                {
                    default: () => h(VCFormInput, {
                        modelValue: form.name == null ? '' : String(form.name),
                        'onUpdate:modelValue': (input: string) => {
                            form.name = input;
                        },
                    }),
                },
            );

            const description = h(
                VCFormGroup,
                {
                    class: 'vc-form-section-full',
                    label: true,
                    labelContent: 'Description',
                    validationMessages: descriptionValidation.messages,
                    validationSeverity: toSeverity(descriptionValidation.severity),
                },
                {
                    default: () => h(VCFormTextarea, {
                        modelValue: $v.fields.description.$model.value == null ? '' : String($v.fields.description.$model.value),
                        'onUpdate:modelValue': (input: string) => {
                            $v.fields.description.$model.value = input;
                        },
                        rows: 4,
                    }),
                },
            );

            const masterImagePicker = h(FMasterImagePicker, {
                class: 'vc-form-section-full',
                entityId: form.masterImageId,
                onResolved(value?: MasterImage) {
                    handleMasterImagePicker(value ?? null);
                },
            });

            const submitNode = buildFormSubmit({
                submit,
                busy: busy.value,
                isEditing: !!manager.data.value,
                invalid: $v.$invalid.value,
            });

            const nodeVNode = canAssignNodes.value ? h('div', [
                h(FNodes, { query: { filters: { hidden: false } } } satisfies ListProps<Node>, {
                    [EntityListSlotName.HEADER]: (props: ListHeaderSlotProps<Node>) => [
                        h('label', 'Nodes'),
                        h(FSearch, {
                            load: props.load,
                            meta: props.meta,
                        }),
                    ],
                    [EntityListSlotName.ITEM]: (props: ListItemSlotProps<Node>) => {
                        const action = manager.data.value ?
                            h(FProjectNodeAssignAction, {
                                key: props.data.id,
                                nodeId: props.data.id,
                                projectId: manager.data.value.id,
                                realmId: manager.data.value.realmId,
                            }) :
                            renderEntityAssignAction({
                                item: nodeIds.value.includes(props.data.id) ? props.data.id : undefined,
                                add: () => toggleNodeIds(props.data.id),
                                drop: () => toggleNodeIds(props.data.id),
                            });

                        return h('div', { class: 'flex flex-row w-full' }, [
                            h('div', [
                                props.data.name,
                                ' ',
                                h('span', { class: 'text-fg-muted' }, `(${props.data.type})`),
                            ]),
                            h('div', { class: 'ms-auto' }, [action]),
                        ]);
                    },
                    [EntityListSlotName.FOOTER]: (props: ListFooterSlotProps<Node>) => h(FPagination, {
                        load: props.load,
                        meta: props.meta,
                    }),
                }),
                h(VCAlert, {
                    color: 'neutral',
                    variant: 'soft',
                    size: 'sm',
                    class: 'mb-3',
                }, () => [
                    'Chose a arbitrary amount of target nodes.',
                ]),
            ]) : h(VCAlert, {
                color: 'neutral',
                variant: 'soft',
                size: 'sm',
                class: 'mb-3',
            }, () => [
                'Assigning nodes requires the project_update permission.',
            ]);

            // `w-full` gives the sections a definite width: each one is its
            // own size container and collapses in a shrink-to-fit parent.
            return h('div', { class: 'flex w-full flex-col gap-6' }, [
                h(VCFormSection, {
                    title: 'General',
                    description: 'Name, description and the master image of the analyses.',
                }, () => [
                    displayName,
                    name,
                    description,
                    masterImagePicker,
                ]),
                h(VCFormSection, {
                    title: 'Nodes',
                    description: 'The nodes taking part in the project.',
                    columns: 1,
                }, () => [nodeVNode]),
                // wrapped: the column would stretch the button to full width
                h('div', [submitNode]),
            ]);
        };
    },
});

export {
    FProjectForm,
};
