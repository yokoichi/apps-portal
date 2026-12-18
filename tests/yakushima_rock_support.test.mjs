import assert from 'node:assert/strict'
import {test} from 'node:test'
import {chunk,groundY,STRIDE} from '../yakushima-walk/world.js'

// Omit local chips whose true support is the sculpted slab, not groundY;
// they have their own sampled-shelf test. This checks the ordinary boulders,
// ford steps, ravine footing and gravel as physically joined shells.
const rockKind=new Set([1,8,20,23,26,35,36,52,76])
test('ordinary rock shells across the entire walk meet their rendered terrain',()=>{
 const totals=new Map()
 for(let tile=-1;tile<24;tile++){
   const {vertices,indices}=chunk(tile),n=vertices.length/STRIDE
   const sets=new Int32Array(n).fill(-1)
   const root=i=>{
     while(sets[i]!==i){sets[i]=sets[sets[i]];i=sets[i]}
     return i
   }
   for(let j=0;j<indices.length;j+=3){
     const a=indices[j],b=indices[j+1],c=indices[j+2]
     if(!rockKind.has(vertices[a*STRIDE+6]))continue
     if(sets[a]===-1)sets[a]=a
     if(sets[b]===-1)sets[b]=b
     if(sets[c]===-1)sets[c]=c
     const r=root(a);sets[root(b)]=r;sets[root(c)]=r
   }
   const foot=new Map()
   for(let p=0;p<n;p++){
     if(sets[p]===-1)continue
     const i=p*STRIDE,x=vertices[i],y=vertices[i+1],z=vertices[i+2],k=vertices[i+6]
     const r=root(p),d=y-groundY(x,z),tip=foot.get(r)
     if(!tip||d<tip.d)foot.set(r,{d,x,z,k})
   }
   for(const p of foot.values()){
      assert.ok(p.d<.036,JSON.stringify(p))
      totals.set(p.k,(totals.get(p.k)||0)+1)
   }
 }
 assert.ok(totals.get(1)>6500)
 assert.ok(totals.get(8)>1300)
 assert.ok(totals.get(26)>140)
 assert.ok(totals.get(35)>700)
})
