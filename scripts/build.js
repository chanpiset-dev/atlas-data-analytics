import { build } from 'esbuild'
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = resolve(root, 'public')
const copy = (source, name) =>
  cpSync(resolve(root, source), resolve(output, name), { recursive: true })

// Discard generated files from older builds so obsolete scripts cannot be served.
rmSync(output, { recursive: true, force: true })
mkdirSync(output)
await build({
  entryPoints: [resolve(root, 'src/main.js')],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: true,
  outfile: resolve(output, 'app.js'),
})
copy('src/index.html', 'index.html')
const styles = [
  'base',
  'atlas',
  'charts',
  'drawer',
  'mathematics',
  'properties',
  'series',
  'responsive',
  'universe',
  'learning',
]
writeFileSync(
  resolve(output, 'style.css'),
  styles
    .map((name) => readFileSync(resolve(root, 'src/styles/' + name + '.css'), 'utf8'))
    .join('\n'),
)
for (const name of ['katex.min.css', 'fonts']) copy('node_modules/katex/dist/' + name, name)
copy('node_modules/katex/LICENSE', 'katex-LICENSE.txt')
