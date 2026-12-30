<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script setup lang="ts">
import type { EntityCollectionView } from '@authup/client-web-components';
import { watch } from 'vue';
import { isCollectionList, useCollectionReload } from '../../composables/collection/view';

/**
 * Reads the shown page of an `<AEntityCollectionView>` again on every new
 * `revision`. The view hands its list to the slots only, so this sits in one.
 */
const props = defineProps<{
    view: Pick<EntityCollectionView<string>, 'pagination' | 'pending'>,
    /** What the slot was given, which the view does not type. */
    list: Record<string, unknown>,
    revision: number,
    /** The rows do not depend on what the revision counts. */
    disabled?: boolean,
}>();

const reload = useCollectionReload(props.view, () => (isCollectionList(props.list) ? props.list : null), () => props.view.pending.value);

watch(() => props.revision, () => {
    if (!props.disabled) {
        void reload();
    }
});
</script>
<template>
    <slot />
</template>
