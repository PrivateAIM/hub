/*
 * Copyright (c) 2021-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */
import { AFormRealmPicker, useServerIssues } from '@authup/client-web-components';
import { useFieldValidation } from '@ilingo/validup-vue';
import { useValidup } from '@validup/vue';
import type { Severity } from '@validup/vue';
import { createValidator } from '@validup/zod';
import { z } from 'zod';
import type { Node } from '@privateaim/core-kit';
import {
    DomainType,
    NodeType,
    NodeValidator,
} from '@privateaim/core-kit';
import { ValidatorGroup } from '@privateaim/kit';
import {
    VCFormGroup,
    VCFormInput,
    VCFormSection,
    VCFormSelect,
    VCFormSwitchRow,
} from '@vuecs/forms';
import type { PropType, VNodeChild } from 'vue';
import {
    computed,
    defineComponent,
    h,
    reactive,
    ref,
    watch,
} from 'vue';
import { useUpdatedAt } from '../../composables';
import {
    buildFormSubmit,
    createEntityManager,
    defineEntityManagerEvents,
    initFormAttributesFromSource,
    wrapFnWithBusyState,
} from '../../core';

export default defineComponent({
    props: {
        entity: {
            type: Object as PropType<Node>,
            default: undefined,
        },
        realmId: {
            type: String,
            default: undefined,
        },
        realmName: {
            type: String,
            default: undefined,
        },
    },
    emits: defineEntityManagerEvents<Node>(),
    setup(props, setup) {
        /**
         * Form-level validator. The shared {@link NodeValidator} keeps
         * `realmId` optional on CREATE (the server defaults it from the
         * actor realm), but the form requires an explicit realm selection —
         * the pre-migration UI contract. `mount()` appends, so this rule
         * runs in addition to the base ones.
         */
        class NodeFormValidator extends NodeValidator {
            protected override initialize() {
                super.initialize();

                this.mount(
                    'realmId',
                    { group: ValidatorGroup.CREATE },
                    createValidator(z.uuid()),
                );
            }
        }

        const busy = ref(false);
        // No `registryId` here on purpose: the node ↔ registry assignment is
        // owned by `FNodeRegistryConnection` on the node's Registry tab, where
        // connect/disconnect is an explicit, immediate action (it provisions or
        // tears down a registry project server-side) rather than a side effect
        // of saving this general form.
        const form = reactive({
            name: '',
            externalName: '',
            realmId: '',
            hidden: false,
            type: NodeType.DEFAULT,
        });

        const manager = createEntityManager({
            type: `${DomainType.NODE}`,
            setup,
            props,
            onFailed: (error) => showServerIssues(error),
        });

        const $v = useValidup(
            new NodeFormValidator(),
            form,
            { group: computed(() => (manager.data.value ? ValidatorGroup.UPDATE : ValidatorGroup.CREATE)) },
        );

        const showServerIssues = useServerIssues($v);

        const nameValidation = useFieldValidation($v.fields.name);
        const realmValidation = useFieldValidation($v.fields.realmId);
        const typeValidation = useFieldValidation($v.fields.type);
        const externalNameValidation = useFieldValidation($v.fields.externalName);

        const toSeverity = (input: Severity) => (input === 'error' || input === 'warning' ? input : undefined);

        const isRealmLocked = computed(() => props.realmId ||
                (manager.data.value && manager.data.value.realmId));

        const updatedAt = useUpdatedAt(props.entity);

        const initForm = () => {
            initFormAttributesFromSource(form, manager.data.value ?? undefined);

            if (!form.realmId && props.realmId) {
                form.realmId = props.realmId;
            }

            if (
                !form.name &&
                (props.realmId || props.realmName)
            ) {
                form.name = (props.realmName || props.realmId) as string;
            }
        };

        initForm();

        watch(updatedAt, (val, oldVal) => {
            if (val && val !== oldVal) {
                initForm();
            }
        });

        const submit = wrapFnWithBusyState(busy, async () => {
            if ($v.$invalid.value) {
                return;
            }

            await manager.createOrUpdate(form as Partial<Node>);
        });

        return () => {
            let realm : VNodeChild = null;

            if (!isRealmLocked.value) {
                realm = h(
                    VCFormGroup,
                    {
                        label: true,
                        labelContent: 'Realm',
                        validationMessages: realmValidation.messages,
                        validationSeverity: toSeverity(realmValidation.severity),
                    },
                    {
                        default: () => h(AFormRealmPicker, {
                            value: form.realmId,
                            onChange: (input: string[]) => {
                                form.realmId = input[0] ?? '';
                            },
                        }),
                    },
                );
            }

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
                        modelValue: $v.fields.name.$model.value == null ? '' : String($v.fields.name.$model.value),
                        'onUpdate:modelValue': (input: string) => {
                            $v.fields.name.$model.value = input;
                        },
                    }),
                },
            );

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
                            form.type = input as NodeType;
                        },
                        options: Object.values(NodeType).map((type) => ({
                            value: type,
                            label: typeof type === 'string' ? type : String(type),
                        })),
                    }),
                },
            );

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
                },
            );

            const hidden = h(VCFormSwitchRow, {
                modelValue: !!form.hidden,
                'onUpdate:modelValue': (input: boolean | null | undefined) => {
                    form.hidden = !!input;
                },
                label: 'Hidden',
                hint: 'Leave the node out when nodes are selected for a project or an analysis.',
            });

            const submitNode = buildFormSubmit({
                submit,
                busy: busy.value,
                isEditing: !!manager.data.value,
                invalid: $v.$invalid.value,
            });

            // `w-full` gives the section a definite width: it is its own size
            // container and collapses in a shrink-to-fit parent.
            return h('div', { class: 'flex w-full flex-col gap-6' }, [
                h(VCFormSection, {
                    title: 'General',
                    description: 'Name, type and visibility.',
                }, () => [
                    name,
                    externalName,
                    type,
                    realm,
                    hidden,
                ]),
                // wrapped: the column would stretch the button to full width
                h('div', [submitNode]),
            ]);
        };
    },
});
