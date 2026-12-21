<!--
  - Copyright (c) 2025.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { FAnalysisTypeBucket, FBucketFilesManager } from '@privateaim/client-vue';
import type { Analysis } from '@privateaim/core-kit';
import { VCButton } from '@vuecs/button';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import { type PropType, useTemplateRef } from 'vue';
import { computed, defineComponent } from 'vue';

export default defineComponent({
    components: {
        FBucketFilesManager, 
        FAnalysisTypeBucket, 
        VCButton, 
        VCAlert, 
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
        const analysisCodeFiles = useTemplateRef<
        typeof FBucketFilesManager | null
        >('bucketFiles');

        const add = () => {
            if (analysisCodeFiles.value) {
                analysisCodeFiles.value.add();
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
                        <span class="title">Code</span>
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
                <VCAlert
                    color="warning"
                    variant="soft"
                    size="sm"
                    icon="fa6-solid:upload"
                    class="mb-3"
                >
                    Upload one or more code files that define the logic of your analysis.
                    These files will later be packaged and distributed as part of the analysis image.
                </VCAlert>

                <FAnalysisTypeBucket
                    :entity-id="entity.id"
                    :realm-id="entity.realmId"
                    :type="'CODE'"
                >
                    <template #default="props">
                        <FBucketFilesManager
                            ref="bucketFiles"
                            :entity-id="props.data.bucketId"
                            :analysis-id="entity.id"
                            :readonly="readonly"
                        />
                    </template>
                </FAnalysisTypeBucket>
            </div>
        </div>
    </div>
</template>
