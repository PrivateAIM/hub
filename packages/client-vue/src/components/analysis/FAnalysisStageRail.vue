<!--
  - Copyright (c) 2026.
  - Author Peter Placzek (tada5hi)
  - For the full copyright and license information,
  - view the LICENSE file that was distributed with this source code.
  -->
<script lang="ts">
import type { Analysis } from '@privateaim/core-kit';
import { ProcessStatus } from '@privateaim/kit';
import { VCIcon } from '@vuecs/icon';
import type { PropType } from 'vue';
import { computed, defineComponent } from 'vue';
import { ANALYSIS_STEP_LABEL, describeActiveProcess, describeAnalysisConfiguration } from '../../core/analysis-state';
import { formatByteSize } from '../../utils';
import type { AnalysisStage, AnalysisStageCurrent, AnalysisStageState } from './types';

/** From the edge of the first of five equal columns to the dot in its middle. */
const DOT_INSET = 'calc(10% - 0.4375rem)';

const STATE_CIRCLE_CLASS : Record<AnalysisStageState, string> = {
    done: 'bg-status-success border-status-success text-on-status',
    // not primary, which is red here and reads as an error
    run: 'border-status-active text-status-active bg-bg',
    fail: 'bg-status-error border-status-error text-on-status',
    wait: 'border-status-waiting text-status-waiting bg-bg',
    idle: 'border-border text-fg-muted bg-bg',
};

const STATE_LABEL_CLASS : Record<AnalysisStageState, string> = {
    done: 'text-fg',
    run: 'text-info-700 dark:text-info-300',
    fail: 'text-error-700 dark:text-error-300',
    wait: 'text-warning-700 dark:text-warning-300',
    idle: 'text-fg-muted',
};

const STATE_ICON : Record<AnalysisStageState, string | null> = {
    done: 'fa6-solid:check',
    run: 'fa6-solid:rotate',
    fail: 'fa6-solid:xmark',
    wait: 'fa6-solid:clock',
    idle: null,
};

function resolveProcessStage(
    status: `${ProcessStatus}` | null,
    progress: number | null,
) : { state: AnalysisStageState, sub: string } {
    switch (status) {
        case ProcessStatus.EXECUTED:
            return { state: 'done', sub: 'done' };
        case ProcessStatus.FAILED:
            return { state: 'fail', sub: 'failed' };
        case ProcessStatus.STARTING:
        case ProcessStatus.STARTED:
        case ProcessStatus.EXECUTING:
        case ProcessStatus.STOPPING:
            return { state: 'run', sub: describeActiveProcess(status, progress) };
        case ProcessStatus.STOPPED:
            return { state: 'idle', sub: 'stopped' };
        default:
            return { state: 'idle', sub: '—' };
    }
}

