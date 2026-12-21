<!--
  - Copyright (c) 2025.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import {
    FAnalysisBucketFile,
    FAnalysisBucketFileRootToggler,
    FAnalysisBucketFiles,
    FAnalysisImageCommand,
    FAnalysisImageCommandArguments,
    FAnalysisMasterImagePicker,
    FAnalysisTypeBucket,
    FPagination,
} from '@privateaim/client-vue';
import type { Analysis, AnalysisBucketFile } from '@privateaim/core-kit';
import { VCAlert } from '@vuecs/elements';
import { VCIcon } from '@vuecs/icon';
import type { PropType } from 'vue';
import {
    computed,
    defineComponent,
    ref,
    useTemplateRef,
} from 'vue';

export default defineComponent({
    components: {
        FAnalysisBucketFile,
        FAnalysisBucketFiles,
        FAnalysisMasterImagePicker,
        FAnalysisBucketFileRootToggler,
        FAnalysisTypeBucket,
        FAnalysisImageCommand,
        FAnalysisImageCommandArguments,
        FPagination,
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
    emits: ['updated'],
    setup(props, { emit }) {
        // locked for everyone, or not the viewer's to change
        const readonly = computed(() => !!props.entity?.configurationLocked || !props.writable);
        const lastRootFileId = ref<string | null>(null);
        const setLastRootFile = (entity: AnalysisBucketFile | null) => {
            if (entity) {
                lastRootFileId.value = entity.id;
            } else {
                lastRootFileId.value = null;
            }
        };

        const imageCommand = useTemplateRef<typeof FAnalysisImageCommand>('imageCommand');

        const handleUpdated = (entity: Analysis) => {
            emit('updated', entity);
        };

        const handAnalysisBucketFileDeleted = (entity: AnalysisBucketFile) => {
            if (entity.root) {
                lastRootFileId.value = null;
            }
        };

        const handAnalysisBucketFileUpdated = (entity: AnalysisBucketFile) => {
            if (entity.root) {
                lastRootFileId.value = entity.id;

                if (imageCommand.value) {
                    imageCommand.value.setAnalysisBucketFile(entity);
                }

                return;
            }

            if (lastRootFileId.value === entity.id) {
                if (imageCommand.value) {
                    imageCommand.value.setAnalysisBucketFile(null);
                }
            }
        };

        return {
            handleUpdated,
            readonly,

            handAnalysisBucketFileDeleted,
            handAnalysisBucketFileUpdated,

            setLastRootFile,
        };
    },
});
</script>
<template>
    <div
        v-if="entity"
        class="flex flex-wrap -mx-2"
    >
        <div class="w-full px-2 md:w-6/12">
            <div class="flex flex-col gap-3">
                <div class="card-grey card">
                    <div class="card-header">
                        <span class="title"><VCIcon name="fa6-solid:compact-disc" /> Base</span>
                    </div>
                    <div class="card-body">
                        <VCAlert
                            variant="soft"
                            size="sm"
                            class="mb-3"
                            :color="entity.configurationImageValid ? 'warning' : 'error'"
                        >
                            Pick a Docker-based master image that provides the runtime environment for your analysis.<br>
                            Your uploaded code will be embedded into this image before distribution.
                        </VCAlert>
                        <FAnalysisMasterImagePicker
                            :readonly="readonly"
                            :entity-id="entity.id"
                            :entity="entity"
                            @updated="handleUpdated"
                        />
                    </div>
                </div>
                <div class="card-grey card">
                    <div class="card-header">
                        <span class="title"><VCIcon name="fa6-solid:keyboard" /> Command-Arguments</span>
                    </div>
                    <div class="card-body">
                        <FAnalysisImageCommandArguments
                            :readonly="readonly"
                            :entity="entity"
                            @updated="handleUpdated"
                        />
                    </div>
                </div>
            </div>
        </div>
        <div class="w-full px-2 md:w-6/12">
            <div class="flex flex-col gap-3">
                <div class="card-grey card">
                    <div class="card-header">
                        <span class="title"><VCIcon name="fa6-solid:file" /> Entrypoint</span>
                    </div>
                    <div class="card-body">
                        <VCAlert
                            variant="soft"
                            size="sm"
                            class="mb-3"
                            :color="entity.configurationEntrypointValid ? 'warning' : 'error'"
                        >
                            An entrypoint file must be selected.
                        </VCAlert>

                        <FAnalysisTypeBucket
                            :entity-id="entity.id"
                            :realm-id="entity.realmId"
                            :type="'CODE'"
                        >
                            <template #default="{ data: bucket }">
                                <FAnalysisBucketFiles
                                    :query="{ filters: { analysisBucketId: bucket.id } }"
                                    @updated="handAnalysisBucketFileUpdated"
                                    @deleted="handAnalysisBucketFileDeleted"
                                >
                                    <template #item="bucketFilesProps">
                                        <FAnalysisBucketFile
                                            :entity="bucketFilesProps.data"
                                            @updated="bucketFilesProps.updated"
                                            @deleted="bucketFilesProps.deleted"
                                            @failed="bucketFilesProps.failed"
                                        >
                                            <template #default="bucketFileProps">
                                                <template v-if="bucketFileProps.data">
                                                    <div class="flex flex-row items-center gap-2 p-1 w-full">
                                                        <div>
                                                            {{ bucketFileProps.data.path }}
                                                        </div>

                                                        <div class="ms-auto">
                                                            <template v-if="!readonly">
                                                                <FAnalysisBucketFileRootToggler
                                                                    :entity="bucketFileProps.data"
                                                                    @updated="(value) => bucketFileProps.update(value)"
                                                                />
                                                            </template>
                                                        </div>
                                                    </div>
                                                </template>
                                            </template>
                                        </FAnalysisBucketFile>
                                    </template>
                                    <template #footer="footerProps">
                                        <FPagination
                                            :load="footerProps.load"
                                            :meta="footerProps.meta"
                                        />
                                    </template>
                                </FAnalysisBucketFiles>
                            </template>
                        </FAnalysisTypeBucket>
                    </div>
                </div>
                <div class="card-grey card">
                    <div class="card-header">
                        <span class="title"><VCIcon name="fa6-solid:bolt" /> Command</span>
                    </div>
                    <div class="card-body">
                        <FAnalysisImageCommand
                            ref="imageCommand"
                            :master-image="entity.masterImage"
                            :master-image-id="entity.masterImageId"
                            :entity="entity"
                            :entity-id="entity.id"
                            @analysis-bucket-file-resolved="setLastRootFile"
                        />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
