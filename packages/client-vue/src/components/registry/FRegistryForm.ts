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
import type { Registry } from '@privateaim/core-kit';
import { DomainType, RegistryValidator } from '@privateaim/core-kit';
import { ValidatorGroup } from '@privateaim/kit';
import { VCAlert } from '@vuecs/elements';
import { VCFormGroup, VCFormInput, VCFormSection } from '@vuecs/forms';
import {
    computed,
    defineComponent,
    h,
    reactive,
    ref,
    watch,
} from 'vue';
import type {
    PropType,
} from 'vue';
import { useUpdatedAt } from '../../composables';
import {
    createEntityManager,
    defineEntityManagerEvents,
    initFormAttributesFromSource,
    wrapFnWithBusyState,
} from '../../core';

export default defineComponent({
    props: {
        entity: {
            type: Object as PropType<Registry>,
            default: undefined,
        },
    },
    emits: defineEntityManagerEvents<Registry>(),
    setup(props, setup) {
        const busy = ref(false);
        const form = reactive({
            name: '',
            host: '',
            accountName: '',
            accountSecret: '',
        });

        const updatedAt = useUpdatedAt(props.entity);

        const manager = createEntityManager({
            type: `${DomainType.REGISTRY}`,
            setup,
            props,
            onFailed: (error) => showServerIssues(error),
        });

        const $v = useValidup(
            new RegistryValidator(),
            form,
            { group: computed(() => (manager.data.value ? ValidatorGroup.UPDATE : ValidatorGroup.CREATE)) },
        );

        const showServerIssues = useServerIssues($v);

        const nameValidation = useFieldValidation($v.fields.name);
        const hostValidation = useFieldValidation($v.fields.host);
        const accountNameValidation = useFieldValidation($v.fields.accountName);
        const accountSecretValidation = useFieldValidation($v.fields.accountSecret);

        const toSeverity = (input: Severity) => (input === 'error' || input === 'warning' ? input : undefined);

        const initForm = () => {
            if (!manager.data.value) {
                return;
            }

            initFormAttributesFromSource(form, manager.data.value);
        };

        watch(updatedAt, (val, oldVal) => {
            if (val && val !== oldVal) {
                initForm();
            }
        });

        initForm();

        const submit = wrapFnWithBusyState(busy, async () => {
            if ($v.$invalid.value) {
                return;
            }

            await manager.createOrUpdate(form);
        });


        return () => {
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
                        placeholder: '...',
                    }),
                },
            );

            const host = h(
                VCFormGroup,
                {
                    label: true,
                    labelContent: 'Host',
                    validationMessages: hostValidation.messages,
                    validationSeverity: toSeverity(hostValidation.severity),
                },
                {
                    default: () => h(VCFormInput, {
                        modelValue: form.host == null ? '' : String(form.host),
                        'onUpdate:modelValue': (input: string) => {
                            form.host = input;
                        },
                        placeholder: 'e.g. ghcr.io',
                    }),
                },
            );

            const accountName = h(
                VCFormGroup,
                {
                    label: true,
                    labelContent: 'Account Name',
                    validationMessages: accountNameValidation.messages,
                    validationSeverity: toSeverity(accountNameValidation.severity),
                },
                {
                    default: () => h(VCFormInput, {
                        modelValue: form.accountName == null ? '' : String(form.accountName),
                        'onUpdate:modelValue': (input: string) => {
                            form.accountName = input;
                        },
                        placeholder: '...',
                    }),
                },
            );

            const accountSecret = h(
                VCFormGroup,
                {
                    label: true,
                    labelContent: 'Account Secret',
                    validationMessages: accountSecretValidation.messages,
                    validationSeverity: toSeverity(accountSecretValidation.severity),
                },
                {
                    default: () => h(VCFormInput, {
                        modelValue: form.accountSecret == null ? '' : String(form.accountSecret),
                        'onUpdate:modelValue': (input: string) => {
                            form.accountSecret = input;
                        },
                        placeholder: '...',
                    }),
                },
            );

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
                    description: 'Name and address.',
                }, () => [
                    name,
                    host,
                    h('div', { class: 'vc-form-section-full' }, [
                        h(VCAlert, {
                            color: 'info',
                            variant: 'soft',
                            size: 'sm',
                        }, () => ['It is only possible to register harbor registries > v2.3.0']),
                    ]),
                ]),
                h(VCFormSection, {
                    title: 'Robot account',
                    description: 'The Harbor account used to access the registry.',
                }, () => [
                    accountName,
                    accountSecret,
                ]),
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
