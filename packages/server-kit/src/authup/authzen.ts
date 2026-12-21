/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type {
    AuthZENDecision,
    AuthZENEvaluationRequest,
    AuthZENEvaluationsRequest,
    AuthZENRequestOptions,
    IAuthZENClient,
} from '@authup/access';

/**
 * Settles `promise` no later than `signal` aborts, with the abort reason.
 */
function settleBy<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
    if (!signal) {
        return promise;
    }

    if (signal.aborted) {
        return Promise.reject(signal.reason);
    }

    return new Promise<T>((resolve, reject) => {
        const onAbort = () => reject(signal.reason);

        signal.addEventListener('abort', onAbort, { once: true });

        promise.then(
            (value) => {
                signal.removeEventListener('abort', onAbort);
                resolve(value);
            },
            (error: unknown) => {
                signal.removeEventListener('abort', onAbort);
                reject(error);
            },
        );
    });
}

/**
 * An AuthZEN client whose calls end when the decision point's signal aborts,
 * whatever runs before the request: the hooked Authup client first renews
 * the service token, which does not observe that signal. So the decision
 * point's `timeout` bounds the whole wait, not only the evaluation request.
 */
export class SignalBoundAuthZENClient implements IAuthZENClient {
    readonly evaluateMany?: (
        request: AuthZENEvaluationsRequest,
        options?: AuthZENRequestOptions,
    ) => Promise<AuthZENDecision[]>;

    protected inner: IAuthZENClient;

    constructor(inner: IAuthZENClient) {
        this.inner = inner;

        const many = inner.evaluateMany;

        if (many) {
            this.evaluateMany = (request, options) => settleBy(many.call(inner, request, options), options?.signal);
        }
    }

    evaluate(request: AuthZENEvaluationRequest, options?: AuthZENRequestOptions): Promise<AuthZENDecision> {
        return settleBy(this.inner.evaluate(request, options), options?.signal);
    }
}
