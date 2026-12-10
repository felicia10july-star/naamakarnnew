import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import ts from 'typescript';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');
const requireFromRoot = createRequire(path.join(ROOT, 'package.json'));

/**
 * In-memory TypeScript loader for workspace scripts and tests so they can
 * import `@/*` modules cleanly without a separate compile step.
 */
export function loadTsModule(relOrAbsPath, cache = new Map()) {
  const absPath = path.isAbsolute(relOrAbsPath)
    ? relOrAbsPath
    : path.join(ROOT, relOrAbsPath);

  if (cache.has(absPath)) {
    return cache.get(absPath).exports;
  }

  if (absPath.endsWith('.json')) {
    const parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    cache.set(absPath, { exports: parsed });
    return parsed;
  }

  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      resolveJsonModule: true,
    },
  });

  const mod = { exports: {} };
  cache.set(absPath, mod);

  const customRequire = (spec) => {
    let targetPath = null;
    if (spec.startsWith('@/')) {
      targetPath = path.join(ROOT, 'src', spec.slice(2));
    } else if (spec.startsWith('./') || spec.startsWith('../')) {
      targetPath = path.resolve(path.dirname(absPath), spec);
    } else {
      return requireFromRoot(spec);
    }

    const candidates = [
      targetPath,
      `${targetPath}.ts`,
      `${targetPath}.tsx`,
      `${targetPath}.json`,
      path.join(targetPath, 'index.ts'),
      path.join(targetPath, 'index.tsx'),
    ];
    for (const candidate of candidates) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return loadTsModule(candidate, cache);
      }
    }
    throw new Error(`Cannot resolve module '${spec}' from ${absPath}`);
  };

  const fn = new Function(
    'require',
    'module',
    'exports',
    '__filename',
    '__dirname',
    transpiled.outputText
  );
  fn(customRequire, mod, mod.exports, absPath, path.dirname(absPath));
  return mod.exports;
}
