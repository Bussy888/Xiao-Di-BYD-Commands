import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { isAbsolute } from 'node:path';

// Resolve/read dependency files through Node so esbuild does not need to scan
// parent directories outside a restricted Windows workspace.
export function workspaceDeps() {
  return {
    name: 'workspace-dependencies',
    setup(build) {
      build.onResolve({ filter: /.*/ }, args => {
        if (isAbsolute(args.path) && args.path.includes('node_modules')) return { path: args.path, namespace: 'workspace-dep' };
        if (args.namespace === 'workspace-dep' || (isAbsolute(args.importer) && args.importer.includes('node_modules'))) {
          return { path: createRequire(args.importer).resolve(args.path), namespace: 'workspace-dep' };
        }
      });
      build.onLoad({ filter: /.*/, namespace: 'workspace-dep' }, async args => ({
        contents: await readFile(args.path, 'utf8'), loader: args.path.endsWith('.json') ? 'json' : 'js',
      }));
    },
  };
}
