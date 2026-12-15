/*
 * Copyright (c) 2024.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { HTTPClientTimeout } from '@privateaim/server-kit';
import { Client } from 'hapic';
import type { ClientOptionsInput } from 'hapic';
import fs from 'node:fs';
import { extract } from 'tar';
import type {
    GitHubRepositoryBranch,
    GitHubRepositoryBranches,
    GitHubRepositoryCloneOptions,
    GitHubRepositoryTarballOptions,
} from './types.ts';

export class GitHubClient extends Client {
    constructor(options: ClientOptionsInput = {}) {
        super({
            ...options,
            baseURL: options.baseURL || 'https://api.github.com/',
            timeout: options.timeout ?? HTTPClientTimeout.SERVICE,
        });
    }

    async getRepositoryBranch(owner: string, repo: string, branch: string): Promise<GitHubRepositoryBranch> {
        const response = await this.get(`repos/${owner}/${repo}/branches/${branch}`, {
            headers: { Accept: 'application/vnd.github+json' },
            responseType: 'json',
        });

        return response.data;
    }

    async getRepositoryBranches(owner: string, repo: string): Promise<GitHubRepositoryBranches> {
        const response = await this.get(`repos/${owner}/${repo}/branches`, {
            headers: { Accept: 'application/vnd.github+json' },
            responseType: 'json',
        });

        return response.data;
    }

    async getRepositoryTarball(options: GitHubRepositoryTarballOptions): Promise<ReadableStream<Uint8Array>> {
        const response = await this.get(
            `repos/${options.owner}/${options.repository}/tarball/${options.branch}`,
            {
                responseType: 'stream',
                // the timer would keep running while the tarball is read
                timeout: 0,
            },
        );

        return response.data;
    }

    /**
     * Extract the branch tarball into `destination`, replacing what is there.
     *
     * GitHub wraps the repository in one top-level directory
     * (`<owner>-<repo>-<sha>/`), which `strip` removes. `strict` turns every
     * entry problem into a rejection at the first one, so a partial checkout
     * is never handed to the caller; a failing source stream rejects too.
     */
    async cloneRepository(options: GitHubRepositoryCloneOptions) : Promise<string> {
        await fs.promises.rm(options.destination, { force: true, recursive: true });
        await fs.promises.mkdir(options.destination, { recursive: true });

        const stream = await this.getRepositoryTarball(options);

        await extract({
            input: stream,
            cwd: options.destination,
            strip: 1,
            strict: true,
        });

        return options.destination;
    }
}
