// Young and mature leaves sculpted as real Blender meshes. Positions
// represent three visually authored glades, not botanical survey data.
import {path,limit} from './trail.js?v=7'
export const SHAPE_STRIDE=10,FLORA_SPAN=10
const sites=[
 // z, lateral offset, specimen, scale, angle, elevated host
 [27.17,2.34,4,.98,.48], [31.72,1.74,1,1.14,2.20], [33.96,-2.29,4,.83,-.71],
 [34.38,2.61,2,.92,1.16], [36.84,1.97,0,1.16,2.45], [38.27,2.09,3,.90,3.60],
 [40.75,-2.39,4,.82,1.21], [44.15,2.08,2,1.01,-.88],
 [125.92,2.34,0,1.01,2.23],[128.59,2.18,1,1.16,.75],
 [129.55,-1.78,2,1.10,1.88], [131.19,2.22,3,.81,-2.13], [132.77,-2.36,4,.85,-.92],
 [136.28,2.29,5,1.04,2.13], [138.33,1.87,1,1.19,1.48], [141.05,-2.47,4,.90,2.94],
 [269.81,2.18,0,.89,1.62], [272.42,-2.61,5,1.05,2.77], [275.92,-1.92,4,.91,.43],
 [280.65,1.59,1,1.12,3.41], [281.48,-1.53,4,1.06,.67],
 [282.87,-1.66,1,1.26,-.43], [283.78,-2.10,2,1.25,2.85],
 [284.81,1.78,2,1.40,.07], [285.08,-3.13,5,.83,-1.47,true], [286.87,1.78,3,1.05,2.27],
 [288.11,-1.74,0,1.21,-.32], [289.78,1.56,1,1.03,-.45], [290.63,2.13,4,.79,-.86], [293.09,-2.09,5,1.01,1.74],
 [295.56,2.70,0,.90,2.08], [297.70,-1.48,2,1.14,.67], [299.27,1.91,1,1.05,1.43], [303.14,-2.34,2,.91,.93],
 [306.26,2.46,5,1.04,2.68], [309.54,-1.93,3,.87,1.05], [314.11,2.4,0,.90,0],
 [320.34,-2.4,5,.81,0], [327.23,2.14,4,.79,.72]
]
export const floraNear=z=>z>14&&z<62||z>108&&z<157||z>250&&z<341
export const reservesFlora=(d,z)=>sites.some(p=>!p[5]&&Math.abs(p[0]-z)<1.38&&Math.abs(p[1]-d)<1.30)

export function decodeFlora(buffer){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<14000||buffer.byteLength>620000)
    throw Error('YLF1 bounds')
  const data=new DataView(buffer)
  if(data.getUint32(0)!==0x594c4631||data.getUint16(4,true)!==18||data.getUint16(6,true)!==12)
    throw Error('YLF1 header')
  const variants=[]
  let at=8
  for(let i=0;i<12;i++){
    if(at+8>data.byteLength||data.getUint8(at)!==Math.floor(i/2)||data.getUint8(at+1)!==i%2)
      throw Error('YLF1 order')
    const n=data.getUint16(at+2,true),len=data.getUint32(at+4,true)
    at+=8
    if(n<40||n>14000||len<90||len%3||len>30000||at+n*18+len*2>data.byteLength)
      throw Error('YLF1 counts')
    const vertices=new Float32Array(n*SHAPE_STRIDE),indices=new Uint32Array(len)
    let radius=0,minY=Infinity,maxY=-Infinity,leaves=0
    for(let j=0;j<n;j++,at+=18){
      const k=j*SHAPE_STRIDE,x=data.getInt16(at,true)*.001,y=data.getInt16(at+2,true)*.001,z=data.getInt16(at+4,true)*.001
      const norm=[data.getInt16(at+6,true),data.getInt16(at+8,true),data.getInt16(at+10,true)]
      const fine=Math.hypot(...norm),kind=data.getUint8(at+16)
      if((kind!==50&&kind!==51)||Math.hypot(x,z)>1.50||y<-.22||y>2.25||fine<28400||fine>37100)
        throw Error('YLF1 vertex limits')
      radius=Math.max(radius,Math.hypot(x,z));minY=Math.min(minY,y);maxY=Math.max(maxY,y);if(kind===50)leaves++
      vertices[k]=x;vertices[k+1]=y;vertices[k+2]=z
      vertices[k+3]=norm[0]/fine;vertices[k+4]=norm[1]/fine;vertices[k+5]=norm[2]/fine
      vertices[k+6]=kind;vertices[k+7]=data.getUint8(at+17)*1.28/255
      vertices[k+8]=data.getUint16(at+12,true)/65535;vertices[k+9]=data.getUint16(at+14,true)/65535
    }
    for(let j=0;j<len;j++,at+=2){
      const a=data.getUint16(at,true)
      if(a>=n)throw Error('YLF1 index')
      indices[j]=a
    }
    if(leaves<35||n-leaves<8||minY>.017||maxY<.19)
      throw Error('YLF1 botanical profile')
    variants.push({vertices,indices,radius,minY,maxY})
  }
  if(at!==data.byteLength)throw Error('YLF1 trailing data')
  return variants
}
export async function loadFlora(){
  try{
    const r=await fetch(new URL('./flora/understory.ylf?v=1',import.meta.url))
    if(r.ok)return decodeFlora(await r.arrayBuffer())
  }catch{/* Keep the analytic grove and native rock if the leaf kit fails. */}
  return null
}
// The optional small epiphyte grows into the actual upper triangles of
// the authored rock, not a constant height above the forest floor.
function rockSurface(hero,x,z){
  if(!hero)return NaN
  const v=hero.vertices,f=hero.indices
  let highest=-Infinity
  for(let i=0;i<f.length;i+=3){
    const a=f[i]*10,b=f[i+1]*10,c=f[i+2]*10
    if(v[a+6]===42)continue
    const ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2]
    const det=ux*vz-uz*vx
    if(Math.abs(det)<.000001)continue
    const px=x-v[a],pz=z-v[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det
    if(s>=0&&t>=0&&s+t<=1)highest=Math.max(highest,v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1]))
  }
  return highest
}
function placement(variants,{z,d,model,mult,phase,rock=false,seat=null},coarse,ground,hero){
  const x0=path(z)+d,z0=z
  const g0=ground(x0,z0)
  const g=seat??(rock?rockSurface(hero,x0,z0):g0)
  if(!Number.isFinite(g)||rock&&g<g0+.12)return null
  const mesh=variants[2*model+(coarse?1:0)]
  if(!mesh)return null
  const maxSlope=.81+.40*Math.abs(path(z+.4)-path(z-.4))
  const radius=Math.max(.27,mesh.radius)
  const scale=Math.min(mult,Math.max(.30,(Math.abs(d)-limit(z)-.260)/(radius*maxSlope)))
  const base=g-(rock?.038:.013)
  return {mesh,x0,z0,scale,phase,base,stem:base+mesh.minY*scale,g}
}

