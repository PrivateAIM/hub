/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { ICoreClient } from '@privateaim/core-http-kit';
import type { Node } from '@privateaim/core-kit';
import type { Ref } from 'vue';

export type ProjectNodeFilterValues = Partial<Record<'q' | 'status' | 'type', string>>;

export type ProjectNodeAddOptions = {
    client: Pick<ICoreClient, 'projectNode'>,
    projectId: string,
    /** Called after every submit, once `busy` is false again. */
    onFinished?: () => void,
};

export type ProjectNodeAddFailure = { nodeId: string, message: string };

export type ProjectNodeAdd = {
    /** The ids of the nodes to add. */
    selected: Ref<string[]>,
    /** The nodes the last submit could not add. */
    failed: Ref<ProjectNodeAddFailure[]>,
    /** What to tell the user about them. */
    messages: Ref<string[]>,
    /** How many nodes the running submit still has to try. */
    waiting: Ref<number>,
    busy: Ref<boolean>,
    toggle: (node: Pick<Node, 'id' | 'name'>) => void,
    /** Drop the selection and the failures, unless it is busy. */
    reset: () => void,
    /** Resolves true once every selected node is added. */
    submit: () => Promise<boolean>,
};

export type ProjectNodeCandidate = Pick<Node, 'id' | 'name' | 'type'> & {
    /** The name of its realm, unless the user may not read it. */
    realm?: string,
};

export type ProjectNodeCandidatesOptions = {
    client: Pick<ICoreClient, 'node' | 'projectNode'>,
    projectId: string,
    readRealms: () => Promise<{
        id: string, 
        name: string, 
        displayName?: string | null 
    }[]>,
};
