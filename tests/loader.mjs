// tests/loader.mjs
// ESM on-the-fly loader for TypeScript files and @/ alias in Node 20
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const projectRoot = path.resolve(fileURLToPath(import.meta.url), '../../');

export async function resolve(specifier, context, defaultResolve) {
  // Handle @/ path aliases
  if (specifier.startsWith('@/')) {
    const subpath = specifier.slice(2);
    const basePath = path.join(projectRoot, 'src', subpath);
    for (const ext of ['', '.ts', '.tsx', '.js', '/index.ts', '/index.js']) {
      const candidate = basePath + ext;
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return {
          url: pathToFileURL(candidate).href,
          shortCircuit: true,
        };
      }
    }
  }

  // Handle relative .ts or extensionless imports
  if (specifier.startsWith('./') || specifier.startsWith('../')) {
    const parentDir = context.parentURL ? path.dirname(fileURLToPath(context.parentURL)) : projectRoot;
    const resolvedPath = path.resolve(parentDir, specifier);
    for (const ext of ['', '.ts', '.tsx', '.js', '/index.ts', '/index.js']) {
      const candidate = resolvedPath + ext;
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return {
          url: pathToFileURL(candidate).href,
          shortCircuit: true,
        };
      }
    }
  }

  return defaultResolve(specifier, context);
}

export async function load(url, context, defaultLoad) {
  if (url.endsWith('.ts') || url.endsWith('.tsx')) {
    const filepath = fileURLToPath(url);
    const source = fs.readFileSync(filepath, 'utf8');
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
      fileName: filepath,
    });
    return {
      format: 'module',
      source: outputText,
      shortCircuit: true,
    };
  }
  return defaultLoad(url, context);
}
