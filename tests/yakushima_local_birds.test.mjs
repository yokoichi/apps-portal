import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const root=new URL('../yakushima-walk/',import.meta.url)
const read=name=>fs.readFileSync(new URL(name,root))

test('the local bird asset has no reserved transfer padding and preserves its attribution',()=>{
  const audio=read('sound/birds-yakushima.m4a')
  const atoms=[]
  for(let n=0;n<audio.length;){
    const bytes=audio.readUInt32BE(n),tag=audio.toString('ascii',n+4,n+8)
    assert(bytes>=8&&n+bytes<=audio.length)
    atoms.push(tag);n+=bytes
  }
  assert(audio.length<=104000)
  assert.deepEqual(atoms,['ftyp','moov','mdat'])
  const credit=read('sound/sources.txt').toString('utf8')
  assert(credit.includes('https://creativecommons.org/licenses/by/4.0/'))
  assert(credit.includes('https://www.kahaku.go.jp/research/db/zoology/birdsong/'))
  for(const id of ['VT_YAK32','VT_YAK12','VT_YAK18','Zj_YAK01','Zj_YAK33','Zj_YAK25'])
    assert(credit.includes(id),id)
})
