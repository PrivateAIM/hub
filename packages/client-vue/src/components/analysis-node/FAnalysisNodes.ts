/*
 * Copyright (c) 2022-2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { ATitle } from '@authup/client-web-components';
import type {
    AnalysisNode,
} from '@privateaim/core-kit';
import {
    DomainEventSubscriptionName,
    DomainSubType,
    DomainType,
} from '@privateaim/core-kit';
import { buildDomainEventFullName, hasOwnProperty } from '@privateaim/kit';
import type { PropType, SlotsType, VNodeChild } from 'vue';
import { computed, defineComponent, h } from 'vue';
import type { ListSlotsType } from '../../core';
import {
    createList,
    defineListEvents,
    defineListProps,
} from '../../core';
import FDisplayName from '../FDisplayName';
import type { DomainDetailsSlotProps } from '../types';
import FAnalysisNode from './FAnalysisNode';

enum Direction {
    IN = 'in',
    OUT = 'out',
}

export default defineComponent({
    props: {
        ...defineListProps<AnalysisNode>(),
        realmId: { type: String },
        sourceId: {
            type: String,
            default: undefined,
        },
        target: {
            type: String as PropType<'node' | 'analysis'>,
            default: `${DomainType.NODE}`,
        },
        direction: {
            type: String as PropType<'in' | 'out'>,
            default: `${Direction.OUT}`,
        },
    },
    emits: defineListEvents<AnalysisNode>(),
    slots: Object as SlotsType<ListSlotsType<AnalysisNode>>,
    async setup(props, ctx) {
        const source = computed(() => (props.target === DomainType.NODE ?
            DomainType.ANALYSIS :
            DomainType.NODE));

        const isSocketEventForSource = (item: AnalysisNode) => {
            switch (source.value) {
                case DomainType.NODE:
                    if (typeof props.sourceId === 'undefined') {
                        return props.realmId === item.nodeRealmId;
                    }

                    return props.sourceId === item.nodeId;
                default:
                    if (typeof props.sourceId === 'undefined') {
                        return props.realmId === item.analysisRealmId;
                    }

                    return props.sourceId === item.analysisId;
            }
        };

        const {
            render,
            setDefaults,
        } = createList({
            type: `${DomainType.ANALYSIS_NODE}`,
            props,
            setup: ctx,
            socket: {
                // Realm scoping is handled by the namespace and the base-room check in
                // createEntitySocket; here we only confirm the event belongs to this source.
                processEvent(event) {
                    return isSocketEventForSource(event.data);
                },
                // Branch on the effective realmId (resolved by createEntitySocket — undefined
                // for master-realm sockets on the root namespace), not props.realmId, so the
                // subscribe event always matches the namespace the socket actually connects to:
                // directional handlers live only in realm namespaces, the base handler only at root.
                buildSubscribeEventName(realmId) {
                    if (realmId) {
                        if (props.direction === Direction.IN) {
                            return buildDomainEventFullName(
                                DomainSubType.ANALYSIS_NODE_IN,
                                DomainEventSubscriptionName.SUBSCRIBE,
                            );
                        }

                        return buildDomainEventFullName(
                            DomainSubType.ANALYSIS_NODE_OUT,
                            DomainEventSubscriptionName.SUBSCRIBE,
                        );
                    }

                    return buildDomainEventFullName(
                        DomainType.ANALYSIS_NODE,
                        DomainEventSubscriptionName.SUBSCRIBE,
                    );
                },
                buildUnsubscribeEventName(realmId) {
                    if (realmId) {
                        if (props.direction === Direction.IN) {
                            return buildDomainEventFullName(
                                DomainSubType.ANALYSIS_NODE_IN,
                                DomainEventSubscriptionName.UNSUBSCRIBE,
                            );
                        }

                        return buildDomainEventFullName(
                            DomainSubType.ANALYSIS_NODE_OUT,
                            DomainEventSubscriptionName.UNSUBSCRIBE,
                        );
                    }

                    return buildDomainEventFullName(
                        DomainType.ANALYSIS_NODE,
                        DomainEventSubscriptionName.UNSUBSCRIBE,
                    );
                },
            },
            queryFilters: (filters) => {
                if (
                    hasOwnProperty(filters, 'name') &&
                    typeof filters.name === 'string' &&
                    filters.name.length > 0
                ) {
                    if (props.target === DomainType.NODE) {
                        filters['node.name'] = filters.name;
                    } else {
                        filters['analysis.name'] = filters.name;
                    }

                    delete filters.name;
                }

                if (props.realmId) {
                    if (props.direction === Direction.IN) {
                        filters.nodeRealmId = props.realmId;
                    } else {
                        filters.analysisRealmId = props.realmId;
                    }
                }
            },
            query: () => {
                if (props.target === DomainType.NODE) {
                    return { relations: ['node'] };
                }

                return { relations: ['analysis'] };
            },
        });

        setDefaults({
            header: {
                content: () => h(ATitle, {
                    text: props.target === DomainType.NODE ?
                        'Nodes' :
                        'Analyses',
                    icon: true,
                    iconClass: props.target === DomainType.NODE ?
                        'fa6-solid:hospital' :
                        'fa6-solid:train-tram',
                }),
            },
            item: {
                content(
                    item,
                    itemProps,
                    sections,
                ) {
                    return h(FAnalysisNode, {
                        entity: item,
                        direction: props.direction,
                        target: props.target,
                        onUpdated: itemProps.updated,
                        onDeleted: itemProps.deleted,
                        onFailed: itemProps.failed,
                    }, {
                        default: (slotProps: DomainDetailsSlotProps<AnalysisNode>) => {
                            if (sections.slot) {
                                return sections.slot;
                            }

                            let text : VNodeChild | undefined;

                            if (
                                props.target === DomainType.NODE &&
                                slotProps.data.node
                            ) {
                                text = h('div', [slotProps.data.node.name]);
                            } else if (
                                props.target === DomainType.ANALYSIS &&
                                slotProps.data.analysis
                            ) {
                                text = h('div', [
                                    h(FDisplayName, {
                                        name: slotProps.data.analysis.name,
                                        displayName: slotProps.data.analysis.displayName,
                                    }),
                                ]);
                            } else {
                                text = h('div', [slotProps.data.id]);
                            }

                            return [
                                sections.icon,
                                text,
                                sections.actions,
                            ];
                        },
                    });
                },
            },

            noMore: { content: props.target === DomainType.NODE ? 'No nodes yet' : 'No analyses yet' },
        });

        return () => render();
    },
});
