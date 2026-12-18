// Deployment build only: no Node package or third-party fetch at runtime.
// Usage: node yakushima-walk/source/build_browser_bundle.mjs /path/to/esbuild
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
const bin=process.argv[2]||'esbuild'
const version=execFileSync(bin,['--version'],{encoding:'utf8'}).trim()
if(version!=='0.28.2')throw Error(`Use the pinned deployment compiler esbuild 0.28.2 (found ${version})`)
const cwd=fileURLToPath(new URL('../',import.meta.url))
const app=readFileSync(cwd+'index.html','utf8')
const boot=app.match(/<script type="module" src="\.\/(loading\.js\?v=[^"]+)"><\/script>/)
if(!boot)throw Error('Missing standalone loading guard')
execFileSync(bin,['walk.js','--outdir=.','--entry-names=walk-entry','--chunk-names=walk-part-[hash]',
  '--bundle','--splitting','--format=esm','--target=es2022','--minify-whitespace','--minify-syntax',
  '--charset=utf8',`--external:./${boot[1]}`],{cwd,stdio:'inherit'})
