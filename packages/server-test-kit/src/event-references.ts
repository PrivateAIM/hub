/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import type { DataSource } from 'typeorm';
import type { EventReferenceMaps } from './types.ts';

function toEntityType(name: string): string {
    const base = name.replace(/Entity$/, '');

    return `${base.charAt(0).toLowerCase()}${base.slice(1)}`;
}

/**
 * Holds the event reference and realm maps of the telemetry producer to the
 * entity metadata of a service, which the maps cannot import. The maps arrive
 * as arguments, so this kit needs no dependency on server-telemetry-kit.
 *
 * Reports: no checked foreign key at all (a vacuous pass); a foreign key neither mapped nor excluded; a mapped key, target,
 * excluded key or realm key that does not exist; a type of the maps that no
 * service knows (`knownTypes`, when given), since a misspelled realm type
 * silently falls back to `realmId` and leaves its events realm-less; and an
 * entity without `realmId` but with other `*RealmId` properties that has no
 * realm key.
 */
export function collectEventReferenceViolations(
    dataSource: Pick<DataSource, 'entityMetadatas'>,
    options: {
        /** Entity types of this service. */
        ownTypes: readonly string[],
        /** Entity types of every service; defaults to `ownTypes`. */
        knownTypes?: readonly string[],
    } & EventReferenceMaps,
): string[] {
    const violations: string[] = [];
    let checked = 0;
    const own = new Set<string>(options.ownTypes);
    const known = new Set<string>(options.knownTypes ?? options.ownTypes);

    const entities = new Map(dataSource.entityMetadatas.map((metadata) => [toEntityType(metadata.name), metadata]));
    const properties = (type: string): Set<string> => new Set(entities.get(type)?.columns.map((c) => c.propertyName));

    const maps: [string, string[]][] = [
        ['EVENT_REFERENCE_KEYS', Object.keys(options.referenceKeys)],
        ['EVENT_REFERENCE_EXCLUDED_TYPE_KEYS', Object.keys(options.excludedTypeKeys)],
        ['EVENT_REALM_KEYS', Object.keys(options.realmKeys)],
    ];

    for (const [name, types] of maps) {
        for (const type of types) {
            if (options.knownTypes && !known.has(type)) {
                violations.push(`${name}.${type} is no entity type of any service`);
            } else if (own.has(type) && !entities.has(type)) {
                violations.push(`${name}.${type} is no entity of this service`);
            }
        }
    }

    for (const [type, metadata] of entities) {
        for (const relation of metadata.manyToOneRelations) {
            checked += 1;

            const key = relation.joinColumns[0].propertyName;
            const target = toEntityType(relation.inverseEntityMetadata.name);
            const mapped = options.referenceKeys[type]?.[key];

            if (mapped) {
                if (mapped !== target) {
                    violations.push(`${type}.${key} maps to ${mapped} but points at ${target}`);
                }
            } else if (!options.excludedTypeKeys[type]?.includes(key)) {
                violations.push(`${type}.${key} -> ${target} is neither mapped nor excluded`);
            }
        }

        const names = properties(type);
        const realmProperties = [...names].filter((n) => n.endsWith('RealmId'));

        if (!names.has('realmId') && !options.realmKeys[type] && realmProperties.length > 0) {
            violations.push(`${type} has no realmId and no EVENT_REALM_KEYS entry`);
        }
    }

    for (const [type, keys] of Object.entries(options.referenceKeys)) {
        for (const [key, target] of Object.entries(keys)) {
            if (own.has(type) && !properties(type).has(key)) {
                violations.push(`${type}.${key} is no property`);
            }

            if (own.has(type) && !known.has(target)) {
                violations.push(`${type}.${key} -> ${target} is no entity type`);
            }
        }
    }

    for (const [type, keys] of Object.entries(options.excludedTypeKeys)) {
        for (const key of keys) {
            if (own.has(type) && !properties(type).has(key)) {
                violations.push(`excluded ${type}.${key} is no property`);
            }
        }
    }

    for (const [type, key] of Object.entries(options.realmKeys)) {
        if (own.has(type) && !properties(type).has(key)) {
            violations.push(`realm key ${type}.${key} is no property`);
        }
    }

    if (checked === 0) {
        violations.push('no foreign key was checked');
    }

    return violations;
}
