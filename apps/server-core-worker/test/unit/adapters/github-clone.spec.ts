/*
 * Copyright (c) 2026.
 * Author Peter Placzek (tada5hi)
 * For the full copyright and license information,
 * view the LICENSE file that was distributed with this source code.
 */

import { MemoryTransport } from 'hapic';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import tar from 'tar-stream';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';
import { GitHubClient } from '../../../src/adapters/github/index.ts';

type TarballEntry = {
    name: string,
    content?: string,
    type?: 'file' | 'directory'
};

/**
 * A gzipped tarball laid out like GitHub's: one top-level
 * `<owner>-<repo>-<sha>/` directory holding the repository.
 */
async function createTarball(entries: TarballEntry[]): Promise<Uint8Array> {
    const pack = tar.pack();
    const chunks: Buffer[] = [];

    pack.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
    });

    const finished = new Promise<void>((resolve, reject) => {
        pack.on('end', () => resolve());
        pack.on('error', reject);
    });

    for (const entry of entries) {
        if (entry.type === 'directory') {
            pack.entry({ name: entry.name, type: 'directory' });
        } else {
            pack.entry({ name: entry.name }, entry.content ?? '');
        }
    }

    pack.finalize();
    await finished;

    return gzipSync(Buffer.concat(chunks));
}

function createClient(body: () => ReadableStream<Uint8Array>): GitHubClient {
    return new GitHubClient({ transport: new MemoryTransport({ fetch: () => new Response(body()) }) });
}

function streamOf(data: Uint8Array): ReadableStream<Uint8Array> {
    return new ReadableStream<Uint8Array>({
        start(controller) {
            controller.enqueue(data);
            controller.close();
        },
    });
}

describe('GitHubClient.cloneRepository', () => {
    const repository = {
        owner: 'privateaim',
        repository: 'master-images',
        branch: 'main',
    };

    let destination: string;

    beforeEach(async () => {
        destination = await fs.promises.mkdtemp(path.join(tmpdir(), 'hub-github-clone-'));
    });

    afterEach(async () => {
        await fs.promises.rm(destination, { force: true, recursive: true });
    });

    it('should extract the repository without its top-level directory', async () => {
        const tarball = await createTarball([
            { name: 'privateaim-master-images-abc123/', type: 'directory' },
            { name: 'privateaim-master-images-abc123/README.md', content: 'readme' },
            { name: 'privateaim-master-images-abc123/python/', type: 'directory' },
            { name: 'privateaim-master-images-abc123/python/Dockerfile', content: 'FROM python' },
        ]);

        // a stale file of an earlier clone must not survive
        await fs.promises.writeFile(path.join(destination, 'stale.txt'), 'stale');

        const output = await createClient(() => streamOf(tarball))
            .cloneRepository({ ...repository, destination });

        expect(output).toEqual(destination);
        expect((await fs.promises.readdir(destination)).sort()).toEqual(['README.md', 'python']);
        await expect(fs.promises.readFile(path.join(destination, 'python', 'Dockerfile'), 'utf8'))
            .resolves.toEqual('FROM python');
    });

    it('should reject when the source stream fails', async () => {
        const tarball = await createTarball([
            { name: 'root/', type: 'directory' },
            { name: 'root/file.txt', content: 'x'.repeat(4096) },
        ]);

        const client = createClient(() => new ReadableStream<Uint8Array>({
            start(controller) {
                controller.enqueue(tarball.subarray(0, 32));
                controller.error(new Error('connection reset'));
            },
        }));

        await expect(client.cloneRepository({ ...repository, destination }))
            .rejects.toThrow('connection reset');
    });

    it('should reject an entry that escapes the destination', async () => {
        const tarball = await createTarball([
            { name: 'root/', type: 'directory' },
            { name: 'root/ok.txt', content: 'ok' },
            { name: 'root/../../escape.txt', content: 'escape' },
        ]);

        await expect(createClient(() => streamOf(tarball)).cloneRepository({ ...repository, destination }))
            .rejects.toThrow();

        await expect(fs.promises.access(path.join(destination, '..', 'escape.txt'))).rejects.toThrow();
    });
});
