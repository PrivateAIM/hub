<!--
  - Copyright (c) 2025.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { FAnalysisNodesManager } from '@privateaim/client-vue';
import type { Analysis } from '@privateaim/core-kit';
import { VCButton } from '@vuecs/button';
import { VCIcon } from '@vuecs/icon';
import type { PropType } from 'vue';
import { computed, defineComponent, useTemplateRef } from 'vue';

export default defineComponent({
    components: {
        FAnalysisNodesManager, 
        VCButton, 
        VCIcon, 
    },
    props: {
        entity: { type: Object as PropType<Analysis> },
        /** Whether the viewer's grant reaches the analysis for writing. */
        writable: {
            type: Boolean,
            default: false,
        },
    },
    setup(props) {
        // locked for everyone, or not the viewer's to change
        const readonly = computed(() => !!props.entity?.configurationLocked || !props.writable);
        const analysisNodes = useTemplateRef<typeof FAnalysisNodesManager | null>('analysisNodes');

        const add = () => {
            if (analysisNodes.value) {
                analysisNodes.value.add();
            }
        };

        return { add, readonly };
    },
});
</script>
<template>
    <div v-if="entity">
        <div class="card-grey card mb-3">
            <div class="card-header">
                <div class="flex flex-row w-full">
                    <div>
                        <span class="title">Nodes</span>
                    </div>
                    <template v-if="!readonly">
                        <div class="ms-auto">
                            <VCButton
                                style="width: 120px"
                                color="primary"
                                size="xs"
                                @click.prevent="add"
                            >
                                <VCIcon
                                    name="fa6-solid:plus"
                                    class="me-1"
                                /> Add
                            </VCButton>
                        </div>
                    </template>
                </div>
            </div>
            <div class="card-body">
                <FAnalysisNodesManager
                    ref="analysisNodes"
                    :entity="entity"
                    :readonly="!writable"
                />
            </div>
        </div>
    </div>
</template>
