<!--
  - Copyright (c) 2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->

<script lang="ts">
import { VCButton } from '@vuecs/button';
import { VCEmptyState } from '@vuecs/elements';
import { VCFormCheckbox, VCFormCheckboxGroup } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import {
    computed,
    defineComponent,
    ref,
    useTemplateRef,
} from 'vue';
import type { QueryBuildInput } from '@rapiq/core';
import type { BucketFile, StorageCapabilityTokenMintInput } from '@privateaim/storage-kit';
import { StorageCapabilityTokenProvider } from '@privateaim/storage-kit';
import {
    injectCoreHTTPClient,
    injectStorageHTTPClient,
    provideAnalysisStorageScope,
    provideScopedStorageHTTPClient,
    wrapFnWithBusyState,
} from '../../core';
import FBucketFile from './FBucketFile.vue';
import FBucketFilesUpload from './FBucketFilesUpload.vue';
import FBucketFiles from './FBucketFiles.vue';

export default defineComponent({
    components: {
        FBucketFiles,
        FBucketFilesUpload,
        FBucketFile,
        VCEmptyState,
        VCButton,
        VCFormCheckbox,
        VCFormCheckboxGroup,
        VCIcon,
    },
    props: {
        entityId: {
            type: String,
            required: true,
        },
        analysisId: {
            type: String,
            required: true,
        },
        readonly: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['created', 'updated', 'deleted', 'uploaded', 'failed'],
    setup(props, { emit, expose }) {
        const coreClient = injectCoreHTTPClient();
        const mint = (input: StorageCapabilityTokenMintInput) => coreClient.analysis
            .createStorageToken(props.analysisId, input);
        const tokenProvider = new StorageCapabilityTokenProvider({ mint });

        // One cached capability per action on this manager's bucket; the
        // action follows the HTTP method of each storage request.
        const buildCap = (method: string) : string[] => {
            let action : 'read' | 'write' | 'delete';

            switch (method) {
                case 'GET':
                case 'HEAD': {
                    action = 'read';

                    break;
                }
                case 'POST': {
                    action = 'write';

                    break;
                }
                case 'DELETE': {
                    action = 'delete';

                    break;
                }
                default: {
                    throw new Error(`No storage capability for HTTP method ${method}.`);
                }
            }

            return [`bucket:${props.entityId}:${action}`];
        };

        const scopedClient = injectStorageHTTPClient().withAuthorization(
            async ({ method }) => tokenProvider.getToken(buildCap(method)),
            // a refused token is not served from the cache again
            { onRefused: ({ method }) => tokenProvider.invalidate(buildCap(method)) },
        );

        provideScopedStorageHTTPClient(scopedClient);
        provideAnalysisStorageScope({ analysisId: props.analysisId });

        const modal = ref(false);
        const toggleModal = () => {
            modal.value = !modal.value;
        };

        const add = () => toggleModal();

        expose({ add });

        const selected = ref<string[]>([]);
        const busy = ref<boolean>(false);

        const vNode = useTemplateRef<typeof FBucketFiles>('bucketFiles');
        const query = computed<QueryBuildInput<BucketFile, 3>>(() => ({ filters: { bucketId: props.entityId } }));

        const handleCreated = (entity: BucketFile) => {
            emit('created', entity);
        };

        const handleDeleted = (entity: BucketFile) => {
            const selectedIndex = selected.value.indexOf(entity.id);

            if (selectedIndex !== -1) {
                selected.value.splice(selectedIndex, 1);
            }

            emit('deleted', entity);
        };

        const handleUpdated = (entity: BucketFile) => {
            emit('updated', entity);
        };

        const handleFailed = (e: Error) => {
            emit('failed', e);
        };

        const handleUploaded = (files: BucketFile[]) => {
            emit('uploaded', files);

            toggleModal();

            if (!vNode.value) {
                return;
            }

            for (const file of files) {
                vNode.value.handleCreated(file);
            }
        };

        const toIds = (files: BucketFile[]) => files.map((file) => file.id);

        const dropSelected = wrapFnWithBusyState(busy, async () => {
            if (selected.value.length === 0 || !vNode.value) {
                return;
            }

            // One after another: the list's delete holds its busy state per
            // request and skips a call that arrives while one is running.
            const ids = [...selected.value];

            try {
                for (const id of ids) {
                    await vNode.value.delete(id);
                }
            } catch (e) {
                emit('failed', e);
            }
        });

        return {
            busy,

            selected,
            toIds,
            dropSelected,

            handleCreated,
            handleDeleted,
            handleUpdated,
            handleFailed,
            handleUploaded,

            query,

            modal,
            toggleModal,
        };
    },
});
</script>
<template>
    <div>
        <div class="flex flex-col gap-2">
            <FBucketFiles
                ref="bucketFiles"
                :query="query"
                @deleted="handleDeleted"
            >
                <template #body="{ data, resolved, deleted }">
                    <template v-if="resolved && data.length === 0">
                        <VCEmptyState title="No files in this bucket yet" />
                    </template>
                    <template v-else>
                        <!-- The parent box selects the listed files only;
                             a selection outside them is kept. -->
                        <VCFormCheckboxGroup
                            v-model="selected"
                            :all-values="toIds(data)"
                            :roving-focus="false"
                            class="flex flex-col gap-2"
                        >
                            <template v-if="!readonly">
                                <VCFormCheckbox
                                    :parent="true"
                                    :disabled="busy"
                                    :label="true"
                                    label-content="Select all?"
                                    :theme-class="{ group: 'inline-flex items-center gap-2 mb-0' }"
                                />

                                <hr class="text-sm">
                            </template>

                            <div class="flex flex-col">
                                <template
                                    v-for="file in data"
                                    :key="file.id"
                                >
                                    <FBucketFile
                                        :readonly="readonly"
                                        class="me-1"
                                        :entity="file"
                                        :selected="selected.includes(file.id)"
                                        @deleted="deleted"
                                        @failed="handleFailed"
                                    >
                                        <template #actions="actionProps">
                                            <slot
                                                name="itemActions"
                                                v-bind="actionProps"
                                            />
                                        </template>
                                    </FBucketFile>
                                </template>
                            </div>
                        </VCFormCheckboxGroup>
                    </template>
                </template>
            </FBucketFiles>

            <hr
                v-if="!readonly"
                class="text-sm"
            >

            <div
                v-if="!readonly"
                class="flex flex-row"
            >
                <div>
                    <VCButton
                        title="Delete Files"
                        color="error"
                        size="xs"
                        :disabled="busy || selected.length === 0"
                        @click.prevent="dropSelected"
                    >
                        <VCIcon name="fa6-solid:trash" />
                    </VCButton>
                </div>
                <template v-if="!readonly">
                    <div class="ms-auto">
                        <VCButton
                            title="Add File"
                            size="xs"
                            color="neutral"
                            @click.prevent="toggleModal"
                        >
                            <VCIcon name="fa6-solid:plus" />
                        </VCButton>
                    </div>
                </template>
            </div>
        </div>
        <div>
            <VCModal v-model:open="modal">
                <VCModalContent class="modal-lg">
                    <div class="modal-header">
                        <div class="flex flex-row w-full">
                            <div>
                                <h5 class="mb-0">
                                    <VCIcon name="fa6-solid:upload" /> Upload
                                </h5>
                            </div>
                            <div class="ms-auto">
                                <VCButton
                                    size="xs"
                                    color="neutral"
                                    variant="soft"
                                    @click.prevent="modal = false"
                                >
                                    <VCIcon name="fa6-solid:xmark" />
                                </VCButton>
                            </div>
                        </div>
                    </div>
                    <div class="modal-body">
                        <FBucketFilesUpload
                            :bucket-id="entityId"
                            @uploaded="handleUploaded"
                            @failed="handleFailed"
                        />
                    </div>
                </VCModalContent>
            </VCModal>
        </div>
    </div>
</template>
