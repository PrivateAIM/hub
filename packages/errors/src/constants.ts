/*
 * Copyright (c) 2022-2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

export enum ErrorCode {
    // Generic
    BAD_REQUEST = 'bad_request',
    INTERNAL_ERROR = 'internal_error',

    // Identity Auth
    IDENTITY_UNAUTHORIZED = 'identity_unauthorized',
    // Adopted verbatim from authup's `JWTError` vocabulary, so a dead bearer
    // keeps its code across the boundary.
    JWT_INVALID = 'invalid_token',
    JWT_INACTIVE = 'inactive_token',
    JWT_EXPIRED = 'expired_token',

    // Entity Codes
    ENTITY_NOT_FOUND = 'entity_not_found',
    ENTITY_CONFLICT = 'entity_conflict',
    ENTITY_RELATION_INVALID = 'entity_relation_invalid',

    // Permission Codes
    PERMISSION_DENIED = 'permission_denied',
    // Adopted verbatim from authup's `PermissionError` vocabulary, so an
    // evaluator denial keeps its code across the boundary.
    PERMISSION_EVALUATION_FAILED = 'permission_evaluation_failed',
    PERMISSION_NOT_FOUND = 'permission_not_found',

    // Upstream Codes
    // Adopted verbatim from authup's `UpstreamTimeoutError`: an outbound
    // request that ran out of time.
    UPSTREAM_TIMEOUT = 'upstream_timeout',

    /**
     * Too many requests (429), e.g. failed authentications from one address.
     */
    THROTTLED = 'throttled',

    /**
     * A request body, or a part of it, over its size bound (413).
     */
    PAYLOAD_TOO_LARGE = 'payload_too_large',

    // Storage Codes
    STORAGE_INSUFFICIENT = 'storage_insufficient',

    // Analysis flow (hub-specific)
    ANALYSIS_REGISTRY_UNCONFIGURED = 'analysis_registry_unconfigured',
    ANALYSIS_NODE_REGISTRY_UNASSIGNED = 'analysis_node_registry_unassigned',
}
