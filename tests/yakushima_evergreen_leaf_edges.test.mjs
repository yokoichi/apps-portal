import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {decodeEvergreen} from '../yakushima-walk/evergreen.js'
const raw=fs.readFileSync(new URL('../yakushima-walk/flora/evergreen-shrubs.ykb',import.meta.url))
test('each original evergreen variant still has rooted woody stems and natural, varied individual leaf tones',()=>{
 const b=decodeEvergreen(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength))
 for(const {vertices:v} of b){
  const tones=new Set(),wood=[]
  for(let i=0;i<v.length;i+=10){
   const k=v[i+6]
   if(k===42||k===51)wood.push(i)
   if(k===54||k===58)tones.add(Math.round(v[i+7]*255))
  }
  assert(wood.length>200&&tones.size>65,{wood:wood.length,tones:tones.size})
 }
})
