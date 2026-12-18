// Deployment build only: no Node package or third-party fetch at runtime.
// Usage: node yakushima-walk/source/build_browser_bundle.mjs /path/to/esbuild [--check]
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const bin=process.argv[2]||'esbuild'
const version=execFileSync(bin,['--version'],{encoding:'utf8'}).trim()
if(version!=='0.28.2')throw Error(`Use the pinned deployment compiler esbuild 0.28.2 (found ${version})`)
const cwd=fileURLToPath(new URL('../',import.meta.url))
const app=readFileSync(cwd+'index.html','utf8')
const boot=app.match(/<script type="module" src="\.\/(loading\.js\?v=[^"]+)"><\/script>/)
if(!boot)throw Error('Missing standalone loading guard')
const verify=process.argv.includes('--check')
const out=verify?mkdtempSync(join(tmpdir(),'yakushima-bundle-')):'.'
try{
  execFileSync(bin,['walk.js','--outdir='+out,'--entry-names=walk-entry','--chunk-names=walk-part-[hash]',
    '--bundle','--splitting','--format=esm','--target=es2022','--minify-whitespace','--minify-syntax',
    '--charset=utf8',`--external:./${boot[1]}`],{cwd,stdio:'inherit'})
  if(verify){
    const expected=readdirSync(out)
    if(!expected.includes('walk-entry.js'))throw Error('Expected a built entry point')
    for(const name of expected)
      if(!readFileSync(join(out,name)).equals(readFileSync(join(cwd,name))))
        throw Error(`Rebuild before publishing: ${name}`)
    console.log(`Verified ${expected.length} reproducible public bundle files`)
  }
}finally{
  if(verify)rmSync(out,{recursive:true,force:true})
}
