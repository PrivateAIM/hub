<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { extend } from '@vuecs/core';
import type { TableColumn, TableSortState } from '@vuecs/table';
import { VCTableSortIndicators } from '@vuecs/table';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';

/**
 * The sort chips `<AEntityTable>` shows above its table, for the lists
 * `<AEntityCollectionView>` cannot host. A list always sorts: the last chip
 * has no remove button.
 */
export default defineComponent({
    components: { VCTableSortIndicators },
    props: {
        sort: {
            type: Array as PropType<TableSortState>,
            required: true,
        },
        columns: {
            // `never` rows: the columns of any entity are assignable
            type: Array as PropType<TableColumn<never>[]>,
            required: true,
        },
    },
    emits: { 'update:sort': (value: TableSortState) => Array.isArray(value) },
    setup(props, { emit }) {
        return {
            themeClass: computed(() => (props.sort.length > 1 ?
                undefined :
                { chipRemove: 'hidden', chipToggle: extend('rounded-r-full') })),
            update: (value: TableSortState) => {
                if (value.length > 0) {
                    emit('update:sort', value);
                }
            },
        };
    },
});
</script>
<template>
    <VCTableSortIndicators
        :sort="sort"
        :columns="columns"
        :theme-class="themeClass"
        hide-clear
        class="mb-2"
        @update:sort="update"
    />
</template>
