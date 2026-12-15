/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export enum NodeComponentStatus {
    OK = 'ok',
    ERROR = 'error',
    DISABLED = 'disabled',
}

/**
 * The components a node may report. The set is closed: any other name is
 * rejected, so a new component needs a Hub release before a node reports it.
 */
export enum NodeComponentName {
    API = 'api',
    UI = 'ui',
    POD_ORCHESTRATOR = 'podOrchestrator',
    STORAGE = 'storage',
    MESSENGER = 'messenger',
    KONG = 'kong',
    IDP = 'idp',
    VICTORIA_LOGS = 'victoriaLogs',
}

/** The integer columns are 32-bit signed `int`: a larger value would fail the insert. */
export const NODE_COMPONENT_INTEGER_MAX = 2147483647;

/** The most components one status snapshot may carry; bounds the work before the uniqueness check. */
export const NODE_COMPONENTS_REPORT_MAX = 64;

/** The issue codes of the cross-field checks, so a client tells them apart without parsing the message. */
export enum NodeComponentIssueCode {
    NAME_DUPLICATE = 'node_component_name_duplicate',
    CHECKS_SUCCESSFUL_EXCEEDED = 'node_component_checks_successful_exceeded',
}
