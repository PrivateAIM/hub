/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { Path } from 'pathtrace';
import type {
    IContainer,
    MountOptions,
    MountTarget,
} from 'validup';

/**
 * Everything `Container.mount()` accepts as the mounted value: a nested
 * container, a bare validator function, a validator object or a builder.
 */
export type MountData<C> = MountTarget<C>;

/**
 * `Container`'s mount surface with the key escape hatch closed.
 *
 * validup types the mount key as `Path<T> | (string & {})`, so **any** string
 * compiles. A stale or misspelled key silently stops validating that field and
 * the value is then dropped from the write — the request still returns `200`.
 *
 * These overloads are validup's own, minus that second arm. `Path<T>` still
 * admits the nested form (`registry.accountSecret`), so nothing legitimate is
 * lost; a collection is mounted on its own key with `arrayOf()` / `recordOf()`.
 */
export interface ITypedContainer<T extends Record<string, any>, C = unknown> {
    mount(container: IContainer<any, any>): void;
    mount(options: MountOptions, container: IContainer<any, any>): void;
    mount(key: Path<T>, data: MountData<C>): void;
    mount(key: Path<T>, options: MountOptions, data: MountData<C>): void;
}