export default defineComponent({
    components: { VCIcon },
    props: {
        entity: {
            type: Object as PropType<Analysis>,
            required: true,
        },
        /**
         * Dots only — no stage labels, no sub-captions, tighter circles and
         * connectors. For places that show the rail as one line inside a
         * denser element (a project card row), where the full rail's ~250px
         * of labelled columns would dominate whatever it sits in.
         *
         * The stage computation is shared, so a compact rail can never
         * disagree with the full one about what state an analysis is in.
         * Dropping the visible labels would otherwise drop the meaning, so
         * each dot carries it twice: a `title` for pointer hover, and
         * `role="img"` + `aria-label` for assistive technology, which does
         * not reliably announce `title` on a non-interactive element.
         */
        compact: {
            type: Boolean,
            default: false,
        },
        /**
         * With `compact`: the names of the steps above the dots and the status
         * of this one below its dot, in five equal columns. The status is left
         * out once the step is done; its line stays, so rows keep their height.
         * Assistive technology gets one sentence instead of the dots.
         */
        current: {
            type: Object as PropType<AnalysisStageCurrent>,
            default: undefined,
        },
    },
    setup(props) {
        const stages = computed<AnalysisStage[]>(() => {
            const { entity } = props;

            const configuration : AnalysisStage = {
                key: 'configuration',
                label: ANALYSIS_STEP_LABEL.configuration,
                state: entity.configurationLocked ? 'done' : 'wait',
                sub: describeAnalysisConfiguration(entity),
                icon: entity.configurationLocked ? null : 'fa6-solid:lock-open',
            };

            let approval : AnalysisStage;

            if (!entity.nodes) {
                approval = {
                    key: 'approval',
                    label: ANALYSIS_STEP_LABEL.approval,
                    state: 'idle',
                    sub: 'no nodes',
                    icon: null,
                };
            } else if (entity.nodesApproved >= entity.nodes) {
                approval = {
                    key: 'approval',
                    label: ANALYSIS_STEP_LABEL.approval,
                    state: 'done',
                    sub: `${entity.nodesApproved} of ${entity.nodes}`,
                    icon: 'fa6-solid:thumbs-up',
                };
            } else {
                approval = {
                    key: 'approval',
                    label: ANALYSIS_STEP_LABEL.approval,
                    // nodes cannot approve before the image is built
                    state: entity.buildStatus === ProcessStatus.EXECUTED ? 'wait' : 'idle',
                    sub: `${entity.nodesApproved} of ${entity.nodes}`,
                    icon: null,
                };
            }

            const build = resolveProcessStage(entity.buildStatus, entity.buildProgress);
            let buildSub = build.sub;

            if (build.state === 'done') {
                const parts : string[] = [];

                if (entity.buildOs) {
                    parts.push(entity.buildOs);
                }

                if (entity.buildSize) {
                    parts.push(formatByteSize(entity.buildSize));
                }

                if (parts.length > 0) {
                    buildSub = parts.join(' · ');
                }
            }

            const distribution = resolveProcessStage(entity.distributionStatus, entity.distributionProgress);
            const execution = resolveProcessStage(entity.executionStatus, entity.executionProgress);

            return [
                configuration,
                {
                    key: 'build',
                    label: ANALYSIS_STEP_LABEL.build,
                    state: build.state,
                    sub: buildSub,
                    icon: null,
                },
                // nodes approve the built image
                approval,
                {
                    key: 'distribution',
                    label: ANALYSIS_STEP_LABEL.distribution,
                    state: distribution.state,
                    sub: distribution.sub,
                    icon: null,
                },
                {
                    key: 'execution',
                    label: ANALYSIS_STEP_LABEL.execution,
                    state: execution.state,
                    sub: execution.state === 'done' ? 'completed' : execution.sub,
                    icon: null,
                },
            ];
        });

        const resolveIcon = (stage: AnalysisStage) => stage.icon ?? STATE_ICON[stage.state];

        const currentView = computed(() => {
            const { compact, current } = props;

            if (!compact || !current) {
                return undefined;
            }

            const index = stages.value.findIndex((stage) => stage.key === current.step);
            const isFirst = index === 0;

            return {
                key: current.step,
                text: `${ANALYSIS_STEP_LABEL[current.step]}: ${current.status}`,
                status: stages.value[index]?.state === 'done' ? '' : current.status,
                class: [current.statusClass, isFirst ? 'whitespace-nowrap' : 'truncate text-center'],
                // the long words of the first step run to the right, from the edge of its dot
                style: isFirst ?
                    { gridColumn: '1 / -1', paddingLeft: DOT_INSET } :
                    { gridColumn: String(index + 1) },
            };
        });

        // the words of the caller for the current step, so the two never differ
        const resolveTitle = (stage: AnalysisStage) => (stage.key === currentView.value?.key ?
            currentView.value.text :
            `${stage.label}: ${stage.sub}`);

        const resolveName = (stage: AnalysisStage) => (stage.key === 'configuration' ? 'Config' : stage.label);

        return {
            stages,
            currentView,
            DOT_INSET,
            resolveName,
            resolveTitle,
            resolveIcon,
            STATE_CIRCLE_CLASS,
            STATE_LABEL_CLASS,
        };
    },
});
</script>
<template>
    <div>
        <template v-if="currentView">
            <span class="sr-only">{{ currentView.text }}</span>
            <div
                aria-hidden="true"
                class="mb-0.5 grid grid-cols-5 text-[0.6875rem] leading-4"
            >
                <span
                    v-for="stage in stages"
                    :key="stage.key"
                    data-name
                    class="flex justify-center whitespace-nowrap"
                    :class="stage.key === currentView.key ? 'font-bold text-fg' : 'text-fg/75'"
                >{{ resolveName(stage) }}</span>
            </div>
        </template>
        <div
            :aria-hidden="currentView ? 'true' : undefined"
            class="flex overflow-x-auto"
            :class="compact ? 'items-center' : 'items-start px-1 pb-1 pt-3'"
            :style="currentView ? { paddingInline: DOT_INSET } : undefined"
        >
            <template
                v-for="(stage, index) in stages"
                :key="stage.key"
            >
                <span
                    v-if="index > 0"
                    class="h-0.5 flex-1"
                    :class="[
                        stages[index - 1]?.state === 'done' ? 'bg-status-success' : 'bg-border',
                        compact ? 'min-w-1.5' : 'mt-3 min-w-2',
                    ]"
                />
                <div
                    v-if="compact"
                    role="img"
                    class="grid h-3.5 w-3.5 flex-none place-items-center rounded-full border-2 text-[0.4rem]"
                    :class="STATE_CIRCLE_CLASS[stage.state]"
                    :aria-label="resolveTitle(stage)"
                    :title="resolveTitle(stage)"
                >
                    <VCIcon
                        v-if="resolveIcon(stage)"
                        :name="resolveIcon(stage)!"
                        :class="stage.state === 'run' ? 'animate-spin' : ''"
                    />
                </div>
                <div
                    v-else
                    class="flex w-24 flex-none flex-col items-center gap-1 text-center"
                >
                    <span
                        class="grid h-6 w-6 place-items-center rounded-full border-2 text-[0.6rem]"
                        :class="STATE_CIRCLE_CLASS[stage.state]"
                    >
                        <VCIcon
                            v-if="resolveIcon(stage)"
                            :name="resolveIcon(stage)!"
                            :class="stage.state === 'run' ? 'animate-spin' : ''"
                        />
                    </span>
                    <span
                        class="text-xs font-bold leading-tight"
                        :class="STATE_LABEL_CLASS[stage.state]"
                    >
                        {{ stage.label }}
                    </span>
                    <span class="text-[0.68rem] leading-tight text-fg-muted">
                        {{ stage.sub }}
                    </span>
                </div>
            </template>
        </div>
        <div
            v-if="currentView"
            aria-hidden="true"
            class="mt-0.5 grid h-4 grid-cols-5 text-xs font-semibold"
        >
            <span
                data-status
                :class="currentView.class"
                :style="currentView.style"
            >{{ currentView.status }}</span>
        </div>
    </div>
</template>
