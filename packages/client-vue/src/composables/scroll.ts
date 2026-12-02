/*
 * Copyright (c) 2025.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { nextTick, useTemplateRef } from 'vue';

// A scroll position within this many pixels of the bottom counts as "at the
// bottom" and keeps following the most recent entries after an update.
const BOTTOM_THRESHOLD = 24;

// A scroll position within this many pixels of the top counts as "at the top".
const TOP_THRESHOLD = 4;

/**
 * Preserve a sensible scroll position across a content update of a scrollable
 * element: a template ref key of the calling component, or a function that
 * returns the element (e.g. one a child component exposes):
 * - at the bottom -> keep following the most recent entries (stay at the bottom)
 * - at the top    -> stay at the top
 * - in between     -> keep the currently viewed entry in place
 *
 * `update` performs the content mutation; the scroll position is restored on
 * the next tick once the DOM has been patched.
 */
export function useScrollPreserver(target: string | (() => HTMLElement | null | undefined)) {
    const templateRef = typeof target === 'string' ? useTemplateRef<HTMLElement>(target) : null;
    const resolve = () : HTMLElement | null | undefined => (
        typeof target === 'string' ? templateRef?.value : target()
    );

    const preserve = async (update: () => void | Promise<void>) : Promise<void> => {
        const el = resolve();

        let atBottom = false;
        let atTop = false;
        let scrollTop = 0;

        if (el) {
            scrollTop = el.scrollTop;
            atBottom = el.scrollHeight - el.scrollTop - el.clientHeight <= BOTTOM_THRESHOLD;
            atTop = el.scrollTop <= TOP_THRESHOLD;
        }

        await update();
        await nextTick();

        const patched = resolve();

        if (!patched) {
            return;
        }

        if (atBottom) {
            patched.scrollTop = patched.scrollHeight;
        } else if (atTop) {
            patched.scrollTop = 0;
        } else {
            patched.scrollTop = scrollTop;
        }
    };

    return { preserve };
}
