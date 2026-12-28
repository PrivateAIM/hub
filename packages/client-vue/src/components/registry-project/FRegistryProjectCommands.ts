/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { usePermissionCheck } from '@authup/client-web-kit';
import { RegistryAPICommand } from '@privateaim/core-kit';
import { PermissionName } from '@privateaim/kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import type { PropType } from 'vue';
import { defineComponent, h, resolveComponent } from 'vue';
import { toCheckRealm, useGlobalManageCheck } from '../../composables';

/**
 * Connect and disconnect a registry project, for a viewer the server lets do
 * so. A component of its own, because a permission check re-evaluates only
 * once mounted: created in the async setup that loads the project, it would
 * keep the verdict for a project whose realm is not known yet.
 */
export default defineComponent({
    props: {
        realmId: {
            type: String as PropType<string | null>,
            default: undefined,
        },
        busy: {
            type: Boolean,
            default: false,
        },
    },
    emits: { execute: (command: `${RegistryAPICommand}`) => !!command },
    setup(props, { emit }) {
        const canManageRegistries = useGlobalManageCheck(PermissionName.REGISTRY_MANAGE);
        // a project of no realm is shared by every realm, so its grant must reach all
        const canManageProject = usePermissionCheck(() => ({
            name: PermissionName.REGISTRY_PROJECT_MANAGE,
            realm: toCheckRealm(props.realmId ?? undefined),
        }));

        return () => {
            if (!canManageRegistries.value && !canManageProject.value) {
                return [];
            }

            const VCIcon = resolveComponent('VCIcon');

            return [
                h('hr'),
                h('div', { class: 'flex flex-wrap -mx-2' }, [
                    h('div', { class: 'flex-1 basis-0 px-2' }, [
                        h(VCAlert, {
                            color: 'info',
                            variant: 'soft',
                            size: 'sm',
                            align: 'center',
                            class: 'mb-3',
                        }, {
                            default: () => 'Connect the database entity to the registry.',
                            actions: () => h(VCButton, {
                                color: 'primary',
                                size: 'xs',
                                disabled: props.busy,
                                onClick($event: any) {
                                    $event.preventDefault();

                                    emit('execute', RegistryAPICommand.PROJECT_LINK);
                                },
                            }, () => [
                                h(VCIcon, { name: 'fa6-solid:plug', class: 'pe-1' }),
                                'Connect',
                            ]),
                        }),
                    ]),
                    h('div', { class: 'flex-1 basis-0 px-2' }, [
                        h(VCAlert, {
                            color: 'warning',
                            variant: 'soft',
                            size: 'sm',
                            align: 'center',
                            class: 'mb-3',
                        }, {
                            default: () => 'Disconnect the database entity of the registry.',
                            actions: () => h(VCButton, {
                                color: 'error',
                                size: 'xs',
                                disabled: props.busy,
                                onClick($event: any) {
                                    $event.preventDefault();

                                    emit('execute', RegistryAPICommand.PROJECT_UNLINK);
                                },
                            }, () => [
                                h(VCIcon, { name: 'fa6-solid:power-off', class: 'pe-1' }),
                                'Disconnect',
                            ]),
                        }),
                    ]),
                ]),
            ];
        };
    },
});
