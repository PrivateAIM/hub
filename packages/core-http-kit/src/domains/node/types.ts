/*
 * Copyright (c) 2024-2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Client } from '@authup/core-kit';
import type { 
    Node, 
    NodeComponent, 
    NodeComponentReport, 
    NodeComponentsReport, 
    Registry, 
    RegistryProject, 
} from '@privateaim/core-kit';
import type { 
    APIRequestOptions, 
    EntityCollectionResponse, 
    EntityRecordResponse, 
    IEntityAPI, 
} from '../types';
import type { IEntityStatsAPI } from '../stats';

export type NodeCreatePayload =    & Pick<Node, 'name'> &
    Partial<Pick<Node, 'type' | 'hidden' | 'publicKey' | 'externalName' | 'registryId' | 'clientId' | 'realmId'>>;

export type NodeUpdatePayload = Partial<NodeCreatePayload>;

export type NodeClientCredentials = {
    id: Client['id'];
    name: Client['name'];
    displayName: Client['displayName'];
    secret: Client['secret'];
};

export type NodeClientCredentialsUpdate = Partial<{
    secret: Client['secret'];
    name: Client['name'];
    displayName: Client['displayName'];
}>;

export type NodeRegistryCredentials =    & Pick<Registry, 'host' | 'accountName' | 'accountSecret'> &
    Pick<RegistryProject, 'externalName'>;

/**
 * What `getStats` groups by, besides the bucket of `createdAt`.
 */
export type NodeStatsGroups = Pick<Node, 'online' | 'hidden' | 'type'>;

export interface INodeAPI extends IEntityAPI<Node, NodeCreatePayload, NodeUpdatePayload>, IEntityStatsAPI<Node, NodeStatsGroups> {
    runCommand(
        id: Node['id'],
        task: string,
        data: Record<string, any>,
        options?: APIRequestOptions,
    ) : Promise<EntityRecordResponse<Node>>;

    getClientCredentials(id: Node['id'], options?: APIRequestOptions) : Promise<NodeClientCredentials>;
    setClientCredentials(
        id: Node['id'],
        data?: NodeClientCredentialsUpdate,
        options?: APIRequestOptions,
    ) : Promise<NodeClientCredentials>;
    getRegistryCredentials(id: Node['id'], options?: APIRequestOptions) : Promise<NodeRegistryCredentials>;

    reportStatus(
        id: Node['id'],
        data: NodeComponentsReport,
        options?: APIRequestOptions,
    ) : Promise<EntityCollectionResponse<NodeComponent>>;
    reportComponentStatus(
        id: Node['id'],
        name: NodeComponentReport['name'],
        data: Omit<NodeComponentReport, 'name'>,
        options?: APIRequestOptions,
    ) : Promise<EntityRecordResponse<NodeComponent>>;
}
