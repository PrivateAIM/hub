/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { computed, ref } from 'vue';
import type { ProjectNodeAdd, ProjectNodeAddFailure, ProjectNodeAddOptions } from './types';

/**
 * Add the selected nodes to a project, one after another. A node the server
 * refuses stays selected, so a second submit tries only what is missing.
 */
export function useProjectNodeAdd(options: ProjectNodeAddOptions) : ProjectNodeAdd {
    const { client, projectId } = options;

    const names = new Map<string, string>();

    const selected = ref<string[]>([]);
    const failed = ref<ProjectNodeAddFailure[]>([]);
    const busy = ref(false);

    const waiting = computed(() => {
        const ids = new Set(failed.value.map((el) => el.nodeId));

        return selected.value.filter((id) => !ids.has(id)).length;
    });

    const messages = computed(() => failed.value.map((el) => `${names.get(el.nodeId) ?? el.nodeId}: ${el.message}`));

    const reset = () => {
        if (busy.value) {
            return;
        }

        selected.value = [];
        failed.value = [];
    };

    const toggle : ProjectNodeAdd['toggle'] = ({ id, name }) => {
        if (busy.value) {
            return;
        }

        if (selected.value.includes(id)) {
            selected.value = selected.value.filter((el) => el !== id);
            failed.value = failed.value.filter((el) => el.nodeId !== id);

            return;
        }

        names.set(id, name);
        selected.value = [...selected.value, id];
    };

    const submit = async () => {
        if (busy.value) {
            return false;
        }

        busy.value = true;
        failed.value = [];

        for (const nodeId of [...selected.value]) {
            try {
                await client.projectNode.create({ projectId, nodeId });

                selected.value = selected.value.filter((el) => el !== nodeId);
            } catch (e) {
                failed.value = [...failed.value, {
                    nodeId,
                    message: e instanceof Error ? e.message : 'Unknown error',
                }];
            }
        }

        busy.value = false;
        options.onFinished?.();

        return failed.value.length === 0;
    };

    return {
        busy,
        failed,
        messages,
        reset,
        selected,
        submit,
        toggle,
        waiting,
    };
}
