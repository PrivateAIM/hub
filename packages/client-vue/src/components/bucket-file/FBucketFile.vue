<!--
  - Copyright (c) 2021-2024.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import { isServerRuntime } from '@authup/client-web-kit';
import { VCButton } from '@vuecs/button';
import { VCFormCheckbox } from '@vuecs/forms';
import { VCIcon } from '@vuecs/icon';
import type { PropType } from 'vue';
import {
    defineComponent,
    ref,
} from 'vue';
import { humanFileSize } from '@privateaim/kit';
import type { BucketFile } from '@privateaim/storage-kit';
import { injectStorageHTTPClient } from '../../core';
import { FBucketFileDownload } from './FBucketFileDownload';

export default defineComponent({
    components: {
        FBucketFileDownload,
        VCButton,
        VCFormCheckbox,
        VCIcon,
    },
    props: {
        entity: { type: Object as PropType<BucketFile> },
        entityId: { type: String },
        readonly: {
            type: Boolean,
            default: false,
        },
        /**
         * Highlights the row. The checkbox itself takes its state from the
         * surrounding VCFormCheckboxGroup, keyed by the file id.
         */
        selected: {
            type: Boolean,
            default: false,
        },
    },
    emits: ['deleted', 'failed'],
    setup(props, { emit, expose }) {
        const storage = injectStorageHTTPClient();

        const data = ref<BucketFile | null>(null);

        const resolved = ref(false);
        const busy = ref(false);

        const resolve = async () => {
            busy.value = true;

            try {
                if (props.entity) {
                    data.value = props.entity;

                    return;
                }

                if (props.entityId) {
                    const { data: entity } = await storage.bucketFile.getOne(props.entityId);

                    data.value = entity;
                }
            } catch (e) {
                emit('failed', e);
            } finally {
                busy.value = false;
                resolved.value = true;
            }
        };

        // Client only: the server render does not await this fetch, so
        // its result would never reach the HTML.
        if (!isServerRuntime()) {
            Promise.resolve().then(() => resolve());
        }

        const drop = async () => {
            if (busy.value || !data.value) {
                return;
            }

            try {
                await storage.bucketFile.delete(data.value.id);

                emit('deleted', data.value);
            } catch (e) {
                emit('failed', e);
            } finally {
                busy.value = false;
            }
        };

        expose({
            data,
            delete: drop,
        });

        return {
            data,

            drop,
            busy,
            resolved,

            humanFileSize,
        };
    },
});
</script>
<template>
    <div
        class="bucket-file flex flex-row items-center gap-1 p-2"
        :class="{'checked': selected}"
    >
        <template v-if="data">
            <VCFormCheckbox
                :value="data.id"
                :label="true"
                :theme-class="{ group: 'flex items-center gap-1' }"
            >
                <template #label="{ id }">
                    <label
                        :for="id"
                        class="bucket-file-text"
                    >
                        {{ data.path || data.name }}
                    </label>
                </template>
            </VCFormCheckbox>
        </template>
        <template v-else>
            <span class="bucket-file-text">...</span>
        </template>
        <template v-if="data">
            <div class="bucket-file-size">
                {{ humanFileSize(data.size) }}
            </div>
        </template>
        <template v-if="data">
            <div class="ms-auto flex flex-row gap-1">
                <slot
                    name="actions"
                    v-bind="{ data }"
                >
                    <div>
                        <FBucketFileDownload
                            :with-text="false"
                            :with-icon="true"
                            :entity="data"
                            @failed="$emit('failed', $event)"
                        />
                    </div>
                    <template v-if="!readonly">
                        <div>
                            <VCButton
                                title="Delete"
                                color="error"
                                size="xs"
                                :disabled="busy"
                                @click.prevent="drop"
                            >
                                <VCIcon name="fa6-solid:trash" />
                            </VCButton>
                        </div>
                    </template>
                </slot>
            </div>
        </template>
    </div>
</template>
<style scoped>
.bucket-file {
    display: flex;
    align-items: center;
}

/* Selected-row highlight as a brand-tinted step above the content surface,
   so it flips with light/dark instead of the old fixed light-blue (#c5d7e7,
   unreadable on the dark content bg). */
.bucket-file.checked {
    background: color-mix(in oklab, var(--vc-color-primary-600) 16%, var(--vc-color-bg));
}

.form-check-input {
    margin-top: -2px;
}

.bucket-file-text {
    font-weight: bold;
}

.bucket-file-size {
    font-size: 0.75rem;
}

.bucket-file-text {
    cursor: pointer;
    font-size: 0.85rem;
    line-height: 0.85rem;
}
</style>
