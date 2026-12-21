/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { buildQueryString } from '@privateaim/telemetry-kit';
import { describe, expect, it } from 'vitest';
import { collectLogFilters, decodeQueryOpen } from '../../../../src/core/query/index.ts';

describe('core/query decodeQueryOpen', () => {
    const labelsOf = (input: unknown) => collectLogFilters(decodeQueryOpen(input)).labels;

    it('keeps bracket label operands as the text the wire carried', () => {
        expect(labelsOf({
            filter: {
                refId: '007', 
                version: '1.0', 
                flag: 'true', 
            }, 
        }))
            .toEqual({
                refId: '007', 
                version: '1.0', 
                flag: 'true', 
            });
    });

    it('keeps expression label operands as the text the wire carried', () => {
        expect(labelsOf({ filter: "and(eq(refId,'007'),eq(version,'1.0'),eq(flag,'true'))" }))
            .toEqual({
                refId: '007', 
                version: '1.0', 
                flag: 'true', 
            });
    });

    it('round-trips string labels encoded by the telemetry-kit client', () => {
        const encoded = buildQueryString({
            filters: {
                refId: '007', 
                version: '1.0', 
                flag: 'true', 
            }, 
        });
        const input = Object.fromEntries(new URLSearchParams(encoded.substring(1)));

        expect(labelsOf(input))
            .toEqual({
                refId: '007', 
                version: '1.0', 
                flag: 'true', 
            });
    });

    it('still refuses a duplicate label', () => {
        expect(() => labelsOf({ filter: "and(eq(labels.refId,'a'),eq(x.refId,'b'))" }))
            .toThrow(/only be specified once/);
    });
});
