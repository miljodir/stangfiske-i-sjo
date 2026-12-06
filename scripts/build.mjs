// Minimal CommonJS bundler without extra dependencies. The repository only has
// React and Miljødirektoratet's packages, so the prototype is written as CommonJS
// with React.createElement and bundled here for the browser.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'dist');
const requirePattern = /\brequire\(\s*(['"])([^'"]+)\1\s*\)/g;

function bundleJs(entry, nodeEnv) {
  const modules = new Map();

  function add(file) {
    if (modules.has(file)) return modules.get(file).id;
    const record = { id: modules.size, deps: {}, code: '' };
    modules.set(file, record);
    const source = fs.readFileSync(file, 'utf8');
    if (file.endsWith('.json')) {
      record.code = `module.exports = ${source};`;
      return record.id;
    }
    record.code = source;
    const localRequire = createRequire(file);
    for (const match of source.matchAll(requirePattern)) {
      const specifier = match[2];
      if (specifier in record.deps) continue;
      let resolved;
      try {
        resolved = localRequire.resolve(specifier);
      } catch {
        continue; // Optional or commented-out require; fails at runtime only if actually used.
      }
      if (!path.isAbsolute(resolved)) continue; // Node built-ins are not available in the browser.
      record.deps[specifier] = add(resolved);
    }
    return record.id;
  }

  const entryId = add(entry);
  const parts = [...modules.values()].map(
    ({ id, deps, code }) =>
      `${id}: [function (require, module, exports) {\n${code}\n}, ${JSON.stringify(deps)}]`,
  );

  return `(function () {
var process = { env: { NODE_ENV: ${JSON.stringify(nodeEnv)} } };
var defs = {
${parts.join(',\n')}
};
var cache = {};
function load(id) {
  if (cache[id]) return cache[id].exports;
  var module = (cache[id] = { exports: {} });
  var def = defs[id];
  def[0].call(module.exports, function (name) {
    if (!(name in def[1])) throw new Error('Module not bundled: ' + name);
    return load(def[1][name]);
  }, module, module.exports);
  return module.exports;
}
load(${entryId});
})();
`;
}

function bundleCss(file, seen = new Set()) {
  if (seen.has(file)) return '';
  seen.add(file);
  const source = fs.readFileSync(file, 'utf8');
  return source.replace(/@import\s+(?:url\()?['"]([^'"]+)['"]\)?\s*;/g, (_, target) =>
    bundleCss(path.resolve(path.dirname(file), target), seen),
  );
}

export function build({ nodeEnv = 'production' } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.cpSync(path.join(root, 'src', 'fonts'), path.join(outDir, 'fonts'), {
    recursive: true,
    filter: (src) => !src.endsWith('.css'),
  });
  fs.cpSync(path.join(root, 'src', 'maps'), path.join(outDir, 'maps'), { recursive: true });
  fs.cpSync(path.join(root, 'src', 'assets'), path.join(outDir, 'assets'), { recursive: true });
  const css =
    bundleCss(path.join(root, 'src', 'fonts', 'fonts.css')) +
    '\n' +
    bundleCss(createRequire(import.meta.url).resolve('@miljodirektoratet/md-css')) +
    '\n' +
    bundleCss(path.join(root, 'src', 'styles.css'));
  fs.writeFileSync(path.join(outDir, 'app.css'), css);
  fs.writeFileSync(path.join(outDir, 'app.js'), bundleJs(path.join(root, 'src', 'main.js'), nodeEnv));
  fs.copyFileSync(path.join(root, 'src', 'index.html'), path.join(outDir, 'index.html'));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dev = process.argv.includes('--dev');
  build({ nodeEnv: dev ? 'development' : 'production' });
  console.log(`Bygget prototypen til ${path.relative(process.cwd(), outDir) || 'dist'}/`);
}
