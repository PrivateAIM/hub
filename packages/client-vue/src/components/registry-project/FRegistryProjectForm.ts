/*
 * Copyright (c) 2022-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { AFormSubmit, useServerIssues } from '@authup/client-web-components';
import { useFieldValidation } from '@ilingo/validup-vue';
import { useValidup } from '@validup/vue';
import type { Severity } from '@validup/vue';
import type { Registry, RegistryProject } from '@privateaim/core-kit';
import {
    DomainType,
    RegistryProjectType,
    RegistryProjectValidator,
} from '@privateaim/core-kit';
import { ValidatorGroup, createNanoID } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import {
    VCFormGroup,
    VCFormInput,
    VCFormSection,
    VCFormSelect,
} from '@vuecs/forms';
import type { ListItemSlotProps } from '../../core';
import type { PropType, VNodeChild } from 'vue';
import {
    computed,
    defineComponent,
    h,
    reactive,
    ref,
    resolveComponent,
    watch,
} from 'vue';
import { useUpdatedAt } from '../../composables';
import {
    EntityListSlotName,
    createEntityManager,
    initFormAttributesFromSource,
    wrapFnWithBusyState,
} from '../../core';
import RegistryList from '../registry/FRegistries';

export default defineComponent({
    props: {
        entity: {
            type: Object as PropType<RegistryProject>,
            default: undefined,
        },
        registryId: {
            type: String as PropType<Registry['id']>,
            default: undefined,
        },
    },
    emit: ['created', 'updated', 'failed'],
    setup(props, setup) {
        const busy = ref(false);
        const form = reactive({
            externalName: '',
            name: '',
            type: RegistryProjectType.DEFAULT,
            registryId: '',
        });

        const manager = createEntityManager({
            type: `${DomainType.REGISTRY_PROJECT}`,
            setup,
            props,
            onFailed: (error) => showServerIssues(error),
        });

        const $v = useValidup(
            new RegistryProjectValidator(),
            form,
            { group: computed(() => (manager.data.value ? ValidatorGroup.UPDATE : ValidatorGroup.CREATE)) },
        );

        const showServerIssues = useServerIssues($v);

        const nameValidation = useFieldValidation($v.fields.name);
        const externalNameValidation = useFieldValidation($v.fields.externalName);
        const typeValidation = useFieldValidation($v.fields.type);

        const toSeverity = (input: Severity) => (input === 'error' || input === 'warning' ? input : undefined);

        const types = [
            { value: RegistryProjectType.DEFAULT, label: 'Default' },
            { value: RegistryProjectType.NODE, label: 'Node' },
            { value: RegistryProjectType.AGGREGATOR, label: 'Aggregator' },
            { value: RegistryProjectType.INCOMING, label: 'Incoming' },
            { value: RegistryProjectType.OUTGOING, label: 'Outgoing' },
            { value: RegistryProjectType.MASTER_IMAGES, label: 'Master images' },
        ];

        const isRegistryLocked = computed(
            () => !!props.registryId,
        );

        const isExternalNameUnchanged = computed(() => {
            if (!manager.data.value || !manager.data.value.externalName) {
                return true;
            }

            return manager.data.value.externalName === form.externalName;
        });

        const toggleForm = (key: keyof typeof form, id: any) => {
            if (form[key] === id) {
                form[key] = null as any;
            } else {
                form[key] = id;
            }
        };

        const generateAlias = () => {
            form.externalName = createNanoID();
        };

        const resetAlias = () => {
            if (!manager.data.value) {
                return;
            }

            form.externalName = manager.data.value.externalName;
        };

        const initFromProperties = () => {
            if (props.registryId) {
                form.registryId = props.registryId;
            }

            if (typeof manager.data.value === 'undefined') {
                generateAlias();
            }

            initFormAttributesFromSource(form, manager.data.value ?? undefined);
        };

        const updatedAt = useUpdatedAt(props.entity);

        initFromProperties();

        watch(updatedAt, (val, oldValue) => {
            if (val && val !== oldValue) {
                initFromProperties();
            }
        });

        const submit = wrapFnWithBusyState(busy, async () => {
            if ($v.$invalid.value) {
                return;
            }

            await manager.createOrUpdate(form);
        });


        return () => {
            const VCIcon = resolveComponent('VCIcon');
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
            // The explanation sits in the group's hint, so the input is
            // described by it (`aria-describedby`); the actions stay outside,
            // or their labels would be announced as part of the description.
            const externalName = h(
                VCFormGroup,
                {
                    label: true,
                    labelContent: 'External Name',
                    validationMessages: externalNameValidation.messages,
                    validationSeverity: toSeverity(externalNameValidation.severity),
                },
                {
                    default: () => h(VCFormInput, {
                        modelValue: form.externalName == null ? '' : String(form.externalName),
                        'onUpdate:modelValue': (input: string) => {
                            form.externalName = input;
                        },
                    }),
                    hint: () => h(VCAlert, {
                        color: !isExternalNameUnchanged.value ? 'error' : 'info',
                        variant: 'soft',
                        size: 'sm',
                    }, () => (!isExternalNameUnchanged.value ?
                        'Renaming queues an artifact copy and verification. The active namespace changes only after success; the source is retained. Pause registry writers before renaming.' :
                        'Choose an externalName or generate one.'
                    )),
                },
            );

            const externalNameActions = h('div', { class: 'mt-2 mb-3 flex flex-row gap-2' }, [
                h(VCButton, {
                    color: 'neutral',
                    size: 'xs',
                    onClick($event: any) {
                        $event.preventDefault();

                        generateAlias();
                    },
                }, () => [
                    h(VCIcon, { name: 'fa6-solid:wrench', class: 'pe-1' }),
                    'Generate',
                ]),
                h(VCButton, {
                    color: 'neutral',
                    size: 'xs',
                    disabled: isExternalNameUnchanged.value,
                    onClick($event: any) {
                        $event.preventDefault();

                        resetAlias();
                    },
                }, () => [
                    h(VCIcon, { name: 'fa6-solid:rotate-left', class: 'pe-1' }),
                    'Reset',
                ]),
            ]);

            const type = h(
                VCFormGroup,
                {
                    label: true,
                    labelContent: 'Type',
                    validationMessages: typeValidation.messages,
                    validationSeverity: toSeverity(typeValidation.severity),
                },
                {
                    default: () => h(VCFormSelect, {
                        modelValue: form.type,
                        'onUpdate:modelValue': (input: unknown) => {
                            form.type = input as RegistryProjectType;
                        },
                        options: types,
                    }),
                },
            );

            let registry : VNodeChild = null;

            if (!isRegistryLocked.value) {
                registry = h(VCFormSection, {
                    title: 'Registry',
                    description: 'The registry the project belongs to.',
                    columns: 1,
                }, () => [
                    h(RegistryList, {}, {
                        [EntityListSlotName.ITEM_ACTIONS]: (props: ListItemSlotProps<Registry>) => h(VCButton, {
                            disabled: props.busy,
                            size: 'xs',
                            color: form.registryId === props.data.id ? 'warning' : 'neutral',
                            onClick($event: any) {
                                $event.preventDefault();

                                toggleForm('registryId', props.data.id);
                            },
                        }, () => [
                            h(VCIcon, { name: form.registryId === props.data.id ? 'fa6-solid:minus' : 'fa6-solid:plus' }),
                        ]),
                    }),
                ]);
            }

            // The button submits the form natively, so the handler sits on the
            // form alone. `w-full` gives the sections a definite width: each
            // one is its own size container and collapses in a shrink-to-fit
            // parent.
            return h('form', {
                class: 'flex w-full flex-col gap-6',
                onSubmit(event: Event) {
                    event.preventDefault();

                    return submit();
                },
            }, [
                h(VCFormSection, {
                    title: 'General',
                    description: 'Name, type and the namespace in the registry.',
                }, () => [
                    name,
                    type,
                    h('div', { class: 'vc-form-section-full' }, [
                        externalName,
                        externalNameActions,
                    ]),
                ]),
                registry,
                h('div', [
                    h(AFormSubmit, {
                        size: 'xs',
                        isBusy: busy.value,
                        isEditing: !!manager.data.value,
                        isInvalid: $v.$invalid.value,
                    }),
                ]),
            ]);
        };
    },
});
