import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const repositoryRoot = new URL('../', import.meta.url);

const readRepositoryFile = (path: string): Promise<string> =>
  readFile(fileURLToPath(new URL(path, repositoryRoot)), 'utf8');

describe('DOCX parser dependency surfaces', () => {
  it('pins one exact mammoth version across manifest, lock, and browser import map', async () => {
    const [manifestText, lockText, indexHtml] = await Promise.all([
      readRepositoryFile('package.json'),
      readRepositoryFile('package-lock.json'),
      readRepositoryFile('index.html'),
    ]);

    const manifest = JSON.parse(manifestText) as {
      dependencies: Record<string, string>;
    };
    const lock = JSON.parse(lockText) as {
      packages: Record<string, {
        dependencies?: Record<string, string>;
        version?: string;
      }>;
    };

    const version = manifest.dependencies.mammoth;
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(lock.packages[''].dependencies?.mammoth).toBe(version);
    expect(lock.packages['node_modules/mammoth'].version).toBe(version);
    expect(indexHtml).toContain(
      `"mammoth": "https://cdn.jsdelivr.net/npm/mammoth@${version}/+esm"`,
    );
  });
});