function packPlants(points){
  const vertices=new Float32Array(points.reduce((n,p)=>n+p.mesh.vertices.length,0))
  const indices=new Uint32Array(points.reduce((n,p)=>n+p.mesh.indices.length,0))
  const anchors=[]
  let p=0,j=0
  for(const {mesh,x0,z0,base,phase,scale,stem,g} of points){
    const c=Math.cos(phase),s=Math.sin(phase),v=mesh.vertices,node=p/10
    anchors.push({x:x0,z:z0,support:g,foot:stem})
    for(let i=0;i<v.length;i+=10){
      const xx=x0+(v[i]*c-v[i+2]*s)*scale,zz=z0+(v[i]*s+v[i+2]*c)*scale
      const yy=base+v[i+1]*scale
      // Keep a broad frame outside the player's capsule, including bends
      // between vertices and the pieces where adjacent samples overlap.
      const side=xx-path(zz),safe=limit(zz)+.225
      vertices[p++]=Math.abs(side)>safe?xx:path(zz)+Math.sign(x0-path(z0))*safe
      vertices[p++]=yy;vertices[p++]=zz
      vertices[p++]=v[i+3]*c-v[i+5]*s;vertices[p++]=v[i+4];vertices[p++]=v[i+3]*s+v[i+5]*c
      vertices[p++]=v[i+6];vertices[p++]=v[i+7];vertices[p++]=v[i+8];vertices[p++]=v[i+9]
    }
    for(const t of mesh.indices)indices[j++]=node+t
  }
  return {vertices,indices,anchors}
}

export function packFloraTile(variants,id,coarse,ground,hero){
  const here=sites.filter(s=>Math.floor(s[0]/FLORA_SPAN)===id)
  const points=[]
  for(const [z,d,model,mult,phase,rock] of here){
    const p=placement(variants,{z,d,model,mult,phase,rock},coarse,ground,hero)
    if(p)points.push(p)
  }
  return packPlants(points)
}

export const bedding=z=>z>21&&z<48||z>120&&z<148||z>264&&z<330

// Small lower-cost native mesh replacements for the old near leaf cards.
// The geometry was evaluated by Blender, even for these secondary plants.
export function packBeddedFlora(variants,[x,y,z],scale,seed,shrub,ground,seat=null){
  const d=x-path(z)
  if(!bedding(z)||Math.abs(d)>4.30||Math.abs(d)<1.17||Math.abs(y-(seat??ground(x,z)))>.16)
    return null
  const dice=Math.abs(Math.sin(seed+.171*x+z*.397))
  const model=shrub?2:dice<.30?4:dice<.64?0:1
  const p=placement(variants,{z,d,model,mult:Math.min(1.50,scale*1.29),phase:seed,seat},true,ground)
  return p&&packPlants([p])
}
