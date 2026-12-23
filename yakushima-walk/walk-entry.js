import{STOPS,advance,advanceManual,band,clamp,floor,heading,limit,mix,path,scramble,smooth}from"./walk-part-CGE5DE55.js";var lenses=[.82,1,1.6,2.35];function boundedLens(x){return Number.isFinite(x)?clamp(x,.82,2.5):1}function focalFor(w,h,zoom=1){return(h>w?1.08:1.54)*boundedLens(zoom)}function cameraRise(z){return mix(Math.atan2(floor(z+4)-floor(z),4)*.72-.107,-.178,smooth(534,550,z))}function nextLens(current){return lenses.find(x=>x>current+.025)??lenses[0]}function pinchLens(initial,from,to){return Number.isFinite(to)&&from>=12&&to>0?boundedLens(initial*to/from):boundedLens(initial)}function lensFrame(current,target,dt,reduced2=!1){return reduced2||Math.abs(target-current)<.006?target:mix(current,target,1-Math.exp(-Math.max(dt,0)*16))}function lensLabel(current){let x=Math.round(current*10)/10;return(Math.abs(current-.82)<.024?"0.82":String(x))+"×"}function dragGain(zoom){return 1/boundedLens(zoom)}function projection(p,zoom,w,h){let f4=focalFor(w,h,zoom);return[(2*p.x-1)*w/(f4*h),(1-2*p.y)/f4]}function zoomAnchor(oldPoint,newPoint,from,to,tilt,w,h){if(!(w>0&&h>0))return{yaw:0,pitch:0};let[a,b]=projection(oldPoint,from,w,h),[x,y]=projection(newPoint,to,w,h),elevation=(Math.sin(tilt)+b*Math.cos(tilt))/Math.hypot(1,a,b),base=Math.asin(clamp(elevation*Math.hypot(1,x,y)/Math.hypot(1,y),-1,1))-Math.atan(y),next=clamp(base,-1.42,1.42),bearing=(v,d,t)=>Math.atan2(v,Math.cos(t)-d*Math.sin(t));return{yaw:bearing(a,b,tilt)-bearing(x,y,next),pitch:next-tilt}}function tuneDisplay(scale2,settled2,samples2,slow,late,retina){let distressed=slow/samples2>.327,halfRate=retina&&late/samples2>.545;if(distressed||halfRate)return{scale:Math.max(.58,scale2*(distressed?.82:.885)),settled:0};let stable=slow<2&&late<4;return stable&&scale2<1&&settled2>=1?{scale:Math.min(1,scale2+.054),settled:0}:{scale:scale2,settled:stable?Math.min(2,settled2+1):0}}function fullSampleSurface(w,h,low,scale2){return!low&&scale2>=.995&&w*h<=17e5}function photoSurface(w,h,phone,maxTexture){let side2=Math.min(phone?1880:2320,maxTexture),area=phone?166e4:299e4,density=Math.min(side2/Math.max(w,h),Math.sqrt(area/(w*h)));return{width:Math.max(1,Math.floor(w*density)),height:Math.max(1,Math.floor(h*density))}}var waterProbeSites=Object.freeze([{name:"hiryu",origin:[-2.835575,1.333534,37.333332],inner:3.8,outer:15.4,near:[18,52],parallax:5.3},{name:"bridge",origin:[2.15496,-2.46638,67],inner:5.8,outer:21,near:[45,91],parallax:8.1},{name:"ford",origin:[-3.903986,6.338942,135.4702],inner:4.1,outer:13.5,near:[117,150],parallax:5.5},{name:"rill",origin:[6.206923,21.872179,270.107727],inner:1.9,outer:9,near:[249,287],parallax:3.5}].map(Object.freeze)),waterProbeNear=z=>waterProbeSites.flatMap(({near:near2},i)=>z>near2[0]&&z<near2[1]?[i]:[]);function localWaterProbes(gl3){let T=gl3.TEXTURE_2D_ARRAY,unit16=13,tex=gl3.createTexture(),W=512,H=256,D=waterProbeSites.length,allocated=!1,mask=[0,0,0,0],jobs=new Map,bind=()=>{gl3.activeTexture(gl3.TEXTURE0+unit16),gl3.bindTexture(T,tex)};bind(),gl3.texImage3D(T,0,gl3.RGBA8,1,1,D,0,gl3.RGBA,gl3.UNSIGNED_BYTE,new Uint8Array(D*4)),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.REPEAT),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE);let ready=i=>{if(jobs.has(i))return jobs.get(i);let job=new Promise(resolve=>{let img=new Image;img.onerror=()=>resolve(null),img.onload=()=>resolve(img.naturalWidth===W&&img.naturalHeight===H?img:null),img.src=new URL("./materials/water-probe-"+waterProbeSites[i].name+".webp?v=20261224.1",import.meta.url)}).then(img=>{if(!img||gl3.isContextLost())return!1;if(bind(),!allocated){if(gl3.texImage3D(T,0,gl3.RGBA8,W,H,D,0,gl3.RGBA,gl3.UNSIGNED_BYTE,null),gl3.getError()!==gl3.NO_ERROR)return!1;allocated=!0}return gl3.texSubImage3D(T,0,0,0,i,W,H,1,gl3.RGBA,gl3.UNSIGNED_BYTE,img),gl3.getError()!==gl3.NO_ERROR||(gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.generateMipmap(T),gl3.getError()!==gl3.NO_ERROR)?!1:(mask[i]=performance.now(),!0)}).catch(()=>!1);return jobs.set(i,job),job};return{prepare:z=>waterProbeNear(z).forEach(ready),ready:z=>Promise.all(waterProbeNear(z).map(ready)),bind,weights:(still=!1)=>mask.map(t=>Number.isFinite(t)&&t>0?still?1:smooth(0,680,performance.now()-t):0)}}var glVec=a=>"vec"+a.length+"("+a.map(x=>Number.isInteger(x)?x+".0":String(x)).join(",")+")",localWaterProbeGLSL=`
uniform highp sampler2DArray localWaterProbe;
uniform vec4 localWaterMix;
vec3 localReflection(vec3 p,vec3 ray,float lod,vec3 fallback){
 if(ray.y<.006)return fallback;
 float sum=0.;
 vec3 reflected=vec3(0.);
 ${waterProbeSites.map(({origin,inner,outer,parallax},i)=>`
 if(localWaterMix[${i}]>.006){
  vec3 centre=${glVec(origin)};
  float w=localWaterMix[${i}]*(1.-smoothstep(${inner.toFixed(3)},${outer.toFixed(3)},length(p.xz-centre.xz)));
  if(w>.008){
   // Modest position correction; no invented underwater surface, and
   // fade the cube's direction if the point leaves its sampled bank.
   vec3 direction=normalize(mix(ray,normalize(p+ray*${parallax.toFixed(2)}-centre),.53*w));
   vec2 uv=vec2(atan(direction.x,direction.z)/6.2831853+.5,acos(clamp(direction.y,-1.,1.))/3.14159265);
   vec3 pixel=textureLod(localWaterProbe,vec3(uv,${i}.0),lod+.25).rgb;
   reflected+=w*pixel*pixel;
   sum+=w;
  }
 }`).join(`
`)}
 return sum>.003?mix(fallback,reflected/sum,clamp(sum*.86,0.,.90)):fallback;
}
`;var kinds=new Set([0,2,6,25,36,40,73,47,44,79]),STRIDE=10;function farPreviewRange(z,center,direction){if(z<20||z>113)return null;let tile=center+(direction<0?-3:3);return tile>=-1&&tile<=7?tile:null}function farPreviewMesh({solid,sides:sides2}){let v=[],faces2=[];for(let[index,part]of[solid,...sides2].entries()){let{vertices:a,indices:f4}=part,mapped=new Int32Array(a.length/STRIDE).fill(-1);for(let i=0;i<f4.length;i+=3){let ids=[f4[i],f4[i+1],f4[i+2]],kind=a[ids[0]*STRIDE+6];if(kinds.has(kind)){if(faces2.length/3>=4e4)break;for(let id of ids){if(mapped[id]===-1){mapped[id]=v.length/STRIDE;let j=id*STRIDE;for(let k=0;k<STRIDE;k++)v.push(a[j+k])}faces2.push(mapped[id])}}}}return{vertices:new Float32Array(v),indices:new Uint32Array(faces2)}}var diffuseNear=z=>z>19&&z<535;async function decodeDiffuse(buffer){if(buffer.byteLength<21||buffer.byteLength>115e3||typeof DecompressionStream!="function")throw Error("Diffuse field bounds");let h=new DataView(buffer);if(h.getUint32(0)!==1497975857||h.getUint16(4,!0)!==64||h.getUint16(6,!0)!==277||h.getUint32(8,!0)!==70912)throw Error("Diffuse field header");let rd=new Blob([new Uint8Array(buffer,12)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),result=new Uint8Array(70912),off=0;try{for(;;){let{value,done}=await rd.read();if(done)break;if(off+value.byteLength>result.length)throw await rd.cancel(),Error("Diffuse field overflow");result.set(value,off),off+=value.byteLength}}finally{rd.releaseLock()}if(off!==result.length)throw Error("Diffuse field length");return result}async function loadDiffuse(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./materials/forest-irradiance.yil?v=20261218.3",import.meta.url));return r.ok?await decodeDiffuse(await r.arrayBuffer()):null}catch{return null}}var diffuseGLSL=`
uniform sampler2D skyAccess;
uniform float diffuseMix;
vec3 diffuseField(vec3 p,vec3 N,float age){
  vec2 st=vec2(clamp((.5+63.*(p.x+26.)/52.)/64.,.006,.994),clamp((.5+.5*p.z)/277.,.006,.994)*277./float(textureSize(skyAccess,0).y));
  vec4 shade=texture(skyAccess,st);
  float upper=mix(shade.r,shade.g,age);
  float west=(shade.a-.5)*(N.x*.20+.09);
  float view=sqrt(clamp(upper+west,0.,1.));
  vec3 warmth=mix(vec3(1.05,1.035,.93),vec3(.78,1.03,.93),shade.b);
  vec3 fill=warmth*(.66+.54*view);
  return mix(vec3(1.),fill,diffuseMix);
}
`;var GROUND_W=64,GROUND_H=1309;var GROUND_BYTES=GROUND_W*GROUND_H*4,groundContactNear=z=>z>5&&z<541;function combineGroundContact(sky,ground){if(sky.length!==70912||ground.length!==GROUND_BYTES)throw Error("Contact atlas size");let out=new Uint8Array(sky.length+ground.length);return out.set(sky),out.set(ground,sky.length),out}async function decodeGroundContact(buffer){if(buffer.byteLength<20||buffer.byteLength>39e4||typeof DecompressionStream!="function")throw Error("Contact field bounds");let h=new DataView(buffer);if(h.getUint32(0)!==1497842481||h.getUint16(4)!==GROUND_W||h.getUint16(6)!==GROUND_H||h.getUint32(8)!==GROUND_BYTES)throw Error("Contact header");let reader=new Blob([new Uint8Array(buffer,12)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),result=new Uint8Array(GROUND_BYTES),off=0;try{for(;;){let{value,done}=await reader.read();if(done)break;if(off+value.length>result.length)throw await reader.cancel(),Error("Contact overflow");result.set(value,off),off+=value.length}}finally{reader.releaseLock()}if(off!==result.length)throw Error("Contact size");return result}async function loadGroundContact(){try{let r=await fetch(new URL("./materials/forest-ground-contact.ygc?v=20261224.2",import.meta.url));return r.ok?await decodeGroundContact(await r.arrayBuffer()):null}catch{return null}}var groundContactGLSL=`
uniform float contactMix;
vec2 groundContact(vec3 p,float offset){
 float w=contactMix*smoothstep(12.,20.,p.z)*(1.-smoothstep(529.,536.,p.z))*(1.-smoothstep(5.1,6.25,abs(offset)));
 if(w<.003)return vec2(1.,0.);
 float row=p.z<210.?(p.z-12.)*2.:p.z<340.?396.+(p.z-210.)*4.:916.+(p.z-340.)*2.;
 vec2 uv=vec2((32.+offset*5.)/64.,(277.5+row)/float(textureSize(skyAccess,0).y));
 vec4 baked=texture(skyAccess,uv);
 return vec2(mix(1.,baked.r,w),w*baked.g*(1.-baked.r));
}
`;var barkDetailNear=z=>z>141&&z<428;var barkDetailGLSL=`
float barkDetailWeight(float z,float dist,float up,float moss){
 return smoothstep(148.,164.,z)*(1.-smoothstep(401.,425.,z))*
  (1.-smoothstep(6.,21.,dist))*(1.-smoothstep(.26,.79,up))*(1.-smoothstep(.29,.91,moss));
}
`;var stride=10,allowed=new Set([41,43,51,58]),placements=[[271.58,-1.96,.89,-.47],[277.42,2.45,.78,1.09]],wetFernSites=Object.freeze(placements.map(([z,d,scale2,yaw])=>Object.freeze({z,d,scale:scale2,yaw}))),wetFernNear=z=>wetFernSites.some(site=>Math.abs(z-site.z)<25);function decodeWetFern(array){let d=new DataView(array);if(d.byteLength<60||d.byteLength>248e3||d.getUint32(0)!==1498105393||d.getUint16(4,!0)!==1||d.getUint16(6,!0)!==18)throw Error("Wet fern header");let n=d.getUint32(8,!0),count=d.getUint32(12,!0);if(!n||n>12e3||count<3||count%3||count>36900||16+n*18+count*2!==d.byteLength)throw Error("Wet fern counts");let vertices=new Float32Array(n*stride),indices=new Uint32Array(count),p=16;for(let a=0;a<vertices.length;a+=stride,p+=18){for(let j=0;j<3;j++){let x2=d.getInt16(p+j*2,!0)/1e3;if(Math.abs(x2)>1.8)throw Error("Wet fern bounds");vertices[a+j]=x2}let x=d.getInt16(p+6,!0),y=d.getInt16(p+8,!0),z=d.getInt16(p+10,!0),length=Math.hypot(x,y,z),kind=d.getUint8(p+12);if(length<2e4||!allowed.has(kind))throw Error("Wet fern attributes");vertices.set([x/length,y/length,z/length,kind,d.getUint8(p+13)/255,d.getUint16(p+14,!0)/65535,d.getUint16(p+16,!0)/65535],a+3)}for(let j=0;j<count;j++,p+=2){let value=d.getUint16(p,!0);if(value>=n)throw Error("Wet fern index");indices[j]=value}return{vertices,indices}}function placeWetFern(geometry,site,groundY2){let{vertices:mesh,indices}=geometry,vertices=new Float32Array(mesh),centre=path(site.z)+site.d,level=groundY2(centre,site.z),s=Math.sin(site.yaw),c=Math.cos(site.yaw),stretch=site.scale;for(let i=0;i<mesh.length;i+=stride){let[x,y,z,nx,ny,nz,kind]=mesh.subarray(i,i+7),a=centre+stretch*(c*x-s*z),b=site.z+stretch*(s*x+c*z),bedding2=kind===41||kind===43?.82:clamp((.34-y)/.48,0,1),land=groundY2(a,b);vertices.set([a,level+(land-level)*bedding2+y*stretch-.032,b,c*nx-s*nz,ny,s*nx+c*nz],i)}return{vertices,indices}}async function loadWetFern(){try{let r=await fetch(new URL("./flora/wet-fern.ykd?v=20261219.2",import.meta.url));return r.ok?decodeWetFern(await r.arrayBuffer()):null}catch{return null}}var decodeYoungFern=decodeWetFern,youngFernSites=Object.freeze([[183.9,-2.55,.82,.41],[245.45,2.05,.82,-.82],[346.6,-2.05,.76,1.31],[369.5,2.05,.64,2.54]].map(([z,d,scale2,yaw])=>Object.freeze({z,d,scale:scale2,yaw}))),youngFernNear=z=>youngFernSites.some(s=>Math.abs(s.z-z)<24),placeYoungFern=placeWetFern;async function loadYoungFern(){try{let r=await fetch(new URL("./flora/young-fern.ykd?v=20261224.1",import.meta.url));return r.ok?decodeYoungFern(await r.arrayBuffer()):null}catch{return null}}var sun=[.433,.797,.421],len=Math.hypot(sun[2],sun[0]),east=[sun[2]/len,0,-sun[0]/len],cross=[east[1]*sun[2]-east[2]*sun[1],east[2]*sun[0]-east[0]*sun[2],east[0]*sun[1]-east[1]*sun[0]],shadowAxes=Object.freeze([{axis:Object.freeze(east),extent:27},{axis:Object.freeze(cross),extent:27},{axis:Object.freeze(sun.map(x=>-x)),extent:60}]);function shadowCutVisible(b,anchor){let q=b.slice(0,3).map((v,i)=>v-anchor[i]);for(let{axis,extent}of shadowAxes){let centre=axis[0]*q[0]+axis[1]*q[1]+axis[2]*q[2],radius=Math.abs(axis[0])*b[3]+Math.abs(axis[1])*b[4]+Math.abs(axis[2])*b[5];if(Math.abs(centre)>radius+extent+.15)return!1}return!0}var humusDetailNear=z=>z>242&&z<337;var humusDetailGLSL=`
float humusDetailWeight(float d,float z,float distance){
 return smoothstep(251.,271.,z)*(1.-smoothstep(310.,331.,z))*
 (1.-smoothstep(7.,15.,distance))*(1.-smoothstep(1.22,1.82,abs(d)));
}
`;var SUGI_RLE="/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AH8AAUr/AE4AAUMCcwFDLQABSgH6Abr/AEwAAbME8ycAAXwBAAFJAfkBuQFKA/oBev8ASwABswTzAUMiAAG9AgABTAH8AQABuQP5A/oBev8ASwABcwTzAXMiAAH9Ab0BAAF8AfwBAAT5BPoBSv8ASwAF8yIAAv0BAAF8AfwBugT5AXsD+gL5AbkBSf8ASAABswTzAUMhAAL9AQABegH5AfsC+QP9AbcG+QFJ/wBHAAFDBPMBcxsAAUoDAAFMAU0C/QFNAbkB+QH8AfsB+QL9AU0BAAG5A/kDef8ASAAF8xoAAUoBugMAAXwD/QG8AvkC+wH4Af0BuwL6AboE+gG6AUr/AEgAAXME8wFDGQABugH6AUoCAAF8AfwC/QH7AvkB+wH3AXMBSgr6Abr/AEcAAUME8wGzGAABegL6AboCAAL8Av0B+gL5AfcBuQG8AvwBuwN6AroDegH6AUr/AEcABfMXAAFLAXoD+gEAAUwD/AH9AvkB9wH6BfwBvAgAAUr/AEcAAXME8wFzFQABewH7BPoBegF7A/sBvAH5AfcD/Qb8/wBPAAFDBPMBsxAAAb4BTgIAAbsC+wT6BfsB9wL5AfoB+wL9AvwBvAF8/wAsAAFJJAABswTzAUMOAAFOAf4BfgEAAXsC+wb6BPsG+QP9Ab3/AC0AAXkBSQIAAfoBuh8AAXMF8wGzAUMMAAF+Av4BAAP7BfoBuwT7BvkB+gL9Ab0BTf8ALAABeQH5AXkBegL6AXoBAAFNHQAH8wGzAgABuwH7AnsBSwQAAX4C/gG9A/sD+gT7A/oG+QG6AX0BTf8ALwABuQL5AvsBegEAAf0dAAGzCPMBcwX7AUsDAAF+A/4C+wT6A/sB+gX5AnkBSf8AMwABSQL5AvsB+gF9Af0BfRwAAXME8wKzA/MB+QL6AfsBvQF9AU0CAAFOA/4B/QL8A/oE+wb5AUn/ADYAAboC+wG5AfoB/AF9HQAE8wFzAQABQwHzAfUB9wP6AfwC/QMABP4C/AP6AfMB+QH7Af0B+gT5AUkeAAFO/wAZAAG4AUsBewL5AbkBAAFLGwABswTzAU0BAAH8BvoB/AF9AwABfgL+Af0C/AH5AfoB9QX7AfoCeR8AAU4Bvv8AFQABegG6AvoBSgFzAboE+QG7AfsBfRkAAXME8wH9Ab0B/AH7AboE+gH7AbYEewL+Af0B/AH4AvMB/QH8BPsBSx8AAUwBAAL+/wATAAF6A/oBugMAAbcE+QH7AfwB/RoAA/MB9gP9AfwBuwH5AvMB9wH4AfUB+QH3AfsBewF+Af4B/QH1AfcD/AH9AfwB+wL8AU0eAAF6AXwBAAL+AU4CAAG8Afz/AA0AA/oBugr5AfsC/QF9GQABswPzA/0B/AL7AUMB9wH6AfgB9QLzAbMBQwFOAf4B8wH1AfkE/AP9AX0BTR4AAfsBuwEAAv4BfgEAAbwC/P8ADAABugF6AgABSQF5BPkBvAH7A/kBuwP9BgABfRIAAXMD8wH2Av0B/AL7AUsD+gH3AbYD9wG2AvMB+QH7AfoE+wH6AXobAAF6AUoDAAH8AfoBuwP+AbwC/AF8/wATAAFJAXkEAAF5AfUBfAP9AXsBSQH6AwACfRIABPMB+wH9AfwC+wG6AvoB+AHzA/sB+QH1AfMB9gL+BPwB+wFKHAABegH6AUoCAAL8AfoC/gT8AUz1AAFMHwABTAG8AfsBuQF3AfkB+gL9AXsB+QH6AwABvQH9EgABswTzAf0B/AL7AUoD+gH4AfUB+wH8AfoB9gLzAfwC/QH8AbsBeh4AAUoB+gF6AQABfAL8AfkB/AH+BPz2AAFMAfwBvAIAAk0XAAG9Av0B/AF8AUsC+wH1AfoBTQEAAvkBSQIAAv0SAAFzBPMB/QH8AfsBewIAAbsB/AL9AvYC/AH6AfYC/AL+AU4fAAF6AvoBugF8AvwC+gH+A/wBfPcAAvwBvAL9FwABfQP9AfwBvAT7AfoBugEAAvkBeQEAAX0B/QH8AUoSAATzAbcBfAH7AUsBAAFNBP0BvQHzAfYB/AJ8AfwB+AL5AbMBQxsAAUwCAAF6A/oB+wL8AfoB+QH9AfwBvAFMAQABeQFJ9QAD/AL9AU0WAAF9A/0B/AX7AvoBuAP5AQABfQH9AfsBegYAAX0LAATzAbMBAAG7AgABfQT9AboB+wH1AbMBQwIAAU0BcwPzAXMZAAFMAfwCAAF6BPoC/AH6AfkB+wH8AX4B+gT5AXnzAAF8AvwC/QF9BAABewG7DgABSQG5AfsD/QH8BfsC/AH7A/kBuQG9AfsC+gYAAf0BTQkAAUMBswTzAgABewIAA/0E+wH1AfMB+wG9Av0BvQG2AfYC+AF8AX0BTRIAAboCAAF8AfwBTAEAAXoE+gH7AfwBuQH4Af0C/gH7BvkBSfEAAbsC+gL9AX0DAAF7AfsBSwoAAU4BfgF7AbkC+QH6AfsB/QG9AXwG+wL9AfwB+gP5AfsC+gG7BAABfQH9AX0GAAFMAQABcwbzAUMEAAF7Af0F+wH5AfcB+wH8BP0B/AL7AfwC/QG9EQAB+gFKAUsBfAH8AbwBAAF6BPoC+wFDAfsC/gG6AXkH+QF57QABSgG6AvoB+wH5AfoB/QFNAgABSwL7CQABTgG+Af4B+gb5AbkBcwF8BfsB/AT9AfoC+QH7AvoB+wF9AXsCAAP9AXkD+QG5AvwBswfzAXMEAAF6AfwB+gP7AfoB/AH9AfsB9QH6Af0B/AT7Av0B+wGzAUMHAAR+Ab4BfgIAAXoB+gH7AXsBfAL8AfoB+QH7BPoBuQH7Av4BvQFNAQABSQJ5AUnvAAF6A/oE+QH3AX0DAAL7AbsJAAR+Ab4C+wF5AU4CSwFDAfYF+wb8AvkB+wL6AfsB/QH7AbsBfQL9AfsF+QH4BPMB+AL2AvMBswUAAfoBugG7A/sB/QH8AX0BQwHzAbkE+wL9AXgBswLzAXMBQwIAAU4Bvgj+AX4BegL7AbsBAAH8AfoB+QH6Af0B+wL6AfUB+wL+Af0B/AH9AX30AAG6AfoF+QH6AbYCAAF7A/sBSwQAAkwKAAFJAfkB+gF5AbkB9QT7AXwBuwG8AfwB+wH8AfoC9QL6AfsC/QH7A/0BfQFJAbkC+QH1A/MB9gH6Af0C+APzBQABSgEAAUsB+wH6AfsC/QF7AX0B/QH2AfkB/AF8Af0C/AG8AXwBcwPzAXgBvgH8BvkC+wG7AXwBuwP7AQABugL5AfsB/QL7AfgB+QH9AvwBvAL8Av0BTfMABfkC+gH5AbMBAAX7AUsBAAFMAbwB/AF8CQABSQX5AfgB+QG7AfsCuwH6AbkD+QH6AfgC9QH6B/0BfQFKAXoBdgTzAfgE/QH4A/MBQwcAAXsB+QH7Af0C/AH9Ab0B/AH2AfoG/AG8AXgB+AH2AfgB9gH6CPkB+gH8BPsBewH5AfoB/QL8AfoB9wP5AfoB+wG7AbwE/fIAAUkE+QT6AfkBcwH7AfoD+wG7AUwD/AF8CQAG+QH7AfoB/AH7AbsC+wL8AfsE+QH2AfMB+gb9AbwB+wH3A/MB9gH9AfwD/QG9BPMBcwgAAUkB+wH8AfoC/QFNAbwB/AH2AfgF/AF8Ab0D/QH2AfgH+QL6AXwBuwT7AfoD/QH7AfUG+QH7AbsBSwEAAU0BvQF99AABSgT6BPwB+gT7BPwBfAgAAXkF+QT6AfkB/AH7A/wC+wH6A/kB9wH4Bf0C/AH2A/MB9gG9Bf0BAAFzBPMJAAG6AfkB/AH9Ab0CAAFMAXwBtgH4A/wBvAEAAbkB+wH9AfwC8wH2BfkBuQF6AfoBSgF7BPsB/AX9AfwB+gP5AbkGAAFN9gABegEAAb0D/QG3BPsB/AH9A/wBfAgAAUkEeQX6AfcB+QL7A/wD+wH6AboB+gH5Av0B+wH9AfwB+QTzAfgG/QFNAQABcwTzCQABSQH5AbkGAAF6AXcB9gH8AbwBSQF5AvkB/AH7AfoC8wH1AfcB9gH5AbkCfAH8Ar0B+wL9AfsB/Af9AfwB+gF6/wABAAF5AboB/AF9AUsB+wH6AfsB/AP9AvwBfAwAAU0B+wX6AfMB+QH7A/wC+gH7AUsBAAFMAXwBswH4AfMB+gH3A/MB9gG5Bv0BfAMABPMBcwkAAUkBeQYAAXoB+gFDAbMBSQX5AvwD+gPzAfcC/AT9Af4B/AL7Av0B+wT9AvoBuv0AAUkBeQf5AfUB/AX9AfwBfAoAAX0D/QH8AvoB+wH9AfsB8wH7AvwB+gP5AgABvgL+AfsE8wH2AvgG/QH8BAAE8wFzEQABegH6AXoBuQH3AfsB+gH5AfoH/AL5AfoB/AX9Af4B+wH6AfYC+gH7A/0C+wL6Abr6AAG5CPkBeQG7AfoB+AT9AvwBfAEAAUwIAAFNAb0D/QH8AfoB/AL9AfgB9QH8AfsD+QH7AvwD/gH7A/MB+AL9AfsF/QH8AfsEAAFzA/MBsxEAAXoB+gP8AfgC/QX8Af0D/AH5AvwG/QH8AfMB9wX+Af0B/gH7AfoBugFK+wABSQZ5AgABfQH9AfsD/QH8AbwBTAIAAbwBTAkAAX0D/QH8A/0B/AH3AfUB+gP5AfsB/QH7Av4B+QPzAfoD/QG8Ab0E/QH8AfsEAAFzBPMRAAF6AfoD/AF9AfoB/AH9AfwC+wH8Av0B/AH7AfkC/AH7AfwE/QL8Af0F/gH9AfwBegFKLwABSdUAAX0E/QH2AbwC+wFLAQABTAH8AbwLAAT9AfwD+wH5AfcE+QH8AvsB9gLzAfUB9wX9AQABvQP9AfwB+wUABPMRAAJ6A/wBTAG8AfwB+QP7AfwD/QH6AfkD/AH6Av0F/AL9AfwE+wF7LwABudQAAX0G/QH4AbMC+wG7AQABvAH8AbwIAAFOAX4BAAFNAv0B/Ab7AfoD+QH6AfkD8wH5AvsB/AT9AgABvQL9AQABSwUABPMBcxEAAUoBvAH8AbwBAAG8AfwB+wH6A/wD/QH7AfkB+wL8AfoB9wj8AfsB/AH7AXoCewFKKAACegIAAUkC+dUAAU0BvQT9AfkB8wH1AfsBuwEAA/wBSwYAAb4B/gFOAwABvAj7AfcC+QH3AvMB9QH5A/sB/AL9Ab0BTQIAAU0B/QG7AUoGAATzAXMTAAG8AQABvAL9AfwB+wP8BP0B+gH5AfwB+wH3AfoB/gP8AfgB8wH4BfwBTCIAAU0B/QG7AUoEAAH6AXoBAAG5AvkBedYAAU0BvQH9AvwB+wH5AvwB+wF8A/wBuwUAAb4C/gQAAbsF+wH8A/sC9QLzAfcE+wT8Af0C+wH6AvsB+gG6BAABQwXzAbMUAAF8AfwB/QH+Af0C/AG7AfwF/QH7AfwB+QH7AfoD/QL+AfkC8wH4BPwBvAFMIQABfQH9AfoBegFKAQABegH6AfsB+gL5AbnXAAFNAX0E/QP8AfkBvAL8AvsEAAFOA/4DSwMAAfsE/AL7AfkB9QLzAfkD+wb8Af0B/Ab6AUoBAAFDAbMH8xUAAfwB/QL+Af0B+gEAAfsF/QH5AfUD+wH8AfsB+AG8AfsC+gH4AfMB9QH6BfwBfCAAAf0B/AP6AXoB+gH8A/naAAG6AbwB/QH8AvsB9QHzAfkC/AL7BAABvgP+AXsH+wT8AfkC8wH2A/4B/AH7Af4B/QT8Av0B/Ab6AXME8wH3BPMVAAH8Af0B/gH8Af0BeQEAAfoB+wL9AvwB9QH6BfsB9wGzAQAB+wH8AgABcwHzAfUB+gG8AXwBTAH8IAABfQH9AfwE+gL5AbkBSdoAAvoBegH6A/sB9QHzAfoD+wMAAU4E/gv8AfkC8wH5Af0D/gH7AfwC/QP8A/sB/QH8BPoB+APzAbMBQwH7BPMBcxQAAbwB/AH+AfsB/AF8AQABewL7AvwB+AH6A/wC+wL8AXgB9gL8AUwBAAF8AfoB9QHzAXMC/AG8IAABfAP9AbsB+gH5AbcEeQK5AUnVAAF6AvoBegG7BPsB+QT7AUsCAAG+AfwC/gH9CvwB9QLzAfsD/gb9A/wE+QL7A/oB+ALzAUMCAAF7AfUD8wFzFAABTAH8Af0C+wF7AQABuwL7AvwB9wX5BP0BvAf8AfoB9QHzAfgBTA0AAUoBugJ6CwABfQIAAUoB+gH8Av0BvQj5AbkCedQAAboC+gF6CvsBewEAAU4B+wH6AfsB/gG8AvsG/AH6AfcC8wH6AvYBugf9A/wG+QH6AfcB+AH9AfgBeAMAAXsB9wPzAbMSAAF6AgABTAH8AvsB/QEAAUsC+wL8AXwBugT5AfsD/QF8CfwB+gKzAUMKAAF6BPoBegsAAf0BAAF8AfwC+wG5AvkB9wH6BPkBuQFJ1wAD+gG6B/sB9wHzAfUBuwEAAXwC+gL+AfsD+gL7AfwB+wH5AfMD+QH7AfgC/AH5AfoB+wH9AfsB/QH6AvwC+wH6BPkB+AHzAfgD/QMAAXsBtgTzEgAB+gFKAgAD+wH9AQABfQG8A/wBvAG6AfkBAAH8AvsD/QEABPwBTAF8AvwBfAFMAQABcwHzAbMGAAFKAXoE+gFKBwABegG6AX4CAAF8AfwBAAT8AfoC+QK5BPkBedcAAXoC+gH7AfoI+wHzAvUBAAG6AvoB/gH8AfkF+gH7AfcB8wH7Av4D+wL8A/kB+AHzAfYB+QX8AfsC+QH4AvMB+gP9AU0EAATzEQABegL6AQABewP7Af0BvQH9AfYB/AH6BvkB+gH7AfwC/QEAAb0B/QL8AbMBeAF8BgABcwHzAnMBAAFKAboE+gG6AUoJAAH6Af4BvgEAAXwC/AH7AvwB+wH5AbUBuQH5AXwB+gG6AvkBudgAAvoB+wH6AXwC/QT7AUsBtwH6AfUBswL6AfwB/gX5BPsB9QP+AfkE/AL5AfoB/AL2AfkB+wX8AfsB+QLzAfgE/QG9BAAE8wFDEAABegL6AXoBewL7AfwB/gH9AvYB/AH7AfoI+QH7B/0BegG6AXoHAAH3AfMB9QX6AboFAAFJAXkEAAH8Av4BTgF8AfwC+wL8AfkB9wL7AfwB/QH8AX3bAAH5A/sBTAL8Af0C+wG7AvkC+gL3Af0B/gH6BfkE+wH8A/4B+QH7A/wB+gH5AfoC/AL5AfcB+gH3AfoC/AH6AfMB+AH6Av0B/AG8Av0EAAPzAfUBcxAAAXoD+gH8A/sBvgH2AfMB/AL7AvwBuwN5AboB+gG7Af0B/gb9AXsD+gG6AXoDAAFMAfwC8wH1AfkB+wG7AUsBSQF5B/kCuQEAAf0C/gK9AfwC+wH8AfkB8wH5A/sB/AP9An3VAAJ6AbkB+QP7AXwC/AJ8AXoC+QT6AfUB9gH8BfkB+gT7AfwC/gH8AfkB+gP8AfoB+QH6AbwD+gH7AfkB9wH1AvoB8wH2AvwB/QH7AfoBugF9Af0BfQMAAXMB8wL7AbsOAAFLAQABegH6AfsB/QH8AvsBuwGzAfUF+QFJAwABvgH+AbwB/QG+AX4BvQT9AX0BewH7BPoBugEAAbsB+wH8AfkC8wH2A/sB+gj5AXkC+QH9Af4B/QH8Af0C/AH7AvoB+QX7AfwC/QG9AU3SAAF6AboC+gP5BPsD/AEAAXsB+gL5A/oB+QH1B/kE+wH9Av4C+QH6BPwC+gFMAboB+gT7AfoB+ALzAfkE/AH6AgACvQMAAXMB8wP7AbsHAAN9AU0BAAG7AXsBAAF6AfoB/QH+Av0B+wH1AfMBeAH6BfkBuQEAAX0B/gG+AXMC+QG5AX0E/QFNAUsC+wF7AgABegP7AfwB+wP8AfoB+QP7AfoF+QH6AboB+QH7Av0B+wL9AfwB+wL6CPsC/AF80QABSgT6BvkC+gH7AvwBTAEAA/0F+gT5AfUB8wH2AfoD+wL+AfoC+QT8AbwBfAFJAUMBswH6BPsB+QLzAboF/AF6AgABTQG9AwABcwHzBPsFAAFNBf0C+wG6AQABegH8A/4B/QH6AfYB+wL9AfwF+QFJAbwB/gG3AUsC+gF5AX4D/QG9AgAD+wF7AgAC+wb8AvcB+wH5BPsD+QL8AvsB/gL8Af0C/AH7A/oD+wH8A/sB/AF81AABegG5B/kB+gP7AfwCvAH+Av0D+wP6AvkB+AHzAfYB8wH9AvsB/AH+AfwC+QH6Af0BTQL7AXsBAAGzAfMB+QX7AvoB/AFLAXsE/AFMAwABfQMAAXMB8wH3A/sBewMAAU0F/QH8AvsB+gF6AUsD/gH7CP0C+wH6AroB/AH6AbsD/AH+A/0BvQMAAbsD+wFLAQAC+wP8Af0B/AH6AfgB8wH1AfcB8wH1Af0B/AH5AvoD+wL5AfsC/AH6AvsC+gH7BvwBvAFM1gAG+gL5AvoD+wF8Af0C/gH9A/wB+wT6AfkB+AHzAfkB/QL7Af0B+wP5AboBTQEAAbsB+wG5A/MBuwH7AfwBuwF7BfwBewG8A/wBfAMAAU0EAALzAfkC+wG5AUMBAAFNBf0BvQF7A/sB+gH7A/4B+wr9AfwBegF8AfUB+wT+Af0BuwH9Ab0FAAT7AbsD+wT8AvoB+wHzAfYB9wP+AfYD+wL6AfkC+gH8AfsF+gL8Af0C/AG8AUzXAAFKAXoF+gL5AvoD+wEAAv0E/AH7AboB+gH5AfcC+AHzAfoC/QH8AvsBewG5AvkBTgIAAbYB+wH5AfMBswG6Af4B/QL+AfgF/AH7AUwD/AF8CAAC8wH1A/sB8wFzBv0BTQF7A/sC+gP+AfgI/QL8AfsBegGzAfsE/gF8CQABewT7AUsB+wT8Af0B/AH7AfwB+wHzAfcB+wH6AfUC8wH5AvoC+QL7BvoB+wT+Af0BTMcAAUkTAAG8AvsB+gP5AvoC+wP8Af0B+wT6AfwD/QL4A/0B/AL7AUoBSQH5AfoBAAFDAbMB8wH1AfsBQwG+Av4B/QH+AfsB9gb8AQABfAL8AXwIAAPzAfcC+wH1AfMB9gH7Av0B+wH5AbkE+wL6AfwB/gH2AXgBvQP9AU0DAAL8AXwB9QH7Af4B/AH7AX4HAAFNBAAC/AL7AQAF/AX9AfsB+AH6AvwB9wH2AfMB9QH4AvkB/AH9AfwF+gH9Bf4BvgFOxQABSQF5FgABugT5AfoB+wT8Af4E+gH3A/0B+gH1AfwD/QH8AvsBuwEAAUkBuAGzAvMBswFDAQABvQX9AfgG/AF8AgABTAG8AfwIAATzAbYBuwH5A/MBuQT5AfoD+wH5AfUC9gF3AgABvQH9AX0BAAFOAQABfAL8AfgBdgT5AbkBSQYAAU0BfQIAAb0B/QH8AvsBSwT8CP0B+gH4Af0BvQH8AfoC8wH3AfsB/QH4AfYF+gX+Ab4BTsYAAfkBeRQAAXsC+wT5AvoE/AH7A/kB9gH6Av0B+AH2AfsB/AP9AfwD+wG4AbMC8wGzAUMCAAFNAb0D/QH2CPwBfAQAAUwIAAFzA/MBtwH5AfoB9QPzAfUB+gL5AfoC+wH6AfUB+QH6BfkB+wG9Ab4BfgIAAvwB+QF6BvkBSQYAAf0BTQF9Av0B/AL7AXsF/An9Af4D/AF8AfgB9wL4AfUG+gH7Av4B/QH8AfoBSsYAAvkTAAF7BPsE+QL7BPwC+gH5AfgB+gH9AfkB9QG7AvsB/AP9AfwB+wH5A/MBcwUAAXoBuwH7AfoB9Qj8AUsNAAFzAvMB+AP5AfoB+QH1A/MB+AL5AvsB9QH5AvsD+gP5AfoB/gF+AXwD/AH7AvoB+wH6A/kBuQMAAUwCAAX9AfwC+wG7AfwBvAF8A/0BvQFNBv0B/gH9BPwC+wL8AfsM+sUAAXkC+QG8A3wQAAFLAbsC+wH6AvkC+gH8AfsD/AH7AfcB+AH6AfsB+gH1AvwD+wT9AfsB+QH6AvYBuQH5AXkCAAFKBfoG/AG8AbsOAAFzAvMB9gT5AvsB9wPzAXMBewH7AfcB+Qb7AfoD+QH7AboBfAT8AfsB/AL9AU0GAAF8AUwBAAb9AfsB/AH6AvsCuwH9Ab0CAAT9AX0B/AH9AfgE/AL7AfwB9QGzBPsI+gF6xQAC+QP8Af0BvhMAAXsB+wH6AvkB+gP8BfoB/AH2BPwC+wH8A/0J+QFJAboF+gL8AbwBTAH8AbwPAAFOAbcC8wH2BPkB+gP7AfkB9wH1AfYB8wH5CPsD/gH7AfoBvAL8AbwF/QG9BgABfAH8AbwG/QH8BP0B+wH5AbsDAAP9Ab0BAAH6AfsB+QH7ArwC/AF7AbsBAAGzAfkE+wN7AfsBugN6vQABegYAAUMBtwL6AvwB/hMAAXoB+gP5AvoB+wH8AfUB+QT6AfUB+QH7A/wC+wP9AfoK+Qb6AvsBSwEAAUwOAAFOAb4B/gH5AvMB9gP5AvoC/AT7AvMB9wL8AfoD+wH9Bf4B+wH6AvsBAAF9Bf0BTQYAAvwBvQr9A3kDAAF9Av0CAAT5AfcBQwMAAX4BfAH6AvkB9wH4AfwE+wG7wAAB+gMAAUoBuwP7AvoBegH+Ab4BSRIAAfsB+QL7AvwB+wH5AfcB9QH8A/sB+gT5AfsB/AL7Af0B/AH5AfsB/Ar5A/oBugP7EAABvgP+AfkD8wH4AvkB+gX8AvsC9wHzAfoB/AP9AfwB+gP5AfoB+wGzAXoC+wH6AUoDfQkAAvwBvAT9AfoC+wL5AU0GAAFMAfwB/QF9AXkC+QH6AvsB9gF3AfwC/gH9AfoB+wG6AXMB8wH1A/sBu74AAn0BegH6AgABegL6A/sD+gG8AbsB+QFJEAABTAG8AfwD/QH8A/kF/AH6BfkD+wH6AvkB+wP6BfkBeQH5AfUB+AL5AbkD+w8AAX4E/gH7BPMB9gL6BvwC+wH5AfUB8wH2AfwE/QH8AfoE+QH6BPwCfAFMCQAB/AH7AfwBTQP9AfUC+QG5CAAB/AP9AU0B+QH6AfwD/QH4AfoB/gH9AvoB+wF7AQABeAH2AfMB9QG4AUsB+wJ7uwAC/QH6AboBSgT6AXoD+wL6AXoB+gL7AU0BAAJ6AQABTAMAAUsFewIAAfwE/QH1AfoD+QP8Af0B/AT5AfoBeQEAAfsD+QH6AfkE+gF6AUkCAAG1AfYE+QH6AvsPAAG+Bf4F8wP6A/wB+wL6AfsB/AH4AvMB9gH6Bv0C+wG6BvwBTAIAAUoHAAH8AfoB+wEAAU0B+gP5AbkCAAF5AUkEAAG8AfwD/QG9AfkB+gH8A/0B/AH6Ab4BewF6AvsBewF+Ab0C/QHzAboB+gP7AbsBAAR9tQAB/QH8AfoBugEAAXoBSgFJAQABuwb7AvwB+QH8AfoB+wH6AvwBAAG7CPsBuwH8BP0B9QP5AfsE/AH7BPkC+gF7AbkG+QH7AvwBvAFNAQABQwH1BfkBAAG7AfsOAAFOBf4BfgXzBPoB+wX6AfsB/AH6AfYC8wH4Af0G/gH8AboIAAH6AboEAAFJAQABegH6AfsBAAKzAUoCegH6AXoBAAG5AXkDAAFMAfwE/QH8AfkB+gG7Bf0BtwJ5AfoB/AT+Af0B+gH4Af0D+wX9Ab20AAFMBPwC+wH6AfkBewH7AvoE+wP8AvoB+wP8AgABuwf7AfoB/AT9AfcC+QT6A/sB+gP5AvoB+wX5AfsG/QH7AfMBeQT5AbkCAAG7DgABvgT+Ab4BTgTzAUMM+gH5AfYD8wH2BP4B/QL6AXkDAAFMAwABegL6AUoCAAFJAXkBSgL6AfsBswHzAQACewG6AvoBugL5AUkCAAF8AvwD/QH6AfkBuQFNBf0BvQH5AfsB+QT+Af0B/AH7AfoBfQHzAbkBfQX9AU2yAAFLAXsBuwP8AbwC+wP6B/sD/AH6AvsB/QL8AU0CAAF7AfsE/AH7AfoB+wH6AfgB+QH4AfoC+QH8AbsC+gL7AfoC+QH2AfkB+gH8Af0B+wP5AvsG/QHzAfkB+gT5AXkQAAFOBP4BvgIABPMBAAG6AvsB+Ab6AfsC/AH5AfYB+AHzAfUB9gL+AfsE+QG6AU0BAAJ8AgAE+gIAAbkB+QG6AvoB+AH1AbgD+wG7AUsBegG6AvoBugFKAUsB+wP8Af0B+QH4AfsBvAG9BP0B/AF6Bv4B/QL8AvoBAAFDAfcB+wP9Ab0BfbEAAUsG+wL8AvsC+gj7Af0B/gH9A/wB/QL8Ab0BfQG9AX0G/AH7AfkB8wH5AvsC+QH6AbgBswHzAfcC+wP6AvkB+wL9AfsE+QH6AvwCfQFNAbMBdgF6AfoD+QF5AUkQAAF+A/4BvgMABPMBAAF8AvwB+gH5AvwB/gL7BPwB+gL5AfUC8wf5AgABfAH8AUwBSgT6AboBAAP5AfoB9wHzAfoG+wG7AkkC+QG6BPsB/AH4Ab0I/QEAAXwBfgG5AfYB+wH8AfoB+wH8AfsC+gF6AXsB+wH3AfYB/QG9AUwC/AT9AX2sAAFLAbsE+wH5AbYC+wL6AfwH+wH9Bf4C/QH8AvsB/AL7BfwB+gHzAfUD+wL6AfkB+AH2AfoC/AP7AvoB+AH7Av0B+wX5AvoBugEAAbMBQwG5AvoC+QF5EgAD/gG+BAAE8wEABfwC/gH7AfMB9wT8AfsD+QH2AfMB9wb5Av4B/QP8BfoBSgG5A/kB8wH3AvkG+wH6AQABuQH5AfoD+wH5AbMC/gFOA30D/QF9BAAB+wH4AvkB+wH8AboC+gFKAXsC+wH4AfUBeAT8Af0BvQFNAQABegFKrQABewG6AvoB+AH1AfkC+gH8A/oD/QH8Af0F/gL9AvwF+gL7A/wB9gH6AfwC+wH6AvkB+gF7AbwBuwT7AvoD+wH5AfoB+QH6A/kB+gH7AfoBuAH2A/kB+gL5AXkRAAF+Af4BvgFOBQAE8wEAA/wC+wH8Af4C9QHzBfwC+QL2AfoB8wH3AvkD+gH8Av0C/Ab6AboBeQH5AvUB9wT5BvsBugG7AfkB+gP7AUMBAAG+Av4BTgIAA/0FAAH9AboB+QF5AUkB/AH7AvoCAAG7AXsCSQG2BfwB+wL6AXqtAAFJBPkBuwFDAfUC+gG8AfoB+wH8Af4E/QX+A/0C+wf6AfwB/QH8Av0C+wH6AvkBeQFKAXwE+wH6AfkB/AP9AfkD+gL5AfoB/AL7AfgD+QL6AvkBSREAAk4HAATzAQAD/An7AvwB+wH6AfkD/AH7AfYB8wL7A/oE/Af6AfkC9wj5AfoB/gF+AfkB/QL7AfoB+QH2AfoB/QH8AbwC/gF+AgAC/QF9BAABTQH9Ab0DAAFMAfsC+gYAAX4B/QH8AbwB+wP6AXqsAAFJAbkE+QH6AvsB+QL6AboB+wL+Bf0D/gL7Av0B/AL7AvoB/AP6AfwB/QH8A/0C+gG6A/kD/AL7AfoB+wT9AfsB+gH4AfsB+gL5AfwB/QL7BPkB/AH6AfkBehsABPMBfQH9AvwB+gj7A/oC+wf8AfsE+gH7AfwB+wf6AfcB9gj5AfoB+wH+AX4BuQL9AfsB9wH2A/wB/QH8Af0B/gF9AgABfQG9BQABTQL9AU0EAAH6AUoGAAF+Af0BeAG2A/sBS60ABfkE+gH8AfoB+QH6Af0B/AH6A/sB+gH7AfwD/QH2AfoD/QH8AfsB+gL5AvoB/QL8A/0C+gFKAbkC+QH8Av0B/AP5AvsC+QP6AvsC+QP9AfoD+QH6AfwC+gG7AUwaAATzAv0B/AL6C/sD/AH7BfwB+wH2AvkB+gH7AvwH+gH3AfYH+QL7AfwB/gF+AUkC/QH2AvsBvAP8Af0B/AF9AUwCAAJNBgAC/QF9BAABegcAAX4BvgEAAf0BtgH5AvsCuwJ7AbsBS6YAAXkBuQF5AboB+wT8AfoC/QH5BPoD+wL6Bf0B+AH3AfsB/AX5AfoB+AL8AvsC/QH7AfoBAAF9AbkB+QH6A/0C+QF5BvkD+wH5AfUD/QP5AfoC/AH7AvwNAAFLAnsBSwoABPMD/QH7AfoJ+wX8AfsF/AH3AfoD+QH6A/sC+gL7AfoB+AH1AXkB+gP5BPoC+wH+AU4BAAH9AfYBQwH7AUsBAAFMAnwBAAFNDAABfQH9AX0MAAJ+AX0B/QFNAbgB+QL7A3sBS6cAAUkDAAH6AfsBfAF+Ab4C/QH7AvkB+gH4A/sC+gX9AfwC+wH8Af0B/AH6AvsB/AH+Af0C/AL7AU0B/QG7AfoCAAFMAfsB+QL8AfsC+gf5AvsC+QH7A/0D+gb8AXoJAAF7AbsF+wcAAUMBcwTzAfgE/Qn7AfkB+wX8AfsC/AL7AvwB+QH4AfYF+wH6AvwB9wH1BPkF+gL7AbsBvgFDArMBuwL7AXsTAAH9AX0NAAFOAv0BvQFLAfwB/QFNrwAD+gF6AUoB+gH9AfsC+QH6AfMB9wH9AfwB+wH5Bf0D/AT9AfwD/gH9AvwB+wH8AfoBfAF6AfoD/AK8AfsB/AH7AfoG+QH6A/wB+wH6AfkD/QP6BvwBugEAAU0BfQFLBAAI+wG7BAABQwGzB/ME/QH8CPsB8wH1AfsE/AT6AvsB/AH4AfUB8wH3BfsC/An5AXoBewL7AXsBeAHzAfcC+QP7AbsSAAF9Ab0OAAF9Av0B+wL9AX2vAAFKBfoB/gH7AvkB+wH9AfgB+gL9AfkB/AH+Bv0B/AH6AfwB+QH7A/4B/QL8AfsB/AH6AnoB+gX8AbwB9wj5AfsC/AL6A/sB+gH5AvwB+wb8AfoBAAL9AQACuwFLAkkBuwf7AUsBAAFzCvMF/Qj7A/gB+wF8AvwD+gP7AvwB9gH3AfMB+QP7BPwC+gf5AfoC+wH1AfMC+gP5A/sBexIAAb0OAAF9Av0B+wH8Af0BfbAAAUoE+gH9AfsD+QL9AfUC/AH5AfoB/gH9AfwC+wH8AfoE+QH7A/4D/AL6AfsBegEAAboC+wP8AfoB9gL6AfkBuQJ5AbkB+QF5BPoD+wL1AfsH/AH7AfoBvQL9AX0BAAL7AfkI+wH5AfUF8wGzAXMBAATzBf0B/AH7AnsE+wL9AfsB9QFJA/wD+wH5AfoE/AH7AvcB+QH1AfkD/AF6AfoD+wH8Av0E+wHzAfkC+gP5AfoD+wFLEgABTQMAAb4BTggAAU0B/QH8AvsB/AF5sAABuQH5AfwC+gH8Af0D+QH7Af0F/AT7AfwB+wX5Af0B/gH9AfoB/QL8A/oBSwF7AvoB+wL8AfoBswF8AvsB+QFJAgABeQH5AXoG+gL7AfoB9Qf8AfsB+gP9AX0BAAG5AfkI+wH5AfUC8wH2AfMBcwQABPMBTQT9AfwBugFLBPsB/AP9AfsB9QH7AfwD+wH6AvkB+gP8AvsB9QHzAfgD/AG8AQAD+wL6AfsB/QH8A/sC/QH8AfoBuQP5AvoC+wFLEwABfgL+AUkJAAFNAfwC+wH6sAACuQF5AbwB/QH8AfoB/QP5AfoI/AH3Av0G+QH+Af0B+QT8AfsB+gG6AUsE+wH8AfsBtQEAAXwC/AF7BAABuQF5AfkE+gL7AvwB+AH3AfwB+gT8Af0B+wH9AfwB/QF9AQAC+QFLAbsH+wH5AfgB+wG6BgAE8wEAAU0E/QIABPsB/AP9AfwB+QH4AvsB+gT5AvsC/AP7AfUB9gH6A/wB/QH8AfoB+QH6AfsC/AL3AvsE/QG9AboDeQFJCQABfAMAAX0BTQUAAU4D/gG+AfkKAAL7AbsBSbIAAUsC+QH6AfcB+AH6AvkC/AL7BvwC/QH8AfoC+QH6AfkB+gL5AfoC/QH8AvoDAAFLA3sBuQF5AgAC/AG8BQABSQEAAXkBAAFKAbsF/AH3AfwB+wP8AfsB/QH8AfoC/AF9AXkB+QG5AgABtgH3AfkD+wH6A/0BewYABPMCAAFNA/0CAAT7AfwD/QH7Af4B9gFDAXoBSgL6AfkI+wH8AfoB8wH2AfwE/QP7AfoC8wH6AvwF/QG9DQAB/AFMAgABfQH9AbwBTQIAAU4E/gF7AfkBSQgAAboCuwFLsgABuQX5AfoB9QH4AfkD/QH8AvsC/AL9AfoB8wH8Af0B+QH6AfsF+QH8Af0B/AL5BgABswL5AgABTAL8AUwJAAG8BPwBuwG8AbYB9wH6A/sC/QP8AXwC+QG6AbwB+gH2A/MBswH2BP0BuQYABPMDAAFNAv0CAAT7AbsC/QH8AfsC/gH2AbkM+wL8AfoB8wH2Bf0B/AH7AfcB8wH6AfwE/QG9An0NAAF8AfwBvAMAAb0C/QF9AQABfgP+AX4BAAH5AbkCAAFNAgABSgF6AvoBS7MAAXkF+QH6AvsB+QH2AfwB/QL7AvoB/AH9AfsB/QL5AvsC+gb5AbkBTQG6AvkBAAF9AU0CAAG4AfgB+QH6AUsCAAG8AfwBfAoAAXwBvAX8AfkB9wH6AvwD/QP8AfoB+QH6A/wB+AFzAUMB9QL7AfwB+gL5BgAD8wFzBAABfQH9AgAE+wFLAX0BvQL7Av4B/QH5CPsB+gP7BPwB9gHzAfoB+wH8AfsD/AH5AvsD+QH8Af0BTQ4AA/wBTAEAAXkBegH8Av0BAAH7Av4BvgIAAvkBTQH9AX0BSgG6A/oBSrYAAUkBeQG6AfsBuwP7AfkB9QH9AfoC+QH6Av4B/QL7AfwB+wT6AfkC+gL5AwABuQH7BP0BdwH5AfoD+wMAAbwBfAwAAbwF/AH1AfMB+gH8BP0C/AL5AfoE/AH6AfkD+wH6A/kBeQUAA/MBcwUAAb0CAAP7AXsBAAFNAUsC+wH9Av4BvAG7B/sB+QH6AvsB+gL8Av0B9gHzAfgB+QH4BPwBvAH6AvkB+wH5AfwB/QFNDQAD/AG9AX4BAAL6AbsB/QF5AfoB/AG6AfkBeQEAAbkB/AL9AbwE+gFKuAABvQX9AfwC+wH8Af0B+gH5AfwB+QH2BPsB+gH5AfoB+wL5AfoB/AH6AfkBeQMAAU0E/QGzBPsBuwMAAUwBfAsAAUwC/AP6AvsB9QHzAfoE/QH8AfoB/AH5AbsC+wH8Av0D+wL8A/kBeQUAAvMB9wFzCAABewH7AbsDAAF7AvsBuwG+Af4B/QF6CfsB+QH7AfkE/QH7AfcB8wH1AfoC/An9Ab0B+wL5AXkBSQkAA/wC/gG+AbwB+gF6AUMBuQH8AfoE+QG9A/0B+wP6AUq3AAG6AfsC/AX9AvwB+wH9AvwB+gH5AfoE+wH6AfsB+gH7A/kBfAF7AwABTAIAAU0BvAH6AfcD+gL7AUsEAAFMDAABTAf6AfUB+AP9AvwB+QH8AfsBAAH6BP0D/AL9AfwC+QF5AwABQwGzAfMC+QFzCAABewH7AUsDAAL7AbsBAAH8Av4B+QH6AXMBewL7AvwB+QH6A/kF/QH5AfYB8wH1AfkBSQF9Af0B+wH6AfwD/QF5BPkBuQoAA/wD/gH9AvwB+QH6Av0B/AP5AfoD/QP6Aby3AAF7BfsB/AP9AfwF+wL9AfwE+wH6A/sD+QH6AfsDAAF8AbwBAAFKAfoB9wH7BPoBuxUAAXoC+gH5AfoB+QH6BP0B+wH5AvwBvAH5AfsC/QP8BP0B+wH5AXkCAAGzAvMB9QL7AXMJAAF7BAAC+wFLAQAC/AH+AvoBugG2AfsD/AH7BPkF/QH6AfkB9wL1BPkB+gL9AfwF+QF5BgABfAQAA/wD/gP8AbwB+QH8Av0B+wP5AfsC/QH7AfwD/QG9AU20AAG7BPsD/AH6AfsC/AH7AvkD/QH8BPsB+gX8AfoC+QF7AgABfAH8AUwBugL6AfsE+hYAAXMC8wH1AvoB+wX9A/wB+wL5AfUF/AT9AboBAAFzBPMD+wFzDgAB+wF7AgAB/AH7AfwB+QL6AXwB+wH8Av0B/AH7A/kB+gT9AfgB+wL5AvUC+QF5An0B+wX5AbkBTAUAAUwB/AQAAbsC/AH9Av4C/AH7AbkB+gH7Av0B+wP5AfoB/AL7Bv0BTa8AAb0C/QG9AUsE+wFzAfsF/AL5AfcC/QL8BfsG/AH7AvkBSQFKAvwB+wL6AXoBfQH8A/oTAAFDAbMD8wH5AvwC/gf9AfwB+wL6BfsB/AT9AfsF8wG5AvsB+QFzDgAB+wMAAbwD+QT6BP0B/AT5AfoB/AP9AfcD+wHzAfUBQwF8AbsC+QT6AvwBTAUAAbwB/AF8AgABuwL7AfoB+wH8AfcB/AH9AfsD+gH8Av0BewF8BPsB/Af9AU2vAAG9Av0BvQG7AfsB+QH4Af4BfgF6AfoD/AL5BP0B/AH6AvsB/Qn8AvkB+gP8AboCAAFNAv0B+wG7EAABQwFzA/MB9gH6Af0F/gf9AvwH+wH8Av0B+wH2BPMBcwEAAXsC+wH1EgABfgG+AfkBeQH5BPoE/QH8BfkB+wH8Av0C/AH9AXkC9gHzCfwBuwR5AUkBAAF8AvwBfAP7AfoC+QH4AfoD/QH8A/oC+wH8BvsB/AT9A32wAAG9A/0B+QH1Av4BfgL5AfoB/AH2AfoB/AH9AfwB+gL7AfkB8wH5Av0B/AL9BfwB+wH6AfsD/AMAAUwBTQL9AU0HAAJOBQABcwTzAbMBeQG+CP4G/QL8B/sB/AH9AfsE8wH4AU0CAAF7AfsB+QHzEgABvgH7AbkBAAL5A/oB+wP9AfwF+QH6AvsE/AL5AfcC8wH2BvwB+wf5AfsC/AG8A/sB+gH5AfUB+gH8BP0B+wT6A/sB/AF7AvsBewFNtgABfQL9AfYBtQF7Ab0B/QG7AvoB+QH1AbkC/AH7AfwC+gL5AfoB+QH8BP0F/AH7AfoB+wP8AUwCAAF8A/wCfAJ9Ab0B/QG9AQABfgG+AgABcwGzA/MBswFzBAABvgf+Bv0C/Af7Af0B+wH2AvMB+AH7Av0BTQEAAvsB9wHzEAABTQFOA/4BTgL5BPoB+wH6AvwB+gT5AfoD+wH6A/wC+gH7AfYB8wH4A/wB+wL6B/kBuwP8AbsC+wH4AfMB9wL5AfoB/QH8AfsE+gL7AX0BTgL+AfwB+wG7sgABvQX9AfoB9gH6AXkBugL6A/kB+gL7AvwC+wL6BPkF/QX8AfsB+gH7A/wBfAIAAbwI/AP9Ab0B/gH7BPMBcwgAAX4BvQL8Av0G/AH7AfYB/AX7AfkB9QLzAfgB+wX9AX0BAAF7AfsC8w4AAkkBTQH9A/4BvAH6AvsH+gL7A/kC+gL7AfkD/AH9A/4B9gHzAfoB/AH7AvkB+wH6BPkBuQEAAUoC/AH7AXsD/AG4AXkB+wH6AfwB/QH7A/oB+QL7AbwBfQEAA/4BTrIAAnoC/AL9AfsB/AH9AfoF+QG6AfgC+gH7AvwB+wf5AvsB+QH4AfoG/AH6AfsD/AIAAXwB/AG9CPwC/QH7Av4B9gGzAUMMAAG8CfsB+QL1A/wB+QL1AfcC8wH2AfoB/AT9AX0BAAGzAfkC8w4AAbkBeQEAAf0D/gH8A/sD+gH7BPoD/gH4BfoC+wG9BP4B+wH4AfcB+AH2AfkB+wH8AfsG+QT7AQAB/AX9AfwC/QP6AfcC+wH8Av0BvQF+Ab4C/gFOsQABegL6AboBfQH4AfkB/AFMAbkB+QH6AvkB+gF3AXoD+gH7C/kBuQLzBvwB+gH5AvwBvAEAAUwC/Av9AfYB9QH5AfsBTgsAAUwD/Ar7AfcC8wH3A/MB+AL6AbMD/QH8Av0CAATzBwADeQG5AvkBuQL5AQAC/QH+Af0E+wP6AfsB/AH7AbkB+QH6Av4B+wP8AfsC+gH1AfwD/gH8AvsB+QLzAfgD/Ab5AfoC+wH6AfkC9wH8A/0D+QH6BfwB+wT9AU0BTgG+Af6cAAFLFAABTAG8AfwB+wG2AfoB+wH6AQABeQH5AfwBeQG7AvsE+gL7CfkB+wH8AfkB9QH2AfgB+QL7AfcB9QH3AfoB/AFMAQABvAH8Ab0F/QL7A/wC9QL5AfoB/gFOCgABfAT8CPsB+gH3BfMB9gH8AfoBswG9AfwB/QH7AfwB/QH8AQABvgTzAbMBQwQAAbkJ+QH7A/0B/gX7AvoB+wL8AXkB+QH3AfsB/gb8AbwB+gH8Af0C/gT7AfoC8wH6AvwB+wX5A/sB+QH1AfcC+QH8Af0B/AP5B/wCfQG9Av0BfQEAAb6cAAF7AQABShEAAU0B/QH8Av0B/AP6AQABeQG5AfwBAAFLAfsBuwF6A/oB+wG8AXkBuQb5BfwB9QH2AfgB/AH7AvoB+AH7AfwBfQH9AfwG/QH8AvkB/QL8AfYE+QH7Af4KAAFMAvoB+wL9AvwD+gP5AfUD8wH4AfoB9wH6AbMBAAH8A/sB/AH9AfsBvQH+BvMBswIAAU0B+wb5AXkC+QH7A/0B/gT7AvwB+gP8AfoB+QH2AfkB/AH6AfsF/AH5AXwB/AH9AfwE+wH9Af4B+gT8BP0B+wH8A/sB+QH7AfoH+QH6BfwC/QF9ogAB+wEAAfoBehAABH0C/QH7AfoBSgEAAXkBSQIAAXoBugIAA/oB+wFMAQABfgH+AfwBugF5AbsP/AG8AU0BvQH8Bv0D+QH7AfoB+AH2BPkB+wH9CgABugL6AfsC/QH8AfoC+QH6AfkB9gPzAfYC/AH2AfMBswIAAXsD+wL8AfsB/AH+CPMBcwG9Av0F+gF7AfoB+QH7A/0B/gH8AvsB+gL8AfoB/QL8AfoB9QP5AfoBAAF6ArsB+wH6AfkBeQG8AvwE+wP+AfwB/QH7Af0B/AT9AvwF/QH8A/kC+wH2AfgC+wP8Af0BfaIAAXsB+wF6AfoBuhQAAv0B+wF6BgAB+gFKAgABSgH6AboBSwMAAb4B/AG8AgAE/AH7AvoB+wj8AfsB+AH8A/0B+wH8AfsD+QH3AfYB+gT5AfoC/AF8AXsHAAFKAfsBegL6AfsB/AT5AfcB9QLzAfYB+AL8A/YBfAIAAXsD+wG9AUsB+wH8Af4D8wFzAUMBswLzAfgC/QH8BvsB+gH5AfsE/QT7A/wC/QH8AvgBeQG6AfoBSgMAAUsB+gL5AXkD/AP7Af0F/gH2AfgB/AH7Av0C/Ab9AfoF+QH3AfsE/AH7AfoBSqEAAUwC+wP6AU4UAAF9CAABSgQAAkoFAAG8AfwBAAFMAXwBuwH7AvoC/AL9CPwB+AH5A/0B+gH8AfsE+QH9AfwE+QH6AfsB/AG8AfsEAAJ5AbwD/AG6AUwBeQT5AfUC8wH1BPkB9wH4AfoC/AMAA/sCAAH7AfwB+QPzAXMCAAFzAfUB9gH9AfwB+gb7AXkB+QH7BP0B+wH5AbgBugP8Av0B+gH2AvoBugFKBQAD+QFJAbwB+wF3AvsB/AP+AfwB+wL+AfsB+AH6AfwB+QH7AfwD/QL8AfsG+QH6AfsC/QH8Af0B+wG6ogAB/AL7A/oB/gF+KAABTAH8AgABSgP6AfsB/AH9A/4B/QT8Af0B/AH6AfMB9gL9AfoB/QH6BPkC+wL6A/kB+gH8AvsBSwFJAnkB+QH6AfsE/AG7A/kB9gPzAXMBAAF6A/kB9QGzA/wBfAIAAbsC+wIAAfsB/gH5A/MEAAG6AvcC+QH6BPsBSwEAAfkB+gP9AfgD+wH6A/wB/QH6AfUBugP6AboFAAH7AfkBSQEAAXsB+wG7AvsD/gH9AvsD/gH2AfMB9gH7Bf0C/AL7AfoE+wb9Af4BTqIAAfwB+wT6Av4pAAG8AgAE+gL8Af4C/QH8AfgB/gL9Af4B/AP5AvYB+gL9BfkB+gP8A/kB+gH8AfsH+QH6AfsD/AL5AfcB9QLzAfUCAAF8AvwB9gH1AfYB/gP8AXwCAAF9AvsCAAH8Af4B+QPzAwABegH6AboF+QL7AfwB+gG6AvoB/AH9AfYB8wT7A/wB+gH1AfsB/AH7A/oBugQAAfwBeQIAAXsE+wP+AfwC+wL8Af0B+QHzAfsB/QH8Af0C/AP7AfoB/Az9Af4BTqEAAfwC+wH6AvsB/gH9AX4BegIAAU0mAAG6BfoF/AP+AfwG+QH3AfUB+gH8BfkB+wP8AfoC+QH6AvsB+gj5AXsBfAGzAXgB+ALzAfUB+AL5AvoB/AH4AfMB9gL+Af0C/AFMAwAB/QH7AgAB/gF+AXMD8wMAAXoB+gX5AfYB+wH8A/0D+wH6AfMB9QT7AfwB+wH6AfYB+gP9AfsD+gF6AwABfAMAAUsE+wP+A/sC/AH9AfkC+AT8AfsB/AP9AfwB+wP9AvwG/QL+AU6aAAFKAXoC+gG6AUoB+gL7AfwB/QH8Af4B+gH8AfoCAAG9AUkoAAG2AfYC8wFzA3wBTgF+AfwJ+QH1AfsB+QH6AvkB+gX8AvkB+gP7AboC+gX5AXkBswH1A/MB+AH9AvsC+QH6AfgB9QH2A/4B/QH8AbwEAAG9Af0BAAFOAgABcwPzAwABegH6AboCeQH8AfYB8wH6Av0B/AP9AfwB+gH3AvoD+wH8AfsB9QH5Bv0B/AH7AfoBTQMAAUwDAAP7AfwD/gP7AvwC+gH5AfoD/AH6AfwE/QL7AvwB+wH6AfsB/AP9BPwBfpgAAXoBugX6A/kB/QH8Av0B+wH6AfsB+gF6AX0B/QG7AUkSAAJKAQABSwJ7AUsLAAFzAbMC8wFzAUMFAAF9AXsH+QP6AfkB+AT5AfsF/AH7AfkB/Ab9AfwF+QPzAfYG/QH8AfoB9QH6AfsE/gH9AX4EAAFNAf0BfQMAA/MBswMAAboB+gFKAgAB/AG8AfYB+AL9AfwE/QH8A/oE+wH6AfgC+wf9AfwB/QcABPsBvgH+Af0D+wH8BPkB+gH7AfcC+wX9AfsB+QL6AfsD+gX9AfsB+gG6mQABugX6AvkB+gL9AfwB/QL6AfsB+gF6Av0B+wF5AQABugF6DwAC+gK6BPsHAAFzAbMC8wFzAUMIAAFNAfoG+QP8A/oB9wL4AfkB+wb8AfoI/QH8AvkB9gPzAfsH/QH6AfMB+AL6AfsE/gF+BQABTQH9AwAD8wF4AwAC+gMAAfwC/QG2AfYB/QL8Af0B/AL7A/oD+wH5A/oC+wb9Ab0IAAF7AvsBewF+AbwB/QH8AfsC/AH6A/kB+gH7AfwC+wX9AfsF+gH8B/0BTZsAAUoCegP6AvkB+gH1AfoB/AL6AfsB+gH8Av0B+wF5AboB+gFKDwABSgT6A/sCfgIAAXMBswLzAXMBQw0AAU0DfQH7BP0F+gHzAfkH/AH6AfsB/Af9AfkB9QHzAfYB+AH5AfwF/QL8AfMB9QT6AfwD/ggAAU0CAALzAfgC/QF9AQACegIAAX0B/QH8Av0BeAH4AvwH+gL7AvUE+gEAAU0B/QG9An0KAAF7AfsBuwIAAU4BfQH9AfsD/AL5AvoC/AH6AfgE/QH8A/sC+gH3Av0B/gH9AbwD+wF9AU2eAAH8AvoC+wH6AfYB+QH6A/sD/QH7A/oQAAF6AboE+gH7AfkB/gH4AbMB8wGzAXMPAAG9BP0BvQEAAUMB+QH8Av0B+wT6AfcB9gX8A/oC/AX9AfgB8wH2AfsC/QH7AXoC/QG8AnkC/AH7AboE+gT+CwAC8wH7BP0BTQF6AgABfQT9AbwB+gL8AfsE+gP7AfcB8wT6AUoRAAG7BQAB/QP8Af4B+wH5AfoB/AP9AfsB9gL9AfwC+gP7AbwBswH2AvkBuQT5AbmeAAFMBPwC+wH6AfkB+gH5A/sC/QT6BQAFewV6AboF+gG6AfcC8wH2AbcRAAFKAboF/QH4AXcB/AP9AfsF+gH4AfoD/QH7A/oE/AH9AfoB9gHzAfsE/QH8AUwB/AH6AvkB+gP8AvoDegP+Ab4LAALzBf0BfQMAAX0E/QH7AfkD/AH7AfoC+wP8AfoB+AP6AXoYAAH9A/wB/gH8AvoE/QH8AfsB9gH4AfoC/QH6AfsB/QH8AbwBeAHzAfYF+QG5ngABTAF8BPsB+gL5AfgB+QH6AvsB/AH9BPoBAAFNAwABuwT7AXoJ+gH4A/MB+AH+Ab4QAAFKBPoB/AH6AfcB/AT9AfwH+gT9BPoB+QT7AfkB8wH4Bv0C/AH7AfoC+QG2AQAD+gMAAU4C/gFOCgABcwLzBv0EAAT9AfsB+QT8AfsB/AH7AfoB/AH6AfYCeQG5AfoB+QF5FAABSwIAAf0D/AH9AfoB+AH6AfsD/QG8AfwB+gH2AfwH/QG9AQABswH1A/kBuQFLBPsBuwF7mAABfAL8BfsBuQP5A/sB/gH7A/oBvQF9AwABSwT7AXsBugT6AfcB9QH3AvoB9QHzAfgB/QH+AX4QAAJKAQADegT9AvwD+wb6A/0B+QX6AfsB+QH3AvMB9gf9AvwB+wH6AfgBswIAA/oEAAFOAb4LAAFzAvMB+wX9BAAE/QH7AfkB+wP8A/sB+gH5AfgH+QG5AUkQAAFJAXkBewH7AUsI/AP9AvsC/AH5AfoB/AH7Bv0BvQG6AfgB8wFzAUkBuwX7AbsBS5sABPwB+wH6A/kB+gL7Af4B+wP6AfsBuwF6AwABewP7AXsBSgL3AfUB8wH3AfgD+gHzAfkC/AF8FgABegH6A/0G+wH5AbkBuwH6AvwC9gHzAfYC+gH5AfoB9QHzAfUC8wH9AfwB+gP9BPwB+wL6AUoCAAF6AvoRAAFzA/MBfQT9AX0BTAJ8AbwBfAH8Af0BvQL5A/wB/QH7AfkB9wv5AUkQAAG5AfoC+wH8Av0G/AL9AfoD/AH7AvoB+AH2AfsC/gL8AbsC+gFKAbMB9QT7AbsBS5wAAXoB+gH7BPwD+QH4A/sB/AH7AfoB+wH6AfsB+gG6An4BegH6AvsB+QLzAfUB+AX6AbgB+QH7A/wBvBUAAfoBugX9AbwBewH7AUsBuQEAAXsE+wH2AvMB+AH5AfgD8wH1AfYBuQH9AvoE/QP8AvkB/AF6AwABugH6EQABcwPzAQABTQT9BvwC/QF+AvsC/AH+AfoB9Qz5AbkBSgF7AfsBewFLCgABfAG6AfoC+wH8AbwBvQX8Av0B+wFLBPwB+gL5AfcB9QH6AfsC/AG6AvoBugL7AfkBdwF7AUsBTAF8AUyaAAG6BfoC/AH6A/kG+wL8A/sB/AH+AvcD+wH6AfcH+gFKAUkF/BUAAboBAAG9BP0BTQFLAbsBAAFLB/sB9wTzAfUBswH4AvkE+gT9AvwBvAHzAv0EAAFKAboRAAGzA/MBQwIAAU0C/QX8A/0B/AL+Af0B/AL9AfgB+gL7Av0C+wH5AfgC9gG5AfkH+gFKBwAB/AH7AfoB+wL8AbsB9QH3AfkC+wH6AfwC+gG6AXwD/AG8AbkC+QH7AfYBuQL8AbsB+wT6AfsB9QF4AbwE/AFMlwACugJ6BPoC/AP5AfoF+wL9AUsD+wH3AvMB9gH4Af0B/Af6AfsBewEABfwXAAF9BP0EAAJ7B/sB+QLzAfgB+QH4A/kE+gL9An0C/AH4AfsC/RcABfMBswEAAUwD/AP7AfwD/QH7A/4B/AH6Av0B/AH7Af4G/QH2AfMB9wf6AUoHAAF8AfwC+wH8Af0B/AH2AfcB+gH5AbkBAAJ7AUoBegEAAXwD/AEAAXkC+QH6AXsB+gL8AvsD+gH7Av0C+gX8Af0BvZkAAb0E/QH7BPkB+gH7AfcC+wH9AfsBcwH7AfkC9QG1AQABvQL9AfsH+gL8AkwE/BcAAU0BvQEAAf0BvQUAAbsH+wH1AfcB+AH1AfYD+QX6Av0CfQH9AfoBuQT9FgAG8wGzAbkC/AT7AfwD/QF8Ab4B/gH4AfsF/QX+A/0B+QH2AfkE+gG6AUoEAAG+AX4CAAF8A/wC/QH5AfYB+wL5A3kBSQMAAXwC/AFMAgABuQH6AfsBSwT8BPoBewG9Av0B+wH4Bf0BTZkAAUkD+QH6A/sB+gH7AboC9QH4AfoD8wGzAbYB/AH7AvoD/QH7B/oD/AEAAbwB/AH7AfwBTBkAAU0BfQQAAbsH+wH6AvgB9QT5AfoC/AH6AfsC+gP9AvoB/AT9AX0VAAPzAbME8wH5BfsB/AP9Ab0BvgH4AvsB+gH5AfsK/gH9AvMB9QH3AboBSgUAAU4C/gH7AQABegH6AfwC/QH5AfUB+wj5AUkBAAF8AfwBvAQAAvsBAAT8AfoBugEAAfsBSwEAA/0BvQH4AX0B/QG9AXsCeZkAAUkBeQH6AfsC/AH7Af0B/gFDAfUB8wH4A/wCAAL8AfsC+gP9AfsC+QH7AvwC+wP8AUwBSwL7AfwBTB4AAbsI+wP5AfsB/AP5AfsF/AH7AfwB/QL6Bv0BfRQAAX0D8wEAAXoB9QPzAfUE+wH8BP0B9gP7A/kB+gH7Af0G/gL9AboB9QH4AfMBswG5AXwBfQIAAXkB+gL+AfkBSQG5AfkB+gH9AfgB9QH9AfsJ+QF5AUwB/AFMBAABSwG7AQAE+wL5AUkB+wF7AUsBfQH9AQABuwH8AfgBQwFJAvoB+wH6AbmVAAFLBPsD/QL+AfsD8wH5A/wBAAF8A/wC+wL9AfwB9QH3AbwD/AH6AfsB/AH9AfwBvAG7AvsB/B4AAXsI+wH6A/kC+wH5AfoK/AH2Av0B/AL9AfwB+wFLEgABfQH9AfgD8wEAAXoB+gH4AfMB9wHzAfUB+QL7BP0B9QH2Af0B+QH6A/kBugG5AfsC/gH9AfgF/QP8AvgD/QF8AUkB+QH8Af4E+QH6Af0B8wH5A/0B+wP5AboBeQQAAbwIAAF7AfsD+gH2BPsB/AF9AXsC+wH9AbwC/AG7AXoBeZcAAbsD+wG7AbcB+AH2Af4B+wH3AfgB+gG6AbwC/AFMBvwF/QP8AfsB+gG8AfwB/QL8A/sB/AUAAbwYAAf7AfwB+gH4A/kBuQH5AfoK/AP7AvwC/QH8AfsBexEAA/0B+APzAgAC+gH4AfcB+wL3AfkB+wP9AfUB9gP9AfwC+QFKAQAC+QH9Af4B/QH7AfgB+wL9AX0F/QH7AfkB/gH9AbsB+QH6AfwD+QL6AfkB+gH7A/oB+wT8AbwBTAwAAUsE+gP7AbsBewFNAX0BewL7A/wBvJgAA0sB9wP7AXMC8wH8Af0B+wG7AUoCAAG8CPwF/QH7AfoD+QH8Av0B/AT7Af0BvQMAArwLAAFLCwABewL7AfkB9wH4AfwBuQL2AfkD+gP5AvoBuwH7A/wB+gH7AfgB/AP7AfwC/QH8AfsBuhAAAU0D/QL2AvMCAAG6AfoC/AP7AfMB9wH8Af0B9gHzAfoE/QH5AbkCAAL5AQABvgH+AX0BAAGzAfsJ/QL+AfkB+gH7AfoD+Qj6AvwCfBAAAXoD+gH5AfsBuwFLAwABSwP7AvwBTJcAAXsC+wG2AUsB+wH3AfMB9QFDAbsB+wH8AvsBSwMAAbsC+wH8AfsBfAG8AfsF/QH6BPkBugH9AvwB+gL7AfwC/QEAAUoBugH7AXwMAAT7AbsBewIAAUkBewF9AfwB+QH2AbMB+gG8AbkB9QFDAvkD+gL5A/oE+QH6AfkB9wL8AfsB/AH+A/0C+wH6AboGAAN7BgABfQT9AfsB8wFzAgABewP9AfwC+wH5AfMB9QH2AvMB+gT9AbsCAAFJAfkBeQEAAf0B/gH9AU0B/QH5AfoB+wH8Af0C/AP9Av4E+wP5B/oB+wH8Af0BfREAAUoC+gG5AfkBuQYAAvsD/AG8kgADegMAA/sBcwHzAfYB+gH5AXkF+wFLAwABSwH7Af0B/AP5AbkG/QH6AvkC+AH8AfsC+QL7AfwC/QEAAfoB+wH8AXwLAAFMAXsF+wG6AbkB+QG9Af0B+AHzAfgBTQEAAbMBtQH6AUsC+QH7B/oF+QH6AfsD/AP+AfwD+wL6AXoBAAF7AbsG+wF7AgABQwGzAfsE/QH2AfMBcwIAAb0D/QF9AbsC+wH3A/MB+gb9AX0BAAF5AfkCAAF9Av0BvQH9AXsE+gL7ArwB+wL+Af0D+wH8AfoB+Ab6AvwD/QFNEQABSgG6AXkB+QFJBgABSwF7A/yRAAFKAboD+gF6AQABeQH6AfsB9wG2AUMB/QL5AXkBewP7AXsEAAF+Af4B/QT5AXkG/QH8AvkB+gG6AXMD+QH7AfwD/QH7AfoB+wH8AXwLAAH7AbwE+wH6A/kBQwL2AfsB/QH7AfgC+QH6AXsC+QH7BvoD+QX6A/wB+wL+Af0C+gF6A/oBuwn7AfcBswHzAfUB+wL9Ab0B9gLzAXMCAAF9A/0BfQFLA/sB9QLzAfoH/QG9AUkBeQIAAX0B/QG9AX0CAAG6BfoBewG8Af0D/gP7AfkB8wH6AfsE+gF7BQABTRQAAbkJAAF8AfwBTJEAAboE+gH7AbsB+QHzAfYBuQG6AX0B/QL5AUkB+gL7AbsFAAF+Af4B+gT5AQAE/QH8A/kB+gG6AQABSQG5AfkB+gH7AfwD/QL6AvwBfAoAAXoE+gH8AvsC+QH2AfMBuAF6AX0BcwG2AfwB+gH5AfoBuwH5AXkBewb6AfsH+gH7AfwB+wH6Af0B/gH9BvoBuwn7A/MB9wH6Af0BvQEAA/MBcwIAAX0D/QFNAU4B/QL7AfcD8wH4CP0BSQJKAX0B/QF9AwABSgX6AvwB/QP+A/sB8wH6BP0C/AF9JQABTIkAAUsGAAFJAbkB+QP6AfsC/AH2AfkBeQG6AfoBvAH9AfkBuQIAAfsBSwcAAXoE+QF6AQAE/QH6A/kB+gF7AvsBewH2AfkB/AT9AvoB/AH9AX0KAAG9AboD+gP7AfkB9wHzAfcC+gFzAUMBfAH6AvkC+gG5AgABSgG7A/wB+gF6AfwB+wG7AvsBuwG6AfoB/AP6Af0B/gH7BfoCAAJ7AfsB+QT7AfUB8wH1AvoBuwIAA/MBQwMAAv0BvQEAAb4B/gT7AfUC8wH2Bf0B/AG7AvoBAAFNAf0BfQIAAUoBuwX6A/wD/gL7AfcB+gH7BvwBfK8AAUsB+wG7AnsBSwEAAbkD+QF6AfsB+gL8AwABegH6AXoBAAFJAXkLAAFJAnkC+wF7AQAD/QG8AUsBegX7ArwB/QG2AfYD/QH7AfoB+wH8Av0BfQYAAXkF+QP6AfsB+AH2AfcB9gH8AfoB/AG8AUwB+wL5AfoB+wG6BAABvQH8BPkE/AFMAQABugF6AbsE+gH8Af4B+wH4A/oBfAIAAUMBswHzAfgC+gH1AvYD+gF6AgAD8wQAAn0BAAFOA/4D+wH6AfgC8wH2AfoC/QH8AvoBugFKAQABfAK8AnwBuwH7BPoB+wP8Af0B/gH9DPwBvK8AAUsBuwP7AUsBAAH6AfkB+gH4AfUB+QL8AUwCAAF6AfoBehAAAXsC+wF7AQAC/QFNAQABuwX7BvwB9QH6AX0C+gL8A/0BTQFKA/oI+QH7AfoB+AH2A/kBuAF7A/wC+QH7AXsB+wF7AwABvQH9BfkB+gP8AgAB+gG6AgABegG6AvkB+AH2AfUB+AH6AfsBegG6AvcB9QH4BPoC+QP6AXoBAAFDA/MHAAF+A/4C/QH8AfsB+gH4AfUC8wH6AfwB+wG6AUoCAAG8BvwC+wP6AfsE/AH+Af0N/AG8sQABewG7AfsBSwG9AfkB9gH4A/wBvAFMAgABegH6AXoQAAF7AvsBewEAAb0CAAFLAfsEewJ8BvwB9QL6AvwE/QH8BPoB+wH6BvkB/AH2AfMB+AP5AbkD/AH7AfkB+wF8AUsB+wF7BAABTQF7BPkB+gP8AgAC+gFKAQABeQP5AfsB+ALzAfUH+gH3AvMB+AL5AvoBugIAAXMD8wcAAX4D/gT9A/oB9QLzAfcEAAG8B/wB+wT6BfwB+AP8AvoB+wn8AbysAAG8AXwBTAIAAXwBvAH8AXgBcwFKAfoB+wG8AUwFAAH6AXoRAAL7AUsEAAFLBgABTAb8AfoB9QH3AvwB+gT9AfsC+gH7AvwB+wL5A/oB+AHzAfcB+wH6A/kB+gL8AvsB/AF8AQAB+wFLBQACuQL5AbkBAAFMAbwB/AF8AXoC+gG5AXoG+QH6AfsC/AH7BPoB9wHzAfUB+QH6A/kBeQMAAXMD8wcAAU4D/gT9AvkC+gH4AvMBswEAAXkBvAn8AfkE+gT8AfoB9QL8AfsB+QG6AbsB+wL8A/sBSgFOJQABTIcAAXwE/AG8AfwB+gG4AQABegH6AboHAAH6AUoRAAL7AUoLAAF8ArwE/AL7AfcB9gL6Bf0E+gH7AfwB+wL4AvoF+wX6BPwCAAF7BgABeQP5AXkBAAH5AXkB9wG5A/oB+wH6BPkB9gH4BvwC+gH4AfMB9wP6A/kBegMAAXMC8wFzCAAD/gP9AfwC+QH6AfwB+QH4AfUC8wH5AfoG/AT7BPoB+wH8AfUC/AL9BfwB+wX6AbgmAAH8AgABuoUAAbwD/AFMAXMBugH6AUoBegH6AXoHAAFKAXoRAAH7AbsB+gsAAUwBvQT8BPsC+QH7Bf0B/AH7BfwC+QL6BvsB+gH7A/oBTAL8AQABSwgACPkC9QP6AvkC+wL5A/sE/AH6AfcB+gL8AfsD+gL5BAABcwLzAbcIAAF+Av4D/QG7A/kB/QH5AfoBuwHzAfUB+AH6AvwH+wL5BPoC9gf9A/wB+wL6AboB+QH3AbMkAAF8AfwBfAF6AfoBSwF7AbsBe4IAAXwBTAFDAbcBSQL6AnoB+gFKGgAB+wF7AfoBegoAAb0B/QT8A/sB+gL5AfwE/QP8A/0D/AH4BfoE+wH8A/oBSgG8AXwGAAF+AwABuQf5AfoB9wH1AfoC+QH1AfYB+gH7BPkB+gL8AfoB9gHzAfoD/AX6BAAD8wH4AU0HAAF+Av4C/QG9AXkD+QH7AvkB+wG5AfkD+gf7AfoC+QP6AvMB+Aj9AfwD+wf6AXoZAAF5AUkGAAF8AvwC+gP7hQAB+AL5AboB+gEAAXoBuhsAAbwBugH6AUoJAAG9BP0C/AP6AfkB+gb9BPwD/QH8AfYG+gT7AfwD+gF5AQABfAYAAb4C/gG+AbwC+wP5AfsB/AG8AvwB9wH1A/MB9QL5AfsG+QH6Af0BegH7AfwB+wH6AboD+gQAA/MB+AG9BwABfgH+AU4BvQH9AU0BeQP5AfsC+QH6AvkC+gHzAfUF+wL6A/kBdwH1AfMB9QH7AfwH/QG9AUMB8wG6BvoB+QFDGQABeQG5BQABSwG7B/uEAAF6AvkBuQJKAQABugFKGgABvAH7AvoKAAFNAb0F/QH6A/kC/QG9AboB+AH6A/wB+wL6Av0B9gH4AfwB/QT6A/sB/AH7AvoC+QFJBwABfAb+AfwC+QH7Av4B+QTzAfcC+gH7Av0B+gX5AfwB/QG7AfoB+wL6AUoBegL6BAAD8wH6Af0BTQYAAX4BTgEAAU0BvQIAAvkC+wb5AfoC8wH5A/sB/AH7AfwB/QH6AfgB8wH2AfgB/AL9A/wBvQF9Ab0B/QF9AUwB+gH2Av0B+wH6AboBegFDArMLAAFNAb0BegkAAU0BeQH5AXkCAAG6AXoI+wF7hAABegFKAfkBeQMAAUoaAAF8AfwC+gG6DAABTQR9AfwC+wH8AbwBfQEAAUoB9wH2AvwB+wT5AfUB9gH9AvwE+gP7AbwB+wL6AvkBuQcAAbwB/AH9Bf4B/AL5AfYB8wH2AfMB9QH5AfwB/gH8AfsE/QH8AfYC+QG7Av0B/AP6AboBAAF6AfoBSgQAA/MC/QF9DQAC+QF5AXsF+QP6AfYC8wH6AfwE/QH7AfUB8wH2BP4BfgUAAf0BfAL8AUMB9gP+Ar0B/QF9AfgBswFzAUMEAAF6A/oC/AFKCQAB/QH6AvkBAAFJAfoJ+wL6AXqCAAFKAQABuQF5HgABfAH7AvoBehAAAXsB+wP8AbsBegL6AvwD+QH6AfwC+wH5AvwB/QH8AbwBuwL6BPsB/AL6A/kBewJ9BAABfAL8Af0E/gH4AfYD8wH4AfoBegFJAbMB/QP+A/0C9gH5AXkBfQP9AvoBugIAAnoFAAPzA/0NAAG5AfkBeQEABPkB+wL9AvwB9QHzBP0B+gL5AfgB+QH7AfkB+gH7AfwBfgUAAU0D/AFMAUMBswFNAb0G/QH7AfYBdgP5AvoB+wH6AfwBvQoAAfsD+QEAAboG+wX6AbqFAAF5AUkeAAFMAfwC+gH5AbkEAAFNDAABewH7AfoE+wL8AfsD+QP8AfsB/AH7Af0C/AH7AfoH+wH6A/kB+gH9Ab0FAAFMBPwB9wTzAfUBegH6A/kB+gH3AfkB+gT9AfkB+gH5AXkBfQP9AvoBSgkAA/MBvQL9DQABSQH5AgABeQH5AbkB+QP9AvwB+wH1AfMB+AH7C/kBuQYAA/wBTAFKAvoB/AF9A/0BvQG7AfcB+AHzAfcB+QH7AfkD+wL9AfwBfAYAAUsBAAH6A/kBugH6BfsD+gH7AfoBeoYAAUkgAAF8AvoC+QG6AgABvQH9AU0MAAH6AfsH/QH8AfsB+QH4AvwB+gb8AfsB+gb7AfoE+QL9BAAC+wF7AfkB9QPzAvcB+AT6BvkB+gH8AfkB/AL7AfkBuQH8Av0B/AH6AbsBewgAAbMD8wFNAv0BTQ0AAXkCAAJ5AQABfQH9Ab0B/QH8AfsC+gH3AfgO+QG5AXkDAAL8AXwBAAG6AvoB+QFLBAAB+gH7AfwB9gH1AfoB/QH6A/sB/AH9AvwBvAFNBAABewG6A/kD+gP7CPoBuqMAAXwBvAG9AUMB+wT5Ab4BfQL9Ab0FAAFKAgABSgT6B/0BfQEAAXoB9QH6AvsB+gL8AbwBfAH8AXwBegP6BPsB+gP5AfoB/QG9AwABfAH8AfgD8wGzAfkC+wG5AfwE+gb5AfcB9gT7AvkB+gL9AfwE+wFLBAABQwGzA/MBswEAAb0B/QF9EwABTQP9AfwE+gH4A/YD/AL6B/kBuQMAAXwBvAIAA/oB+QF3AwABegL6AvwB+AH6Af0B/AL7AfoB/QH8BPsB/AMAAXsB+gL5A/oBugG7AfsI+gG6oQABTAF8AvwD/QH4AfoD+QH7BP0EAAG6AQABSgG6BPoB+wP9A/wB+wL6AfcB+AL6AfsBuwP8AXwB/AF8AQABSgj6AvkB+wH9Ab0BAAFMAbkB+AH2AfgB9gH4AfwC+wH8Af0B/AL7A/oE+QH6AfcB9gH9AfkD+wH5AfoD/QH8BfsBuwIAAUMF8wFzAQABfQH9AX0UAAL9AbwB+wH5BfoB9QHzAfgB/AH9Av4B/AH6BvkHAAK6AvsBdwG6BfoB+wH8AfsB+QH6AfsB+gP5BvsB/AH+AU4BuwP5A/oB/QH3BPoB+wH6AvsC/KAAAUwBfAH8BP0B/AX5AfwE/QF9AgACugMAAUoBugL6AfwB/QH8AfgB9QH7A/oB/AH9BPoBewP8AQAB/AF8AwABuQP5AvoB9QH2AfkB+wH9AbsI/AL7AfkE/QH8AvoB+QH6AvkB+gH1AfcB/AH9AfwD+wH5AfsB+gH7Af0C+gX7AbsBswXzAfsBdwEAAU0B/RUAAX0B/QH8Af0B+gL5A/oB+QH1AfgC/AH+Af0B/AT7AfoC+QF5BwABSwK7Ab0B9wL6AfsD+gf5AfcG+wH9Af4BTgFLAfoB+QH6AvwC+gH1BvoBTAR8AUyhAAF9A/0B/gH7AfoD+QF7Bf0BfQEAAUkB+wF7AUwDfAEAAbkBegH6AfYB8wH3AboD+gP9AfwD+gEAA/wBAAK8BAABeQG5BPoC9QHzAfcB9gH4AfoC/AP7AbsB+QH1AfsC/AT9AfsB+QH6AvsB+gH5AfwC/QH8AvsB+gH8Af0B+gH8Af0C+QL6AvsB+QH3A/MCcwHzAfsBuwIAAb0VAAF9Af0BSwH9AfsC+QT6AfkB9QH6Af0C/Aj7AfkJAAF7Af0B/AH3AvsD+gb5AfcB+gL7AvwE/QG9AbwB+wT8AfoB8wH6BvkBuacAAb4C/QT+AfoB9wH7Av0B/AH9AfwBugL+AfoG/AP5AfUBuAL5A/oD/QG7A/oBAAF8AvwCAAG8BQAF+gH5A/MB9gF3BfsB/AH1AfYBewH7AvwB+wG9BP0G+wH8Af0C/AH4AfoB/AH9A/oB+QG6A/oB9QPzAbcBQwEAAXMB8wL7AbsBAAFNFQABfQG8AbsC/Qb6AvkB9gH5AfcF+wH6AfkB+gH7AbsBewcAAUsB/AH9AfwD+wX6AfsB+gH5AfgB+QH7AvwH/QL7BPwD/QL7AXoE+QFJpQABvgb+AX4BuQH1Av0D/AH9AfoE+QH7AXwDAAG5AvkB+wF5AvkC+gH8AQAB/QH7AfoB+wG6AXoBAAFMAfwBTAMAAUwDAAH5BPoB9wH1AfcB9gL5AbkBAAFLAXsB+wP8Af0C+wP8AXsBvAP8AvgF+wP8AfoB+wH8A/oB/QH8BPoB+ALzAfsB/QFNAQAC8wP7AbsWAAFNAXsB+wH8Av0B+wP6AfsD+QH1AfkE+wH9Av4B+wG8AXsIAAH7AfwB/QP7AUsB+wP6AfkB+wH6AvkD+wH3AfgC/QH7AvwB/gH9BfwH/QH7AfoC+QFJpwABTgJ+BHkBugX8Af0B+gH5AfoD/AG8AQABQwHzAvkBSwEAAvkB+gH7AX0BAAG8AvoB+wFLAwABvAcAAkkBQwG2AfcB+QH6BvkBuwF8AbwF/AL7AvwB+wG7A/oC+AH5AfsBvAP7A/wB+wL8AfkC+gL9AfsD+gH4AfMB+gL9Ab0BAALzAfkD+xcAAXsC+wL9AfwG+gH7AfgB8wH5AvsB+QH8A/4B+gG5AXkHAAL7AvwC+wJ7AUoE+gH5AvoE+wH3AfgC/AH7Af0C/gT8CP0B/AH7AfoB+QG5AUmoAAF5BPkB+gT8Af0C/gb8AfYBswEAAXsB+gF7AUoBSQH6AXoEAAL6AUoMAAFzAbMB8wGzAUMBAAb5AfsH/AP9AvwB+wF7AnoC+gL5AXkBAAF7AvsB/QX8AfgB9QH6Av0B/AP6AfcB+gT9AX0C8wH3A/sTAAF9AU0CAAF7AvsC/QH8AfoC+wH5A/oB+wH6AfMC+QHzAfsD/gFOAQABSwd7AbsD/AL7AXsCAAG5AfsB/AH6AfkF+gG6AfsC/gL8Af0D/gH9AvwH/QG9AnsB+wH6AvkBSacAAXkE+QH6AfsB+gL9A/4B/AH7BfwBuwEAAXsB+wIAAvoFegL6CgABQwFzAvMBcwMAAU0BuwT5AfsH/AL9Af4B/QL8AfsBewEAAXkF+QFJAQABfAH7BvwB+gHzAfYB+wH9AfgB9gH4AboBuwH8BP0BfQPzA/sTAAFNAf0CAAF7AvsB/AT9AfwB+wP6AvwB+QH1AfsB+gHzAfsB/gG+AQABSwj7BPwD+wK5AbsC/AH3AfoE+wH6AboE/gH8Af0D/gH9AbsB/Ab9AfwB+wFLAgABS6wAAboB+gP7AfkB9QH7Av4B/AP7AfoB+AH8AvsBAAFLAfsCAAn6CAABcwGzAfMBswFDBgAC/QH8AfkB+gT8Af0B+wL8AfoC/gH9A/sBewEAAUkG+QG5AXsBvQb8Af0B+gH1AfMB9QH6AvwBAAH7AfwE/QF9A/MBuwL7FAAB/QG9AQABewP7Bf0B9QP6AfwD+wH1Af0B+gH2AfsBtwF7CPsBvQF7BPwC+wL5AvoB+wH4A/oF+wP+AvwF/gH9AvwC/QL8A/sBS64AAXsE+wH6AfkB+gL9BPsB9wH9AfwB+wG7AgAB+wIAAXoE+gL5A/oBSgQAAXMB8wGzAXMIAAFJAfwC/QH8AfkB+wH9A/4B/AH7AvoC/gEAA/sBewIABfkBSQG5AfkB+gH8B/0B+wH1AfcD/AFMAvsE/QFNA/MB9wL7BQABTgN+CgABfQL9AQABewL7AfwE/QH2AbMD+gH8BPsB+AG9A/4B+gb7AbwBfQIABPwC+wT6AvsF+gP7AvwB/QH6AvkB+gX+Af0C/AH6AbsDe7AAAXoB+gH7AfoC+QT8AfoB+QH7AfkC/QH7AXsEAAG7AXsF+gH5AvoC+QF5AfMBswHzAXMBQwkAAUkB+QH7A/0B+QH8Af0B/AL9AfsC+gG7Af4B/QEAAUsC+wMABPkBSQIAAfwJ/QH6AfYB9wL8AbwBSwH7AfwE/QEABPMC+wFzBAABvgT+AX4IAAF9Av0BvAT7AvwB+QL2AfwD+gH8BPsB+gT+Af0BvQL8AfsBewIAA3kB+wP8AfsF+gH9Af4B/AX6AfsB/AH6AfsB/QH7AfMB9gH3AfsF/gH9AfwB+wG6sQABSQG5BfkD+gL8AfYB+gL5Av0B+wUAAbsC+wX6BfkB+AHzCwABSQP5AfwC/QH6AfMB/gL8Af0B/AL6AXoC+wF5AQABSwH7AXoC+gP5AbkEAAJ9AbsB/AT9AfoB+AH9AfkC/AFMAXsBSwFMBP0BAATzAfUB+wH3AfMBswFDAX4G/ggAAX0C/QL8A/sC+QH2AbUB/AL7AfoB+wL8AvsB/AH7Af0D/gf9AvsB+gL5AvwB+wT6AfsB/AH9Av4B/Qj6Af0B+gH7AfUC+QH7B/4BegFKrwAH+QT6AfgB9wL6AvkB+wr9AfwBugF6AboF+QL6AXoNAAFKAvsB+gH3AfgB/AH9AfwD/QH7AfoBAAL5AXkCAAFLAboD+gL5AboHAAFDAfYB9wH7AfgB9gL9AfsB/AG8BAAB/AP9AXMC8wFzAQABcwHzAfkD8wH2AfsE/gF+BgABSgEABP0B+gP7A/kBuwL8BPsB/AH7AbsC+wH8Av4G/QG7BfsB+gL8AfsB+QL6BPwE/gH8AfkF+gL7AfwB+QH2AfkB+AP9AfwB+wH5AfoBe7EAAUkDeQFMAfwD+wH5AfcC+gP5AfwL/QF8AXYC+QH4AfkB9QP6AboLAAFKAboD+gL8AfsB/AL9AfoB+QH9AfwBuwH6AvkBeQIAAUoH+gG6BQABcwLzAbMBQwH2A/0B+wFMBQAB/AP9AfgC8wFzAwABcwG2BPMB9gH7Af4BvgYAAUoBegEAA/0B+gH5AfwC+wH5AfsI/AH7AvkD+wH8Bf0B/gH7AfkF+wP8AfsBugL6BPwD/QEAAXkC+QT6A/wC+wH3Bf0B+gL5tQABTAH8A/sB+QH7A/oB9gL5Af0BfAH8Cf0B/AT5AfcB+wT6AUkFAAFLAvsG+gL8Av0D+wL5Av0BvAG5AvkBugEAAUoB+gF6B/oBegMAAbMC8wK3AfYC/QH8AvoGAAF8AfwC/QH4AvMBcwQAAXsB+QH1BPMB9gFDBgABugF6AQABfQH9AfoD+QHzAfoF/AL7A/oD+QH6AfsBuwH7AfwC/QP+AfsB9wX7A/wB+wP6AfsH/QH8AvkE+gH7AvwE+wT9AfoBuQFJtQABTAH8A/sB+gL9AfoB+QH2AvkBuwL6AfwF/QH8AvsB+gP5AfgB+QP7AfoC+QcAAXoBugH6AboB+gH7AfwD+gH5AvsC+QH7Av0B/AH5AfsB+gH7AbwBegH6AXoBugf6AXkBuQL5A/gB+wL9AfsD+gF6BQABTAP8AfgC8wFzAwABSgH6AfsB+QH4AfUE8wGzAUMEAAH6AXoBAAFNBPkC8wX8AfsC+gf5AfsB/AP7BP4B/QL8A/sB+gL8BfsB/Ab9AbsD+QT6AfsB/Ab7Af0B+wH4AbcBAAFJAQABegFKtAABfAP8A/0B/AH6AvkB+wP6AbsBvQP9AfsD+QH6A/kB+gP7AfoC+QF5AQABfQH9An0BTQQAAUsBewH3AfsD+QL6AfwC+gL9BvwBugH8AbsBfgH+Af0B/AH7AvoG+QH4AfsC/QL7A/oBegQAAUwE/AH4AvMBcwMAAXoB+gG7AfoC+QH7AfgE8wGzAUMCAAH6AXoBvQH8A/kB9gH4A/wC+wb6BPkBeQFLAXwD+wH8Af4B/QH+Av0B+gP7AfkG+wX5AfoBTQEAAXkD+QT6AfwBvAF7AvsB/QH8AvsC+gH1AbcE+gG6AnoC+gF6rAABSQJ5AUkBTAF8A/0B/AH6AfkB+wL5AfoBSgF2AfgB+gL9AfsE+QH1AfgB+QX7A/kDfQT9AXwBegFKAQABeAH8AfoE+QH7AvwB+QH2AfkB/AL7BPwB+wH6AXsD/gH9AfoH+QH7Af0BvQT7AvoBegQAAbwE/AH4AvMBcwMAAXoB+gFKAXkC+QG4Av0B+ATzAbMBQwL6Af0D+QH3AfgC/QL8AfsG+gF6AXkBSQQAAXwF+wH8A/0B/AL7AfYB/AT7AfoF+QQAAXkD+QL6AboB+wH6AQABSwL7Af4B+wG6BPoB9wj6AUquAAF5A/kBuwH8Av0B+gH5AbkC+wL1AfMB9gP5ArwD+QH2AfMB+AH5BfsB+gL5AwABSgL8BPoBuwH8AfsE+QH6A/wB+wH9AfgB/AH7AfoD+wH8A/kF/gX5AfwB+gP8AbsD+wL6AXoDAAFMBfwB+ALzAXMDAAK6AQAB+wL5AQABeAP9AfgB9gPzAfUB+QH8AfkB9gHzAfgB+wL5AfsC/QH7BPoBegFKBwAB/AL7AfoBuwH8A/0B/AH7AfUB8wH3AvsC/AL7AfkBeQIAAU4DAAF5AvkC+gG6AQACegIAAbsB/AG+AfoBAAG6A/oBuQG2AvoBugL6AbqxAAG5AfkB+wL8Af0B+wT5AfsB9wHzAfYB+wL8AfsBewF9AfsB/QH4AfUC+gL7AvoC+wH6AvkEAAF6A/oB+wL9AvwB+QH6AfsB+gP8AbwC/AH9AfsB+AH7AfoD+QH6AvkB/AP+Af0E+gH7Af0E/AG8AUsBuwFLAboB+gF6AwABfAT8AbwBcwLzAXMGAAL7AfkBAAF6AfkB8wH2Ab0B+wG4AfUD8wH1AfMB9QH4BvkB+wL9A/4BfgJ7BgAB/AG7AXsBegFMAvwC/QH7AfoBuAL1AfMB+AT8AbwBewG7AfsBvAFLAwAB+QH6AbwD/QF9AXsBSwIAAbsBfgFKAgABugL6AXoBAAFDAbMB+wG7tAABuwH6AvsB+QH6A/kB+gL8AfsH/AL+AfMB+AL6AvsC+gL7A/kIAAF+Av4J/AP6AfwB+gH1AfoB/AH7BfkF+wH4AvsD/QX8AUwCAAF6AfoEAAT8AbwBAAFzAvMGAAFLAfsBewFJAUoC+gH4AfMB9gP7AfkB9QPzAfUB+Aj5AvwC/gH9AXsHAAFMBAAC/AL9BPoB+AH2AfMB+gP8A/sC/AFOAgABewH6AfkB/AT9AvsBSwcAAvoCAAFLAfsB+QF7AwABTKkAAUoC+gG6AnoCAAG5BfkC+gr8Af0C/gH4BPoC+wH5AvsD+QgAAX4C/gH9A/wBuwn6AfsC/QH8Af0B+wL5AfoD+wH5AfgB/AH+Af0B/AL9BfwBfAIAAXoBugMAAXwD/AG8AgABcwPzAUMEAAF7AbsCAAG6A/oB+QHzAfkB+wL6AfsB+QH2A/MB9gj5AfsB/AFODgAD/QL8BPoB8wH2AfMB9wP7AvwB/QH+Ab4CAAH6AfkB+gT9BPsBSwYAAfoBugIAAXsC+wH3AUMBTAK8AnoCuqYAAboF+gFKAbcBcwH4AvkB+gH7C/wB+gH+AvwE+gL7AfkB+gH7A/kJAAH+AfwB+gP8AQABewP7BfoB+wT9AfwC+wG7AvsB/AP+Af0B/AP9AfkE/AMAAXoEAAG8AvwBvAMAAXME8wFDBwABugP6BPsC+QT9AfgC8wH1AfYB+Ab5AUkPAAP9AvwBugP6AfkB+wH9AvYB/AH9A/wB/QH+Af0B+wL5AfoB/AL9AU0BSwT7AXsFAAH6AwABewL7AXsBtgP8AfsB+gH7AbsCfAFMpAABugX6AXcBSQb5AfoC+QH6AfsD/AH7AvoB/AH7Af0B+wP6A/sB+gG7A/kKAAF6AfoC/AFMAgAC+wH8AfoC+wH6AfwF/QH8AfsD/AH9BP4B/QH8A/0B+QH7AvwBfAcAAXwC/AG8AUwDAAbzAXMBfgFOAgABTQEAAXoD+gP7AvoB+QH7BP0B/AH3BPMB9gH5AnkBSRAAA/0B/AG8AXoD+gH8Av0B+QHzAfsC/gH7BPwB+wH5AbcCegF8AUoDAAF7AbsB+wG7AUsDAAF6AUoDAAFLAvsBuwH6CfyfAAG9Av0BvQF9AU0BAAFKBPoB9wH4AbkB+gG7AbkI+QH8AfsF+gH7Af0D+gT7AUsBeQH5AbkKAAFKAvoBfAQAAXwC+wT8AfsE/AH9Av4B/QH2AfoC/QG+AbMB/QH8A/0B+QF5AUwB/AgAAbwBfAYAA/MBtgHzAfkC/gG+AX0C/QG9AXwC+gj7Af0B/AP9AfwB+gH3BPMBthIAAr0BfAH8AUwBegP6AfwC/QL6AvUC+wP8AfsC+QR5AbkEeQ0AAbsB+wL6AfsB/AH6BfwBegJ5AbmeAAF9A/0BfQIAAUoB+gH4AbUBewG8AvwBewj5BfoB/QL6AfwB/QP6AfwB+wH8AgAB+QF5CwAC+gIAAX0C/QT6A/0D/AH7Af4C/QH+AfoB+QP8AfUB+QH+AfwC/QH7AbkTAALzAfgB/AH6AfgB+QH7Av4B/AP5AvoD+QH6AfsC/AH6AfkB9wf8AfoB9QPzAXMQAAF9AU0B/AG8AQABSgP6AfkB/QH7A/kC9QP8Af0B+QH7Ab0B/AL9AfwC+wH8AfoC+QFJDAABSwL6AbsBAAG8AfwBvQJ8AbkD+QF5oAACfQG9Af0BeAGzAXcBAAF9BPwBegH6BfkB+gH7A/wB+gH8Af0B/AH5AvwB+wL6Af0C/AF8AQACeQsAAXoBuwF9BP0B+wP6Af0B+gL7AfwB/QH7AvkB9wH7AfwC/QH8AfcBdgG6AvwB/QG9AX0UAALzAfgC/AH7AfgC8wX5AfoE+QH6AfwB+wH9AfUB+Af8Af0B/gH8AfkB9QPzAXMPAAF8AbwBTAIAA/oB+QL6BPkB+gH1AfoB/QH7AfwD/QL8A/0B+gH5AbkBeQH5AXkMAAL6AXoBTAL8AfgBQwG5A/kBSaAAAXsDAAF5AfkBeQIAAX0D/AF8AgABuQT5AfoBuwL8AfsB+gH8Av0E/AH7AfwB/gL8AXwBAAFJAbkLAAF6AUoEfQG9Af4BugL6Af0B+wP6AfwB+wP6AfsB/AP9Af4BfAFKAbwC/QF9FQAD8wH8A/oB+QHzAfUC+QH6AfsF+QH6AfwB/QH8AfsB+QFDAbwH/AH9AbwBfAFDAbMD8wFzBAABvAN8BQABfAIAAUsBAAT6BPkB+gP7AfUB+AH7B/0BvQF7EgABugH6AQABTAH8Ab0B/QP6AUqaAAJNAQABTQF9AXsD+wG7AXYBswL5AfoCAAF9A/wBTAMAAXkCuQF5AbkB+gG6BPoD/QX8Af4B/QH8AXwBAAF5AbkLAAF6BwABuQH6AfsB/QH7BPoB+QH3AfoD+wT9Af4BAAFNAv0BfRUAA/MB+wT6AfkC9QH2Af0B+gP5AfsC/AH9AvoB/AH7AfkBQwF8AfwF+gG6AUoDAAFDAbMD8wFzAQABvAb8BAABTAEAAXsB+wH6AbsC+gT5AfoE+wH2AfoG/QF9FAABSgF6AgABTAFOAb4B/gH8AvsBSpoAAb0D/QH8AvsC+gH4AXoB+QL6AUoBAAF9AvwBfAQAAX0BewEAAXsE+gH5AvoB+wL9BPwBuwL+AvwBSQH5AUkRAAFJA/kC/QH7AfoB+AH7AfoB8wH5AfoB+wH8AvsC/AL9AX4BAAL9Ab0VAAPzAfsD+gP7AfcB+gH1AvkC+gP8AfYB+gH8BPsBuwf6AXoBSgUAAXMC8wH5BPsD/AG9AgACfAEAAvsBewEAAvoB+QH6AvkB+gL7AfwB/gH8BP0C+wH8Ab0ZAAT+AU6aAAG5AXkBSQFNAX0BvQH9AfwBugL6AfkB+gH5AvoCAAFNAvwEAAFMAb0B/QG9AfkE+gH5A/oC/QX8Af0B/gH9AbwBuQH5AbwBTREAAXkC+QL9AfsB+AG4AXcC9QH8AvsD/AL7Av0BfgG8AX0B/QH8AgABSgF6AboB+gG6AnoMAAPzAbsD+gP7AfoB+ALzAfYB+AP6AfwB+gT8AvsB9QH5BfoBugFKBwABQwHzBfsC/AG9AwABfQH8AXsC+wF7AXcC/AL6A/kC+wH9Af4D/AH5BPsB/AFNGAABfgP+AU6aAAT5AbkCAAF2AfoBegG5AvkC+gG6AwAB/AF8AwABvAL8Av0B+gL7AfoC+QP6AfsB/QX8Af0C/gG7AfkB+gH8Af0BTQEAAUkNAAG9AXoB+gH5A/0B+gH5AvUF/AH7A/wB/QH8Af0B/AF8Af0B/AIAAXoH+gF6CAABcwTzAXoB+gH7AfwD+wH6AfsB+gLzBvoB+wT8AfoB+AH2AvsC+gH7AUoJAAG6BfsB+AG9BAABfQH9AUwBuwH7AfkB9gL9AfwB+wL5AfoB+QH1AfsB/gP8AfoD+wH8AfsB+gJ6FwAC/gG+mwABuwT5AXkBQwH2Af0BTQFJAvkC+gFKAwABTQF8AgABfAP8A/0C+wF5AvkC+gH5AfoB/Qb8Af0B/gH7AfkB+wH8Av0BuQFJAwABSgJ6AboD+gG6AQABTQG9Av0C+wT9AfUB+wP8Af0B/AP7AvwBugL8AXwC/QMAAUoBugb6AUoFAAFzBvMBSgEAAbwB/AP7AfoBvAH8AfoC+Aj6AvwB+QL6AfYE/AH9AX0HAAF6AfoE+wH8Af0B+AJ7AbsB+wG8Af0BfQFLAbwB+AX9AfsC+gH4AfUB+QH8AvoB+wL8AfcB/AH7A/oBehcAAU4BvpsAAXwBvAT7AbcB9wH7Af0BvQEAAbkB+QH6AUoLAAFLAvwC+wG5AXkG+QH8AfsG/AH+AfsB+gH7A/0B+wMAAUoBugb6AfsF/QH6AfwE/QH8AfsC/AH9AvwC+wP8AXwC/AF8AfwB/QQAAUoH+gFKAgABcwfzAbMDAAG8A/wB+wT8AfkK+gL5AfwBuAH5AvwE/QYAAvoD+wH8Av0F+wH8Af0BvAL8Av4E/QH8CPoB+wP8AvsC+gFKAQACfQFNswABTAF8AXsB9wL5AfoC/QJJAbkNAAF7AvsK+QH9AUwE/QH8AfgB+wL9AfwD/QH8AXwBvAH7A/oBugX6AfwD/QL8AfoB+wP9AfwC+wH8Av0D+wP8AXwF/AF8AwAG+gL8AbsBcwXzAXMBAALzAXMEAAG8B/wBvAb6AvsC/AH7AfkBeQG5AfkB9gP9Ab0BTQQAAkkBugH6AfsC/AL9AfoB+QL7AfcB9QH3BP0D/gT9AfcI+gP8AfsB+QFDAU0D/QG9AU0qAAJKiQABugT5Av0QAAF7AvsE+QH8AfoE+QH7AU4F/gF4AfYB/gb9AvwE+gEAAXwB/AP6AfwD/gH7AvkB9wH4Av0D+wH8Av0C/AL7AvwBfAH7BPwBfAMABfoD/QH6AfYD8wFzAwAC8wFzBQAH/AG8A/oB9wH4BPwD+gFLAfkB+gH5Af0BfQFNBwAC+QL6AfwB/QL8AfgB8wH2AfoB+QH2AfUB8wH4AfsB+QL+Bf0B9wL6AfwF+gL8Ab0B/AEAAUMBugL9AfwBuQFJKQABSgG6igABugT5AfoBexAAAXsBSwG7AXkD+QL9AfoD+QH7Ab0D/gH9Av4B+AH2Bv0B/AX6AXwJ/gH8A/kC9wH9AfkB+gH7BP0B/AL6AvwBfAL7BPwDAAT6AfsE/QLzAXMFAALzAXMFAAFMBvwBfAL6AbwBswHzAvwBvAF7AvoCvAX8AbsCvAUAAXkB+QL6AvkB+wL8AfoB8wH3A/kB9wP5AfsF/gH3A/kDegH6AXsCAAF8AQAB/gEAAb0C+AG5AnkBSSEAAUsCAAFNBAACeosAAXkC+QK5EQABSwEAAUsBAAP5Av0BuQP5AfsBvQf+AfsG/QH7BPoB/QP+AfwC/QT+AfoE+QH7AfYB+AH6AfsE/QH7AvoC/AG6AvsBvAL8AXwCAAFJAbkD+QHzAfoD/QH5AX4FAAG9AvMBcwYAAXwF/AFMAXoC/QEAAfcC8wGzAQAB+gb8AbsB+AT+AXsCSQEAAXkB+QL6AfkB+gT8AfoB8wH1AfkB+wX5AfwE/gG+AvoBSQMAAfsBfAUAAb0B/QH7AfgB+SMAAUsB+wEAAU0BvQQAAXoB+owAAfkBuRYAAXkBuQL5Af0BfQF5A/kD/QH+Af0B/AT+Bv0B/AP7Af0D/gH9AfgG/AH6AvkB+gH7Av0B+AH3AXsD/QH8A/oC/AL6AfsD/AJ9AboE+QH3A/MB+AH9Af4BfgQAAU0B/QH7AfMBcwcAAUwD/AFMAgABvQH9AbkB+QFDAvMB+Af8AfoB+wH4BP4BAAH5AnkC+QL6BfwB/QH6AvMF+QH6AfYB+QH2AfUF/AFMAgACfAUAAv0B+wL5IwABuwH7AQABvQH9Ab0BfAIAAvoCAAJJiAABeQFJEwABeQG5BfkBeQFzAUMC+QH8Av0BfAG7AvoB/AG9An4BvgX9AvwE/gH8AfkC9QH6BfwB9wG8BP0B+wH5AfgBswH5Av0E+gL8AvoC+wH8A/0B+gH3AfkB9wH2AfcC9gHzAboC/gG+AwABTQP9AfMBcwgAAXwB/AFMBAAB/AL5AXkBAAH1AfgB+QG7AfsD/AH7AfoB+wH8AfgCfgFOAXsE+wH6AfkB+gX8Av0BvAH2AfMB+AL6AfsC/AH4AfMB+gb8AwABvAQAAX0C/QG8AvkBeSEAAXsC+wFLAv0C/AIAAvoBeQL5AUmcAAF5BPkB+wH6AbsBewFLAfUBtwFJAv0BvQEAA/oBegEAAbsC+wH8BP0D/AL9AfwB+QLzAfgB/AH+Av0B/AH3AfoF/QL5AfoB+AH3AfkB/AX6AfwC+gL7AbwBTQH4BPMB9QH7AfgB9QHzAUMBfgL+Af0DAAT9AfMBcwkAAUwFAAP5AbkBSQP5AvoBugL9AfsB+gL8AXwBtgFLB/sB+gH5BPwE/QG+AbMB9QH5BvwB+AH6BfwBTAcAAX0C/QEAAUkBeQG5IQABuwL7AbwB/QP8AUwBSQX5oAABfAG8A/wD+wH5AbMBvAH8AXwBegP6AQABSwH8A/sF/QT8AfoC8wH4AvkC/gH9AfcB+gF6BP0BfAEAAboC+gH5AvYF+gH7A/oC+wTzAbMBcwP7AfcB+QEAAX4C/gG9AgABvQP9AfsB8wFzDwAH+QL4AfkB/AH9Af4C/QL8AfsB+QH8AfsBuwL7AfoBSwP5AfoD/AP9Av4BSgH6AfUB+AT8AbwBTAEAAbwE/AG8BwABfQH9AU0lAAP7AfwB/QP8AbwB/gX5ogABTAG8BPsE/AF8AXoD+gIAAb4B/QH8A/sC/QH8AfsC/AH4AfYB9wH5BfoB+QH7AfoBegH9A/wBuwb6AfcB+AH9AvsE+gH5AfUB+QH3AfMB9wH5AfwBTAP7AvoBAAF+Av4BfQIABP0B+AHzAXMPAAj5AfoB9QH7Af4D/QH8AfsB+gH7AvwB+wH6AvkBewF6AfUB+QH6AvwB+gL9Av4B/QG6AfoB+QHzAfYBvAP9AU0DAAF8AfgB+gH8AXwGAAF9Ab0gAAFLBQAE+wH8AfsC/AH9AfsE+QH7AU6hAAFLAbsC+wH8A/0B/AH6AbkBegL6AboBvAH8Af4C/AP7AvoC+wH6AfUB8wH2Af0F+gH5AfwB+wH6AXoBewH7AvwBuwG6A/oB+wP9AfYB9wH8A/oB9QH5AvoC+wP8AfcB+wH9AfwB+gG6AQABfgH+Af0BfQEAAX0E/QH2AfMBcw8AA/kBuQP5A/oB9wH4A/0B+wL6AfsC/AP7AfkC+gH4AfkD+wP8Av4B+wL6AfsB/AH2AbMC/QF9BgABcwHzAfgBcwUAAU0hAAG7AUsDAAF7B/sB/AH7AbcBTgX+Ab4BTp8AArsBewG9BP0BvAH9AfsBswH6AfsB/AH9Ab0B/QH8Af0B+wL6AfkD+wH2AfUB+wH6Af0B/AH5AvoB+QH6Af0B/AH7AnsC+wH8AXwBAAN6AQABTQG9Av0B+AH2A/oB9wT6AfsBvAH8AvgC/QH8AfoBegEAAX4B/gFOAU0BAAF9A/0B+ALzAXMPAAP5AQABeQL5A/oB+wH6AfgB/AL7AfoB+wP8AfsC+gH7AfkB/AH6AfsC/AH7A/wB/gG+AUsC+gH7AfwB+wH5AfoB/AIABH0B/QFNAQABQwGzAfMBcx8AAU0BfQQAAXsB+wFLAwAH+wH4AfsCfAG8AfwB/QT+AU6hAAN9AvwB/QL+AfgB9gH6AfwC/QL8Af0C/AH5AfoD+wH1AfkB+AH6Av0E+QT7AbsBSwP7AUwGAAFNA/0B+AHzAvsBuwX6AXoC+QH6Av0BvAFKAXoBAAFOAf4BTAIAA/0B+wPzAXMPAAF5AfkBuQIAAbkC+QL6AfsC+gH3AvkB+wT9AfoB+wb8AfsB+gH7Af0B/AG9Af0BewEAAUoBegFKAXsC+wH5AfcB+QG7BP0BfQQAAUMBswHzAXMLAAF8EQABvQH9BAABewH7AXsCAAF6B/sBewb8Af0C/gG+AX57AAF5JwABvAH8Af0D/gH7AfcB8wH6Av0F/AH5BPsB+QH6AfkB+gL9A/kH+wF7AvsBSwQAAUMBcwH4AfsC+AH7AfoC+wG8B/oB+wP9AfwC+wF7AbwB/QH8Ab0BAAP9BPMBcw8AAXkB+QFJAgABSQL5AvoB+wP6AfcB9gb9BPwC+wP6BP0BuwH7BAABewP7AfkB8wH6A/0BfQcAAUMBswHzAXMGAAF8AbwC/BAAAU0C/QG9AwABewL7AQABSgL6AfsC/AK7AUMBAAG8BvwBfH4AAUkBuSUAAUwD/AP9AvoB+QH4Av0B/AH9A/wC+wH9AvsB+QH7AfwB+gH7Af0C+QG5B/sBewG7AfsBewIAAXMD8wL4AfoC/QL8AfcB9gH4BvoB+wP9AfsF+gH7Af0BvQL9AfYB8wGzAvMBcw8AAXkBSQQAAXkB+QL7A/oB+wL9AfsF/QP8AfsE+gH8BP0B/AH7AXsDAAFLBPsB/AH1AfkB+gG6AQACTQcAAUMBswHzAXMCAAFMCPwBvAwAAbwD/QMAA/sBSwP6AfsB/QH+AfcB+wF6AgAH/AFMfgAB+QFJAgABuwFLIAABvAX8A/oB+wH9AvYB+wX8Av4C+wH5AfsB/QH6AfsB/AH5AbkBAAFLAQAG+wEAAbsB9wGzA/MB9gf9Af4B+wHzAfYC+QH7A/oB/AH9AfwH+gH8BP0B8wFDAQAC8wFzDwABSQYAAXkC+wP6AfwB/QH8AfsB/AT9A/wB9QH5AfoCewFNAX0BvAJ9AQAB+wF7AUMBuQF8AfwBvAL7AvwB+wH3AfsB+gG8A/0BfQFNBgABQwGzAfMBcwG5BvwC+wJ7AUsCAAJ7AUsEAAF7BP0BfQIAA/sBewG6AvoB/AH+Af0C/AH7AfoBegUAAnwBTH0AAUkB+QF5AgAC+yAAAnwBTAG6BPoE+wH1AfMB+gL8Af0D/gL7AfoB+wH8AUoD+gQAAXsF+wG4BPMBcwFDAX0BvQX9Ab0B+wX5AfoB+wL6AfwD/QH8BfoB/AP9Ab0CAAF+AvMBcxcAAvsD+gH8Av0B+wH6Bf0C/AH3BPsBuwF9AbwBTAIAAUsB+wT8AU0BewH7A/wBugH7AfkBvAT9Ab0IAAH5AfUB9gH6AvwCfAn7BQABSwH7Bf0CAAP7AXsBSgH6AfsC/gX8AvoBuoMAAXkB+QF5AQABSwL7AbskAAF6AboB+gX7AvUC/AT+A/sB+gH5AXoBugF6AfsEAAFOBfsB9wH1AfMBQwYAAU0B/QP+AfsH+QL6AfsB+gH8Af0B+wH6AfsD/AH7A/0B/AFKAU4B/gLzAXMXAAL7A/oB/AH9AfwC+wX9AfwD+wL8AvsBvQH8AbwDAAH6Bf0B/AH7A/wBewH7AbgB9QIAAXoB+gG6A30BAAFLAgABuwH7Af0B/gL2AX4Bewf7BPwBfAG6AXkBAAF7AfsF/QF9AbsD+wF7AQAB+QH7AfwB/QP8AXwDegH6AXqCAAF5AfkBeQF8AXsD+wF7AQABSSMAAbsG+wL8AfgD/gH9A/sC+gH5AXoBAAJLAgABTgH4AfYB9QH7AfcC8wH7AfwGAAF9Bv4G+QH3AfkB+gL8AvsC+gX8Av0B/AL6AbwB/gLzAXMUAAFJAgAD+wG6AfsE/AH6AfsB+QT9AfwD+wH+AfwC+wL8AXwBAAFzAQABfQX9AfsD/AL7AXsBQwFzAbsD+wL9Ab0BvAH7AgAB/AP+AfsB9gL+Af0B+gf8AvsC+QIAAvsF/QH8BPsBewG1BPkB/AL9AU2CAAG6AfoBugIAAXkB+QH6AfwBuwP7AbsBAAF5AbkhAAFLAfsBewF6AvoC+wH8AfsB8wH2AvsC/AH7A/oB+QF5AUkCAAFDAbMD8wH5AvsB9QH6Af0B/AG+BAABTgf+AfsG+QL3AboC/QH8AvoF/AH6AfsE+gH9AvMBcxQAAXkCAAL7AfoBSgX8AfsB+gH1AfkC+wL9A/sC/QH8AbsC/AG8AkMCAAFNAb0C/QG9AbwBfQL8A/sBAAFNAfoB/AP7AQABSwL7AQABfgX+AfsE/gX8AfsE+QG5AgAB+wH8Bf0B/AP7AfoB+Ab5A/0BTYIAAboC+gFKAXkB+QH6AfwC+wH5AvsBAAF5AfkBeQEAAUkBeR0AAUsBfgH9BvoB+wH5AvMB9QP8AbkB+QH7AfoD+QH3AfMB9QH2AfsB/gH5AfcB+AH6A/wC/gF8AnsBvgT+A/wB+wH5AfoF+QH3AfUB/AH9AfsB+QH3AfoE/Ab6AfwC8wFzFAAB+QIAAvsB/AFNBfwB+wH2AvkB+gb7Av4BvQP8AbkBQwF7AfsBuwF7AUsFAAFMA/sB/AP9AfwB+gH7AfkBeQF7AvsBewG9Bf4B/QH8AfgB9gH5AvoC+AG6BfkBeQEAAXsB+wH8Bf0D/AH3AfgD+gT5AfsC/QG9AU2CAAP6AUoC+QH8AfsB+gH5AfoB+wF7AXkC+QG5AfkBSRsAAXoB+gH9AfwE+gP7AfwC/QH7AfMB+AL8AXwB+gL7B/kB+wH2AvMF/AL+AfwB+wH8Af4C/AK7BPsD+gX5AvMB+QH3AvMB9gT8BvoB/QLzAXMSAAF6AQAB+QFJAQAB+wH8Af0BvQX8AfoD+Qf7Af4B/QT8AfkG+wF7BQAD+wH8A/0D/AH6AXkBvAT7BP4B/QL8AfsB9QHzAfUB+QPzAfYD+QG5AUkBSwG7AvsB/AT9BPwB+wT6AvkBuQF7An2BAAFKAXoBSgG6A/oBuQL5AfsB+gL5AfoBewF5BPkcAAFKAfsF+gG7AvwF/QH4A/wB9QH4AvsD/AH6ArkBugH1AfMC+AH7BPwC/gG9AfsB/AP7AfwD/QH8BfoF+QXzAfUB+gP7BvoB+ALzAXMSAAF6AboB+QG5AXsB/AP9BvwB+gH7AfoH+wH+Af0E/Af7AXsBSwQAA/sBewG9AbwB/QP8AfsBuwX6AvsB/AH9A/wB+wH8AfUB+gL8AvYB+wL9AfwCfQH8AvsB+gH7A/0B/AH7A/wF+gH5AfsBTIUAAboF+gT5AfoD+QFLBfkGAAFLEQABugL6AnoBSgL6AfgBtgEAAfwB/QH8Bf0B+AH6AvwBtgH6A/sC/AH7AfwB/QG6AfcB+AH5AboBSgP8Ab0D/gEAAbsD+wH8Av0B/An6AfsB9wTzAfcC+Qn6AfgC8wFDDAABSwUAAXoB+gL5AXsE/QX8AfsD+gG7BvsB+gH9BfwBewFLAbsBewEAAU4DfgP+A/sBegEAAbsF/Ab6A/sB+gL8BPsB+QH8AfsI/QH8AXsBegP5AfwB/QH3AfMB9gL8AfsF+gL8AUyDAAF8AfwC+wT6AfkB+gL8A/kBuQX5BgAB+wFLEAABSgT6AXoBSgF3AfYBeQEAAbwH/QH7AfoBtgP8A/sBfAH9AfoB+wH6Af0E+QEAAbwC/AEAAb4C/gG7AksCewH9AfgB/QF6AboB+gG6BfoB+QH2BPMB9QH7AvkD+gH7BPoB/AH4AvMNAAFLAbsEAAF6AfoC+QF5BP0B/AH6AvgC+QL6AXkBAAP7AfwE+wT8AUsEAAFOB/4B/AG7AvoBSgf8AfkG+gH1Af0C/AH7AvoB+wH8AfoB/AH6AfwC/QH8AfgB+wH1AbcBAAFJBPkB+gLzAfkC/AF8AfwB+wH6AfsE/AFMgQABTAb8AboB+wP6Af0B/Aj5BgAC+wFLEAABSgG6A/oBdwH6Af0B+QEAAXwG/Qj8AvsBewF6A/oF+QF5AXsBTAF8AXsB/AL+AfsB+gF5AgABcwEAAf0BfQFJAfkCAAFOAfoB/AH7A/MB+AH2AfUB+gP5AvoBugG7AXsBugL6AbwBcwLzDgAB+wG7AwABugH6A/kBfQP9AfoB8wH1BPkB+wFJAUsC+wF7AfwD+wH9AfoB+AH2AbwBfAQAAb4H/gG9AQAC+gG7BPwC/QH8AfsF+gH5AfoD/AL7AfoB+wG7AXoBTAG7AvsB+QH6AbsB/QH6AfYBswF3AfoD+QH4AfMB+gH8AX4BvAEAAbwI/AFMggABfAG8AvwBvAFMAfsD+gH8Af0B/Af5BgAD+wG7AwABTgF+CAABSgF6AboBegF7AfsB9QG7AX0B+wH4AXMB8wH2AfoE/AH7AfoB+wG8AvwC/QL8AbwBugX6A/kB+gF7AQABewP7Af0B/AL5AbkBcwEAAU0B/QG9AQABSQH9Ab0C+QH1AvMB9gL6AfUB+gP5AfoC+wIAAXsBAAK6AQABcwHzAfYOAAL7AUsCAAL6AboC+QH+Av0C+gP9A/kBvAH8AXsC+wF7BPsB9wH4AfwB/QH6AfwBfAEAAbwBvQL9Bv4BTgEAAvoF/AH9Av4BvAT6AfUD+wFMA/sB+gF6AfoBegEAAXsC+wG3AboB+wP9AfMB9gH7AvkB+AH1AfkG/gH9BfwBvAFMiAABfAH7A/oB+wL9AfwC+QH6A/kBAAF6AUoDAAFLBPsBSwIAAX4B/gG+An4BTgF9Av0C/AL7AbwB9wH5AfcB9QLzAnMBSQb8AfoF+QH4Af0B+wEABvoC+QH6AfsBewIAA/oB+wH8AfoB+QG5AU0CAAH9AX0CAAF7AfoB9wPzAfgB/AH6AUMBugH6AvkB+gG9Af0B/gcAAXMB8wH9AfsBeAUAAU4BfgFOAnoCAAL7AXsBAAFKAvoBegG5AfkC/gH7AfYC/QH8AbwDAAF9Af0BvAL7AXsBuwP7AfYC/AP9AfwBfAP9AvwD+wH8AbwBSwEAAboG/AH9Av4B/AL7AfkB9QL5A/oC+wH6AroB+gF6AQABuwL7AbUB+gH7A/0B+wH2AfoB/QH4AfUBuwF7AbwH/gFOAQABTIoAAXwBvAH9A/oB+wH8Av0B+gG6Av0B/AH7A/oBSgMAAbsE+wMAAX4E/gG+AQABTQH8Av0B+AH2AvMB9QG2AboBeQIAAUwB/AG8AnwB+gH5AXkBuQX5AfUC/AH7BfoC+QH6AfsBewJ5A/oB+wF7AUkBtwF5Af0BTQEAAf0EAAGzAvMB9gL8Av0BTQH6AfwC+gH9AX0BvgH+BwABcwHzA/0B9gFzAgABfgP+AfsB+gH8Av0B/AG7AQABegL6AXoBSQH5Af4B+wHzAfgD/AF9AwABfQL9AfwB+wF7AQABuwH5AfsB/AG6AfsD/AH4AfoB9gP9B/sBuwG6Af0G/AL+AvsB+QHzAfoB/AH6A/kC+wH6AXoC+gF6AUwE+wL5AfwB/QH8AfsB+QH6AfcB8wH1A/sB/AH9Bv6KAAFMAb0B/QL+AfwB+wL8BP0B/AT9AfsB+gH7AbsEAAT7AUsEAAX+AXkBswH1AfMB9gH4AbkBewH7AUsBAAFJBwAC+QFJAXkC+QT7AvwB+wT6Af0B/AL6AvsB+gH5A/oCAAFzAgAB/AH7AXkBugF5AbkB+APzAfcB+gH8A/0BfQG6AfoD/QF9AQABfgcAAXMB8wT9AfsB8wL+A/wC+gH7AfwC/QH7AksB+wH6AXoBAAG5AfkB8wGzAQABvQT9Ab0BTQF9Af0B+wL8AXsBAAF5AfUC+wP6AvwB+AH2AfUB+QH8CfsB/AP9BPwB/QH+AfwB+wH5AfoD/AP6AfwB+wH6AQAC+gEAAbwF+wL5AfoC+QP6AfgBswH1AfkD+wT8Ab0B/gFOiQABfQP+Af0E/Ab9Af4D/QH7AfoC+wF7AUwBvAH8A/sBewIAAX4C/gH9Af4B+wPzAbMBAAP8AQABSwIAAUkFAAFJAXkG+QH6A/0D/AT6AfwB/gH8AfoC+wH5BPoE/QG9AfsD+QH4AfUC8wH2AvkB+wX9AUoB+gP9AX0JAAFzAfMB+wT9AfYB/QH+BfoB+wX8AvsC+gF5AbUB8wH1AfsBSwEAAb0F/QG9AfwB+wP8AUMB8wH6AbwB+wF6AXsD/AH7AfUG+gb7AfwD/QT8Af0C/gH7CfwBvAIAAfoBegFMAvwD+wF7AboD+QX6AboB+QL8B/sBSwFOAgABSoYAAb4BvQF+B/wF/QP+Af0B+wH6A/sF/AL7AX0BcwL+AvwC/gH2AfoB/QG9AQABvAH8AXwLAAG5CPkB/AH9A/wD+gH7Af0C/gH8AvsF+gH8Av0B/AH7AbwB/AH6AfYC8wH1AfgD+QH7Bf0BTQFKAfwC/QoAAXMB8wH2BP0B+AH8Af4B/AH6AfkC+gP8BfsB+gH5AfYB8wH1BPwBfAV9Af0C+gL8AfoB8wH6AfwBTAF7BAABfAH6AroG+gH7Cf0B/AH9A/wB9gH7A/0E/AG8AUwBewEAAUoB+gFKAXwB/AEAA/sBegEABfkE+gH7A/wG+wG7AXoC+gF6hwABSgG6AfsH/AX9A/4B/AL6A/sD/AH6AfwB9gLzAfcE+gHzAfgD/QG9AXwBvA0AAbkG+QH4AfoB+QH7AvwB+wL6AfwD/gH8AvsF+gH7Af0B/AT5AfgC8wH1A/kB+gH8Bv0BfQEAAX0C/QoAAXMC8wFNBP0B+wH6A/kB+gL8BvsBuwG6AfkB+AH1AfsBuwG8BPwBvAFMAgABugL6AXwBvAH1AvwBvAH8AbwBTAMAAXkB+QF5AQAG+gH8Cf0B+wH6AvsD/AT9AbwBfAUAAXoBugEAAfwBfAEAAXsC+wF6AU4D+gT5AbkD+wL8AbkB+gH8AvkC+wP6AUqFAAFKAboE+gH7BfwE+wL9A/4B+gL5AfoB+QH3AfUB8wH3AvwB+wH4BPoC8wH5BP0QAAG5BPkB+gP7AvoB/Ab7Af0D+wT6AfsB+gH7BvkC9QL7AfoD/AG9Bf0BTQEAAU0C/QoAAXMC8wEAAX0D/QH8AfgE+QH7AvwE+wH8AvsB+gT7AbsBTAb8AfsC+gG6AQACswF8AbwE/AG8AUwBSQL5AUkBAAH7BvoG/QP8AfsD+gH7AvwB+wL9AfsBegFKBQABegIAAXwBSwEAAXoB+wH6AUoB/gT6BPkB+gL7AfwBTAH8AUMBuQH8AbYBcwP6AUqHAAFKA3oBSgEAAXsC+wL8BfkB+AH7AfgB/gH7AfcB9gLzAfYB8wH2AfcB+gL8AfsE+gH1AfgB+gT9DgABTAF8AUwBuQP5AfoD+wL6AfwB+QH6BPsB/QL7AfwB+wL6Af0B/gH8B/kB+AL5BfwBuwT9AXwDAAFNAf0KAAFzAvMCAAG9A/0BfAG1AfMB9wH2AfoB+wn8BfsBewIAAX0CfAEAA/oBugGzAfYBTQMAAnwBvAP8AvoBAAF9Af0BvAX6AfwD/QH8BP0B/AP6AfwC/QL8BPoBugFKBgABSwH7AQABegL6AXwB/gH7A/oB/AH7AfoC+QH6AfsBfAEAAfwCAAFDAfMB9wL6AUoDAAV9hAABewG7BfsB+gT5AfcB8wL2A/MB9QL5AfsG/AX6AboB+gT9CgACfAX8AfsE+gP7AvoB/AF5AfoF+wH6AfwB/QH8AvoB+wH+B/kB/QH6AvkB+gP8AbwBewT9AUsEAAG9CgABcwLzAbMBQwFLA/0BfAFJAXYC8wH3AvsG/Ab7AbsDAAH9AX0CAAP6AfYB+AP9AX0GAAF5AvkBAAF9Af0BvAT7AfUB+gH9AvwF/QL7AfoB+wT9AvwBewoAAbsB+wFLAQAB+gG6AfwB/QH+AfsD+gL+AX4C/gJJAbwB/AF8AgABSgH4AfMBugFOAQABTgG9BP0BfYIAAXsF+wG7AXsBegEABPkB9QPzAfgB9wT5AfsB/AH7AfoD/AX6AfsB+QH8Av0B+QoAAUwBvAf8AfUBuAF7AvsBAAF6AfoBewb7AfkB+wP9AvoB+wH6BvkB/AH+AfwB+gL5AfsC/AFMAQAD/QH7BgABTQkAAXMF8wL9AfwB+wEAAUsB+wH5AfgB+gL7AvwE+wFKAXoBugH6AXoEAAG9Af0BTQEAAvoC9QX9Ab0FAAF5AvkBAAL9AfwE+wH6Af0B9gH3Bf0E+wj9AbsBewgAAvsBuwEAAfoBegEAAb0C/gP6Bf4CAAL8AXwCAAG6AbwBugL2AX4B/gP9AfyEAAFMAbwD/AIAAboB+gH4AXMBugL7AfcC+AP9AnkC+QT7A/wE+gF7AfsC+QL9AfkBeQsAAnwBvAL8AXwBswH6AU0BewL7ArsH+wL8Af0B+AH2BPoB9wH2AfkC+gL8Af4B/QH5AvoC+QH8Af0BfQEAAf0D+xAAAXME8wH4Af0B+gH3AnsD+wP8AfsB/AH+A/sF+gG6AUoDAAF9Af0BvQG7AfoB9wHzAfgB+gH8Av0CfQUAAfoB+QF5AQAC/QH8BPsB/AH9AfUB8wf9AfwD+wH8A/0C/AP7AbsGAAP7AUsCegIAAX4BuwL6AbsE/gF+AgAC/AMAAvoBAAFOAXkB+QP+AbwCuwF7AbuBAAFMA/wB+gH4AfoB+wL6AfgE+wX9AU0BeQL5AfwD+wP8BPoBuwH7AvoB/AG7AvkNAAFJAbkBAAGzAfcB+wH8AXsI+wH8BP0C/AH6AfUB9wH2AfMB9QH3AvsB+gP+AfoE+QH7Av0BfQEAAXsC+wF7DgABfAG8AfgB8wFzAUMBswHzAfYD8wG5AvsE/AH9Av4B+gG6BfoBegQAAU0BvQL9AfsB9wHzBfkBSQcAAfoB+QF5AQABvAH9AfwE+wH8Af0B+gH3Bv0B+wP5AfwBuwb7AbsBSwcAA/sBewUAAboC+gG6Ab4D/gF+AgAC/AMAAvoDAAH9Af4B+QF7AUsD+wFLggABvAP8AXwBfQH5AvoB+QT7Bf0BfQF5AvkC/AL7AfwB/QH8BPoB/AH7AfoC/AG5AvkMAAFJAfkB+wK3AfkB+wH9AbwC+wK7AnsC+wb9A/sB+QHzAfkF+wH+Af0BuwX5AfsBvAH9AX0CAAG7AfsBewwAAXwD/AH2AfMBcwIAAXsB9wTzAfkB+wT8A/4B/AH7BvoBegFJAQABTQP9Ab0B9QH4BPkB+gL5AbkGAAL5AUsBuQH7Av0E+wH+Af0C+gH4AfoD/QX5Ab0CfAQAAUsJAAF7AvsBewQAAXoE+gEAAv4BfgMAAXwB/AMAAvoDAAL9AbcBswH7AnsCAAV9eQADewH+AUwD/AH4AfMBswG6BfsBuwG9BP0B+gT5AXkC+wH6AfsC/AH7AfoD+wH6AfwB+wP5BAABSwF7BgABuwL+AbYBTAEAAX0B/QF7AfsBSwUAAXwB+wH8Bf0E+wH8BfsB/AH7AQAF+QH6AbsBvQF9AwABuwF7CwABfAT8AvMBcwMAAvsB9wLzAfkB8wH3AfgD/AL4AfwD+gG6AbkE+gFJBP0B9gH4BPkB+gH7AfwD+QG6AUoCAAF6AfkB+wH6AfkB+wL9AfwB+wH8AfsB/gH8BPoB9wH2AfwE+QH7AvwB+gG5AXkJAAG8AUwCAAG7AfoBuAG6AX4CAAL6A/kBfgH7AU4EAAF8AbwDAAF6AboDAAL9AQAB+gGzAfkC+wH8A/0BvXkAAbwB/AL7AfwBfgFMAXMB8wH4AUoBAAFKA/oBSgH7AXsBAAP9AfoJ+QT8BPsB+gH8AfsD+QF8AwABuwH7AgABTQIAAbwC/gH3AbsB/AFMAX0B/QEAAbsGAAL8AfoB+QL7AfkB9wHzAfgC/Aj7AQABeQP5AvoBugH8BAACSwsAAbwE/ALzAXMDAAL7AfoB+QH4AfcB+wH1A/MB+AL8AfgC/AF8Ab0C/AL9AfsB/QH8AfsE+gn5AfoB+wG+AgABewL7A/kF/QH7AfwB+wP6AfsB/gH5AfsB+gL5AfoC+wH8AfkDeQgAAbwB/AFMAQABegH6AfsD/gFOBPoB+QG3AU4BAAFJAwABvAQAAXoEAAF9Af0BegH6AXoBcwH3AfwB/QG9AX0BfHUABXwBTgH+AfwC+wH6AfMBcwG6AfoBSgEAAXoC+gFKAQABSwIAAv0BvQFJAbkD+QH2AvkB+gL7BPwD+wH6AfwE+QG8AgABSwP7AfwBvQJ8AfwB/QG3AQAD/AF9Af0HAAFMAbwD/AT7AfwB/QP8B/sBSwH8A/kE+hEABfwC8wFzAwAB+wH8AX0BugL5AfoB+wH2A/MB9gH6AfsB9wL8Af0B+wH6Av0B+wH8BfoB+wH5AfsC+gL5A/oBugL+AU4BAAF7AvsB+gL5Af0B/AX9BPoB/QH5Af0C/gH6BPsBvAFNCQABSwEAAUwC/AG8AfoB+wG9A/0BvAP6AboBtQG5A/kBSQ0AAU0D+gEAAbkB+QH6dgABTAb8AbwBfQH+AfsB9QH3AbkBAAF6AfoBegFKAvoBegUAAb0BTQQAAUkB9gH4BfoB+wP8BPsB/AP5AfoB/AFMAQAE+wF8AfoD/AH4AfwBeQP8AXwKAAG8AfwB9wT7AfwB+gH7AfoB/Af7AbkB/QH8AvkB/AH7AvoBSwIAAU0MAAF8BfwC8wFzAwAB+wEAAf0F+QH8AfoC9gH7Af4B+AH5AfoB/AH9AfsB+QH6Af0B+wf6AfsB/QH7Av0C/AH7AboBAAL+Ab4BAAT7AbkB+QH9AfoB/AT9AvoB+wH6Af4B/QT+AfcG/QF9BwAB+wFLAQABvAH8AvoB/AF8Ab0E/QL6AbMBdwG5A/kBuQ4AA/oBegL5AfgCAAFNdQABuwL6AfsD/AG+AfgB/QH6AfkBSQF6AfoBegEAAXoB+gF6BgABTQJ9Ab0BQwH6AfkB+gL8BPoB+wL8Af0E+wP5AfsB/AF8AXsE+wH6AbkC/AL7Af0C+gL8AbwKAAFDAbMB8wF3AfsC/AL4AvkC+wL6BfsB+AH9AfoB+wH8A/oBuwEAAb0BfQwABPwBvAEAAvMEAAFLAQAB+wX5A/wB/QH+Af0C+wH4AfwB+AH6AfkJ+gL8AfsG/QF9AQABfgL+AQABewP7AXkB9wH7AfoB/AP9AX0C+gFKAv4B+QH6Af0C/gH8AfoE/QL7AvoB+QMAAUsB+wF7AU4BTAL6BPwD/QEAAboBuAH5AbwBugT5AX0BTQEAAX0BTQkAAboC+gFKAfkB+gH8AbcBuwH7AfoBem8AAU0EAAF6AvoBfAG2AfsB/gH9Ab0C+QG5AboB+gF6AQABSgH6AwABTgEAAX0E/QH7AfYD+QH7Av0BfQEAAUwB/QP+Ab4BuwP7AfkB+gP8BPsB+gH5AfsB/QH4AfwB/QH7Af0C/AL9CQABswHzAbYBewFNA/0B9wL5AfoC+wG6AXkBSwX7AfYB+gL8A/oB+wG9Af0BfQwAA/wBfAIAAvMGAAG8BPkB+wP8Af0B/gH8AvsC/AH1AvkI+gH7BfwF/QFNAX4C/gF+AQAC+wG4AfMB+AH5ArsB+gP9AfoBugF+Af4B/QP5AfoB/AH7AvwB+gF7AfkD+gH5AfwBvAFMAQABewH7AfwBfgFDAbwI/AFNAXcB9QP9A/sE/QFNCgABegL6AQABegL8AbwB/AH6AfsB/QF9bgABvQH9An0BAAF6AboB+gFzAfoC/AEAAUkD+QH6AboDAAG6AgAC/gX9AfsC+gP5AfoBTgH+AU4CAAG8AQAC/AJ7AfgB+wH9BPwB+wH5AfoC+wL5AfsB/QH8Af0B/AL7BP0BeQH5AbkDAAFLBvsC/AH9AfsD+QH6AvsBSwIAAvsBSwIAAbMD/AH6A/sC/QG9AgABugkAAfwBvAFMAQABQwPzBwABuQP5AfsE/AL6AfsC/AH6A/MB+AH5AfcE+gH7B/wC/QH8AXwBAAFOAv4BfgEAAXsB+QH2AfUC+QP6AfsC/QH7AXoBTgH+AfsC+QG6A/sD/AH5AboB+gG6AXoB+QH6AvwBTAFOAfsB/AG3AfoC/Qf8AfoB+wH+Af0CAAZ9DQABugF6AQABTAH8Af0C/AH9An1vAAF9BP0B+gH5AfoBvAP8AgAD+QH6AUoDAAFKAwABTQT9AfsBugL6A/kBuQEAAb4DAAFLA/sB+gH5AfoE/gH9AfoD+QH7AfoC+QH7AfwC/QL8BP0B/AP5AUkBTQF9AboB/AX7AfkB9QH6AfkBugP6AvsDAAH7AbsBAAN+AfsB+gH3A/wB+wP9AXwC+ggAAUwCAAFDAbME8wgAA/kB+wX8AfkB+wL8AUwBAAFzAfgB9QH2AvkBuQF5AboB+wj8AfsC+QL6AfkC+wG5A/kB+AP6A/kBuQG8AXsBuwEAA/4BTAX7A/wB9QFDAQABeQH5AfoC/AF8AX4B/QH3AvwD/Qb8AfUB/AP+AU4UAAFKAwABfQL8AX1wAAFNAb0E/QH5AbgE/AF8AgABeQL5AboJAAG9BP0BegL6A/kFAAG7AfsC+gX5AfsD/gT5AvsC+QH7A/0B+wb9BPkB+AP9AbsD+wH5AbYBeQP5A/oB+wG7AwAB/AX+AX0B+gH2A/wB+wP9AfwB+gL7AXsBSwcAAbMG8wgAAUkB+QH6BPsF/AH7AfoBegH6AfsB+QL1BPYC+QH6AboBdwHzAfUB+AL5AfoE/AH6BfkE+gH7AXkBuQL5AbkBugEAAb4C/gFLBvsC/AH6AfUBvAL5AfoC/AH7Af0B9gH6A/wD/QL8Af0B+gH1AfoB+wG+Av4BfhkAAvwBTXEAAX0BvQH9AfwB+gG6AQABvAL8AXwEAAL5AXoKAAT9AbwC+gF6AXkBSQQAAbsD+wX5AfoB/AH4AfsB/gP5AfoC+wL5AfsC/QH8BPsB/AL9AvkB+gH4AfMB+wL9AX0CewGzAfoBTQF5BPkC+gH7BAABTgF+Bv0B+wH2AfoB/AH7AfwC/QH8AvoD+wF7AvwCfAH9AfYD8wKzAvMJAAG5AbsB+wH6AfsE/AH7BfoB+wH8AvoB9wTzAfUB+AH6AQABuQH1AvkB+gj8AfsB+gP7AfoB+wG7BwABfgL+AQAG+wL8AvsB/AP5AfsB/AH7AfYB+wT8A/0B/AH7AfwB9gH6BP0B/gFOGQABTQF8dAABfQF6AfoBugFKAUwBvAF8BQAB+QF5AUoKAAF9BP0C+gYAAXsC+wF7AbsC/AL7AvoD+QH3AfoD+QL6AvkB+wL9B/sB/AL7AfwB+gH9Af4D/QEAAXMBQwL9AU0BSQP5AQABegFLBQABvQf9AvwC+gH8Av0B+wP6BPsB/AH6AfgC/QH2AbMBQwEAAXMC8wFMCQABewP7BPwB+wX6AfsB/AH7AfoBegFKAbkB9QPzAfUBcwT5AfoH/AH6B/sBSwcAAU4B/gG+AQAG+wX8AfsD+QH7AfUB+gL9A/wD/QL7AfYB+AX9Ab2SAAH8Ab0JAAFJDAABfQP9AU0B+gG6CgAEfQH6BPkB+gH5AfgB+Qb6AfsC/QH7AfkB+gb7Av0E/gL9AbcBAAG9Av0BvQEAA/kCeQFJBAABTQb9BPwB+gHzAfgB/QH8BfoD+wH3AvMC/QF8AwABcwHzAfgB/AFMCAABewP7AfoD/AF8BfoB+wH8AbsBAAJ8AbwC/AH3BPMB9gH4AvkBtQH6BPwBfAHzAfUH+wF7BwAB/gFOAQABewP7AfkBugb8AvoB+QH2AfgE/QH7AvwBvQH8AvsB+AX9AX2TAAL9FgABTQL9AU0BAAH6DgABeQL5AvoC+wL6AfsF+gH7AvwB/QP5AfoC+wH6AfgB9gL8Af0D/gH8AfcB+wG9A/0BTQEAAbkC+QF5ArkEAAL9Ab0FfQG8AvwB+gH2AfMB9gb6AXsC9wH5AvMBugH8AfoBTAIAAXMB8wH4AvwBTAcAAXsD+wH6A/wB+gH5AfgB8wG4AXoB+wH8AfsD/AG8AvwC+gH3AbMD8wH1AfgB9QFDAQAC/QF9AU0BAAFDAbYH+wFLBgABTgIAAXsD+wH6AbwBvQG8AfwC+gH8AboC+gH8Bv0B/AH9AU0B/QH3AfsB+gH7BP0BTZMAAv0XAAH9AU0RAAF5AbkC+gH7Bf0B+gHzAfYB/AL7A/wB+wG6BPkB+gHzAfYB/AP6A/kC+wH8Av0BvQMAAbkB+QG5AvkBSQoAAUsBuwT7AfUB8wH1BfoB9wPzAvsBfAH8AfkB+wIAAvMB+AP8AUwGAAF7A/sB+gF8AvwC+gH5AfgB9QH5AfsB/AH7AfoBfAIAAXwB/AL6AXoBTQH7AfcE8wH1AboI/QT7AvwB+wkAAUwB+wG7AUkBfgP+AfwD+gG6AfMB+wH6AfwE/QH7AfwB/QF9AbMB9QH6AfsC+gL7AfwB/QFNkgAB/QF9FwABTRMAAXoBuQH5AfsE/QH7AfkC8wH1BvwB+gH4AfsC/gH8AfcB+gH9AvoE+QP7Av0B+wG7AUsCAAF5A/kBuQgAAUsBuwb7Av0B+Ab6AvMB+wP9AfoB+QH8AXwBAALzAfgD/AG8BgABSwL7AfoBegEAAbwB/AH7AvkB+gL4AfoB/AH7AfoBuwF7AUsBAAH8AvoBSgF9Af0B+wH6AfcB9QPzAfYB+gr9AfsB9wH5AXsFAAFMAXwBvAH8AbwCAAF+BP4B+wL6AfMB+wL9AvwBfAH5AfwD/QH7AfMBuAb6AbqUAAH9AX0uAAFJAQABfQH9AbwBuwH8AfoB+AH3AfoB+wH8A/0E/gH7AvoC/QH8AfoD+QG5AbsD+wH8AfoC+wIAArkD+QcAAbsH+wH8BP0B/AP6AfgB8wH4BP0D/AF8AQAC8wEAAbwD/AcAAXsB+wFKAgABeQH7AfoB+QH6BPkC/Ab7AvoBegF9Af0E+wH6AfcD8wH2AfgI/QT7AbsEAAT8Af0CAAF8Bf4B+QH1AbkB+gH8Av0BuwG3AfwC/QH7AfwB9gH4B/oBupQAAf0xAAFMBvwB+QP6Av0D/gH9BPoD/QH6AfkBuwH9AfsB+gL7AfwC/QL7AboBeQX5AUkGAAFLAnsE+wf9AfsC+gH1AfYBAAP9BPwCAALzAQABTAP8AXwHAAH7AwABeQj5AfwB+wIAAbsF+gF6AX0B/QT7A/oB+QH1AvMG/QH8BPsBewLzAXMBAAF8A/wC/QF9AQABSQH6Av4B/QH5AfYG/QG6AfkB/AH6AfkM+gG6AUqSAAFNMAABfAb8AfoB/AP6AfUB+QH8Av0B/AT6A/0C+wG8Af0C+gP7AfwC/QH7AfoBuQX5AXkCAAG6AwABvQIAAUwBuwH7AfwE/QH7A/0B8wH1AfgB+QEAA/0BfQP8AQABQwLzAgABTAL8AbwMAAT5BfoB+wEAAUoF+gG6AQABfQH9AfwD+wP6AvsC9wH2AfgB/QH7AfgE+wG7AUsCAAF4AfYC8wH2AfwBfAL9AbwBAAFKAfkB+wH9AfoB+QH6AbsE/QH8AfsC/AH6AfkN+gF6wgABvAf8Av0B+AL6AvsB/AL9AfwE+gH8A/0B+gL8AfsB+gL7BPoB9QH4BvkBSQEAAUoB+gIAAb0B/QQAAbsC/AL7A/kB9QH2AfoD+QEAAX0C/QFNAbwC/AEAAXMC8wMAAXwC/AwABPkBugF8A/wB+gGzBfoB+wF9AU0BAAH9AX0C+wT6AfsD+gH1BfMB9wL7AbwDAAG8AfwB+QH3AfMBswG9Av0C/AL6AfgB9QH2AfoB/QH8AfsD/AH7A/wG+gG6BvoBerkAArkIAAFMCfwB+AH3AfoB+wT8Af0B/AT6AfwD/QH6BPwB+wT6AroB9wH1AfkBeQL5AbkCAAF6AfoBegEAAv0EAAFDAbYB+QP7AfoB9QH2Af0B+wG5AvkBSQF8Af0BfQEAAUwC/AEAAXMB8wFzBAAC/AwAAbkC+QG5AQABfAL8ArwB+QG2AQABegG7AfwD/QF9Ab0BAAF7AQABewj6AfgB8wH2AfgD8wH7AbsBSgJ6A/oB9wL8A/0D/AH4AfMB9gH6Bf0C/AH6AbsC/AH5AbcCegG6AU0BAAG6AfoBugF6uwABuQL5CgABTAF8AXoBugH7AvoB/QH7AfwC+wT8Af0B/AT6BP0BtgT8AvsD+gF7AbwB/AH6AfcB+gP5AX4BvgL6AXoBAAL9AU0BAAFDAbMD8wF3AfsB+QH1AfMB+wH9AfsD+QF5AUwB/QMAAXwB/AEAAXMB8wFzBAABfAH8DAABeQL5AUkBAAF8AvwBvAH8A/sBewG9Bf0BTQMAAXwB+wH6AvsD+gH7AfwB9gHzAfUB+wL5A/sB9wX6AvwD/QP8AfYB8wH6AvwE/QH8Af0B+gG4AfoB9gH4An0E/QF9vQABSQP5BwAE+QF5AQABtgHzAfUB+gL9AfwB+wX8Av0B+wL6AfwE/QEAAbwD/AH7AfwB+wH8BP4B/AH6AfYB9wL5AfoB/gL6AboBAAP9AX0B8wH3AfUBcwEAAUsB+QH1AfkB+wH9AfwB+wP5AXkBAAF8BAABvAEAAXMB8wFzBQABfAwAAXkB+QFJAgABfAH8AbwBfAH8BPsF/QG9AU4DAAF8AfwB+wL8A/oD/AH1AfMB+QX7AfkB8wH1AfgC+gH7AvwC/QL8AfoB8wH5BPwF/QH5AfMB9gH1Cf0BfbsABPkHAAG5BPkBQwL3AfkB/AP9AfoC/AH5AvwD/QH6AfwF/QH6AfsD/AH7AfwE/gG+Af0D/AH3AfkB+wL9AfwB+wH6A/0C/AT7AUsBswH1AvkB/QH8A/oC+QF5CAAB8wH3AXcSAAF5AUkDAAF8AbwBTAF8AvwBvAH7AfwB+gT9Ab4BfgMAAXwE/AH6AboBvAH9AvwB+gH5BvsB+gH5A/MB9wL7AfwC/QH6AfwB9wP6BPwE/QH7AvcB+gH7Cv0BvQF9twABeQH5AfsB+gH5AwABSgN6AXkD+QH3AfMB+AL5AfwD/QL6AfUBuAH7A/wC/QH7AfwD/QH8AvkC/AH7AfwE/gH9AfsC+gH7AfwG/QH8AfsB/AL3AfkE+wH6AfUBswG3AvkB+gH5AvoBugL5CQAB8wH3AbsXAAFMAUsCAAK8AQAB/AH7AfoBfQG9AU0GAAF8BPwBvAIAAv0B/AT7A/oCegFKAboB9wH1AvMB9gL6AfkB+gH5AfwC+gH8A/sB+gH7Af0C+wH9AfwB+gH7C/0BfbgAAXkB+QH6AfwB+gFLAnsC+gH7AfoBugG7AfoB9QH2Af0B+wL5AfoD/QH6AfUB+AG5Af0B/AH9AfsB/QP8A/0B+gL5A/wB/gH9AfwB+wL8AfsC/Aj9AfwB+wH8AfcE+QG8AXgB8wG2AfwBegT5AfoBegEAAXkB+QgAAXMB8wH3AfsBSxcAAnsEAAH8AfkB+gFKCAABfAT8AwABfQH9AfwD+wP6AbsBTAFKAboD+gH5AfYD8wP6Af4B/QX6AfsB/QH8A/sG/QH8Bn25AAFMAQAB+QH6AfwF+wH8Av0B/AH5AfYB+AH9Af4B/AH5AvoC/QH7AfoB+AL5A/0B+wF8BAABuwH7BPkBegG9AfwB8wH5AfwE/QH8AfsB/Ab9AfwB+wH5AfYE+QH2AfMBQwG8AvwD+QF5AwABeQG5BQABQwFzA/MD+xcAAXsB+wFLAwAB/AL5AfsBAAFOAb4BfgQAAXwC/AG8BAABSgH7Af0B/AH7AfwD+gG4A3oBAAFKAXkE+QH3AvoB+AH7Av4C/AL9Af4B/QL1AvcB+QH6AvsB/QH7AfoE/gFOJQABTY4AA3wE/AG2AbkB+wL8A/sB/AT9AfwB+gH8Af0B/gH8A/oB/QP6A/kC/QH7AboBSwIAAXkF+QG7AfwD/QH6AfgB+gT9AfwD+wH8Av0C/AP7AfwB+wH5AfsB/AH9AbsBTAL8AbwBuQL5BP0B+wQAAUMBswXzAvsBuxMAAXwDAAG8AvsDAAH7AfoB+QH7Ab4C/gFOBAABTAH8AbwGAAG6AfoD/AH7AvoB+AG6BAABeQP5AfoB+wH6AfkC9gHzB/0B+wH4AfMB9QL8AfoC+QH8BP4BviQAAU0CvY4AAUwH/AH3AfsC/AP7Bf0B/AH9AfwB/QH+AfwH+gH5AnkC/QH8AXwCAAFJAfkBuQR5AboB+gH8Bf0B+gG8AbsC/AH9A/wC/QX7AfwB+wT9AfoBvQP8AQABuQF5AX0BvQP9Ab0BTQFDAbMF8wGzAfMC+wF7EwAB/AFMAgABvAL7AwAB/AH6AfkE/gFMAXwEAAG8AXwGAAFKAvoG/AL9AXgBfQFLAUkD+QH6AfsC/AH7AfcD9gH4AfsB/QH8AfsB+QH7AbwB9wH1AfwB+wH3AboF/gH7GwABSggAAb0C/Y8AAUwCfAP8AbwBuwP7AvwD+wH1AfkB/AL9AvwBvgT6AfsD+gH5AgAC/QH8AwABeQMAAUoBegG6AvoBugG8Bf0BswF7AvsE/AH6AfwF+wH1AfwE/QL7A/wBAAFJBAACfQH4BfMBswFzAQABswHzAvsSAAFMAQAB/AG8AgABuwL7AUsCAAL6AfkB/gH9Af4BvQH8AXwEAAFMAXwHAAH6B/wC/QH7AfwB+gG9AfoCuQH6AfsC/AH6AfkB+gH9AfsB9gLzAfcB+QH6AbwBSgL6AbYB+AGzBP4B/QL8AXwaAAG6AXoBTAIAAk4CAAP9AU2TAAFMAQABugP7A/0B+wH2AfsB+gH8Af0BvAH7AXsBAAF7AUoB+gH7AfwB+gH7Af4BugFMAvwB/QH8CAABugH6AXoBSgG8AvwE/QH7AfUB+wG8BvwG+wH6BP0C+wH8Av0BvQT9AX0BcwPzAfkB8wGzAUMDAALzAvsTAAG8AvwBTAEAA/sBewIAA/oB/gH8Af0BvAH8AXwMAAFNAv0G/AL9AvoC+QG8AQABSQH6AXoBTAH9AfsC+QH6AvwB9QH3AvMB9wH6AfwB+wH6AXoBAAH4AfMB+AH7A/wBvBoAAUoB+gG7AbwCAAK+AQABfQP9AX2SAAG9Av0B/AH6AvsB/AL9AfcB/QG7AfkB+wJ9AQABfQP9AfsB/QH7AfoB/QH+Ab0B/AH7AvwBvAoAAUwF/AG8AX0BvAH4BPMB+QT7AfwE+wH6Bv0B+wL8Bv0B+AH2AfMB9gH7Af4B/AG6BAAC8wH7AXsTAAL8AfoBugEAA/sBewEAAX0C+gH7Af0D/AL7AXsLAAF9Af0BfQF8BfwD/QT5Ab0H/QH7AfkB+gH8AfoC+wF2AfgC8wH4AfsB/AG8AfwBAAFzAfMB9wH8AfsBuwFLCAABfQsAAUsEAAF6AfsB/AF8AQABTgL+AfsB/AL9AfwBuwF6AgACTI4AAU0D/QH7AbMBtwL5AfwB/gL5AfoBfQK9AvsB/AL9Ab0C+gH9Af4B/QT8AXwEAAF7BwAEfAIAAfoB+AHzAfUB+AFDAbwD+wH8BvsF/QL7AvwBAAF9A/0B+wHzAfgB+wP+Af0BugMAAXMB8wGzAUsB+xIAAUwC/AL6AXsD+wG7Av0C+gH8AbwB+wH8A/sBewsAAk0BAAFMBvwC/QH8A/kB/AX9AfwB+wL6A/4B/AH7AboBuwH7AfcB9QHzAbMBeAH9AX0BAAG6AfYBswG7AvsBvAFMAwABfQG9Af0BfQsAAUsEAAF7AvwBfAEAAb4C/gL7Af0B/AL6AfsC/AG8kAABuwP9AboB9gH5AvwB/QL5AfsBvQH8A/kB+wH9AfsB+QH6AfkB+gH+Af0E/AFMAwABewH7CgABvAH8AbsB+wb8AfgD/AL7AvoB+QH7A/0B+wL6AfsBvAF8AXMC8wH2AfgB9gFzAfMF/gG6AwABcwHzAXMBAAFLEgABfAL8A/oBvAL8Ab0C/QP6Ab0BugX7AUsOAAG8BPwBfAP9AfsC+QH6Av0B/AK7AboBfAH8Bf4B/AH3AbsD+wG7AXMC8wG2AQAC/QT7AvwBvAG9BP0MAAF7AbsDAAF8AvwBfAFOA/4B+wL6AfkC+gL8AbwBTI8AAboD+gL5AfoD/AH9AvkBvAH7BPkB+wX6AfYBvQH7BPwBeQK5AQAC+wG7AwABSgYAAbYG/AH9AfsB+AT8AfsD+gH7A/0BugH2AfMBtgG5BPMC+AEAAbMB8wX+AfoBSgIAAbcB8wFzEgABTgEAAbwC/AP6AfwB/QH8A/0B+wL6AfwB+gH5A/sB/AH7AUwNAAF8A/wBvAEAAU0D/QL5AfYH+gF6AfwD/gH8AvkBdgEAAXsDAAF9AfoB+AHzAfYB+AP7AfwG/QG9AU0NAAH7AUsCAAP8AbsBfgH+AfsB+gT5AfsBvAF8AUySAAFKAboC+QP6AvwB/QH5AfoBfAIAAUkBeQH5AfoC+QL6AboC9QX8AfsC+QG7A/sBSwEAAUoBegQAAUMBswHzAXMCAAFMAQABTgG6AfYC+gH7AvwB+wP6AfkC/QH8AXoB+QL1AvYB8wL7AvwB9gHzAfUF/gH8AXoBTQH9AvMTAAJ+A/wB+wL6Af0B+gH7AfoB+AH9AfwB+gH8AfoC+QH7BPwB+wFLDAABTAP8AUwBAAFJAfoB/AH9A/kF+gL7AXoBfgL+Af0BuwL5AbkFAAF9Av0BAAG3AfMB+QL7Bv0BvQUAAX0BuwG6AfoBugQAAUsC+wFKAXwD/AH7AUoB+wX5AfsB/AT9AU2RAAFJAvkD+gL8Af4B/AH7AQABSwMAAbsBegF5AQABuQP6AfYE/AH7A/kE+wF7AUoB+gFKAgABQwGzAfYB+AF9A/wBvAF8AXgB8wH7Af0C+gH7AfwBfAG6AvoB+QP8BPoB+wL6AvsC/AH4AbkBAAX+AfwBuwL9AvMBQw4AAUwBfAIAAv4B/AH+AfwB+wP6AfkB/AL4AvkB+gH7AfgB+QT7AvwBfAFMDQAC/AG8AgABuQL5AfwB+gH4CfoBvAH+Af0B/AH6A/kBSQUAAv0BAAF6AfsB9QH5AfsG/QIAAb0C/QH8BPoBSgQAAXsC+wH6AbwD/AH7AXoBuQX5BPwD/QG9kQABeQG8AfoB+wH6Af0B/AH7AbwB/AL7AXsBAAG8Af0B+gIAAvkB+gH5AfsE/AP5AfoE+wG7AvoCAAFzAfMF/QT8AvoB/AG9AUoB+wL9AU0BAAP6AfsC/AH5AfoF+wH6AfsD/AG9AQAE/gH9AfoD/QPzAbMKAAJ8AbwB/AIAAX4D/gH9AfwB+wP5AfoB/QH7BPkB9wH5BvsB+gF6DgAB/AF8AUsCAAF5A/kB+wP6AXoBtgH4AvoE/AG8AfwD+QG5AXkFAAG9AfwC+gL5AfYB9QH4Af0C/AH9AXgBfQL9Ab0BvAT6AboFAAF7AvsC+gH8A/sB+gX5AfsB/AT9AbwBfZEAAU0C/QH8Af0B/AP7AfwE+wG8Af0B/AH6AXoBAAF5AfkC+gP8BPoB+QX7A/oBcwHzAbMBQwFNBf0B/AG6AbkD/AG8AQAD/QIAAbgD+gH7AfwC+QH6BfsB+QH1AboB/gH9AQABfgP+AfoB+wL9AfgF8wFDBAABTAb8AUwCAAF+A/4B/QH8A/kB+gH9AfwD+wH5AfUB+Af7AXsPAAF8AQAB+wFLAQABSQL5AfUB+QG5AvkBAAF5AfUB+QX8AXwB/AP5AXkGAAF9A/oC+QH6AfUB8wH4AfoB+wX9AU0BugP6AboGAAF7AvsB+gH7AfwE+gH4BPkB/AH7An0DewFLkAABvQT9BfsC+QP7AfwB/QH8AvoBAAF6AfsC/AL7AfoB8wH5A/oF+wP6AbcBQwMAAbkB/AP9AfwC9gK8BPwB/QH7AXMB8wH3BPoC+wL9AvwC+wH1AfMB+QH7Av4BAAFOAv4B/AH6AfsC/QH4AfMBswTzAbMCAAG8BfwCvAFMAgABfgP+AfwB+gL5AfcB9QX7AfkB9wL5AvsCewF6DQABTAIAAUwB/AFLAvsBAAF6AfoB9gH3AnkC+QEAAXkB+QH1AbkCfAG8AgAB/AP5BwABegL6AvkB+wL9AfwC+gf9A/oB+wcAAXsC+wH6AfsB/AH6AfsC+gP7AfoB+wP8AUyTAAFNBP0BfQF8BfsB8wH5AvsC/QH8AvoBegG7BvoB9QH2A/oF+wP6A/0BvQF9AfwB+wH6AvsC9QH7AfkBfAT8AfgD8wL6AXoBuwj9AfYB8wF5AbsB+gH8Af4CAAG+Af4BTgH6A/0C8wIAAbME8wG8BPwD/QH8AbwBfQEAAX4D/gH8AfoB+QH2AfcE+gL7AbsDAAFLEQABfAH8AbwB/AG8AXsC+wFLAQACugG9An0B+gH5AQABeQL5AfUBQwFNAf0BvQEAAXwBuQL5BgABSgP6AvkB+wL9A/oB+wb9AfsB+gH3AUMCAAFMAfsB+QJ5AboE+wH8AvsC+gH7CPwBfJIAAb0BfQUAAbkC+wL6AfgB8wH5AfwC/QH8D/oE+wH8A/oBvQX9AfsD+QH1AfoC+wG6BPwC8wFzAkoDAAG9B/0B8wFDAQABegL6Af4CAAFOAX4BAAF6A/0C8wMAAUMD8wH2AfgB/AX9AvwC/QT+AfwB+QH1AfcI+hUAAXwD/AG8AXsC+wF7AUMBtgG9BP0B/AFNAUoD+gH1Ab0C/QG9AQABeQH5AUkGAAF6AboBegF5AvkB+wH9A/sB/AL6A/0BvAH6AfwB9gLzAbYBvAL8A/kBSQH8Av0B/AH7AvoB+wH6AbwK/AFMdwABeRwAAUkBuQP5AfoD+QH4AfMB+QL9A/oB+wr6AfsB+gP7AfwC/QL6AUkG/QH6AfkB9QH5AfwD+wT8AXwIAAF9Bf0B9gF3AgABegL6Ab4FAAF9Av0BtwHzAXMEAAFKAfcE8wH7BP0C/AL9BP4B8wH7AfwC+wL6AfgB9wL8Af0BvAF9EAABvQIAAUwE/AFLAvsBuQGzAXwD/AT9Ab0BuwL6AfsD/QG9AQABeQG5CgABuQL5AboC/QT8AfsE/QP8AfkBtgHzAvwB+gH4AfkBSQEAA/0B+wT6AXoBfQH9AfwGfAFMeQABeQG5GgABeQj5AfoB/AH2AfMC+wL6AfsC/AH7AfwF+wH6AfsB/QH8A/sB/AL9AfsC+QH6AfwC/QH8AvsB9gH+AfoB/AH3AfsC/AH6AfwBvAQAAUkE+QG5AUkBfQFNAbMB+AFDAXsBuwEAAXoC+gUAAU0BvQFNAQABcwHzAXMDAAFKAvoB+ATzAfYD/QL8Af0BAAG+Af0B/AL5AvsE/AH7AfkB+wH8AQABvQL9Ab0BfQwAAX0B/QFNAgAE/AEAAUsB+wH1AfsH/AF8AgABegH7A/0B/AF7DAABSQL5AbkBAAG9Af0BvAP8AfgC/QH8AfsB+gL8AfsCegL8AfYB8wGzAUMBfQL9AfwD+gH8AfsB+gF7AvwBTH8AAXkB+QG5AQABfAEAAU4XAAJ5AbkD+QT7AfYB8wH3AvoH/AL7AfwE/QH4AfsB/AP9AvwD+QH6AvsB+gH1AfcB/AH+Af0B9gH7AvwBTAH8AXwFAAF5BfkCuQHzAUMBAAFLAfsBewEAAboB+gFKCAABswHzAwABSgT6AfgB9QTzAfsB/gL8Af4B/QH8BvoB+wP8AfsB+QH6Ab4CAAFNAn0BvQH9AU0FAAF6BAAC/QG9AgAE/AFMAboB9QL5AfoH/AG8AgABvQL9Ab0Bew0AA3kCAAFNAgABvAP8AboB9wH6AfsB+gH7AfwBvAFKAfoB+wG7AUMBcwLzAfsB/QH7BPoE/AH7Af0BfQEAAUsBe30AAvkBeQF9Af4BvgUAAbkWAAF5BPkB+gH1AfMB9wX8Av0C+wH8Bf0B+wHzAfYD/QH8AfsBuQT5AfoB9QH3AfkB+wH+AfsB8wH6AvwBugFMCAABuQL5AXkB+QH8AUMDAAL7AgACeggAAvMDAAF6BfoB+AXzAfYB+wH8Af0B+wH4BvoD/AH6AfkB/QH+CAACTQMAAUoB+gQAA/0BTQEAAUwD/AH7AfMB+wP5BvwBTAMAAX0D/RUAAUwD/AL7AfkB9wP5AvwBegP6AboCAAFzAfsB/QH4AfoB+wb8AvoB/AG7Aft3AAFKAfoDegH6AboBuQH5AbkD/gMAAnkB+RQAAXkF+QP7AvgE/AL+AfwJ/QLzAfgB/QH8AfsG+QL6AvkB+gL+AfMC/AH7AfoBSgsAAUMB8wH8AXsDAAG7AfsBewoAAUMB8wH4Ab0BTQEAAXoH+gH1AfkB9gPzAfgC9Qb6A/sD+QL9Ab0MAAG6AfoBegMAA/0BvQIAAbwC/AH6AfsB/AH6AvkB+gP8AXwBTAQAAU0C/QF9FQABvAP8A/sB+AL5AvoB/AG9BPoCAAF9Av0B+wHzAfYF/AH7AfoD+wF7eAABSgG6BfoC+QL+Af0DAAH5AXkB+RMAAXkF+QH6Bf0B+gX9AfwJ/QH7AfMB+AH9A/oE+QH4AfcB+wH6AfkB9wH8Af4BuAP8AfsBugoAAUMB8wH5AvsDAAFLAfsBewoAAXMB8wH4Av0BfQF6A/oC+wP6AfgB/AH6BPMB9QX6A/sC/AG8BP0BvQoAAUoD+gMABP0BfQEAAvwD+gX7AbsBfAgAAb0B/QFNFQABfAL8BPsD+QH7A/0B/AH9AfwBuwMAAX0BvQH9AfoB9wH2AvoB+AH5AfoD+wG6fQABegL6AfgB9wH+Av0CAAF5AfoB+wH6AUkSAAH5AbkD+gF6AUoBfQL9AfwB+wH8D/0B/AL4AfoB+AH7A/oC+wH4AfwC+wL5AfsB/gT8AfsBSgcAAboE+gP7AXsDAAH7AXsKAAGzAfMBAAP9AfwC+gFKAbsC+wL6AfsD/AH4A/MB9gH5A/wD+wT8AU0OAAP6AboBAAG7BP0BfQG6AvsD+gb7AXsJAAH9FgABfAP8AvsB/AH6AvkI/QUAAb0B/QH7AfoBtgLzAfUB+QH7BPoBAAF6fAABewH7AfkBtgL8AgABfgL+AfoBeQUAAX4BTgoAAUkIAAG6A/oB+wH8Af0B+wH1AfMB+QL7Bf0B/AL6AvsB9wH8AfYB9wH6AfsB/AH7AfwC/QH3AfgB+QL9AbwD/AF8BwABuQH5A/oE+wFLAwABewH7CgAC8wEAAb0D/QH7AbwBAAFLAfsB/AH7AvoB/AH9AvwB/gH5A/MB+QH+Af0F+wL8AbwBTA0ABPoBuwH7BP0B+wb6BvsBSwkAAb0WAAF8BfwBuwH6AvkB9gb9AvoFAAG7A/oBegG4AfcB9QH3AfgBtQFzAQABugP6AXoBSnkAAXsB/AH7AfUB+gEAAU0BfgL+AfkBegEAAUwBfAIAAr4SAAFKAfsB+gL7AvwC+wHzAfoE+QL9AvwF+wH3AfkE/QH7A/wB/QH1AfkB+wL9AXwE/AIAAUwBfAH8AXwBuQL5AfMBugT7AUsFAAG7AXsIAAFDAvMBQwF9Bf0CAAFLAfsC+gH5A/wD+wH5AfUD8wH5BfsD/AF8DQAF+gH7AfwD/QH6AfYB9wH6AbsC+gL7AbsCewFLCgABTRcAA/wBvAG9AboC+QG5AfgB9wP9AfsB+gF6BgAE+gG6AQAC/AH4AfUB9wF5AfYB+Ab6dwABvAT8AfoB/QF9Av4B+wH5AfoBewL8AUwBTgL+Ab4SAAF8BfwC+wL8A/kB+wH8Av0F+wH6AfsB/AP9AfsB+gT8AfgB+QH7AfwB/QF9AboC/AG8AUwF/AH7AfkB9QFDAbwE+wFLBgABSwgAAXMD8wFDBf0BfQIAAfsC+gH5AfsD/AT7AfkB9QLzAfUB+QH7AfoB+wF7EAAF+gL7AfwC/QH1AfMB+AF6AgABSigAAXwB/AFMAgABugL5AQABSgH4AXgBegH6AXoBSgF6AUoFAAG6A/oBegF8A/wB9wH1AfcB+AP6AfsC/QG9dgABvAX8Av0B9wH7Af4B+wL6AfsC/AF8AX4D/g0AAU0EfQEAAXwBvAH6AfgB8wL7AvwB+gL5AfwB+gH4AfcE+wP6AfwB/QH8AfsB+QH6BPwC+QH6AvwB/QF6AbsB/AFMAQABTAF8AvwBvAF8AfgBugEAAbwE+wG7DwABswTzAfsF/QJ+A/oD+QH7Af4G+wH2A/MB9QL5AfoLAAF6AUoDAAF6BPoC+wL8AfYB8wG4AXotAAFMBAACeQEAAbwB/AG3AQABSgG6AfoBewYAAUoD+gEAAbwD/AJ5Ab0B/QP6A/0BTXUAAbwE/AH7AvkB/AH7AfcD+wH6AfsD/AT+AUoNAAFNA/0BvAFDAvMB9wH5AvsC/AH7AfkB9wH2AfMB9QH7AXsBuwH6AXsBegL6AfwB+wH6A/kB+wL8AfsC+QH6AvwB/QFLAQABfAcAAbMF/QT7DwAB8wKzA/MB+wX9Af4D+gP5AfsB/gb7AvoB9wPzAfcB+wF7AUsDAAJ7AnkCAAFKAfoBegMAAboD+gL5AfoC9QG3BHkBSRgAAUoFAAF6AvoBugFKDAABSQEAAXwC/AF8AboF+wG7AnsDAAG6AfoBugEAA/wBfAIAAXwC/AHzAfkC/QG9AwACeQG5AvltAAFMBPwBfAL5AfoE+wH3AfkB+gL8AfsB/AP+AfwBugoAAU0BvQH9AX4D/gH9AfcBswG6AvkC+wH8AfgB9gHzAfUB+AH6AfkBfAIAArsCAAFKAbsB+gP5AfgB+gH4AboB+wL5A/wBfQH7AQABSwH7AbsCewIAAXMB+wT9Ab0B/AP7DgABQwHzAXMBAAGzA/MF/QG+AbsB+gH7A/kB+wH+B/sD/AH3A/MB9wH7Ab0BTQP9AfsD+QEAAvoBSgIAAXkD+gP5AfYH+QFJGAABugF6AwABegP7AfoBSg0AAXwD/AP9BXsBSwQAAboBegEAAXwC/AFMAgABewL7AXsB+wL9AwABuQT5AUltAAK8AXwBTAIAAUkB+QP7AvwB+AH2AboB/AH6AfsB/AH9Av4C+gkAAUwBfQL9AvwC/QH+AfsBvQF5A/kB+AHzAfUB9wL6AfwC+QF9AgABSgP6AbkD+QH6AbkB+AL6AfkB+wH8AfsC/AH9AXsB+wIAAbsD+wF7AUMB+QH+BP0BTAH8AUwBuwH7DgABcwHzAUMCAAGzAvUB+gH7A/0BfQF8AfoB/AP5Av4B/AH7A/wC+gX8AfcD8wf9AfoBeQF6AvoBegIAAbkB+QL6AvkB9gH4CPkBSRYAAUsBewH6AboCAAFKA/sB+gG6AUwBfAL8CQABfAP8A/0BvQ0AAbwBTAMAAUsC+wF7AfwB/QH1AXMBAAG5BPkBSW4AAXwGAAF8AfwB+wL8Av0B+gL5AfsC/AH9Av4C+gG6BwABvAb8AfsC+gH8Af0B+QH1AvMB9wL6AfkC+gH8AfkB+gH9AwABSgf5AfYE+gH7Af0B+gH8Af0BfQG7AfsBewIAAUsCewG5AbMBTgT+AU4BAAFMAQABSwH7DgAC8wMAAboC+gH5AvsC/AH9AX0B/AH9AfsB+QH6Af4B+wH9AfsB/AH9AfwD+gX8AfkC8wH4Bv0BvQEAAXoD+gEAAbsF+gH5AfgB+QH6B/kBeRcAAfsC+gFKAQABSwT7AXoD/AF8CgAC/AX9AU0SAAFLA/sB/QH7AfcB+QG6AbkB+QG5dwABvAT8Af0B/AH7AfoE+QH7Af0B/gP6AvsCewEAAUoBuwX8AfsG+gH3AfMB9gH6AfkB+gL5A/oB+QH7Af0DAAFJBvkB9QH5AvwC+gL7AfkBvQH9AX0C+wF7BAABegH1AfwBfAG+A/4UAAHzAXMBAAFKAboE+gX7A/0B/AH5AfsB/gH2A/sB/QH7AvoB8wb8AfsB9QH4Bf0B/AF6AUwBugP6AvwB+wH5A/oE+wP5AXkBAAJ5AbkXAAG7AfsC+gF9AbwE+wH6AvsBfAsAAfwD/QF9AU0CvRMAAUsB+wH6AfsB+gH5AvwBcwEAAUoB+gFKcwABTQG9Af0D/AH9AfwB+wL6A/kD+gH7BPoD+wF5AQABugX8AfsG+gH4AfkB9wG5BfkB+gH7AfkF/AP7A/kB9QH7AfwD/QT7Ab0C/QP8AbwDAAG2AfsC/AG8Av4BvhIAAUsB9wHzAXMCAAX6AfkC+wH8Av0B/AP7AfkB8wH5AvsB/AH9A/wB+wL6A/wB+wH8AfkB9QH6Av0B+gH4AfoB+wH8AfsD+gH7AfwE+gH7BPoF+QFJGQABewL7AvoE+wH6AvkBewwAAb0C/QG9GQAC+gF5AfoC/AFDAXMD+nEAAU0BvQb9AX0BSgJ6AUkBuQP5B/oD+wP5AfsC/AL6AfsF+gL5AvoB+QK5A/kB+gH7AfkG/AP9AXsCugX9AfwC+wH8Av0F/AG7AXoBuAH6AfsC/AF8AU4B/hIAAbsB+wH3AfMDAAG6A/oB/AH9AfsB9QH3AvwB+wP6AfwB+gH8AfsG/AH7AXwBswF4AfsB+QH9AfsC+QH9AfgE8wH4AfwB+wP6AfsF+gH8Av0B+QG5AUkDeQG5AfkVAAFNAwABvAL7AfoB+wH8Af0B+wP5AfoB/AFNCwABTQL9AU0ZAAL6AQAC+wFMAQABuQP6AboC+gG6AXpuAAF9Ar0CfQIAAUkBewF8AvwE+QX6BPsB+gL5AfoB+wL5AvUB/AH7AfcB+wL8AfsB+QH8AgAF+QH9AfoH/AL9Ab0B/QEAAU0B/QH7Av0B/AL7AfwD/QX8A/oB+wL8AbwSAAFLAbsC+wHzAbYEAAG9AfsD/QH6Af0B9gH5AvsC+gH7AfwC+gL7BPwBuwH7AbsBegH1AfgB/AH9AfoB+QH7Af0B+gH2AfMB9wH1AvMB9wH8A/oB+QH6AfsB/AT9AfwHAAFJFAABvQJNAv0E+wH8Af0E+QP7AXsLAAH9AU0aAAFKAfoBSwL7AQABuQH5AbkBegFDAboD+gH7AX0BTXQAAvwB+wP5B/oF+wX6AvkB/AH9AfYB9wP9AfoB+QH9AU0BAAF5A/kBuQG9Af0B+gf8Av0BvQIAAU0BuwH6AfsB9wH7AvwG/QH8AvsB+gG6AQABfAL8EQABSwP7AfkB8wF7BAABTQH6A/kD/QH3BPsB+gX5Af0D/gH8AvsB+gH8A/0C+QL7AvkB+gL8AfoB9wLzBfkH/QG9AUwaAAK9A/0E+wEAAbkD+QG5AXsBuwH7AXsBSwoAAU0cAAF6AQAC+wEAAXkC+QF5AXYC+wH6AfwB/QG9AX10AAFJAbkC+Qf6AvgB+gH7AfoC9wH7BfoC+QH8AfsB+AP9AfkB+gH9AX0BAAFJA/kBeQFNA/0E/AT9AX0CAAFKAboB+wL8AfkB+gH8A/0B+wL9AfoB+QH7Af0BTAIAAvwBfQcAArkBSQYAAbsD+wL3AUMFAAF7AvkB+wP9AfwD+wH6BvkB/AL+AX4D+wH6AfwD/QH6AfkB+gL9AvkB/AH7A/wD9wHzAfoJ/QFNGgABTQT9A/sBuwG2AvkBuQF5AwABTSsAAXsB+wF7AUkC+QFJAXkC+wH8AX10AAG8AnwBSQG5AXkB+Qf6AvUB+AH3AvMB+QH7BvoB+QL8AfkD/QH5AfsB/QF9AgAD+QFJAQABTQX9AQAE/QF9AQABSQL6AfsC/AH7AvgB/AH9AfwB+gL9AfoB+wH6AfwBvAEAAU0B/AH9AX0DAAFLA3sE+gG5AUkDAAX7AfkHAAL5AfsD/QH8AfoD+wX5AfwB/gH9AU4BAAP7AfoB/AP9AfsC+QH8Af0B+gH5AvsG/AHzAfYB+gb9AfwC/QFNCwABfgIAAU0B/QFNAwACSQQAAX0D/QG8AvsB9QH2Af4BfgFOMQAB+wFLAQAC+QEAAXkB+gL7AXtwAAJMAgABTAX8B/oB+ALzAfUB8wL3AfgB/gH8AfsB+gP5AfsC/AH5AfsB/QH6AfkC/QMAAXkC+QMAAU0E/QG9BP0BfQEAAXoC+gP8A/oB+AL5AfoB/QH8AvsC+gH7AUwBvQL9AX0DAAFLBvsB+gH5AXkCAAF7BPsB+QFzBwABSQL5A/0B/AH6AbsC+wH6AvkB+wH8Af4D/AH6AvsB+gF5AXoB/AL9AfkB9wH5AfoB/QH8AfoB/AH7B/wB+AHzAfoB/AP9AfwB+wH8Av0KAAFOAf4BAAFNA/0DAAF5AfkBuQMABP0BfQL7AfcF+wFLLwABuwIAAXkBSQEAAvkBeXMAAfwBvAF8AgABfAG8A/wF+gH4AvMB9wH5Av4B+gH9Av4B/QH7A/kD/AH5AvsB+QG5Av0DAAFJAfkBeQIAAUwBvAT8AfsD/QH8AgABSgEAAUwBfAP6AvsB+gL5AfsB/AH6AvwD+gG7BP0CAAJ9BfwB+gH5AfoB+QIAAbsE+wHzAUMIAAF5AUkBvQH9AvwB+wF6A/sB/AP+Bf0B/AH7AfoBeQH5A/0B+wP5Av0F+wX8Af0B+wH4AfsB+gH4BPsBSwkAAXwBTQF+Af4BAAG9A/0BfQIAA/kB+gIAAf0B/AH7Av0H+wH8AXw1AAG5AfkBeXMAAbwE/AF8AXsB+gH7AfwB+wH3A/oB9wH2AfsH/gH9AfwB9gL5BPwD+QG5AQAB/QG9BAABuQIAAUwF/AG5A/0B/AH5BgABegH6A/sC+gH5AfYB/QL8Af0B+wP6AfwD/QFNAQABfQX9AfwB+wH6AvkBQwGzBPsB9QHzDAABvQL8AfsBewL7AfwB/QT+A/0B/AL7AfoC+QP9AvoC+QH8Af0B/AH6BPsB/AL9AfwB/QH8AvoB+AH1AfMB9wH4AvkBeQFJAwABTQF9Bv0BvQT9Ab0CAAT5AbkBAAH8AvsB/AH6BfsB/QL+AX41AAF5AfkBeXMAAUwG/AH6AfgB9wL5AfUB9wH4AfkC+gH8A/4B/QL+Af0B9wH1AvkB/QP8AvkBeQFMAQABvQF9AU0FAAFMBfwBvAF9Av0B/AL5BgAF+gT5AfsD/QH7BPoB/AL9AX0BAAF7Bf0B+wH9AfsB+QH1AvMD+wFLAfMBsw0AAvwB+wFLA/sB/QX+AfwC+QH6AfsC+gG6Af0B/AT6AfkB+gH9AfoB+QH6A/sD/AL9AfwE+gH4AfUB8wH1AfgB+wFJAvsBSwF9Df0BuQF7BfkF+wH1BPsB+QF7AX4BTjcAAUkBeXQAAUwF/AG5AXoB+gP5AfsB/AX9Av4B/QL8AfsC+gH7AfoB/gL8AfoC+wFJAbwCAAG9AX0EAAFMBfwBvAEAAX0B/QG9AbkB+QG5BQABegT6AboB+gL5AfoE/QH7BPoB+wL9AfwC+wX8AfsB/AH3BPMC+wFLAUMB8wFzDQAC/AIAA/sC/AH9AfsB9QG1AUkBuQH5AvoB+QH6Ab0BvAH9A/oD+QH7A/kB+gL7AvwB+wH8AfoB+AH8AvsD+QH7AfgB+wG3AUMBewL7AfwG/QL+A/0B+wH5AfoBvAX5BfsB+AP5AfoC+QFJqgABSgR6AXwE/AG8AbMB8wP5AfsF/QH7Av0B/gH8AfsE+gH7A/wB+gH+AfwBvAH8AgAB/QF9BAABvAL8AbwBfAFMAgABfQH7AgABuQF5BQABegH6BPsB+gP5A/wB/QH7AfoC+QH6AfsD/QP7A/oB/AT6AfgB9wL7AXsBAAFzAfMOAAG8AfwCAAF7AvsB/AP9AfwB+gG4AvkB+gG6AXoB+gF6AboB/QL6BPkB+wT5AfsD/AH7AfwB+wG4AfUB+QH6AfwC+wP+AXMBswH3A/sB/AL9AfsE+gG7AfsD+QH6AfsB+gH7AvoB+wH6BPsE+gP5AbmqAAG6BfoD/AH4AfMB+AH8AbsC+QT9AvwD+wH6AfgB/AT6BfsC/gH8AXwBAAFNAf0BfQMAAUwBvAF8BgAB+gF5AwABSQYAAvkB+gP7A/kB+gH7AfoC/AL6AvkB+gP7BfoB+AH1BfoB/AH+AfwCAAHzAfYOAAF8AfwCAAFLAvsBvAP9AbgE+gG5AroD+gH9BPoB+QL6AfME+QP8AfoB+wH6AbsB+wH3AfkD/AH9Af4BvgIAAXsE+wH9AfsG+gX5AfoC/QL8AvoE+wP8AvsB+gL5AXmqAAF6BPoBugG5AfMB9wL8AXwCAAF7A/0C+wH9A/sB8wG5AfwB+wP6BfsC/gG9AgAB+wH9AX0MAAH5DAABugH6AfsBfAH7AfoD+QP6AfwB+QH2AfoH+QP6AvcF+gG7Af4B/QEAAUMB8wH4AU0NAAG8AUwCAAF8AvsBAAF9Av0BAAH4AfoB+wH6A/sC+gH7A/oD+wH4AfMB9QT5AfsC/AP6A/sD/AH9AX4BTgMAAbsE+wb6B/kB+gL9AvwB+gH3AvsH/AL7AfoB+QFJqQABuQH5AvoBugH6AfcBAAP8BAABeQH7AfwC+wL8AvsB+QH8Av0B+gG6AXoBuwT7A/4CAAL7AX0MAAF5DAAD/AFMAf0B/AH7AfoB+QP6AfsB/QH3AvoB+AH8A/kC+wn6AbsBvgH+AQABcwHzAf0BfQ0AAbwDAAFMAfsBfAEAAU0B/QG8AvsB+gH8AvoB+QH7AfoG+wL9AfUB+QH7AfoD+QH6AvwB+gH7AfoD+wL8AfcB+QFJAwABuwP7AfcB8wH3AfgF+QP6AfwB+QL6AfsB/AH9AfoB8wH5BPsG/AL7AbuqAAF5AvkBQwH2AfkB+gH8AXwC/AUAAfkB+gP7AbMBdwH6AXkBfQL9AfoCAAF6A/sB+QF4Av4CAAL7AXwDAAFKAboBehMAAbwB/AFMAb0E/QH3A/oB+wH8AvoC9QH5AfsC+QH7AfwJ+gG7AQABvgFOAbMB9gH9Ab0SAAF7AUwCAAFNA/sB+gH8Af0B+gL7AfoB+wH8AfoB+wL8Av0D+wH6A/kC+gH7AfoB/AH6A/sD/AP5AbkBuwb7AfUB+AP5AfoB+wX8AfsB+gH7Av0B+AH3BfsH/AJ7AbukAAFJAbkC+QF6AfoB+QH4AbYBuQH5Av0BTAL8BQABeQG5AUsB+wH5AX4BAAF5AbkBAAG9Av0BSgL7A/0BvAF5AfoB/QIAAvsBewIAAUoC+gF6FQABTQb9A/oB/AH7AfoC+wH2AfMB+AH5AfMB+AH8AfsB+gH7BvoBegMAAfMB+AL9FgABewL7AfwB+wH8Af0C+wH8AfoC/AX6AfwE+wP5AvsB+gG6AXwB+wf8AfsB+gH5CPsB8wH2CvwB+gH7AvgB8wH3AvsB/AH7BvwCfKcAAXkD+QH6AfgB9wH6AbsBeQH5Ab0BfQEAAvwCAAFLAnsBSwG8AfwB+gH9Ab4BAAF5AfkCAAF9Af0BvQf9AvkBSQEAA/sCfQG6AvoBuhUAA30B/QP8BP0B+wH6AvsB9wH1AvkB9wH7BPwB+wT6AfwBTQIAAbMB8wP9AX0VAAF7A/sC/AH9AfsB+gH7AfkB+gH8AfsE+gX7AvkBegG7AfsB+gG6AQAI/AF+Af4Buwb7AvwB+AH2AfgG/AH6AfwB+wH5AfYC8wH2BP4B/QH7AfoBTK0AAbkB+gH7AfkBuAG6AbsB+wH6AfkCTQEAAfwBfAG7B/sB/QL+AQAC+QFJAQABTQG9CP0B+wL5AUkD+wH9AfsD+gF6FgABTAb8BP0B+gL7BPkB+wT8AvsC+gF6Af0BvQIAAbMC8wF9Av0BfRUAAUsE+wP9AfwB+wH3AfsE+QL6A/sC/AL6AbwCAAFKAQABSwFMB/wB/QH+BfsB/AG9BP0B8wH2BvwB9QH4AfoB9QHzAfgB/Qb+AXuoAAFJAnkBSQMAAvwBvQFNAQABewL7AUkDAAH8AgABSwF7AvsBuQH4AvwBvAH+AQAC+QMAAU0BfQf9AfwC+QG5AbsC+wH8BPoBehUAAUwI/AL9AfoB9wL7BfkE/AL7AfoB+QFJAX0CAAFzA/MBAAL9AX0WAAL7AbsB/QH8Av0B+wH3AfoH+QT7AbwCfAcAAbwCfAL8AbwBfgL+BfsG/QH6AfUB9wX8AfoB+AH5AvgC+QH6BP4B/QH+Ab4BTqMAAfwBfAFJAfkB+gH5AfsB+QH7AXYB/AF8Ar0BAAG7AvsEAAFMBQABTQG9Af0B/AF7AQAB/gFOAfkBuQYAAU0BfQf9AfgB9QH7AvwB+gL7AfoBegUAAUoFAAFMCQAGfAH8AvsC/AH6AfcB+AH7BPkB+gT8A/sB/AG8AgABQwPzAUMBAAG9Af0BTRYAAXsB+wG8A/wB/QH8A/sB+gb5BPsBuwFLBwABTAF8AU0C/AEAAX4B/QH8BPsB/Ab9A/sB+Qf8AfoB+QH4AvsB+gH9A/wD/gFOogAC/AG8AUwBuQL+Af0B+AH7AX0BAAL9AUsC+wG7CgAD/QH8AbwDAAH5AXkJAAH7AfwB/QH8AvsBAAGzAfUB/AH9AfsC/AL7AUkDAAFKAfoDAAFOAQABTAP8AbwCfAgAAUMBtgT7AvwB+gL4AvkB+gj8Av0BvQFDBPMCAAF9AU0XAAG7AvsG/AL7AfgB9QL7AfoB9wH5BvsBSwQAAnwBvAP8Af0BAAH8Af0D+wP8Bf0B+wL6A/sI/AL5AvsD/AG8AX4BTqQABPwBvgP+Ab0C/QFNAX0B/QH7AUsB+wF7CgAD/QL8AUwCAAG5AXkJAAFJAvkB+gT9AfYB9QL7AvwB+wH6AboB/gFOAQABegH6AgABTgH+AgABfAX8AbwFAAFDAbMC8wH3AfsC/AP7AvoC+wH9BfwB+wH8AfsC/AH6AfYD8wFzGgABewL7BPwBvAL8Ab0C/QGzAfYB/QL8AfgB+gX7AbsCAAG8BvwBfAFNAQAB/QL8AfsE/AX9A/oF+wP8AfsB/QH7AfoB9QHzAfkD/AFMAUsCe6MAAXwC/AH9BP4B/AL9Ab0BfQH8AfsCAAFLCgAD/QL8AXwCAAFJAXkKAAF9B/0B+wT8AfsC+gL+Ab4BegH6AQABTgL+A30C/QT8AUwBAAF7AvsD9wH5AvsC/AH9Av4B/QL6AfsC/QT8AfsB/AL6AfkC8wH4AXMB+AG+GQABSQH5AvsE/AH6AvsD/QFNAfUE+QL6AroB+wF7AfsBewF8BvwB+gFLAQABTQL9Af4B/QP8AfoB+AP9AfsD+gH5AvoD+wP8AfsD/AH6AvgBuQF4AQAE+wF7ogAC/AH9A/4B/QH8A/0BugH6AfsMAAF9Av0BvQL8AXwPAAF9A/0BvgP+BPwD+gP+AfwB+gEAAb4C/gf9A/wBcwHzAfkG+wL9AfwB/QP+AfwC+gH3Af0C/AH7A/oB/AH4AfUB8wL9AfoB8wH+Ab4YAAL5A/sD/QH8AvoB+wL9AfoE+QP6AfgB9QH5AbsBAAFMB/wB+wG6AQABfQX9AfwB+gHzAfgC/QH8A/oF+QH6A/wB+wH5AfoB/QH8AbwB/AH6AfMBswG7BPsHfJwAAXwB/AH6BP0B+wH9AfwC+QH6AfsBSwsAAU0C/QFNAXwB/AF8FQABfQH9BPwD+gH8AfsB/AL6Af0C/gG9AX0BvQT9AfwB/QP8AfUBdwX7Af0B/gH9AfwB/QH+Af0C+wH6AfwB+wH4B/oB+ALzA/0BcwL+Ab4QAAG8AXwCAAG6AQABSwL5AfoB+wH6A/4BvgH8BP0B+wF5AfoB8wH6AnoCAAF3AfUB8wGzAbwG/AH7AvoBSgb9AfwB+AH2AfsC/QH7A/oG+QL7AfoD+QH7BPwBuwG2AfMB9wH7AXsH/JwAAUkBAAFMAXwB+wL9AfwBugG8A/kB+gH7AXsMAAH9AU0BAAF8AfwWAAF7AbsBewH7AfkB9QH4AfoB+QFJAU4BuAH6AfwB/QL+Af0C+wH8Av0B/AH6AfgC/AH7AfoBugFLAbsF+wL8AfkB+wL6AfwB/QP8AfoB+wT6AfgC8wGzAX0C/QGzA/4BfgkAAXkEAAFMAfwBvAF9AUwB/AFMAXsD+QH3AfsB/gH9AfwB+gH7AX0D/QFNAQAC+wH1AfoBvAIAAXsB+wLzAfcBuwL8A/oB+wH8AfsF/QL8AfYB9QH8Af0B/AH9AfwD+gP5AvoB+QH4BfkB+wP8AbwBAAF7AfsCswF8BvwBuwJ7AUuaAAG5AvkB+gH4AfoB/QH8AfoD+QH6AfsBewwAAU0CAAFMAXwTAAFLBvsB+AHzAfYE+QL6AfgB/AP+AfwC+wH4AfYC+gH1AfwE+gIAAbsF+wH8AfoB/AH7AvoB/AH9BPwD+gH4AvMB9QIAAb0B/QHzAfgC/gF+BAADeQL5AUkEAAF8AvwB/QF8AfwBvAF8AfsB+QH1AfYB+wH6AvsBugJ6Av0BvQEAAXsD+wH3AfwBTAF+Af0B/AH6AfUC8wH2AfgC+gn9AfwB9gH1AfwC/QH8AvsE+gH5AfoC/QH8Af0B+gL5AfoB+wL8AXwBvAFMAQABewH7AbsBQwH3AvwB/QH8BfucAAF5AfsB/gH7BPwB+gL5AfoB+wF7JQABSwF7BfsF+QH8Av0B+wH4AfkC/gH8AfkC8wH1AvoB+wT6AfkBeQIAAnsBeQF6AfgB+QH7AfwB+wH6AroB+gH7A/wB+wL6AfUB8wH1AfwBvAEAAbMB+AH2AfMC/gG+AUMCAAG5BPkBeQUAAXwD/AH9AvwB/gH5AfMB9wH8BfsBuwG8Af0BvQFNAQABuwP7AfoB9QH9BP4B/QH5A/MB9gj9AfgB9gH4AfsC+QH6BPsE+gF5AfkH/QF9AbwD/AG8AUwCAAL7AboB+QG2AfoB/AH5AfoD+wFLnAABvgP+Af0C+wG8AfwB+gH5AfoB+wFLJQABewT7Af0B+wP6AfUB9gH8Ab0B+gL5AfYB9wH+AfsB+AH1AfkB+wL6AfsE+gH5BwABQwH7AXoBfAH8AvoBegG6AvoB+wL8AfkB9QHzAfUD/AFMAfMBQwFzAfMB+AL+AfMBswG3A/kBeQcAAXwG/AH6AfMB9wH5AfwC+gX7AbwBSwEAAXwD+wH8Af0B/gG3Ab4B/gH9AfwBugH5AfYB9wHzAfYH/QH7AfMB9gP8AfsB+QH6AfsB/AL7AfoC+wFLAfkI/Qf8AUwB/AH7AfoB+QG5AboC+QH6AfsBuwFLAQACegFKmAABTgH+Ab4BfgFOAv4B9gF5A/kB+gG7AgABSiIAAUsF+wL8Af4C+gH3AfMB9gH8AvkB+AH2AvgC+QH7A/kB+gH7AfoC+QH6AXkIAAH7AQABfQH9AfsB+gF5Ab0BvAH8AfsB/QL5AfUB+QG7BPwB8wMAAUMC/gH2AfMB9QH2AfkBvAF8AUwGAAF8AfwB/QP8AfsB+AP5AfwB+wP6BfsBuwG8A/sD/gH5AUMBAAFLAfsBTAH6BPkB+wL9AfwB+wH5AfsC8wH6BfwB+wH9AvsBugJ7AbsB+wG5CP0B+QH7AUsFAAH8AbsBuQL5AXoC+QF2AQABuwP6AXqdAAFKAf0C/gH2AfoB+QH6AfsBSwJKAfoBSgIAAXkdAAFLAfsD/AH9A/4B/QP6AfgB9QP5AfcD+gH5AfgB+gP5AfoB+wP5AfwBSQcAAXsB+wF7Af0BvQEAAboB/AT9AfYB8wP6AfsE/AGzBQABvgH7AfgB+wLzAfcD/AF8BAAB/AH5AfwB/QG8AfYB+gP5BfoBegIAAUsBewIAAXwC+wH8A/4BvAH3AXgBvAT8CfsB9gL4AfsE/AP9AfwB+wH5AUkCAAFJAQABfQf9AXwBSwYAAbwBfAF5AfkBeQF6AfkBuQFDAfUBegH6AbqeAAFJAbwF/AG5AvsBuwH6AboC+gEAAUkB+QG5HAABTgG+B/4B/QH8AvsB/AH4AfYB+QH4BfoB+AHzBfoB+QH6AfkB/QF+BwABewL7Af0CAAF+Bf0C8wH7AvoB+wT8AXMFAAFOAf4B/AH9AfsC8wH3AfwB+gFJBPkB+wH5AfoC/QH6AvkG+ggAAXwD/AL+Af0B/AL6AfsH/AH5AvsBuwG4AfcB+gH8BPsB/AP9AfwBvAF7AXkBSQQAAX0B/QG9Bf0LAAJJAQAB+gG6AbwBfAFzAgABTAG8A/wBvAFMlgABugj8AfcB+wX6AXwD+QG5AwABSwF7FAABegMAAU4CfgL+Av0E/AG8AfYB/AX6AfwC/QH6AfcC+gH7AfoD+QL9AgABSQQAAXsC+wG8AXsB/AH9Af4D/QH4AfMB+wH8AfoBugEAA/wB+AUAAb4C/gH8Av0B+wLzAfUB9gX5AfsC+QH9AfwC+QH9AfwF+gFKBwABfAL8AbwC/gH9AX0C+gH5AXsBvQH7AfoC+wH6AfkB+wL8AXwC+gH8AfoD+wH8A/0BfAgAAX0BTQEAAU0BfQL9Ab0OAAF6A/wBAAFzAXgE/AF8AUyVAAFMAbwF/AH6BPwB9wX6AfsB/AH6AvkBSQEAAXsB+wF7AUkTAAH6AboGAAH6AbYB+gT8AXoD+QH7AfwE/QP7AfoB9wH9AfsD+QL9AgACeQMAAbsE+wH8AfsBuwF7AvgB9gH6Af0B/AH7AgABvAL8AbkFAAL+AvwD/QH7AfgB/AX5AfoB+wL5AfYB+gH5AfoC/Qb6CAAC/AFMAX4BTQH9AQACegJDAboH+gP7A/wB+gH7AfcB+wL9Ab0BTA0AAX0C/Q8AAXwD/AEAAUkB+QH6AbsBfJgAAboF+wH6AfkE/AH4AfkD+gH7A/wC+QF5AXsC+wF7AXkDAAFLCHsBSwYAAvoBegMAAUMBtgLzAXMB/AH7AfoB+QG6AfoC+wH8A/0G+wH2AfMB+wH5AfoB/AL9AX4BAAF5AfkDAAFLB/sB9QLzAboE/QF9AQABuwL8AXwFAAL+AfwB+gH7AvwB/QL8AfkC+wH6AfkC+wL5AfUC+QH8Av0B/gL8AbsCegFKAwABfAFMAgABvAFMAwABTQEAAXoB+gG7AfsH+gH7AfwC+wP9AfsB+gL7Af0BvQJJBgACSQYAAf0BTQ8AAXwD/AFMAbkB+QH4AbqaAAFJAbkF+QH7AvwB+gH5AfUB+QH8AfsB/QP8A/kD+wF7AXkBuQFJAQABSwH7AfwH+wFLAgAB/gF+AU4D+gFDAXMC8wH1AbgBAAFMAbwB+wH6AvwC+wL8AvoB+QP7AfwBfQH7AfkBtwH2AfgB+QH8Av0BTgFJAvkEeQH6AfsCewG7AXsB9QLzAfoF/QG8A/sB/AFDBQAC/gX6AfsC/AH9A/wB+wH5A/oB9gH7Bf0B/gJ+BgABTAG8CQAB+gG6AXsC+wH6AbsB+gL5AvoB/AH7AfwD/QH7AfwB+wH8Af0C/AH7An0B/QH8BPkBuQF5BAABTRAAAXwC/AF8AUkC+QH7AXoBupwAAUkBeQG5AfkB+gL7AvkB/AH4AvwB+wT8AfoB+QP7AXsBAAL5AbkBAAFLAf0B/AL7AvoB+wH6AfsBSwF5A/4B+wH3AfUB8wGzAfcC+gFKAQACvAF8A/wB+wb6AfsB+gH7BfkE+gH8AbwCAAb5AfoB+wH5AXkBdgGzAfMB9QF6AfwF/QP7AfkB+gYAAv4C+QP6AvwC/QP8AfoD+QH6Bv0B/AFNCQAB/AF8CAAB+gF6AUsC+wG5AQAD+QP6AfsD/QL7AfwB+QH6Bv0B/AT5AbkBeRYAAUwC/AIAAvoB+6EAAbkE+QH7Av0C+gH5BfwB+gP7AbsBAAFJA/kBSgP9AfwB+wH6AfsB+gL7AbkB9gH5AfYB8wH3AfgBegG7A/oFAAG6AfkD+wP6AfwB+wH6BvkE+gH5A/wBuwH5AfoBvAL7AfkB+wP6AvcB8wH6AQABfAH8BP0D+wH1AXgGAAFOAf4C+QL6AXoBvAX8A/sB+gH4AfsE/QH7AvkBSQgAAXwB/AG8AwACSwMAAfoCAAF6AfoB+QG5A/kB+gL5A/0B/AH7AfwB+gH7B/0E+QFJGQAB/AFMAgABewL7ogABuQL5AfoB/QG9AU0BAAG1AfcB+wT8BfsCAAFJA/oB/AT9A/sB+gP5AfMB+wH9AfsB+gH+AfwC+gFKAgABSQF5A/kH+gH7B/kD+gH5AfUB+AT8BP0D/AX7AXsBAAFMAfwBTQP9A/sB8wFDBgABSQEAA/kB+gF6AXwB/AH7Af0E/AH6AfYB+wH8A/0B/AL2AbcBSQQAAXkDAAF8AvwCewG7AfsBewMAAfoCAAFJBPkB+wH6A/kG/QH8AfsE/QP7AfwD+wH6AXoYAAFMAwABewH7AbukAAG8Af0BvAG7AvsBewH1AfsB+gP8BfsBSQIAAXkC+gH7BP0B/AL7AfoB+AP5Af4E+wL6AboCAAFJCPkE+gH7A/kBuQFMAXoD+gF8An4B+AH6A/wE/QL+AfwF+wH8AUwBAAFMAQABvQL9AvsB+QHzBwABeQG5BPkBegG8A/sE/AH1A/sF/AH4AfYBswFDAgABeQFJAwABvAL8BPsBuQF5AUkBAAF6AwABSQP5AvsB+gL5Bv0C+wH6Af0C/gH8AvkBeQL8AfsBugMAAnsBuwF7AUsVAAH6AfsBe6MAAbsC+wL6A/sBuwL8AfsC/AT7AfoD+QFMAvsB+QH6AvsB/QP7AfcD+QG5AvsB/AH9AfoB+wH6AboBegG5BfkC+gH5AfoB/AH9AfwB+wG4AfoC+QH7AfwD+gH7Av4B/Qb8A/0C/gH8BfsC/AMAAUsB+wH9AvsB9QHzAXMGAAF5BfkBugG7A/sC/AH6AfUD+wF7AXwBvAT8AfoB+AHzAbMBcwH5AwABSwP8A/sB+gT5AbkDAAG+AUkB+QH6A/sC+QX9BPsB/AH9Af4C/QL6AvwBvAEAAUsBuwP7AbsBSxUAAUoB+gH7AXqiAAG7AvsB+gP5AfoC+QH7AvwB+gH8AbsD+wH6A/kB+gH8AfsF+QP7AfkB9wP5AvsB/AH9AvwC+gJ6BPkB+gH7AfoBeQL8Ab0C/AG9AbMB9gH5AfoB/AL6AfsC/gX8AfsB/AH7AfwB/QP+Af0F+wH8AUwDAAG7A/sBdwPzAwABfQFNAQABeQX5BfsB/QH6AfkE+wT8AvsB/AG8AXMBswHzAfYB+QFzAUkBAAG7A/wD+wX5AUkDAAH+AXsB+QT7AvkB/QH2AfkC/AP6AfsC/AL7Av0B+wG8AfwBTAFLA/sBuwFLFwABugL6AXqhAAFLAnsJ+QH6AfgB9QHzAfcC+wH6DPkB+AHzAfcB+wX6AfsB/AP9AvoBugH6A/kB+gP7AUwB/AF9A/0BvQEAAUMB9QP9AfsE/gT8BfsC+QH7Af4B+gP7AfwBvAQAAvsBuwFLAQAD8wGzAgAB+wH8AbsE+QH6BfsB+gL5AfwE+wH6AfkB+wH6BPkBeQFJAUMBtwH5AfYB+QG2AfsD/AH7AfoF+QFJAwABfgH+AfsB+QT7AfoB9QH2AvwB+gT5AfoC/AL7AfwBuwH6AQABQwFzAvoBewFLEAABTAYAAXkBSgP6AXqjAAF5CPkB/AH9AfwB9QLzAfUB+wH6C/kB+AH1AfoC/AX6AfsB/AL9AfwB+wP6BPkB+gL7AXwB/Af9AfoJ/QT8A/sC8wH4Av0B+QH6AfsB/AG8BAABSwF7AwABcwHzAbMC8wFDAbkG+QH6BvsB9wH5AvoE+wH6CfkBSQF5A/kB9wH7A/wH+QG5AXkCAAL+AfwB+QH6A/sB9QH2AvkB+gT5AfsBuQG6AfwC/QH8AfsB+gIAAfoBtQF5AkkQAAF8AUwCAAG7AUsE+QL6AXqjAAG5A3kD+QF5AbwD/QH8AfcB9QH2AfgB9wHzAfYD+QH7Af0B/AL6AfkB8wH4BPwE+gH7AvwB/QH8AboC9wL6AfkB+gL5AvsBvAj9AvwB/QH7AvwBvAb9AfwC+wH6AfMB+QP9A/kB+wFJCQACcwFDAvMB9gf5B/sB+AX6AvsB+gL5AXgBSQT5AbkBAAF5A/kB9wH2AfcB/AH7AfoE+QH6A/kBuQF+Af0B/AL6A/sB9QH2AfwB/QH7AvkB+gL7AvkBewT9AbsB+gFKAXoB+gEAAXMBdgH5AbkCeQFJDAABfAH8AUwBAAH7AbsE+QL6AUqmAAFMA3wBAAFKAfoD/AH7AfcB+AH+AfYBcwFDAUoB+gH5AfsC/QL7AfMB9QH7BPwE+gH7AvwB/QP5AfgB9QH6AfsB/AH7AfoB+QH7AboC/AF9AbwB/AL9A/wC/QH7AvoB+wH8A/0B/AH7AvoB+QH4AfcD/QT5CgAB8wG2AQABcwHzAfUB+gH5AfoE+QH6BvsG+gP7AfoB+QH2AXYD+QG5AUkBAAF5BPkB9wHzAfoB+wX6AfsD/AF8Af0C/AH7AfkB+wH5AfMB+gH8CP0B+wL5BP0BvQH6AnoB+gJKAfoG+QFJCgABfAH8AXwBAAL7BPkB+gFKpwABTQP8AfsD+gP7AfcB+AL+Ab4BAAL7AfkBfQL9A/sB/AL7A/wC+wH6AfsD/AH7BfkB9gH6A/wD+gG6AfoBAAX8AXwBAAF6AvwC+gH7AfoB+wH9AfwB+wH3AvoD+wL9AX0D+QG5CgAB8wL8AXsB9QT8BPkB+gb7AvoC/Ab7AfoB+QH2AXYC+QG5Ar0BeQX5AfYB9wH5BPoB+wX8AbwD/AH4AfcB8wH6Af0D/AL7AbwBvQT9AfkB+wP9Ab0DegH6AboC+gL5AnkBSQwAAXwB/AG8AQAC+wH6A/kB+gF6BfoBegFKnQABfQG9Av0BfAL8AfgB+gF6AvcC+wL8Af4E/QL8AfkC/Qb7A/wB/QL8Af0B/gL9B/kB+gT8AfsD+gFKAXkBSQIAAUwBugL6BvwB/QH6AfkB9gHzAfoD+wH8Av0BfAG5AvkBeQkAAbMB8wF8AfwC+wT8BfkD/AL7AvoE/AFMAbsB+wH6AvsB+gH5AfgD+QL8AbsI+QX6AfsD/AFMBPwB8wH4AfsD/QL8BPsCAAG6AvkB+wH9AX0C/QH8AX0BegT6AboNAAF7AQABfQF8AvwBAAH6BPsH+gF6AUqYAAFMA/wBvAF8BP0BvQFzBPoBswFDAfsC/Ab9AfwB/QH8AfsB/QH8AboBegP7A/wB/QP+AbcB+wH8AvoF+QH7BfwB+gH8AfoBugF5AbkG/gX8AfsD+QH6AvsB/AH7AfoC/QH8AXsBeQL5AUkBSgYAAUMC8wFzAXwD+wT8BfkD/QP8Af0E/AG8AQAC+wL6BvkE+gb5B/oB+wH8AfoBdgP8AfkB9QL6AvwE/QFNAgABSwEAAXsC+QH7AbgB+wT9AfsBugP6AXsKAAFNAX0BSwH7AUsC/QL8AQAB+QH6AfsB/AH2AfoB+wL6AfwBu5wAAbwE/AG8Ab0D/QEAAXMB9wL6AQABvQL9AXoB+wH8Bf0B/AH2AfkB/QH6AbwBegH8AvsC/AQAAvwB9gH7BPoB/AL7BvwB+wL8AfoBuQH5AbwC/AP+AvsD/AH6AvkB+wL6A/wB+wH9AvwB+wX6AboEAAFzA/MBcwG6AfsG/AH6AvkB9gH7Av0C/AH+Av0E/AG8AQAE/AH7BfkF+gH5AfUB+AH6AfsJ+gP5AfoB9wH2BPoB+wH8BP0BfQMAAvsBegF7AvkD/QF9AXoBSgP6AXsKAAK9AbsB+wF7Av0C/AEAAbkB+QH7AfgB+gH8AfsB/AP9Ab0BTZoAAUwF/AH6AfwC/QHzAbMBeAH7AfoBTQP9AQABegH7AfoB/AL7AfoB9QH4AvoB+wH+AboB/AL7AfwBfAQAA/wB9Qj7CPwB+wH5BvsB/gL6Av0B+wH3AvkB+wL6AfsD/AH9AvwB+wf6AUoBAAGzBPMBAAP6AfsB/AH9AfoC8wL3AfMB+AL9CfwBfAEAA/wBvQH7BvkE+gH1AfgB+wP8AvsD+gj5AfgF+gH7AbwHAAF7AUsBAAH6AfkB+gH5AXsEAAH6AboCewgAAXwBTQH9AfwC+wH8Av0C/AEAAXkB+QH1AbkBvQj9AX2XAAFNAgABfAT8AfsB+AH7AvwBTAF9Af0BvQF9A/0F/AH7AfkB9gH8AfsB+gH7Av4BAAH7AfwB+wG8BQAD/AH7AfUK+wb8AfkB+gX7AfwB/gL9AfsB+AH6A/kC+gH7AvwC+wH9AfwJ+gTzAXMB8wEAAboD+gP9AfYE8wH6Af0F/AG7AXwFAAG8A/wBvQH5AbkD+QX6AfkH/AH7BfkD+gP5AfcE+gH7AfwBfAkAAvkBuQG7AUsEAAG6AUoBSwG7BgABTAF8AQABfQH9AfwC+wH8Av0C/AFLAXYB+AG3AbkB+QH8A/0BvQN9Af2XAAFNAf0BvQF9AbwD/AL1AfkC/AFMAn0BAAF9Av0G/AL7A/wB+wH6Av4BAAH7AfwBvAUAAbwD/AH9AfsB+AL6AfsB/Ab6AfsE/AH7AvoF+wL+Av0B/AH5AfsC+QP7BvwB+gH5AXkBegH9AbsBugH3AfUC9gG1AQACcwEAAXoD+gH8Av0B+gPzAfoE/AT5AboBSgQAAXwD/AEAAXkBSQG5Av0B/AT6AfsI/AL5AfYBdgG7BfsBSwG8AvsF/AkAAbkC+QkAAksFAAL8AUwC/QH8AvsB/AL9AvwB+wH6A/kB+gH5AfwD/QG9mwABTQL9Ab0BAAH7AfUB+QFOAXwB/AG8BAABfQL9AUwBfAL8AXwBewL7BPwB+gH+AX4CAAG8BgABTAG8BP0C+AH6AfwC/gH7BPoB+QH2Af0D/AL5AfoE+wH5AfUB+AH7AfwB/QH7DPwB+gIAAv0BtwH1AfcD+QEAAbMBcwEAAXoE+gP9AfcC8wH9AfoB+AH8AfsE+QL6BAABfAP8AXwCAAG9Af0B+wT9AXsBeQG8BfwC+wH6AXYB8wH3B/sBSwN8AfcB8wGzAUMJAAF5AfkBeRAAA/wC/QT7Av0D/AL7AfwE+QH7AfwBvZ4AAn0BswH3AfoB+wF7AXwB/AFMBAABTQH9AX0FAAL7BvwCvgsAAU0C/QH6AfkB9gH1Af0D/gL9AfwB+QH7Af0B/AL7AfoD+QP6AfkC+AHzAvoD/AH9C/wBvAF8Av0B9gH1BPkBuQHzAwAD+gL7Av0B+QH3AfMB+AH6AfMB9QT5AfoBegUABPwBfAEAAX0B/QH8AfsD/QH+AwACfAEAAf0B/AP7AQABugH1AfkE+wF7AnkF+QH2AfUBswFzBwABeQH5AboQAAP8Av0D+wb8AfsB/AL9AvsB/AP9Ab0BTZsAAU0BeAH1AfsBuwL7AUsBTAcAAf0GAAH8Av0BvAP8AfsBAAFODQABSgP6AfUB+wP+Af0B/AH7AfwC/QH6AfsH+QP6AfwB/QL6AfsP/AP9AfsB+gX5AfcBSgIAAvoBugFMAfsB+gH9AfkB+gH2AfoB/QH4AfMB9gL5AbkCegEAAXoCAAFMBPwBfAFKAv0B/AH7A/0B/AG8AXwEAAFNAbsD+wG9Af0B+wH6AfUB/AFLAXkG+QG5AXkBSQEAAXMBswHzAXMBQwQAAUkF+wF7DAAD/AT9AfsG/AL7CP0BfZYAAnkB+wP8AfYB+gL7AfoB+wF5CQABfQYAAb0C/QF9A/wBTA4AAXoF+gH4AfsB/QL8Bf0B+gH7AfoG+QP6AvwB+wH6AfsP/AT9AfsB+gT5AfcBSgIAAfoBSgIAAUwB+QH6AfkBSQG9Av0B+gH5AfMC+gG5BPoBugFKAboE/AF8AbwC/QL8A/0E/AG8AUwCAAF7AvsD/QH6AfsB+AH6B/kBugZ7AUMBcwHzAbMBQwFLAfsBuwX7AUsFAAFJBgAD/AL9Av4B/QX8A/sB/AT9An2UAAJ+AQABuQP5AvwB9wH6Af0D+wG5EQABfQL9AQABfAL8DgAG+gG6AUMB8wH6AfsG/QH7AfwB+QP6AfsB+gH4AvoB+wL8AvoB+wX8BfsD/AH4A/MD/AP6AfkB+AH3AwABSgQAAXkC+QF8AU0B/QH6AfYB9QH6AfgB/QP7A/oBSgH5BPwBeQL7Af0BuQF8CPwB/QG8AQABewH7AfwD/QH6AfwB/gH6Af0BAAFJAnkBugf7AUsDAAFzAbMC8wH5BPsBuwIAAXkCewH5AUkGAAG8A/wE/QX8A/sC+gF8lgABTgJ+Ab4B/gH6A/kBeAH4AvkB+gP7EgABTQH9Ab0CAAJ8DQABugX6AfsB/gG+AboB+QL7AfwE/QH8AfsC+gL7AfoB+AH1AfwB+gL7AfwC+gH7BfwH+wL8AvMC+gL7BPoB9wH7CAABuQH5AfwBfAEAAX0B/QH2AfMB9QP9AfsE+gFKAfkB/AH6BPkC+gH8BfsB/AN8Av0BfAF7AvsC/QH8AfoC/QH6AfgBswEAAUkBuQf7AXsBTQG9AgABSwF7AfUC8wH1AfkB/AH7AfwE+wH6AfkBAAJ7BAABfAP8BP0B/AF8AbsI+gG6AXqZAAF7A/kBuAG5A/kBugH7AXsTAAH9AX0DAAFMDAABSgX6AfwD/gH9BfsE/QL8A/sB+AH1AfwE+wH9AfsB+gH7AfwM+wH5AfMB+gH9AfwB/QX6AfkBfAoAAUwBfAIAAU0BfAH1AfMB9gL8Af0B+wP6AboH+QH7A/wF+wG7AUsBfAP9AbsC+wL9AfsB+gH+AfsB+gH+AfkB+AL5AfoE+wL8Av0BTQUAAfcD8wH2AfoB/QP7AfoD+wG7BgAC/AT9AfwBvQF+Ar4BTgF5A3oD+gF6AUqZAAH5AfgC+gT5AQABuxQAAk0TAAFOBf4BvgG7AvoE+wL9AfwD+wH8AvYB+QH9A/sBvQG+AfwB+gH9AfoBSgH9AfsB+gj7AfcB+gT9AvoBugH6AfsC/BAAAfwC8wH2A/kE+gf5BfwF+wL8BP0C+wL9AfsB+gH9AfsB+gH+A/kB+gL5AfsC/AP9Ab0FAAFLAfsB+gH2AfMB+gL9AfoB9QG4AbsC+wG7AwAEeQH7AfwE/Qb+Ab6gAAG5AfkE+gL5AUkxAAFKAvoBugH7AfkB+wH8Av0C/AH7AfwB9gH4AvkB/gH8AfsB/QH+Av0C+wG6AQABfAP6BvsBtgEAAfsE/QH6AboBAAT8DwABTAH8AbkB9gHzAfcB+gH5BPoB+wX5AfoE/AH6BfsC/AT9AbsB/QF9AvsC+gH9AfoE+QH3AvsB/AT9AU0GAAF7AfsB/AH9AfgD/QH6AfMB9gH6A/0BugL6BPkB/AT9Ab0H/p8AAUkBeQFJAXoD+gJ5MQABfAf9AfwC+wP8AfoB/QH7AvkB/QP+BP0F/AL7Af4B/QT7AfoBSgH7A/0BfQFKAgAE/BAAAfwBfAH8AfYB8wH3AfkE+gH7AfkB9wX5AfsB+gL5AboDAAF8AvwE/QO9AvoB/AH6AfkC+gH7AfoB+QH1AfoE/QF9CAABewL7Bv0B+QH6BP0B+wT6AvkF/QH6AboB/gL9A/4BfqIAAvoBSjEAAXoC+gH7B/0B+gH3AfoB+wT9AfoB+QH6A/4C/Qr8Af0C+wP6AUoB+gP9BAAD/AFMEAABfAP8AfYC8wH4AvoB+QH1AfMK+QG5AwAD/AX9Ab0B/QP6AfsB/AH6Bf0B+AH5AUsLAAF9AvsD/QP8AfoB/AT9AfkD+gL5AfgE/QL8A/0D+wG6AnsBS6AAAXoBuh0AAksBTBAAAUoBugP6AfsB/Af9AfwC/gT9AfwC+QP+Ab0BvAH8Af0H/AG8AfkC+wL6AUoBAAH6AXoBvQF9BAAC/AG8EQABvAL8Af0B/AH1AfMB+AH6AfgC8wH2DPkBSQFLA/wG/QH8BPoJ/QFNAgAC/AF8AUwFAAH9AfwB+wP8A/sB+gH7A/0B/AH1AfgC9gH3AfUB+QL7AvwE/QH8BPsB+gG5vQABSwIAAbsBewH8AXwRAAFKAgABSwG7AfsB/AX9AfsD/gP9AfsB+QF6AX4C/gF+Ab0B/QF9AfsB+AH6Av0BvQEAAbMB9wL7AfoBSgIAAUoBegEAAU0EAAG8AfwSAAP8A/0B9gHzAfcC8wH3AvoB+wH6AfsJ+QH6AvsB/AH7AfwF/QH7AfoB9QH3AfsJ/QG9AbwE/AFMBAAB/Qb8AvsC+gL7AfwC+QH8AfgC8wH3AfUB+QH6AfsE/QH8BPoB+QH6AfkBubwAAfsBuwEAAvsC/BAAAr4DfgG8AvsD/AH6AfUB/AP+A/0B+gH5AvsB/QH+A/0B+gH2AfMB+AFDAQABfQH3AfMC+wH+AX4LAAFMAfoSAAP8Av0C/AH4AfYB8wH3AvoD+wH8Af0B+gf5BPsC+gL9AfwD+QH1AfoB/AP+Cf0D/AL6AUoDAAFMBvwD+wP6BPkC/QH3AfoB9wHzAfcB/QP7AfwBSwH6BPsBewEAAXm8AAb7AfwCAAFJAgABTQcAAXwBvAL8Af0E/gH9A/wB+gH1AfoB+wL+AvwB/QL6AfkD/AT9AvMB9QH9Ab0BuQH5AvwB+wH9Av4MAAG2EgABfAL8Av0D/AH6AfMB9wH6BvsB/AH7AbkDeQH5AboD+wP6AfsB/QH6A/kB/AH+AvwD/gG9AfoB+QH6AfsC/QH2AvwD+gH8BH4BTgG8BfwD+wH6BfkBvAFNA/oB9wH2BfkB+gT7Abu/AAG7BfsB/AF8AbkB+QF7Ab0BTQcAAUwE/AH9BP4B/QT8A/oB+wL8Af0B+gH+Af0B/AH7A/kB+wH8AvkC/AH6AfkB+wL9AfwD/gsAAnMSAAF8AvwBvAH9A/wB/QH7AfMB9QH8BvsBugUAAXwD+wT6AfwB/QH4AfkC+wH+AvwE/gF7AvkBuQFMAfwBQwH1AfoCegG+Bf4BTgF8BvwB+gL7BvkE+gH7AfoB9gHzAfUBugH6BfsBvQN+AU64AAFMAnwBvAL8A/sB/QH6AvkB/AH9CgABvAT8Av0B/gH9BfwC+gX8A/0B+gP5AfoE+wP5AfsE/QH+Ab4LAAJzEgABTAH8AUwBfQH9AfsB/AEAAv4B+wHzAfYB/Ab7AUsCAAFMAXwBTAG7BPsD+gH2AfUB+gL8Av0F/gG+AUkBeQFJAXwB/AFMAUMBswFOBv4BTgEAAXsD/AF8AfwB+wH6AbsB+wH6BfkF+gL8AfoB+AH1AfkC+wG7BP0B/gG+ugABvAX8AfsB/AH9AfsC+QL9BwABTAL8AbwBTAG7A/wC+wH4AfcC+wH6Ab0C+wP8AfoD/AH9AvkB+gX7A/kB+gH8A/0BvgH+AX4LAAJzEwABTAEAAU0B/AL6AQAD/gH7AfMB9gP8AXoB+gH7AbsBvQX8BPsC+gL4BPoB/Af+AwABvAH8AXwBAAG5AboBfgP+AX4EAAP8AQAB+wL6AQABSwP6A/kB+gH7A/oB/AF8AUwBvAH9AfoBswFDAU0F/QG9AXy4AAG9Af0F/AH7AfwC/QH5AfsB/QG9CAABTAP8AXoBuAH6AfsC+QH4AfkE+wX8AvgC+wH8AfoB+QX7AfoB+QL7BP0BTQEAAf4MAAJzFgABSgL6AQAF/gL1AfcC/AH7Av0G/AT7AfoB9gHzBvoH+wFLAgAC/AG7AbkC+QG6CAABSwG8AfwBAAG6AfoBegIAAUwB+wL6A/kB+wH8AfsB+gH7AXwBAAG8Av0B+gHzAfsE/QL8AXy3AAFNAn0B/QT8AfoB/AL9AbwB/QH8AX0IAAFKAfsB/AH7AvoC+wT5AXsD+wT8AfsB+gL5AvsB9wH2AfoE+wH6AvwD/QF9AwABTgwAAXMBQxcAAboB+gEAAf0D/gH6AfkB9gH1A/wB/gH9AfwB+gT8Af4C+wH5AfMB9QH8B/oG+wG7AQABfAH8AbwBeQP5AfsB/QFNCAABvAEAAXoB+gFKAgABvQH8AfoE+wP8AXsB+wF8AgACfAFNAQABtgH7Af0BvQP8AXy5AAFJAvkB+wG9AfsBuAH8Af0C+wH8AfoBugG5AfkB+wF+BQABSgG6A/oG+QF7B/sB9gP5AfoC+AL9AfwC+wH8Af0C/AL9AbwRAAFzGAABSgH6AQABTQK+AfoD+QH1AvwC/QH8AfsB+gH7AfwB+wH8Af4B/AH5AfUB9gH8AfsG+gF6CAABfAH8AUwBAAP5A/0BTQkAAXoB+gMAAv0BugH7AfwD/QG8AfwBfAH8AUwGAAH7AUsBswH1A/y6AAH5AvsB/AL+AvwB/QH6A/kB+gH8Av4B/QFOBQABTAF8AbsB+wX5AXkBTAf7AfkBewL6AfkB+gL8Av0C+wP9AvwBvRIAAfMZAAFKBAABuQH5AbkB+QH4AfcB/AHzAfoB/AH6BfsB+gH5A/wB+wP8AfsB+gL7AUsIAAK8AgAD+QG9Av0BTQkAAboBegIAAU0B/QF9A/sD/QFMAbwBAAF8BwAB+wG7AbwB/AH2AfoB/QF9AbwB/AF8tQABfgf+Av0F+QH8Av4B/QF8AQABSgF6AbsD/AP7AvkBuQG8An0C+wG7BfsBuwP6A/wD/QH8A/0C/AFNEgAB8x4AAnkBAAP5AfcB8wH2B/sB/AH5A/wB+wH6AboBuwF8AXsD+wF7BwABfAFMAgABSQH5AUkCAAFNCQABSgG6AwABfQG9AXsE+wH8Af0LAAL7A/wB+AH2AfwB+wP8AUyyAAFOAX4Bvgb+Av0G+QH8Av0B/AT6BPwC+wH5AXkBSwG9Av0B/AH7Af0BdwL7AbsBewH3BPoD/Aj9EwAB8yEAAbsD+QL3CPsB+gT8A/oBSgIAAUsBuwL7AXsFAAFMEgABegQAAn0BSwT7AXsMAAL7A/wBvQG8AfsBe7oAAX4BvgP+AX4B/QH7BfkB+wP9BPoB+wH8AfsB+gL7AvwBewFDBv0B+wF5AUkBswH3AvoB+wT8A/0B/AG9A/0TAAHzIQABewP5AfoG+wH5AvoB+wH6AfwC/QT6AUokAAF9AQAE+wFLDAABewH7A/wBAAK7AXcBcwFMAbwB/AG8twABewG6AnkBuQT6AfkC+gP9AfwB+gH7BvoD+wH1AfMB+wH9AfwD+wH6A/kC+gL5BPwC/QH8AfsB+gP9EwABcyEAAbkD+QL7AvoD+wL5BPsB/AH9AfsC+gG6JwABuwL7AbsNAAF7AfsBvAL8AX0B+wF7AQABdwH6AfwBTAEAAUm3AAG5A/kB+wL8AvsE/AH9AvsJ+gH1AvMBcwFNAfwG+QT6AfkB+wP8Ab0B/AH6Ab0BeQG9Av0TAAFzIAABSQP5AfoC+wL6AfUB8wH5AfoE+wL6Af0B+wH6AbooAAF7AvsBew0AAUsB+wEAAbwB/QFNAXsB+wG7AvsB9wEAAUkC+QH6AfkB/AF8swABuQL5AfoI/AH9AfwI+gL3AfMB9gG1AgABfAF6AfoC+AG9AvsD+gL5A/wBAAF6AfoCAAF9Af0BfRIAAkMgAAF5A/kB+gL7AfoC+QH6B/sC/AL7A30BTSYAAvsPAAF7AQABfQG9AQABSwT7AfwBeAH4A/sD/AFMsAABSQG5AvkB+gH5AfoJ/AH7AfoB/AX6AfkB8wH1AfkBuQIABPoBugL9AfwBuwL6AvkB+wH8AbwCAAG6AwAB/TYABPkC+wH6AfkE+gH7A/wH/QG9JwABSwG7EgABTQIAAbsD+wG8AbsB+AEAAXwBvAF8sgABeQP5BPoK/AL9AfwC+wL6AfcB8wH3AvkBAAFKBPoBegG9Af0BuwEAAvoC+QH7AfwBTAYAAU02AAF5A/kB+gH7AfoD+QH6AfsE/Af9AU0oAAFLFgAC+wF7AU0C+rIAAnkBuQT5C/oB/AP+AfwB+gL3AfoB+AH1AfME+QF5AXoD+gG6AUoBfQH9AXsBAAF6AfoC+QG6Abw+AAF5A/kB+gL7A/kB+gH7Af0B+gH7Bv0BvQJ9PwAC+wEAAbsB+gH7Ab2zAAN5Ab0B/QN9AbsG+gH7BP4B+QH1AfcB+gL7AfkB+wT5AXkBAAJ6AUoDAAH8AUsCAAH6AvkBeQFMPgABeQP5AfoC+wH6AvkB+gL5AfgB8wH6AfcB+wj9AX08AAG7AgAB/QH6AfsB/bYAAU0G/QG7AfwB+gH7Af0C/gH7AfgE+gT7Af4E+QFJBwABewMAAfoBAAG5AXk/AAFJA/kB+gP7AvoD+QH7AfwB+AH7CP0BvUAAAX0B/AH7Ab23AAG9B/0B/AH7Af0B+QH3AfsE+gX7Af4E+QcAAUsHAAF5QAABuQF5AbkB+QP7AvoD+QH6A/wE/QH8Av0BTUEAAX0C/QF9uAABvQb9A/wB+AH5BPoF+wH6Af4D+QH7UAABSQF5AQABugP7AboD+QP6AfwB+wH4Av0B/AL7Af0BfQIABHwBTDsAAv25AAFLAU0F/QP8AfsE+gH5AfwB+QL7AfoB+QH6AboC+QH8AX1QAAFJAQABewH7AbsBSwF6BfkC+gH8AfoB+AH8BPsB/AK8BfwBvDoAAb0BfbsAAbwC/QH7AvwD/QH7AvoBvAH9Af4B/AL7A/kBeQL5Af0BfVIAAXsBuwIAAXkE+gX5Af4B+gb7AvwD+wF5AUk6AAFNswABTQV9AQABSgP6AfsB/AX9AfwB+wH8BP4B+wH6AvkDuQEAAX1TAAFLBAAE+gP5AfoB+wL+BPsB+QG8AnwB+gP58AABvQP9Av4B+wL6AfkB+wb9AfwB/QH2BP4B+wH6AvkBeQG5AgABTVgAAXoBugF6AvoC+QH6AfkC/gH8AbsB+wL8AfgBQwG6AfoB+QG58gABTQG9Av0C/gH5AfgB+QH7AfwF/QH7AfkB9QH7BP4B+gL5AXldAAFKAQABugH6AbkD+QH6AfwB+gF6AQAC/AH9AXcB/AG8AX4BTvEAAU0CfQH9AbwB/AH1AfcBvAG5A/kD+gP5AfoB/QP+AfsD+WEAAXoBAAG5A/kBewH8AUoBAAF8AfwBvAH6AvwBfPIAAU0D/QG5AfUB+QL6AfkE+gF5AXoBuwH4AvkB+wL+Af0D+QG5ZAABeQL5AQABuwMAAb0C+gH77wABSwJ7AwABugH8Af0B9wF8CfoBegGzAfoB+wH6Af0C/gF9A/kBeWUAAfkBSQYAA/qXAA==";function decodeSugiStamp(encoded,size){let r=atob(encoded),rgba=new Uint8ClampedArray(size*size*4);if(r.length%2)throw Error("Cedar stamp RLE length");let p=0;for(let j=0;j<r.length;j+=2){let count=r.charCodeAt(j),value=r.charCodeAt(j+1);if(!count||p+count*4>rgba.length)throw Error("Cedar stamp RLE run");let alpha=(value>>4)*17,light2=(value&15)*17;for(let i=0;i<count;i++,p+=4)rgba[p]=rgba[p+1]=255,rgba[p+2]=light2,rgba[p+3]=alpha}if(p!==rgba.length)throw Error("Cedar stamp RLE incomplete");return rgba}function paintBakedSugi(g){let c=document.createElement("canvas");c.width=c.height=384;let destination=c.getContext("2d"),image2=destination.createImageData(384,384);image2.data.set(decodeSugiStamp(SUGI_RLE,384)),destination.putImageData(image2,0,0),g.drawImage(c,0,0,512,512)}var BROAD_RLE="/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8A/wD/AP8AzQABQwNz/wB9AAFzA/MBQ/8AfAABcwPzAXP/AHwAAXMD8wFz/wB8AAFzA/MBc/8AfQAD8wGzFgABfAFM/wBlAATzEwABfAG8AvwBfP8AZQAE8xAAAXwBvAX8AXz/AGUABPMNAAFMAXwI/AF8/wBlAAFzA/MBQwoAAUwBvAr8AXz/AGUAAXMD8wFzCgABvAv8AXz/AGUAAXMD8wFzCQABfAz8AXz/AGUAAXMD8wFzCQAN/AF8/wBmAAPzAXMIAAG8DfwBTP8AZgAE8wcAAUwO/P8AZwAE8wcAAbwN/AG8HAACTQJ9Ab0B/f8ARQABswPzBgABTA78AXwbAAF9Bv3/AEUAAXMD8wYAAbwO/BoAAU0BvQf9/wBFAAFzA/MBcwQAAUwO/AG8GAABTQG9Cf3/ACsAAnoBShcAAXMD8wFzBAABvA78AUwIAAJ9Af0BfQsAAb0L/f8AKwABugT6AnoBShIAAUMD8wFzBAAO/AG8BQABTQF9Bf0BfQoAAb0E/QH4Bv0Bff8AKwABegj6AXoRAAPzAXMEAA78AUwEAAFNBP0C/AH9AX0JAAG9BP0B+Af9AX3/ACsAAXoK+gG6AUoOAAPzAbMEAA38AbwEAAFNAv0B/An7BQABvQT9AfsB9gf9/wAtAA36AUoMAATzAwABTA38AUwDAAFNDPsBewQAAU0E/QP7Bv0Bvf8ALQAO+gFKCwABswPzAwABfAv8AXwEAAFNDfsFAAF9A/0B+gH7Cf0BTf8ALAABug36AboLAAFzA/MDAAF8CfwBfAUAAX0N+wF7BQAD/QH6AfgK/QG9/wAsAAF6DvoBegoAAXMD8wFzAgABuQh8BgABvQH9DfsFAAF9A/0B9Qz9AU3/ACsAAUoP+gFKCQABcwTzArMBQw0AAb0B/Q37AUsFAAP9AfgN/QF9/wAsAAG6DvoBugkAAXMF8wGzDgAB/Q37AUsGAAL9AfUB+gX9Ab0H/QF9/wAsAAFKD/oBSgkAA/MBswLzAbMNAAH9DPsBuwcAAf0C+gX9AbsBegH8Bv0Bvf8ALQABug/6CQAD8wFzAQABswHzAbMBQwoAAX0B/Az7AX0FAAF7AQAB+gHzAfoD/QH8AfsC+gG7B/3/AC0AAUoP+gF6CAAD8wGzAgABswLzAUMJAAF9DPsB/QQAAUsBuwH7AUoB9QH9AfwB+wL8AvsC+gEAAb0G/f4AAnstAAG6D/oIAATzAwABswLzAUMIAAG8DPsBTQIAAUsBuwL7AbsB9QH5CPsBuwF8Ab0B/QG9BP3+AAF7AvsBuxoAAXoQAAFKD/oBugcAAXMD8wQAAUMC8wFDBwABvAv7AbwBAAF7AbsE+wH4AfUD+gj7Av0BAAFNAX0C/f4AAXsE+wFLGAAC+gG6AUoOAAG6D/oBSgYAAXMD8wUAAUMC8wFDBgABewf7AfwC/QH7AbwG+wH4AfUE+gn7AX0EAAFN/gABSwT7AbsYAAX6AXoBSgsAAUoP+gG6BgABcwPzBgABQwLzAbMFAAF7BPsC/AP9Ab0H+wH6AfUB+AT6CfsBe/8ABQAC+wT8AbwBfBUAB/oBegsAAboP+gYAAXMD8wFzBwABswHzAbMBTQMAAbwI/QFNAbsH+wL3BfoK+wFL/wAEAAL7BvwBvAFMEwAI+gG6CgABSg/6BgABQwPzAXMIAAH2AfMB9gP9AfsG/QG9AQABuwf7AfkB8wb6C/v/AAQAAvsI/AG8EgAK+gFKCQABeg76AXoGAAPzAXMIAAH9AfYB8wH2Av0B+wP9AX0BTQIAAbsI+wH1AfcH+gr7/wABAAF7AbsD+wn8AbwRAAF6CvoBSgkAAboN+gF6BgAD8wFzBwABTQL9AfsB8wH2AfgB+QP9Ab0CAAF7CPsB9wL1AfgF+gH7AfwJ+/8ABvsK/AG8EAABegv6CgABSgG6C/oBegYAA/MBcwcAAX0D/QH2AfMC9gT9Ab0BSwn7AfMB+AH6AfwC+wH6AfsB/AP9AfwH+wF7/QABewb7C/wBfA8AAXoB+gH7CfoBugsAAUoBugr6BgAE8wcAAX0D/QH7AvMB9gX9CfsC9QL6BvwG/QL8A3sBS/wAAUsH+wv8AbwPAAF6AfoE+wf6AXoMAAFKAboI+gYAAXMD8wcAAX0E/QH2AvMB9gP9AfwI+wH5AfMC+wH8Av0F/Ab9Ab3/AAEAAXsG+wF7DPwPAAF6AfoG+wb6EQADegG6AfoBRgUAAXMD8wcAAX0E/QH7AfMB9gHzAfYC/Qn7AfUB+AH9BP4H/AT9AU3/AAEABvsBuwEAAUwB/Ab7BPwPAAF6AfoI+wT6AXoVAAGzAUMDAAFzBPMHAAF9Bf0C9gH7AfMB9gH9CPsB+AHzA/4C/QH+CPwD/f8AAQABewb7AwABTAj7AvwBfA4AAUoB+gn7A/oBehYAAfMBcwGzBvMIAAX9AfsB8wL7AfMB9Qb7AfwB/QHzAfgD/gL9Af4I/AL9AX3/AAEABvsBSwQAAUwJ+xAAAboJ+wT6FQABQwGzA/MBswFzA/MBcwcABv0C9gH8AfoB8wH1BPsB/QH+AfcB8wT+Av0B/gn8Af3/AAIABPsBuwcAAXsI+wG7EAABuwj7BPoTAAFDAbMD8wGzAUMCAAPzAXMHAAF9Bf0B+wHzAfkB9QH5AfMB9QH8AX0BTgL+AfMB9gH4A/4D/Qn8AXz/AAIAA/sBSwgAAXsJ+wF7CQABfQUAAXsJ+wP6AXoQAAFzAbMD8wFzAUMEAAPzAXMJAAF9BP0B9wHzAfkB+wH5AfMB9QH7Ab4B/gH4AfMB+QH6BP4B/Qv8AUz/AAEAAfsBewgAAXwBvAH8CvsBSwgAAv0BvQF9AgABewn7A/oBeggAAX0C/QN9AXME8wFzBwAD8wFzCwABfQL9AfsC9QL7AfoB8wH1Av4B8wH2AfwB/QP+Af0M/AG8AQABSgF6AboBevoAAUsIAAFMAbwD/Ar7AbsIAAG9BP0BfQF7CvsC+gFKCQAD/QH4A/MB9gH4AU0IAAPzAXMMAAFNAbwB+wH5AfMB+gL9AfsB9gH+AfsB8wH7Av4B/QH+Af0I/AP9AfwC+wT6Abr/AAMAAUwF/Av7AUsHAAF9Bf0BvQr7AvoKAAH9AfgD8wH2AfsE/QF9BgABswLzAbMNAAF7AvsB+gHzAv0B/AH9AfgC9gP+DvwB+wf6/wABewFLAbwG/Av7AbsHAAFNBv0C/An7AfoIAAFDAXMD8wH4AfsH/QF9BQABcwPzDgAD+wH1AfYB/QH8Af0B+wHzAfgC/gH9DPwC+wj6AUoBfQG9AX37AAG7AvsH/Av7CAABvQb9AfwB/Qj7AboBSgF6AboD+gH4AfUD8wH4C/0FAAFzA/MOAAT7AfMB+QH7Af0B/gH7AfMC+wH1DPwK+gH8Av37AAFMBfsF/AG7CvsBewcAAX0J/Qf7BvoB9QLzAfUBuAEADP0BfQQAAXMD8w4ABPsB+QHzAfcB+AH9AfsD9Qr8Af0B/AH7CvoB/AL9+gABTAb7BPwBfAG7CvsBewgACv0E+wH6AfsE+gH4AvMB9QH4AfoBegEAAX0M/QQAAXMD8w4AAUsBuwP7AfkB8wH5A/sC9Qr8Av4B+wr6AfwC/fkAAUwB/Af7AvwBTAEAC/sBewgAAX0J/QP7AvoB+wHzAvoB9wLzAfgD+gFKAgAM/QF9AwABcwPzEAABSwG7AvsB+QHzBPsB9QH3CPwC/gH9C/oB/AH9AX37AAj7AUwCAAv7AbsEewUAAb0I/QFNAQABugH6AvsB9wH1AvMB9QH4BPoDAAF9C/0BfQQAA/MBQxEAAUsC+wH5AfUE+wH5B/wD/gH8C/oB/AH9AX37AAj7AUsBAAF7BfsD/Ar7AbsDAAj9AX0BegT6AfcC8wH3BfoBegQADP0EAAPzAXMSAAFLAvsB+QH1A/sG/AH9Af4B/QL+AfwL+gH8Af37AAF7CfsBAAFLBvsC/Av7AXsCAAFNB/0BfQF6A/oB9QLzAfgG+gFKBAABvQv9BAAD8wFzEwABewL7AfkB9QL7AfkB/AH3AfkB/AL+Av0C/gz6Af0BffsAAXsJ+wG7AQAG+wP8C/sDAAFNBv0BfQP6AfUC8wH4BvoBugUAAX0L/QF9AwAD8wFzFAABuwP7AfgB9gH9AfwB+QHzAfsB/AP9Av4M+gH9/AAL+wFLAXsF+wP8C/sBewMAAU0F/QF9AvoB9wLzAfcH+gFKBgAL/QF9AwAD8wFzFQAC+wL9AfgB+wL9AfoB9QL8Af0B/AH+Af0M+gF9/AAL+wF7AbsG+wL8DPsEAAFNBP0B+wP6AfMB9Qf6AXoHAAF9Cv0BTQMAAbMC8wFzFQABSwH7A/0B+wH4Av0B+AH1AfoC/AH9Af4M+v0AAfsE/Af7AfoG+wL8DPsBSwN7AfsB/AP9AfkC+gL1CPoJAAG9Cf0EAAFzAvMBcxYAAUsE/QH8AfgB+gH8AfUB8wL8Af0B/gz6/QABSwH7B/wD+wH6B/sC/BL7AfoB/QH3AfoB9wHzB/oBegsAAX0I/QQAAXMD8xcAAb0B/QT8AvsB/QH2AfkB/AG8Ab4K+gG6AUr+AAF7BfsB+QP7A/oH+wH8EfsB9QL4AfkB+AHzAfgF+gG6AUoNAAFNAb0G/QQAAXMD8xcAAX0J/QH7A/wB+wf6AboBSv8AAgAF+wL5AvsB+gH7AfoH+wL8DvsB+QH6A/0B9wH4AfkF+gFKEQABTQF9Ab0C/QF9BAABcwPzGAAL/QH5AfwB+wT6AfsBegFK/wAEAAF8AfwE+wH3AfkD+wL6BvsC/A37AfkB+gP9AfUB9wb6AfsBexUAAX0BtgMAAXME8xgAAb0K/QH6AfUB9wL7AfwBvAFMAQABfQP9Ab3/AAFMAvwD+wH5AfUB+QL7A/oF+wP8DPsB+QP9AvUB+wX6A/sWAAFDAnMG8xkAAU0BvQj9AfsB8wH3BPwG/QFN/wABAAP8Av0C+wH1AfkC+gH7AXoS+wH3AfUB/AL9AvUB/QL6B/sBuxUAAUMD8wGzAUMD8xsAAU0I/QHzBfwF/QG9/wACAAG9A/0E/AL1AvwBfAF6AfoQ+wH1AfsB/AH9AvUE/Qj7AUsSAAFDAbMC8wGzAUMCAAPzHQABvQb9AfYB9QP8Bf0Bvf8AAQABTQX9BfwB9QH3AvwBewP6B/sBuwT7AfcB+AH5AfsB+gHzAfcE/QH8CfsRAAGzAvMBswFDBAAD8wFDHQABfQX9AfYC9wL8Bf0B/AFM/gABfQb9AvwE+wH1AfkC/AH7BfoC+wG7AfsBSwP7AfcB+QH7AfUB/AL6AfwE/QH8CfsBew4AAXMD8wFzBgAD8wFzHQABTQG9BP0C9QH3AfkF/QP8Abz7AAFNAb0H/Qf8AfUB+gH8AfsG+gG7AQABRgH5BfsB+QHzA/0B/AP9AfwK+wF7DAABQwPzAXMIAAPzAXMgAAJ9Ab0B+QHzAfkB9wL9AvwB/QP8CvsBe/AAAU0I/Qn8AfUB+gH8AfsG+gEAAUsE+wH5AfUB9wH8A/0B/AL9AfwL+wF7CgABQwGzAvMBcwoAA/MBcyIAAUwB/AH1AfcB+gH1BPoN+/AAAU0J/QH7CfwB9QL8BvoBAAT7AfcB9QL7AfwD/QP8DPsBewgAAUMBswLzAbMBQwsAA/MBcyMAAbwC9wH6AvgF+gr7AUvwAAG9B/0BvQG8AvsI/AH1A/wG+gP7AfkB9wP7AfwB/QP8DvsBewcAAXMC8wGzAUMNAAFzAvMBcyMAAUwB/AH1AvoB9wH4A/oK+wG78AABvQf9Ab0CAAT7BfwB+AL6AfUH+gP7AfwX+wF7AgACfAG8AfcC8wGzAUMPAAFzAvMBcyUAAbYD+gH1AfgC+gP7AvoE+wG78gAEfQYAAXsC+wn8AfcF+gH4HPsBewF8AvwB+gH1AfMB9QG5EQABcwLzAXMmAAP6AfsB9wH8A/sD+gH7AvwB+wIAAUwBfPkAAUsB+wj8A/sC+gH4AfYB+AH5HPsB+gL8AfcC8wH3AfwBfBEAAXMC8wFzJgABugX6BPwD+wP8ArwB/AG8+QABfAn8A/sB9gH1AfYB+gH1AfcZ+wP8AfcC9QHzAfUB+gL8AUwRAAFzAvMBcxYAB3oBSggAAUMD+gH8AfcE/AH7AvoBSwFMAXwE/PgAAbwK/AT7AfcB9gHzAfUB+hn7AvwB9wH8A/MB+gP8EgABcwLzAbMUAAFKCPoKAAG1AvoI/AH6AbsG/PcAAbwM/AP9AfsB+AHzAfgN+wF7DPsC/AH6A/MB+gP8AXwSAAFzA/MSAAFKAboI+gG6CgABQwH3AfsI/AL7BvzwAAZ8DPwF/QH4AfMB+AH1A/sC/Af7AUsBAAz7AfwB+gPzAfUE/AFMEgABcwPzEAABSgG6CvoBegsAAbMB+gn8AfoG/O8AAX0BvA/8Bv0B+gH4Af0G/Af7AvwBfAF7B/sB/AP7AfUB8wH1AvME/AFMEwABcwPzDgABSgG6DPoBSgsAAUMB9wf8AvsH/O8AAX0P/Ab9AfgB8wH4Av0F/AX7BfwBvAFLBfsC/AL7AfwB9QH3AfUB8wH6A/wBvBUAA/MNAAFKDvoNAAH3EPzvAAF9Af0N/Ab9AfgB8wL6Av0F/AL7CfwBfAEAAXsD+wL8AvsC/AH6AfMB9QT8FgAD8w0ADvoBeg0AAXwP/AF87wABfQH9DfwB/QL8A/sB9wH6AfwB+gH9BfwC/QH7AvwC+wb8AUwCAAF7A/wC+wL8AvUC/AF8AUwXAAPzDAABug76AUoOAA/8AUzwAAH9DfwE+wH5AfUB/AH9AfsB+gH9A/wE/QP8AvsG/AG8AgABfAb8AfoB8wF3AXwaAAPzCwABSg76AboPAA78AUzxAAH9DPwB/QT8AfMB+gL9AvoI/QP8AfoI/AFMAXsBuwX7AvMBdxwAA/MLAA/6EQAB9wv8AfsEegFKMwABfAG8AvwBfLUAAX0B/Qr8Bf0B+AH6Av0B+wL6Bf0B/AT9AfsB+gn8AfkB9QH5A/sB+QHzAfkBSxwAA/MKAAFKDvoBehEAAXMBdwG8CfwB+wT6AUoxAAFMAbwE/AF8tgAB/Qj8AfsB/Aj9AfsD+gH8Cf0C+wf8AfsB/AHzAfkD+wH5AfMB9QH7HQAD8woAAXoN+gG6EwAB8wFDAUwD/Ab7BPopAAFLBXsBSwIAAbwF/AF8rwABfQP9Ab0BfQFNAb0B/Qb8AvsB/Ab9AfwB+wT6AfsH/QL6Af0B+wf8AfsB+AH5BPsC9QL7HQAD8woADvoBShMAAXMBuQP8AfsJ+gF6JwABSwG7BvsBSwEAAXwG/AFMsAAJ/QX8AvsG/QH8AfsF+gFNBP0B/AH6AvsB8wH4A/wB+wL8A/sB/AT7AvUD+x0AA/MJAAFKDfoBShQAAUMB+AL8AfsK+gFKJgABuwj7AgABvAb8sQABfQr9A/wC+wP9AfgC/AL7BPoBSgEAAU0F/QL7AfoB8wX8AfoB9wL7AfwD+wH3AfMD+wG7HQAD8wJzBwABegz6AUoWAAG5AfoB+Ar6AbomAAG7CfsCAAb8AbyyAAf9Ab0BfQP9AfwD+wH1AfMB+QL7BfoBugIAAUoBuwf9AfUB8wP8AfoB8wP7AfwC+wH5AfMB+QP7AUsdAAfzAXMBQwIAAXMDegG6BfoBugJ6AUoXAAF8DPoBSiUAAXsJ+wG7AgAG/AF8AgABcwJDrQABfQf9AU0DAAT7AfMB9QL7BvoCSgG6A/oB/Ab9AvUB/AH5AfMB+QL7AfwD+gHzAfkD+wG7HgAD8wFzB/MBswFDIwABewL6AvwD+wT6AXomAAG7CfsBewIABvwBtgFDAbOwAAFNBv0B/AG7AUsBAAG6A/sC9QL7B/oBugf6BfwB9wHzAfoC9QP7AvwB9QHzAfoB/AP7AXseAAPzAwACcwbzAnMgAAF6AfsJ/AH7AXwlAAFLCvsDAAG8AfwB+gH4AXMBQwIAAUMBeAV9ngABTQJ9Ab0G/QFNAgABvQX9CPsB9QH7E/oD+wH5AvMB9QX7AfkB8wH5AvwC+wG7HwAD8wYAAUMBcwGzBfMBswFzAUMcAAH7DfwBfAUAAUsdAAF7CfsBewIAAUMBswFzAUMGAAF9Bv0BvQF9mwABTQn9Ab0CAAFNBf0B/Aj7FPoE+wL1BvsB+QX7AXsgAAPzCgABQwFzAbMF8wGzAXMFAAJ8AvwPAAF6DvwDAAFLAbsG+wF7GAABuwn7A3MBQwkAAX0I/QG9mwABvQn9Ab0CAAFNBP0B/Ar7BPoCugz6A/sC9QH8C/sBSyEAAbMC8wFDDQABQwFzBvMBtgH4BfwPAAF8DfwBfAEAAUsBuwj7AXsSAAJNBAAH+wH5AfcBtgFDDAABTQr9AU2aAAr9AU0CAAFNAb0D/QT7AfUB9wX7AboCegEADfoC+wL1AfsB/An7AbsjAAFzAvMBcxEAAnMG8wH4AfoB/A8ADvwBvAEACvsBexAAAUwBfAH9AX0EAAX7AfkB9QH3AfsBSw4AC/2aAAFNCf0BvQQAAU0BfQG8AfsB+QH7AvUH+wIAAXoN+gH7AvUL+wH8AUwjAAFzAvMBcxIAAXwC/AL4BfMCcwwAAXwP/AG7CvsBewoAAUwBvAX8Av0BfQQAA/sB9wH1AfcC+QH7AXwD/AG8AXwBTAgAC/0BfZoAAX0J/QFNAwABSwT7AfMB9Qj7AXsBAA36AfsC9Qz8AUwkAAFzAvMBcxEAAbwG/AH6AfUG8wFzAUMIAAF8AvwB+wv8DPsBewkAAXwH/AL9AX0DAAFDAbgB9QGzAXcBewFLAQABfAj8AUwHAAF9C/2bAAG9CP0BfQMAAXsD+wL1CfsBuwFKDfoB9wH1DPwBfCUAAXMC8wFzEAABvAv8AfoB9wH1BPMBcwYAAXwB+wP6AfsF/AP9AXsM+wF7BwABTAG8B/wD/QFNAgABcwHzAXMBQwUAAXwI/AG8CAAL/QFNmwABvQf9AX0DAAG7AfsB/AH6AfgD/Aj7AbsM+gH5AfUB+wr8AbwBTCYAAXMC8wFzDgABfBH8AfoB9wPzAbYBTAMAAXwB+gL7BfwF/Q37BwABTAn8A/0BAAFzAfMBcwkACfwBfAcAAX0K/QF9kwAB+gG6AXoBSgQAAU0H/QG9AgABfAH7AfkB+Af9AfwG+wv6AfkB9QT7BvwB+wG7KAABcwLzAXMMAAFMAbwV/AH3A/MB9QF8AQABtgH6BfwG/Q77BgABTAb8Bv0BtgHzAXMLAAr8CAABvQn9AX2TAAX6AUoDAAF8BvsB/AF7AQAC/AH3AfoJ/QH8BPsK+gH5AbMH+wP8AvsBSygAAXMC8wFzCwABfBn8AfcD8wH1AbYEfAG9Bv0B/A37AbsFAAG8BvwF/QH4AfMBcw0AAUwJ/AF8CQABfQf9AX2TAAF6BfoDAAr7BvwJ/QH8AvsJ+gH3AfMBQwn7AfwB+wG7KQABcwLzAXMKAAF8HPwB9wPzAXMBQwMAAX0F/Q77AUsFAAf8A/0B+gL1AXMPAAG8CfwLAAG9Bf0BfZMAAXoF+gG6AQABewj7AvUH/An9A/sG+gH5AfUB8wFDAXwJ+wG7AUsqAAFzAvMBcwkAAUwR/AF8DPwB+gTzAbMBQwIAAU0BvQP9DvsFAAF8B/wC/QH1AfMB+gL9BPwBvAF8CgABvAj8AXwLAAFNBP0BfZMAAXoG+gFKCPsB+QHzAfkI/Aj9AfoC+wb6AfUB8wFDAQABfAn7AUwrAAFzAvMBQwkAAbwQ/AG8AXwN/AH6BfMBswFDAgABvQH9AfwN+wF7BAABTQj8AfgB8wH4BP0G/AG8CQABTAj8AXwNAAFNAX0B/ZUAB/oH+wL3AvsJ/Af9AfwC+wX6AfkB8wFDAgABfAf7AbwtAAFzAvMJAAFMEfwCfA78AfoB9QHzAXgBcwLzAbMBQwEAAb0B/A37AUsDAAG9Af0B/Ab7AfMB9gH7Bf4H/AFMCQABTAj8pQABugX6DPsK/Af9AvsF+gH1AXcBAAFNAb0G/AG8AUwuAAFzAvMJAAG8EfwCABD8AfUB8wFDAQABcwLzAbMBQw37AbsCAAFKCfoB9wH7Bv4B/Qj8CwACfAG8BPymAAX6DfsL/AX9AvsE+gH1AfkBegG9Bv0BvAFMMAABcwLzCAABfBL8AgABfBD8AbMB8wFzAgABcwGzAfMB9wH5C/sBewEAAUoK+gH9B/4BTgj8AXwQAAJMpgABegG6AfoO+wv8Bf0B+wT6AfUB+QH6Ab0I/TEAAXMC8wgAAXwR/AF8AwAQ/AF8AXMB8wH1BPsB+QLzCvsBAAG6CvoB+wj+AQABvAj8uwAM+wL5DPwB/QH8AfsB/AH7A/oC9wL6Cf0xAAFzAvMIABH8AbwEAAF8EPwBAAF3AfMB9QL5AfYM+wF7AUoL+gH9B/4BfgEAAUwBvAf8ugABewz7AfcB+wz8Av0D+wL6AfkB9QP6Cf0xAAFzAvMIABH8BgAQ/AF8AUsB+QH1AfMB9Qb7AfcB+QH3AnsDAAG6CvoB/Aj+BAABTAG8Bfy4AAFDAXMBuAv7AfkC+wz8Av0C/AH4AfoB9wH1BPoJ/TEAAXMC8wcAAXwQ/AFMBQABTBD8AbwBAAL7AfcB8wH1BvsB9wLzAXMBQwFLAXoK+gH7AvwE/QL+AfwBfAUAAUwBvAL8AbyxAAFNAX0BvQL9AX0BuQFzAQABuw/7C/wE+gH2AfcB8wH3BPoI/QG9MQABcwLzBwABfA/8AXwFAAFMEvwBTAP7AfkB8wH1AfkF+wH9AfgC8wH1CvoB+wH+Af0F/AL9A/wBfAYAAkywAAFNBv0BvQEAAbsR+wr8AfsE+gHzAfUE+gH8CP0BfTEAAXMC8wFDBgABvA38AbwBfAYAAXwS/AF8AbsE+wH1AfMB+QT7A/0B+gH1CfoB/AP+BP0H/AFMtwABvQb9AU0BABL7AbsJ/AT6AfUB8wH5BPoJ/QF9MQABcwPzAbMBQwMAAXMBugG8CPwBvAF8AUwJAAF8EvwBfAF7BfsB+QHzAfUD+wX9B/oB+wL9CP4B/QX8Aby2AAG9Bv0BvQEAAXsV+wf8A/oB+QHzAfcE+gH8Cf0yAAbzAbMBQwKzFgAT/AF8AXsG+wH5AvUB+QH7Bf0G+gH7Av0BvQf+Af0H/AFMtAABTQb9Ab0CABb7B/wD+gHzAfUF+gn9Ab0yAAPzAQABcwTzAXMWABP8AXwBAAj7AfYB8wH5AfwE/QX6AfUB+wH9Ab0BAAX+Av0I/AG8tAAG/QG9AwAX+wX8AfsC+gH1AfMF+gFKCf0BfR4AAn0BTREAA/MDAAFDAbMD8wFzFAAH/AL7CvwBfAEAAXsI+wH6AvUE/QL6AvsB/QH4AfMB9gEAAUMBtwJ+AQABvAv8AbyyAAFNBf0BvQQABvsCuw77AvoB+wP8AfsB+gH5AfMB+QP6AXoBSgEAB/0BvQFNHwAF/QF9AU0NAAPzBQABQwGzA/MBcxIAB/wB+wH6AfsJ/AF8AgAI+wL9AfgB8wH6Af0B9wH8Bf0BugOzBAABTAz8AUyxAAF9A/0BvQF9BAABewH7A3sDAAFLDvsF+gH7AfkB+gHzAfUB+gG6AXoEAAb9AX0hAAf9Ab0BTQsAA/MIAAFzA/MBcxAAB/wB+wL6AbwBfAf8AXwCAAF7B/sD/QH6AfUB8wH4B/0B+wH1AfMBcwQAAbwM/LEAAU0BfREADvsBTgF+BP4D9gF+BwABfQL9Ab0BfQgAAX4BThkACv0BTQkAA/MKAAFzA/MBswFDDQABfAb8AfsC+gFMAgABfAX8AXwCAAFLB/sF/QH6AfMB+Af9AfsB+AHzAbMDAA38EAABSgZ6AUqsAAG7DfsG/gL2Af4BfgcAAU0BfQsAA/4BfgFOFgAL/QG9CAAD8wwAAUMBswLzAbMBQwsAAbsG/AP6BQABTAG8AvwBfAMAAUsCewT7B/0B+AH1AfoG/QL6AfUB8wFDAXwN/AF8DQABSgG6B/oBeqwAAUwBuwz7Bf4B+wHzAfsB/gF+EwABfgb+AU4UAA39BwAD8w4AAUMBswLzAbMBQwkAAfoF/AH7AvoBSggAAnwIAAFLAbsB/Af9AfoC9QX9AfwC+gH4AfMB+g38AXwMAAG6CfoBeqsAAXwB/AG8AbsL+wT+AfsB8wH7A/4TAAG+B/4BvgFOEgABvQz9AU0GAALzAXMQAAFDAXMC8wGzAXMFegEAAUoB+gH7BPwB+wH6AUoEAAR9AU0LAAF7AfsJ/QH6AfMB+gT9AfsC+gF6DfwCfAsAAboK+qwAAXwC/AG8AXsK+wH8Av4B+wHzAfgD/gG+EwAK/gF+EQABTQz9AX0GAALzAXMTAAG1A/MB9wT6AboB+gH7BPwB+gFKAgABTQG9B/0BfQkAAXsB+wH8Cv0C9QT9AfsC+gf8AXwF/AF8CwABugv6qwAB+gT8AbwBAAF7CPsB+gH7AfwC9gT+AX4SAAFOC/4BvhEAAX0L/QF9BgAC8wFzEwABegH6AfcB9QLzAfcF+gL8AfsBugFKAgABTQn9CwAC+wv9AfoB9gH4Af0E/gb8AXwBAAFMBPwBfAoAAboM+qsAAfoF/AG8AQABegb7A/oB9QHzBf4BThIAAX4F/gH9Bv4BvhEAAb0K/QG9BgAC8wFzEwABSgP6AfkB9QHzAfUB9wP6AfYC+gMAAU0K/QkAAUoBugH7AfoB/Aj9AX0BAAFKAb4B+wH2AfsD/gX8AfgBQwMAAbwC/AF8CQABSg36AQABfQG9BH2kAAH6B/wBTAb6AfUB+AL1AfsF/hMABv4B/QH8Af0F/gG+EAABTQr9AX0GAALzAXMUAAX6AfkC8wH1AfkB9QH5AvoBegEAAU0K/QF9CAABugL6A/sB/Af9AX0CAAF+Av4B+AH2AfsB/gH6A/0BAAFDArMDAAFMAfwBfAkAAboL+gL8CP0BvaIAAXoH/AF8BvoB+AHzAfgB+gH8BP4BfhMAB/4D/AH9BP4BfhAAAb0J/QF9BgAC8wFzFAAH+gTzBPoBAAF9Cv0BfQcAAboC+gH2AfUB+AL6AfsB+gP7AfwB+gMAAU4E/gH4AfYE/gG+AgABswHzAUMDAAFMCQAK+gH8Af0B+wn9owABegH7BvwB+wb6AfUB+AH3AfoB/AP+Ab4UAAF+Bv4C/AL9BP4BfhEACf0BfQUAAXMC8wFzFAAH+gH5A/MB9QH5AvoBSgv9AwABTAX8AfsB+AHzAfgC+gL7A/oB+wH8AfsBTAMABv4C+AP+AU4CAAFDAvMBQwoAAXoI+gH8Av0B/AH7CP0BTaMAAXoB+gf8BfoB9QP4AfoB/AP+AU4UAAFOBv4B/AH9Bv4BvhEAAU0BvQf9AX0FAAFzAvMBcxQAAboH+gH3AfMC9QHzAvoBuwr9AX0BAAFMAbwG/AH5AfMB+AP6AvsD+gL8AfsB/AG8AgABTgb+AfsB9gH7Af4BfgQAAbMB8wFDCQABegf6AfwC/QH8AfoB/Af9Ab2kAAFKAfoC+wX8A/oB+AH1AfgB+gH4AvoC/gG+AU4WAAb+AfwB/Qf+FAABfQX9BgABswLzAXMVAAj6AvUF+gr9AQABTAj8AvUE+gH7A/oB+wL8AfsD/AIAAU4H/gH7AfgB+wUAAUMB8wF3A3sFAAf6AfsC/QH8AvoG/QH8AfumAAF6AvoB+wP8AfsC+gH4AfMB+AX6AfwB/RgAAX4F/gL8B/4YAAFNAX0BQwIAAXMBswTzFgABSg76AfcB+wf9AX0BTAf8AfoB8wH1BfoB+wP6AfsB/AH7BPwBfAIAAU4I/gH7AbcBQwQAAfsC9QX7AXsBAAf6A/0C+gH8Bf0B+wL6pQACcwH5A/oC+wG7AXoB+QH1AfgI+gG6AUoWAAFOBf4C/Af+AU4ZAAKzBPMBswLzFwABug36AfkB8wH2AfsF/QFMB/wB+AHzAfUG+gH7AvoD/AH7BfwDAAG+CP4BfgFzAbMDAAL7AfcB8wH5BfsG+gH8Av0B+wL6AfwE/QH7A/qnAAGzAXMB9wH5AfoB/AH6AvgB/Qv6AUoWAAX+Af0I/gFOFgABcwGzBPMBcwFDAQABcwLzGAABeg76AfYB8wH4A/0BvQj8AfUB8wH7B/oB+wP8AfsG/AFMAwAI/gG+AQABswG4AUMBAAP7AfkB9QH3BPsG+gH9AfwB+wP6BP0B/AT6AXqeAAFKAXoC+gN6AbgBQwIAAbkC/QH4AfoC/QH7C/oBehUAAX4N/gFMEwABQwGzBPMBcwFDBAABcwLzGgABegv6AfsB/QH7AvMB+wF9Ab0H/AH1AfMB9gH3AvsE+gX8AfsG/AG8AwABTgj+AQABegL6AfYB+AH6A/sB9wH1AfkC+wX6AfsB/QL6AfsB/AT9AfsF+gFKnAABegn6AgABvQH9AfoB+AT9AfsM+hYADf4B/BAAAUMBcwTzAXMBQwcAAXMC8xwAA3oD+gH5AfcB+QP7AbsBTQFzAfMBswH6BvwB9QHzAfYB+gL7AvoD+w38AUwEAAFOAb4F/gEAAXoH+gL7AfcB8wH1AfcE+wF6AbwC/Ab9AfsG+psAAUoBugr6AQABfQH9AfgB+gX9AfoB+Av6AXoVAAG+DP4B/AG8DAABQwFzA/MBswFzAUMKAAFzAvMhAAF7AfsC9QT7AbsBAAFDAvMB9QT8AfoB8wH1AfwBAAF7BvsN/AG8BgABTgF+A/4BfgG6CPoC+wH3AvME+wF7CP0I+poAAUoM+gFNAf0B9QH6Bv0B+wHzAfUBdwF6AboH+gF6FgABTgG+Cv4C/AkAAUMBcwPzAbMBcw4AAbMC8yEAAXsC+wL1BPsBuwEAAb0B+gH1AfMB+AH9AfoB8wH1AfwBvQH+AfwG+w78CQABTgJ+CvoC+wH5AfMB9QP7AbsH/QH7B/oBepoADfoBvQH6CP0B+wH6AXcCswG5AfUF/QL8AU0XAAF+Bf4B/QL8B/sBuwJ7AXcD8wGzAXMRAALzAbMhAAF7AvsB+QHzAfkE+wF7A/0B+gHzAfUC8wH6AfwC/gH8B/sN/AwACvoD+wH5AfMB9QH5AfsB+gL9Ab0DfQFKCPoBegYACnwBTIkAC/oB+wv9AbwBSgIAAUMBswHzAfoB/Aj9Ab0BTQ8AAUoEegEAAn4C/gH8CfsB9wH1AvMB9QH3AUMTAALzAXMhAAFLA/sB+QHzAfkE+wX9AfUB8wH4AfwB/QL+BfsE+gv8AbwMAAv6A/sB+QLzAfUB+QG7BQABugf6AboGAAG8CvyKAAr6AfsM/QF9BAABfQH6AfMB9QH4AfsB+gH8Bv0BvQF9CgABegj6AboCAAFLA/sB+QT7AfcC8wH1AfcC+wF7FAAC8wFzIgAE+wH5AfME+wT9AvwB+gHzAfUC/QX7A/oD+wr8AXwMAAv6BPsB+QLzAfkB+wF7BAAH+gG6BgABfAr8AbyKAAn6AfwN/QF9BQAB/AH6AfcB8wH3AfoJ/QG9CgAJ+gFKAQABuwP7AfcB9QH7AfcD8wH5BPsBexQAAvMBcyIAAUsBuwP7AvkD+wH8B/0C9QH4AfYB/gv7AXwH/AF8DAABugr6BfsB+QLzAfcB+wMAAXoF+gG6AUoGAAFMC/wBfIkAAXoI+gH8Dv0BfQUAAf0B/AH6AfgC9QL9AfsH/QK9CAABSgn6AQAF+wXzAfkF+wJ7EwAC8wFzJQABewX7AvwI/QH4AfMB+gH9AfwK+wF7AQABTAJ8AbwC/A4AAboJ+gb7AfkC8wH1AbwCfQG6A/oBugFKCAABvAv8iwAI+g/9AX0FAAP9AfsB+ALzAfkB+gr9AU0HAAG6CPoE+wH3AvMB9wH1AfMB+Qz7AnsNAALzAXMnAAF7BPsB/An9AfoC9QH9CvsBexYAAboI+gf7AfkC9QHzAvoB+wH8Ab0BfQkAAUwL/AFMiwAH+gG6D/0BfQUAAX0D/QH2Af0B+AHzAfcB+wr9Ab0GAAFKCPoC+wH3AvMB9wH7AfUB8wH3D/sBuwFLCgABQwLzAUMoAAL8AfUB9wH8C/0C9QH6CvsQAAF9Af0FAAFKB/oI+wH6AfUB+gL1AfoD/QG9CAABvAr8AbyMAAb6AboBAA/9AX0DAAJ9Ab0G/QH7AfMB9gv9Ab0GAAG6B/oB+wLzAfcC+wH5AfMB9RL7AUsJAAFzAvMoAAFMA/wB+gT9AfwI/QH6AfMB+An7AUsNAAF9A/0HAAF6BfoI+wH8AfoB9QH8AfgB8wH4A/0BfQcAC/yNAAX6AUoBAAFND/0BfQIAAb0K/QH7AfYB8wH7C/0BTQUABfoC9wH7AfcD+wH5AfMB9RT7AXsIAAFzAvMoAAF8BPwG/QH8CP0B9gH3CPsBuwsAAX0F/QMAAUwBfAFMAwABSgH7AvoI+wH8Af0B+gH1Av0B9QHzAfoC/QFNBgAK/AFMjQABugL6AXoDAAF9D/0BAAFNDv0B9gHzAfsK/QG9BQABSgL6AfcC8wH5BfsB9wH1FvsIAAFzAvMoAAF8BPwG/QL8B/0BvQFzAfMBQwR7A/sJAAG9Av0B/AT9BfwFAAFLCvsB/AH9AfwB+gH1Av0B+gL1Av0BTQUACfwBTI4AAkoFAA/9AX0BvQj9Ab0H/QH2AfMB+gr9AU0FAAH3AfMB9QH4Afoe+wFLBwABcwLzKAABfAT8B/0C/Ab9Ab0BAAFDAbMBcw4AAU0C/QL8A/0F/AFMBgABSwF7CfsD/AH6AfUD/QH4AfMB+AH9AU0EAAj8AUyWABn9Ak0BvQb9AfYB8wH6BP0C/AH7AvoBuwJ6AUoBcwHzAbMBdwP6HvsBewcAAXMC8ygAAXwE/Aj9AvwG/QMAArMNAAG9Af0D/AP9BPwBvAoAAXsBuwb7AfwC+wH9AfoB+AP9AfoC9wH8AnoCAAb8AbwBTAoAAUsEe4cAAX0Z/QMAAU0BvQT9AfsB9QHzAfsC/Qj6AfcB8wGzAUMDAAF7IPsHAAGzAfMBcygAAUwF/Aj9AvwF/QFNAwABQwHzAUMKAAFNAf0E/AP9BPwCfAH8CwACewb7A/0B+AP9AfoB+AL1AfgB+gG5AbsEfAFMCgABuwX7AbuHAAF9DP0BvQv9AX0EAAH9AX0F/QLzAfsB/Qb6AfUB8wH1AfgEAAF7EPsBuxD7AUsGAALzAXMpAAf8Bv0C/AX9AX0EAAFDAfUBcwkAAb0E/AT9B/wPAAFLAnsB+wT9AfgC/QH8A/oB9wHzAfcB+gG6DQABuwb7AUuHAAr9Ab0BfQH+DP0DAAFNAb0H/QH7AvMB+wT6AfgB8wH1AfgB+gF6AgABexD7AbsBSwEAAbsP+wF7BgAC8wFzKQABvAj8Bf0B/AX9Ab0EAAF6AfoBtQGzCAAB/QT8A/0I/BIAAU0BvQT9AfgB/QH8BfoC9wL6AUoKAAFLBvsBu4gAB30BTQMAAU4B/gX9Af4F/QFNAgABfQj9AgAB+QLzA/oB9QHzAfgD+gIAAbsQ+wG7BAABuw77AXsGAALzAXMpAAFMCvwD/QL8Bf0EAAF6AvoBdwGzAUMFAAF9Af0D/AP9CfwUAAFNBP0B+Av6AXoJAAF7BvuUAAF+Af4K/QG9AQABTQG9Bf0B+AP9AU0BugH6AfgB8wH1AfgB8wH3BPoB/AFNAXsQ+wG7BQABSw77AXsGAALzAXMqAAFMAbwK/AL9AfwF/QQABPoBSgGzAXMEAAF9A/wE/Qn8FwABfQG9Af0C9QL6AfwH+gFzAUMHAAF7BPsBuwFLjgAB+wG7AXsBSwIAAX4B/gn9Ab0BAAG9CP0B+gP9A/oB9QHzAfUB+AT6AfsB/QF9BfsB9Qr7AUsHAAG7DfsBewYAAvMtAAFMAbwM/AG8Ab0CfQFNAwAE+gG6AQABcwGzAwABfQP8A/0K/BoAAX0BswH5AfoB/Af6AUMB9AG5A3wBTAIAAXsD+wG7kAABuwT7AXsBfgH+Cf0BTgEABP0F/AH1AfoC/AH7AfoB+AHzAfcF+gH7Av0B/AT7AvUK+wF7CAAN+wF7BQABcwLzMAABvAz8AbwFAAX6AboBAAFDAbMCAAF9A/wB/Qv8AbwbAAF8AfgC/gL8AfsE+gF6AXwG/AF8AXsC+wF7kQABewX7AfwB/gj9Af4BfgEAAv0C/AX7A/oC/AL1AfgF+gH7A/0C+wL8AvUM+wFLBwABSwz7AXsFAAFzAvMwAAFMDfwBTAQABvoBSgEAAXMB8wFzAbYB/AF8AX0BfAFMCvwBfBsAAX4B/QH3Af0E/gH9AfsB+gF6AQAI/JQAAUsF+wH8Af4H/QP+AXoJ+gL9AfgB+gH8B/oBugMAAbwD+wH5AfcO+wFLCAABewG7CfsBewUAAXMC8zEADfwBfAQAAboG+gIAAbMB8wFzBQAJ/AG8HAABfgH+AfwB9wT6AfwC+gF6AQAI/AJDkwAF+wH8Af4F/QT+Af0K+gP9AfgC/AH7BPoBugIAAUwC/BT7CgABSwF7B/sBewQAAbMC8wGzMQABvA38BQABugX6AXoCAAGzAfMEAAF8CPwBvB0ABP4B9wb6AfsBfgG8B/wCAAFzAkOQAAF7BPsC/gP9AfsB/AT+AfsK+gH9AfoB+AH8AfgC/AH7AvoBugIAAbwC/BX7AbsQAAJ7AbYBQwEAAUME8wFzMgABvAz8AXwFAAG6BfoCAAFDAfMBswFDAgABfAf8AbweAAX+AfcB/AX6Af4Bvgf8AUwEAAFzAkOOAAG7A/sB/AH+Af0B/AL7AfwE/gL6Af0E/AT6AfgE/AH1AvwB+gG6AQABTAT8FvsBexIAArMF8wFzMwABvAv8AbwGAAG6BPoBSgIAAUMC8wFDAgAG/AG8HwAG/gH7Af4E/AL+AX0BvAX8AXwGAAGzAXMBQ4YABnwBvAT7Af0B/gH8A/sD/gH8AvoF/QL8AfoB+wH8AfsD/AH6AfgB/AG8AQABTAT8AfcB+QL8FPsRAAFDAbMC8wGzAQAC8wFzNAABvAv8BwABSgP6AXoDAAFzAvMBQwEABfwBvB8AAX4P/gEAAXwE/AgAAf0CfQG6AX2DAAG8CfwB+wH8Av4D+wH9Av4B/AL6A/wC+gH3AvoB+wH8AfsE/AL6AfwBvAT8AfUB+AT8E/sBuw8AAXMD8wFDAgAC8wFzNQABvAr8CQABegG6AXoEAAGzAfMBswFDAXwD/AF8CAADfRUAAX4P/gG+AgABfAL8CAABfQX9AX0BTYAAAUwM/AH9A/sB/AL+AfsF+gH4AfUB+AL6CPwB9QH6BPwB9QH6BfwU+wFLDAABQwGzAvMBswQAAvM3AAG8BfwBvAF8AbwB/BEAAfMBswG4AbkC/AF7BQABTQG9BP0BfRUAAX4Q/gFODAABfQf9AU2AAA38A/sB/AL+BfoC9QP6AfsI/AH6AfgC/AH6AfUB+gb8FPsBuwsAAXMD8wFDBAABQwLzOAABvAT8AXwUAAFDAfMB9QL5A/sBuwFLAQABTQb9AU0VAAF+EP4BfgwAAX0H/QG9gAABTAj8A/sB/AP7AbwCfgP6AvUB+AP6AboBSgT8AvsC+gH8AfoB9QL7AfkB+wb8AXwG+wH8DfsKAAGzAvMBswYAAXMC8zkAAbwD/BYAAXcB8wH3AfkB9QT7AUsBvQX9Ab0WAAF+EP4BvgwAAX0I/QF9gQABvAf8BvsBewEAAXsC+gH4AfUB+AP6AboCAAFMAbwB+wX6AvwB+gH3BfsD/AF8AQABewT7AfwC/gH9AfwK+wgAAUMD8wFDBwABcwLzOgABTAL8FwAB+QHzAvkB8wH5AvsB/Ab9CQACfAH8AUwLABH+DQAJ/YIAAbwI/AT7AbsC+wL6AfgE+gG6BAABugX6AfkB+wL8AfUB+QX7AfwBTAMABPsF/gH9AfwI+wcAAbMC8wFzCQABcwHzAXM7AAFMAbwXAAH7AfkB8wH5AfsB9wL7Af0B/AT9AX0HAAFMBPwMABH+AU4MAAG9CP0BfYIAAbwJ/AEAAXsB+QL7AfgG+gMAAUoH+gH5AfUD+wH1AfkG+wG7AgABSwG7AvsH/gH9B/sFAAFDAvMBswFDCgABcwHzAXMPAAFLAnsBuwP7Ans8AAF7AfsB+QHzAvsC/AH9AfwB+wL9Ab0HAAG8BfwMABH+AX4MAAF9Cf2DAAG8CPwBSwH7AfkD9QH3BPoBuwMAB/oC9wT7AfkB9Qf7AXsDAAF7AfsI/gH9BvsBewMAAbMC8wFzDAAC8wFzDgABuwr7AbsBewFLOQABuwH7AvUC/AH3Af0B/AL7Ab0GAAFMAbwF/AG8DQABfg/+DgABfQj9fQABfQL9AX0BTQIAAXwH/AG7AfsB+QL3AfMB+QT7AUsCAAFKAnoB+gP7AfcB+Qb7AfkB9Qb7AbsEAAFLCf4C+wL8AvsB/AH9AfsB9gHzAbMBQw0AAvMBcwwAAUsP+wG7OAABSwL7AvUC/AL9AvsBuwFMBAABfAf8AXwOAAFOAb4N/g8AAU0H/X0AAX0E/QG9AgABTAG8BfwB+wH5AfUB+QHzAfUE+wG7BQABewL7AfkB9wn7AfUB+Qb7BQABvgb+Af0C+wH8BP0B9gH4AvMB+A8AAvMMAAF7EPsBSzkAAUsC+wH1AfcB+wL8A/sB/AMACfwBTBAAAU4L/gF+EQABfQX9fQABfQX9Ab0DAAFMAbwD/AH5AfUB+wL1BfsBewUAAbsB+wL5C/sB8wb7AXsEAAF+Bf4B/QT7BP0B9gLzAfgB/Q8AAvMLAAF7EPsBuzwAAbwB/AH1AfMF+wH8AXwBAAF8CPwBvBMAAb4J/gFOEgABTQG9Av0BfX0AAX0G/QFNBAABewH7AfkB9QH7AvUF+wG7BgAB+wH1AfcM+wH3AfUC+wL8AfsBuwUABf4D/AL7A/0B9gPzAv0OAAFzAvMLABH7PQABTAL8AvUF+wH8AQAJ/AF8FAABTgj+FgACfX0AAU0G/QG9AgABewL7AfcB+QL1AfMB+QT7AXsGAAF3AfkB9Qj7AfwE/QH5AfUB9wH7B/0BvQF9Ab0I/gH7AfYB/QH2A/MB+wL9DgABcwLzCgABexD7AUs+AAP8AfkB9QT7AfwBvAj8AbwXAAF+Bf4BfpYAB/0BuwP7AfUB+QH7AfcB8wH5A/sBuwFLAQABewX7AfkI+wH8Bv0C+wHzAfkM/Qf+AfgC8wH4AfMB9gP9DgABcwHzAXMKABD7Abs/AAF8A/wB+QH1A/sJ/AG8AUMZAAFOAX4C/gF+lgABvQb9AfwC+wH3AfkB+wH5AfUE+wF7AUsBuw/7CP0C+wH5AfUN/QX+AfsC8wH7AfgB8wH7A/0OAAFzAfMBcwkAAXsP+wG7QAABTAT8AvkB+wn8Af0BfQFDHAABTpcAAU0H/QH7AfcI+wEAAUsQ+wn9A/sB9Q79A/4B+wLzAfsB/QHzAfgE/Q4AAvMBcwkAD/sBu0IABfwD+wX8A/0BvbcAAU0F/QH4AfUC+wH5AfcF+wEAD/sBuwFLCP0B/AT7Dv0C/gH7AfMB9gL9AfYB8wX9DgAC8wFDCQAO+wG7JQABSwF7HAABfAX8AvsE/AT9AXiuAAV+BQABTQG9Av0B+gH4A/sB9QH5BPsBewG7DfsBuwIAAX0I/QH8BPsP/QH2AfMB9gH+Af0B+gHzAfsF/Q4AAvMJAAF7DvsBSyAAAnsE+wG7HQAG/AH7BfwB+gH9AX0B+wG7AXusAAb+AU4FAAF9AboB9wH9AvsB9QH5BfsBSw37AUsDAAF9CP0F+wH8Df0B+AHzAfUC/AP1Bf0BvQ4AAvMJAAF7DfsBSx8AAXsH+wF7HQAN/AFNAQAE+wFLqgABvgb+BAABegG4AfgC+wH5AfUB9wb7AXsM+wFLBAABfQf9AfwG+wH8DP0B+AH6A/wB9wHzAfoF/QF9DQABcwLzCQABewz7AbseAAFLCfsBexsAAU0D/QH8BPsG/AF8AQABewT7AUupAAF+Bv4BvgEAAXoB+gH3AfgB+gH7AfwB9QH5AfwF+wJ7DPsFAAF9CP0B/AX7AfkN/QT8AfMB9wL8BP0OAAFzAfMBswFzCAAN+x4AAbsK+xsAAb0G/QP7BvwBvAF8AbwD/AL7AUuoAAF+B/4BugH6AfcD+gH7AfUB+QL8BfsBAAF7C/sBSwUAAU0DAAG9Bv0E/AH3AfwL/QT8AfcB8wP8A/0BfQ4AAXME8wFzAUMFAAz7AUsdAAG7C/saAAF9CP0B/AH7DfwC+6gAAX4G/gH7B/oB+QP8BPsBewEAAXsJ+wG7CwABvQL9CvwL/QT8AfMB+gP8A/0PAAFzBvMBswFzAgABtAv7AbsdAAG7C/sBuxoACv0BAA78AfuoAAF+Bf4B+wH6AfsG+gH7A/wE+wIAAUsI+wF7DAABvQL9C/wK/QP8AvUD/AP9AX0PAALzAUMBAAFzAbMF8wGzAwACewL8AbsBewFLHgABuwz7AXsZAAF9Cf0BvQEAAUwO/AFMqAABvgP+AfwC+gH9BvoB+wP8A/sBSwMAB/sBewwAAUwB/AP9CvwK/QL8AfoB8wT8Av0BvRAAAvMEAAFDAXME8wGzAXgF/AFMHwABuw37AXsZAAr9AU0CAAFMAbwN/AFMqAABfgH+Af0C+gH7Af4C+gH4A/oD+wH8AfsBuwUABvsBuw0AAbwB/AT9CPwC/QH7Cv0B9QH3BPwB/QF9EQAC8wYAAUwB+AH1BPMB+AL8AbwfAAFLDvsBexgAAXoI/QG9BwACfAv8qgAD+gH7AfoB9QH3BPoE+wFLBgABuwT7AbsNAAFMA/wE/Qf8Cv0B+wH9AfsB9gH9A/wBvAFNEQABQwLzBgABvAP8AfgE8wH1AUMfAA/7AXsVAAFKAboC+gf9AU0KAAF8CvypAAF6BPoB+AH1BPoE+wFMBwABewP7AXsOAAX8Cf0C/AH1AfMB+gFMAQABTQP9AfgB+wHzAfoB/QP8AUwSAAFzAfMBcwUAAbwG/AH6AfUE8wFzHAABuwL7AvwB/QH8CvsUAAFKBPoF/QG9AXwG/AF8BQAK/KkAAXoD+gH4AfcF+gH7AvwBTAgAA/sPAAF8CPwI/QH4AfoBTAIAAX0C/QL8AfUB9wT8AXwTAAFzAfMBcwQAAUwJ/AG8AXME8wGzAUMMAAp9AgABfQH8Bf0B/Ar7EwABSgX6Av0CfQFNAQABfAj8AXwDAAFMAXwI/KkAAXoC+gL4BfoB+wL8AUwJAAT7AbsBSwsAAUwJ/An9Ab0BTQIAA/0B/AH6AfMB/AJ8FgABcwHzAXMEAAn8AbwDAAFDAXME8wFzAwADfQG9Df0BTQH9AfwG/QH8CfsBuxAAAn0Begb6AbMFAAF8CfwBTAUAAUwBfAG8BPwBfKYAAnsBugH6AfcB+AX6AfsC/AFMCgABewX7AbsBSwkAAbwK/An9Ab0CAAT9AfYB+wF9GAAC8wFDAwABfAn8AUwGAAFzAbMD8wGzAXgS/QH8AfsG/QH8CfsBew0AAU0BvQL9AfwH+gF6BgAK/LAAAUsBuwT7AfcH+gH7AfwBTAsAAXsH+wG7AUsGAAFMC/wK/QFNAQAD/QH7AfYB/QFNGAAC8wQAAbwI/AFMCQABQwFzAvMT/QH8AfsB/AX9CvsBewsAAU0BvQT9AfwH+gcACvwBfK4AAbsH+wb6AfsB/AFMDAABewn7AUsFAAF8C/wK/QG9AU0D/QH2Af0BfRkAAvMEAAj8AbwNAAG9E/0D+wH8BP0K+wFLAnwBvAFMBQABTQG9Bv0B+wf6BwABfAn8AbyuAAf7BfoC+wG8DwAJ+wG7BQAN/Ar9AX0C/QH4AfsBvRkAAUMB8wGzAwABfAj8DQABTRT9A/sB/AP9AfwK+wT8BQABvQj9B/oBuggACvytAAF7B/sE+gH7AfwBvBAACvsBewMAAUwJ/AG8AXwC/Ar9AQAC/QH2Af0BTRkAAXMB8wFzAwABfAf8AUwNABT9AfwE+wH8Av0B/An7BfwEAAF9Cf0H+gF6CAABTAn8rQABewf7AboB+gG6AbsB/AFMEQABuwr7AwABTAJ8BfwBfAFMAwABswG5Cf0BvQH9AfYB+wF9GgABcwHzAXMDAAF8BvwBTA0AAX0U/QH8BfsC/QH8CPsF/AF8BAAJ/Qj6A3oBSgYAAbwI/K0AAXsG+wFLAUoBugEAAUwTAAF7CvsBuw4AArMCAAG9CP0B+wH4Ab0bAAFzAfMBcwMAAXwF/AFMDgAT/QF9AfUG/AG8AXwBAAf7BvwBfAMAAX0H/QH7Af0B+wr6AXoGAAFMCPytAAF7BPsBexkAAbsL+wFLDAACswUAAX0BvQT9AvgB/QF9GwAC8wQAAXwE/AFMDgABTRP9AbYB+gX9AX0DAAb7AfkG/AQAB/0B/AH6AfwL+gG7AX0GAAG8B/ytAAN7HAAN+wFLCgABcwGzBwABfQT9AfgB+wH9AX0bAALzAUMDAAF8AvwBvAFMDwABvRX9BH0CAAF7BvsB9wf8AXwDAAF9Bv0B+gHzAfkM+gH8Af0BfQUAAUwBvAb8AXzLAA37AbsJAAFzAbMIAAX9AfgC/QFNGwAD8wFzAgACfBIACP0D/Av9AfoBcwMAAbsF+wH5AfcH/AG8BAAG/QH4AfUB+A36AfwC/QcAAUwBfAT8AXzKAAF8DvsBewcAAUMB8wgAAX0E/QH4A/0CAAFLAfsBuwFLFQABQwTzAbMBcwFDEgABfQT9AfwG+wz9AfoB8wFzAXsE+wP5CPwBTAMAAU0F/QL1D/oB/AL9Ab0KAAFMAXwBTMQAAUwCfAT8A/sC/An7AbsEAAJ9AXgB8wFDCAABvQP9AvsD/QIAAXsD+wG7AXsTAAFzAfMCcwPzAbMSAAL9AfwJ+w39AfoB8wX7AfUB+Qj8AbwEAAF9BP0C9QH8D/oB/AP9AU3QAAFMBvwF+wP8B/sBAAFNA/0B+wHzAUMIAAFNBP0B+AP9AX0CAAF7BvsBSxEAAXMB8wFzAgABswPzAUMQAAH9C/sO/QG8BPsB9wH5AfsI/AFMBAABfQL9AfoC9QH9EPoB/AP9Ab3RAAb8CPsB/Ab7Ab0E/QHzAfsJAAF9A/0B9gH7Av0BTQMACPsBuxAAAbMB8wQAAUMBswLzAbMPAAH9C/sO/QP7AfkB9QH7CvwBTAQAAX0B/QH6AfMB9QL9EPoB/AT9AX3QAAG8BvwO+wH8A/0B9gH7Af0IAAF9BP0B+wL9AU0EAAn7AbsPAALzBgABcwPzAXMMAAFLAv0K+w79AvsB+QH1AvsC/AL9BvwBvAQAAX0B+gHzAfUB+AH9AfwQ+gb9zgABTAJ8B/wO+wH9AfsB8wH7Av0GAAF9Bf0B+wL9AU0FAAr7AbsBSw0AAvMIAAGzAvMBswFDCgABuwL9CvsN/QH8AfsB+QHzAvsC+gH7A/0G/AF8AwABeAHzAfUBvAH7AfwB+xD6Bv0Bfc4ACfwH+wH8A/sB/AH9AfsC9gHzAfsC/QQAAU0BvQf9Ab0GAAF7DPsBSwwAAfMBswkAAUMBswLzAXMJAAH7Av0J+wH8Df0B/AH5AvUB9wH6A/wC/QH7AfgBtgT8AXwCAAFDAfMB9QP7AfwB+w76AfsH/QG9zgAK/Ar7AfwC/QH4AfMB+AL9AX0DAAG9Cf0HAAF7DfsBuwoAAXMB8wFzCwABcwPzAUMGAAF7AfsC/Qf7AfwB/QH8Cv0B/AH7AfoB+QH1AfsB+gH8C/0C/AG8AQABQwHzAfUE+wH8AfsN+gG6AQABfQf9xQADfAYAAbwK/Ar7Af0B+wHzAfYD/QFNAgAL/QcAAXsP+wFLCAABcwHzAXMNAAGzAvMBswYAAfsB/AH9BfsB/AP9AfwK/QL6AfgB9QP6AfwL/QH7AfgB/QH6AfMB9QX7AfwB+wz6AUoEAAF9Bf3GAAT8AXwBTAIAAXwM/AT7AfwC/QH7AvYB8wH7Av0BvQIAAX0L/QcAAXsQ+wF7BwABcwHzAUMOAAFDAfUC8wFDBAAB+wH8Af0B/AP7AfwD/QH8C/0B+gH4AfUE+gH8Df0B9gHzAfUG+wH8AfsJ+gL7A3wBTAQAAX0BvQL9AX3FAAf8AXwBTA/8Bf0B+wHzAfgC/QG9AwABvQr9Ab0HAAF7EPsBewcAAvMQAAH9AfgC8wH1Ab0BfQEAAfsB/AH9AfwD+xD9AfkB9QX7AfwN/QH7AvMB9wX7AfwB+wf6AvsI/AG8AnwBAAFNAn3FAAF8F/wF/QHzAfYC/QFNBAAL/QFNBwABexD7AbsHAALzEAAC/QH6AfUB8wH1Av0B+QH3AfwD+wH8C/0C/AL9AfoB8wX8AfsB/A79AfsB9wHzAfUB+QP7AvwF+gL7D/zHAAF8F/wE/QH4AfMB+wF9BgAK/QG9CAABexH7BwAB8wGzEAAE/QH1AfMB9QH6AvkE+wv9AvwD/QH1AfoF/AH7AfoN/QH8A/sB9wH5AvsBuwFMAbcC+xP8AXzIABL8AQAEfAT9AfMBugcAAU0I/QG9AU0JAAF7EfsGAAFDAfMBcxAABf0B9QLzAfwC/QFNAQABfQr9A/wD/QH1AfoB+wH8Af0B/AH7AvoN/QH8BvsB+QFzAUMBswF8FPwYAAJ6rwABvBH8AbwDAAF9A/0B+AH6CAABfQf9AU0MAAG7EPsBewUAAXMB8wFzEAAG/QLzAfUD/QEAC/0C/AP9AfoB/QL6AfwB/QH8A/oB+w39AfwD+wL8AbYC8wFDAgABfBH8AXwSAAF6AboG+q8AAXwS/AIAAUwC/QH8AfMB9QH8CAABTQF9Ab0G/QFNDAABuw/7AUsFAAFzAfMBQxAABv0B+ALzAfUB+gH9AX0L/QH8AfsB/QH6AfgB/QH7A/oC+wT6DP0B+wH8Bf0BvQEAAbMB8wFzAwABfA/8EAABegG6CfqwAAL8BfsL/AF8AUwD/AH1AfMB+gH8CgAI/QFNDAABuw77BgABswHzEQAH/QTzAfoL/QH8AvsB/QHzAfwF+gH7BfoB+wv9AfoB8wH4Bf0CAAFDAbMB8wFDAQABfA78AUwJAAJLAgABSgF6C/oBurAAAbwC/Ab7CfwBvAP8AfoB8wH6AvwIfgFOAQAJ/QG9DAABuw37BgAC8xEAB/0B+AHzAfgC8wH6Cv0B/AH6AfsB9QH3BvoB+wX6AfwM/QH8AfgB9QH6A/0EAAFzAfMBswG5DfwBfAcAAUsD+wF7AUoBug36AXqwAAFMAvwH+wv8AfoB8wH6AvwB/Qn+Av0B/gj9Ab0MAAF7C/sBuwYAAfMBsxEAAb0H/QL1AfoB9QHzCv0B/AH6AfcB9Qz6AboQ/QH4AfUC/QYAAXMB8wH3C/wBvAcAAUsF+w/6AXqxAAG8AfwI+wP8B/0B8wH4A/wB/Qn+A/0B/gj9AX0NAAG7CfsBewYAAfMBcxEAAX0H/QH6AfMB+gH9AfUC+gf9Ab0BvAH6AfMN+gFKAQABfQG9Dv0B+gH4Af0HAAG5AvUB+gf8AbwBfAcAAUsG+w/6AbuyAAL8BvsB/Ar9AfgE/Av+Av0C/gj9AU0NAAFLCPsBewUAAXMB8wFzEgAI/QL1AvoB/QHzAfoF/QFNAQABfAL3DPoBugUAAX0BvQf9BfwCvAH4A3wBTAIAAvwB+gHzAfUD/AG8AXwKAAf7CvoD+wH8Av2yAAF8AfwE+wH3AfwG/QL8A/0D/AG8AQAL/gL9A/4H/QG9EAABSwJ7AbsC+wF4BAABQwGzAfMBQxIACP0B+gHzAvkB+gH3AfMB9QP7AUoBAAFNAbMB+gH8Af0L+gF6BwAM/AF8AvwB+AH1AfoC/AF8BPwB9wHzAfcBTAsAAbsH+wb6AfwJ/bMAAXwB/AL7AvwB9QH6Bf0D/AH9A/wBTAIAAX4K/gP9A/4H/QFNFAABRgGzAgABQwGzA/MTAAFNCP0D9QL6AfcB8wH1AvoB+wH8AfoB8wH5AfsB/Qv6AXoHAAG8C/wBfAT8AfoE/AFMAgABfAF3ArMBQwkAAUsI+wX6AfsK/bIAAXsBuwP7AfwI/QX8AXwEAAF+Cv4D/QT+Bv0BfRUAAXMCswXzFAABfQf9AfoB8wH5AvoB+wH6AfMB9gP+AfMB9gH8AfoB/QH+Af0B/AH6A/sC+gN6BwABfAv8AbwG/AH6AvwBvAUAAUMB8wGzCAABewj7BPoB+wv9sAABSwG7BPsB/Aj9BPwBvAFMBgAL/gP9BP4F/QG9FAABQwGzA/MBcwEAAfMBsxUAAb0H/QH4AfUB+wH8Av0B+gHzAfYB/gH4AfMB+wH9AvoB/QP+Af0C+wG6DAAW/AG8BgABcwHzAUMGAAj7BfoM/a8AAUsF+wH8Df0IAAG+Cv4D/QT+Bv0SAAFDAbMC8wGzAUMDAAHzAXMWAAG9B/0B8wH6BP0B+wHzAfYB8wH4Av4E+gH8A/4B/A0AAUwW/AG2AXMFAAFDAvUBeAF9AwAI+wT6AfwM/QF9rgAG+wH8DP0BTQkAAb4J/gT9BP4F/RAAAUMBswLzAbMBQwQAAUMB8wFzFwABTQJ9BP0B+AH1Bf0B+wLzA/4F+gH8Af0B/gH9DgABTBX8AbwBAAJzBAAB/QH6AfMB+AH9AX0BAAj7A/oB+w39AU2tAAG7BfsB/Az9AfwLAAn+BP0F/gT9DgABQwGzAvMBswFDBgABcwHzAUMcAAFNAn0B8wG5AX0B/AL9Af4B+wHzAfsB/gH7AfgB/AH9Bv4Bfg4AAUwV/AFMAQABcwGzAXMCewH9AfwB/QH1AfMB+gH9BPsBuwF7AXoE+gH8Df2tAAFLBvsB/Av9AfsB/AsAAU4I/gX9BP4E/QwAAXMD8wFzAUMIAAFzAfMgAAFDAbMCAAL9Av4B+wHzAfsB9gH7Cf4BTg8AAXwT/AMAAXsD+wL8AvsB9QHzAfUB/QG9BAABegP6AfsN/QG9rQABuwb7C/0B/gH6AfUC+wJ7CAABTgj+Bf0D/gT9CgABcwPzAXMLAAGzAfMhAAGzAfkBugL8Af0C/gH2AfMB+Ar+Ab4RAAG8BvwBfAG8CfwDAAF7A/sB/AH9AfwC+wH1AfMB9QH9Ab0DAAF6A/oB+w39AX2tAAf7AvwI/QL+AfwB9wH1BfsGAAX9Bv4E/QP+Av0BfQgAAXMD8wFzDQAB8wGzIQABdwHzAfoB/AH7AfwD/gL2C/4BTg4AAU4BvgF+AwAEfAEAAUwBfAf8AwABSwP7AfwC/QP7AfUC8wH6Ab0CAAF6A/oO/QFNBgACeqQAAUsCewb7Cf0C/gL7AvUE+wG7BQABfQf9BP4E/QL+Cf0B+AHzAfYC+A8AAfMBcyEAAXoC9QH5AvoB/QP+AvYK/gG+DAABTgG+Av4BfgsAAXwF/AQABPsC/QH8AvsB/AH1AvMB+AH9ArMCAAF6Df0BvQQAAboE+qsAAU0K/QH+AfwD+wH1AfkE+wFLBAABTQn9BP4D/QH+Av0BTQT9AfgC8wH1AfoE/QG9DAAB8wFzIQABegH5AfMD+gH7A/4B+wHzAfsK/gsAAb4E/gF+DgABTAJ8BAAE+wH8Av0D+wH9AfUB8wH1AfMB9QF9AwAM/QG9AwABSgb6qwABfQj9Av4B/QX8AfUB+gT7BQAK/Qf+Ab0B/QG9Av0B+wH1AfMB9QH6B/0BvQFNCQABcwHzAUMhAAL6AvcD+gH8A/4B+wHzAfsJ/gF+CQABvgb+FQABewT7Av0B/AP7Af0B9QHzAfgB8wH6Ab0CAAv9Ab0DAAFKB/qrAAj9Av4I/AHzAfoB/AL7AXsEAAF9C/0F/gH9AfoB+AH9AfgC8wH6C/0BTQgAAXMB8yIAA/oB8wT6Af0D/gH7AfMK/ggAAU4C/gH8AfsB/AL+FgAE+wH8Av0D+wH8Af0B+gHzAfoB9QH4AfwBvAr9Ab0DAAFKCPqrAAP9AfwF/Qn8AfoB8wH6A/sFAAv9Av4BvgP9AfUB8wH1AfMB9Q79AU0HAAFzAfMiAAF6AvoC9wT6Af4C/QH+AvYJ/gF+BgABTgH+Af0D+wH8Av4WAAF7BPsC/QH8AvsB/AL9AfoB8wL6AfUJ/QG9AU0DAAFKCfqqAAFNAv0B/gH8CP0G/AP1A/sBuwQAAX0K/QEAAU0BvQP9AfUC8wH1D/0BvQcAAfMBsyIAAXoI+gH7Af4B+wL+AvYI/gF+BQABTgH+Af0E+wH8Av4XAAG7BPsB/AH9AvsB/AL9AfwB+gHzAfUB+AH1AfoD/QO9AU0EAAFKCfoBeqoAAU0C/QH+A/0B/Az9AfwC9QP7AUsEAAr9Ab0D/QH6AfUD8xH9BwAB8wFzIgABegn6Af0B+gP+AfYB+wj+BAABvgH+AfwF+wH8Av4YAAG7B/sB/AL9AvwB+gLzAfwB9QH6A/wHAAG6CfoBSqsAAv0B/gH9Ar0M/QH8AvsC+QL7AbsBSwMAAU0M/QH4AfMB9QLzAfoR/QcAAfMBcyMAAXoK+gP+AfsB8wH7B/4CAAFOAv4I+wL+GQABSwF7BfsBewFNAX0BvAL8AfoC9QH8AfoB9QL8BgABSgr6rAAC/QG9AX0CAAG9CP0B/AL9AfwJ+wG7AUsBAAFNAb0I/QH6AfUB8wH4AfUB8wH6Ev0BfQUAAUMB8wFDJQABegj6BP4B+wHzAfgG/gFOAQABvgH9CPsB/AL+HAABSwN7AUsDAAG8A/wC9QH8AfoB+AH6BgABugn6AbqsAAFNBgABvQf9BfwK+wFLAgABvQb9AfoB8wH1AvoB8wH1E/0BfQUAAXMB8ygAAXwB+QX6AX4E/gH7AfMB+wX+Ab4BfgH+CfsB/AL+JAABTAT8AfUB8wH6AfwB+AFDBQAK+gFKBwABfKsAAb0D/QH8AfsB/AH9BfwL+wFLAgABTQX9AvgC/QHzAfUU/QG9BQABcwHzKQAB/QH4Av0C/AG9AgACfgG+AvYH/gH9CfsB/AL+JQABTAT8AfoB8wH6AfwBQwGzAwABegn6AboFAAFMAbwC/KoAAb0E/QH8A/sF/Az7AwABSwH8A/0B/AL7AfUB8wH6FP0BfQUAAbMB8ykAAX0G/QF9BQABswH7Bv4K+wL+AU4mAAFMBPwB+gHzAfoCAAJzAUMBegn6AUoEAAFMBPwBfKkABv0C/AH7BfwM+wJ7BfsB/AH4AfsB9QHzAfoJ/QG9C/0BfQUAAfMBcyoABv0BfQUAAX4B8wH7Bf4J+wH9Af4BfikAAbwD/AH6AfgB+gL9AfgB8wG4BfsD+gF6BQABvAT8AXybAAFMDQAK/QX8D/sB/AT7AfUB8wH5Cf0CTQv9AX0FAAHzAXMqAAFNBf0BfQYAAfsB8wT+Af0I+wH9Af4BvisAAUwBvAP8AvUC/QH6AfUD/AL6AvsD/AF8AUwBAAG8BvybAAG8AfwBfAsADP0E/A77Af0D+wH5AfMB+QH7CP0BvQIAAU0K/QF9BQAB8wFzKwABvQT9AX0GAAH+AvgD/gH8B/sB/QH+AX4vAAF8Av0C9QH9AfUB/AH4AfoS/JsABPwBfAkADv0C/A77Av0B+wH5AfMB+QL7B/0BfQQAAU0BvQj9AU0EAAFzAfMtAAG9A/0BfQYAAb4B/gH2AfgC/gH8BfsB/QH+AX4BAAFLBHsBSysAA/0B+gHzAfgC/AH4AfoR/JsABvwBTAcAEP0B/Az7AfwC/QH6AfMB+QP7Bv0BTQcAAU0H/QUAAXMB8y4AAb0C/QG7BHsBSwIAAf4B+AHzBfsC/AP+AX4Buwf7AbsBewFLJwAE/QH6AfUB+gL8AfoB9xD8mwAC/AP7AvwBvAYAEf0B/Av7AfwB/QH6AfMB+QP7AfwF/QFNCgACfQG9A/0FAAFzAfMvAAH6Af0H+wF7Ab0B/gH2AvMB/Af+C/soAAb9AfUU/JoAAXwC/AH7BfoBugF6BAABfRD9AfwJ+wL8Af0B+gHzAfoB/AP7A/wBvAFNEAABTQG6AUMDAAGzAfMBczAAAfwJ+wH+AfsB8wH4B/4L+wF7KAABfQb9AvwB/RD8AbyaAAF8AvwB+wj6AXoBSgEAAX0Q/QL8Af0H+wL+AfsB8wH6AvwH+wG7AXsRAAGzAUMBcwPzAXMwAAv7Af0C9gb+AfwL+ykAAU0BvQX9E/wBfJoAAXwC/AH7CvoBSgG8BP0B/Az9BP4C/AH7AfwB+QL7AfMK+wL8AvsBuwFLDgABcwPzAXMB8wFzMAABewv7AfkB8wH7BP4B/Qv7AUsrAAFNAX0D/RP8mwABvAP8C/oB+wP9AvsB/Av9Bv4B/AL+AfYB8wH7AfwC+wG7A/wD+wP8A/sBewwAAbMC8wGzAUMBAAHzAUMPAAJ6HwABewz7AfUB9gJ+Ab4B/gv7AUsvAAF9Av0S/AFMmgAE/Az6AfsC/AP7AfwK/QG5Ab4E/gL8AfoB9gH7Af4B/Qf8AvsE/AL7AbsKAAFzA/MBQwIAAXMB8w4AAXoC+gF6IAAM+wH5AfMBQwMACvsBSzIAAU0BvBH8AXyaAAT8AfsM+gH7AfwE+wH8Cf0BSwb+AvYD/gH9CPwB+wT8A/sIAAFDAbMC8wFzBAABcwHzDAABegT6AXogAAF7DPsB9QHzAgABewn7AUsCAAFMAXwD/AG8AnwrABL8mgAE/AH7DPoH+wH8CP0B/AX+AvYE/g78A/sBSwYAAbMC8wGzBgABcwGzCQABSgF6BvoBuiEAAbsL+wG4AfMB+gH8CfsBewEAAUwI/AF8KwABfBH8AUyXAAF8BfwB+w36BfsD/Aj9BP4B9gH7BP4B/Q78A/sBewQAAXMC8wGzAUMHAAGzAXMHAAFKAboJ+iEAAUsM+wGzAfMB+AH5BvsB/AG7AQABfAn8LQACfA38AnyYAAF8BvwB+wz6BfsD/AH7AvwE/QP+AfsB9gH7Bf4BfA78A/sBewIAAUMBswLzAUMJAAHzAXMGAAG6C/ojAAFLAXsJ+wF8AfMB9Qn8AbwJ/AF8LwAG/AH6BfybAAF8B/wB+wv6C/sC/AH9AfoC/AH6AfUB/AX+AX0BfA78A/sBewEAAXMB8wH1AXMLAAHzAXMFAAF6DPonAAJ7AvsBuwJ7AXwB+AHzAfoS/AFMLwAM/AG8mgAJ/AH7CfoD+wG7A3sC/AL+Af0B/gH8AfsB+QH1AvcB+wH8A/4BfgEAAUwO/AF8AQABewG8AbkC8wH1Af0MAAHzBgAN+i4AAXwB/ALzEfwBTDAADfwBvJkAC/wB+wj6AXoBfAT8A/4B/QH8A/sB+QH4AfkC+wH8Af4BfgQADvwBfAEAAb0B+gLzAfgC/QF9CgABcwHzBQABug36LgABfAH8AfgB9QH4AfoO/AG8MQAO/AG8mAAM/AH7BvoC+wT8AfcB/QL+AfwD+wH5AfcE+wH8BgABvA38AXwBvQH6A/MD/QF9CgABcwHzBAABSg36AXouAAFMAvwB8wL1DfwBvDIAAXwO/JgADvwB+wT6AvsD/AH4AfoB/AH+Af0D+wH3AfkF+wH8BgABfA38AfUB+gPzAfgE/QoAAXMBswQAAXoN+gF6LwABvAH8AfgC9QH4DPwzAAF8DvwBfZcAAXwQ/AH7AXoB/AH7AfwB+gH3A/wB/QL7AfkB9wf7AfwBfAUAAXwM/AH9AfoD8wH1Bf0BTQkAAbMBcwQADvoBei8AAUwC/AH1AfgB+gH9CvwBTAEAA3wwAA78Av0BfZUAAUwR/AFMAfwC9wHzAfcD/AL7AfcB9Qj7AfwB+AFDBQAL/AL9AfUB8wH6AfMG/QF9CQAB8wFzAwABSg76MQABvAH8AfoB9QL9CfwCvAT8MAABTAG8DPwE/ZUADPwBvAN8AfoBvAL8AfMB9QX8AfgB+gn7AfwB+gGzBQAK/AL9AfUB8wH6Af0B+gb9AX0JAAHzAXMDAAF6DfoBSjIAAfwB/QH1AfgB+Qb8AbwBfAf8MgABTAG8CvwE/QF9lAABTAv8AXwDAAF3AvwB9wHzAfoB/AH9BP4B/Aj7A/wB8wFzBAABfAf8AbwC/QH1AfMB+gn9AX0JAAHzBAAN+gG6MwABTAH9AfsB8wP9BPwBvAf8AXw2AAFMBHwI/ZUAAXwK/AF8AwABfAL8AfcB+gH9Bv4B/Aj7A/wB9wHzAU4DAAFMCPwB/QH1AfMB+gr9AU0IAAFDAfMEAAz6AbowAAFNAn0BvQP9AfUB+wP9C/wBfDsAAb0H/QG9jQABvAF8BgABvAn8AbwDAAF8A/wB/Qf+AfwH+wX8AfMBswQABfwD+wH9AfgB+gv9CQABcwHzBAAL+gG6GwABShQAAb0H/QH7AfUD/Qv8PAABfQj9AU2MAAT8AXwEAAF8CfwDAAF8AvwG/gH8Av4B/Ab7BvwB+gHzAUMDAAF8AvwE+wH1Df0BfQkAAXMBswQAAXoJ+gG6GQABegG6AfoBehIAAUsK/QH4AfsD/Qn8Abw8AAFNCf0BTYoAAUwG/AF8BAABfAf8AgABQwH8Af0H/gH7Av4B/AX7CPwB9gGzBAABvAH8A/sB9QHzC/0BvQFNCgACcwQAAXoI+gG6FwABegG6BPoBehAAAXsB+wG8B/0BvQF9Av0B9QL9CvwBTD0AAU0I/QF9igABfAj8AUwEAAJ8BPwCewH1AfgI/gH7AfwB/gH8BPsJ/AH6AfMB+gH8AnwBAAL7AfkB9QHzAfkK/QF9DAAB8wFzBAABegf6AboVAAF6AboH+g8AAXsD+wH8B/0BTQEAAv0B+AH7Av0I/AFMPwABTQG9Bv0BfYoAAXwJ/AFMBQABSwG7AfsB/AH1AfkB8wj+Af0B+wH8Av0N/AH9AvMG/ALzAfkB+wf9Ab0BfQ4AAfMBcwQAAXoF+gJ6FAABegr6DgAF+wH8Bv0BvQIAAU0C/QHzAv0H/EMAAU0BfQT9AX2KAAFMCvwDAAFLAbsE+wH3AfMB+Qv+Av0M/AH9AfoB+wHzAfgE/AH6AfMB+QP8A/0BvQF9AU0QAAHzAUMFAAH6AboBehYAAUoM+g0AAXsF+wG8Bf0B+AQAAU0B/QL6BvwC/QFNRgADfYsAAbwJ/AFMAgABuwX7AfMB+QH9C/4C/Qz8A/0C8wP8AfoB8wH6BP0B/AH7AbsTAALzAbMBcwIAAbMYAAG6DPoBugsAAUwBuwb7AX0C/QH6AbkBswYAAv0B+AH6BPwD/QG91AABTAn8AXwBAAFLBfsC9QH7Af0J/gX9DfwB/QH6AfMB+AH8AfoB8wH6A/0B/AP7AUsSAAFzBfMBswFDFwABSg36AXoJAAFMAbwB/Ab7AXsBeAH4AbYBQwEAAXgDfAFMAgABfQH9AfoB+AX8A/0BfdQAAbwJ/AEAAbsE+wL1AvsB/Qj+Bv0N/AH9AfwB9QHzAfgB8wH6AfsC/AT7AbsTAAFzAfMBAAFzBPMBswFDFAABeg76CQABTAP8BfsB+QH1AXMEAAF8BPwBvAIAAb0B/AH4BvwD/QFN0wABTAn8AQAE+wL1A/sH/gj9AfwBvAv8Af0B/AH6AvMB+gH8B/sBSxMAAnMDAAFzAbMD8wGzAUMRAAG6DvoBuggAAUwD/AT7AfkC9wYAAXwG/AFMAU0B/AL6B/wB/QG91AABvAj8AQAD+wL1BPsG/gX9A30BTQIAAUwK/AH9AvwC9QH8B/sBfBQAAnMFAAFDAXME8wFzDgABeg/6AUoIAAT8A/sB9QH3AfsBewYAAXwH/AFMAbwB/AH6B/wC/QFNyQABTgR+BgABfAf8AQAC+wH1AfQF+wT+AX4CfQFNCQABfQL9CPwB/QH8AfoB8wH6B/sB/QFNFAABswFzCAABcwTzAXMBQwoAAUoQ+ggAAbwE/AH7AfcC9QH7AbwHAAF8CPwBTAL8AfoG/AL9Ab3JAAF+Bv4GAAN8A/wD+wH3BvsB/gG+AU4OAAG9Bf0E/AH6AfUB/AH1AfcG+wH8Av0VAAHzAXMKAAFDAbMD8wGzAUMIAA/6AboBSgYAAUwBvAT8AfcB9QH3AfwD+wJ7AnoBugL6AXoI/AEAAbwB/AH4B/wC/QFNyAABfgb+AU4GAAF9BP0B9QH5B/sB/AFLEAAG/QX8AfgB8wH1BfsB/AP9AU0VAAHzDgABcwPzAbMBcwUAAUoN+gG6AUoHAAG8BfwC9QP8BvsE+gF6AbwH/AF8AQABvAH8AfgG/AL9Ab3IAAF+Bv4BvgQAAX0F/QH6AfMB+Qf7AUsQAAF9Cv0B/AH6AfMB+QT8BP0BvRYAAfMQAAFDAbMD8wFzAnwBTAF6C/oBugFKCAABvAT8AfoB8wH6BPwH+wP6AUoBTAf8AXwCAAFMAfoG/AG9AX0BvQFNxwABfgf+AU4CAAF9Bf0B+gH1CPsBSxEAAX0K/QH8AvUB9wX9A30XAAHzEgAB+gH3AvMB9QH6AfwB+gH7CPoBugG7AfsIAAG8BPwB9wH1BvwH+wP6AgABfAb8AXwDAAF8B/zLAAj+AgABvQT9AfgB9Qj7AUsSAAF9Cf0B/AH5AfUC+QP7AUsaAAFzAfMOAAFLAnsBuwG8AvwB9QLzAfgC+gH5AvoBugN6BPsHAAG8BPwB9QHzB/wI+wL6AwABfAb8AwABfAf8AUzKAAj+AX4BAAT9AfYB+Qj7AXsCAAF7AbsBewFLDQABvQj9AfwB+wHzAfgB+gP7AbsbAAJzCgACewb7AXwD/AH1AvMC9QH6AfwBvAMAAbsE+wUAAUwF/AL1AvoH/Af7AvoFAAJ8A/wEAAb8AbwBTMoAAX4H/gF+AX0D/QH2AfcK+wN7BPsBewsAA/0CfQG7BPsB9QH3AfsB+gP7HAACcwgAAbsJ+wEAA/wB+gPzAfUB+gL8AXwBAAG7BfsFAAG8BPwC9Qr8CPsB+g4AAUwF/AF8zAAH/gF+A/0C+hT7AXsNAAFKAfoD+wH5AfMC+wH6AfsBuwFLHAACcwYAAUsL+wEABPwB9wHzAfcC8wH6AvwH+wUAA/wB+gL1DPwH+wH6DwABTAT8AXzMAAFOAX4E/gH9BvwV+wG7AXsLAAG6AfoD+wH1AfkD+wG7HgABswFzBQABewz7AQABfAT8AvUB+gH1AfMB9QL8BvsEAAF8AvwB+gHzAfUF/AH7DPwC+wG6EAABTAP8AXzPAAFOAQABvAf8CvsBew37AXsBSwcAAUoC+gL7AfcB9QT7HwAB8wFDBQAN+wIAAbwD/AH6AfMB+gH8AfcB8wH1AfoF+wF7BAABfAL8AfMB9QX8AfsB+gH7DPwB+gF6EQABTAG8AfzRAAF8CPwJ+wG7AQAP+wF7BgABegL6AfsB+QHzBPoBeh8AAfMFAAFLDPsBewIAAUwE/AL6AvwB+gLzAfoE+wFLBAABfAH8AvUF/AH7BPoL/AH7FAABTNEACvwI+wFLAQAP+wG7BgAE+gH1AfgE+gFKHwAB8wUAAbsM+wF7AwABfAn8AfUB8wH1AvsBewMAAUwBfAG8AfcB8wX8AfsG+gv85QABTAj8AfsB/Af7AbsCABD7AUsFAAP6AfgB9QT6AbogAAHzBQAN+wUAAbwJ/AH6AvMBuAMAAUwC/AH6AfMB9wP8AbwBewj6AfsJ/OQAAUMB+gj8BvsBewFLBAAQ+wG7AQABSwF7AQABegL6AfUB8wX6AUofAAFDAfMFAAz7AbsGAAr8AfoB9wHzAbMCAAP8AfMB9QH8Av0BvQFNAXoK+gH7B/wBTOIAAXMBeAn8AvsB/AF7CAAY+wHzAfgE+gG6IAACcwUACvsBuwFLBwABTAv8AfcB8wGzAbwC/AH1AfMC/AT9AfsM+gH7BfwBfOAAAXwBvAH8AXwJ/AL9AU0JAAG7FvsB+QH1BfoBSiAAAnMFAAj7AbsBSwoAAXwL/AH5AvMB+gH4AfMB+gL8Bf0B/A36AfsE/N8AAbwN/AH9AU0KAAF7FvsB9QH4A/oBugF6IQACcwUAB/sBew0AAXwBvAv8AfUC8wH4Cf0B/A36AXoBAAF8AbwBTN0ADvwBfAwAAXsV+wL3AvoBegFKIwABcwHzAbMBQwMABPsBuwF7AUsPAAF8C/wB/QH4AfMB9Qv9DPrhAAG8BPwBvAb8AbwCfA0AAXsU+wH5AfUBegFKJgABcwGzAvMBswFDAbMBQxUAAUoN/AH6AfMB+Ar9AfwK+gFK4AABvAX8AXwWAAFLFPsB9QF3KAAB8wEAAXMD8wGzAUMVAAG6AfsJ/AH9AvwB/QH6AfMB+gr9AfsI+gG64AABTAb8GAABexL7AvcpAAHzAwABcwPzAXMTAAG6AvoL/AP9AfoB8wH6AvUB+gP9AfwC+wH8B/oBegFK4AABvAX8AUwYAAFNA/wN+wH1AfcB8wFzKQAB8wUAAXMD8wFzEAABSgL6AfsL/AT9AfoB8wH1Cf0B/AH7AfwC+QH8AXziAAT8AbwBTBoAAf0Q+wLzKgAB8wcAAXMD8wFzDgABegH6A/sK/AX9AfUB8wH6Cf0B9wH1A/ziAAF8AbwBfAFMGwAB+wF7AbwB/A77AXcB8wFzKgAB8wkAAXMD8wFDDAABugX7CfwG/QH1AfMH/QH1Av0B/AH6AfwBvP8AAgAD+wP9AfwJ+wH6AUsBswHzKwABswsAAXMC8wGzAUMKAAT6AvsJ/Af9AvUE/QH6AfgB+gf9AX3+AAFLA/sB/AT9AvwB/QG9BAABswFzAfMBQyoAAUMBcw0AAXMC8wGzAUMIAAf6B/wJ/QL1AvwB+gH1C/0BTQMAA3wBvAL8BP3vAAF7BPsI/QG9BAAB8wGzKwACcw8AAbMC8wG2BwAI+gb8Cv0E9QH8Bf0BfQb9AX0I/AP9AX3vAAF7BPsB/Aj9A30BeAHzAUMrAAJzEAABdwH1AfMB9wH8AbwBTAMAB/oD+wP8AfsB+gb9AfwC/QH6AfMB9QH8AfoC/AP9AX0H/QL8Av0E/AP9AX3vAAF7BfsB/Ar9AfgBsywAAnMQAAF8AfwB+gH1AfMB+gH8AbwBTAEABfoF+wG7AfsB/AH7AfwB/QH8AvsB/AP7AfoB8wH6AfUB+AL8BP0BTQr9BfwD/QF97wABSwb7AfwJ/QHzAXMsAAJzEAABfAP8AfoB8wH6AvwBdwH5AfoH+wF7AQABSwG7AvsB/AT9AfwB/QH6AfYB+gL9AfMB+QT9AbwBAAG9Cf0F/AP98QAH+wf9AfkB9QHzLQABcxIABPwB+gHzAfoB/AH6AbsF+wG7AXsCAAF7AbsE+wH8A/0B+wH6AfME/QH6AfMB+gP9AfwBvAF8CP0G/AP96wADfAMABvsB/Aj9AfMBcy0AAXMSAAG8BPwB+gH1AvwDewFLBQABewb7AfwD/QH6AfMB+wX9AfkB8wH1Av0D/Af9B/wC/QG9BAACfeUAAUwE/AF8BvsI/QH1AfMuAAGzEgABTAb8AfoB/AF8BwABSwf7AfwC/QH7AfMB+wH4Af4E/QH8AfoB8wH1Af0E/Ab9B/wC/QF9AQABfQG9Av0BfeYABfwF+wH8B/0BuQHzAXMuAAHzEwABvAj8AbMGAAG7B/sB/AH9Af4B8wH4Af4B/QH+AfsC/AH9AvwB+gH1BfwG/Qb8Cf0BfeYABfwF+wH8BP0BvQF9AQABswHzLwAB8xQACPwB8wGzBAABSwf7AfwC/gL2Av0B/AH+Af0C/AH7AvwB/QH8AfcE/AX9B/wJ/QF95gAG/AT7AfwC/QH8AfsBewEAAUMB8wFzLwAB8xQAAbwH/ALzAbMDAAG7BvsB/QH+Af0C9gL+Av0B/gT9AvwB/QH8AfoB9QT8BP0H/An9AU3mAAF8BvwD+wL8A/sBewEAAbMB8wFDLwAB8xQAAUwH/AH1AXMB8wGzAUMBAAb7Af0C/gH4AfME/gn9AvwB+gH1BPwD/Qb8Cv3nAAFMCPwB+wN7AvsBvAH9AboBszAAAbMVAAG8BvwB9wGzAQABswHzAXcF+wH9Av4B+wHzAfgB/QX+B/0D/AH1AvoC/AH9CPwJ/QG96AAJ/AIAAX0E/QH6AUMwAAFzFQABTAG8BfwBuQHzAXgBfQH1AfcB+wH8AvsB/QP+AfYB8wP9BP4H/QT8AfMB9Qn8C/0BfegAAXwI/AF8Ab0D/QH6AvgxAAFzFwABvAT8AXwBswH1Av0B+QH7AfgB/QH8A/4B+AHzAvsD/QP+Af0B+wT9BfwB9QHzAfUC/AH9BfwL/ekAAUwI/AX9AfUC+gF9MAABcxgAAUwD/AIAAfMC+AL8AfMB9QH9A/4B8wH4Af4B+wL+Av0C/gH9AvwD/QX8AfoC8wH8AfgG/Ar9AX3qAAf8Bf0B+gL4Af0BfS8AAUMBcxoAAXwB/AIAAXMB8wH6Av0B+gH1AfgC/gH4AfUC/gH8Bv4F/Qf8AfcC8wH6B/wJ/QFN6gABTAv8AfgB9QH4Af0BvS8AAnMbAAFMAgABfQL1A/0B+gT+Af0B/gL9Bf4B/QP8A/sH/AH1AfMB+gf8CP0BTewAAUwL/AH4Av0BvS8AAnMeAAFNAfoB8wH6Av0B+gT+Af0B/gH9Bf4B/QL7AvwD+wf8AfoB8wH1B/wH/QFN7gABTAr8AfgC/QF9LwACcx8AAX0B+AH1Af0B+wH6Af0D/gH9Bv4B/AP7A/wD+wf8AfcB8wj8Bf0BTe4AAUwK/AH3A/0BfS8AAnMgAAG9AfMB+AL7Af0D/gL9BP4B/AX7A/wC+wj8AvcI/AL9Ab0BTe4AAUwL/AH3A/0wAAJzIAABTQG5AfMB+gL9A/4C/QL+Af0B/Ab7DvwB+gj8Ab0BTe8AAUwL/AH6AfwC/QG9MAABcyMAAbMB+AL9BP4B/QH+Af0B+Qf7GPwIAAFM5wABvAv8AfoB/AL9MQABcyMAAXoB8wH5AfsC/gP9AfMB9QH4AbsG+wF7AXwX/AG9AwABfAG8BPwCfOIAAUwL/AL6AfwB/QFNMQABcyMAAXoB+QH1AfkB9wT6AvgB+gF6AQABewX7AQABTBb8Af0BvQn8AUziAA78AbwBTTIAAXMjAAF6AfoC9Qj6AboGAAF7AwABfBT8Af0J/AG84gABfA78AUwzAAFzIwABegL6AfMJ+gIAAUsDewG7A/sBewEAAnwBvBr8AUziAAF8Dvw0AAFzIwABugL6AfYB9Qj6AboBuwj7BAABTBn8AUzjAA78AXw0AAFzIwAE+gH1AfgH+gn7AXsGAAFMAnwU/AF85AAN/AG8NQABcyIAAUoE+gH4AfUH+gn7DQABfAG8AvwB9wv8AUzkAAF8DPwBvDYAAXMjAAX6AvYF+gn7AXsPAAL9AvUI/AG8BgACewFL3QABTAF8C/wBTDYAAXMjAAb6AfUB9gT6CPsBuw8AAUwBvAH9AfwC9QH5BfwB/QF9AgABewG7BPveAAFMAbwJ/AF8OAABcyMABvoB+AHzAf0C/An7AUsNAAF8BfwB+gHzAfoG/AG9AQABuwb73gABfAr8AXw4AAFzIwAH+gH3AfsC/Qb7AfkBdw4AAXwH/AL1BvwB/QF8BvsBe94AAXwK/AF8OAABsyMAAboH+gH1Af0B/AX7AUsBQwGzAUMMAAFMAvwD/QT8AvUG/Af73wABfAr8OQAB8yMAAUoH+gH5AfYB+wb9AX0BQwHzAUMKAAFMAfwE/QX8AfoB8wH6BfwG+wFL3wABfAn8Abw5AAHzJAABugb6AfsB+AH7CP0B+AH3AfsCewFLBgABvQT9BPwB+wL8AfoB9QH6A/wG+wG74AABfAj8Abw6AAHzJAABSgf6Af0B+An9AfsB+QP7AbsBSwMAAU0E/Qb8AfsD/AHzA/wF+wG74QABfAj8AUw6AAFzJQABegb6AfwB+wH4Cf0B+wH5BPsBewIAAb0D/Qf8AvsC/AH5AfUC+gT7AXviAAF8BPwCfD0AAXMmAAFKAboF+gH9AvsK/QX7AbsBTQL9CfwC+wL8AfsB+QH1AfkD+wFK5AABvAF8QQABQygAAUoBegP6AfwB/QH4C/0F+wG9Av0K/AT7AfoB+QH3BPoBev8AUwACegH6Af0B+wH2Cv0B/AT7Av0K/AFMAXsD+wL6AfcB+QT6Abr/AFYAAUoBeAH6Cv0E+wH9AfsJ/AFMAgABuwL7A/oB9QH5BPoBSv8AVwAB+gn9AvoD+wH9AvsG/AG8AUwDAAFLAbsB+wT6AfcF+gFK/wBWAAv9AfUC+wH8Af0B/AH7BfwBTAEAAU0BfQH9AU0CAAFKBfoB9wT6AXr/AFYAAX0L/QH1AfcB+QX8AbwBfAFNAX0E/QQABvoB9wP7Afr/AFYAAX0L/QH6AfMB9QH5A/sBuwEAAU0F/QG9BAABugf6BPwBfAFM/wBUAAz9AfoB9wX7AXwG/QFNBQABSgX6B/wBTP8AUwABTQv9AfoH+wX9Ab0IAAF6A/oI/AG8/wBTAAF9Cv0BfQGzAfMEewL8BP0BTQoAAboB+gn8Abz/AFMAAb0J/QF9AUMB8wGzAgABTQX9AU0MAAFKCvwBvP8AUgABTQn9AX0BAAGzAfMBQwEAAX0E/QFNDgAL/AF8/wBSAAG9CP0BfQIAAfMBswEAAU0D/QFNDwABfAr8Abz/AFMAAb0H/QF9AgABcwH0AboBfgL9AU0KAAR9AU0BAAFMC/z/AFQAAU0G/QFNAwAB8wH4AfsD/gF+BwABTQX9AX0CAAF8AbwJ/AFM/wBVAAG9BP0EAAFDAfgB8wX+AX4EAAFNBv0BfQIAAbsE+wG8Anz/AFoAAU0BvQL9BQAB+AL2Bf4BvgFOAQABTQf9AX0Bewb7AXv/AF4AAX0B/QUAAfsB+AL2Bv4BAAG9B/0B/Af7AXv/AGUAAf4B+AH+AfMB+wb+B/0BvQj7AXtxAA==";function paintBakedBroadleaf(g){let c=document.createElement("canvas");c.width=c.height=384;let ctx=c.getContext("2d"),im=ctx.createImageData(384,384);im.data.set(decodeSugiStamp(BROAD_RLE,384)),ctx.putImageData(im,0,0),g.drawImage(c,0,0,512,512)}var{sin,cos,PI,max,min,hypot}=Math;function fernFrondProfile(seed2=304){let state=seed2>>>0,R=()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296,root=t=>[256+9*sin(t*PI)*sin(3.4*t+.43),5+497*t],stem=Array.from({length:17},(_,i)=>root(i/16)),blades=[];for(let i=0;i<18;i++){let t=.067+i*.05,size=sin(PI*min(1,(t+.09)/1.17))**.61*(1-.5*t);for(let side2 of[-1,1]){let s=t+(side2===1?.01:-.003)+(R()-.5)*.009,base=root(s),length=(57+203*size)*(.89+.19*R()),dx=side2*length,dy=(51+27*t)*(.68+.47*R()),shape2=R()*PI*2,wide=(5+12*size)*(.78+.31*R()),outline=[];for(let sign of[1,-1])for(let j=0;j<=18;j++){let q=sign===1?j/18:1-j/18,x=base[0]+dx*q,y=base[1]+dy*q+9*sin(q*PI),tangent=[dx,dy+9*PI*cos(q*PI)],len2=hypot(...tangent),profile=max(.018,sin(q*PI)**.56)*(1-.36*q),tooth=1+.098*sin(PI*9*q+shape2+sign*.73)+.032*cos(PI*15*q+shape2),edge=wide*profile*tooth*sign;outline.push([max(7,min(505,x-tangent[1]/len2*edge)),max(4,min(506,y+tangent[0]/len2*edge))])}let spine=Array.from({length:13},(_,i2)=>{let q=i2/12;return[base[0]+dx*q,base[1]+dy*q+9*sin(q*PI)]});blades.push({outline,base,length,spine})}}let tip2=root(.91);return blades.push({base:tip2,length:49,spine:[tip2,[252,507]],outline:[[tip2[0],tip2[1]],[tip2[0]-8,tip2[1]+18],[252,507],[tip2[0]+7,tip2[1]+17]]}),{stem,blades}}function paintFernFrond(ctx,seed2=304){let{stem,blades}=fernFrondProfile(seed2);ctx.save(),ctx.fillStyle=ctx.strokeStyle="#fff",ctx.lineCap="round",ctx.lineJoin="round";for(let k=0;k<blades.length;k++){let{outline,spine}=blades[k],a=spine[0],b=spine.at(-1),wax=ctx.createLinearGradient(a[0],a[1],b[0],b[1]),shade=174+Math.round(17*sin(k*2.17+.6));wax.addColorStop(0,"rgb("+[shade,shade,shade].join(",")+")"),wax.addColorStop(.44,"rgb("+[219,219,219].join(",")+")"),wax.addColorStop(.83,"rgb("+[192,192,192].join(",")+")"),wax.addColorStop(1,"rgb("+[165,165,165].join(",")+")"),ctx.fillStyle=wax,ctx.beginPath(),ctx.moveTo(...outline[0]);for(let p of outline.slice(1))ctx.lineTo(...p);ctx.closePath(),ctx.fill(),ctx.strokeStyle="#ededed",ctx.lineWidth=1.15,ctx.beginPath(),ctx.moveTo(...spine[0]);for(let p of spine.slice(1))ctx.lineTo(...p);ctx.stroke()}ctx.strokeStyle="#e6e6e6";for(let i=1;i<stem.length;i++)ctx.beginPath(),ctx.moveTo(...stem[i-1]),ctx.lineTo(...stem[i]),ctx.lineWidth=4.8*(1-i/24),ctx.stroke();ctx.restore()}var epiphyteFernData=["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M56/ALsEUPuh/xMDgjOeAICdBJP6XQABgQAznkCAnQRQ+xwB/wN/M56AgLwEDfxgABB+ATOev4AJDiT66QAR/4IzngD//w3y+RoB+IH/M55A/wEOJPpNAf3/fzOegP8LDlb6GwEXfQIznr//EwFQ+zYAegAiM54AAAAAOPoAAP6BCTOeQADt/lD7yv+CAPEznoAAAABo/AAA/n8JM56/ANX/UPu+BHsDITOeAIAd/5P6igQAgQEznkCAYP5Q+3UEggPwM56AgBf/DfypBP1+EDOev4CA/ST61w17/x8zngD/UP3y+ccNAoH4M55A/x79JPrEDYL/7zOegP9O/Vb61A38fRcznr//xf9Q+xIB3AB6M54AAAAAOPoAAPeB/jOeQAA7AFD77v4RAIIznoAAAABo/AAA93/+M56/AEP7UPu8/90DejOeAIB6+5P6Bv//gQAznkCAk/tQ+0n+EgOCM56AgFz7Dfz//vB+/TOev4A38iT6Of3e/3ozngD/R/Ly+Qn9CIECM55A/0zyJPrX/BT/gzOegP878lb6B/3qffsznr//7f5Q+8n/hgDeM54AAAAAOPoAAAKB9zOeQAATAVD7NwB+AA8znoAAAABo/AAAAn/3M56/AC8AUPtC+4UD3zOeAIDnAJP6dvsAgf8znkCApAFQ+4z7fgMQM56AgO0ADfxY+wN+8DOev4CMAiT6K/KF/+AzngD/vALy+Tvy/oEIM55A/+4CJPo/8n7/EjOegP+/Alb6L/IEfekznr//AAAFAAEAAAAEAAUAAQAGAAIAAQAFAAYAAgAHAAMAAgAGAAcAAwAEAAAAAwAHAAQABAAJAAUABAAIAAkABQAKAAYABQAJAAoABgALAAcABgAKAAsABwAIAAQABwALAAgACAANAAkACAAMAA0ACQAOAAoACQANAA4ACgAPAAsACgAOAA8ACwAMAAgACwAPAAwADAARAA0ADAAQABEADQASAA4ADQARABIADgATAA8ADgASABMADwAQAAwADwATABAAEAAVABEAEAAUABUAEQAWABIAEQAVABYAEgAXABMAEgAWABcAEwAUABAAEwAXABQAFAAZABUAFAAYABkAFQAaABYAFQAZABoAFgAbABcAFgAaABsAFwAYABQAFwAbABgAGAAdABkAGAAcAB0AGQAeABoAGQAdAB4AGgAfABsAGgAeAB8AGwAcABgAGwAfABwAHAAhAB0AHAAgACEAHQAiAB4AHQAhACIAHgAjAB8AHgAiACMAHwAgABwAHwAjACAAIAAlACEAIAAkACUAIQAmACIAIQAlACYAIgAnACMAIgAmACcAIwAkACAAIwAnACQAJAApACUAJAAoACkAJQAqACYAJQApACoAJgArACcAJgAqACsAJwAoACQAJwArACgALAAwAC8ALAAtADAALQAxADAALQAuADEALwAzADIALwAwADMAMAA0ADMAMAAxADQAMgA2ADUAMgAzADYAMwA3ADYAMwA0ADcANQA5ADgANQA2ADkANgA6ADkANgA3ADoAOwA/AD4AOwA8AD8APABAAD8APAA9AEAAPgBCAEEAPgA/AEIAPwBDAEIAPwBAAEMAQQBFAEQAQQBCAEUAQgBGAEUAQgBDAEYARABIAEcARABFAEgARQBJAEgARQBGAEkASgBOAE0ASgBLAE4ASwBPAE4ASwBMAE8ATQBRAFAATQBOAFEATgBSAFEATgBPAFIAUABUAFMAUABRAFQAUQBVAFQAUQBSAFUAUwBXAFYAUwBUAFcAVABYAFcAVABVAFgAWQBdAFwAWQBaAF0AWgBeAF0AWgBbAF4AXABgAF8AXABdAGAAXQBhAGAAXQBeAGEAXwBjAGIAXwBgAGMAYABkAGMAYABhAGQAYgBmAGUAYgBjAGYAYwBnAGYAYwBkAGcAaABsAGsAaABpAGwAaQBtAGwAaQBqAG0AawBvAG4AawBsAG8AbABwAG8AbABtAHAAbgByAHEAbgBvAHIAbwBzAHIAbwBwAHMAcQB1AHQAcQByAHUAcgB2AHUAcgBzAHYAdwB7AHoAdwB4AHsAeAB8AHsAeAB5AHwAegB+AH0AegB7AH4AewB/AH4AewB8AH8AfQCBAIAAfQB+AIEAfgCCAIEAfgB/AIIAgACEAIMAgACBAIQAgQCFAIQAgQCCAIUAhgCKAIkAhgCHAIoAhwCLAIoAhwCIAIsAiQCNAIwAiQCKAI0AigCOAI0AigCLAI4AjACQAI8AjACNAJAAjQCRAJAAjQCOAJEAjwCTAJIAjwCQAJMAkACUAJMAkACRAJQAlQCZAJgAlQCWAJkAlgCaAJkAlgCXAJoAmACcAJsAmACZAJwAmQCdAJwAmQCaAJ0AmwCfAJ4AmwCcAJ8AnACgAJ8AnACdAKAAngCiAKEAngCfAKIAnwCjAKIAnwCgAKMApACoAKcApAClAKgApQCpAKgApQCmAKkApwCrAKoApwCoAKsAqACsAKsAqACpAKwAqgCuAK0AqgCrAK4AqwCvAK4AqwCsAK8ArQCxALAArQCuALEArgCyALEArgCvALIAswC3ALYAswC0ALcAtAC4ALcAtAC1ALgAtgC6ALkAtgC3ALoAtwC7ALoAtwC4ALsAuQC9ALwAuQC6AL0AugC+AL0AugC7AL4AvADAAL8AvAC9AMAAvQDBAMAAvQC+AMEAwgDGAMUAwgDDAMYAwwDHAMYAwwDEAMcAxQDJAMgAxQDGAMkAxgDKAMkAxgDHAMoAyADMAMsAyADJAMwAyQDNAMwAyQDKAM0AywDPAM4AywDMAM8AzADQAM8AzADNANAA0QDVANQA0QDSANUA0gDWANUA0gDTANYA1ADYANcA1ADVANgA1QDZANgA1QDWANkA1wDbANoA1wDYANsA2ADcANsA2ADZANwA2gDeAN0A2gDbAN4A2wDfAN4A2wDcAN8A4ADlAOEA4ADkAOUA4QDmAOIA4QDlAOYA4gDnAOMA4gDmAOcA4wDkAOAA4wDnAOQA5ADpAOUA5ADoAOkA5QDqAOYA5QDpAOoA5gDrAOcA5gDqAOsA5wDoAOQA5wDrAOgA6ADtAOkA6ADsAO0A6QDuAOoA6QDtAO4A6gDvAOsA6gDuAO8A6wDsAOgA6wDvAOwA7ADxAO0A7ADwAPEA7QDyAO4A7QDxAPIA7gDzAO8A7gDyAPMA7wDwAOwA7wDzAPAA8AD1APEA8AD0APUA8QD2APIA8QD1APYA8gD3APMA8gD2APcA8wD0APAA8wD3APQA9AD5APUA9AD4APkA9QD6APYA9QD5APoA9gD7APcA9gD6APsA9wD4APQA9wD7APgA+AD9APkA+AD8AP0A+QD+APoA+QD9AP4A+gD/APsA+gD+AP8A+wD8APgA+wD/APwA/AABAf0A/AAAAQEB/QACAf4A/QABAQIB/gADAf8A/gACAQMB/wAAAfwA/wADAQABAAEFAQEBAAEEAQUBAQEGAQIBAQEFAQYBAgEHAQMBAgEGAQcBAwEEAQABAwEHAQQBBAEJAQUBBAEIAQkBBQEKAQYBBQEJAQoBBgELAQcBBgEKAQsBBwEIAQQBBwELAQgBDAEQAQ8BDAENARABDQERARABDQEOAREBDwETARIBDwEQARMBEAEUARMBEAERARQBEgEWARUBEgETARYBEwEXARYBEwEUARcBFQEZARgBFQEWARkBFgEaARkBFgEXARoBGwEfAR4BGwEcAR8BHAEgAR8BHAEdASABHgEiASEBHgEfASIBHwEjASIBHwEgASMBIQElASQBIQEiASUBIgEmASUBIgEjASYBJAEoAScBJAElASgBJQEpASgBJQEmASkBKgEuAS0BKgErAS4BKwEvAS4BKwEsAS8BLQExATABLQEuATEBLgEyATEBLgEvATIBMAE0ATMBMAExATQBMQE1ATQBMQEyATUBMwE3ATYBMwE0ATcBNAE4ATcBNAE1ATgBOQE9ATwBOQE6AT0BOgE+AT0BOgE7AT4BPAFAAT8BPAE9AUABPQFBAUABPQE+AUEBPwFDAUIBPwFAAUMBQAFEAUMBQAFBAUQBQgFGAUUBQgFDAUYBQwFHAUYBQwFEAUcBSAFMAUsBSAFJAUwBSQFNAUwBSQFKAU0BSwFPAU4BSwFMAU8BTAFQAU8BTAFNAVABTgFSAVEBTgFPAVIBTwFTAVIBTwFQAVMBUQFVAVQBUQFSAVUBUgFWAVUBUgFTAVYBVwFbAVoBVwFYAVsBWAFcAVsBWAFZAVwBWgFeAV0BWgFbAV4BWwFfAV4BWwFcAV8BXQFhAWABXQFeAWEBXgFiAWEBXgFfAWIBYAFkAWMBYAFhAWQBYQFlAWQBYQFiAWUBZgFqAWkBZgFnAWoBZwFrAWoBZwFoAWsBaQFtAWwBaQFqAW0BagFuAW0BagFrAW4BbAFwAW8BbAFtAXABbQFxAXABbQFuAXEBbwFzAXIBbwFwAXMBcAF0AXMBcAFxAXQBdQF5AXgBdQF2AXkBdgF6AXkBdgF3AXoBeAF8AXsBeAF5AXwBeQF9AXwBeQF6AX0BewF/AX4BewF8AX8BfAGAAX8BfAF9AYABfgGCAYEBfgF/AYIBfwGDAYIBfwGAAYMBhAGIAYcBhAGFAYgBhQGJAYgBhQGGAYkBhwGLAYoBhwGIAYsBiAGMAYsBiAGJAYwBigGOAY0BigGLAY4BiwGPAY4BiwGMAY8BjQGRAZABjQGOAZEBjgGSAZEBjgGPAZIBkwGXAZYBkwGUAZcBlAGYAZcBlAGVAZgBlgGaAZkBlgGXAZoBlwGbAZoBlwGYAZsBmQGdAZwBmQGaAZ0BmgGeAZ0BmgGbAZ4BnAGgAZ8BnAGdAaABnQGhAaABnQGeAaEBogGmAaUBogGjAaYBowGnAaYBowGkAacBpQGpAagBpQGmAakBpgGqAakBpgGnAaoBqAGsAasBqAGpAawBqQGtAawBqQGqAa0BqwGvAa4BqwGsAa8BrAGwAa8BrAGtAbABsQG1AbQBsQGyAbUBsgG2AbUBsgGzAbYBtAG4AbcBtAG1AbgBtQG5AbgBtQG2AbkBtwG7AboBtwG4AbsBuAG8AbsBuAG5AbwBugG+Ab0BugG7Ab4BuwG/Ab4BuwG8Ab8BwAHFAcEBwAHEAcUBwQHGAcIBwQHFAcYBwgHHAcMBwgHGAccBwwHEAcABwwHHAcQBxAHIAcUBxQHIAckBxQHJAcYBxgHJAcoBxgHKAccBxwHKAcsBxwHLAcQBxAHLAcgByAHNAckByAHMAc0ByQHOAcoByQHNAc4BygHPAcsBygHOAc8BywHMAcgBywHPAcwBzAHRAc0BzAHQAdEBzQHSAc4BzQHRAdIBzgHTAc8BzgHSAdMBzwHQAcwBzwHTAdAB0AHVAdEB0AHUAdUB0QHWAdIB0QHVAdYB0gHXAdMB0gHWAdcB0wHUAdAB0wHXAdQB1AHZAdUB1AHYAdkB1QHaAdYB1QHZAdoB1gHbAdcB1gHaAdsB1wHYAdQB1wHbAdgB2AHdAdkB2AHcAd0B2QHeAdoB2QHdAd4B2gHfAdsB2gHeAd8B2wHcAdgB2wHfAdwB3AHhAd0B3AHgAeEB3QHiAd4B3QHhAeIB3gHjAd8B3gHiAeMB3wHgAdwB3wHjAeAB4AHlAeEB4AHkAeUB4QHmAeIB4QHlAeYB4gHnAeMB4gHmAecB4wHkAeAB4wHnAeQB5AHpAeUB5AHoAekB5QHqAeYB5QHpAeoB5gHrAecB5gHqAesB5wHoAeQB5wHrAegB7AHwAe8B7AHtAfAB7QHxAfAB7QHuAfEB7wHzAfIB7wHwAfMB8AH0AfMB8AHxAfQB8gH2AfUB8gHzAfYB8wH3AfYB8wH0AfcB9QH5AfgB9QH2AfkB9gH6AfkB9gH3AfoB+wH/Af4B+wH8Af8B/AEAAv8B/AH9AQAC/gECAgEC/gH/AQIC/wEDAgIC/wEAAgMCAQIFAgQCAQICAgUCAgIGAgUCAgIDAgYCBAIIAgcCBAIFAggCBQIJAggCBQIGAgkCCgIOAg0CCgILAg4CCwIPAg4CCwIMAg8CDQIRAhACDQIOAhECDgISAhECDgIPAhICEAIUAhMCEAIRAhQCEQIVAhQCEQISAhUCEwIXAhYCEwIUAhcCFAIYAhcCFAIVAhgCGQIdAhwCGQIaAh0CGgIeAh0CGgIbAh4CHAIgAh8CHAIdAiACHQIhAiACHQIeAiECHwIjAiICHwIgAiMCIAIkAiMCIAIhAiQCIgImAiUCIgIjAiYCIwInAiYCIwIkAicCKAIsAisCKAIpAiwCKQItAiwCKQIqAi0CKwIvAi4CKwIsAi8CLAIwAi8CLAItAjACLgIyAjECLgIvAjICLwIzAjICLwIwAjMCMQI1AjQCMQIyAjUCMgI2AjUCMgIzAjYCNwI7AjoCNwI4AjsCOAI8AjsCOAI5AjwCOgI+Aj0COgI7Aj4COwI/Aj4COwI8Aj8CPQJBAkACPQI+AkECPgJCAkECPgI/AkICQAJEAkMCQAJBAkQCQQJFAkQCQQJCAkUCRgJKAkkCRgJHAkoCRwJLAkoCRwJIAksCSQJNAkwCSQJKAk0CSgJOAk0CSgJLAk4CTAJQAk8CTAJNAlACTQJRAlACTQJOAlECTwJTAlICTwJQAlMCUAJUAlMCUAJRAlQCVQJZAlgCVQJWAlkCVgJaAlkCVgJXAloCWAJcAlsCWAJZAlwCWQJdAlwCWQJaAl0CWwJfAl4CWwJcAl8CXAJgAl8CXAJdAmACXgJiAmECXgJfAmICXwJjAmICXwJgAmMCZAJoAmcCZAJlAmgCZQJpAmgCZQJmAmkCZwJrAmoCZwJoAmsCaAJsAmsCaAJpAmwCagJuAm0CagJrAm4CawJvAm4CawJsAm8CbQJxAnACbQJuAnECbgJyAnECbgJvAnICcwJ3AnYCcwJ0AncCdAJ4AncCdAJ1AngCdgJ6AnkCdgJ3AnoCdwJ7AnoCdwJ4AnsCeQJ9AnwCeQJ6An0CegJ+An0CegJ7An4CfAKAAn8CfAJ9AoACfQKBAoACfQJ+AoECggKGAoUCggKDAoYCgwKHAoYCgwKEAocChQKJAogChQKGAokChgKKAokChgKHAooCiAKMAosCiAKJAowCiQKNAowCiQKKAo0CiwKPAo4CiwKMAo8CjAKQAo8CjAKNApACkQKVApQCkQKSApUCkgKWApUCkgKTApYClAKYApcClAKVApgClQKZApgClQKWApkClwKbApoClwKYApsCmAKcApsCmAKZApwCmgKeAp0CmgKbAp4CmwKfAp4CmwKcAp8CoAKlAqECoAKkAqUCoQKmAqICoQKlAqYCogKnAqMCogKmAqcCowKkAqACowKnAqQCpAKoAqUCpQKoAqkCpQKpAqYCpgKpAqoCpgKqAqcCpwKqAqsCpwKrAqQCpAKrAqgCqAKtAqkCqAKsAq0CqQKuAqoCqQKtAq4CqgKvAqsCqgKuAq8CqwKsAqgCqwKvAqwCrAKxAq0CrAKwArECrQKyAq4CrQKxArICrgKzAq8CrgKyArMCrwKwAqwCrwKzArACsAK1ArECsAK0ArUCsQK2ArICsQK1ArYCsgK3ArMCsgK2ArcCswK0ArACswK3ArQCtAK5ArUCtAK4ArkCtQK6ArYCtQK5AroCtgK7ArcCtgK6ArsCtwK4ArQCtwK7ArgCuAK9ArkCuAK8Ar0CuQK+AroCuQK9Ar4CugK/ArsCugK+Ar8CuwK8ArgCuwK/ArwCvALBAr0CvALAAsECvQLCAr4CvQLBAsICvgLDAr8CvgLCAsMCvwLAArwCvwLDAsACwALFAsECwALEAsUCwQLGAsICwQLFAsYCwgLHAsMCwgLGAscCwwLEAsACwwLHAsQCxALJAsUCxALIAskCxQLKAsYCxQLJAsoCxgLLAscCxgLKAssCxwLIAsQCxwLLAsgCzALQAs8CzALNAtACzQLRAtACzQLOAtECzwLTAtICzwLQAtMC0ALUAtMC0ALRAtQC0gLWAtUC0gLTAtYC0wLXAtYC0wLUAtcC1QLZAtgC1QLWAtkC1gLaAtkC1gLXAtoC2wLfAt4C2wLcAt8C3ALgAt8C3ALdAuAC3gLiAuEC3gLfAuIC3wLjAuIC3wLgAuMC4QLlAuQC4QLiAuUC4gLmAuUC4gLjAuYC5ALoAucC5ALlAugC5QLpAugC5QLmAukC6gLuAu0C6gLrAu4C6wLvAu4C6wLsAu8C7QLxAvAC7QLuAvEC7gLyAvEC7gLvAvIC8AL0AvMC8ALxAvQC8QL1AvQC8QLyAvUC8wL3AvYC8wL0AvcC9AL4AvcC9AL1AvgC+QL9AvwC+QL6Av0C+gL+Av0C+gL7Av4C/AIAA/8C/AL9AgAD/QIBAwAD/QL+AgED/wIDAwID/wIAAwMDAAMEAwMDAAMBAwQDAgMGAwUDAgMDAwYDAwMHAwYDAwMEAwcDCAMMAwsDCAMJAwwDCQMNAwwDCQMKAw0DCwMPAw4DCwMMAw8DDAMQAw8DDAMNAxADDgMSAxEDDgMPAxIDDwMTAxIDDwMQAxMDEQMVAxQDEQMSAxUDEgMWAxUDEgMTAxYDFwMbAxoDFwMYAxsDGAMcAxsDGAMZAxwDGgMeAx0DGgMbAx4DGwMfAx4DGwMcAx8DHQMhAyADHQMeAyEDHgMiAyEDHgMfAyIDIAMkAyMDIAMhAyQDIQMlAyQDIQMiAyUDJgMqAykDJgMnAyoDJwMrAyoDJwMoAysDKQMtAywDKQMqAy0DKgMuAy0DKgMrAy4DLAMwAy8DLAMtAzADLQMxAzADLQMuAzEDLwMzAzIDLwMwAzMDMAM0AzMDMAMxAzQDNQM5AzgDNQM2AzkDNgM6AzkDNgM3AzoDOAM8AzsDOAM5AzwDOQM9AzwDOQM6Az0DOwM/Az4DOwM8Az8DPANAAz8DPAM9A0ADPgNCA0EDPgM/A0IDPwNDA0IDPwNAA0MDRANIA0cDRANFA0gDRQNJA0gDRQNGA0kDRwNLA0oDRwNIA0sDSANMA0sDSANJA0wDSgNOA00DSgNLA04DSwNPA04DSwNMA08DTQNRA1ADTQNOA1EDTgNSA1EDTgNPA1IDUwNXA1YDUwNUA1cDVANYA1cDVANVA1gDVgNaA1kDVgNXA1oDVwNbA1oDVwNYA1sDWQNdA1wDWQNaA10DWgNeA10DWgNbA14DXANgA18DXANdA2ADXQNhA2ADXQNeA2EDYgNmA2UDYgNjA2YDYwNnA2YDYwNkA2cDZQNpA2gDZQNmA2kDZgNqA2kDZgNnA2oDaANsA2sDaANpA2wDaQNtA2wDaQNqA20DawNvA24DawNsA28DbANwA28DbANtA3ADcQN1A3QDcQNyA3UDcgN2A3UDcgNzA3YDdAN4A3cDdAN1A3gDdQN5A3gDdQN2A3kDdwN7A3oDdwN4A3sDeAN8A3sDeAN5A3wDegN+A30DegN7A34DewN/A34DewN8A38DgAOFA4EDgAOEA4UDgQOGA4IDgQOFA4YDggOHA4MDggOGA4cDgwOEA4ADgwOHA4QDhAOJA4UDhAOIA4kDhQOKA4YDhQOJA4oDhgOLA4cDhgOKA4sDhwOIA4QDhwOLA4gDjAORA40DjAOQA5EDjQOSA44DjQORA5IDjgOTA48DjgOSA5MDjwOQA4wDjwOTA5ADkAOVA5EDkAOUA5UDkQOWA5IDkQOVA5YDkgOXA5MDkgOWA5cDkwOUA5ADkwOXA5QDmAOdA5kDmAOcA50DmQOeA5oDmQOdA54DmgOfA5sDmgOeA58DmwOcA5gDmwOfA5wDnAOhA50DnAOgA6EDnQOiA54DnQOhA6IDngOjA58DngOiA6MDnwOgA5wDnwOjA6ADpAOpA6UDpAOoA6kDpQOqA6YDpQOpA6oDpgOrA6cDpgOqA6sDpwOoA6QDpwOrA6gDqAOtA6kDqAOsA60DqQOuA6oDqQOtA64DqgOvA6sDqgOuA68DqwOsA6gDqwOvA6wD","+gPQDrb8MPhyAf8BfzO2AACU+zD4UACBAQAztkAAtvww+C7/AQGBM7aAANj9MPhQAH8BATO2vwC2/In9ZgEX/H0ztgAapftq/UkAg+sHM7ZAGrb8x/06//wHgTO2gBrH/eb9VwB8F+8ztr8aavm+CCYDNQFzM7YAMwT4MwiWApnAJTO2QDNk+L4IIAHZCogztoAzyvlJCbABZ0DaM7a/M7L0Jg+JBT4DbzO2AE2I83EO/gStqywztkBNs/MmD7gDxAOQM7aATd302g9DBFFX1DO2v02N788UVQhABG0ztgBmj+4ZFNMHuKApM7ZAZp3uzxS3BsIEkTO2gGab74YVOQdGYtgztr9mF+ptGWsLQQVtM7YAgEvpuBjtCsWVIjO2QIA/6W0Z/QnABZIztoCAC+oiGnsKOG3fM7a/gFzkxRywDkAGbTO2AJnE4xgcMg7XihgztkCZoePFHHANwAaSM7aAmTnkch3tDSd36jO2v5lf3rQeBhI9Bm8ztgCy+t0aHooR7IMMM7ZAssXdtB70EMEGkjO2gLIp3k8fcBESffcztr+yHdgzH1MVOQZxM7YAzOXXsx7gFAGBATO2QMyn1zMfcRTDBZEztoDM39eyH+QU/H8DM7a/zJXRUh58GDQEdDO2AOV90fUdHhgVg/cztkDlQ9FSHtAXxgSPM7aA5VvRsB4uGOh8DTO2v+XCyj8cZRsy/3UztgD/ucoKHC0bHYXzM7ZA/5TKPxwBG8kAjTO2gP+eynMcORvfehAztr//vvEBEgIGKGJGOq0AAMPxAxL8BT1jMzqtgADJ8f8R9wVOXyA6rf8ASe33E9MFGG47Oq0AOJvvjxSqAzJvJjqtgDjt8WATggFGags6rf84iOpcFRMD/HoiOq0AffXsKhbRABd9BzqtgH1i748UkP4zc+46rf991OddFRQA33sCOq0AxDXq+RXd/fZ85TqtgMSW7MIUp/sWdNI6rf/E7ud1FHX7zXLpOq0A//TndxRw++Rz0jqtgP/553QUa/v8bcA6rf//bPFmEjAGFlyrOr8AAGXxaxIyBv5hrjq/gABe8WoSNAbjYrU6v/8ADfVtEzwIJWW9Or8AODjy3BQNCQVtvjq/gDhj76QU3gnmb8g6v/84MfZyFLQLNW3cOr8AfTvzZBaPDBN75Tq/gH1F8BgWaQ3wfe46v/99L/exFFsPPm8BOr8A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/1EQVB3tLUxfIzrP//8wAFD77P4fAIUzngAAAAA4+gAACYECM55AAND/UPsUAfQAfjOegAAAAGj8AAAJfwIznr8AvwRQ+xQAHgOFM54AgI4Ek/rMAAGBADOeQIB9BFD7igHzA34znoCArgQN/NIAEH4DM56/gOMNJPo8Ah3/hDOeAP/UDfL5bAL4gf8znkD/0Q0k+p4C8f9+M56A/+ANVvpuAhd9BDOev/8XAVD7GAB9ABQzngAAAAA4+gAA/4EKM55AAOn+UPvo/4EA/zOegAAAAGj8AAD/fwkznr8AVgBQ+7wEfQMUM54AgJr/k/qcBACBATOeQIDb/lD7mwSBA/4znoCAl/8N/LsE/34QM56/gPr+JPoHDn7/EjOeAP/J/vL5/A0BgfgznkD/l/4k+v4Ngf/8M56A/8j+VvoJDv59FzOev//F/1D7EgHcAHozngAAAAA4+gAA94H+M55AADsAUPvu/hIAgjOegAAAAGj8AAD3f/4znr8AQ/tQ+7v/3QN6M54AgHv7k/oF//+BADOeQICU+1D7SP4SA4IznoCAXPsN/P7+8H79M56/gDfyJPo2/d7/ejOeAP9I8vL5Bv0IgQIznkD/TPIk+tT8FP+DM56A/zzyVvoE/ep9+zOev//p/lD76f+DAOwzngAAAAA4+gAAAYH2M55AABcBUPsXAH8AATOegAAAAGj8AAABf/cznr8Ap/9Q+0T7ggPtM54AgGMAk/pk+wCB/zOeQIAiAVD7ZPt/AwIznoCAZgAN/ET7AX7wM56/gPwAJPr48YL/7jOeAP8tAfL5A/L/gQgznkD/YAEk+gHyf/8DM56A/y4BVvr28QJ96TOev/8AAAUAAQAAAAQABQABAAYAAgABAAUABgACAAcAAwACAAYABwADAAQAAAADAAcABAAEAAkABQAEAAgACQAFAAoABgAFAAkACgAGAAsABwAGAAoACwAHAAgABAAHAAsACAAIAA0ACQAIAAwADQAJAA4ACgAJAA0ADgAKAA8ACwAKAA4ADwALAAwACAALAA8ADAAMABEADQAMABAAEQANABIADgANABEAEgAOABMADwAOABIAEwAPABAADAAPABMAEAAQABUAEQAQABQAFQARABYAEgARABUAFgASABcAEwASABYAFwATABQAEAATABcAFAAUABkAFQAUABgAGQAVABoAFgAVABkAGgAWABsAFwAWABoAGwAXABgAFAAXABsAGAAYAB0AGQAYABwAHQAZAB4AGgAZAB0AHgAaAB8AGwAaAB4AHwAbABwAGAAbAB8AHAAcACEAHQAcACAAIQAdACIAHgAdACEAIgAeACMAHwAeACIAIwAfACAAHAAfACMAIAAgACUAIQAgACQAJQAhACYAIgAhACUAJgAiACcAIwAiACYAJwAjACQAIAAjACcAJAAkACkAJQAkACgAKQAlACoAJgAlACkAKgAmACsAJwAmACoAKwAnACgAJAAnACsAKAAsADAALwAsAC0AMAAtADEAMAAtAC4AMQAvADMAMgAvADAAMwAwADQAMwAwADEANAAyADYANQAyADMANgAzADcANgAzADQANwA1ADkAOAA1ADYAOQA2ADoAOQA2ADcAOgA7AD8APgA7ADwAPwA8AEAAPwA8AD0AQAA+AEIAQQA+AD8AQgA/AEMAQgA/AEAAQwBBAEUARABBAEIARQBCAEYARQBCAEMARgBEAEgARwBEAEUASABFAEkASABFAEYASQBKAE4ATQBKAEsATgBLAE8ATgBLAEwATwBNAFEAUABNAE4AUQBOAFIAUQBOAE8AUgBQAFQAUwBQAFEAVABRAFUAVABRAFIAVQBTAFcAVgBTAFQAVwBUAFgAVwBUAFUAWABZAF0AXABZAFoAXQBaAF4AXQBaAFsAXgBcAGAAXwBcAF0AYABdAGEAYABdAF4AYQBfAGMAYgBfAGAAYwBgAGQAYwBgAGEAZABiAGYAZQBiAGMAZgBjAGcAZgBjAGQAZwBoAGwAawBoAGkAbABpAG0AbABpAGoAbQBrAG8AbgBrAGwAbwBsAHAAbwBsAG0AcABuAHIAcQBuAG8AcgBvAHMAcgBvAHAAcwBxAHUAdABxAHIAdQByAHYAdQByAHMAdgB3AHsAegB3AHgAewB4AHwAewB4AHkAfAB6AH4AfQB6AHsAfgB7AH8AfgB7AHwAfwB9AIEAgAB9AH4AgQB+AIIAgQB+AH8AggCAAIQAgwCAAIEAhACBAIUAhACBAIIAhQCGAIoAiQCGAIcAigCHAIsAigCHAIgAiwCJAI0AjACJAIoAjQCKAI4AjQCKAIsAjgCMAJAAjwCMAI0AkACNAJEAkACNAI4AkQCPAJMAkgCPAJAAkwCQAJQAkwCQAJEAlACVAJkAmACVAJYAmQCWAJoAmQCWAJcAmgCYAJwAmwCYAJkAnACZAJ0AnACZAJoAnQCbAJ8AngCbAJwAnwCcAKAAnwCcAJ0AoACeAKIAoQCeAJ8AogCfAKMAogCfAKAAowCkAKgApwCkAKUAqAClAKkAqAClAKYAqQCnAKsAqgCnAKgAqwCoAKwAqwCoAKkArACqAK4ArQCqAKsArgCrAK8ArgCrAKwArwCtALEAsACtAK4AsQCuALIAsQCuAK8AsgCzALcAtgCzALQAtwC0ALgAtwC0ALUAuAC2ALoAuQC2ALcAugC3ALsAugC3ALgAuwC5AL0AvAC5ALoAvQC6AL4AvQC6ALsAvgC8AMAAvwC8AL0AwAC9AMEAwAC9AL4AwQDCAMcAwwDCAMYAxwDDAMgAxADDAMcAyADEAMkAxQDEAMgAyQDFAMYAwgDFAMkAxgDGAMsAxwDGAMoAywDHAMwAyADHAMsAzADIAM0AyQDIAMwAzQDJAMoAxgDJAM0AygDKAM8AywDKAM4AzwDLANAAzADLAM8A0ADMANEAzQDMANAA0QDNAM4AygDNANEAzgDOANMAzwDOANIA0wDPANQA0ADPANMA1ADQANUA0QDQANQA1QDRANIAzgDRANUA0gDSANcA0wDSANYA1wDTANgA1ADTANcA2ADUANkA1QDUANgA2QDVANYA0gDVANkA1gDWANsA1wDWANoA2wDXANwA2ADXANsA3ADYAN0A2QDYANwA3QDZANoA1gDZAN0A2gDaAN8A2wDaAN4A3wDbAOAA3ADbAN8A4ADcAOEA3QDcAOAA4QDdAN4A2gDdAOEA3gDeAOMA3wDeAOIA4wDfAOQA4ADfAOMA5ADgAOUA4QDgAOQA5QDhAOIA3gDhAOUA4gDiAOcA4wDiAOYA5wDjAOgA5ADjAOcA6ADkAOkA5QDkAOgA6QDlAOYA4gDlAOkA5gDmAOsA5wDmAOoA6wDnAOwA6ADnAOsA7ADoAO0A6QDoAOwA7QDpAOoA5gDpAO0A6gDuAPIA8QDuAO8A8gDvAPMA8gDvAPAA8wDxAPUA9ADxAPIA9QDyAPYA9QDyAPMA9gD0APgA9wD0APUA+AD1APkA+AD1APYA+QD3APsA+gD3APgA+wD4APwA+wD4APkA/AD9AAEBAAH9AP4AAQH+AAIBAQH+AP8AAgEAAQQBAwEAAQEBBAEBAQUBBAEBAQIBBQEDAQcBBgEDAQQBBwEEAQgBBwEEAQUBCAEGAQoBCQEGAQcBCgEHAQsBCgEHAQgBCwEMARABDwEMAQ0BEAENAREBEAENAQ4BEQEPARMBEgEPARABEwEQARQBEwEQAREBFAESARYBFQESARMBFgETARcBFgETARQBFwEVARkBGAEVARYBGQEWARoBGQEWARcBGgEbAR8BHgEbARwBHwEcASABHwEcAR0BIAEeASIBIQEeAR8BIgEfASMBIgEfASABIwEhASUBJAEhASIBJQEiASYBJQEiASMBJgEkASgBJwEkASUBKAElASkBKAElASYBKQEqAS4BLQEqASsBLgErAS8BLgErASwBLwEtATEBMAEtAS4BMQEuATIBMQEuAS8BMgEwATQBMwEwATEBNAExATUBNAExATIBNQEzATcBNgEzATQBNwE0ATgBNwE0ATUBOAE5AT0BPAE5AToBPQE6AT4BPQE6ATsBPgE8AUABPwE8AT0BQAE9AUEBQAE9AT4BQQE/AUMBQgE/AUABQwFAAUQBQwFAAUEBRAFCAUYBRQFCAUMBRgFDAUcBRgFDAUQBRwFIAUwBSwFIAUkBTAFJAU0BTAFJAUoBTQFLAU8BTgFLAUwBTwFMAVABTwFMAU0BUAFOAVIBUQFOAU8BUgFPAVMBUgFPAVABUwFRAVUBVAFRAVIBVQFSAVYBVQFSAVMBVgFXAVsBWgFXAVgBWwFYAVwBWwFYAVkBXAFaAV4BXQFaAVsBXgFbAV8BXgFbAVwBXwFdAWEBYAFdAV4BYQFeAWIBYQFeAV8BYgFgAWQBYwFgAWEBZAFhAWUBZAFhAWIBZQFmAWoBaQFmAWcBagFnAWsBagFnAWgBawFpAW0BbAFpAWoBbQFqAW4BbQFqAWsBbgFsAXABbwFsAW0BcAFtAXEBcAFtAW4BcQFvAXMBcgFvAXABcwFwAXQBcwFwAXEBdAF1AXkBeAF1AXYBeQF2AXoBeQF2AXcBegF4AXwBewF4AXkBfAF5AX0BfAF5AXoBfQF7AX8BfgF7AXwBfwF8AYABfwF8AX0BgAF+AYIBgQF+AX8BggF/AYMBggF/AYABgwGEAYkBhQGEAYgBiQGFAYoBhgGFAYkBigGGAYsBhwGGAYoBiwGHAYgBhAGHAYsBiAGIAYwBiQGJAYwBjQGJAY0BigGKAY0BjgGKAY4BiwGLAY4BjwGLAY8BiAGIAY8BjAGMAZEBjQGMAZABkQGNAZIBjgGNAZEBkgGOAZMBjwGOAZIBkwGPAZABjAGPAZMBkAGQAZUBkQGQAZQBlQGRAZYBkgGRAZUBlgGSAZcBkwGSAZYBlwGTAZQBkAGTAZcBlAGUAZkBlQGUAZgBmQGVAZoBlgGVAZkBmgGWAZsBlwGWAZoBmwGXAZgBlAGXAZsBmAGYAZ0BmQGYAZwBnQGZAZ4BmgGZAZ0BngGaAZ8BmwGaAZ4BnwGbAZwBmAGbAZ8BnAGcAaEBnQGcAaABoQGdAaIBngGdAaEBogGeAaMBnwGeAaIBowGfAaABnAGfAaMBoAGgAaUBoQGgAaQBpQGhAaYBogGhAaUBpgGiAacBowGiAaYBpwGjAaQBoAGjAacBpAGkAakBpQGkAagBqQGlAaoBpgGlAakBqgGmAasBpwGmAaoBqwGnAagBpAGnAasBqAGoAa0BqQGoAawBrQGpAa4BqgGpAa0BrgGqAa8BqwGqAa4BrwGrAawBqAGrAa8BrAGwAbQBswGwAbEBtAGxAbUBtAGxAbIBtQGzAbcBtgGzAbQBtwG0AbgBtwG0AbUBuAG2AboBuQG2AbcBugG3AbsBugG3AbgBuwG5Ab0BvAG5AboBvQG6Ab4BvQG6AbsBvgG/AcMBwgG/AcABwwHAAcQBwwHAAcEBxAHCAcYBxQHCAcMBxgHDAccBxgHDAcQBxwHFAckByAHFAcYByQHGAcoByQHGAccBygHIAcwBywHIAckBzAHJAc0BzAHJAcoBzQHOAdIB0QHOAc8B0gHPAdMB0gHPAdAB0wHRAdUB1AHRAdIB1QHSAdYB1QHSAdMB1gHUAdgB1wHUAdUB2AHVAdkB2AHVAdYB2QHXAdsB2gHXAdgB2wHYAdwB2wHYAdkB3AHdAeEB4AHdAd4B4QHeAeIB4QHeAd8B4gHgAeQB4wHgAeEB5AHhAeUB5AHhAeIB5QHjAecB5gHjAeQB5wHkAegB5wHkAeUB6AHmAeoB6QHmAecB6gHnAesB6gHnAegB6wHsAfAB7wHsAe0B8AHtAfEB8AHtAe4B8QHvAfMB8gHvAfAB8wHwAfQB8wHwAfEB9AHyAfYB9QHyAfMB9gHzAfcB9gHzAfQB9wH1AfkB+AH1AfYB+QH2AfoB+QH2AfcB+gH7Af8B/gH7AfwB/wH8AQAC/wH8Af0BAAL+AQICAQL+Af8BAgL/AQMCAgL/AQACAwIBAgUCBAIBAgICBQICAgYCBQICAgMCBgIEAggCBwIEAgUCCAIFAgkCCAIFAgYCCQIKAg4CDQIKAgsCDgILAg8CDgILAgwCDwINAhECEAINAg4CEQIOAhICEQIOAg8CEgIQAhQCEwIQAhECFAIRAhUCFAIRAhICFQITAhcCFgITAhQCFwIUAhgCFwIUAhUCGAIZAh0CHAIZAhoCHQIaAh4CHQIaAhsCHgIcAiACHwIcAh0CIAIdAiECIAIdAh4CIQIfAiMCIgIfAiACIwIgAiQCIwIgAiECJAIiAiYCJQIiAiMCJgIjAicCJgIjAiQCJwIoAiwCKwIoAikCLAIpAi0CLAIpAioCLQIrAi8CLgIrAiwCLwIsAjACLwIsAi0CMAIuAjICMQIuAi8CMgIvAjMCMgIvAjACMwIxAjUCNAIxAjICNQIyAjYCNQIyAjMCNgI3AjsCOgI3AjgCOwI4AjwCOwI4AjkCPAI6Aj4CPQI6AjsCPgI7Aj8CPgI7AjwCPwI9AkECQAI9Aj4CQQI+AkICQQI+Aj8CQgJAAkQCQwJAAkECRAJBAkUCRAJBAkICRQJGAksCRwJGAkoCSwJHAkwCSAJHAksCTAJIAk0CSQJIAkwCTQJJAkoCRgJJAk0CSgJKAk4CSwJLAk4CTwJLAk8CTAJMAk8CUAJMAlACTQJNAlACUQJNAlECSgJKAlECTgJOAlMCTwJOAlICUwJPAlQCUAJPAlMCVAJQAlUCUQJQAlQCVQJRAlICTgJRAlUCUgJSAlcCUwJSAlYCVwJTAlgCVAJTAlcCWAJUAlkCVQJUAlgCWQJVAlYCUgJVAlkCVgJWAlsCVwJWAloCWwJXAlwCWAJXAlsCXAJYAl0CWQJYAlwCXQJZAloCVgJZAl0CWgJaAl8CWwJaAl4CXwJbAmACXAJbAl8CYAJcAmECXQJcAmACYQJdAl4CWgJdAmECXgJeAmMCXwJeAmICYwJfAmQCYAJfAmMCZAJgAmUCYQJgAmQCZQJhAmICXgJhAmUCYgJiAmcCYwJiAmYCZwJjAmgCZAJjAmcCaAJkAmkCZQJkAmgCaQJlAmYCYgJlAmkCZgJmAmsCZwJmAmoCawJnAmwCaAJnAmsCbAJoAm0CaQJoAmwCbQJpAmoCZgJpAm0CagJqAm8CawJqAm4CbwJrAnACbAJrAm8CcAJsAnECbQJsAnACcQJtAm4CagJtAnECbgJyAnYCdQJyAnMCdgJzAncCdgJzAnQCdwJ1AnkCeAJ1AnYCeQJ2AnoCeQJ2AncCegJ4AnwCewJ4AnkCfAJ5An0CfAJ5AnoCfQJ7An8CfgJ7AnwCfwJ8AoACfwJ8An0CgAKBAoUChAKBAoIChQKCAoYChQKCAoMChgKEAogChwKEAoUCiAKFAokCiAKFAoYCiQKHAosCigKHAogCiwKIAowCiwKIAokCjAKKAo4CjQKKAosCjgKLAo8CjgKLAowCjwKQApQCkwKQApEClAKRApUClAKRApIClQKTApcClgKTApQClwKUApgClwKUApUCmAKWApoCmQKWApcCmgKXApsCmgKXApgCmwKZAp0CnAKZApoCnQKaAp4CnQKaApsCngKfAqMCogKfAqACowKgAqQCowKgAqECpAKiAqYCpQKiAqMCpgKjAqcCpgKjAqQCpwKlAqkCqAKlAqYCqQKmAqoCqQKmAqcCqgKoAqwCqwKoAqkCrAKpAq0CrAKpAqoCrQKuArICsQKuAq8CsgKvArMCsgKvArACswKxArUCtAKxArICtQKyArYCtQKyArMCtgK0ArgCtwK0ArUCuAK1ArkCuAK1ArYCuQK3ArsCugK3ArgCuwK4ArwCuwK4ArkCvAK9AsECwAK9Ar4CwQK+AsICwQK+Ar8CwgLAAsQCwwLAAsECxALBAsUCxALBAsICxQLDAscCxgLDAsQCxwLEAsgCxwLEAsUCyALGAsoCyQLGAscCygLHAssCygLHAsgCywLMAtACzwLMAs0C0ALNAtEC0ALNAs4C0QLPAtMC0gLPAtAC0wLQAtQC0wLQAtEC1ALSAtYC1QLSAtMC1gLTAtcC1gLTAtQC1wLVAtkC2ALVAtYC2QLWAtoC2QLWAtcC2gLbAt8C3gLbAtwC3wLcAuAC3wLcAt0C4ALeAuIC4QLeAt8C4gLfAuMC4gLfAuAC4wLhAuUC5ALhAuIC5QLiAuYC5QLiAuMC5gLkAugC5wLkAuUC6ALlAukC6ALlAuYC6QLqAu4C7QLqAusC7gLrAu8C7gLrAuwC7wLtAvEC8ALtAu4C8QLuAvIC8QLuAu8C8gLwAvQC8wLwAvEC9ALxAvUC9ALxAvIC9QLzAvcC9gLzAvQC9wL0AvgC9wL0AvUC+AL5Av0C/AL5AvoC/QL6Av4C/QL6AvsC/gL8AgAD/wL8Av0CAAP9AgEDAAP9Av4CAQP/AgMDAgP/AgADAwMAAwQDAwMAAwEDBAMCAwYDBQMCAwMDBgMDAwcDBgMDAwQDBwMIAw0DCQMIAwwDDQMJAw4DCgMJAw0DDgMKAw8DCwMKAw4DDwMLAwwDCAMLAw8DDAMMAxADDQMNAxADEQMNAxEDDgMOAxEDEgMOAxIDDwMPAxIDEwMPAxMDDAMMAxMDEAMQAxUDEQMQAxQDFQMRAxYDEgMRAxUDFgMSAxcDEwMSAxYDFwMTAxQDEAMTAxcDFAMUAxkDFQMUAxgDGQMVAxoDFgMVAxkDGgMWAxsDFwMWAxoDGwMXAxgDFAMXAxsDGAMYAx0DGQMYAxwDHQMZAx4DGgMZAx0DHgMaAx8DGwMaAx4DHwMbAxwDGAMbAx8DHAMcAyEDHQMcAyADIQMdAyIDHgMdAyEDIgMeAyMDHwMeAyIDIwMfAyADHAMfAyMDIAMgAyUDIQMgAyQDJQMhAyYDIgMhAyUDJgMiAycDIwMiAyYDJwMjAyQDIAMjAycDJAMkAykDJQMkAygDKQMlAyoDJgMlAykDKgMmAysDJwMmAyoDKwMnAygDJAMnAysDKAMoAy0DKQMoAywDLQMpAy4DKgMpAy0DLgMqAy8DKwMqAy4DLwMrAywDKAMrAy8DLAMsAzEDLQMsAzADMQMtAzIDLgMtAzEDMgMuAzMDLwMuAzIDMwMvAzADLAMvAzMDMAM0AzgDNwM0AzUDOAM1AzkDOAM1AzYDOQM3AzsDOgM3AzgDOwM4AzwDOwM4AzkDPAM6Az4DPQM6AzsDPgM7Az8DPgM7AzwDPwM9A0EDQAM9Az4DQQM+A0IDQQM+Az8DQgNDA0cDRgNDA0QDRwNEA0gDRwNEA0UDSANGA0oDSQNGA0cDSgNHA0sDSgNHA0gDSwNJA00DTANJA0oDTQNKA04DTQNKA0sDTgNMA1ADTwNMA00DUANNA1EDUANNA04DUQNSA1YDVQNSA1MDVgNTA1cDVgNTA1QDVwNVA1kDWANVA1YDWQNWA1oDWQNWA1cDWgNYA1wDWwNYA1kDXANZA10DXANZA1oDXQNbA18DXgNbA1wDXwNcA2ADXwNcA10DYANhA2UDZANhA2IDZQNiA2YDZQNiA2MDZgNkA2gDZwNkA2UDaANlA2kDaANlA2YDaQNnA2sDagNnA2gDawNoA2wDawNoA2kDbANqA24DbQNqA2sDbgNrA28DbgNrA2wDbwNwA3QDcwNwA3EDdANxA3UDdANxA3IDdQNzA3cDdgNzA3QDdwN0A3gDdwN0A3UDeAN2A3oDeQN2A3cDegN3A3sDegN3A3gDewN5A30DfAN5A3oDfQN6A34DfQN6A3sDfgN/A4MDggN/A4ADgwOAA4QDgwOAA4EDhAOCA4YDhQOCA4MDhgODA4cDhgODA4QDhwOFA4kDiAOFA4YDiQOGA4oDiQOGA4cDigOIA4wDiwOIA4kDjAOJA40DjAOJA4oDjQOOA5IDkQOOA48DkgOPA5MDkgOPA5ADkwORA5UDlAORA5IDlQOSA5YDlQOSA5MDlgOUA5gDlwOUA5UDmAOVA5kDmAOVA5YDmQOXA5sDmgOXA5gDmwOYA5wDmwOYA5kDnAOdA6EDoAOdA54DoQOeA6IDoQOeA58DogOgA6QDowOgA6EDpAOhA6UDpAOhA6IDpQOjA6cDpgOjA6QDpwOkA6gDpwOkA6UDqAOmA6oDqQOmA6cDqgOnA6sDqgOnA6gDqwOsA7ADrwOsA60DsAOtA7EDsAOtA64DsQOvA7MDsgOvA7ADswOwA7QDswOwA7EDtAOyA7YDtQOyA7MDtgOzA7cDtgOzA7QDtwO1A7kDuAO1A7YDuQO2A7oDuQO2A7cDugO7A78DvgO7A7wDvwO8A8ADvwO8A70DwAO+A8IDwQO+A78DwgO/A8MDwgO/A8ADwwPBA8UDxAPBA8IDxQPCA8YDxQPCA8MDxgPEA8gDxwPEA8UDyAPFA8kDyAPFA8YDyQPKA88DywPKA84DzwPLA9ADzAPLA88D0APMA9EDzQPMA9AD0QPNA84DygPNA9EDzgPOA9MDzwPOA9ID0wPPA9QD0APPA9MD1APQA9UD0QPQA9QD1QPRA9IDzgPRA9UD0gPWA9sD1wPWA9oD2wPXA9wD2APXA9sD3APYA90D2QPYA9wD3QPZA9oD1gPZA90D2gPaA98D2wPaA94D3wPbA+AD3APbA98D4APcA+ED3QPcA+AD4QPdA94D2gPdA+ED3gPiA+cD4wPiA+YD5wPjA+gD5APjA+cD6APkA+kD5QPkA+gD6QPlA+YD4gPlA+kD5gPmA+sD5wPmA+oD6wPnA+wD6APnA+sD7APoA+0D6QPoA+wD7QPpA+oD5gPpA+0D6gPuA/MD7wPuA/ID8wPvA/QD8APvA/MD9APwA/UD8QPwA/QD9QPxA/ID7gPxA/UD8gPyA/cD8wPyA/YD9wPzA/gD9APzA/cD+AP0A/kD9QP0A/gD+QP1A/YD8gP1A/kD9gM="];var S=10,{sin:sin2,cos:cos2,abs,hypot:hypot2}=Math,add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross2=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],unit=a=>{let n=hypot2(...a)||1;return a.map(v=>v/n)},templates=null;function decodeEpiphyteFerns(){return templates||(templates=epiphyteFernData.map(s=>{let data=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),h=new DataView(data.buffer),n=h.getUint16(0,!0),count=h.getUint16(2,!0);if(!n||n>1600||count<3||count>4500||count%3||data.length!==4+n*13+count*2)throw Error("Epiphyte template");let v=new Float32Array(n*S),f4=new Uint32Array(count);for(let i=0;i<n;i++){let a=4+i*13,k=i*S,xyz=[0,1,2].map(j=>h.getInt16(a+j*2,!0)/1e5),normal5=unit([h.getInt8(a+6),h.getInt8(a+7),h.getInt8(a+8)]),kind=h.getUint8(a+9);if(hypot2(...xyz)>.38||![51,58].includes(kind))throw Error("Epiphyte vertex");v.set([...xyz,...normal5,kind,h.getUint8(a+10)/255,h.getUint8(a+11)/255,h.getUint8(a+12)/255],k)}for(let j=0;j<count;j++){let x=h.getUint16(4+n*13+j*2,!0);if(x>=n)throw Error("Epiphyte index");f4[j]=x}return{vertices:v,indices:f4}}),templates)}var hostKinds=new Set([1,2,14,31,38,41,42,47,79]);function epiphyteSites(m,base,span,{path:path2,limit:limit3,groundY:groundY2,wetBank:wetBank2,random:random2}){if(base+span<=232||base>=373)return[];let R=random2(871883+base*1327),v=m.v,f4=m.f,candidates=[];for(let i=0;i<m.m;i+=3){let ids=[f4[i]*S,f4[i+1]*S,f4[i+2]*S],kind=v[ids[0]+6];if(!hostKinds.has(kind))continue;let a=v.subarray(ids[0],ids[0]+3),b=v.subarray(ids[1],ids[1]+3),c=v.subarray(ids[2],ids[2]+3),face2=cross2(sub(b,a),sub(c,a)),area=hypot2(...face2)*.5;if(area<.009||area>2.4)continue;let centroid=[0,1,2].map(k=>(a[k]+b[k]+c[k])/3),[x,y,z]=centroid,d=x-path2(z),h=y-groundY2(x,z);if(z<232||z>373||z<base||z>=base+span||abs(d)<1.57||abs(d)>4.1||h<.19||h>1.46||wetBank2(d,z,.25))continue;let average=unit([0,1,2].map(k=>ids.reduce((s,i2)=>s+v[i2+k+3],0))),N2=unit(face2);if(dot(N2,average)<0)for(let k=0;k<3;k++)N2[k]*=-1;if(-Math.sign(d)*N2[0]<.27||N2[1]<-.17||N2[1]>.94)continue;let pattern=.54+.23*sin2(z*.81+x*.62)+.23*cos2(x*1.39+y*.51);if(pattern<.45||R()>.5+.23*pattern)continue;let u2=.2+R()*.34,w=.15+R()*.31,p=[0,1,2].map(k=>a[k]*(1-u2-w)+b[k]*u2+c[k]*w);if(p[1]<groundY2(p[0],p[2])+.19||abs(p[0]-path2(p[2]))<limit3(p[2])+.65)continue;let tilt=(R()-.5)*.55,scale2=.8+.37*R();candidates.push({p,N:N2,tilt,scale:scale2,variant:R()<.52?0:1,kind,ids:ids.map(i2=>i2/S),score:.55*(abs(d)-1.4)+.39*abs(h-.68)-.21*pattern+.25*R()})}candidates.sort((a,b)=>a.score-b.score);let picked=[];for(let q of candidates){if(picked.length>=5)break;picked.some(s=>hypot2(...sub(q.p,s.p))<.8)||picked.push(q)}return picked}function placeEpiphyte(template,site,{path:path2,limit:limit3,groundY:groundY2}){let{p,N:N2,tilt,scale:scale2}=site,U=unit(add([0,1,0],N2,-dot([0,1,0],N2)));hypot2(...U)<.65&&(U=unit(add([0,0,1],N2,-dot([0,0,1],N2))));let T=unit(cross2(N2,U)),c=cos2(tilt),s=sin2(tilt),T0=T;T=add(T.map(x=>x*c),U,s),U=add(U.map(x=>x*c),T0,-s);let v=new Float32Array(template.vertices),f4=template.indices;for(let i=0;i<v.length;i+=S){let[x,y,z,nx,ny,nz,k]=v.subarray(i,i+7),P=add(add(add(p,T,x*scale2),N2,y*scale2),U,z*scale2),normal5=unit(add(add(T.map(a=>a*nx),N2,ny),U,nz)),[px,py,pz]=P;if(py<groundY2(px,pz)+.065||abs(px-path2(pz))<limit3(pz)+.43||k===58&&dot(sub(P,p),N2)<-.002)return null;v.set([...P,...normal5],i)}return{vertices:v,indices:f4}}function packEpiphyteFerns(m,base,span,env){if(base+span<=232||base>=373)return 0;let sites3=epiphyteSites(m,base,span,env),data=decodeEpiphyteFerns(),count=0;for(let site of sites3){let q=placeEpiphyte(data[site.variant],site,env);q&&(m.append(q),count++)}return count}var{sin:sin3,cos:cos3,abs:abs2,min:min2}=Math,sevenStoneWeight=(z,r)=>band(225,233,255,264,z)*smooth(.22,.45,r),rotation=(seed2,z)=>.18*sin3(seed2*2.47+z*.39)+.36*cos3(seed2*1.37-z*.31);function shapeSevenStone(p,{x,y,z,rx,ry,rz,f:f4,a,seed:seed2},ground,path2,floor2){let w=sevenStoneWeight(z,rx);if(w<.001)return p;let turn=rotation(seed2,z)*w,cs=cos3(turn),sn=sin3(turn),taper=.8+.15*sin3(seed2*.73+a*1.6)**2,crinkle=.92+.075*cos3(a*3.2+seed2)+.058*sin3(a*5.1-seed2),dx=(p[0]-x)*(1-w+w*taper*crinkle),dz=(p[2]-z)*(1+w*(.13*sin3(a*3+seed2)-.04)),X2=x+dx*cs-dz*sn,Z=z+dx*sn+dz*cs+.044*w*sin3(seed2*2.2+z),g=ground(X2,Z),worn=.018+.035*smooth(.25,.89,.5+.5*sin3(seed2*2.7+a*.7))*smooth(.02,.88,f4),Y=p[1]-w*worn;if(f4<.18){let settle=min2(Y,g-.052+smooth(-.12,.19,f4)*.046);Y=Y+(settle-Y)*w*(1-smooth(.02,.18,f4))}return f4>.05&&abs2(X2-path2(Z))<1.1&&(Y=min2(Y,floor2(Z)+.205)),[X2,Y,Z]}function sevenStoneNormal(n,seed2,z,r){let a=rotation(seed2,z)*sevenStoneWeight(z,r),c=cos3(a),s=sin3(a);return[n[0]*c-n[2]*s,n[1],n[0]*s+n[2]*c]}var sevenStoneGLSL=`
vec3 sevenStoneFinish(vec3 base,vec3 p,vec2 uv,vec4 tile,vec4 fine,float coarse,float weight){
 float age=.5+.5*sin(uv.x*2.771+p.z*.297);
 float mineral=smoothstep(.27,.79,.48*tile.r+.32*fine.g+.20*coarse);
 float damp=(1.-smoothstep(.17,.73,uv.y))*(.31+.69*mineral);
 vec3 hue=mix(vec3(.74,.83,.87),vec3(1.08,1.02,.89),age);
 vec3 weather=mix(base*hue,vec3(.213,.204,.161)*(.71+.59*mineral),damp*.48);
 float iron=smoothstep(.62,.83,.59*tile.b+.41*fine.r)*age;
 weather=mix(weather,vec3(.388,.298,.202),iron*.17*(1.-damp));
 return mix(base,weather,weight*.80);
}
`;var visibleCanopyTargets=Object.freeze([[23.8857,.5987,4.5862,1.8074,2.4827,6,2],[23.8857,.5987,4.5862,2.0116,2.6669,6,2],[154.5684,1.4096,3.7802,7.4044,1.4794,25,2],[155.9717,2.509,4.501,1.8715,2.3079,25,2],[156.6877,1.0879,4.3178,1.6625,1.8291,6,2],[248.6557,1.9653,4.2649,4.0086,3.0337,6,2],[248.6557,1.9653,4.2649,2.1421,3.0339,6,2],[250.5689,-1.873,5.269,7.2843,1.9222,25,2],[278.1223,1.7373,2.7887,1.5055,2.1174,25,2],[277.4785,1.1753,2.7153,3.2141,.6808,25,2,[2.98999,25.98233,277.39772]],[278.0663,.1309,3.6973,1.5049,2.3815,25,2],[278.5203,.794,3.2556,1.7539,2.7711,6,2],[296.6485,1.5652,5.8626,1.053,2.8544,25,2],[299.328,-2.7118,6.3916,.6866,3.2747,25,2,[-3.8108,32.08062,298.93098]],[295.7042,2.0479,4.5282,1.0318,2.0367,40,2],[295.2856,.1024,4.3181,-.1451,1.7642,25,2],[307.5202,-3.1232,5.086,6.6108,2.9479,6,2],[305.7863,-2.4105,4.1867,7.3492,1.6445,25,2,[-4.80518,29.54194,305.83248]],[310.9142,-1.0673,4.7885,-.461,1.7196,25,2,[-6.28225,29.92731,309.92182]],[368.6682,2.8685,5.9455,8.3852,2.5326,6,2],[368.6682,2.8685,5.9455,6.9966,3.0695,25,2],[370.7607,4.247,3.5842,3.3958,1.4925,25,2,[7.4254,37.0415,371.30323]],[475.4917,-4.9659,4.5594,-.4611,2.8698,25,2],[476.4422,-3.1149,4.0242,1.1203,2.7768,25,2],[473.3335,-1.2813,7.2325,20.6894,2.8397,25,2],[521.8953,-.029,3.9591,6.855,2.6954,6,2],[522.4099,.9644,3.6177,5.7875,1.1824,25,2,[-1.56674,68.31949,522.31293]],[333.2312,-2.3178,4.4845,8.0936,2.9606,25,2],[188.59,3.6453,4.7133,1.4166,2.6388,25,2],[370.646,-3.1137,3.1896,5.8629,1.6474,25,2,[-.86901,36.65498,370.72547]],[116.95,-2.9912,4.9301,.8163,2.7292,6,2],[156.0638,-.3453,4.1775,9.3205,2.1768,25,2],[534.2548,-1.4718,3.2479,5.1726,2.8796,6,2],[478.067,-2.0277,3.4898,.2403,1.555,25,2,[-2.36021,44.88759,477.95636]],[494.8461,-4.3259,2.9463,.5993,2.0169,25,2],[512.4984,4.3166,4.775,2.1127,2.8738,25,2],[281.511,-1.3978,4.5579,-.0141,2.5904,6,2],[279.848,-.8846,4.4638,1.2868,2.7446,6,2],[386.0725,1.1903,4.5784,7.7576,2.882,25,2],[351.012,1.3655,3.6291,7.7291,1.2951,25,2,[-.35822,34.37626,349.93002]],[495.5855,-2.843,2.3812,-.2807,1.1294,25,2,[-11.42325,52.68569,495.13529]],[442.3328,-3.8783,4.5028,-.488,2.2887,25,2],[173.8155,4.3421,3.5479,7.9687,3.0273,25,2],[170.5347,5.2292,4.9179,2.4059,2.8192,25,1],[333.2312,-2.3178,4.4845,7.7488,2.803,6,2],[156.6877,1.0879,4.3178,3.5439,2.5596,25,2],[46.7199,3.2713,4.9275,1.5918,2.843,6,2],[243.8163,4.535,4.9677,9.0289,3.0757,6,1],[371.9936,-2.551,3.546,5.6702,1.5994,25,1,[.01129,37.19045,372.04638]],[154.911,-3.4442,4.848,6.5462,2.6235,25,1],[498.0744,-2.6551,5.2192,5.0214,3.0124,6,1],[340.262,-.8574,4.8832,6.8673,2.8116,25,1],[389.9464,-1.5214,6.667,19.738,3.0345,25,1],[501.1851,4.0219,2.6335,2.8676,3.0607,25,1],[510.8979,3.6904,6.0105,1.5447,2.5503,6,1],[335.9599,3.9217,5.435,3.7986,3.0617,25,1],[389.8359,3.0338,5.8605,9.3875,2.8208,25,1],[461.8465,-4.2423,5.9188,6.3033,2.8977,25,1],[116.95,-2.9912,4.9301,2.2325,2.6731,6,1],[27.2169,2.1972,6.0101,7.1134,2.8534,6,1],[462.4379,-2.8991,3.3952,8.2301,2.5791,25,1],[172.2491,.3636,4.9084,6.9855,2.2026,25,1],[9.6605,1.0691,3.5336,8.7797,1.7423,25,1],[447.3409,2.6252,5.1463,3.6941,2.8131,6,1],[230.2826,-.9451,4.2162,5.1357,2.8802,6,1],[514.7259,-3.7538,6.0439,6.0239,2.7915,6,1],[242.0719,5.161,6.0254,8.8152,2.9799,6,1],[426.1318,-1.579,4.8266,6.4978,1.3443,25,1],[530.9472,-1.0335,4.7013,6.485,2.5704,6,1],[424.4436,-3.6123,4.8364,2.3632,2.3284,25,1],[102.914,8.8392,6.1376,2.9393,3.0656,6,1],[228.5757,-.9097,4.0662,4.2557,1.6129,25,1,[2.47509,20.25849,230.06187]],[375.5901,.2189,5.1979,1.7673,2.7858,6,1],[45.7084,-.0876,5.7437,1.682,2.4328,6,1],[427.5119,-4.0201,4.6104,6.8245,2.8972,25,1],[223.7483,-2.7153,3.9051,7.1948,2.1157,6,1],[335.1005,-3.3314,3.9775,7.2136,1.6579,25,1,[-14.11641,31.86961,333.70956]],[391.3059,-3.0665,5.4844,7.0596,2.4932,6,1],[532.6272,3.3521,6.4934,3.9237,2.6132,25,1],[447.0048,-1.3417,5.9873,6.847,2.8055,25,1],[426.1318,-1.579,4.8266,7.0031,2.6802,6,1],[539.6718,-6.5314,2.0676,-.6365,2.8626,25,1],[443.6417,-2.4657,3.5616,1.5733,1.6229,25,1],[29.2244,2.3228,4.8395,3.3066,1.5013,25,1,[9.75448,6.7105,29.57759]],[517.8659,-3.4526,4.9655,.4212,2.4327,25,1],[9.6605,1.0691,3.5336,6.5903,2.7712,6,1],[337.1675,-3.8722,5.3473,6.5144,2.8427,6,1],[117.1593,-5.7558,4.5602,2.8827,2.7142,6,1],[338.3812,2.8724,6.0648,2.2584,2.6187,25,1],[242.0719,5.161,6.0254,7.2778,2.6884,25,1],[122.4564,-2.3114,6.6012,1.1859,2.7571,6,1],[123.5449,-1.3727,4.8548,6.3014,2.9257,25,1]].map(Object.freeze));var{sin:sin4,cos:cos4}=Math;var NEEDLE_KIND=86;var cedarNeedleGLSL=`
vec3 cedarNeedlePigment(vec2 uv,vec4 tile,vec4 fine,float coarse,float instance,
 out float wax,out float age,out float ridge){
 age=smoothstep(.37,.87,.68*instance+.19*tile.g+.13*coarse);
 ridge=(1.-smoothstep(.012,.084,abs(uv.x-.5)))*smoothstep(.05,.31,uv.y);
 float pores=smoothstep(.31,.71,.59*fine.r+.41*tile.g);
 float sheath=(1.-smoothstep(.04,.21,uv.y))*.32;
 vec3 mature=mix(vec3(.041,.129,.080),vec3(.139,.279,.132),pores);
 vec3 young=mix(vec3(.117,.243,.112),vec3(.292,.427,.178),pores);
 vec3 body=mix(mature,young,age*.82);
 body*=.84+.16*smoothstep(.05,.91,uv.y);
 body=mix(body,vec3(.243,.322,.108),ridge*.22);
 body=mix(body,vec3(.113,.157,.074),sheath);
 wax=smoothstep(.25,.74,.47*tile.b+.37*fine.g+.16*age);
 return body*(.91+.19*pores);
}
`;var{cos:cos5,sin:sin5,abs:abs3,hypot:hypot3}=Math,plus=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),vec=(a,h)=>[cos5(a),h,sin5(a)],cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit2=a=>{let n=hypot3(...a)||1;return a.map(x=>x/n)};function addCedarShoot(m,origin,az,s,shade,seed2,{path:path2,floor:floor2,limit:limit3},kind=NEEDLE_KIND){let handy=([x,y,z])=>y>floor2(z)+2.69||abs3(x-path2(z))>limit3(z)+.43;if(!handy(origin))return 0;let random2=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,center=t=>plus(origin,vec(az+t*t*.34,.145-.24*t),s*t*.36),first=[origin,center(.53),center(1)];if(!first.every(handy))return 0;m.tube(first,[.01*s,.007*s,.0025*s],2,4,shade*.82,0,az);let added=0;for(let i=0;i<5;i++){let p=center(.22+.159*i),a=az+(i%2?1:-1)*(.61+.32*random2())+.21*(i/4),length=s*(.104+.061*random2())*(1-.095*i),elbow=plus(p,vec(a,.13+.23*random2()),length*.52),tip2=plus(elbow,vec(a+.18,-.18),length*.48);if(![p,elbow,tip2].every(handy))continue;m.tube([p,elbow,tip2],[.0048*s,.0033*s,.0011*s],2,3,shade*.9,0,a);let phase2=random2()*6.283;for(let j=0;j<9;j++){let t=.08+j*.102,center2=t<.52?plus(p,plus(elbow,p,-1),t/.52):plus(elbow,plus(tip2,elbow,-1),(t-.52)/.48),spin=phase2+j*2.399,di=a+sin5(spin)*.96,reach=s*(.035+.041*random2())*(1-.48*t),wid=reach*(.061+.039*random2()),blade3=vec(di,cos5(spin)*.88+.09),side2=unit2(vec(di+1.570796,sin5(spin)*.48)),shoulder=plus(center2,blade3,reach*.48),point3=plus(center2,vec(di+.18,blade3[1]*.66+.16),reach),n=unit2(cross3(side2,blade3)),left=plus(shoulder,side2,-wid),right=plus(shoulder,side2,wid*.83),crest=plus(shoulder,n,wid*.47);if(![center2,left,right,crest,point3].every(handy))continue;let c=shade*(.73+.26*random2()+.13*t),v=m.n;m.point(center2,n,kind,c*.79,.5,0),m.point(left,unit2(plus(n,side2,-.3)),kind,c,0,.48),m.point(crest,n,kind,c*1.05,.5,.48),m.point(right,unit2(plus(n,side2,.3)),kind,c*.94,1,.48),m.point(point3,n,kind,c*.98,.5,1),m.tri(v,v+1,v+2),m.tri(v,v+2,v+3),m.tri(v+1,v+4,v+2),m.tri(v+2,v+4,v+3),added++}}return added}var{sin:sin6,cos:cos6,abs:abs4,min:min3,max:max2,PI:PI2}=Math,byZ=new Map;for(let r of visibleCanopyTargets){let k=Math.floor(r[0]*10),q=byZ.get(k)??[];q.push(r),byZ.set(k,q)}function visibleCanopyTarget(p,a,L,k,path2,floor2){let z=p[2],cell=Math.floor(z*10),d=p[0]-path2(z),h=p[1]-floor2(z);for(let i=cell-1;i<=cell+1;i++)for(let row of byZ.get(i)??[]){let[Z,D,H,A2,X2,K]=row;if(k===K&&abs4(z-Z)<.025&&abs4(d-D)<.03&&abs4(h-H)<.03&&abs4(a-A2)<.03&&abs4(L-X2)<.04)return row}return null}function anchorCanopyBranch(m,p,anchor,L,shade,{path:path2,floor:floor2,limit:limit3,groundY:groundY2}){if(!anchor)return!0;let diff=p.map((v,i)=>v-anchor[i]),distance=Math.hypot(...diff);if(distance<.05||distance>1.53)return!1;let d=diff.map(v=>v/distance),flat=Math.hypot(d[0],d[2])||1,side2=[-d[2]/flat,0,d[0]/flat],curve7=distance*.066*sin6(p[2]*1.71+p[0]),first=m.n,faces2=m.m,start=anchor.map((v,i)=>v-d[i]*.032),end=p.map((v,i)=>v+d[i]*.022),at=t=>anchor.map((v,i)=>v+diff[i]*t+(side2[i]*curve7+(i===1?distance*.056:0))*sin6(t*PI2)),width=min3(.058,.029+.016*distance),tip2=min3(.03,.012+.007*L);m.tube([start,at(.34),at(.69),end],[width,width*.82,tip2*1.14,tip2],44,6,shade*.88,0,p[2]);for(let i=first*10;i<m.n*10;i+=10){let[x,y,z]=m.v.subarray(i,i+3);if(y<=groundY2(x,z)+.04||!(y>floor2(z)+2.65||abs4(x-path2(z))>limit3(z)+.4))return m.n=first,m.m=faces2,!1}return!0}function actualCedarCard(m,p,angle,L,W,rise2,shade,bend2,env,compact=!1){let{path:path2,floor:floor2,limit:limit3,groundY:groundY2}=env,free=([x,y,z])=>y>floor2(z)+2.69||abs4(x-path2(z))>limit3(z)+.43,finalFree=([x,y,z])=>(!groundY2||y>groundY2(x,z)+.05)&&(y>floor2(z)+2.66||abs4(x-path2(z))>limit3(z)+.41),at=t=>[p[0]+cos6(angle)*L*t,p[1]+rise2*t+(bend2-.08*L)*sin6(t*PI2),p[2]+sin6(angle)*L*t],nodes=[0,.21,.43,.67,.83,1].map(at);if(!nodes.every(free))return 0;let radius=min3(.031,.012+.007*L);m.tube(nodes,[1,.81,.62,.41,.22,.08].map(q=>radius*q),44,5,shade*.85,0,angle);let seed2=Math.round(p[0]*2363+p[2]*5731+angle*9313),n=0,R=seed2>>>0,rand=()=>(R=Math.imul(R,1664525)+1013904223>>>0)/4294967296,count=L<1?compact?4:5:compact?6:8;for(let j=0;j<count;j++){let t=.12+j/(count-.45)*.86,origin=at(t),side2=j%2?1:-1,a=angle+side2*(.62+.61*rand())+(j===count-1?-.36*side2:0),width=W*(.29+.14*rand())*(.58+.42*sin6(t*PI2)),scale2=max2(.55,min3(2.1,width/.36));n+=addCedarShoot(m,origin,a,scale2,shade*(.91+.2*rand()),seed2+j*613,env);let tuftCount=compact||L<1?2:3;for(let k=0;k<tuftCount;k++){let t0=.24+k*.265,h=a+t0*t0*.34,root=[origin[0]+cos6(h)*scale2*t0*.36,origin[1]+(.145-.24*t0)*scale2*t0*.36,origin[2]+sin6(h)*scale2*t0*.36],turn=a+(k%2?1:-1)*(.7+.43*rand()),ell=scale2*(.22+.14*rand()),wide=ell*(.58+.21*rand()),loft=ell*(-.18+.35*rand()),sv=m.n,sf=m.m;m.spray(root,turn,ell,wide,loft,25,shade*(.8+.19*rand()),ell*.085);let valid2=!0;for(let i=sv*10;i<m.n*10;i+=10)finalFree(m.v.subarray(i,i+3))||(valid2=!1);valid2||(m.n=sv,m.m=sf)}}for(let i=0;i<m.n*10;i+=10)if(!finalFree(m.v.subarray(i,i+3)))return 0;return n}function branchAxisAt(axis,y){let h=clamp(y,axis[0][1],axis.at(-1)[1]),i=1;for(;i<axis.length-1&&h>axis[i][1];)i++;let a=axis[i-1],b=axis[i],t=(h-a[1])/Math.max(.001,b[1]-a[1]);return[mix(a[0],b[0],t),h,mix(a[2],b[2],t)]}function nearBranchOrigin(axis,old,near2,z,d,r){if(!near2||z<17||z>540||Math.abs(d)>9||r<.24)return old;let seated=branchAxisAt(axis,old[1]);return Math.hypot(seated[0]-old[0],seated[2]-old[2])>Math.max(.045,r*.11)?seated:old}var{sin:sin7,cos:cos7,abs:abs5,sqrt,PI:PI3,hypot:hypot4}=Math,TAU=PI3*2;function gravelSites(base,span,{random:random2,path:path2,limit:limit3,groundY:groundY2,wetBank:wetBank2},low=!1){if(base<150||base>=420)return[];let R=random2(1639271+base*8753),out=[],cap=low?23:42,valid2=(d,z)=>z>=150&&z<420&&!(z>=155&&z<=166)&&!(z>=211&&z<=232)&&!(z>=262&&z<=275)&&abs5(d)<limit3(z)*.93&&!wetBank2(d,z,.18);for(let z=base+.68+R()*.9;z<base+span-.76;z+=1.17+R()*2.38){let side2=R()<.5?-1:1,d=side2*(.21+R()*.57);if(!valid2(d,z)||R()<.16)continue;let rx=.17+R()*.16,pocketLength=.25+R()*.25,slant=(R()-.5)*.42;for(let j=0;j<(low?8:13)&&out.length<cap;j++){let a=R()*TAU,r=sqrt(R()),zz=z+pocketLength*r*sin7(a),dd=d+rx*r*cos7(a)+(zz-z)*slant;if(!valid2(dd,zz))continue;let x=path2(zz)+dd,radius=.017+R()**1.83*.066;if(abs5(groundY2(x+.09,zz)-groundY2(x-.09,zz))>.102)continue;let rz=radius*(.62+R()*.6),angle=R()*TAU,exposed=.006+radius*.32;!valid2(dd+radius*1.1,zz)||!valid2(dd-radius*1.1,zz)||!valid2(dd,zz+rz*1.1)||!valid2(dd,zz-rz*1.1)||out.some(p=>hypot4(p.x-x,p.z-zz)<.5*(p.rx+radius))||out.push({x,z:zz,rx:radius,rz,angle,exposed,shade:.54+R()*.32,phase:R()*TAU})}}return out}function packTreadGravel(m,base,span,env,low){let sites3=gravelSites(base,span,env,low),{groundY:groundY2}=env;for(let{x,z,rx,rz,angle,exposed,shade,phase:phase2}of sites3){let first=m.n,N2=7,ca=cos7(angle),sa=sin7(angle),rings2=[[-.022,.91],[.004,1],[exposed*.89,.53]];for(let k=0;k<3;k++)for(let j=0;j<N2;j++){let t=TAU*j/N2,irreg=.91+.12*sin7(3*t+phase2)+.067*cos7(2*t-phase2),vx=cos7(t)*rx*rings2[k][1]*irreg,vz=sin7(t)*rz*rings2[k][1]*irreg,px2=x+ca*vx-sa*vz,pz2=z+sa*vx+ca*vz,py=groundY2(px2,pz2)+rings2[k][0]+(k===2?.0025*sin7(t*3+phase2):0),ny=k===0?.09:k===1?.48:.86,[nx,nz]=[ca*cos7(t)-sa*sin7(t),sa*cos7(t)+ca*sin7(t)],h=hypot4(nx*(1-ny),ny,nz*(1-ny));m.point([px2,py,pz2],[nx*(1-ny)/h,ny/h,nz*(1-ny)/h],52,shade*(.88+.09*k),j/N2,k/3)}for(let k=0;k<2;k++)for(let j=0;j<N2;j++){let a=first+k*N2+j,b=first+k*N2+(j+1)%N2,c=b+N2,d=a+N2;m.cell(a,d,c,b)}let px=x+rx*.11*sin7(phase2),pz=z+rz*.11*cos7(phase2),center=m.point([px,groundY2(px,pz)+exposed,pz],[0,1,0],52,shade,.5,1);for(let j=0;j<N2;j++)m.tri(first+N2*2+j,center,first+N2*2+(j+1)%N2)}return sites3.length}var{abs:abs6,min:min4,max:max3,hypot:hypot5}=Math,nearMossBoulder=(z,d,r,detail,rim,seat,wet)=>z>263&&z<336&&abs6(d)>1.8&&abs6(d)<5.75&&r>.44&&r<1.43&&detail>=7&&rim>.34&&!wet&&(seat==="ground"||seat==="rockbank"||seat==="outcrop");function subdivideMossBoulder(m,start,first,levels,sides2,rx,ry,rz,ground){let id=(j,i)=>start+max3(0,min4(levels,j))*sides2+(i+sides2)%sides2,base=m.n,rows4=levels*2+1,cols=sides2*2,existing=(j,i)=>j%2===0&&i%2===0,grid=Array.from({length:rows4},()=>[]),vec4=(j,i)=>Array.from(m.v.subarray(id(j,i)*10,id(j,i)*10+10)),mix14=(a,b)=>a.map((x,i)=>(x+b[i])*.5),mid2=(a,b,p,q)=>{let r=mix14(a,b),dx=(a[0]+b[0]-p[0]-q[0])*.049,dz=(a[2]+b[2]-p[2]-q[2])*.049,bound=.061*min4(rx,rz),d=hypot5(dx,dz),k=d>bound?bound/d:1;return r[0]+=dx*k,r[2]+=dz*k,r[1]+=max3(-.045*ry,min4(.045*ry,(a[1]+b[1]-p[1]-q[1])*.049)),a[1]<ground(a[0],a[2])-.022&&b[1]<ground(b[0],b[2])-.022&&(r[1]=min4(r[1],ground(r[0],r[2])-.02)),r},horizontal=(j,i)=>i%2===0?vec4(j,i/2):mid2(vec4(j,(i-1)/2),vec4(j,(i+1)/2),vec4(j,(i-3)/2),vec4(j,(i+3)/2));for(let j=0;j<rows4;j++)for(let i=0;i<cols;i++){if(existing(j,i)){grid[j][i]=id(j/2,i/2);continue}let q;if(j%2===0)q=horizontal(j/2,i);else{let k=(j-1)/2,A2=horizontal(k,i),B=horizontal(k+1,i),P=horizontal(k-1,i),Q=horizontal(k+2,i);q=mid2(A2,B,P,Q)}let n=hypot5(q[3],q[4],q[5])||1;grid[j][i]=m.point(q.slice(0,3),q.slice(3,6).map(x=>x/n),q[6],q[7],q[8],q[9])}m.m=first;for(let j=1;j<rows4;j++)for(let i=0;i<cols;i++){let k=(i+1)%cols;m.cell(grid[j-1][i],grid[j-1][k],grid[j][k],grid[j][i])}return levels*sides2*6}var LAMINAE=[{p:[[0,-.01151,0],[0,0,41e-5],[0,.01249,0],[.15227,-.56525,.04198],[.16667,.02442,.07555],[.18107,.66386,.06918],[.32078,-.76432,.06837],[.33333,.06469,.12327],[.34588,.96368,.11548],[.50347,-.88032,.07055],[.5,.06543,.13004],[.49653,1.09103,.12495],[.68224,-.73678,.04537],[.66667,.02199,.09551],[.6511,.84482,.09248],[.84343,-.47716,-.00402],[.83333,-.01329,.02695],[.82323,.48972,.02318],[1,-.00611,-.069],[1,-0,-.0688],[1,.00662,-.069]],t:[[0,1,4],[0,4,3],[1,2,5],[1,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7],[6,7,10],[6,10,9],[7,8,11],[7,11,10],[9,10,13],[9,13,12],[10,11,14],[10,14,13],[12,13,16],[12,16,15],[13,14,17],[13,17,16],[15,16,19],[15,19,18],[16,17,20],[16,20,19]],uv:[[0,0],[.5,0],[1,0],[0,.16667],[.5,.16667],[1,.16667],[0,.33333],[.5,.33333],[1,.33333],[0,.5],[.5,.5],[1,.5],[0,.66667],[.5,.66667],[1,.66667],[0,.83333],[.5,.83333],[1,.83333],[0,1],[.5,1],[1,1]]},{p:[[0,-.012,0],[0,0,41e-5],[0,.0135,0],[.12921,-.47223,.07895],[.14286,.03843,.08305],[.1565,.61254,.0484],[.28729,-.6727,.13916],[.28571,.056,.1379],[.28414,.87526,.08412],[.44359,-.82338,.16788],[.42857,.02894,.16302],[.41355,.98717,.09925],[.58294,-.82887,.15803],[.57143,-.02207,.1548],[.55992,.88498,.08939],[.7093,-.89563,.10959],[.71429,-.05242,.11136],[.71927,.89556,.05455],[.84129,-.61843,.02966],[.85714,-.0382,.03515],[.873,.61413,-88e-5],[1,-.00535,-.069],[1,-0,-.0688],[1,.00602,-.069]],t:[[0,1,4],[0,4,3],[1,2,5],[1,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7],[6,7,10],[6,10,9],[7,8,11],[7,11,10],[9,10,13],[9,13,12],[10,11,14],[10,14,13],[12,13,16],[12,16,15],[13,14,17],[13,17,16],[15,16,19],[15,19,18],[16,17,20],[16,20,19],[18,19,22],[18,22,21],[19,20,23],[19,23,22]],uv:[[0,0],[.5,0],[1,0],[0,.14286],[.5,.14286],[1,.14286],[0,.28571],[.5,.28571],[1,.28571],[0,.42857],[.5,.42857],[1,.42857],[0,.57143],[.5,.57143],[1,.57143],[0,.71429],[.5,.71429],[1,.71429],[0,.85714],[.5,.85714],[1,.85714],[0,1],[.5,1],[1,1]]},{p:[[0,-.01223,0],[0,0,41e-5],[0,.01138,0],[.16632,-.40308,.01818],[.16667,.00457,.05444],[.16701,.38389,.06298],[.34758,-.90515,.02715],[.33333,-.00474,.09377],[.31909,.83311,.10474],[.51276,-1.04846,.02295],[.5,-.01751,.10335],[.48724,.94179,.11255],[.66354,-.94454,.00415],[.66667,-.01846,.0732],[.6698,.84326,.08174],[.81785,-.48405,-.02782],[.83333,-.00755,.00957],[.84882,.43583,.01698],[1,-.00582,-.069],[1,-0,-.0688],[1,.00542,-.069]],t:[[0,1,4],[0,4,3],[1,2,5],[1,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7],[6,7,10],[6,10,9],[7,8,11],[7,11,10],[9,10,13],[9,13,12],[10,11,14],[10,14,13],[12,13,16],[12,16,15],[13,14,17],[13,17,16],[15,16,19],[15,19,18],[16,17,20],[16,20,19]],uv:[[0,0],[.5,0],[1,0],[0,.16667],[.5,.16667],[1,.16667],[0,.33333],[.5,.33333],[1,.33333],[0,.5],[.5,.5],[1,.5],[0,.66667],[.5,.66667],[1,.66667],[0,.83333],[.5,.83333],[1,.83333],[0,1],[.5,1],[1,1]]},{p:[[0,-.01211,0],[0,0,41e-5],[0,.01049,0],[.21327,-.7242,.13807],[.2,.00159,.1307],[.18673,.62988,.07977],[.41382,-1.03678,.21683],[.4,.00399,.20329],[.38618,.90496,.12249],[.59877,-.91318,.20303],[.6,.00276,.18588],[.60123,.79567,.10869],[.78511,-.61739,.09667],[.8,-19e-5,.08596],[.81489,.53411,.03837],[1,-.0061,-.069],[1,-0,-.0688],[1,.00528,-.069]],t:[[0,1,4],[0,4,3],[1,2,5],[1,5,4],[3,4,7],[3,7,6],[4,5,8],[4,8,7],[6,7,10],[6,10,9],[7,8,11],[7,11,10],[9,10,13],[9,13,12],[10,11,14],[10,14,13],[12,13,16],[12,16,15],[13,14,17],[13,17,16]],uv:[[0,0],[.5,0],[1,0],[0,.2],[.5,.2],[1,.2],[0,.4],[.5,.4],[1,.4],[0,.6],[.5,.6],[1,.6],[0,.8],[.5,.8],[1,.8],[0,1],[.5,1],[1,1]]}];var{sin:sin8,cos:cos8,abs:abs7,hypot:hypot6,min:min5,max:max4,PI:PI4}=Math,add2=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),sub2=(a,b)=>add2(a,b,-1),mul=(a,k)=>a.map(v=>v*k),mix2=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cross4=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit3=a=>{let n=hypot6(...a)||1;return a.map(v=>v/n)},targets=[[154.57,1.41,3.78,9.67,6],[156.06,-.35,4.18,7.33,6],[230.86,-2.37,3.97,6.89,6],[230.28,-.95,4.22,6.64,6],[269.67,-.87,3.32,-.04,40],[269.67,-.87,3.32,1.24,40],[278.12,1.74,2.79,4.09,6],[278.52,.79,3.26,1.54,6],[295.53,.23,3.88,1.13,40],[295.53,.23,3.88,2.41,40],[306.54,-.33,4.37,-.04,40],[317.95,.09,5.49,1.76,40],[317.95,.09,5.49,3.04,40],[413.84,-1.24,4.29,-1.14,6]];function nearCardSite(p,angle,length,kind,path2,floor2){let z=p[2],d=p[0]-path2(z),h=p[1]-floor2(z);return length<.8||length>3.2?!1:targets.some(([Z,D,H,A2,K])=>kind===K&&abs7(z-Z)<.085&&abs7(d-D)<.09&&abs7(h-H)<.1&&abs7(angle-A2)<.13)}var COMPACT=LAMINAE.map(profile=>{let count=profile.p.length/3-1,rows4=[0,Math.round(count*.25),Math.round(count*.5),Math.round(count*.75),count],p=[],uv=[],t=[];for(let r of rows4)for(let j=0;j<3;j++)p.push(profile.p[r*3+j]),uv.push(profile.uv[r*3+j]);for(let r=0;r<rows4.length-1;r++)for(let k=0;k<2;k++){let j=r*3+k;t.push([j,j+1,j+4],[j,j+4,j+3])}return{p,uv,t}});function blade(m,origin,angle,size,tipRise,roll,tone2,variant,free,compact=!1){let profile=(compact?COMPACT:LAMINAE)[variant],direction=unit3([cos8(angle),tipRise,sin8(angle)]),edge=unit3([-sin8(angle),roll,cos8(angle)]),N2=unit3(cross4(direction,edge));N2[1]<0&&(N2=mul(N2,-1));let petiole=add2(origin,direction,size*.09),axis=mul(direction,size*.91),width=size*(.235+.065*sin8(variant*2.21+roll)),pts=profile.p.map(([t,u2,h])=>add2(add2(add2(petiole,axis,t),edge,u2*width),N2,h*size));if(![origin,...pts].every(free))return 0;let normals=pts.map(()=>[0,0,0]);for(let[a,b,c]of profile.t){let n=cross4(sub2(pts[b],pts[a]),sub2(pts[c],pts[a]));n[0]*N2[0]+n[1]*N2[1]+n[2]*N2[2]<0&&(n=mul(n,-1));for(let k of[a,b,c])normals[k]=add2(normals[k],n)}m.tube([origin,petiole],[.0018,.0015],51,3,tone2*.8,0,angle);let base=m.n;for(let i=0;i<pts.length;i++){let[u2,t]=profile.uv[i];m.point(pts[i],unit3(normals[i]),54,tone2*(.89+.16*t-.063*abs7(u2-.5)*2),u2,t)}for(let[a,b,c]of profile.t)m.tri(base+a,base+b,base+c);return 1}function actualCardBranches(m,p,a,L,W,rise2,shade,bend2,env,compact=!1){let{path:path2,floor:floor2,limit:limit3}=env,free=([x,y,z])=>y>floor2(z)+2.48||abs7(x-path2(z))>limit3(z)+.42,s=Math.round(p[0]*8197+p[2]*6517+a*7323)>>>0,R=()=>(s=Math.imul(s,1664525)+1013904223>>>0)/4294967296,at=t=>[p[0]+cos8(a)*L*t,p[1]+rise2*t+(bend2-L*.058)*sin8(t*PI4),p[2]+sin8(a)*L*t],main=[0,.24,.51,.76,.99].map(at);if(!main.every(free))return 0;m.tube(main,[.027,.019,.013,.007,.0028],44,6,shade*.85,0,a);let kept=0;for(let j=0;j<7;j++){let t=.15+j*.121,root=at(t),side2=j%2?-1:1,angle=a+side2*(.83+.3*R()),reach=W*(.22+.17*R())*(.63+.37*sin8(t*PI4)),dx=cos8(angle),dz=sin8(angle),y=reach*(.15+.38*R())*(j%3===0?-1:1),mid2=[root[0]+dx*reach*.56,root[1]+y*.66,root[2]+dz*reach*.56],tip2=[root[0]+cos8(angle+side2*.21)*reach,root[1]+y-.065,root[2]+sin8(angle+side2*.21)*reach];if(![root,mid2,tip2].every(free))continue;m.tube([root,mid2,tip2],[.011,.006,.0023],44,4,shade*.88,0,angle);let count=(compact?8:10)+(j%2===0?2:0);for(let k=0;k<count;k++){let t0=.08+(k+.2)/count*.91,pt=t0<.56?mix2(root,mid2,t0/.56):mix2(mid2,tip2,(t0-.56)/.44),h=angle+(k%2?1:-1)*(.53+.51*R())+side2*.17*t0,size=(.115+.105*R())*(.78+.26*sin8(t0*PI4))*min5(1.19,max4(.83,L*.61)),ink=shade*(.7+.38*R()),tilt=-.29+.56*R(),roll=-.53+1.06*R();kept+=blade(m,pt,h,size,tilt,roll,ink,(j+k)%LAMINAE.length,free,compact)}}return kept}var{sin:sin9,cos:cos9,abs:abs8,hypot:hypot7,max:max5,min:min6,PI:PI5}=Math,climbMossMatSite=(z,d,r)=>z>506&&z<535&&abs8(d)>limit(z)+.83&&abs8(d)<4.6&&r>.065&&r<.31,unit4=a=>{let l=hypot7(...a)||1;return a.map(v=>v/l)};function packClimbMossMat(m,p,rx,ry,rz,shade,phase2,ground){let levels=[1,.77,.48,.1],rows4=[],[x,,z]=p;for(let[j,r]of levels.entries()){let row=[];for(let k=0;k<10;k++){let a=k*PI5*2/10+phase2,ellipse=1+.13*sin9(3*a+phase2)+.075*cos9(5*a-phase2),xx=x+rx*r*ellipse*cos9(a),zz=z+rz*r*ellipse*sin9(a),g2=ground(xx,zz),loft=ry*.57*(1-r*r)**.82*(.88+.12*sin9(a*3+j*.63)),y=g2+loft-.025*r**4;row.push([xx,y,zz])}rows4.push(row)}let ids=[];for(let j=0;j<rows4.length;j++){let r=levels[j],row=rows4[j],last2=rows4[max5(0,j-1)],next=rows4[min6(rows4.length-1,j+1)],out=[];for(let k=0;k<10;k++){let a=row[(k+1)%10],b=row[(k+10-1)%10],c=next[k],d=last2[k],u2=a.map((v2,i)=>v2-b[i]),v=c.map((x2,i)=>x2-d[i]),n=unit4([u2[1]*v[2]-u2[2]*v[1],u2[2]*v[0]-u2[0]*v[2],u2[0]*v[1]-u2[1]*v[0]]);n[1]<0&&(n=n.map(x2=>-x2)),out.push(m.point(row[k],n,18,shade*(.84+.16*(1-r)+.09*sin9(k*1.3+phase2)),k/10,1-r))}ids.push(out)}for(let j=1;j<rows4.length;j++)for(let k=0;k<10;k++){let n=(k+1)%10;m.cell(ids[j-1][k],ids[j][k],ids[j][n],ids[j-1][n])}let g=ground(x,z),crown=g+ry*.565,top=m.point([x,crown,z],unit4([ground(x-.025,z)-ground(x+.025,z),.05,ground(x,z-.025)-ground(x,z+.025)]),18,shade,.5,1);for(let k=0;k<10;k++)m.tri(ids.at(-1)[k],top,ids.at(-1)[(k+1)%10]);return crown}var{cos:cos10,sin:sin10,hypot:hypot8}=Math;function seatedTreadLeaf(x,z,angle,length,phase2,groundY2){let sn=sin10(angle),cs=cos10(angle),curl=.009+.012*phase2,points=[[.04,0,.003],[.43,-.178,.011],[.46,0,.013],[.48,.213,.008],[.79,-.141,curl*.72],[.78,.149,curl*.56],[1,.016,curl]].map(([p,q,h])=>{let X2=x+length*(p*cs-q*sn),Z=z+length*(p*sn+q*cs);return[X2,groundY2(X2,Z)+h,Z]}),faces2=[[0,2,1],[0,3,2],[1,2,4],[2,3,5],[2,5,4],[4,5,6]];for(let f4 of faces2){let[a,b,c]=f4.map(i=>points[i]),X2=(a[0]+b[0]+c[0])/3,Z=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3-groundY2(X2,Z);if(!Number.isFinite(h)||h<-.004||h>.027)return null}return{points,faces:faces2}}function packTreadLeaf(m,x,z,angle,length,phase2,groundY2,valid2=null){let v=seatedTreadLeaf(x,z,angle,length,phase2,groundY2);if(!v||valid2&&!v.points.every(([x2,,z2])=>valid2(x2,z2)))return!1;let kinds5=phase2<.77?56:57,coordinates=[[.5,0],[0,.43],[.5,.46],[1,.48],[.12,.79],[.88,.78],[.52,1]],ids=v.points.map((p,i)=>{let dx=groundY2(p[0]-.021,p[2])-groundY2(p[0]+.021,p[2]),dz=groundY2(p[0],p[2]-.021)-groundY2(p[0],p[2]+.021),inv=1/(hypot8(dx,.042,dz)||1),t=coordinates[i],c=.68+.29*phase2;return m.point(p,[dx*inv,.042*inv,dz*inv],kinds5,c,t[0],t[1])});for(let[a,b,c]of v.faces)m.tri(ids[a],ids[b],ids[c]);return!0}var{sin:sin11,cos:cos11,abs:abs9}=Math,TAU2=Math.PI*2;function leafPocketSites(base,span,{random:random2,path:path2,limit:limit3,groundY:groundY2,wetBank:wetBank2}){let R=random2(723141+base*4511),out=[];for(let z=base+.37+R()*.51;z<base+span-.55;z+=.55+R()*1.14){if(z<264||z>328)continue;let side2=R()<.5?-1:1,edge=limit3(z),d=side2*(edge*.68+.17+.26*R()),x=path2(z)+d;if(sin11(z*2.81+side2*1.6)+.45*cos11(z*.62)<-.68||wetBank2(d,z,.23))continue;let rx=.19+.29*R(),rz=.28+.4*R(),height=groundY2(x,z);Math.abs(groundY2(x+.14,z)-groundY2(x-.14,z))>.155||!Number.isFinite(height)||out.push({x,z,rx,rz,side:side2,az:R()*TAU2,count:9+Math.floor(R()*7)})}return out}function packGroveLeafPockets(m,base,span,env){let{random:random2,path:path2,groundY:groundY2,wetBank:wetBank2,limit:limit3}=env,R=random2(820547+base*22991),pockets=leafPocketSites(base,span,env),valid2=(x,z)=>z>263&&z<329&&abs9(x-path2(z))>limit3(z)*.47&&abs9(x-path2(z))<1.56&&!wetBank2(x-path2(z),z,.12),kept=0;for(let{x,z,rx,rz,az,count}of pockets)for(let j=0;j<count&&kept<220;j++){let a=R()*TAU2,r=Math.sqrt(R()),xx=x+rx*r*cos11(a),zz=z+rz*r*sin11(a);if(!valid2(xx,zz))continue;let leafAngle=az+(R()-.5)*5.7,length=.082+.126*R()**1.28,tone2=.12+.58*R()+(j%13===0?.25:0);packTreadLeaf(m,xx,zz,leafAngle,length,Math.min(.97,tone2),groundY2,valid2)&&kept++}return kept}var{sin:sin12,cos:cos12,abs:abs10,min:min7,max:max6,hypot:hypot9}=Math,START=262.7,END=284.1,curve=t=>t*t*(3-2*t),smooth2=(a,b,t)=>curve(max6(0,min7(1,(t-a)/(b-a)))),pocket=(z,a,b,c,d)=>smooth2(a,b,z)*(1-smooth2(c,d,z)),firstPool=z=>pocket(z,266.1,268.4,270.05,272.5),secondPool=z=>pocket(z,273.5,275.8,277.95,280.22),seepActive=z=>z>=START&&z<=END;function seepBed(z){let q=(z-START)/(END-START),x=4.59+.55*sin12(z*.43+.84)+.23*cos12(z*.89)-.43*firstPool(z)-.2*secondPool(z)-.6*pocket(z,265.2,271.3,276.6,282.3),fade=smooth2(START,START+3,z)*(1-smooth2(END-2.6,END,z)),width=min7(x-2.58,.71+.18*sin12(z*.66+.2)+.17*cos12(z*.31)+.12*sin12(z*1.03)+.56*firstPool(z)+.48*secondPool(z))*(.34+.66*fade),level=21.12+1.49*q+.3*smooth2(270.04,271,z)+.26*smooth2(277.97,278.81,z)+.3*smooth2(279.93,280.81,z);return{x,width,fade,level}}var seepEddyStones=Object.freeze([[268.78,-.35,.29],[270.22,.37,.22],[276.38,-.46,.31],[278.06,.38,.26]].map(([z,across2,radius])=>{let{x,width,level}=seepBed(z),d=x+across2*width;return Object.freeze({x:path(z)+d,z,d,radius,level})}));var seepOpticsGLSL=`
float rillPause(float terrainZ){
  float first=smoothstep(266.1,268.4,terrainZ)*(1.-smoothstep(270.05,272.5,terrainZ));
  float second=smoothstep(273.5,275.8,terrainZ)*(1.-smoothstep(277.95,280.22,terrainZ));
  return max(first,second);
}
float rillVee(vec2 here,vec2 centre,float radius,float salt){
  vec2 q=here-centre;
  // The negative-z current leaves oblique ripple arms on both sides.
  float reach=-q.y;
  if(reach<-.2||reach>1.34)return 0.;
  float bank=abs(q.x-.15*reach);
  float path=radius*.66+.38*max(0.,reach);
  float pair=1.-smoothstep(.015,.113,abs(bank-path));
  float trim=smoothstep(.022,.16,reach)*(1.-smoothstep(.61,1.30,reach));
  vec2 trace=vec2(abs(q.x)*4.1,reach*2.97-time*.54+salt);
  float riffle=smoothstep(.49,.793,n(trace)+.19*n(trace*2.87+.05));
  return pair*trim*riffle;
}
float seepSplit(vec2 plane){
  float ribbon=0.;
  ${seepEddyStones.map(({x,z,radius},i)=>`ribbon=max(ribbon,rillVee(plane,vec2(${x.toFixed(6)},${z.toFixed(6)}),${radius.toFixed(3)},${(.15+.19*i).toFixed(3)}));`).join(`
`)}
  return ribbon;
}
float seepMovement(vec2 uv,float clear,float run){
  vec2 trace=vec2(uv.x*2.9+.17*sin(uv.y*2.3),uv.y*.88+time*.62);
  float flow=.58*n(trace)+.42*n(trace*vec2(2.12,1.12)+vec2(.052*time,.33*time));
  float lips=smoothstep(.50,.83,flow);
  return (.005+.042*lips+.34*run*lips)*clear*(1.-smoothstep(.48,.94,abs(uv.x)));
}
`;function seepRockAllowance(z,d,r,detail,seat,rim){if(!seepActive(z)||z<264.2||z>282.7||r<.26||detail<9||rim<.8||seat!=="rockbank"&&seat!=="outcrop")return!1;let{x,width,fade}=seepBed(z);return fade>.45&&Math.abs(d-x)<width+.36}function roundedRillBoulderWeight(z,h){return smooth(.065,.23,h-seepBed(z).level)}var rillGraniteGLSL=`
float rillGraniteLevel(float z){
 return 21.12+1.49*(z-262.7)/21.4
   +.30*smoothstep(270.04,271.,z)+.26*smoothstep(277.97,278.81,z)+.30*smoothstep(279.93,280.81,z);
}
float rillGraniteBand(vec3 p,float d){
 return smoothstep(264.1,266.4,p.z)*(1.-smoothstep(281.1,283.1,p.z))
   *smoothstep(2.24,2.95,d)*(1.-smoothstep(5.6,6.65,d));
}
`;var{min:min8,max:max7,hypot:hypot10,abs:abs11}=Math;function seatFallenTwig(P,{groundY:groundY2,path:path2,floor:floor2,limit:limit3}){let points=[],radii=[],[a,b,c]=P;for(let i=0;i<=7;i++){let t=i/7,u2=1-t,x=u2*u2*a[0]+2*u2*t*b[0]+t*t*c[0],z=u2*u2*a[2]+2*u2*t*b[2]+t*t*c[2],r=min8(.057,.012+.046*(1-t)**.89),g=groundY2(x,z),lift=r*(.41+.19*Math.sin(t*8.2))-.006,y=abs11(x-path2(z))<limit3(z)+.06?min8(g+lift,floor2(z)+.071-r):g+lift;points.push([x,y,z]),radii.push(r)}return{points,radii}}function slopeMossSite(p,r,path2,g){let[x,,z]=p;if(z<150||z>527||abs11(x-path2(z))>6.2)return!1;let h=[g(x-r,z),g(x+r,z),g(x,z-r),g(x,z+r)];return max7(...h)-min8(...h)>max7(.085,r*.52)}var denseCrownSite=(p,length,phase2,path2,floor2)=>p[2]>27&&p[2]<111&&Math.abs(p[0]-path2(p[2]))>5&&Math.abs(p[0]-path2(p[2]))<22&&p[1]>floor2(p[2])+3.4&&length>.84&&Math.sin(phase2*.71)>-.35,clusterUV=(u2,flag)=>flag?1.25+u2:u2;var crownClusterGLSL=`
vec2 crownClusterUV(vec2 uv,bool available){
 bool dense=uv.x>1.125;
 vec2 at=clamp(vec2(dense?uv.x-1.25:uv.x,uv.y),vec2(.004),vec2(.996));
 return available?at*.5+vec2(dense?.5:0.,0.):at;
}
`;function needsRootSeat(p,width,ground){for(let j=1;j<p.length-1;j++){let a=p[j],b=p[j+1],r0=width[j],r1=width[j+1];for(let t of[.25,.5,.75]){let x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t,r=r0+(r1-r0)*t;if(y-r-ground(x,z)>.16+.25*r)return!0}}return!1}var norm=a=>{let n=Math.hypot(...a)||1;return a.map(x=>x/n)};function conformMossCushion(m,first,end,p,rx,ry,rz,ground){let[x,,z]=p,levels=[ground(x-rx*.85,z),ground(x+rx*.85,z),ground(x,z-rz*.85),ground(x,z+rz*.85)],grade=(Math.max(...levels)-Math.min(...levels))/Math.max(.06,Math.max(rx,rz)*1.7),weight=smooth(.43,1.13,grade);if(weight<.002)return weight;for(let k=first*10;k<end*10;k+=10){let x2=m.v[k],z2=m.v[k+2],f4=m.v[k+9],g=ground(x2,z2),coat=f4<=.1?-.024-.023*Math.max(0,-f4):.009+ry*.72*smooth(.1,1,f4),y=mix(m.v[k+1],g+coat,weight);f4<.08&&(y=Math.min(y,g-.018*weight)),m.v[k+1]=y;let normal5=norm([ground(x2-.028,z2)-ground(x2+.028,z2),.056,ground(x2,z2-.028)-ground(x2,z2+.028)]),old=Array.from(m.v.subarray(k+3,k+6)),blend2=.65*weight*(.48+.52*Math.max(0,f4));m.v.set(norm(old.map((v,i)=>mix(v,normal5[i],blend2))),k+3)}return weight}var visibleBole=z=>z>16&&z<47||z>230&&z<268,cedarTrunkSite=(z,d,r,sides2,knots)=>visibleBole(z)&&d>Math.max(2.1,r*1.22+limit(z)+.33)&&d<5.8&&r>.55&&sides2===16&&knots>=6,mix3=(a,b,t)=>a+(b-a)*t;function cedarTrunkRefine(points,radii,sides2,phase2){let result=[],widths=[];for(let i=0;i<points.length-1;i++){if(result.push(points[i]),widths.push(radii[i]),i===0||i>=points.length-2)continue;let a=points[i],b=points[i+1],r=(radii[i]+radii[i+1])*.5,q=a.map((v,k)=>mix3(v,b[k],.5)),flex=r*.055;q[0]+=flex*Math.sin(phase2+i*1.98),q[2]+=flex*Math.cos(phase2*.82+i*2.16),result.push(q),widths.push(r*(.96+.045*Math.sin(phase2+i*2.22)))}return result.push(points.at(-1)),widths.push(radii.at(-1)),{points:result,radii:widths,sides:sides2+8}}var{cos:cos13,sin:sin13,PI:PI6,hypot:hypot11}=Math,wallPlateSites=Object.freeze([[45.82,-6.53,.63,1.29,.33,-.28],[47.12,-6.42,.68,1.35,.35,.24],[48.37,-6.55,.58,1.32,.4,-.38],[49.42,-7.02,.65,1.45,.36,.22],[50.18,-7.61,.56,1.08,.34,-.31],[47.72,-7.44,.56,1.39,.32,.34]].map(Object.freeze)),normalize=(x,y,z)=>{let l=hypot11(x,y,z)||1;return[x/l,y/l,z/l]};function hiryuWallPlates(m,base,span,{path:path2,groundY:groundY2,stream:stream2}){let levels=[1,.83,.61,.38,.12],start=m.n,built=0;for(let[z0,d,rx,rz,high,angle]of wallPlateSites){if(z0<base||z0>=base+span)continue;let x0=path2(z0)+d,ca=cos13(angle),sa=sin13(angle),rows4=[];for(let k=0;k<levels.length;k++){let ring3=levels[k],r=[];for(let j=0;j<17;j++){let a=2*PI6*j/17,irregular=1+.089*cos13(a*3+z0)+.057*sin13(a*5-z0*.3),x=rx*ring3*cos13(a)*irregular,z=rz*ring3*sin13(a)*irregular,xx=x0+ca*x-sa*z,zz=z0+sa*x+ca*z,ground=groundY2(xx,zz),damp=.82+.13*cos13(a*4.8+z0*.4+k*.67),y=ground-.06+high*(1-ring3)*damp+.052*high*sin13(a*6+k*.81)*sin13(PI6*ring3);r.push([xx,y,zz])}rows4.push(r)}if(!rows4.every(r=>r.every(([x,y,z])=>x-path2(z)<-4.8&&y>stream2(z).h+.72)))continue;let first=m.n,shade=.74+.091*sin13(z0*.84+d);for(let k=0;k<rows4.length;k++)for(let j=0;j<17;j++){let p=rows4[k][j],a=rows4[k][(j+17-1)%17],b=rows4[k][(j+1)%17],u2=rows4[Math.max(0,k-1)][j],v=rows4[Math.min(rows4.length-1,k+1)][j],A2=b.map((x,i)=>x-a[i]),B=v.map((x,i)=>x-u2[i]),n2=normalize(A2[1]*B[2]-A2[2]*B[1],A2[2]*B[0]-A2[0]*B[2],A2[0]*B[1]-A2[1]*B[0]);n2[1]<0&&(n2=n2.map(x=>-x));let q2=m.point(p,n2,36,shade*(.91+.09*sin13(j*1.38+k*.47)),j/17,k/4);if(k){let prev=q2-17,next=first+k*17+(j+1)%17;m.cell(prev,next-17,next,q2)}}let center=[x0,groundY2(x0,z0)+high*.84-.045,z0],n=normalize(groundY2(x0-.03,z0)-groundY2(x0+.03,z0),.06,groundY2(x0,z0-.03)-groundY2(x0,z0+.03)),q=m.point(center,n,36,shade,.5,1),ring2=q-17;for(let j=0;j<17;j++)m.tri(ring2+j,ring2+(j+1)%17,q);built++}return built}function hiryuWallPebble([x,y,z],rx,rz,ground,waterHeight){if(z<34||z>53||x-path(z)>-3.15||y<waterHeight+.96)return"keep";let span=[ground(x-rx*.78,z),ground(x+rx*.78,z),ground(x,z-rz*.78),ground(x,z+rz*.78)],slope=(Math.max(...span)-Math.min(...span))/Math.max(.07,rx*1.56);return slope>1.71?"omit":slope>.57?"seat":"keep"}function seatWallPebble(p,f4,radius,ground){let g=ground(p[0],p[2]);return Math.min(p[1],f4<.11?g-.035:g+.024+radius*.35*smooth(.11,.91,f4))}function soilStainedStone(seed2,up3){let mix14=(a,b,t)=>a+(b-a)*t,band2=.5+.5*Math.sin(seed2*2.41+.67),high=mix14(.83,.99,band2**1.65),low=high*(.855+.04*Math.sin(seed2*4.6));return mix14(low,high,Math.max(0,Math.min(1,(up3+1)*.5)))}function cedarGrowthWarp(j,k,count,phase2){if(k===0||k>=count-1)return 1;let t=k/(count-1);return 1+Math.sin(Math.PI*t)*(.053*Math.sin(j*2.38+k*.84+phase2)+.038*Math.cos(j*1.77-k*1.16+phase2*.63))}var cedarBarkGLSL=`
vec3 cedarBarkFinish(float longitudinal,float fine,float macro,float surface,float moss,float up,float distance){
 float W=(1.-smoothstep(14.,32.,distance))*(1.-smoothstep(.12,.88,moss))*(1.-smoothstep(.30,.92,up));
 float crack=(1.-smoothstep(.035,.145,abs(longitudinal-.52)))*smoothstep(.28,.72,fine)*(.55+.45*macro);
 float ridge=smoothstep(.55,.8,longitudinal)*smoothstep(.36,.78,surface)*(.54+.46*fine);
 float flakes=smoothstep(.49,.81,.53*fine+.47*macro)*(1.-.62*crack);
 return W*vec3(crack,ridge,flakes);
}
`;function fordStepContour(px,py,pz,{x,y,z,rx,ry,rz,f:f4,t,a,seed:seed2}){let edge=smooth(-.16,.32,f4)*(1-smooth(.77,.985,f4)),joint=.62*Math.sin(2*a+seed2)+.38*Math.cos(3*a-seed2*.71),flank=.084*edge*joint,shear=.07*edge*Math.sin(a*4+seed2*.61),dx=rx*t*(Math.cos(a)*flank-Math.sin(a)*shear),dz=rz*t*(Math.sin(a)*flank+Math.cos(a)*shear),dy=ry*edge*(.055*Math.sin(3*a+seed2*.94)-.031*Math.cos(a*2+seed2));return[px+dx,py+dy,pz+dz]}var fordStepGLSL=`
vec3 fordStepGrain(vec3 p,vec2 uv,float grain,float bed,float damp,float distance){
 float fading=1.-smoothstep(8.,23.,distance);
 float mineral=n(vec2(p.x*.81+p.z*.49,p.y*1.43+p.z*.16)+vec2(uv.x*.19,.24));
 float seam=(1.-smoothstep(.022,.096,abs(mineral-.52)))*smoothstep(.26,.79,bed);
 float variety=smoothstep(.16,.84,fract(uv.x*.271));
 vec3 tone=mix(vec3(.85,.97,1.04),vec3(1.083,1.021,.901),variety);
 return mix(vec3(1.),tone*(1.-.24*seam)+vec3(.048,.042,.026)*smoothstep(.68,.91,grain)*(1.-damp),fading);
}
`;var{abs:abs12,cos:cos14,sin:sin14,hypot:hypot12,PI:PI7}=Math,mix4=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t),extend=([x,y,z],a,length,lift)=>[x+cos14(a)*length,y+lift,z+sin14(a)*length];function ravineDepthSite(z,d,r){let offset=abs12(d);return z>30&&z<114&&offset>12.8&&offset<27.1&&r>=.18&&(offset>=19.4||r<=.22)}function ravineDepthCanopy({p,axis,r,h,light:light2},env){let{Mesh:Mesh2,path:path2,floor:floor2,limit:limit3,groundY:groundY2,random:random2,wetBank:wetBank2}=env,seed2=Math.round(p[0]*3221+p[2]*4271),m=new Mesh2(seed2,180),R=random2(seed2),d=p[0]-path2(p[2]);if(!ravineDepthSite(p[2],d,r)||wetBank2(d,p[2],1.21))return m.pack();let valid2=([x,y,z])=>y>groundY2(x,z)+.3&&(abs12(x-path2(z))>limit3(z)+1.2||y>floor2(z)+4.3),clean2=mesh=>{for(let j=0;j<mesh.vertices.length;j+=10)if(!valid2(mesh.vertices.subarray(j,j+3)))return!1;return!0},heading2=d>0?PI7:0;for(let j=0;j<2;j++){let from=mix4(axis[2+j],axis[3+j],.51+.37*R()),a=heading2+(j===0?-1:1)*(.29+.85*R()),reach=h*(.18+.07*R()),elbow=extend(from,a+.2,reach*.49,reach*(.12+.1*R())),tip2=extend(elbow,a-.16,reach*.51,reach*(-.13+.14*R()));if(![from,elbow,tip2].every(valid2))continue;let part=new Mesh2(seed2+j*451,100);part.tube([from,elbow,tip2],[r*.21,r*.115,.012],14,4,light2*.93,0,a);let needle=R()>.52;for(let k=0;k<4;k++){let root=mix4(elbow,tip2,.13+k*.22),heading3=a+(k%2?-1:1)*(.48+.57*R()),len2=reach*(.49+.32*R()),rise2=len2*(-.17+.31*R()),width=len2*(.76+.25*R());part.spray(root,heading3,len2,width,rise2,needle?25:40,light2*(.92+.18*R()),len2*.1)}let mesh=part.pack();clean2(mesh)&&m.append(mesh)}return m.pack()}var ravineLeaderSite=(z,d,r,layer=0)=>z>31&&z<111&&abs12(d)>6&&abs12(d)<27&&r>=.16&&Math.sin(z*.731+d*1.683+layer*.43)>-.48;function ravineCedarLeader({p,lower,tip:tip2,r,h,light:light2,layer=0},env){let{Mesh:Mesh2,path:path2,floor:floor2,limit:limit3,groundY:groundY2,random:random2}=env,d=p[0]-path2(p[2]),seed2=Math.round(p[2]*5631+p[0]*1733+layer*49),R=random2(seed2),m=new Mesh2(seed2,220);if(!ravineLeaderSite(p[2],d,r,layer))return m.pack();let clear=([x,y,z])=>y>groundY2(x,z)+.3&&(abs12(x-path2(z))>limit3(z)+.7||y>floor2(z)+3.8),phase2=6.2831853*R();for(let tier=0;tier<2;tier++){let stem=mix4(lower,tip2,tier===0?.32:.72);for(let j=0;j<4;j++){let a=phase2+j*PI7*.5+tier*.63+(R()-.5)*.31,reach=h*(tier===0?.093:.067)*(.78+.43*R()),elbow=extend(stem,a+.18,reach*.44,reach*.07),last2=extend(elbow,a-.14,reach*.56,reach*(-.13+.19*R()));if(![stem,elbow,last2].every(clear))continue;let part=new Mesh2(seed2+tier*701+j*41,70);part.tube([stem,elbow,last2],[r*.12,r*.067,.007],14,4,light2*.91,0,a);let rise2=reach*(.18+.29*R()),len2=reach*(.86+.24*R());part.spray(elbow,a+.35,len2,len2*(.81+.16*R()),rise2,25,light2*(.95+.22*R()),len2*.12),part.spray(last2,a-.43,len2*.79,len2*.73,rise2*.77,40,light2*(.87+.23*R()),len2*.081);let packet=part.pack(),safe=!0;for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3))){safe=!1;break}safe&&m.append(packet)}}return m.pack()}function ravineCrownPose(lower,tip2,index,count,length,width,rise2){let tier=index/Math.max(1,count-1),t=.04+.78*tier,scale2=1.1-.48*tier,anchor=mix4(lower,tip2,t),run=length*scale2,lift=run*((index%3===0?-.47:index%3===1?.69:.31)+.13*Math.tanh(rise2/Math.max(.01,length)));return{anchor,length:run,width:width*(1.18-.3*tier),rise:lift}}var{hypot:hypot13,min:min9,max:max8}=Math;function refineRockRings(mesh,start,first,levels,sides2,rx,ry,rz,groundY2,allow=null){let count=(levels+1)*sides2,extra=mesh.n,at=(k,i)=>(start+k*sides2+(i+sides2)%sides2)*10,bowLimit=.062*min9(rx,rz),yLimit=.048*ry;for(let k=0;k<=levels;k++)for(let i=0;i<sides2;i++){let v=mesh.v,A2=at(k,i),B=at(k,i+1),P=at(k,i-1),Q=at(k,i+2),delta2=j=>(v[A2+j]+v[B+j]-v[P+j]-v[Q+j])*.0625,weight=allow?Math.min(allow(v[A2],v[A2+1],v[A2+2]),allow(v[B],v[B+1],v[B+2])):1,dx=delta2(0)*weight,dz=delta2(2)*weight,len2=hypot13(dx,dz),taper=len2>bowLimit?bowLimit/len2:1,x=(v[A2]+v[B])*.5+dx*taper,z=(v[A2+2]+v[B+2])*.5+dz*taper,y=(v[A2+1]+v[B+1])*.5+min9(yLimit,max8(-yLimit,delta2(1)*weight));v[A2+1]<groundY2(v[A2],v[A2+2])-.018&&v[B+1]<groundY2(v[B],v[B+2])-.018&&(y=min9(y,groundY2(x,z)-.018));let n=[v[A2+3]+v[B+3],v[A2+4]+v[B+4],v[A2+5]+v[B+5]],length=hypot13(...n)||1;mesh.point([x,y,z],n.map(x2=>x2/length),v[A2+6],(v[A2+7]+v[B+7])*.5,v[A2+8],v[A2+9])}mesh.m=first;let id=(k,i)=>start+k*sides2+(i+sides2)%sides2,mid2=(k,i)=>extra+k*sides2+(i+sides2)%sides2;for(let k=1;k<=levels;k++)for(let i=0;i<sides2;i++)mesh.cell(id(k-1,i),mid2(k-1,i),mid2(k,i),id(k,i)),mesh.cell(mid2(k-1,i),id(k-1,i+1),id(k,i+1),mid2(k,i));return count}var{sin:sin15,cos:cos15,abs:abs13,PI:PI8}=Math,shift=([x,y,z],a,l,r)=>[x+cos15(a)*l,y+r,z+sin15(a)*l],lerp=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t),ravineSkirtSite=(z,d,layer)=>z>27&&z<109&&abs13(d)>4.3&&abs13(d)<20.5&&layer<2;function ravineCrownSkirts({p,bend:bend2,fork,r,h,light:light2,leafy,layer},{path:path2,limit:limit3,floor:floor2,groundY:groundY2,random:random2,Mesh:Mesh2}){let seed2=Math.trunc(3241*p[0]+9073*p[2]+913*layer),R=random2(seed2),m=new Mesh2(seed2,380),sh=new Mesh2(seed2+17,100),d=p[0]-path2(p[2]);if(!ravineSkirtSite(p[2],d,layer))return{mesh:m.pack(),shadow:sh.pack()};let T=d>0?PI8:0,clear=([x,y,z])=>y>groundY2(x,z)+.22&&(abs13(x-path2(z))>limit3(z)+.87||y>floor2(z)+2.95),clean2=packet=>{for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3)))return!1;return!0};for(let j=0;j<2;j++){let t=.13+.64*R(),from=j===0?lerp(bend2,fork,t*.57):lerp(bend2,fork,.54+.45*t),a=T+(j===0?-1:1)*(.41+.65*R())+(R()-.5)*.62,reach=h*(.18+.1*R())*(j===1?.92:1),elbow=shift(from,a+.21,reach*.44,reach*(.055+.145*R())),tip2=shift(elbow,a-.19,reach*.56,reach*(-.21+.18*R()));if(![from,elbow,tip2].every(clear))continue;let twig=new Mesh2(seed2+j*131,230),shadow=new Mesh2(seed2+j*347,70);twig.tube([from,elbow,tip2],[r*.22,r*.127,.012],14,5,light2*.91,0,a);for(let k=0;k<3;k++){let root=k===0?lerp(from,elbow,.81):lerp(elbow,tip2,k*.38),direction=a+(k%2?1:-1)*(.43+.78*R()),length=reach*(.42+.32*R()),width=length*(leafy?.82:.61),rise2=length*(-.24+.34*R()),kind=leafy?40:25,tint=light2*(.82+.29*R()),camber=length*(.1+.1*R()),sprig=new Mesh2(seed2+k*419,45);sprig.spray(root,direction,length,width,rise2,kind,tint,camber);let blade3=sprig.pack();clean2(blade3)&&(twig.append(blade3),k===1&&shadow.append(blade3))}let built=twig.pack();built.indices.length&&shadow.m>0&&clean2(built)&&(m.append(built),sh.append(shadow.pack()))}return{mesh:m.pack(),shadow:sh.pack()}}var mainCedarSite=(z,d,r)=>z>28&&z<108&&Math.abs(d)>4.4&&Math.abs(d)<19.4&&r>.22;function mainCedarRavineBoughs({p,axis,r,h,light:light2},env){let{Mesh:Mesh2,path:path2}=env,m=new Mesh2(Math.trunc(p[2]*4191+p[0]*721),700),d=p[0]-path2(p[2]);if(!mainCedarSite(p[2],d,r))return m.pack();let leafy=Math.sin(1.59*p[2]+1.37*p[0])>.36,bands2=[{bend:axis[2],fork:axis[3],h:h*.76,light:light2*.86,leafy,layer:0},{bend:axis[3],fork:axis[4],h:h*.88,light:light2*.94,leafy:!leafy,layer:1}];for(let part of bands2){let mesh=ravineCrownSkirts({p,r,...part},env).mesh;mesh.indices.length+m.m<=1480&&m.append(mesh)}return m.pack()}function mossStoneWeight(d,z,r){let x=Math.abs(d);return band(268,279,307,325,z)*smooth(2.06,2.58,x)*(1-smooth(3.35,5.2,x))*smooth(.2,.34,r)*(1-smooth(.9,1.26,r))}function seatMossStone(p,center,latitude,height,weight,ground){if(weight<=0)return p;let[x,y,z]=p,tuck=(1-smooth(.11,.655,latitude))*weight*.23,X2=x+(center[0]-x)*tuck,Z=z+(center[2]-z)*tuck,seam=ground(X2,Z)-.057+height*.34*smooth(-.03,.66,latitude),lower=Math.min(y,seam),blend2=weight*(1-smooth(.36,.78,latitude));return[X2,y+(lower-y)*blend2,Z]}function treadStonePose(d,z,rx,ry,rz){let profile=.57+.43*Math.sin(2.631*z+d*.73)**2,seat=.48+.4*Math.sin(1.738*z+2.67*d)**2,sign=Math.sign(d),edge=.075+.116*Math.sin(3.27*z-.62*d)**2;return{d:d+sign*edge,z:z+.14*Math.sin(z*3.827+d*1.833),rx:rx*(.68+.29*profile),ry:ry*(.53+.38*seat),rz:rz*(.74+.27*seat),sink:ry*(.11+.22*(1-profile))}}var{PI:PI9,cos:cos16,sin:sin16,hypot:hypot14,abs:abs14}=Math,add3=(a,b,k=1)=>a.map((x,i)=>x+k*b[i]),sub3=(a,b)=>add3(a,b,-1),cross5=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm2=a=>{let n=hypot14(...a)||1;return a.map(x=>x/n)},X=(a,k)=>a.map(x=>x*k);function select(z){return z>25&&z<72||z>151&&z<178||z>229&&z<254||z>270&&z<319||z>410&&z<429}var closeTreeTips=(d,z,r)=>select(z)&&abs14(d)>1.83&&abs14(d)<5.4&&r>.42;function packBranchTips(m,from,az,length,rise2,shade,seed2,{path:path2,floor:floor2,limit:limit3}){if(length>.01&&from[1]<=floor2(from[2])+2.56)return 0;let R=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,forward=[cos16(az),0,sin16(az)],out=[],free=([x,y,z])=>y>floor2(z)+2.6||abs14(x-path2(z))>limit3(z)+.38,vector=(a,y)=>[cos16(a),y,sin16(a)],middle=add3(from,vector(az,rise2*.62-.1),length*.44),end=add3(from,vector(az+.18,rise2-.29),length*.85);if(![from,middle,end].every(free))return 0;out.push({axis:[from,middle,end],angles:[az-.58,az+.55,az-.15],size:1});for(let k=0;k<2;k++){let side2=k?-1:1,a=az+side2*(.51+.34*R()),root=k?middle:add3(from,sub3(middle,from),.54),tip2=add3(root,vector(a,-.22+.22*R()),length*(.31+.17*R())),knot=add3(root,sub3(tip2,root),.56);knot[1]+=.043,[root,knot,tip2].every(free)&&out.push({axis:[root,knot,tip2],angles:[a-side2*.56,a+side2*.56,a+.12],size:.82})}let leaves2=0;for(let{axis,angles,size}of out){let r=.013*size;m.tube(axis,[r,r*.76,r*.23],44,5,shade,0,az+kphase(angles));for(let i=0;i<9;i++){let use=i<4?0:1,t=use?(i-3)/5.35:(i+.59)/4.3,root=add3(axis[use],sub3(axis[use+1],axis[use]),t),h=angles[i===8?2:i%2],len2=(.085+.182*R()**.72)*size*(1-.4*i/9),bow=(R()-.44)*.47,side2=norm2(vector(h+PI9/2,bow)),blade3=X(norm2(vector(h,-.31+R()*.56)),len2),mid2=add3(root,blade3,.49);mid2[1]+=.17*len2*(R()+.19);let width=len2*(.085+R()*.125),left=add3(mid2,side2,-width),right=add3(mid2,side2,width*.88),tip2=add3(root,blade3);tip2[1]-=.13*len2;let ridge=add3(mid2,[0,1,0],len2*.043);if(![root,left,right,ridge,tip2].every(free))continue;let tint=shade*(.66+.43*R()),n=norm2(cross5(sub3(left,root),sub3(tip2,root))),v=m.n;m.point(root,n,54,tint*.83,.5,0),m.point(left,n,54,tint,0,.5),m.point(ridge,norm2(add3(n,norm2(vector(h+PI9/2,.23)),.32)),54,tint*1.04,.5,.5),m.point(right,norm2(add3(n,norm2(vector(h-PI9/2,.12)),.36)),54,tint*.95,1,.5),m.point(tip2,n,54,tint,.5,1),m.tri(v,v+1,v+2),m.tri(v,v+2,v+3),m.tri(v+1,v+4,v+2),m.tri(v+2,v+4,v+3),leaves2++}}return leaves2}var kphase=a=>a[0]*.18+a[2]*.37;function roundFordHorizon(y,d,z,level){if(d>=-32||z<=121||z>=145)return y;let s=smooth(32,44,-d)*band(121,126,135,145,z),roll=1.54*Math.sin((z-126)*.25)+.49*Math.sin((z-124)*.49),shoulder=level+7.36+roll,tip2=Math.max(0,y-shoulder);return y-s*tip2*smooth(0,1.03,tip2)}var{sin:sin17,cos:cos17,abs:abs15,min:min10,max:max9,hypot:hypot15,atan2,PI:PI10}=Math,TAU3=PI10*2,lerp2=(a,b,t)=>a+(b-a)*t,cross6=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub4=(a,b)=>a.map((x,i)=>x-b[i]),normal=p=>{let q=hypot15(...p)||1;return p.map(x=>x/q)},trunkPockets=[[-11.901,487.37],[-1.169,515.217],[4.407,476.401],[-2.122,461.388],[3.343,521.949],[6.267,469.713],[-3.926,496.591],[-14.201,496.367],[-9.412,520.145]];function clearOfClimbTrunks(x,z){return!trunkPockets.some(([a,b])=>abs15(x-a)<.105&&abs15(z-b)<.106)}var profiles=[[1.04,-.27],[1.02,-.146],[.99,-.032],[.937,.096],[.819,.226],[.642,.396],[.413,.569],[.211,.672],[.013,.703]];function climbOutcropShape(x,z,rx,ry,rz,seed2,twist,{groundY:groundY2,path:path2,limit:limit3}){let bed=groundY2(x,z),dx=groundY2(x-.32*rx,z)-groundY2(x+.32*rx,z),dz=groundY2(x,z-.31*rz)-groundY2(x,z+.31*rz),magnitude=hypot15(dx,dz),sink=max9(0,max9(rx,rz)-1.03)*.29,down=magnitude>1e-4?[dx/magnitude,dz/magnitude]:[cos17(seed2),sin17(seed2)],skew=atan2(down[1],down[0])+(1.06+.71*sin17(seed2*1.73))+twist*.71,s=sin17(skew),c=cos17(skew),interior=abs15(x-path2(z))<6.25,N2=interior?rx>1.08?11:10:8,bands2=(interior?[0,1,2,3,4,6,8]:[0,2,3,5,8]).map(i=>profiles[i]);return{rows:bands2.map(([radius,h],j)=>{let cap=j/(bands2.length-1),shift7=rx*(.086+.076*sin17(seed2*1.9))*sin17(cap*2.48),row=[];for(let i=0;i<N2;i++){let a=i*TAU3/N2+twist*.51,rough=1+.094*sin17(3*a+seed2)*cos17(.23*j)+.062*cos17(5.3*a-.7*seed2)+.038*sin17(9*a+.72*j),u2=(rx*cos17(a)+rz*.17*sin17(a+seed2*.63))*radius*rough,w=rz*sin17(a)*radius*rough,Z=z+s*u2+c*w+down[1]*shift7,d=x+c*u2-s*w+down[0]*shift7-path2(Z),X2=path2(Z)+Math.sign(x-path2(z))*max9(abs15(d),limit3(Z)+.62),g=groundY2(X2,Z),erosion=(.092*cos17(2*a+seed2)+.041*sin17(5*a+.79*j+seed2)-.037*cos17(a*7-.41*j))*sin17(PI10*cap)*ry,top=lerp2(g,bed,min10(.54,max9(0,cap-.31)*.66))+ry*h+erosion,Y=h<-.2?g-.185-ry*.145-sink:h<-.1?g-.102-ry*.081-sink*.81:h<0?g-.026-sink*.74:top;row.push([X2,Y,Z])}return row}),bed}}function addShape(m,rows4,seed2,shade,kind,rim){let N2=rows4[0].length,K=rows4.length,index=m.n,tufts=[];for(let j=0;j<K;j++)for(let i=0;i<N2;i++){let p=rows4[j][i],q=rows4[j][(i+1)%N2],a=rows4[j][(i+N2-1)%N2],u2=rows4[min10(K-1,j+1)][i],d=rows4[max9(0,j-1)][i],n=normal(cross6(sub4(q,a),sub4(u2,d)));if(j>=K-2&&n[1]<0&&(n=n.map(x=>-x)),j<K-2){let radial=sub4(p,rows4[K-1][i]);n[0]*radial[0]+n[2]*radial[2]<0&&(n=n.map(x=>-x))}let h=j/(K-1),tone2=shade*(.87+.12*h+.063*sin17(seed2+i*.79+j*.51)),v=m.point(p,n,kind,tone2,seed2+i/N2,h*2-1);if(j){let b=index+j*N2+(i+1)%N2;m.cell(v-N2,v,b,b-N2)}rim&&h>.52&&h<.96&&n[1]>.52&&sin17(i*2.71+j*.81+seed2)>.68&&tufts.length<3&&tufts.push([p.map((x,k)=>x+n[k]*.004),n,.038+.044*rim,.79+.1*h,Math.floor(114213+17377*seed2+731*i+313*j),!0])}if(N2>0){let cap=rows4[K-1],end=normal(cross6(sub4(cap[2],cap[0]),sub4(cap[4],cap[0]))),n=end[1]>0?end:end.map(x=>-x),head=cap.reduce((p,q)=>p.map((x,k)=>x+q[k]/N2),[0,0,0]),P=m.point(head,n,kind,shade,seed2,1);for(let j=0;j<N2;j++)m.tri(P,index+(K-1)*N2+(j+1)%N2,index+(K-1)*N2+j)}for(let t of tufts)m.tuft(...t)}function packClimbOutcrop(m,x,z,rx,ry,rz,kind,shade,detail,rim,env){let seed2=m.R()*8,twist=m.R()*.72-.36,rings2=(detail>=10?7:detail>=7?5:3)+1;for(let j=0;j<2*detail*rings2;j++)m.R();let{rows:rows4,bed}=climbOutcropShape(x,z,rx,ry,rz,seed2,twist,env);return addShape(m,rows4,seed2,shade,kind,rim),bed}var{cos:cos18,sin:sin18,max:max10,hypot:hypot16,abs:abs16}=Math,mix5=(a,b,t)=>a+(b-a)*t,unit5=(x,y,z)=>{let h=hypot16(x,y,z)||1;return[x/h,y/h,z/h]},anchors=[[0,.32,.24,.29],[1,.48,.32,.31],[3,.51,.23,.27]];function nurseShelfSites(vertices,first,stride4,loft,groundY2){let read=(row,col)=>vertices.subarray((first+row*loft+col)*stride4,(first+row*loft+col)*stride4+6),sites3=[];for(let g=0;g<anchors.length;g++){let[row,lower,size,spread]=anchors[g],best=-1/0,section=-1;for(let j=0;j<loft-1;j++){let a=read(row,j),d=read(row+1,j),nx=(a[3]+d[3])*.5,ny=(a[4]+d[4])*.5;if(nx<.72||ny<-.38||ny>.48)continue;let x=mix5(a[0],d[0],lower),z=mix5(a[2],d[2],lower);if(mix5(a[1],d[1],lower)-groundY2(x,z)<.22)continue;let w=nx-abs16(ny-.04)*.97;w>best&&(best=w,section=j)}if(!(section<0))for(let k=0;k<3;k++){let a=read(row,section),b=read(row,section+1),d=read(row+1,section),u2=.07+.23*k,t=lower+(k-1)*.14,p=Array.from(a,(value,i)=>value*(1-u2-t)+b[i]*u2+d[i]*t);if(p[1]-groundY2(p[0],p[2])<.22)continue;let N2=unit5(p[3],p[4],p[5]),E=unit5(N2[0],0,N2[2]),anchor=p.slice(0,3);sites3.push({anchor,N:N2,E,size:size*(.85-.18*k),spread:spread*(.69+.087*k),phase:g*1.84+k*2.6})}}return sites3}function nurseShelfSurface(site){let{anchor:p,N:N2,E,size,spread,phase:phase2}=site,H=[-E[2],0,E[0]],start=p.map((v,i)=>v-N2[i]*.044),bands2=[.04,.19,.41,.67,.86,1],cols=13,vertices=[];for(let layer=0;layer<2;layer++)for(let i=0;i<bands2.length;i++)for(let j=0;j<cols;j++){let u2=j/(cols-1),t=bands2[i],a=(u2-.5)*2.84,curve7=cos18(a),fan=.96+.185*sin18(a*3.3+phase2)+.089*cos18(a*7.4+phase2),advance2=size*t*fan*(.46+.54*curve7),side2=spread*sin18(a)*t*(.74+.26*curve7)*fan,arch=.034*sin18(t*2.71)-.055*t*t+.02*sin18(a*3.4+phase2)*t*t,surface2=layer===0?arch:arch-(.006+.045*sin18(t*3.03))*max10(.48,curve7),pos=start.map((v,k)=>v+E[k]*advance2+H[k]*side2+(k===1?surface2:0)),bevel=i===bands2.length-1?.31:.074,n=unit5(bevel*E[0]+.13*H[0]*sin18(a),layer===0?.91:-.92,bevel*E[2]+.13*H[2]*sin18(a));vertices.push({pos,n,u:u2,t,shade:.76+(.14-.026*layer)*curve7})}let triangles=[],rows4=cols*bands2.length;for(let i=1;i<bands2.length;i++)for(let j=1;j<cols;j++){let b=i*cols+j,a=b-cols,c=b-1,d=a-1;triangles.push([d,a,c],[a,b,c],[d+rows4,c+rows4,a+rows4],[a+rows4,c+rows4,b+rows4])}for(let j=1;j<cols;j++){let a=rows4-cols+j-1,b=a+1;triangles.push([a,a+rows4,b],[b,a+rows4,b+rows4])}return{vertices,triangles}}function packNurseShelves(m,first,loft,stride4,groundY2){let sites3=nurseShelfSites(m.v,first,stride4,loft,groundY2);for(let site of sites3){let{vertices,triangles}=nurseShelfSurface(site),ids=vertices.map(q=>m.point(q.pos,q.n,84,q.shade,q.u,q.t));for(let[a,b,c]of triangles)m.tri(ids[a],ids[b],ids[c])}return sites3.length}var{sin:sin19,cos:cos19,hypot:hypot17,abs:abs17,PI:PI11}=Math,TAU4=PI11*2,WOOD=42,LEAF=54,move=([x,y,z],a,r,h)=>[x+cos19(a)*r,y+h,z+sin19(a)*r],mix6=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),unit6=(x,y,z)=>{let d=hypot17(x,y,z)||1;return[x/d,y/d,z/d]};function plate(m,base,a,len2,w,tilt,lr,tint){let sx=cos19(a),sz=sin19(a),N2=unit6(-sx*tilt,1,-sz*tilt),edge=[];for(let[u2,r]of[[0,.009],[.31,.84],[.67,1],[1,.012]]){let b=move(base,a,u2*len2,len2*(tilt*u2+.169*sin19(PI11*u2)-.11*u2*u2));edge.push([-1,0,1].map(s=>{let width=r*w*s,height=width*lr-abs17(width)*.29,x=b[0]-sz*width,z=b[2]+sx*width,n=unit6(N2[0]-sz*s*.18,N2[1],N2[2]+sx*s*.18);return m.point([x,b[1]+height,z],n,LEAF,tint,(s+1)*.5,u2)}))}for(let j=1;j<edge.length;j++)for(let k=1;k<3;k++)m.cell(edge[j-1][k-1],edge[j][k-1],edge[j][k],edge[j-1][k])}function cliffSprig(m,host,hostNormal,riverFacing,size,R,allowed5){let n=hostNormal,root=host.map((v,i)=>v-n[i]*.117),label=riverFacing<0?PI11:0,a=label+.61*(R()-.5),top=move(host,a,.3*size,.8*size),bridge=move(host,a-.34,.11*size,.38*size),shade=.7+.21*R(),radii=[.052,.034,.016].map(x=>x*size);m.tube([root,bridge,top],radii,WOOD,6,shade,0,13.76+R());for(let j=0;j<5;j++){let b=(j%2?PI11:-PI11)*.54/(j===4?2:1),p=j%3===0?mix6(root,bridge,.84):mix6(bridge,top,.17+.14*j),bearing=a+(j===1?1.03:b)+(R()-.5)*.56,spread=(.36+.27*R())*size,len2=(.115+.113*R())*size,elbow=move(p,bearing-.24,spread*.52,size*(.08+.14*R())),tip2=move(p,bearing,spread,size*(.21+.13*R()));if(allowed5(tip2[0],tip2[2],.47)){m.tube([p,elbow,tip2],[.025*size,.014*size,.0032],WOOD,5,shade,0,8.4+j*.47);for(let i=0;i<8;i++){let s=(i+.83)/9.1,v=s<.52?mix6(p,elbow,s/.52):mix6(elbow,tip2,(s-.52)/.48),angle=bearing+(i%2?-.77:.91)*(1.05-radii[0])+.25*(R()-.5),l=len2*(.94+.5*R())*(1-.33*s),end=move(v,angle,l,0);allowed5(end[0],end[2],.31)&&plate(m,v,angle,l,l*(.23+.092*R()),-.44+.71*R(),-.3+.63*R(),shade*(.84+.21*R()))}}}}var{sin:sin20,cos:cos20,min:min11,max:max11,hypot:hypot18,abs:abs18}=Math,TAU5=2*Math.PI,WEATHERED=72,QUARTZ=66,SNAG=37,WOOD2=53,blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),move2=([x,y,z],a,b,c)=>[x+a,y+b,z+c],norm3=(x,y,z)=>{let d=hypot18(x,y,z)||1;return[x/d,y/d,z/d]},sub5=(a,b)=>a.map((v,i)=>v-b[i]),cross7=(a,b)=>norm3(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),graniteLedges=[[-2.62,550.48,.37],[-3.08,550.91,.59],[-4.17,551.19,.48],[-4.38,552.17,.5],[-4.23,553.25,.4],[-3.67,553.96,.57],[2.43,550.46,.34],[3,551.68,.61],[2.58,553.44,.8],[4.02,551.39,.57]];function summitChips(m,{path:path2,limit:limit3,groundY:groundY2,shelfTop,random:random2}){let R=random2(628153),support=(x,z)=>max11(groundY2(x,z),shelfTop(x,z)),count=0;for(let[d,at,spread]of graniteLedges)for(let i=0;i<13;i++){let turn=R()*TAU5,dst=R()**.86*spread,z=at+dst*sin20(turn),x=path2(z)+d+dst*cos20(turn),r=.031+R()**2.34*.122;if(abs18(x-path2(z))<limit3(z)+r*1.95+.32||!Number.isFinite(shelfTop(x,z)))continue;let y=support(x,z),r1=r*(.52+.47*R()),h=r*(.19+.35*R()),sides2=5+(i%3===2?1:0),rim=[],F=TAU5*R(),dark=.72+.22*R(),k=i%5===4?QUARTZ:WEATHERED;for(let s=0;s<sides2;s++){let w=F+s*TAU5/sides2,L=.76+.34*R(),a=x+L*r*cos20(w),b=z+L*r1*sin20(w),seat=support(a,b);if(!Number.isFinite(seat)||abs18(seat-y)>max11(.036,r*.64)){rim.length=0;break}rim.push([a,seat,b,w,.055+.13*R()])}if(!rim.length)continue;let crown=m.point([x+.062*r,y+h,z-.19*r1],[0,1,0],k,dark,.48,.89),ring2=rim.map(([x2,y2,z2,w,v])=>[m.point([x2,y2+h*v,z2],norm3(cos20(w),.92,sin20(w)),k,dark*.97,w/TAU5,.55),m.point([x2,y2-.024,z2],norm3(cos20(w),.22,sin20(w)),k,dark*.88,w/TAU5,.17)]);for(let j=0;j<sides2;j++){let[a,b]=ring2[j],[c,d2]=ring2[(j+1)%sides2];m.tri(a,crown,c),m.cell(a,c,d2,b)}count++}return count}function exposedCap(m,p,direction,radius,j){let N2=norm3(...direction),A2=cross7(N2,abs18(N2[1])>.83?[0,0,1]:[0,1,0]),B=cross7(N2,A2),i=m.point(move2(p,N2[0]*.021,N2[1]*.021,N2[2]*.021),N2,WOOD2,.76,.5,.03),ring2=[];for(let a=0;a<10;a++){let phi=a*TAU5/10,R=radius*(.82+.21*sin20(a*2.9+j)),err=radius*.49*cos20(a*2.82+j*3.15),pt=p.map((v,b)=>v+R*(cos20(phi)*A2[b]+sin20(phi)*B[b])+err*N2[b]);ring2.push(m.point(pt,N2,WOOD2,.73+.14*sin20(a*3.4+j),a/9,.91))}for(let a=0;a<10;a++)m.tri(i,ring2[a],ring2[(a+1)%10])}function summitRemnants(m,{path:path2,groundY:groundY2}){for(let[i,d,z,long,lean,fan]of[[1,-12.4,566.3,7.1,.39,.77]]){let x=path2(z)+d,y=groundY2(x,z),p=[x,y-.28,z],trunk=[p,move2(p,lean*.12,long*.2,.09),move2(p,-.11,long*.42,.36),move2(p,lean*.54,long*.65,.34),move2(p,lean*.91,long*.87,.06),move2(p,lean*1.19,long,.08)],sizes=[.32,.291,.242,.172,.104,.054];m.tube(trunk,sizes,SNAG,14,.86-i*.057,0,541+i*.128,!0),exposedCap(m,trunk.at(-1),sub5(trunk.at(-1),trunk.at(-2)),sizes.at(-1)*.81,i);for(let j=0;j<4;j++){if(j===2&&i===1)continue;let k=1+Math.round(j*.77),a=trunk[k],b=trunk[k+1],foot=blend(a,b,.22+.1*sin20(j*2.94)),side2=j%2?-1:1,elbow=move2(foot,side2*(.41+j*.09)*fan,long*(.075+.011*j),.25*side2),join=move2(elbow,side2*.29*fan,.3+j*.07,.062*side2),tip2=move2(join,side2*(.44-.071*j)*fan,.22+j*.041,.17*side2-.041*j),r=(.101-j*.011)*fan;if(m.tube([foot,elbow,join,tip2],[r,r*.62,r*.39,.023],SNAG,9,.84,0,.41*i+j*.52),exposedCap(m,tip2,sub5(tip2,join),.016,i+j*3),j%2===1){let root=blend(elbow,join,.62),end=move2(root,side2*.21,.42+.21*i,.12*side2);m.tube([root,blend(root,end,.56),end],[.036,.025,.009],SNAG,6,.82,0,.018*i+j*.19)}}}}var{sin:sin21,cos:cos21,PI:PI12,hypot:hypot19}=Math,TAU6=2*PI12,FIBRIL=28,unit7=(x,y,z)=>{let h=hypot19(x,y,z)||1;return[x/h,y/h,z/h]},cross8=([a,b,c],[d,e,f4])=>unit7(b*f4-c*e,c*d-a*f4,a*e-b*d);function mossFibrils(m,p,n,scale2,shade,R,stony=!1){let B=cross8(n,Math.abs(n[1])>.9?[1,0,0]:[0,1,0]),A2=cross8(B,n),point3=(x,y,z)=>p.map((v,i)=>v+x*A2[i]+y*B[i]+z*n[i]),contour=(x,y,f4)=>unit7(n[0]+f4*(x*A2[0]+y*B[0]),n[1]+f4*(x*A2[1]+y*B[1]),n[2]+f4*(x*A2[2]+y*B[2])),size=scale2*(.43+.49*R())*(stony?.73:1),turn=TAU6*R(),tone2=shade*(.85+.15*R()),count=7,crown=stony?-1:m.point(point3(.032*size,0,.21*size),n,FIBRIL,tone2,0,.66),rings2=[];for(let i=0;i<count;i++){let a=turn+i*TAU6/count+.2*(R()-.5),c=cos21(a),s=sin21(a),w=size*(.53+.68*R()),offset=.019*size*sin21(i*2.4+a),rimTone=tone2*(.9+.1*R());if(stony||rings2.push(m.point(point3(w*c,w*s,-size*.125+offset),contour(c,s,.23),FIBRIL,rimTone,i/count,.25)),i===2)continue;let k=(.32+.47*R())*w,side2=size*(.1+.067*R()),a0=point3(k*c-side2*s,k*s+side2*c,(stony?-.12:.1)*size),a1=point3(k*c+side2*s,k*s-side2*c,(stony?-.08:.057)*size),a2=point3(c*(k+.38*w)+s*.13*w,s*(k+.42*w)-c*.13*w,size*(.23+.37*R())),b=m.point(a0,contour(c,s,.3),FIBRIL,tone2*.98,.14,.36),d=m.point(a1,contour(c,s,.39),FIBRIL,tone2*.84,.91,.36),e=m.point(a2,contour(c,s,.63),FIBRIL,tone2*1.12,.48,.97);m.tri(b,d,e)}if(!stony)for(let j=0;j<count;j++)m.tri(crown,rings2[j],rings2[(j+1)%count])}var{sin:sin22,cos:cos22,hypot:hypot20,abs:abs19,PI:PI13}=Math,TAU7=PI13*2,WOOD3=42,LEAF2=54,move3=([x,y,z],a,r,h)=>[x+cos22(a)*r,y+h,z+sin22(a)*r],mix7=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),unit8=(x,y,z)=>{let d=hypot20(x,y,z)||1;return[x/d,y/d,z/d]};function plate2(m,base,a,len2,w,tilt,lr,tint){let sx=cos22(a),sz=sin22(a),N2=unit8(-sx*tilt,1,-sz*tilt),edge=[];for(let[u2,r]of[[0,.009],[.31,.84],[.67,1],[1,.012]]){let b=move3(base,a,u2*len2,len2*(tilt*u2+.169*sin22(PI13*u2)-.11*u2*u2));edge.push([-1,0,1].map(s=>{let width=r*w*s,height=width*lr-abs19(width)*.29,x=b[0]-sz*width,z=b[2]+sx*width,n=unit8(N2[0]-sz*s*.18,N2[1],N2[2]+sx*s*.18);return m.point([x,b[1]+height,z],n,LEAF2,tint,(s+1)*.5,u2)}))}for(let j=1;j<edge.length;j++)for(let k=1;k<3;k++)m.cell(edge[j-1][k-1],edge[j][k-1],edge[j][k],edge[j-1][k])}function cliffSprig2(m,host,hostNormal,riverFacing,size,R,allowed5){let n=hostNormal,root=host.map((v,i)=>v-n[i]*.117),label=riverFacing<0?PI13:0,a=label+.61*(R()-.5),top=move3(host,a,.3*size,.8*size),bridge=move3(host,a-.34,.11*size,.38*size),shade=.7+.21*R(),radii=[.052,.034,.016].map(x=>x*size);m.tube([root,bridge,top],radii,WOOD3,6,shade,0,13.76+R());for(let j=0;j<5;j++){let b=(j%2?PI13:-PI13)*.54/(j===4?2:1),p=j%3===0?mix7(root,bridge,.84):mix7(bridge,top,.17+.14*j),bearing=a+(j===1?1.03:b)+(R()-.5)*.56,spread=(.36+.27*R())*size,len2=(.115+.113*R())*size,elbow=move3(p,bearing-.24,spread*.52,size*(.08+.14*R())),tip2=move3(p,bearing,spread,size*(.21+.13*R()));if(allowed5(tip2[0],tip2[2],.47)){m.tube([p,elbow,tip2],[.025*size,.014*size,.0032],WOOD3,5,shade,0,8.4+j*.47);for(let i=0;i<8;i++){let s=(i+.83)/9.1,v=s<.52?mix7(p,elbow,s/.52):mix7(elbow,tip2,(s-.52)/.48),angle=bearing+(i%2?-.77:.91)*(1.05-radii[0])+.25*(R()-.5),l=len2*(.94+.5*R())*(1-.33*s),end=move3(v,angle,l,0);allowed5(end[0],end[2],.31)&&plate2(m,v,angle,l,l*(.23+.092*R()),-.44+.71*R(),-.3+.63*R(),shade*(.84+.21*R()))}}}}var TAU8=Math.PI*2,{sin:sin23,cos:cos23,abs:abs20,max:max12,min:min12,hypot:hypot21,atan2:atan22}=Math,bluffs=Object.freeze([[-2.8,-10.91,1.27,2.39,.96,.14],[1.7,-10.12,1.02,2.54,1.21,-.16],[4.55,-11.22,1.27,2.86,.97,.32],[7.51,-10.28,1.02,2.42,1.05,-.17],[8.78,-12.22,1.44,2.8,1.17,.19],[12.1,-9.78,1.03,2.61,1.07,.12],[14.99,-11.12,1.41,2.74,1.03,-.19],[17.73,-10.21,1.19,2.66,.83,.18],[21.16,-11.6,1.2,2.22,.61,-.18]].map(Object.freeze)),rings=[[1,-.49],[1,-.26],[.97,-.018],[.92,.25],[.88,.38],[.68,.39],[.34,.43],[.018,.45]],V=17,sub6=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],unit9=(x,y,z)=>{let k=hypot21(x,y,z)||1;return[x/k,y/k,z/k]},cross9=(a,b)=>unit9(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),mix8=(a,b,k)=>a+(b-a)*k,sample=(a,b,c,x,z)=>{let p=x-a[0],q=z-a[2],dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],det=dx*ez-dz*ex;if(abs20(det)<1e-7)return-1/0;let u2=(p*ez-q*ex)/det,v=(q*dx-p*dz)/det;return u2>=-.002&&v>=-.002&&u2+v<=1.002?a[1]+(b[1]-a[1])*u2+(c[1]-a[1])*v:-1/0};function bluffRings(site,{path:path2,groundY:groundY2,wetBank:wetBank2}){let[z,d,rx,rz,h,a]=site,center=path2(z)+d,c=cos23(a),s=sin23(a),seed2=z*.61,admissible=(x,z2)=>x-path2(z2)<-8.03&&!wetBank2(x-path2(z2),z2,.27),R=[];for(let i=0;i<rings.length;i++){let[width,level]=rings[i],row=[];for(let j=0;j<V;j++){let f4=j*TAU8/V,broken=1+.129*sin23(3*f4+seed2)+.073*cos23(f4*7+seed2*.7)+.05*sin23(f4*11+i*.69),u2=Math.sign(cos23(f4))*abs20(cos23(f4))**.81*rx,w=sin23(f4)*rz,zz=z+width*broken*(u2*s+w*c),x=center+width*broken*(u2*c-w*s)+.16*sin23(i*.64+f4)*width;for(let k=0;k<8&&!admissible(x,zz);k++)x-=.231;if(!admissible(x,zz))return[];let g=groundY2(x,zz),seam=(.061*sin23(f4*4.11+seed2)+.035*cos23(f4*6.3+i))*width,strata=level*h+seam+.043*cos23(3.9*f4+i)*h,y=g+(i<2?min12(strata,-.16):strata);row.push([x,y,zz])}R.push(row)}return R}function packEntryBluffs(m,base,span,env){if(base>=span||base+span<0)return;let{path:path2,groundY:groundY2,wetBank:wetBank2,random:random2}=env,R=random2(827519+base*67),faces2=[],dry2=(x,z)=>x-path2(z)<-8.03&&!wetBank2(x-path2(z),z,.29);for(let site of bluffs){if(site[0]<base||site[0]>=base+span)continue;let rows4=bluffRings(site,env),top=rows4.length-1;if(top<1)continue;let moss=[];for(let i=0;i<rows4.length;i++)for(let j=0;j<V;j++){let p=rows4[i][j],nxt=(j+1)%V,before=(j+V-1)%V,side2=sub6(rows4[i][nxt],rows4[i][before]),out=sub6(rows4[min12(i+1,top)][j],rows4[max12(0,i-1)][j]),N2=cross9(out,side2),color2=(.74+.22*i/top)*(.92+.13*sin23(site[0]*3.1+j*.66)),id=m.point(p,N2,36,color2,j/V,i/top);if(i){let next=j===V-1?id-j:id+1;if(m.cell(id-V,id,next,next-V),i>2){let a=rows4[i-1][j],b=rows4[i-1][nxt],c=rows4[i][nxt];faces2.push([a,b,p],[b,c,p])}}if(i>=4&&i<=6&&N2[1]>.39&&R()>.38){let size=.049+.076*R();moss.push([p,N2,size])}}for(let[p,n,k]of moss)m.tuft(p.map((v,i)=>v+n[i]*.006),n,k,.66+.27*R(),Math.round(55298*R()))}let height=(x,z)=>{let y=groundY2(x,z);for(let[a,b,c]of faces2)y=max12(y,sample(a,b,c,x,z));return y},plants2=[[.25,-9.66,1.26],[2.35,-11.72,1.11],[3.96,-9.54,1.07],[6.79,-10.03,1.42],[8.12,-11.67,1.35],[10.68,-9.67,1.03],[12.99,-10.42,1.12],[15.6,-12.05,1.42],[17.3,-9.06,1.21],[20.35,-11.92,.91]];for(let[z,d,size]of plants2){if(z<base||z>=base+span)continue;let x=path2(z)+d;if(!dry2(x,z))continue;let y=height(x,z),n=unit9(height(x-.14,z)-height(x+.14,z),.92,height(x,z-.14)-height(x,z+.14));n[1]>.3&&cliffSprig2(m,[x,y,z],n,1,size,R,dry2)}if(base===0)for(let[x,z,r]of m.stems){let d=x-path2(z);if(z<1.2||z>12.64||!(d<-10.55&&d>-14.2)||r<.32)continue;let turn=atan22(.39*sin23(z*.87),1),baseY=groundY2(x,z);for(let i=0;i<2;i++){let a=turn+(i-.5)*1.06,w=r*(1.39+.7*i),P=[],K=[];for(let j=0;j<15;j++){let t=j/14,xx=x+cos23(a)*w*t*2.75,zz=z+sin23(a)*w*t*2.75+.2*sin23(t*3.67);if(!dry2(xx,zz))break;let g=height(xx,zz),y=j<3?mix8(baseY+r*.44,g-.038,t*7):g-.038+.072*sin23(t*Math.PI);P.push([xx,y,zz]),K.push(max12(.012,r*.4*(1-t)**1.7))}P.length>4&&(P.at(-1)[1]=height(P.at(-1)[0],P.at(-1)[2])-.09,m.tube(P,K,31,8,.82,0,z*4.732+i))}}}var{sin:sin24,cos:cos24,min:min13,max:max13,hypot:hypot22,abs:abs21}=Math,clamp2=(v,lo=0,hi=1)=>min13(hi,max13(lo,v)),smooth3=(a,b,v)=>{let t=clamp2((v-a)/(b-a));return t*t*(3-2*t)},mix9=(a,b,t)=>a+(b-a)*t,TAU9=2*Math.PI,N=56,C=8,kindBed=26,kindFilm=24,kindFoam=27,rainMark=.365,axes=[[12.06,-11.57,.91]];function curve2(t,[z,d,w]){return[z-3.06*t-.68*sin24(t*3.9)+.095*sin24(t*13),d+(d+7.06)*-t+.17*sin24(t*6.56)+.1*sin24(t*10.99),w*(.082+.103*t+.213*smooth3(.38,.96,t))*(1-.61*smooth3(.91,1,t))+.018*cos24(t*15.3)]}function exposedBank(mesh,groundY2){let B=new Map,v=mesh.v,f4=mesh.f,key=(x,z)=>x+z*4096,W=.64,host=new Set([1,26,36,41,52]);for(let i=0;i<mesh.m;i+=3){let a=f4[i]*10,b=f4[i+1]*10,c=f4[i+2]*10;if(!host.has(v[a+6]))continue;let xx=v[a],yy=v[a+1],zz=v[a+2],X2=v[b],Z=v[b+2],u2=v[c],w=v[c+2];if(min13(zz,Z,w)>12.85||max13(zz,Z,w)<7.75||max13(xx,X2,u2)<-12.4||min13(xx,X2,u2)>-3.5)continue;let dx=X2-xx,dz=Z-zz,ex=u2-xx,ez=w-zz,det=dx*ez-dz*ex;if(abs21(det)<1e-8)continue;let rec=[xx,yy,zz,ez/det,ex/det,dz/det,dx/det,v[b+1]-yy,v[c+1]-yy];for(let z=Math.floor(min13(zz,Z,w)/W);z<=Math.floor(max13(zz,Z,w)/W);z++)for(let x=Math.floor(min13(xx,X2,u2)/W);x<=Math.floor(max13(xx,X2,u2)/W);x++){let id=key(x,z);B.has(id)||B.set(id,[]),B.get(id).push(rec)}}return(x,z)=>{let g=groundY2(x,z),y=g;for(let[X2,Y,Z,ez,ex,dz,dx,dy,ey]of B.get(key(Math.floor(x/W),Math.floor(z/W)))||[]){let p=x-X2,q=z-Z,a=p*ez-q*ex,b=q*dx-p*dz;if(a>=-.001&&b>=-.001&&a+b<=1.001){let waterSeat=Y+a*dy+b*ey;waterSeat<g+1.21&&(y=max13(y,waterSeat))}}return y}}function branchPoint(t,u2,line2,{path:path2,groundY:groundY2,stream:stream2,bank},layer){let[z,d,w]=curve2(t,line2),[zz,dd]=curve2(clamp2(t+.012),line2),[za,da]=curve2(clamp2(t-.012),line2),x=path2(z)+d,rx=path2(zz)+dd-path2(za)-da,rz=zz-za,size=hypot22(rx,rz)||1,s=layer===0?2.2:1,X2=x-u2*rz/size*w*s,Z=z+u2*rx/size*w*s,water=stream2(Z).h,Y=bank(X2,Z),g=groundY2(X2,Z),rad=1-max13(0,abs21(u2)-.14)**2,approach=smooth3(.65,.95,t),toe=smooth3(.86,1,t),floor2=mix9(Y+.02+.037*rad,water+.052+.19*(1-approach),approach)-.069*toe,height=layer===0?mix9(g-.03,floor2-.026,max13(0,1-abs21(u2)**1.28)):floor2+.013+.036*rad*(1-toe)+.005*sin24(t*TAU9*4.13+u2*3.9);return[X2,height,Z]}function submit(m,rows4,cols,sample2,kind,shade){let grid=[];for(let r=0;r<=rows4;r++){let row=[];for(let c=0;c<=cols;c++)row.push(sample2(r/rows4,c/cols*2-1));grid.push(row)}for(let r=0;r<=rows4;r++)for(let c=0;c<=cols;c++){let p=grid[r][c],a=grid[max13(0,r-1)][c],b=grid[min13(rows4,r+1)][c],d=grid[r][max13(0,c-1)],e=grid[r][min13(cols,c+1)],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u2=e[0]-d[0],v=e[1]-d[1],w=e[2]-d[2],nx=y*w-z*v,ny=z*u2-x*w,nz=x*v-y*u2,l=hypot22(nx,ny,nz)||1,sg=ny>=0?1:-1,id=m.point(p,[nx/l*sg,ny/l*sg,nz/l*sg],kind,shade(r/rows4,c/cols),c/cols*2-1,kind===kindFoam?r/rows4:(1-r/rows4)*5.6);r&&c&&(sg>0?m.cell(id-cols-2,id-1,id,id-cols-1):m.cell(id-cols-2,id-cols-1,id,id-1))}return grid}function packEntryRaincourse(m,base,span,env){if(base===0){env={...env,bank:exposedBank(m,env.groundY)};for(let line2 of axes){submit(m,N,C,(t,u2)=>branchPoint(t,u2,line2,env,0),kindBed,(t,u2)=>.59+.13*cos24(65*t+u2*2.4)),submit(m,N,C,(t,u2)=>branchPoint(t,u2,line2,env,1),kindFilm,()=>rainMark);for(let f4=0;f4<3;f4++){let a=.517+f4*.112,b=a+.203-f4*.035;submit(m,13,3,(t,u2)=>{let at=mix9(a,b,t),width=(.187+f4*.055)*sin24(PI14*t)+.02,q=branchPoint(at,(f4-1)*.43+u2*width+.06*sin24(t*9+f4),line2,env,1);return[q[0],q[1]+.006,q[2]]},kindFoam,(t,u2)=>.49+.32*sin24(PI14*t))}}}}var PI14=Math.PI;var{sin:sin25,cos:cos25,PI:PI15,hypot:hypot23,abs:abs22,max:max14,min:min14}=Math,TAU10=2*PI15,mix10=(a,b,t)=>a+(b-a)*t,lerp3=(a,b,t)=>a.map((x,i)=>mix10(x,b[i],t)),norm4=(x,y,z)=>{let d=hypot23(x,y,z)||1;return[x/d,y/d,z/d]},STEM=51,LEAF3=54,FERN=58,creekSpecimens=Object.freeze([[2.35,1.92,1.06,1,1.49],[3.46,2.66,.84,0,.51],[5.24,-1.8,.97,1,2.31],[7.88,2.03,1.03,1,.37],[9.66,2.53,.88,0,1.92],[12.22,2.28,1.18,1,3.34],[15.66,-1.84,1.05,1,3.2],[19.44,2.21,.95,0,1.17],[23.78,-1.77,.91,1,-.23],[27.24,2.14,1.02,1,3.19]].map(Object.freeze)),widthProfile=[.055,.62,1,.88,.48,.057];function lamina(m,start,tip2,width,bend2,shade,mat,seed2,allowed5){let a=tip2[0]-start[0],b=tip2[2]-start[2],h=hypot23(a,b)||1,tx=b/h,tz=-a/h,length=hypot23(a,tip2[1]-start[1],b);if(!allowed5(...start)||!allowed5(...tip2)||length<.02)return!1;let grid=[],detail=5,rev=Math.sin(seed2*7.5);for(let j=0;j<widthProfile.length;j++){let t=j/(widthProfile.length-1),c=lerp3(start,tip2,t),w=widthProfile[j]*width;c[1]+=sin25(t*PI15)*bend2;let row=[];for(let i=0;i<detail;i++){let f4=i/(detail-1)*2-1,xx=c[0]+f4*tx*w,zz=c[2]+f4*tz*w,yy=c[1]+width*(.37*(1-f4*f4)+.12*rev*f4)*sin25(t*PI15);if(!allowed5(xx,yy,zz))return!1;let tangent=(tip2[1]-start[1]+PI15*cos25(t*PI15)*bend2)/length,side2=sin25(t*PI15)*(.65*f4-.12*rev),n=norm4(-tangent*a/h+tx*side2,1,-tangent*b/h+tz*side2);row.push([[xx,yy,zz],n,shade*(.91+.18*t+.06*rev),i/(detail-1),t])}grid.push(row)}for(let j=0;j<grid.length;j++)for(let i=0;i<detail;i++){let[p,n,k,u2,v]=grid[j][i],id=m.point(p,n,mat,k,u2,v);i&&j&&m.cell(id-detail-1,id-detail,id,id-1)}return!0}function packCreekGarden(m,base,span,{path:path2,limit:limit3,groundY:groundY2,wetBank:wetBank2,random:random2}){if(!(base<0||base>span))for(let[z,d,k,kind,turn]of creekSpecimens){if(z<base||z>=base+span)continue;let x=path2(z)+d,g=groundY2(x,z),world=(s,a,h)=>[x+s*cos25(a),g+h,z+s*sin25(a)],allowed5=(xx,y,zz)=>{let dx=xx-path2(zz);return abs22(dx)>limit3(zz)+.38&&(!wetBank2(dx,zz,.05)||y>g+.19)&&y>groundY2(xx,zz)-.17};if(wetBank2(d,z,.065))continue;let R=random2(Math.floor(25371+z*19593)),tint=.66+.23*R();if(kind===0)for(let j=0;j<5;j++){let a=turn+j*TAU10/5+.19*(R()-.5),len2=k*(.83+.33*R()),rise2=k*(.48+.19*R()),curve7=t=>world(len2*(t*.83+.17*t*t),a+.16*sin25(t*2.1),-.075+rise2*sin25(PI15*.82*t)+.048*t),nodes=Array.from({length:10},(_,i)=>curve7(i/9));if(!nodes.slice(1).some(p=>!allowed5(...p))){m.tube(nodes,nodes.map((p,i)=>(1-i/10)*k*.013+.0023),STEM,5,tint,0,j*.52);for(let i=0;i<8;i++){let s=(i+1)/9,b=curve7(s),length=len2*(.08+.23*sin25(PI15*s**.69))*(1-.25*s);for(let side2 of[-1,1]){let ang=a+side2*(1.05-.5*s)+.11*(R()-.5),tip2=[b[0]+cos25(ang)*length,b[1]+length*(.15+.15*R())-.076*s,b[2]+sin25(ang)*length];lamina(m,b,tip2,length*(.134+.065*R()),length*.1,tint+.095*R(),FERN,a+s,allowed5)}}}}else{let stem=[x,g-.087,z];for(let j=0;j<4;j++){let a=turn+j*2.38+.37*(R()-.5),len2=k*(.36+.48*R()),rise2=k*(.81+.64*R()),P=[stem,world(len2*.21,a,rise2*.46),world(len2*.54,a+.24,rise2*.85),world(len2,a+.18,rise2)];if(!P.slice(1).some(q=>!allowed5(...q))){m.tube(P,[.024*k,.024*k,.015*k,.005*k],STEM,6,tint,0,j*.57);for(let i=0;i<8;i++){let t=.25+.75*i/7,segment=Math.min(2,Math.floor(t*3)),b=lerp3(P[segment],P[segment+1],t*3-segment),phi=a+(i%2?1:-1)*(1.01+.69*R()),reach=k*(.15+.16*R()),q=[b[0]+cos25(phi)*reach*.18,b[1]+.017,b[2]+sin25(phi)*reach*.18],e=[b[0]+cos25(phi)*reach,b[1]+reach*(-.21+.47*R()),b[2]+sin25(phi)*reach];lamina(m,q,e,reach*(.225+.075*R()),reach*.12,tint+.13*R(),LEAF3,a+t,allowed5)&&m.tube([b,q],[.005*k,.003*k],STEM,5,tint,0,i*.49)}}}}}}var entryBankSites=Object.freeze([[4.67,1.9,.94,5.23,1],[10.55,1.7,.83,1.26,0],[17.72,1.92,1.11,4.73,1]].map(Object.freeze)),add4=(a,b)=>a.map((v,i)=>v+b[i]),sub7=(a,b)=>a.map((v,i)=>v-b[i]),scale=(p,a)=>p.map(x=>x*a),cross10=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],bankLeafProfile=[.025,.58,.95,1,.763,.481,.021];function bankBlade(m,start,tip2,w,curve7,tint,kind,phase2,allowed5){if(!allowed5(start)||!allowed5(tip2))return!1;let d=sub7(tip2,start),along2=norm4(...d),u2=norm4(d[2],0,-d[0]),P=[],N2=3,rows4=kind===FERN?5:7;for(let j=0;j<rows4;j++){let row=[],t=j/(rows4-1),s=sin25(PI15*t),at=lerp3(start,tip2,t),outline=kind===FERN?max14(.018,s**.7)*(1-.31*t):bankLeafProfile[j];at[1]+=curve7*s;for(let k=0;k<N2;k++){let f4=-1+2*k/(N2-1),edge=abs22(f4),widths=outline*(1+(kind===FERN?.11:.06)*sin25(t*24+phase2)*edge),p=add4(at,scale(u2,f4*w*widths)),fold=(1-f4*f4)*w*.36+f4*w*.23*sin25(phase2+4.28*t),shake=.083*w*sin25(t*20+phase2)*edge;if(p[1]+=(fold+shake)*s,!allowed5(p))return!1;row.push(p)}P.push(row)}for(let j=0;j<rows4;j++)for(let k=0;k<N2;k++){let q=P[j][k],a=sub7(P[j][Math.min(N2-1,k+1)],P[j][Math.max(0,k-1)]),b=sub7(P[Math.min(j+1,rows4-1)][k],P[Math.max(0,j-1)][k]),n=norm4(...cross10(b,a)),i=m.point(q,n,kind,tint*(.9+.18*j/(rows4-1)+.076*sin25(phase2+k*.35)),k/(N2-1),j/(rows4-1));j&&k&&m.cell(i-N2-1,i-N2,i,i-1)}return!0}function packEntryBankPlants(m,base,span,{path:path2,groundY:groundY2,limit:limit3,wetBank:wetBank2}){if(!(base>0||base+span<4.6))for(let[z,d,k,turn,broad]of entryBankSites){if(z<base||z>=base+span||wetBank2(d,z,.09))continue;let x=path2(z)+d,g=groundY2(x,z),S3=[x,g-.16,z],allowed5=([x2,y,z2])=>x2-path2(z2)>Math.max(1.09,limit3(z2)+.56)&&!wetBank2(x2-path2(z2),z2,.09)&&y>groundY2(x2,z2)-.09;for(let j=0;j<(broad?4:5);j++){let angle=turn+(broad?2.39:TAU10/5)*j,width=k*(.52+.19*sin25(1.72*j+z)),height=k*(.93+.32*cos25(j*.81+z)),arc=t=>{let swivel=angle+.31*sin25(t*2.49+j*.274),lift=broad?height*(1.96*t-1.09*t*t):height*(.96*sin25(t*PI15*.73)-.028*t),reach=width*(broad?t*t*.78+.22*t:t**1.19);return[x+reach*cos25(swivel),g-.11+lift,z+reach*sin25(swivel)]},stem=Array.from({length:9},(_,i)=>i===0?S3:arc(i/8));if(!stem.slice(2).some(p=>!allowed5(p))){m.tube(stem,stem.map((_,i)=>.003+.014*(1-i/9)),STEM,5,.69+.084*sin25(j*.63+z),0,j+z*.276);for(let q=2;q<8;q++){let t=(q+.03*sin25(j*5+q))/8,a=arc(t),shift7=(j+q)*2.318;for(let side2 of broad?[(q+j)%2?1:-1]:[-1,1]){let len2=k*(broad?.17+.146*sin25(PI15*t):.063+.175*sin25(PI15*t**.71)),phi=angle+side2*(1.33-.54*t)+.21*sin25(shift7+.61*side2),lift=k*(broad?.115*sin25(shift7)+.073:-.044+sin25(shift7)*.042),tip2=add4(a,[len2*cos25(phi),lift,len2*sin25(phi)]),start=lerp3(a,tip2,broad?.14:.05),colour=(broad?.76:.73)+.15*sin25(shift7)+.056*cos25(2.9*q),w=len2*(broad?.242+.031*sin25(shift7):.123+.015*cos25(shift7));bankBlade(m,start,tip2,w,len2*.139,colour,broad?LEAF3:FERN,shift7,allowed5)&&m.tube([a,start],[.0045,.0028],STEM,4,.69,0,q*1.36+j)}}}}}}var{sin:sin26,cos:cos26,hypot:hypot24,PI:PI16}=Math,placements2=[[.79,2.44,.73,.74],[3.12,2.97,.95,-.24],[5.42,2.19,.85,-.89],[7.01,2.91,1.09,.42],[10.76,2.33,.85,1.42],[14.62,2.92,1.05,-.21],[3.94,-10.77,1.57,1.24],[7.09,-10.54,1.38,.34],[9.63,-11.41,1.44,.63],[12.98,-12.19,1.22,.31],[17.1,-11.97,.89,-.33]],bankFerns=[[-7.42,-10.68,1.23,.72],[-4.26,-10.52,1.43,.58],[-2.15,-9.77,.93,.14],[1.82,-9.63,1.41,.99],[3.11,-9.88,.83,.35],[5.02,-10.67,1.31,.77],[6.86,-11.02,.74,.45],[8.15,-9.63,1.4,.12],[8.85,-10.51,.82,1.14],[11.38,-10.68,1.24,.8],[14.51,-9.96,.97,.65]],normal2=(x,y,z)=>{let m=hypot24(x,y,z)||1;return[x/m,y/m,z/m]};function arrivalGarden(m,base,span,{groundY:groundY2,wetBank:wetBank2,random:random2}){if(base!==0&&base!==-span)return;let R=random2(92853+(base<0?491:0)),Q=random2(60361);for(let[z0,d0,scale2,turn]of bankFerns)for(let j=0;j<3;j++){let z=z0+(Q()-.5)*.76,d=d0+(Q()-.5)*.58,x=path(z)+d;if(z<base||z>=base+span||wetBank2(d,z,.72))continue;let y=groundY2(x,z),normalY=1/hypot24(1,(groundY2(x+.19,z)-groundY2(x-.19,z))/.38,(groundY2(x,z+.19)-groundY2(x,z-.19))/.38);for(let i=0;i<=5;i++){let a=turn+i*1.047+(Q()-.5)*.49,len2=scale2*(.32+.39*Q()),dx=cos26(a)*len2,dz=sin26(a)*len2;if(wetBank2(x+dx-path(z+dz),z+dz,.39))continue;let rise2=Math.min(.78,Math.max(.08,groundY2(x+dx,z+dz)-y+.23*scale2));m.spray([x,y-.012,z],a,len2,len2*(.36+.23*Q()),rise2,5,.67+.23*Q(),(.2+.15*normalY)*len2)}}for(let[z,d,scale2,angle]of placements2){if(z<base||z>=base+span||wetBank2(d,z,.79))continue;let x=path(z)+d,root=((xx,zz)=>[xx,groundY2(xx,zz),zz])(x,z),twig=(v,a,h)=>{let Z=z+sin26(a)*v,X2=x+cos26(a)*v;return[X2,groundY2(X2,Z)+h,Z]},shade=.69+.24*R();for(let branch=0;branch<3;branch++){let a=angle+branch*2.02+R()*.36,stem=[root[0],root[1]-.15,root[2]],knot=twig(scale2*.19,a,.28+scale2*.21),tip2=twig(scale2*(.39+.12*R()),a+.19*R(),scale2*(.52+.25*R()));if(!(wetBank2(knot[0]-path(knot[2]),knot[2],.25)||wetBank2(tip2[0]-path(tip2[2]),tip2[2],.25))){m.tube([stem,knot,tip2],[.033*scale2,.027*scale2,.006],42,6,shade,0,a);for(let j=0;j<7;j++){let t=(j+.9)/8,p=knot.map((v,i)=>v+(tip2[i]-v)*t),turn=a+(j%2===0?1:-1)*(.47+R()*.89),length=(.11+R()*.14)*scale2,head=[p[0]+cos26(turn)*length,p[1]+.085*R(),p[2]+sin26(turn)*length];if(Math.abs(head[0]-path(head[2]))<limit(head[2])+.64)continue;let w=length*(.233+.11*R()),cy=p[1]-w*.11,xx=(head[0]+p[0])*.5,zz=(head[2]+p[2])*.5,Y=(p[1]+head[1])*.5,e=normal2(-.14*cos26(turn),.94,-.18*sin26(turn)),a0=m.point([p[0],cy,p[2]],e,54,shade,.5,0),a1=m.point([xx-sin26(turn)*w,Y,zz+cos26(turn)*w],e,54,shade,0,.49),c0=m.point([xx,Y+w*.46,zz],e,54,shade,.5,.5),a2=m.point([xx+sin26(turn)*w,Y-w*.13,zz-cos26(turn)*w],e,54,shade,.99,.51),a3=m.point(head,e,54,shade,.56,1);m.tri(a0,c0,a1),m.tri(a0,a2,c0),m.tri(a1,c0,a3),m.tri(c0,a2,a3)}}}}}var min15=Math.min;function ravineTerrace(y,d,z,stream2){if(z<82||z>109||d<7.5)return y;let cutoff=stream2.x+stream2.width,e=d-cutoff;if(e<.29||e>8.6)return y;let weight=band(82,90,98,108,z)*smooth(.29,.84,e)*(1-smooth(6.55,8.55,e)),stagger=.2*Math.sin(z*.93)+.16*Math.cos(z*.517)-.082*Math.sin(d*1.2+z*1.7),q=e+stagger,lip=stream2.h+.63+1.78*smooth(.3,1.33,q)+.77*smooth(1.08,1.63,q),block=3.59*smooth(1.82,3.31,q)+2.33*smooth(3.41,4.63,q),crest=2.75*smooth(4.8,6.63,q)+1.33*smooth(6.43,7.45,q),floor2=lip+block+crest+.27*Math.sin(z*.82+d*.52)+.14*Math.sin(d*3.77-z*.63);return y+(min15(y,floor2)-y)*weight}function steepRoot(x,z,r,ground){if(z>150)return!1;let u2=Math.max(.31,r*1.21),left=ground(x-u2,z),right=ground(x+u2,z),down=ground(x,z-u2),up3=ground(x,z+u2);return Math.max(Math.abs(left-right),Math.abs(down-up3))>u2*2.16}var ravineGlazeGLSL=`
float gorgeGranite(vec3 p,float offset,vec3 N){
  float reach=smoothstep(82.,90.,p.z)*(1.-smoothstep(100.,109.,p.z));
  float lower=(1.-smoothstep(14.,22.,p.z))*smoothstep(7.2,9.4,-offset)*(1.-smoothstep(12.,16.9,-offset));
  float opposite=smoothstep(46.,53.,p.z)*(1.-smoothstep(63.,71.,p.z))*
    smoothstep(8.4,10.65,-offset)*(1.-smoothstep(15.,21.,-offset));
  return max(max(lower*.81,opposite*.94),reach*smoothstep(8.25,10.95,offset)*(1.-smoothstep(14.8,18.,offset)))
    *smoothstep(.16,.76,1.-N.y);
}
`;var{cos:cos27,sin:sin27,min:min16,max:max15,abs:abs23,hypot:hypot25,PI:PI17}=Math,rock=76,fern=5,leaf=6;var faces=[[-6.91,136.56,1.22,1.26,1.06,-.17],[-8.44,137.74,1.65,1.57,1.59,-.23],[-10.2,136.05,1.71,1.67,1.34,-.54],[-12.64,137.54,2.01,1.69,2.48,-.25],[-11.15,139.52,1.65,1.36,1.37,.33],[-14.37,139.15,1.88,1.91,2.62,-.24],[-16.78,139.47,2.21,2.25,1.28,-.44],[-12.11,141.91,1.57,1.63,1.24,.23],[5.82,127.23,.77,1.13,.51,-.14],[7.82,127.62,1.18,1.45,.77,.21],[4.76,129.39,.75,1.01,.38,.32],[6.77,129.81,1.14,1.22,.7,-.36],[5.56,131.85,1.24,1.26,.74,.57],[8.36,131.32,1.86,1.41,.83,.3],[10.9,130.31,2.15,1.84,1.25,.7],[12.7,132.14,1.36,1.36,.66,.4],[15.35,130,2.01,1.95,.97,.5]],rows=[[1.08,-.34,.01],[1.12,-.08,0],[1.049,.17,-.054],[.99,.35,-.034],[.925,.52,.074],[.792,.65,.138],[.69,.82,.196],[.444,.9,.265],[.22,.95,.282],[.0045,1,.3]],unit10=(x,y,z)=>{let l=hypot25(x,y,z)||1;return[x/l,y/l,z/l]},sub8=(a,b)=>a.map((v,i)=>v-b[i]),close=(D,Z,wet)=>abs23(D)>3.82&&Z>124&&Z<145&&!wet(D,Z,.55);function dressFordBank(m,base,span,{path:path2,groundY:groundY2,wetBank:wetBank2,random:random2}){if(base+span<127||base>143)return;let N2=18,length=rows.length;for(let[d,z,rx,rz,ry,turn]of faces){if(z<base||z>=base+span)continue;let R=random2(Math.round(z*1057+d*171)),c=cos27(turn),s=sin27(turn),side2=Math.sign(d),phase2=R()*PI17*2,radius=Array.from({length:N2},(_,i)=>1+.09*sin27(i*2*PI17/N2*3+phase2)+.13*(R()-.5)),grid=[],tubes=[];for(let j=0;j<length;j++){let[scale2,h,shear]=rows[j],row=[];for(let i=0;i<N2;i++){let theta=i/N2*PI17*2,C3=cos27(theta),S3=sin27(theta),k=radius[i]*scale2,u2=Math.sign(C3)*abs23(C3)**.7*rx*k+shear*rx*side2,v=Math.sign(S3)*abs23(S3)**.79*rz*k,Z=z+s*u2+c*v,D=d+c*u2-s*v,x=path2(Z)+D,y=groundY2(x,Z),flake=.061*ry*sin27(theta*4+phase2)+sin27(theta*2+phase2*.6)*ry*scale2*.069;row.push([x,j<=1?min16(y-.15,y+h*ry+flake):y+h*ry*.69+flake,Z])}grid.push(row)}if(!grid.every(row=>row.every(([x,,z2])=>close(x-path2(z2),z2,wetBank2))))continue;let offset=m.n;for(let j=0;j<length;j++)for(let i=0;i<N2;i++){let P=grid[j][i],dx=sub8(grid[j][(i+1)%N2],grid[j][(i+N2-1)%N2]),dy=sub8(grid[min16(j+1,length-1)][i],grid[max15(j-1,0)][i]),n=unit10(dy[1]*dx[2]-dy[2]*dx[1],dy[2]*dx[0]-dy[0]*dx[2],dy[0]*dx[1]-dy[1]*dx[0]),sh=.73+.16*R()+.072*sin27(i*1.4+j*.51+phase2),at=m.point(P,n,rock,sh,i/N2,j/(length-1)),q=offset+j*N2+(i+1)%N2;j&&m.cell(at-N2,q-N2,q,at),j>=4&&j<9&&n[1]>.38&&R()<.13&&tubes.push([P,n,.11+.12*R(),R()])}for(let[p,n,scale2,k]of tubes){let base2=[p[0]+.028*n[0],p[1]-.015,p[2]+.028*n[2]];if(m.tuft(base2,n,scale2,.59+.29*R(),Math.round(k*94711)),k>.67&&n[1]>.54)for(let j=0;j<3;j++){let a=phase2+j*2.4+k,span2=scale2*(1.41+R()*.94),x=base2[0]+span2*cos27(a),z2=base2[2]+span2*sin27(a);close(x-path2(z2),z2,wetBank2)&&m.spray(base2,a,span2,span2*.51,(.45+.3*R())*span2,j===1?leaf:fern,.65+.28*R(),span2*.25)}}}}var qs=Object.freeze([[143,152,185,209,.52],[236.8,252,309,344,.83],[341,356,394,409,.56]].map(Object.freeze));function treadAmount(z){return Math.max(...qs.map(([a,b,c,d,f4])=>f4*band(a,b,c,d,z)))}var f=n=>Number(n).toFixed(4),forestTreadGLSL=`
float treadAmount(float z){
  return max(${f(qs[0][4])}*smoothstep(${f(qs[0][0])},${f(qs[0][1])},z)*(1.-smoothstep(${f(qs[0][2])},${f(qs[0][3])},z)),
    max(${f(qs[1][4])}*smoothstep(${f(qs[1][0])},${f(qs[1][1])},z)*(1.-smoothstep(${f(qs[1][2])},${f(qs[1][3])},z)),
    ${f(qs[2][4])}*smoothstep(${f(qs[2][0])},${f(qs[2][1])},z)*(1.-smoothstep(${f(qs[2][2])},${f(qs[2][3])},z))));
}
float treadOffset(float d,float z){
  return treadAmount(z)*(.112*sin(z*.81)+.076*sin(2.72*z+d*.84));
}
`;function bend(points,t){let l=points.length-1,j=Math.min(l-1,Math.floor(l*t)),u2=l*t-j,a=points[Math.max(0,j-1)],b=points[j],c=points[j+1],d=points[Math.min(l,j+2)];return b.map((v,i)=>(2*v+(-a[i]+c[i])*u2+(2*a[i]-5*v+4*c[i]-d[i])*u2*u2+(-a[i]+3*v-3*c[i]+d[i])*u2*u2*u2)*.5)}function mossRootBands(points,radii,groundY2,phase2,compact=!1){let fineRunner=!compact&&points.length>=5&&points[0][2]>274&&points[0][2]<320,total=compact?points.length>=5?8:5:points.length>=5?fineRunner?28:18:10,h=compact?5:8,out=[];for(let i=0;i<=total;i++){let t=i/total,p=bend(points,t),a=bend(points,Math.max(0,t-.025)),b=bend(points,Math.min(1,t+.025)),j=Math.min(points.length-2,Math.floor(t*(points.length-1))),u2=t*(points.length-1)-j,r=radii[j]*(1-u2)+radii[j+1]*u2,run=Math.hypot(b[0]-a[0],b[2]-a[2])||1,vx=(b[2]-a[2])/run,vz=(a[0]-b[0])/run,w=r*(.99+.16*Math.sin(phase2+t*13.1))+.018,cinch=fineRunner?.87+.13*Math.sin(phase2*1.17+t*21.7):1,env=smooth(0,.142,t)*(1-smooth(.71,1,t)),above=Math.max(0,p[1]-groundY2(p[0],p[2])),loft=Math.min(.192,above*.48+r*(.99+.32*(1-t))+.019)*env,row=[];for(let k=0;k<=h;k++){let v=2*k/h-1,along2=v*w*cinch*(1+.12*Math.sin(v*6.1+t*17+phase2)),x=p[0]+along2*vx,z=p[2]+along2*vz,soil=groundY2(x,z),q=Math.abs(v+.091*Math.sin(t*12+phase2)*(1-Math.abs(v))),shape2=fineRunner?Math.pow(Math.max(0,1-q*q),1.52):Math.pow(Math.max(0,1-q),1.49),exposed=loft*shape2*(.93+.18*Math.cos(v*8+t*17+phase2));fineRunner&&(exposed*=.86+.19*Math.sin(t*25.8+phase2*.81)+.11*Math.cos(t*41.2+phase2)),Math.abs(x-path(z))<limit(z)+.05&&(exposed=Math.min(exposed,.116,Math.max(0,floor(z)+.119-soil))),row.push([x,soil-.047+exposed,z])}out.push(row)}return out}function mossRoot(m,points,radii,shade,groundY2,phase2,compact=!1){let rows4=mossRootBands(points,radii,groundY2,phase2,compact),N2=rows4[0].length;for(let i=0;i<rows4.length;i++)for(let j=0;j<N2;j++){let p=rows4[i][j],l=rows4[i][Math.max(0,j-1)],r=rows4[i][Math.min(j+1,N2-1)],before=rows4[Math.max(i-1,0)][j],after=rows4[Math.min(i+1,rows4.length-1)][j],a=r.map((v2,k)=>v2-l[k]),b=after.map((v2,k)=>v2-before[k]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(Math.hypot(...n)||1)*(n[1]<0?-1:1),v=m.point(p,n.map(x=>x/d),31,shade*(.94+.083*Math.cos(j*.91+.37*i+phase2))*(rows4.length>20?1.07:1),phase2+j/(N2-1)*.72,i*.113*(rows4.length>20?18/(rows4.length-1):1));j&&i&&m.cell(v-N2-1,v-N2,v,v-1)}return rows4}var compactCedarRib=(m,p,r,c,ground,phase2)=>mossRoot(m,p,r,c,ground,phase2,!0);function treadRoots(m,base,span,env,isWet){if(treadAmount(base+.01)+treadAmount(base+.5*span)+treadAmount(base+.99*span)<.01)return 0;let{groundY:groundY2,random:random2}=env,R=random2(632211+base*8803),cache=m.R,roots=0;m.R=R;let at=(d,z,lift)=>[path(z)+d,groundY2(path(z)+d,z)+lift,z];try{for(let z=base+.82+R();z<base+span-.6;z+=1.38+2.47*R()){let zone=treadAmount(z);if(zone<.21||z>156.8&&z<165.5||z>262.9&&z<274.2||R()<.26)continue;let s=R()>.48?1:-1,k=.37+.42*R(),off=.63+.65*R();if(isWet(s*off,z,.45)||isWet(s*2.14,z-.22,.46))continue;let hook=.23+.33*R(),anchor=at(s*(1.71+R()*.42),z-.36,-.16),joint=at(s*off,z+.1,-.047),tip2=z+.5*R()+.26,reach=zone>.66?.03+.38*R():.47+.32*R(),bedding2=z>275&&z<319,wood=(points,width,sides2,shade)=>{bedding2?mossRoot(m,points,width,shade,groundY2,R()*11):m.tube(points,width,31,sides2,shade)};wood([anchor,at(s*off*1.17,z-.16,-.052),joint,at(s*reach,z+.31,-.06),at(s*(reach*.61-.17),tip2,-.052)],[.15+.081*k,.12*k,.086*k,.034*k,.013],8,.72+.24*R()),R()>.33&&wood([joint,at(s*(off*.6+.25),z+hook,-.039),at(s*(off*.5+.22),z+hook+.36,-.052)],[.062*k,.035*k,.009],6,.68+.23*R());for(let j=0;j<2;j++){let d=s*(.49+.38*R()),zz=z+(.14+j*.25)*R()-.21,a=.039+R()**1.65*.093;isWet(d,zz,.21)||m.rock(at(d,zz,-a*.33),a,a*(.38+.48*R()),a*(.64+.56*R()),52,.62+.34*R(),6,0)}roots++}}finally{m.R=cache}return roots}function groundGroveRunner(points,widths,groundY2,spacing=.15){let p=points.slice(0,2),w=widths.slice(0,2),last2=points.length-1,joins=p.slice();for(let j=1;j<last2;j++){let count=Math.max(3,Math.ceil(Math.hypot(points[j+1][0]-points[j][0],points[j+1][2]-points[j][2])/spacing));for(let k=1;k<=count;k++){let u2=k/count,at=(j+u2)/last2,v=bend(points,at),radius=widths[j]*(1-u2)+widths[j+1]*u2,[x,,z]=v,soil=groundY2(x,z),d=Math.abs(x-path(z)),tuck=smooth(.79,1,at),burial=.038+.031*smooth(.78,1.18,d),run=Math.min(v[1],soil+radius*.43-burial-radius*tuck*1.84),blend2=smooth(.25,.47,at);v[1]=v[1]*(1-blend2)+run*blend2,d<Math.max(1.34,limit(z)+.11)&&(v[1]=Math.min(v[1],floor(z)+.11-radius*1.16)),p.push(v),w.push(radius)}joins.push(p.at(-1))}return{points:p,widths:w,joins}}function finishedGroveRunner(points,widths,groundY2){let r=groundGroveRunner(points,widths,groundY2);if(Math.hypot(points[0][0]-points.at(-1)[0],points[0][2]-points.at(-1)[2])<2.8)return r;let phase2=points[0][0]*.83+points[0][2]*1.19;for(let j=2;j<r.points.length-1;j++){let p=r.points[j],d=Math.abs(p[0]-path(p[2])),corridor=(1-smooth(.83,1.92,d))*smooth(1.8,4.7,j);if(corridor<.001)continue;let wav=.5+.5*Math.sin(j*.91+phase2),radius=r.widths[j]*(1-corridor*(.17+.19*wav));r.widths[j]=radius;let g=groundY2(p[0],p[2]),inset=.012+.012*wav,top=(radius*.73+.012)*(1-.21*wav),center=Math.min(p[1],g+top-radius-inset,floor(p[2])+.115-radius);p[1]=p[1]*(1-corridor)+center*corridor,d<limit(p[2])+.02&&(p[1]=Math.min(p[1],g+radius-.018,floor(p[2])+.115-radius))}return r}var{sin:sin28,cos:cos28,abs:abs24,min:min17,max:max16,hypot:hypot26}=Math,START2=262.7,END2=284.1,curve3=t=>t*t*(3-2*t),smooth4=(a,b,t)=>curve3(max16(0,min17(1,(t-a)/(b-a)))),pocket2=(z,a,b,c,d)=>smooth4(a,b,z)*(1-smooth4(c,d,z)),firstPool2=z=>pocket2(z,266.1,268.4,270.05,272.5),secondPool2=z=>pocket2(z,273.5,275.8,277.95,280.22),seepActive2=z=>z>=START2&&z<=END2;function seepBed2(z){let q=(z-START2)/(END2-START2),x=4.59+.55*sin28(z*.43+.84)+.23*cos28(z*.89)-.43*firstPool2(z)-.2*secondPool2(z)-.6*pocket2(z,265.2,271.3,276.6,282.3),fade=smooth4(START2,START2+3,z)*(1-smooth4(END2-2.6,END2,z)),width=min17(x-2.58,.71+.18*sin28(z*.66+.2)+.17*cos28(z*.31)+.12*sin28(z*1.03)+.56*firstPool2(z)+.48*secondPool2(z))*(.34+.66*fade),level=21.12+1.49*q+.3*smooth4(270.04,271,z)+.26*smooth4(277.97,278.81,z)+.3*smooth4(279.93,280.81,z);return{x,width,fade,level}}var seepEddyStones2=Object.freeze([[268.78,-.35,.29],[270.22,.37,.22],[276.38,-.46,.31],[278.06,.38,.26]].map(([z,across2,radius])=>{let{x,width,level}=seepBed2(z),d=x+across2*width;return Object.freeze({x:path(z)+d,z,d,radius,level})}));function seepDepth(d,z){if(!seepActive2(z))return 0;let{x,width,fade}=seepBed2(z);return(1-smooth4(width*.42,width+.42,abs24(d-x)))*fade}function carveSeep(y,d,z){if(!seepActive2(z))return y;let{x,width,fade,level}=seepBed2(z),p=abs24(d-x);if(p>width+1.36||fade<.002)return y;let near2=(1-smooth4(width*.65,width+1.27,p))*fade,bath=.13*firstPool2(z)+.16*secondPool2(z),bed=min17(y,level-.186-.091*cos28(z*.31+d*1.7)-(.123+bath)*(1-smooth4(.08,width,p))),down=y+(bed-y)*near2,profile=1-.33*(d<x?firstPool2(z)+secondPool2(z):0),shoulder=smooth4(width*.53,width*1.03,p)*(1-smooth4(width*1.24,width+1.16,p))*fade*profile;return down+max16(0,level+.107+.092*sin28(z*.61+d*.3)-down)*shoulder}function rillPebble(m,[x,y,z],radius,stretch,height,yaw,shade,phase2,groundY2){let ends=[],ca=cos28(yaw),sa=sin28(yaw),tip2=m.point([x,y+height,z],[0,1,0],52,shade,.55,.68);for(let j=0;j<6;j++){let a=j/6*Math.PI*2,c=cos28(a),s=sin28(a),swell=1+.16*sin28(phase2+3.1*a)+.1*cos28(a*2-phase2),X2=radius*c*swell,Z=radius*stretch*s*swell,dx=ca*X2-sa*Z,dz=sa*X2+ca*Z,level=groundY2(x+dx,z+dz),edge=min17(level+.37*height,y+height*(.34+.14*sin28(phase2+a))),base=min17(edge-height*.31,level-.031),norm9=hypot26(c,1.05,s),g=m.point([x+dx,edge,z+dz],[(ca*c-sa*s)/norm9,1.05/norm9,(sa*c+ca*s)/norm9],52,shade,j/6,.35),h=m.point([x+dx*.77,base,z+dz*.77],[(ca*c-sa*s)*.86,.51,(sa*c+ca*s)*.86],52,shade*.89,j/6,.13);ends.push([g,h])}for(let j=0;j<6;j++){let[a,b]=ends[j],[c,d]=ends[(j+1)%6];m.tri(a,tip2,c),m.cell(a,c,d,b)}}function mossSeep(m,base,span,{path:path2,groundY:groundY2,random:random2}){let begin=max16(base,START2),end=min17(base+span,END2);if(end-begin<.01)return 0;let R=random2(578702+base*771),resolution=10,n=Math.ceil((end-begin)*9),pose=(z,s)=>{let{x,width,level}=seepBed2(z),edge=abs24(s)**3,notch=.058*sin28(z*6.34+s*1.84)+.037*cos28(z*3.83-s*3.56)+.022*sin28(z*9.16+s*3.65),d=max16(2.56,x+s*width+edge*notch),pause=1-.67*(firstPool2(z)+secondPool2(z));return[path2(z)+d,level+pause*(.012*cos28(z*3.61+s*4.55)+.006*sin28(z*5.84+s*9.14)),z]},kept=0;for(let j=0;j<=n;j++){let z=begin+(end-begin)*j/n;for(let i=0;i<=resolution;i++){let u2=i/resolution*2-1,p=pose(z,u2),a=pose(z-.018,u2),b=pose(z+.018,u2),s=pose(z,u2-.018),t=pose(z,u2+.018),D=b.map((v2,k)=>v2-a[k]),Q=t.map((v2,k)=>v2-s[k]),N2=[D[2]*Q[1]-D[1]*Q[2],D[0]*Q[2]-D[2]*Q[0],D[1]*Q[0]-D[0]*Q[1]],length=hypot26(...N2)*(N2[1]<0?-1:1)||1;N2=N2.map(v2=>v2/length);let fade=seepBed2(z).fade,g=groundY2(p[0],z);fade<.02&&(p[1]=min17(p[1],g-.07)),g<p[1]-.04&&fade>.25&&kept++;let v=m.point(p,N2,75,fade,u2,z*.57);j&&i&&m.cell(v-resolution-2,v-resolution-1,v,v-1)}}for(let z=begin+.42+R()*.7;z<end-.18;z+=.44+R()**.73*1.1){let{x,width,fade,level}=seepBed2(z);if(fade<.45)continue;let side2=R()<.49?-1:1,d=x+side2*width*(.38+.66*R()),[xx,,zz]=pose(z,(d-x)/width),g=groundY2(xx,zz),w=.14+R()**.84*.51;if(g>level+.18||g<level-.75)continue;let height=(.52+R()*.48)*w,p=[xx,min17(level+.08,g+height*.51),zz];if(m.rock(p,w,height,w*(.67+R()*.59),26,.66+R()*.25,10,1.04,"rockbank"),z>268&&z<274.9&&R()>.34){let q=pose(z+.17,side2*.12),g0=groundY2(q[0],q[2]),s=.16+.22*R();q[1]=min17(g0+s*.38,level+.017),m.rock(q,s,s*(.68+.18*R()),s*(.61+R()*.43),26,.75+.17*R(),10,.94,"outcrop")}if(R()>.47)for(let j=0;j<7;j++){let t=z+(R()-.5)*.29,u2=(d-x)/width*(.23+.61*R()),a=.024+R()**1.95*.083,p2=pose(t,u2);p2[1]=min17(p2[1]-.105,groundY2(p2[0],p2[2])+a*.22),m.rock(p2,a,a*(.39+.37*R()),a*(.62+R()*.66),52,.67+R()*.34,6)}}for(let{x,z,radius,level}of seepEddyStones2){if(z<begin||z>=end)continue;let g=groundY2(x,z),height=level-g+.114;height>.08&&height<.86&&m.rock([x,g-.035,z],radius,height,radius*.8,26,.79,9,0,"outcrop")}let small=random2(893471+base*2153);for(let[mid2,spread,skew]of[[268.9,1.53,-.17],[276.85,1.45,.26]])if(!(mid2<begin||mid2>=end))for(let j=0;j<94;j++){let z=mid2+(small()-.5)*2*spread,u2=skew+(small()-.5)*1.41,p=pose(z,u2),g=groundY2(p[0],p[2]),room=p[1]-g,r=(.023+small()**2*.089)*(1+.32*(1-abs24(u2)));room<r*.78+.048||room>.58||(p[1]=g-.023,rillPebble(m,p,r,.73+small()*.52,r*(.57+small()*.22),small()*Math.PI,.71+small()*.48,small()*Math.PI*2,groundY2))}return kept}var seepOpticsGLSL2=`
float rillPause(float terrainZ){
  float first=smoothstep(266.1,268.4,terrainZ)*(1.-smoothstep(270.05,272.5,terrainZ));
  float second=smoothstep(273.5,275.8,terrainZ)*(1.-smoothstep(277.95,280.22,terrainZ));
  return max(first,second);
}
float rillVee(vec2 here,vec2 centre,float radius,float salt){
  vec2 q=here-centre;
  // The negative-z current leaves oblique ripple arms on both sides.
  float reach=-q.y;
  if(reach<-.2||reach>1.34)return 0.;
  float bank=abs(q.x-.15*reach);
  float path=radius*.66+.38*max(0.,reach);
  float pair=1.-smoothstep(.015,.113,abs(bank-path));
  float trim=smoothstep(.022,.16,reach)*(1.-smoothstep(.61,1.30,reach));
  vec2 trace=vec2(abs(q.x)*4.1,reach*2.97-time*.54+salt);
  float riffle=smoothstep(.49,.793,n(trace)+.19*n(trace*2.87+.05));
  return pair*trim*riffle;
}
float seepSplit(vec2 plane){
  float ribbon=0.;
  ${seepEddyStones2.map(({x,z,radius},i)=>`ribbon=max(ribbon,rillVee(plane,vec2(${x.toFixed(6)},${z.toFixed(6)}),${radius.toFixed(3)},${(.15+.19*i).toFixed(3)}));`).join(`
`)}
  return ribbon;
}
float seepMovement(vec2 uv,float clear,float run){
  vec2 trace=vec2(uv.x*2.9+.17*sin(uv.y*2.3),uv.y*.88+time*.62);
  float flow=.58*n(trace)+.42*n(trace*vec2(2.12,1.12)+vec2(.052*time,.33*time));
  float lips=smoothstep(.50,.83,flow);
  return (.005+.042*lips+.34*run*lips)*clear*(1.-smoothstep(.48,.94,abs(uv.x)));
}
`;var kusugawaSegment=z=>z>=93&&z<116,soilBreak=z=>z>100.38&&z<101.76||z>107.88&&z<109.99||z>114.45&&z<115.2,stoneTreadAt=z=>kusugawaSegment(z)&&!soilBreak(z),unit11=(x,y,z)=>{let s=Math.hypot(x,y,z)||1;return[x/s,y/s,z/s]};var min18=Math.min;function generator(seed2){return()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0,seed2/2**32)}function slab(m,z,d,w,l,h,angle,R,{path:path2,floor:floor2,groundY:groundY2},edge=!1){let x0=path2(z)+d,y0=groundY2(x0,z),mx=R()-.5,mz=R()-.5,q=.66+R()*.24,phase2=(R()-.5)*.55,A2=Math.cos(angle),B=Math.sin(angle),n=8,points=Array.from({length:n},(_,i)=>{let a=phase2+i*Math.PI/4,x=w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.58*(.83+R()*.21),f4=l*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.61*(.81+R()*.26);return[x,f4,.009+.033*R()]}),lift=(x,zz,extra)=>edge?y0+h+extra:min18(floor2(zz)+.194,groundY2(x,zz)*.42+floor2(zz)*.58+h+extra),rockTint=.72+R()*.24,ind=[];for(let ring2=0;ring2<3;ring2++){let s=[.91,1,q][ring2],r=[];for(let i=0;i<n;i++){let[u2,v,k]=points[i],xx=x0+(u2*A2-v*B)*s,zz=z+(u2*B+v*A2)*s,skew=(u2*mx+v*mz)*.15+k,top=lift(xx,zz,skew),yy=ring2===0?min18(y0-.152,groundY2(xx,zz)-.133):ring2===1?min18(top-.065-.025*R(),groundY2(xx,zz)+(edge?.16:.085)):top,N2=ring2<2?unit11(u2/(w*w),ring2?.29:-.17,v/(l*l)):unit11(-.08*mx,.97,-.1*mz);r.push(m.point([xx,yy,zz],N2,edge?1:72,rockTint*(ring2===0?.66:ring2===1?.848:1),u2,v))}if(ind.push(r),ring2)for(let i=0;i<n;i++){let j=(i+1)%n,a=ind[ring2-1],b=ind[ring2];m.cell(a[i],b[i],b[j],a[j])}}let center=m.point([x0,lift(x0,z,.031),z],unit11(-.08*mx,.97,-.1*mz),edge?1:72,rockTint*1.012,0,0);for(let i=0;i<n;i++)m.tri(ind[2][(i+1)%n],ind[2][i],center)}function stoneWalk(m,base,span,terrain2){if(base+span<=92||base>=117.5)return;let{path:path2,groundY:groundY2,wetBank:wetBank2}=terrain2,R=generator(903431),stamp=(z,d,w,l,h,angle,edge=!1)=>{z<base||z>=base+span||wetBank2(d,z,.37)||wetBank2(d-w*.7,z+l*.5,.23)||wetBank2(d+w*.7,z-l*.5,.23)||edge&&(groundY2(path2(z)+d,z)>terrain2.floor(z)+.23||Math.abs(d)<1.03)||slab(m,z,d,w,l,h,angle,generator(17337003+Math.round(z*5387+d*782)),terrain2,edge)};for(let z=93.42;z<116.2;){let side2=Math.sin(.66*z+.7)>0?1:-1,bare=soilBreak(z),dz=.39+R()*.33,d0=.24*Math.sin(z*1.32)+side2*(.06+.03*R());if(!bare){let joint=side2*(.08+R()*.39)+d0,c=Math.min(.51,Math.max(-.51,joint)),stagger=side2*(.19+.29*R())+.1*Math.sin(z*2.14);for(let m2 of[-1,1]){let outside=m2*(.8+R()*.21),inner=c+m2*(.035+R()*.126),width=Math.abs(outside-inner)*(.36+R()*.092),d=(outside+inner)*.5+(R()-.5)*.15,r=R();(r>.14||m2<0&&z<99.7)&&stamp(z+m2*stagger*.5+(R()-.5)*.19,d,width,.19+R()*.24,.043+R()*.077,(R()-.5)*.68+m2*.17),r<.58&&stamp(z+m2*stagger*.39+.21,inner,.066+R()*.18,.069+R()*.121,.025+R()*.053,(R()-.5)*.96)}if(R()>.26){let d=side2*(1.09+R()*.23);stamp(z-.08,d,.31+R()*.19,.33+R()*.28,.136+R()*.125,(R()-.5)*.66,!0)}}for(let i=0;i<(bare?1:4);i++){let dz0=(R()-.5)*.48;stamp(z+dz0,side2*(.53+R()*.48),.031+R()*.066,.031+R()*.086,.016+R()*.029,R()*3.14)}z+=dz}}var STRIDE2=10,namedTreesNear=z=>z>307&&z<421,namedTreesChunk=(i,span)=>i===Math.floor(356/span)||i===Math.floor(390/span),namedTreeSites=Object.freeze([[354.8,-4.11,.14,.88],[358.6,-3.52,.38,.9],[389.6,3.4,.032,.92]].map(Object.freeze));function placeNamedTree(pack,index,groundY2){let{vertices,indices}=pack[index],copy=new Float32Array(vertices),[Z,D,angle,scale2]=namedTreeSites[index],cx=path(Z)+D,origin=groundY2(cx,Z),c=Math.cos(angle),s=Math.sin(angle);for(let i=0;i<vertices.length;i+=STRIDE2){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=Z+(x*s+z*c)*scale2,xx=path(zz)+D+(x*c-z*s)*scale2,d=1-.89*Math.min(1,Math.max(0,y)*.47),yy=origin+(groundY2(xx,zz)-origin)*d+y*scale2-.079;copy.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}function namedTreePlaque(m,z,d,label,groundY2){let x=path(z)+d,y=groundY2(x,z),S3=label===67?.71:.66;for(let q2 of[-1,1]){let xx=x+q2*S3*.36,ground=groundY2(xx,z+.059);m.box([xx,(y+.77+ground-.18)*.5,z+.059],.076,y+.77-ground+.18,.081,3,.78)}m.box([x,y+.765,z],S3,.29,.084,3,.86);let q=z-.047;m.rect([x-S3*.492,y+.626,q],[x+S3*.492,y+.628,q],[x+S3*.492,y+.903,q],[x-S3*.492,y+.907,q],label,.89)}function decodeNamedTrees(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>145e4||v.getUint32(0)!==1498108723||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("NamedTrees header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("NamedTrees mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>3e4||m<3||m>9e4||m%3||p+n*18+m*2>v.byteLength)throw Error("NamedTrees size");let vertices=new Float32Array(n*STRIDE2),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9||xyz[1]<-1.26||xyz[1]>19.4||mag<1e4||![37,44,54,55,64,69].includes(kind))throw Error("NamedTrees vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE2)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("NamedTrees index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("NamedTrees extra bytes");return data}async function unpackNamedTrees(buffer){if(typeof DecompressionStream!="function"||buffer.byteLength<20||buffer.byteLength>74e4)throw Error("Compressed NamedTrees size");let h=new DataView(buffer),expected=h.getUint32(4,!0);if(h.getUint32(0)!==1498110515||expected<36||expected>145e4)throw Error("Compressed NamedTrees header");let raw=new Uint8Array(expected),reader=new Blob([new Uint8Array(buffer,8)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),offset=0;try{for(;;){let result=await reader.read();if(result.done)break;if(offset+result.value.length>expected)throw await reader.cancel(),Error("Compressed NamedTrees overflow");raw.set(result.value,offset),offset+=result.value.length}}finally{reader.releaseLock()}if(offset!==expected)throw Error("Compressed NamedTrees truncated");return decodeNamedTrees(raw.buffer)}async function loadNamedTrees(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./flora/named-yakusugi.ykz?v=20261218.3",import.meta.url));return r.ok?await unpackNamedTrees(await r.arrayBuffer()):null}catch{return null}}var{sin:sin29,cos:cos29,abs:abs25,min:min19,max:max17,hypot:hypot27,PI:PI18}=Math,TAU11=Math.PI*2,layout=[[445.84,-3.5,1.28,2.3,.63,-.33],[458.4,3.8,1.42,2.38,1.22,.67],[462.4,4.33,1.56,2.71,.82,.56],[480.78,-3.09,1.19,2.36,1.22,-.36],[484.72,-3.82,1.26,2.85,.88,-.71],[498.4,3.46,1.21,2.24,1.16,.63],[501.78,4.24,1.53,2.58,1.38,.28],[511.68,-3.3,1.26,2.15,1.22,-.44],[515.7,-3.76,1.31,2.37,1.02,-.08],[525.99,3.11,1.2,2.28,.91,.45],[529.8,3.73,1.49,3.17,.79,.38],[536.79,-3.43,1.17,2.04,.54,.34]],scrambleRootSites=[[453.53,1.67,4.65,.197,-.39],[469.3,-1.59,4.31,.244,.36],[482.1,1.71,4.14,.232,.45],[493.2,-1.79,4.42,.203,.72],[508.6,1.49,3.53,.247,-.57],[523.1,-1.59,3.02,.202,.87],[531.3,1.61,3.14,.185,.41]],normalized=(a,b,c)=>{let d=hypot27(a,b,c)||1;return[a/d,b/d,c/d]},dir=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross11=(a,b)=>normalized(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);function scrambleRibs(m,base,span,{path:path2,floor:floor2,limit:limit3,groundY:groundY2,random:random2}){if(base+span<441||base>539)return;let R=random2(88973+Math.floor(base*113)),N2=23,profiles2=[[.92,-.31],[1,-.16],[1.02,-.04],[.947,.19],[.87,.32],[.63,.42],[.35,.49],[.014,.57]];for(let[z,d,rx,rz,up3,yaw]of layout){if(z<base||z>=base+span)continue;let x0=path2(z)+d,c=cos29(yaw),s=sin29(yaw),field=[],seat=groundY2(x0,z),weather=sin29(z*.327+yaw*3.1),sign=Math.sign(d);for(let j=0;j<profiles2.length;j++){let[r,y]=profiles2[j],t=j/(profiles2.length-1),row=[];for(let k=0;k<N2;k++){let a=k/N2*TAU11;if(z>535||z===515.7){let scar2=.14*sin29(a*3.3+z*.019)+.091*cos29(a*7+z*.047),x2=r*sin29(a)*rx*(1+scar2),Z2=r*cos29(a)*rz*(1+scar2),zz2=z+s*x2+c*Z2,xx2=x0+c*x2-s*Z2+.092*sin29(j*.86+a),D2=xx2-path2(zz2),pad3=limit3(zz2)+1,X2=abs25(D2)<pad3?path2(zz2)+sign*pad3:xx2,h2=groundY2(X2,zz2),Y2=h2+up3*y+(j<3?.065:.112)*cos29(a*4.6+j*.88);row.push([X2,j<2?min19(Y2,h2-.12+.028*j):Y2,zz2]);continue}let scar=.137*sin29(a*3+z*.019)+.083*cos29(a*6+z*.047),slab2=1+(sin29(a*2+z*.091+.78)*.132+cos29(a*4-weather*2)*.047)*(.44+.56*t)+scar,x=r*sin29(a)*rx*slab2,Z=r*cos29(a)*rz*(slab2+.067*sin29(a*2+1.1)),zz=z+s*x+c*Z+t*t*rz*(.12+.15*weather),xx=x0+c*x-s*Z+sign*t*t*rx*(.18+.08*weather),D=xx-path2(zz),pad2=limit3(zz)+1;abs25(D)<pad2&&(D=sign*pad2,xx=path2(zz)+D);let h=groundY2(xx,zz),lithology=up3*.184*(.7+.3*weather)*sin29(a*2+z*.218)*sin29(PI18*t),fold=up3*(.11*cos29(a*3.3+j*.7)+.04*sin29(a*8.4+j*.51))*(1-.62*t),lean=.13+.11*weather,Y=h+(seat-h)*max17(0,t-.34)*.61+up3*y*(1+lean)+lithology+fold;j<2&&(Y=min19(Y,h-.142+.029*j)),j===2&&(Y=min19(Y,h+.032+up3*.045)),row.push([xx,Y,zz])}field.push(row)}for(let j=0;j<profiles2.length;j++)for(let k=0;k<N2;k++){let p=field[j][k],a=dir(field[j][(k+1)%N2],field[j][(k+N2-1)%N2]),b=dir(field[min19(j+1,profiles2.length-1)][k],field[max17(0,j-1)][k]),n=cross11(a,b),uv=k/N2,v=m.point(p,n,35,.78+.19*sin29(k*.917+j*.43+z*.173),uv,j/(profiles2.length-1));if(j){let next=k===N2-1?v-k:v+1;m.cell(v-N2,next-N2,next,v)}if(j>=4&&j<=6&&n[1]>.36&&R()>.61){let w=.031+R()*.047,normal5=n;(field.tufts??=[]).push([[p[0]+.003*n[0],p[1]+.004*n[1],p[2]+.003*n[2]],normal5,w,.71+.18*R(),Math.round(R()*43525)])}}for(let t of field.tufts||[])m.tuft(...t)}for(let site of scrambleRootSites){let[z]=site;if(!(z<base||z>=base+span))for(let strip of buriedRoots(site,{path:path2,limit:limit3,groundY:groundY2,floor:floor2}))writeBuriedRoot(m,strip,z)}}var lanes=10,clamp3=(x,a,b)=>max17(a,min19(b,x)),envelope=(lo,hi,x)=>{let t=clamp3((x-lo)/(hi-lo),0,1);return t*t*(3-2*t)};function buriedRoots([z,d,l,root,tilt],{path:path2,limit:limit3,groundY:groundY2,floor:floor2=()=>1/0}){let sign=Math.sign(d),at=t=>{let zz=z+t*l*.74+sin29(t*2.41)*.78;return[path2(zz)+d*(1-t)-.82*sign*t+tilt*sin29(3.1*t),zz]};function layer(axis,count,radius,phase2){let rows4=[];for(let i=0;i<=count;i++){let t=i/count,p=axis(t),b=axis(min19(1,t+.019)),a=axis(max17(0,t-.019)),len2=hypot27(b[0]-a[0],b[1]-a[1])||1,ux=(b[1]-a[1])/len2,uz=(a[0]-b[0])/len2,spread=radius*((1-t)**.82+.15)*(1+.16*sin29(phase2+t*21)),taper=envelope(0,.16,t)*(1-envelope(.78,1,t)),row=[];for(let j=0;j<=lanes;j++){let a2=j/lanes*TAU11,n=cos29(a2),h=sin29(a2),side2=n*spread*(1+.096*sin29(a2*5+t*11+phase2)),x=p[0]+ux*side2,zz=p[1]+uz*side2,y=groundY2(x,zz),top=(1+.096*cos29(t*16+a2*3+phase2)+.053*sin29(t*13-a2*7))*spread*.91*max17(0,h)*taper;abs25(x-path2(zz))<limit3(zz)+.105&&(top=min19(top,.072,max17(0,floor2(zz)+.105-y)));let lower=spread*.68*min19(0,h);row.push([x,y+top+lower-.024,zz])}rows4.push(row)}return rows4}let strips=[layer(at,22,root,z*.541)];for(let j=0;j<=1;j++){let anchor=.28+j*.306,a=at(anchor),fork=t=>[a[0]+sign*(.92+j*.165)*t+.097*sin29(t*2.8)*sign,a[1]+(j?.77:-.81)*t+sin29(t*1.5)*.157];strips.push(layer(fork,12,root*(j?.51:.62),z*.36+j))}return strips}function writeBuriedRoot(m,rows4,seed2){let width=lanes+1,last2=rows4.length-1;for(let i=0;i<rows4.length;i++)for(let k=0;k<=lanes;k++){let p=rows4[i][k],a=dir(rows4[i][(k+1)%lanes],rows4[i][(k+lanes-1)%lanes]),b=dir(rows4[min19(i+1,last2)][k],rows4[max17(0,i-1)][k]),n=cross11(a,b),u2=seed2*.07611+k/(width-1),v=m.point(p,n,31,.84+.095*cos29(seed2+.41*k+.43*i),u2,i*.16);i&&k&&m.cell(v-width-1,v-width,v,v-1)}}var{sin:sin30,cos:cos30,min:min20,max:max18,hypot:hypot28,abs:abs26}=Math,unit12=(x,y,z)=>{let d=hypot28(x,y,z)||1;return[x/d,y/d,z/d]},sub9=(a,b)=>a.map((x,i)=>x-b[i]),cross12=(a,b)=>unit12(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),GRANITE=10;function summitShoulder(m,{floor:floor2,groundY:groundY2,shelfTop,END:END4}){let H=floor2(END4),x0=4.18,z0=END4-1.46,rows4=[[1.14,-.86],[1.08,-.45],[1.04,-.2],[1.035,-.111],[1.01,-.015],[1,.063],[.92,.168],[.83,.275],[.64,.386],[.37,.441],[.1,.451],[.007,.454]],B=[];for(let j=0;j<rows4.length;j++){let[w,y]=rows4[j],out=[];for(let i=0;i<35;i++){let a=i*Math.PI*2/35,R=w*(1+.11*cos30(a*3+.8)+.045*sin30(a*7-j*.1)),X2=1.57*sin30(a)*R,Z=1.2*cos30(a)*R+.37*X2,inward=max18(0,-sin30(a)),x=x0+X2-.19*y-.245*max18(0,1-j/5)*inward,z=z0+Z,crown=H-.32+y+.095*X2-.154*Z+(w>.2?.064*sin30(a*5.2+1)*w:0)-.076*inward*max18(0,1-abs26(j-6)/5),footing2=Math.max(groundY2(x,z),shelfTop(x,z)),v=j===0?min20(crown,footing2-.22):j===1?min20(crown,footing2-.09):crown;out.push([x,v,z])}B.push(out)}let vertices=[];for(let j=0;j<rows4.length;j++)for(let i=0;i<35;i++){let a=B[j][(i+1)%35],b=B[j][(i+35-1)%35],z=B[min20(j+1,rows4.length-1)][i],lo=B[Math.max(0,j-1)][i],n=cross12(sub9(a,b),sub9(z,lo)),light2=j===3||j===4?.68:.84+.14*j/(rows4.length-1);vertices.push(m.point(B[j][i],n,GRANITE,light2,i/35,j/(rows4.length-1)))}for(let j=1;j<rows4.length;j++)for(let i=0;i<35;i++){let next=(i+1)%35,o=(j-1)*35,t=j*35,a=vertices[o+i],b=vertices[o+next],c=vertices[t+next],d=vertices[t+i];m.cell(a,b,c,d)}}var{sin:sin31,cos:cos31,hypot:hypot29,min:min21,max:max19}=Math,TAU12=2*Math.PI,LEAF4=54,TWIG=42,FIBRE=28,tip=(a,r,h,p)=>[p[0]+cos31(a)*r,p[1]+h,p[2]+sin31(a)*r],normal3=(x,y,z)=>{let d=hypot29(x,y,z)||1;return[x/d,y/d,z/d]},mix11=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);function blade2(m,pos,a,length,width,tilt,cup,tone2){let dx=cos31(a),dz=sin31(a),n=normal3(-dx*tilt,1,-dz*tilt),rows4=[];for(let[t,shape2]of[[0,.006],[.24,.76],[.53,1],[.77,.72],[1,.006]]){let Y=pos[1]+length*(t*tilt+.19*sin31(Math.PI*t)-.07*t*t),q=[];for(let f4 of[-1,0,1]){let w=f4*width*shape2*(f4<0?.93:1);q.push(m.point([pos[0]+dx*length*t-dz*w,Y+cup*w-.31*Math.abs(w),pos[2]+dz*length*t+dx*w],normal3(n[0]-dz*f4*.24,n[1],n[2]+dx*f4*.24),LEAF4,tone2,.5+.5*f4,t))}rows4.push(q)}for(let i=0;i<rows4.length-1;i++)for(let j=0;j<2;j++){let a2=rows4[i][j],b=rows4[i+1][j],c=rows4[i+1][j+1],d=rows4[i][j+1];m.cell(a2,b,c,d)}}function summitHeath(m,{path:path2,groundY:groundY2,shelfTop,random:random2}){let R=random2(892361),patches2=[[-3.18,543.04,.93],[-3.56,544.32,.79],[-2.92,545.88,.62],[3.58,542.75,.83],[2.93,544.61,1.03],[3.95,545.97,.81],[-3.64,547.18,1.15],[-3.76,549.13,.69],[-3.89,550.83,.73],[3.23,547.49,.76],[3.64,548.66,.62],[4.69,550.68,.76],[-4.61,552.51,.55],[-5.47,553.56,.67],[5.17,552.55,.58],[-5.87,554.71,.72],[-6.27,555.47,.52]];for(let[d,z,size]of patches2){let x=path2(z)+d,g=groundY2(x,z),cap=shelfTop(x,z),y=max19(g,Math.min(g+.19,cap));if(!Number.isFinite(y)||y>groundY2(x-.48,z)+1.46&&y>groundY2(x+.48,z)+1.46)continue;let root=[x,y-.064,z],seed2=TAU12*R(),lean=.4+(R()-.5)*.72,count=4+Math.floor(R()*3);for(let j=0;j<count;j++){let a=seed2+2.399*j,spread=(.39+.33*R())*size,gap=(.25+.27*R())*size,joint=tip(a,.39*spread,.56*gap,root),end=tip(a+lean,.73*spread,.47*gap,joint),tone2=.69+.23*R(),thick=(.027+.016*R())*size;m.tube([root,joint,end],[thick,.63*thick,.11*thick],TWIG,5,tone2);for(let k=0;k<3;k++){let base=mix11(joint,end,k*.43+.12),angle=a+(k%2===0?1:-1)*(.37+R()*.44)+lean*.32,h=(.08+.2*R())*size,w=(.14+.17*R())*size,knot=tip(angle,w,h,base);m.tube([base,knot],[thick*.41,.0042],TWIG,4,tone2);for(let n=0;n<6;n++){let direc=angle+(n%2===0?1:-1)*(.72+R()*.48)*(n===5?.3:1),p=mix11(base,knot,.24+n*.147),L=(.1+.105*R())*size*(n===5?1.05:1);Math.abs(p[0]-path2(p[2]))<1.69||p[1]<groundY2(p[0],p[2])+.014||blade2(m,p,direc,L,L*(.24+.071*R()),-.22+.76*R(),-.32+.64*R(),tone2*(.83+.18*R()))}}}for(let i=0;i<9;i++){let a=seed2+i*2.39,r=.12+.48*R(),xx=x+Math.sin(a)*r,zz=z+Math.cos(a)*r,yy=groundY2(xx,zz);if(Math.abs(yy-y)>.49||Math.abs(xx-path2(zz))<1.83)continue;let position=[xx,yy-.016,zz],w=(.025+R()*.032)*size,l=(.12+.21*R())*size,elbow=tip(a,.4*l,.82*l,position),end=tip(a,.67*l,.21*l,elbow),n=normal3(cos31(a),.69,sin31(a)),A2=m.point(tip(a+1.57,.51*w,0,position),n,FIBRE,.6,.18,0),B=m.point(tip(a-1.57,.48*w,0,position),n,FIBRE,.59,.82,0),C3=m.point(tip(a+1.57,.18*w,0,elbow),n,FIBRE,.69,.32,.57),D=m.point(tip(a-1.57,.16*w,0,elbow),n,FIBRE,.66,.68,.57),E=m.point(end,n,FIBRE,.75,.5,1);m.cell(A2,B,D,C3),m.tri(C3,D,E)}}}var{sin:sin32,cos:cos32,min:min22,abs:abs27}=Math;function rootedSaddle(m,{path:path2,floor:floor2,groundY:groundY2,limit:limit3,random:random2,cedar:cedar3,fern:fern3}){let x0=path2(416.08)+2.62,y0=groundY2(x0,416.08),R=random2(90331),root=[x0,y0-.13,416.08],previous=m.R;m.R=R;try{cedar3(m,root,.93,19.61,!0);let at=(x,z,dy=0)=>[x,groundY2(x,z)+dy,z];for(let[a,l,k]of[[2.51,4.54,.46],[3.25,4.68,.51],[3.92,4.79,.41],[4.86,3.02,.34],[.83,2.63,.37],[1.43,3.49,.44],[.14,2.79,.35],[5.54,3.19,.28]]){let roots=[[x0+.47*cos32(a),y0+.81,416.08+.48*sin32(a)]];for(let p=1;p<=14;p++){let t=p/14,w=a+.29*sin32(t*4.4)-.08*cos32(t*7.3),r=l*t,x=x0+r*cos32(w),z=416.08+r*sin32(w),bank=Math.abs(x-path2(z))>limit3(z)+.47,worn=(.003+.014*sin32(t*10.2+a))*(1-t)**.38-.087*t**4,raise=bank?(1-t)**2*.58-.057*t-.064:min22(worn,floor2(z)+.102-groundY2(x,z));roots.push(at(x,z,raise))}let radii=roots.map(([x,y,z],p)=>Math.abs(x-path2(z))<limit3(z)+.21?min22(.064+.017*cos32(z),k*(1-p/roots.length)**1.18):k*(1-p/roots.length)**1.47*(.91+.11*cos32(p*.72+a)));m.tube(roots,radii,31,12,.83,0,1.27+a*1.17);for(let j=0;j<2;j++){let i=4+Math.round(R()*5),p=roots[i],angle=a+(j===0?.62:-.81)+.24*R(),size=.51+.99*R(),x1=p[0]+size*cos32(angle),z1=p[2]+size*sin32(angle),x2=p[0]+(size+.51)*cos32(angle+.24),z2=p[2]+(size+.51)*sin32(angle+.24),branch=[p],br=[.073],pBase=groundY2(p[0],p[2]),offset=p[1]-pBase;for(let q=1;q<=10;q++){let t=q/10,a0=(1-t)**2,b0=2*t*(1-t),c0=t*t,xx=p[0]*a0+x1*b0+x2*c0,zz=p[2]*a0+z1*b0+z2*c0,radius=.073*(1-t)**1.35+.008,lift=offset*(1-t)**5-(.007+.067*t*t);branch.push(at(xx,zz,lift)),br.push(radius)}m.tube(branch,br,31,9,.88,0,.74+a)}}for(let j=0;j<28;j++){let a=R()*Math.PI*2,l=1.45+R()**1.8*2.2,z=416.08+l*sin32(a),x=x0+l*cos32(a),d=Math.abs(x-path2(z)),size=.06+R()**2*.28;d<limit3(z)+.41||(m.rock(at(x,z,-size*.28),size,size*.6,size*.83,1,.72+.2*R(),8,.47),j%3===2&&fern3(m,at(x+.12,z-.04,-.036),.28+.31*R()))}let sZ=416.08-1.28,sX=path2(sZ)+1.9,soil=groundY2(sX,sZ),front=sZ-.05;m.box([sX,soil+.21,sZ],.26,.49,.33,60,.88),m.tube([[sX,soil-.3,sZ],[sX-.032,soil+.56,sZ],[sX+.009,soil+1.25,sZ]],[.063,.058,.061],3,9,.87,0,3.48),m.box([sX,soil+1.07,sZ-.023],.73,.39,.043,3,.91),m.rect([sX-.35,soil+.887,front],[sX+.35,soil+.896,front],[sX+.35,soil+1.255,front],[sX-.35,soil+1.263,front],65,.95);for(let u2 of[-.315,.315])for(let v of[.923,1.224])m.rock([sX+u2,soil+v,front-.006],.012,.012,.009,22,.7,6,0,"attached");let gz=416.35,gx=path2(gz)-2.59,gy=groundY2(gx,gz),heading2=Math.atan2(path2(gz+.12)-path2(gz-.12),.24),c=cos32(heading2),s=sin32(heading2),P=(u2,v,w)=>[gx+c*u2+s*w,gy+v,gz-s*u2+c*w];for(let u2 of[-.43,.43]){let q=P(u2,0,0),g=groundY2(q[0],q[2]),h=gy+.9;m.box([q[0],(g-.18+h)*.5,q[2]],.1,h-g+.18,.105,3,.81)}let board=depth=>[P(-.59,.78,depth),P(.59,.78,depth),P(.59,1.43,depth),P(-.59,1.43,depth)],f4=board(-.027),b=board(.027);m.rect(...f4,85,.95),m.rect(b[3],b[2],b[1],b[0],3,.81);for(let j=0;j<4;j++)m.rect(f4[j],b[j],b[(j+1)%4],f4[(j+1)%4],3,.85);for(let u2 of[-.55,.55])for(let v of[.82,1.39])m.rock(P(u2,v,-.032),.01,.012,.01,22,.69,6,0,"attached")}finally{m.R=previous}}function saddleSeatTimber(m,x,y,z,w,h,len2,tint,skew,seed2){let ring2=(t,j)=>{let ix=w/2*(1-.074*abs27(t)**9),b=h/2,chamfer=.012+.004*sin32(j+seed2),center=x+skew*len2*t*.49,wear=.007*(t*t-.28)+.004*sin32(j*.87+seed2);return[[-ix+chamfer,-b],[ix-chamfer,-b],[ix,-b+chamfer],[ix,b-chamfer],[ix-chamfer,b],[-ix+chamfer,b],[-ix,b-chamfer],[-ix,-b+chamfer]].map(([a,v],i)=>[center+a,y+v+wear,z+len2*.5*t+(abs27(t)>.9?.013*sin32(i*.97+seed2):0)])},ribs=[-1,-.89,-.48,.05,.57,.91,1].map(ring2),facets=[.73,.77,.84,.97,1.05,.95,.81,.75];for(let j=1;j<ribs.length;j++)for(let k=0;k<8;k++){let a=ribs[j-1],b=ribs[j],n=(k+1)%8,l=tint*facets[k]*(1+.026*sin32(seed2+j*.63+k*.84));m.rect(a[k],a[n],b[n],b[k],3,l,.21,(b[k][2]-a[k][2])*.76)}for(let[side2,f4]of[[-1,ribs[0]],[1,ribs.at(-1)]])for(let[a,b,c,d]of[[0,1,2,7],[7,2,3,6],[6,3,4,5]]){let q=side2===1?[a,b,c,d]:[d,c,b,a];m.rect(...q.map(i=>f4[i]),3,tint*(.83+.02*c),.19,.12)}}function saddleRestDressing(m,{path:path2,floor:floor2,groundY:groundY2,limit:limit3,random:random2}){let R=random2(54017),at=(x2,z2,h=0)=>[x2,groundY2(x2,z2)+h,z2],slab2=414,seat=floor2(slab2)+.44;for(let side2 of[-1,1]){let d=side2*(side2<0?2.61:2.64),x2=path2(slab2)+d;for(let k=-1;k<=1;k++){let dx=x2+k*.174;saddleSeatTimber(m,dx,seat+(k===0?.008:-.012),slab2-.062*k,.161,.102,2.19-.075*abs27(k),.88+.07*R(),.013*k,side2*2.3+k*.77);for(let z2 of[slab2-.82,slab2+.79]){let y=seat+.047+(k===0?.008:-.012);m.box([dx,y,z2],.034,.023,.031,60,.7+.21*R())}}for(let zz of[slab2-.82,slab2+.79]){let contact=seat-.2;for(let a of[-.176,.176])for(let b of[-.135,.135])contact=min22(contact,groundY2(x2+a,zz+b)-.155);let cap=seat-.03;m.box([x2,(contact+cap)*.5,zz],.359,cap-contact,.244,3,.69+.056*R())}}let mids=[[.62,413.12,.51],[-.9,414.96,.59],[1.57,416.32,.73],[-1.25,417.15,.81],[1.84,418.37,.81],[-1.09,419.68,.59]],previous=m.R;m.R=R;try{for(let[d,z0,spread]of mids)for(let k=0;k<14;k++){let u2=R()*6.2831853,r=R()**.73*spread,z2=z0+r*sin32(u2),x2=path2(z2)+d+r*cos32(u2);if(abs27(x2-path2(z2))<limit3(z2)+.11)continue;let a=.021+.077*R()**1.75,p=at(x2,z2);if(k%3===0)m.rock(at(x2,z2,-a*.31),a,a*(.44+.24*R()),a*.83,52,.76+.23*R(),5);else{let yaw=R()*6.2831853,xy2=(t,w,h)=>at(x2+t*cos32(yaw)-w*sin32(yaw),z2+t*sin32(yaw)+w*cos32(yaw),h);m.rect(xy2(-a*.45,0,.004),xy2(0,a*.29,.008),xy2(a*.74,a*.02,.017+.078*a),xy2(a*.02,-a*.31,.006),57,.85+.17*R())}}}finally{m.R=previous}let z=420,x=path2(z)-1.86,top=floor2(z)+1.702,foot=floor2(z)-.13;for(let d of[-.075,.075])for(let t of[-.086,.086])foot=min22(foot,groundY2(x+d,z+t)-.145);m.box([x,(foot+top)*.5,z],.14,top-foot,.16,3,.86)}var STRIDE3=10,yakusugiNear=z=>z>112&&z<267,yakusugiChunk=(i,span)=>i===Math.floor(162/span)||i===Math.floor(244/span);function placeYakusugi(data,kind,groundY2){let{vertices,indices}=data[kind],copy=new Float32Array(vertices),z0=kind===0?162:244,d=kind===0?-.036:-3.26,theta=kind===0?0:.27,c=Math.cos(theta),s=Math.sin(theta),origin=groundY2(path(z0)+d,z0);for(let i=0;i<vertices.length;i+=STRIDE3){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=z0+s*x+c*z,xx=path(zz)+d+c*x-s*z,drape=1-.96*Math.min(1,Math.max(0,y)/1.8),h=y*(kind===0?1.041:1)+(groundY2(xx,zz)-origin)*drape+origin-.044;copy.set([xx,h,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}function decodeYakusugi(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>115e4||v.getUint32(0)!==1498108722||v.getUint16(4,!0)!==2||v.getUint16(6,!0)!==18)throw Error("Yakusugi header");let data=[],p=8;for(let j=0;j<2;j++){if(p+8>v.byteLength)throw Error("Yakusugi mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>3e4||m<3||m>9e4||m%3||p+n*18+m*2>v.byteLength)throw Error("Yakusugi size");let vertices=new Float32Array(n*STRIDE3),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9||xyz[1]<-1.26||xyz[1]>19.4||mag<1e4||![54,44,43,64].includes(kind))throw Error("Yakusugi vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE3)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Yakusugi index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Yakusugi extra bytes");return data}async function unpackYakusugi(buffer){if(typeof DecompressionStream!="function"||buffer.byteLength<20||buffer.byteLength>7e5)throw Error("Compressed Yakusugi size");let h=new DataView(buffer),expected=h.getUint32(4,!0);if(h.getUint32(0)!==1498110514||expected<36||expected>115e4)throw Error("Compressed Yakusugi header");let raw=new Uint8Array(expected),reader=new Blob([new Uint8Array(buffer,8)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),offset=0;try{for(;;){let result=await reader.read();if(result.done)break;if(offset+result.value.length>expected)throw await reader.cancel(),Error("Compressed Yakusugi overflow");raw.set(result.value,offset),offset+=result.value.length}}finally{reader.releaseLock()}if(offset!==expected)throw Error("Compressed Yakusugi truncated");return decodeYakusugi(raw.buffer)}async function loadYakusugi(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./flora/yakusugi-history.ykz?v=20261224.1",import.meta.url));return r.ok?await unpackYakusugi(await r.arrayBuffer()):null}catch{return null}}function hutGeometry(m,{path:path2,floor:floor2,groundY:groundY2}){let x=path2(222.75)+6.2,base=floor2(222.75)-.055,center=(u2,h,v)=>[x+.5224*u2+.8527*v,base+h,222.75-.8527*u2+.5224*v],box=(U,H,V2,w,h,d,k,l=.9,pitch=0,soffit=k)=>{let P=(u2,y,v)=>center(U+u2,H+y+v*pitch,V2+v),l0=-w/2,r0=w/2,a=-d/2,b=d/2,t=h/2,f4=-h/2,q=[P(l0,f4,a),P(r0,f4,a),P(r0,f4,b),P(l0,f4,b)],o=[P(l0,t,a),P(r0,t,a),P(r0,t,b),P(l0,t,b)];m.rect(o[0],o[3],o[2],o[1],k,l),m.rect(q[0],q[1],q[2],q[3],soffit,l*(soffit===k?.69:.94));for(let i=0;i<4;i++){let w2=(i+1)%4;m.rect(q[w2],q[i],o[i],o[w2],k,l*(i===0?1:.92))}},slabTop=.17,lo=base-.28;for(let u2 of[-5.6*.54,0,5.6*.54])for(let v of[-4.32*.57,0,4.32*.57]){let t=center(u2,0,v);lo=Math.min(lo,groundY2(t[0],t[2])-.3)}let bottom=lo-base,thick=slabTop-bottom;box(0,bottom+thick*.5,0,5.6+.41,thick,4.32+.36,60,.83);let front=-4.32/2;box(.86,.36,front+.11,3.88,.38,.29,60,.814),box(-2.46,.36,front+.11,.64,.38,.29,60,.814),box(-5.6/2+.13,1.44,.08,.26,2.46,4.32-.15,61,.97),box(5.6/2-.13,1.44,.08,.26,2.46,4.32-.15,61,.98),box(0,1.44,4.32/2-.12,5.6,2.46,.24,61,.87);let wall=(u2,h,w,d)=>box(u2,h,front+.12,w,d,.25,61,1);wall(-2.55,1.58,.48,2.2),wall(-.65,1.58,.81,2.2),wall(2.5,1.58,.59,2.2),wall(.61,.61,3.31,.4),wall(.22,2.33,4.7,.54),box(-1.57,1.17,front+.133,1.03,2.03,.026,62,.36),box(-1.57,2.19,front+.019,1.16,.062,.267,22,.77);for(let u2 of[-2.126,-1.567,-1.037])box(u2,1.2,front+.014,.051,2.09,.185,22,.76);box(-1.3,1.13,front-.092,.034,.17,.039,22,.93);for(let[u2,w,h,y]of[[1.07,2.35,1.04,1.49]]){box(u2-w*.245,y,front+.106,w*.472,h-.051,.033,62,.55),box(u2+w*.245,y,front+.08,w*.472,h-.051,.033,62,.62);for(let t of[-.5,0,.5])box(u2+t*w,y,front-.008,.041,h+.087,.16,22,.84);for(let t of[-.5,.5])box(u2,y+t*h,front-.014,w+.047,.038,.181,22,.89);for(let t of[-.5,0,.5]){let rail=u2+t*w;box(rail,y,front-.094,t===0?.029:.037,h+.053,.015,81,.86),t&&box(rail-(t<0?-.021:.021),y,front-.086,.009,h+.035,.014,81,.7)}for(let t of[-.5,.5])box(u2,y+t*h,front-.097,w+.022,.029,.012,81,t>0?.78:.94);box(u2,y-h*.54,front-.042,w+.155,.07,.27,60,.96)}box(0,2.733,.032,5.6+.58,.147,4.32+.64,60,1.04,-.035,78),box(0,2.826,.019,5.6+.62,.047,4.32+.72,11,.78,-.035),box(-1.71,2.668,front-.432,2.43,.104,1.08,60,.96,.042,78),box(-1.71,2.732,front-.475,2.43,.028,1.14,11,.85,.042),box(2.53,1.13,-1.84,.047,2.79,.062,22,.78);let alcove=-2.68,alcoveV=front-.4;box(alcove,.315,alcoveV,.197,.39,.75,60,.86),box(alcove,2.126,alcoveV,.185,.89,.75,61,.95);for(let v of[-.318,-.106,.106,.318])box(alcove,1.075,alcoveV+v,.185,1.24,.1,61,.96);for(let h of[.599,.815,1.031,1.247,1.463,1.657])box(alcove,h,alcoveV,.182,.077,.63,61,.91);let line2=[center(.47,.292,front-.039),center(1.54,.278,front-.052),center(2.29,.272,front-.039)];m.tube(line2,[.025,.026,.026],22,7,.93,0,5.97);for(let u2 of[.59,1.37,2.19])box(u2,.29,front-.018,.047,.09,.085,22,.81);for(let[left,right,outer]of[[-2.62,-1.02,-2.9],[-1.02,.56,-2.79],[.56,2.58,-2.72]]){let inside=front+.018,mid2=(left+right)*.5,frontH=.057,backH=.081,u2=[left+.007,right-.007],frontLip=u2.map(x2=>center(x2,frontH,outer)),seam=u2.map(x2=>center(x2,backH,inside)),footing2=p=>[p[0],Math.min(p[1]-.18,groundY2(p[0],p[2])-.19),p[2]];m.rect(frontLip[0],seam[0],seam[1],frontLip[1],60,.94+.029*mid2),m.rect(frontLip[1],footing2(frontLip[1]),footing2(frontLip[0]),frontLip[0],60,.8),m.rect(frontLip[0],footing2(frontLip[0]),footing2(seam[0]),seam[0],60,.78),m.rect(seam[1],footing2(seam[1]),footing2(frontLip[1]),frontLip[1],60,.82)}box(-1.64,.116,front-.52,1.59,.19,.75,60,.96),box(-1.67,.025,front-.91,1.79,.19,.4,60,.9),box(.065,.125,front-.69,1.47,.105,.55,60,.91);for(let v of[-.172,-.058,.058,.172])box(.27,.418+v*.036,front-1.08+v,1.4,.059,.103,3,.89-v*v*.3);box(.27,.368,front-1.08,1.38,.093,.325,3,.77);for(let u2 of[-.19,.73]){let q=center(u2,0,front-1.074),low=Math.min(-.12,groundY2(q[0],q[2])-base-.13);box(u2,(.37+low)*.5,front-1.074,.083,.37-low,.232,3,.74)}box(-.49,1.92,front-.031,.49,.194,.032,63,.94);for(let j=0;j<71;j++){let u2=2.72*Math.sin(j*2.399963),v=front-.72-.66*(.5+.5*Math.cos(j*2.74)),q=center(u2,0,v),size=.019+.092*(.5+.5*Math.cos(j*239.42))**2.45;q[1]=groundY2(q[0],q[2])-size*.26,m.rock(q,size,size*.53,size*.86,20,.71+.14*Math.sin(j*8.4),5,0)}}var{min:min23,max:max20,abs:abs28,hypot:hypot30}=Math,smooth5=(a,b,x)=>{let t=min23(1,max20(0,(x-a)/(b-a)));return t*t*(3-2*t)};function dryShoulderWeight(t,u2,across2,width,bend2,exposed){return smooth5(.08,.22,t)*(1-smooth5(.8,.93,t))*smooth5(.3,1.04,abs28(u2-bend2)-width)*(1-smooth5(.79,.98,abs28(across2)))*smooth5(.1,.39,exposed)}function relaxHiryuShoulder(m,first,rows4,cols,groundY2,hiryuBend2,hiryuWidth2){let v=m.v,w=cols+1,count=(rows4+1)*w,original=new Float32Array(count),moved=new Uint8Array(count);for(let j=0;j<count;j++)original[j]=v[(first+j)*10+1];let total=0;for(let k=1;k<rows4;k++)for(let j=1;j<cols;j++){let q=k*w+j,id=(first+q)*10,t=k/rows4,s=2*j/cols-1,x=v[id],z=v[id+2],y=original[q],h=y-groundY2(x,z),weight=dryShoulderWeight(t,v[id+8],s,hiryuWidth2(t),hiryuBend2(t),h);if(weight<.002)continue;let average=(original[q-1]+original[q+1]+original[q-w]+original[q+w])*.25,delta2=max20(-.115,min23(.046,(average-y)*.76*weight)),next=max20(groundY2(x,z)+.085,y+delta2);abs28(next-y)>1e-4&&(v[id+1]=next,moved[q]=1,total++)}for(let k=1;k<rows4;k++)for(let j=1;j<cols;j++){let q=k*w+j;if(!moved[q]&&!moved[q-1]&&!moved[q+1]&&!moved[q-w]&&!moved[q+w])continue;let a=(first+q-w)*10,b=(first+q+w)*10,c=(first+q-1)*10,d=(first+q+1)*10,id=(first+q)*10,x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2],u2=v[d]-v[c],r=v[d+1]-v[c+1],s=v[d+2]-v[c+2],nx=y*s-z*r,ny=z*u2-x*s,nz=x*r-y*u2,l=hypot30(nx,ny,nz)||1;v[id+3]=nx/l,v[id+4]=ny/l,v[id+5]=nz/l}return total}var{sin:sin33,cos:cos33,abs:abs29,min:min24,max:max21,hypot:hypot31}=Math,STRIDE4=10,ROCK=1,RIVER=4,FALL=24,WET_STONE=26,FOAM=27,smooth6=(a,b,x)=>{let f4=min24(1,max21(0,(x-a)/(b-a)));return f4*f4*(3-2*f4)};function sheet(m,rows4,cols,kind,sample2){let points=[],w=cols+1;for(let k=0;k<=rows4;k++)for(let j=0;j<=cols;j++)points.push(sample2(k/rows4,2*j/cols-1));for(let k=0;k<=rows4;k++)for(let j=0;j<=cols;j++){let q=k*w+j,p=points[q],a=points[k?q-w:q],b=points[k<rows4?q+w:q],c=points[j?q-1:q],d=points[j<cols?q+1:q],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u2=d[0]-c[0],v=d[1]-c[1],s=d[2]-c[2],nx=y*s-z*v,ny=z*u2-x*s,nz=x*v-y*u2,length=hypot31(nx,ny,nz),id=m.point(p,length>1e-10?[nx/length,ny/length,nz/length]:[0,1,0],kind,p[3],p[4],p[5]);k&&j&&m.cell(id-w-1,id-w,id,id-1)}}function surfaceOf(m,start,end,kind){let bins=new Map,cell=.47,hash2=(x,z)=>x+4096*z,v=m.v,f4=m.f;for(let i=start;i<end;i+=3){let a=f4[i]*STRIDE4,b=f4[i+1]*STRIDE4,c=f4[i+2]*STRIDE4;if(kind!==void 0&&kind!==v[a+6])continue;let x=v[a],y=v[a+1],z=v[a+2],dx=v[b]-x,dz=v[b+2]-z,ex=v[c]-x,ez=v[c+2]-z,det=dx*ez-dz*ex;if(abs29(det)<1e-8)continue;let data=[x,y,z,ez/det,ex/det,dz/det,dx/det,v[b+1]-y,v[c+1]-y],x0=Math.floor(min24(x,v[b],v[c])/cell),x1=Math.floor(max21(x,v[b],v[c])/cell),z0=Math.floor(min24(z,v[b+2],v[c+2])/cell),z1=Math.floor(max21(z,v[b+2],v[c+2])/cell);for(let zz=z0;zz<=z1;zz++)for(let xx=x0;xx<=x1;xx++){let h=hash2(xx,zz);bins.has(h)||bins.set(h,[]),bins.get(h).push(data)}}return(x,z)=>{let bucket=bins.get(hash2(Math.floor(x/cell),Math.floor(z/cell))),height=-1/0;if(bucket)for(let[X2,Y,Z,ez,ex,dz,dx,dy,ey]of bucket){let p=x-X2,q=z-Z,a=p*ez-q*ex,b=q*dx-p*dz;a>=-1e-5&&b>=-1e-5&&a+b<=1.00001&&(height=max21(height,Y+a*dy+b*ey))}return height}}var flatJoin=(a,b,t)=>{let u2=min24(1,max21(0,(t-a)/(b-a)));return(b-a)*(u2*u2*u2*(1-.5*u2))+max21(0,t-b)},ramp=t=>10.08*(flatJoin(.119,.248,t)-flatJoin(.632,.836,t)),hiryuBend=t=>.25*sin33(8.7*t)-.18*sin33(17.2*t)+.29*smooth6(.73,1,t),hiryuWidth=t=>.76+.54*(1-smooth6(.09,.28,t))+.478*smooth6(.64,.83,t)-.63*smooth6(.89,1,t),hiryuLevel=(t,u2)=>{let a=t+.017*sin33(u2*2.5+t*8)+.017*u2*cos33(t*13),c=hiryuBend(t),s=u2-c,walls=smooth6(.4,.95,abs29(s))*smooth6(.11,.42,t)*(1-smooth6(.8,.98,t))*(s<0?.8+.37*sin33(t*12+.5):.66+.34*cos33(t*11+.58));return .36*t+ramp(a)+.24*smooth6(.777,.901,a)+walls+.019*sin33(t*62+u2*6.4)+.022*cos33(t*49-u2*9.4)};function buildHiryu(m,{path:path2,stream:stream2,groundY:groundY2,random:random2}){let riffle=random2(430126),toe=stream2(36.12).h-.36,level=(t,u2)=>toe+hiryuLevel(t,u2),position=(t,u2,y)=>[-1.52-9.32*t+.737*u2,y,36.12+10.3*t+.675*u2],bend2=hiryuBend,breadth=hiryuWidth;function lane(t,i,s){let w=breadth(t),c=bend2(t),split=1-smooth6(.17,.3,t)+.7*smooth6(.67,.82,t),middle=w*(.83-.5*min24(1,split)),small=.045+.115*split,bounds=i===0?[-w,-middle-small]:i===1?[-middle,middle]:[middle+small,w];return c+bounds[0]+(bounds[1]-bounds[0])*(.5+.5*s)}function apron(t,s){let bank=s>0?3.36+2.05*t:4.11+1.76*smooth6(.34,.83,t),u2=s*(bank+.27*sin33(17*t+s*2)+.19*cos33(29*t-s)),p=position(t,u2,0),z=p[2];p[0]=min24(p[0],path2(z)-1.48);let ground=groundY2(p[0],z)-.28,dry2=smooth6(-.14,.32,abs29(u2-bend2(t))-breadth(t)),grain=.18*sin33(4*u2+t*16)+.12*cos33(7*u2-t*31)+.09*sin33(13*u2+t*27),plunge=smooth6(.11,.24,t)*(1-smooth6(.76,.92,t)),shoulder=smooth6(.32,1.24,abs29(u2-bend2(t)))*(1-smooth6(2.8,4.3,abs29(u2))),top=level(t,u2)-.117+grain*.064+dry2*(.092+grain*.46)+shoulder*plunge*(1.13+.37*sin33(t*17+s)+.2*cos33(t*43+2*s))+(s<0?.81:.28)*smooth6(.35,.81,t)*(1-smooth6(.82,1,t))*dry2,a=s+.038*cos33(23*t)+.021*sin33(40*t+3*s),rim=s<0?.6*smooth6(.65,.993,abs29(s)):.42*smooth6(.41,.598,a)+.38*smooth6(.683,.788,a)+.13*smooth6(.83,.963,a),edge=smooth6(0,.062,t)*(1-smooth6(.917,1,t))*(abs29(s)<1?1-rim*dry2:0);return p[1]=top-(1-edge)*max21(0,top-ground),[...p,.78-dry2*.33+grain*.24,u2,t*12]}let apronStart=m.m,apronFirst=m.n;sheet(m,88,52,WET_STONE,apron);let apronEnd=m.m,rock2=surfaceOf(m,apronStart,apronEnd),R=m.R;for(let[k,d,r]of[[.17,-1.68,.88],[.23,1.77,.63],[.35,-1.98,.51],[.44,1.95,.66],[.51,-2.13,1.14],[.54,2.12,.47],[.71,1.85,1.07],[.76,-1.48,.82],[.86,1.66,1.3]]){let t=k+(R()-.5)*.035,u2=d+.15*(R()-.5),size=r*(.93+.15*R()),shoulder=abs29(d)>1,y=level(t,u2)-size*(.33+R()*.18);m.rock(position(t,u2,y),size*.93,size*.83,size*1.17,shoulder?ROCK:WET_STONE,.8+.24*R(),9,shoulder?.91:0,"outcrop")}for(let[k,u2,a,b,h]of[[.307,2.39,.92,.63,1.69],[.2,2.21,.6,.82,1.64],[.375,3.74,.66,.68,1.33],[.465,2.98,.72,.66,1.58],[.575,2.69,.59,.77,1.78],[.641,3.61,1.29,.91,1.71],[.8,2.8,1.33,1.14,3.06],[.91,2.13,1.41,1.15,3.72],[.269,-1.615,.46,.34,1.89],[.195,-.78,.72,.46,1.42],[.302,1.47,.64,.45,1.74],[.318,-1.65,.78,.63,2.36],[.36,3.04,.61,.32,1.42],[.739,3.4,.93,.95,2.39]]){let[x,,z]=position(k,u2,0),phase2=riffle()*6.28,wet=u2>2.5||abs29(u2)<.6;sheet(m,6,12,wet?WET_STONE:ROCK,(v,s)=>{let angle=s*Math.PI+phase2,j=sin33(angle*3)+.58*cos33(angle*5+phase2),w=(1+.093*j)*Math.pow(max21(0,cos33(v*Math.PI*.5)),.74),dx=a*w*cos33(angle),dz=b*w*sin33(angle)+dx*.31*sin33(phase2),y=h-.72*b*(1-sin33(v*Math.PI*.5))+.095*j*w+dx*.23*sin33(phase2)-.14*dz;return[x+dx,v===0?min24(y-.25,groundY2(x+dx,z+dz)-.29):y,z+dz,.31+(wet?.38:.63)*v,phase2,v]})}let streamStart=m.m,outcrops=surfaceOf(m,apronEnd,streamStart),bankWater=surfaceOf(m,0,apronStart,RIVER),curved=(q,limit3=.98)=>min24(limit3,max21(-limit3,q)),slope=(t,u2)=>(level(min24(1,t+.009),u2)-level(max21(0,t-.009),u2))/.018;function current(i,t,s){let a=lane(t,i,-1),b=lane(t,i,1),mid2=(a+b)*.5,velocity=smooth6(2.6,12.8,slope(t,mid2)),relief=.5-.5*cos33(35*t+i*1.7),main=i===1?1:0,cohesion=smooth6(.16,.27,t)*(1-smooth6(.66,.77,t)),spread=.55+.18*main+.14*cohesion*main-.079*velocity+.12*relief+.072*sin33(21*t+2*i)**2,lean=(.17-.11*cohesion)*sin33(15*t+i)+(.091-.056*cohesion)*sin33(40*t-i*3),u2=mid2+curved(lean+s*spread)*(b-a)*.5,p=position(t,u2,0),h=rock2(p[0],p[2]),wet=1-abs29(s)**1.8;return p[1]=(Number.isFinite(h)?h:level(t,u2)-.114)+.013+wet*(.021+velocity*(.04+.023*main))+wet*.004*sin33(t*119+i*6+s*5),p}sheet(m,122,10,FALL,(t,s)=>[...current(1,t,s),1,s,t*9.9+1.34]);for(let i of[0,2])for(let[a,b]of[[0,.22],[.728,.977]])sheet(m,42,6,FALL,(t,s)=>{let f4=a+(b-a)*t,d=sin33(Math.PI*t);return[...current(i,f4,s*(.22+.78*d)),.45+.45*d,s,f4*9.9+i*1.34]});let spillRows=56,spillPath=(i,v)=>[.3+.199*v+i*.169+.023*sin33(5*v+i*4)+.015*sin33(v*13+i*2),.89-.64*v+.019*sin33(12*v+i*2)],spillRoute=[0,1].map(i=>{let samples2=Array.from({length:spillRows+1},(_,k)=>{let v=k/spillRows,[t,u2]=spillPath(i,v),fade=smooth6(.12,.34,v)*(1-smooth6(.84,1,v)),goal=[0,0],best=1/0;for(let du of[-.048,0,.041,.08])for(let dt of[-.053,-.027,0,.022,.047]){let p=apron(t+fade*dt,u2+fade*du),h=rock2(p[0],p[2]),shadow=outcrops(p[0],p[2])-h,cost=1.12*smooth6(.006,.31,shadow)+4.37*abs29(dt)+2.43*abs29(du);cost<best&&(best=cost,goal=[dt*fade,du*fade])}return goal});for(let pass=0;pass<4;pass++)samples2=samples2.map((q,k)=>k&&k<spillRows?q.map((a,j)=>.46*a+.27*(samples2[k-1][j]+samples2[k+1][j])):q);return samples2});function spill(i,v,s){let k0=Math.floor(v*spillRows),frac=v*spillRows-k0,a=spillRoute[i][k0],b=spillRoute[i][min24(spillRows,k0+1)],[T,K]=spillPath(i,v),t=T+a[0]+frac*(b[0]-a[0])+s*(.038+.017*smooth6(.1,.91,v)+.009*cos33(11*v+i*3)),k=K+a[1]+frac*(b[1]-a[1]),p=apron(t,k),h=rock2(p[0],p[2]),wet=1-abs29(s)**1.55;return p[1]=(Number.isFinite(h)?h:p[1])+.012+wet*(.036+.028*cos33(v*13+i)**2),p.slice(0,3)}for(let i=0;i<2;i++)sheet(m,spillRows,7,FALL,(v,s)=>[...spill(i,v,s),1.21,s,v*4.8-i*.88]);let sheetWater=surfaceOf(m,streamStart,m.m,FALL);function film(x,z,intensity,s,v){let y=max21(sheetWater(x,z),bankWater(x,z));return Number.isFinite(y)?[x,y+.013,z,intensity,s,v]:[x,groundY2(x,z)-.015,z,0,s,v]}for(let i=0;i<2;i++){let at=.22;for(let k=4;k<=61;k++){let t=k*.009,[x2,y,z2]=spill(i,t,0),r=bankWater(x2,z2);if(Number.isFinite(r)&&y>r-.025&&outcrops(x2,z2)<y+.02){at=t;break}}let[x,,z]=spill(i,at,0),[xx,,zz]=spill(i,max21(.006,at-.062),0),speed=hypot31(xx-x,zz-z)||1,dx=(xx-x)/speed,dz=(zz-z)/speed;for(let j=0;j<7;j++){let phase2=riffle(),slip=(riffle()-.5)*.35,length=.23+.72*riffle(),curve7=(j-3)*(.04+.12*riffle()),width=.034+.064*riffle();sheet(m,10,3,FOAM,(v,s)=>{let t=.002+v*length,off=slip+curve7*v**.86+.035*sin33(7*v+phase2*9)+s*(width*(.29+.71*sin33(Math.PI*v)));return film(x+t*dx-off*dz,z+t*dz+off*dx,.74+.24*phase2,s,v)})}}for(let i=0;i<2;i++)for(let[head,travel,strength]of[[.57,.25,.89],[.73,.16,.78],[.3,.105,.95]])for(let j=0;j<3;j++){let phase2=riffle(),w=.09+.105*riffle(),side2=(j-1)*.44;sheet(m,12,3,FOAM,(v,s)=>{let q=head-travel*(.69+.31*phase2)*v,c=side2+.077*sin33(6.8*v+phase2*15),[x,,z]=spill(i,q,c+s*w*(.43+.57*sin33(Math.PI*v)));return film(x,z,strength,s,v)})}for(let[toe2,i]of[[.113,1],[.2,1],[.232,1],[.362,1],[.58,1],[.759,0],[.79,1],[.88,2]]){let u2=lane(toe2,i,0),at=toe2;for(let q=0;q<13;q++){let t=toe2+(q-5)*.007;if(slope(t,u2)>6+.6*i){at=t;break}}let n=2+(i===1);for(let j=0;j<n;j++){let w=.115+.163*riffle(),length=.028+.034*riffle(),side2=(j-(n-1)*.5)*.53,phase2=riffle(),lateral=.14+.12*riffle();sheet(m,10,3,FOAM,(v,s)=>{let t=at+.014-length*v,x=side2+.1*sin33(v*7.3+phase2*4)+lateral*side2*v+s*w*(.5+.5*sin33(Math.PI*v)),[x0,,z0]=current(i,t,x);return film(x0,z0,.71+.28*phase2,s,v)})}}relaxHiryuShoulder(m,apronFirst,88,52,groundY2,hiryuBend,hiryuWidth)}function catchment(x,d,z,terrain2,foot){if(d>-2.95||z<36.4||z>69.6)return terrain2;let X2=x+1.52,Z=z-36.12,t=(-9.32*X2+10.3*Z)/192.9524,cross16=.737*X2+.675*Z,profile=band(.47,.96,1.31,1.78,t)*(1-smooth(3.3,8.7,Math.abs(cross16+.76))),offPath=smooth(2.95,5.74,-d);if(profile===0||offPath===0)return terrain2;let lane=hiryuBend(Math.min(1,Math.max(0,t))),gutter=1-smooth(.55,1.69,Math.abs(cross16-lane)),floorRidge=foot+hiryuLevel(Math.min(1,Math.max(0,t)),cross16),cn=1/(1+((cross16+2.6)/3.74)**2),boulders=.35*Math.cos(.75*cross16+t*14.4)+.26*Math.sin(.385*x+z*.752),crest=foot+6.26+.95*cn+boulders,slip=floorRidge-.61+.62*smooth(.93,1.15,t),target=(1-gutter)*crest+gutter*Math.min(crest,slip);return terrain2+Math.max(0,target-terrain2)*profile*offPath}var{sin:sin34,cos:cos34,abs:abs30,max:max22,min:min25}=Math,heroGroveSite=z=>z>284&&z<318;function heroGroveAxis(axis,p,z,height){if(!heroGroveSite(z))return axis;let side2=Math.sign(p[0]-path(p[2])),s=sin34(z*.712),a=height*.067;return axis.map((q,i)=>{if(i<3)return q;let dx=[0,0,0,-.92,.53,-.36,.28][i]*a*side2,dz=[0,0,0,.47,-.73,.53,.32][i]*a*(.69+.31*s),r=[q[0]+dx,q[1],q[2]+dz],clear=limit(r[2])+.88;return r[1]<floor(r[2])+3.45&&abs30(r[0]-path(r[2]))<clear&&(r[0]=path(r[2])+side2*clear),r})}function roundedHeroBole(axis,width,phase2){let points=[],radii=[];for(let i=0;i<axis.length-1;i++){if(points.push(axis[i]),radii.push(width[i]),i===0)continue;let a=axis[max22(0,i-1)],b=axis[i],c=axis[i+1],d=axis[min25(axis.length-1,i+2)],mid2=b.map((v,k)=>(v+c[k])*.5+(v+c[k]-(a[k]+d[k]))*.049),r=(width[i]+width[i+1])*.5*(1+.085*sin34(phase2+i*1.79));i===1&&(mid2[1]=(b[1]+c[1])*.5);let side2=Math.sign(b[0]-path(b[2]));mid2[1]<floor(mid2[2])+2.55&&abs30(mid2[0]-path(mid2[2]))<limit(mid2[2])+r+.33&&(mid2[0]=path(mid2[2])+side2*(limit(mid2[2])+r+.33)),points.push(mid2),radii.push(r)}return points.push(axis.at(-1)),radii.push(width.at(-1)),{points,radii}}var BARK=47,BUTTRESS=44,MOSS=45,NEEDLE=25,BROAD=40,ROCK2=1,{cos:cos35,sin:sin35,max:max23,min:min26,PI:PI19}=Math,TAU13=PI19*2,mix12=(a,b,t)=>a+(b-a)*t,shift2=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z],planar=(a,b,f4)=>a.map((n,i)=>mix12(n,b[i],f4)),situated=(p,angle,run,height=0)=>shift2(p,cos35(angle)*run,height,sin35(angle)*run),trees=[[265.7,-4.24,1.04,13.1,1.61,.8,[.17,1.02,3.42,5.24]],[276.5,6.11,.87,12.2,-1.41,1.3,[2.92,3.87,5.6]],[286,-5.88,1.52,16.1,2.58,-.67,[.39,1.61,2.29,5.68]],[292.1,4.69,1.29,13.8,-2.29,1.74,[3.63,2.4,5.48,1.63]],[302.9,-4.87,.95,14.4,1.62,2.05,[.07,1.43,4.89,3.16]],[315.8,5.18,1.14,14.9,-1.7,-1.94,[2.87,1.12,5.08,3.69]],[329,-6.43,1.23,16.8,2.58,2.35,[.51,5.42,1.19,3.84]]],shape=[[-1,-.05],[-.65,.25],[-.25,.72],[.05,1],[.34,.79],[.69,.31],[1,-.05]];function belowTrail(p,env){let{path:path2,floor:floor2,limit:limit3}=env,z=p[2];return Math.abs(p[0]-path2(z))<limit3(z)+.34&&(p[1]=min26(p[1],floor2(z)+.12)),p}function buttress(m,p,w,a,run,phase2,env,R){let{groundY:groundY2,path:path2,fern:fern3}=env,rows4=[],nr=8,tint=.66+.19*R();for(let j=0;j<=nr;j++){let t=j/nr,angle=a+phase2*t*.49+sin35(t*PI19)*.19,length=w*.3+run*t,center=situated(p,angle,length),cross16=angle+PI19/2,spread=w*(.54-.42*t)*(.88+.21*sin35(j*1.86+phase2)),height=w*(1.68*(1-t)**2.25+.09*sin35(t*PI19))*(.93+.09*cos35(j*1.87)),carved=sin35(t*9.5+phase2)*.065,row=shape.map(([u2,h],i)=>{let q=situated(center,cross16,spread*(u2+carved),0),fissure=.08*sin35(i*2.46+j*1.63+phase2)*w*(1-t)*sin35(i/6*PI19);return q[1]=groundY2(q[0],q[2])-.09+height*h+fissure,belowTrail(q,env)});rows4.push(row)}let ncol=shape.length;for(let j=0;j<=nr;j++){let t=j/nr;for(let i=0;i<ncol;i++){let side2=rows4[j][min26(i+1,ncol-1)],inner=rows4[j][max23(i-1,0)],along2=rows4[min26(j+1,nr)][i],before=rows4[max23(j-1,0)][i],[a2,b,c]=side2.map((v2,k2)=>v2-inner[k2]),[d,e,f4]=along2.map((v2,k2)=>v2-before[k2]),x=b*f4-c*e,y=c*d-a2*f4,z=a2*e-b*d,l=Math.hypot(x,y,z)||1,v=tint*(.88+.12*sin35(i*1.9+phase2))*(.81+.13*sin35(t*PI19)+.09*(i>1&&i<5)),k=m.point(rows4[j][i],[x/l,y/l,z/l],BUTTRESS,v,i/(ncol-1)*w,t*run);j&&i&&m.cell(k-ncol-1,k-ncol,k,k-1)}}for(let j=1;j<nr-1;j++){if(R()>.49)continue;let t=rows4[j][R()<.5?2:4];if(Math.abs(t[0]-path2(t[2]))<1.37||t[1]-groundY2(t[0],t[2])<.065)continue;let size=w*(.11+R()*.155)*(1-j/nr*.58);m.rock(shift2(t,0,-size*.11,0),size,size*.38,size*.84,MOSS,.72+.21*R(),7,0,"attached"),j===3&&R()<.5&&fern3(m,shift2(t,0,-.025,0),.29+R()*.27)}}function greenBough(m,axis,widths,start,length,a,rise2,R,env){let origin=axis[start],bend2=situated(origin,a+.35,length*.36,rise2*.37-.58),knot=situated(bend2,a-.2,length*.29,rise2*.44),tip2=situated(knot,a+.41,length*.35,rise2*.26-.67),r=widths[start]*.43;m.tube([origin,bend2,knot,tip2],[r,r*.66,r*.36,.028],BARK,11,.78+.19*R(),.34);for(let j=0;j<8;j++){let t=.25+R()*.72,c=t<.55?planar(bend2,knot,t/.55):planar(knot,tip2,(t-.55)/.45),w=(j%2?1:-1)*(.56+R()*1),ext=(.76+R()*1.86)*(1.04-t*.29),elbow=situated(c,a+w,ext*.55,.22+R()*.54),leaf2=situated(elbow,a+w*1.25,ext*.45,-.44+R()*.82);if(j%2===0&&(m.tube([c,elbow,leaf2],[r*.31,.058,.011],BARK,6,.74,0,R()*8),origin[2]>272&&origin[2]<313&&j%4===0)){let nearTip=planar(elbow,leaf2,.76),seed2=Math.trunc(4211*origin[2]+671*elbow[0]+901*j);addCedarShoot(m,nearTip,a+w*.97,.84+.29*Math.abs(sin35(seed2)),.86,seed2,env)}for(let f4=0;f4<4;f4++){let p=f4===0?elbow:f4<3?leaf2:planar(c,elbow,.67),len2=.78+R()*1.34,h=(R()-.48)*len2*.88,d=a+(f4-1.6)*1.28+w*.5,kind=(j+f4)%4===0?NEEDLE:BROAD;m.spray(p,d,len2,len2*(.54+R()*.49),h,kind,.79+.4*R(),len2*.24)}}}function cedar(m,[z,d,w,height,lx,lz,angles],env){let{groundY:groundY2,path:path2,random:random2,fern:fern3}=env,x=path2(z)+d,p=[x,groundY2(x,z),z],R=random2(853143+Math.round(z*583)),axis=[shift2(p,0,-w*.68,0),shift2(p,-.12*w,.17*w,.12*w),shift2(p,lx*.14,2.1*w,lz*.17),shift2(p,lx*.32,height*.32,lz*.28),shift2(p,lx*.73,height*.57,lz*.53),shift2(p,lx*.9,height*.78,lz*.89),shift2(p,lx*1.23,height,lz*1.11)],widths=[1.09,1.06,.65,.52,.43,.23,.047].map(t=>t*w);if(heroGroveSite(z)){axis=heroGroveAxis(axis,p,z,height);let shade=.81+.11*R(),phase2=R()*12,sculpt=roundedHeroBole(axis,widths,phase2);m.tube(sculpt.points,sculpt.radii,BARK,23,shade,.48,phase2)}else m.tube(axis,widths,BARK,19,.81+.11*R(),.54,R()*12);let twist=R()*TAU13;for(let j=0;j<6;j++){let rad=twist+TAU13*j/6+R()*.39;buttress(m,p,w,rad,w*(1.21+R()*2.18),R()-.5,env,R)}for(let i=0;i<angles.length;i++){let a=angles[i],lightGap=z>297&&z<307&&i===0,start=i%3===2||lightGap?4:3,length=(i===0&&!lightGap?.49:.36)*height*(.8+R()*.24),rise2=(R()-.17)*3.61+(lightGap?2.48:i%3*.43);greenBough(m,axis,widths,start,length,a,rise2,R,env)}let left=angles[1],base=axis[2],middle=situated(axis[3],left,w*1.24,w*.36),upper=situated(axis[4],left,height*.26,height*.073),fork=situated(axis[5],left-.39,height*.33,height*.05);m.tube([base,middle,upper,fork],[w*.38,w*.31,w*.2,w*.033],BARK,11,.81,.52,R()*11);for(let j=0;j<12;j++){let t=.33+R()*.67,site=planar(middle,fork,t),origin=planar(upper,fork,t*.87),near2=planar(site,origin,.74),a=left+j*2.39,len2=.78+R()*1.45;m.spray(near2,a,len2,len2*.83,(R()-.25)*1.4,j%4?BROAD:NEEDLE,.87+.33*R(),.29)}if(z>281&&z<293){let side2=z<290?1:-1,stem=shift2(p,.48*side2,.68*w,.79*w),branch=shift2(stem,.94*side2,.37+.24*R(),.46),low=shift2(branch,.69*side2,.14+.22*R(),.78);if(Math.abs(low[0]-path2(low[2]))>1.24){m.tube([stem,branch,low],[w*.08,.045,.009],BARK,6,.67,0,R()*10);for(let j=0;j<7;j++){let q=planar(branch,low,.09+j*.13);m.spray(q,.91*j+side2*.6,.39+R()*.76,.32+R()*.51,(R()-.3)*.7,BROAD,.78+.38*R(),.21)}}}for(let i=0;i<12;i++){let a=twist+i*2.3904,r=w*(.78+R()**.78*2.7),q=situated(p,a,r);if(!(Math.abs(q[0]-path2(q[2]))<1.52))if(q[1]=groundY2(q[0],q[2])-.025,i%3===0)fern3(m,q,.41+R()*.44);else{let k=.25+R()*.6,thickness=k*(.55+.38*R());m.rock(shift2(q,0,-thickness*.28,0),k,thickness,k*(.69+R()*.24),ROCK2,.69+.23*R(),8,.69);let green=k*(.31+.19*R());m.rock(shift2(q,0,thickness*.45,0),green,green*.36,green*.72,MOSS,.81,7,0,"attached")}}}var understory=[[271.2,1.91,.62],[275.9,-2.16,.76],[280.9,2.43,.85],[282.9,-2.48,.72],[284.9,2.4,.66],[288.2,-1.94,.56],[289.4,2.09,.72],[294.6,-2.49,.77],[300.9,3.05,.85],[303.7,-2.29,.61],[309.6,-2.35,.78],[314.1,2.31,.74],[322.2,-2.48,.63],[328.2,2.39,.57]];function foldedLeaf(m,p,a,len2,width,rise2,bias,shade,env){let cast=(t,u2,lift)=>{let w=sin35(PI19*t)**.75*width*u2;return belowTrail(shift2(p,cos35(a)*len2*t-sin35(a)*w,lift+bias*w,sin35(a)*len2*t+cos35(a)*w),env)},views=[0,.3,.64,1];for(let i=0;i<views.length;i++){let t=views[i],arch=rise2*(.44*sin35(t*PI19)+t),slope=rise2*(1+.44*PI19*cos35(t*PI19))/len2;for(let u2 of[-1,0,1]){let crest=arch+(1-Math.abs(u2))*.19*width*sin35(t*PI19),angle=slope+.44*(u2-bias),dir2=a+u2*.31,normal5=[-cos35(dir2)*angle,1,-sin35(dir2)*angle],n=Math.hypot(...normal5),q=m.point(cast(t,u2,crest),normal5.map(k=>k/n),49,shade*(1-.16*Math.abs(u2)),(u2+1)*.5,t);i&&u2!==-1&&m.cell(q-4,q-3,q,q-1)}}}function waxFern(m,[z,d,s],env){let{path:path2,groundY:groundY2,random:random2}=env,x=path2(z)+d,H=groundY2(x,z),root=[x,H-.062,z],R=random2(Math.round(97437+z*16245)),phase2=R()*TAU13,fronds=R()<.41?4:5;for(let j=0;j<fronds;j++){let a=phase2+j*2.399+.28*R(),len2=s*(.5+R()*.88),rise2=(.26+R()*.66)*s,bend2=(R()-.23)*.74,turn=R()>.5?1:-1,axis=t=>{let q=situated(root,a+t*bend2,len2*t,rise2*(.71*sin35(t*2.74)+t*.52));return belowTrail(q,env)};m.tube([root,axis(.21),axis(.47),axis(.72),axis(1)],[.024,.019,.013,.007,.002].map(t=>t*s),BARK,5,.68,0,R()*7);for(let i=0;i<6;i++){let t=.2+i*.12,stalk=axis(t);for(let side2 of[-1,1]){let w=(.075+.13*sin35(PI19*t))*(.81+.33*R())*s,at=shift2(stalk,0,.0015+(side2===turn?.003:0),0),angle=a+t*bend2+side2*(1.04-.44*t)+.16*(R()-.5);foldedLeaf(m,at,angle,w*(.87+.31*R()),w*(.115+.089*R()),w*(.35-.43*t+.32*(R()-.5)),(R()-.5)*.85,.89+.18*R(),env)}}foldedLeaf(m,axis(.87),a+bend2,len2*.17,len2*.023,len2*.041,bend2*.42,1.02,env)}}function paintAncientGrove(m,base,env){if(base>329||base+24<265)return;let rng=m.R;try{m.R=env.random(180731+base*7027);for(let tree2 of trees)tree2[0]>=base&&tree2[0]<base+24&&cedar(m,tree2,env);if(!env.nativeFlora)for(let plant of understory)plant[0]>=base&&plant[0]<base+24&&waxFern(m,plant,env)}finally{m.R=rng}}var SHAPE_STRIDE=10,FLORA_SPAN=10,sites=[[27.17,2.34,4,.98,.48],[31.72,1.74,1,1.14,2.2],[33.96,-2.29,4,.83,-.71],[34.38,2.61,2,.92,1.16],[36.84,1.97,0,1.16,2.45],[38.27,2.09,3,.9,3.6],[40.75,-2.39,4,.82,1.21],[44.15,2.08,2,1.01,-.88],[125.92,2.34,0,1.01,2.23],[128.59,2.18,1,1.16,.75],[129.55,-1.78,2,1.1,1.88],[131.19,2.22,3,.81,-2.13],[132.77,-2.36,4,.85,-.92],[136.28,2.29,5,1.04,2.13],[138.33,1.87,1,1.19,1.48],[141.05,-2.47,4,.9,2.94],[269.81,2.18,0,.89,1.62],[272.42,-2.61,5,1.05,2.77],[275.92,-1.92,4,.91,.43],[280.65,1.59,1,1.12,3.41],[281.48,-1.53,4,1.06,.67],[282.87,-1.66,1,1.26,-.43],[283.78,-2.1,2,1.25,2.85],[284.81,1.78,2,1.4,.07],[285.08,-3.13,5,.83,-1.47,!0],[286.87,1.78,3,1.05,2.27],[288.11,-1.74,0,1.21,-.32],[289.78,1.56,1,1.03,-.45],[290.63,2.13,4,.79,-.86],[293.09,-2.09,5,1.01,1.74],[295.56,2.7,0,.9,2.08],[297.7,-1.48,2,1.14,.67],[299.27,1.91,1,1.05,1.43],[303.14,-2.34,2,.91,.93],[306.26,2.46,5,1.04,2.68],[309.54,-1.93,3,.87,1.05],[314.11,2.4,0,.9,0],[320.34,-2.4,5,.81,0],[327.23,2.14,4,.79,.72]],floraNear=z=>z>14&&z<62||z>108&&z<157||z>250&&z<341,reservesFlora=(d,z)=>sites.some(p=>!p[5]&&Math.abs(p[0]-z)<1.38&&Math.abs(p[1]-d)<1.3);function decodeFlora(buffer){if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<14e3||buffer.byteLength>62e4)throw Error("YLF1 bounds");let data=new DataView(buffer);if(data.getUint32(0)!==1498170929||data.getUint16(4,!0)!==18||data.getUint16(6,!0)!==12)throw Error("YLF1 header");let variants=[],at=8;for(let i=0;i<12;i++){if(at+8>data.byteLength||data.getUint8(at)!==Math.floor(i/2)||data.getUint8(at+1)!==i%2)throw Error("YLF1 order");let n=data.getUint16(at+2,!0),len2=data.getUint32(at+4,!0);if(at+=8,n<40||n>14e3||len2<90||len2%3||len2>3e4||at+n*18+len2*2>data.byteLength)throw Error("YLF1 counts");let vertices=new Float32Array(n*SHAPE_STRIDE),indices=new Uint32Array(len2),radius=0,minY=1/0,maxY=-1/0,leaves2=0;for(let j=0;j<n;j++,at+=18){let k=j*SHAPE_STRIDE,x=data.getInt16(at,!0)*.001,y=data.getInt16(at+2,!0)*.001,z=data.getInt16(at+4,!0)*.001,norm9=[data.getInt16(at+6,!0),data.getInt16(at+8,!0),data.getInt16(at+10,!0)],fine=Math.hypot(...norm9),kind=data.getUint8(at+16);if(kind!==50&&kind!==51||Math.hypot(x,z)>1.5||y<-.22||y>2.25||fine<28400||fine>37100)throw Error("YLF1 vertex limits");radius=Math.max(radius,Math.hypot(x,z)),minY=Math.min(minY,y),maxY=Math.max(maxY,y),kind===50&&leaves2++,vertices[k]=x,vertices[k+1]=y,vertices[k+2]=z,vertices[k+3]=norm9[0]/fine,vertices[k+4]=norm9[1]/fine,vertices[k+5]=norm9[2]/fine,vertices[k+6]=kind,vertices[k+7]=data.getUint8(at+17)*1.28/255,vertices[k+8]=data.getUint16(at+12,!0)/65535,vertices[k+9]=data.getUint16(at+14,!0)/65535}for(let j=0;j<len2;j++,at+=2){let a=data.getUint16(at,!0);if(a>=n)throw Error("YLF1 index");indices[j]=a}if(leaves2<35||n-leaves2<8||minY>.017||maxY<.19)throw Error("YLF1 botanical profile");variants.push({vertices,indices,radius,minY,maxY})}if(at!==data.byteLength)throw Error("YLF1 trailing data");return variants}async function loadFlora(){try{let r=await fetch(new URL("./flora/understory.ylf?v=1",import.meta.url));if(r.ok)return decodeFlora(await r.arrayBuffer())}catch{}return null}function rockSurface(hero,x,z){if(!hero)return NaN;let v=hero.vertices,f4=hero.indices,highest=-1/0;for(let i=0;i<f4.length;i+=3){let a=f4[i]*10,b=f4[i+1]*10,c=f4[i+2]*10;if(v[a+6]===42)continue;let ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2],det=ux*vz-uz*vx;if(Math.abs(det)<1e-6)continue;let px=x-v[a],pz=z-v[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det;s>=0&&t>=0&&s+t<=1&&(highest=Math.max(highest,v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1])))}return highest}function placement(variants,{z,d,model,mult,phase:phase2,rock:rock2=!1,seat=null},coarse,ground,hero){let x0=path(z)+d,z0=z,g0=ground(x0,z0),g=seat??(rock2?rockSurface(hero,x0,z0):g0);if(!Number.isFinite(g)||rock2&&g<g0+.12)return null;let mesh=variants[2*model+(coarse?1:0)];if(!mesh)return null;let maxSlope=.81+.4*Math.abs(path(z+.4)-path(z-.4)),radius=Math.max(.27,mesh.radius),scale2=Math.min(mult,Math.max(.3,(Math.abs(d)-limit(z)-.26)/(radius*maxSlope))),base=g-(rock2?.038:.013);return{mesh,x0,z0,scale:scale2,phase:phase2,base,stem:base+mesh.minY*scale2,g}}function packPlants(points){let vertices=new Float32Array(points.reduce((n,p2)=>n+p2.mesh.vertices.length,0)),indices=new Uint32Array(points.reduce((n,p2)=>n+p2.mesh.indices.length,0)),anchors2=[],p=0,j=0;for(let{mesh,x0,z0,base,phase:phase2,scale:scale2,stem,g}of points){let c=Math.cos(phase2),s=Math.sin(phase2),v=mesh.vertices,node=p/10;anchors2.push({x:x0,z:z0,support:g,foot:stem});for(let i=0;i<v.length;i+=10){let xx=x0+(v[i]*c-v[i+2]*s)*scale2,zz=z0+(v[i]*s+v[i+2]*c)*scale2,yy=base+v[i+1]*scale2,side2=xx-path(zz),safe=limit(zz)+.225;vertices[p++]=Math.abs(side2)>safe?xx:path(zz)+Math.sign(x0-path(z0))*safe,vertices[p++]=yy,vertices[p++]=zz,vertices[p++]=v[i+3]*c-v[i+5]*s,vertices[p++]=v[i+4],vertices[p++]=v[i+3]*s+v[i+5]*c,vertices[p++]=v[i+6],vertices[p++]=v[i+7],vertices[p++]=v[i+8],vertices[p++]=v[i+9]}for(let t of mesh.indices)indices[j++]=node+t}return{vertices,indices,anchors:anchors2}}function packFloraTile(variants,id,coarse,ground,hero){let here=sites.filter(s=>Math.floor(s[0]/FLORA_SPAN)===id),points=[];for(let[z,d,model,mult,phase2,rock2]of here){let p=placement(variants,{z,d,model,mult,phase:phase2,rock:rock2},coarse,ground,hero);p&&points.push(p)}return packPlants(points)}var bedding=z=>z>21&&z<48||z>120&&z<148||z>264&&z<330;function packBeddedFlora(variants,[x,y,z],scale2,seed2,shrub,ground,seat=null){let d=x-path(z);if(!bedding(z)||Math.abs(d)>4.3||Math.abs(d)<1.17||Math.abs(y-(seat??ground(x,z)))>.16)return null;let dice=Math.abs(Math.sin(seed2+.171*x+z*.397)),model=shrub?2:dice<.3?4:dice<.64?0:1,p=placement(variants,{z,d,model,mult:Math.min(1.5,scale2*1.29),phase:seed2,seat},!0,ground);return p&&packPlants([p])}var{min:min27,max:max24,sin:sin36,cos:cos36,hypot:hypot32}=Math,smooth7=(a,b,v)=>{let t=min27(1,max24(0,(v-a)/(b-a)));return t*t*(3-2*t)},isRoundHiryuWetStone=(x,z)=>x>-2.52&&x<-2.23&&z>33.19&&z<33.32;function shapeHiryuCap(mesh,first,[cx,,cz],level,tall){let V2=mesh.v;for(let i=first*10;i<mesh.n*10;i+=10){let x=V2[i],y=V2[i+1],z=V2[i+2],dry2=y-level(x,z)-.063;if(dry2<=0)continue;let u2=x-cx,w=z-cz,influence=smooth7(0,tall?.22:.31,dry2),crown=.48+.52*sin36(u2*4.78+w*3.44+.74),shrink=tall?.074+.06*crown:.23+.104*crown;V2[i]=x+influence*(-u2*shrink+(tall?.083:.045)*min27(1,dry2*3.2)),V2[i+1]=y-dry2*influence*(tall?.6+.13*crown:.33+.29*crown),V2[i+2]=z+influence*(-w*shrink+.045*min27(1,dry2*3)*cos36(u2*4));let nx=V2[i+3]+.14*u2*influence,ny=V2[i+4]*(1+(tall?.43:.32)*influence),nz=V2[i+5]+.13*w*influence,l=hypot32(nx,ny,nz)||1;V2[i+3]=nx/l,V2[i+4]=ny/l,V2[i+5]=nz/l,V2[i+6]===26&&(V2[i+7]*=1-.22*influence),!tall&&V2[i+6]===1&&(V2[i+7]*=1+.08*influence)}}var{sin:sin37,cos:cos37,max:max25,min:min28,hypot:hypot33}=Math,heightCap=.158,topKind=29,endKind=80,sideKind=3,timberStations=Object.freeze([[157.51,-.13,1.35,.223,.14],[158,.1,1.46,.206,.17],[158.48,-.19,1.68,.253,.1],[158.91,.07,1.61,.182,-.14],[159.3,-.1,1.72,.23,-.11],[159.66,.15,1.54,.156,.05],[160.01,0,1.64,.212,.12],[160.35,-.12,1.74,.201,.19],[160.72,.14,1.66,.181,.07],[161.02,-.13,1.71,.217,-.12],[161.39,.039,1.39,.226,-.06],[161.76,-.09,1.61,.171,.05],[162.07,.043,1.55,.224,.1],[162.38,-.063,1.42,.187,-.15],[162.74,.01,1.34,.201,-.09],[163.12,-.15,1.31,.193,.07],[163.62,.01,1.46,.179,.06],[164.02,-.03,1.31,.165,-.08]].map(Object.freeze));function onKuguriTimber(z,x,path2){if(z<157.1||z>164.38)return!1;for(let[at,d,w,depth,a]of timberStations){let dz=z-at;if(Math.abs(dz)>.28)continue;let dx=x-path2(at)-d,c=cos37(a),s=sin37(a),u2=dx*c+dz*s,v=-dx*s+dz*c;if(Math.abs(u2)<w*.452&&Math.abs(v)<depth*.436)return!0}return!1}var protectsCedarFooting=z=>z>=158.68&&z<=163.15,subtract=(a,b)=>a.map((x,i)=>x-b[i]),norm5=(a,b)=>{let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],h=hypot33(...n)||1;return n.map(x=>x/h)};function rootedBoard(m,station,{path:path2,floor:floor2,groundY:groundY2}){let[z,d,width,depth,angle]=station,x=path2(z)+d,c=cos37(angle),s=sin37(angle),coarse=.5+.5*sin37(z*.791),ringValues=[[.81,-.139],[.97,-.101],[.99,-.052],[.85,-.009],[.48,.012],[-.49,.014],[-.85,-.006],[-1,-.051],[-.93,-.129]],segments=[-.5,-.422,-.217,.054,.26,.433,.5],rows4=[];for(let u2 of segments){let row=[],q=u2+.5,edge=.5+.5*sin37(u2*9.3+z*9.6),swell=.86+.24*edge;for(let k=0;k<ringValues.length;k++){let[r,v]=ringValues[k],cv=depth*.5*r*swell+.014*cos37(z*16+u2*15.7+r*6.8),Rz=z+u2*width*s+cv*c,X2=x+u2*width*c-cv*s,soil=groundY2(X2,Rz),edgeDrop=.082*(1-Math.pow(sin37(q*Math.PI),.37)),centreZ=z+u2*width*s,centreX=x+u2*width*c,track=groundY2(centreX,centreZ)+(floor2(Rz)-floor2(centreZ)),wornGrade=.68*soil+.32*track,atop=min28(floor2(Rz)+heightCap,min28(soil+.095,wornGrade+.058+.014*sin37(u2*11.8+z*7.3)-edgeDrop)),split=.007*sin37(u2*12.1+z*11.34+k*.58)*(1-.26*coarse),Y=atop+v+split;row.push([X2,Y,Rz])}rows4.push(row)}let N2=ringValues.length,plankShade=.79+.16*sin37(z*7.31),normalAt=(i,j)=>{let u0=rows4[max25(0,i-1)][j],u1=rows4[min28(rows4.length-1,i+1)][j],r0=rows4[i][(j+1)%N2],r1=rows4[i][(j+N2-1)%N2];return norm5(subtract(r1,r0),subtract(u1,u0))};for(let i=1;i<rows4.length;i++)for(let j=0;j<N2;j++){let k=(j+1)%N2,a=rows4[i-1],b=rows4[i],A2=a[k],B=a[j],C3=b[j],D=b[k],n=norm5(subtract(B,A2),subtract(D,A2)),top=j>=2&&j<=6,mark=(q,ii,jj)=>m.point(q,top?normalAt(ii,jj):n,top?topKind:sideKind,plankShade*(top?.94+.07*sin37(segments[ii]*5.4+z*6.2):.81),segments[ii]+.5,jj/N2);m.cell(mark(A2,i-1,k),mark(B,i-1,j),mark(C3,i,j),mark(D,i,k))}for(let i of[0,rows4.length-1]){let row=rows4[i],i0=i===0?-1:1,rev=i===0?row:[...row].reverse(),p=row.reduce((t,q)=>t.map((a,j)=>a+q[j]/N2),[0,0,0]),N0=[i0*c,0,i0*s],uv=q=>[.5+((q[2]-p[2])*c-(q[0]-p[0])*s)/depth,min28(1,max25(0,.5+(q[1]-p[1])/.16))],m0=m.point(p,N0,endKind,plankShade*.91,.5,.5);for(let k=0;k<N2;k++){let A2=rev[k],B=rev[(k+1)%N2];m.tri(m0,m.point(A2,N0,endKind,plankShade*.87,...uv(A2)),m.point(B,N0,endKind,plankShade*.87,...uv(B)))}}}function packKuguriTimbers(m,base,span,env){if(base+span<157||base>166)return;for(let s of timberStations)s[0]>=base&&s[0]<base+span&&rootedBoard(m,s,env);let{path:path2,groundY:groundY2}=env;for(let[z,d,r,a]of[[157.68,-.74,.36,-.1],[159.7,1.02,.26,.34],[161.63,-1.17,.3,-.63],[162.9,.97,.36,.68],[164.32,-.7,.29,.82]]){if(z<base||z>=base+span)continue;let x=path2(z)+d,R=t=>[x+t*cos37(a),0,z+t*sin37(a)],P=[-.55,-.2,.17,.56].map(t=>{let q=R(t*r*2.6);return q[1]=groundY2(q[0],q[2])-.087+.013*sin37(t*5.3),q});m.tube(P,[.09,.1,.074,.008],sideKind,7,.76,0,z*.41)}}var{sin:sin38,cos:cos38,min:min29,max:max26,hypot:hypot34}=Math,range=x=>min29(1,max26(0,x)),subtract2=(a,b)=>a.map((v,i)=>v-b[i]),normal4=(a,b)=>{let n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],s=hypot34(...n)||1;return n.map(v=>v/s)},boardwalkAt=z=>z>=-5&&z<17||z>=55&&z<=89;function plank(m,{x,y,z,w,d,shade,bend:bend2,span}){let run=[-.5,-.33,.01,.295,.5],high=u2=>y+.004*sin38(z*28.11)+(.5+u2)*bend2+.007*cos38(u2*5.1+z*8.8),J=(u2,q)=>.005*sin38(z*17.1+u2*13.8+q*7)+.003*cos38(z*31.4+u2*8.4-q*9),rings2=run.map((u2,k)=>{let X2=x+u2*w,Z=z+.014*sin38(z*9.5)*u2,H=high(u2),edge=k===0||k===4,a=Z-d*.5+J(u2,-1),c=Z+d*.5+J(u2,1),p=(dy,q)=>[X2,H+dy,q];return[p(-.11,a+.008),p(-.11,c-.008),p(-.086,c),p(-.013,c),p(0,c-.013-(edge?.005:0)),p(0,a+.013+(edge?.006:0)),p(-.013,a),p(-.086,a)]});for(let i=1;i<rings2.length;i++)for(let j=0;j<8;j++){let k=(j+1)%8,a=rings2[i-1],b2=rings2[i],A2=a[k],B=a[j],C3=b2[j],D=b2[k],n=normal4(subtract2(B,A2),subtract2(D,A2)),ink=shade*[.62,.68,.79,.92,1,.87,.73,.65][j],v=[A2,B,C3,D].map(p=>m.point(p,n,29,ink,range(.5+(p[0]-x)/w),range(.5+(p[2]-z)/d)));m.cell(...v)}for(let i of[0,rings2.length-1]){let ring2=rings2[i],cap=i===0?ring2:[...ring2].reverse(),middle=[cap[0][0],(cap[0][1]+cap[4][1])*.5,z],h=high(run[i]),n=[i===0?-1:1,0,0],lo=min29(...cap.map(p=>p[2])),hi=max26(...cap.map(p=>p[2])),mark=p=>m.point(p,n,80,shade*.81,range((p[2]-lo)/(hi-lo)),range((p[1]-h+.11)/.11));for(let k=0;k<cap.length;k++){let a=cap[k],b2=cap[(k+1)%cap.length];m.tri(mark(middle),mark(a),mark(b2))}}if(Math.round((z+2)*4)%3===0)for(let v of[-1,1]){let u2=v*(span?.42:.4),xx=x+u2*w+.011*sin38(z*21+v),zz=z+.043*sin38(z*13.9+v*4);m.box([xx,high(u2)-.001,zz],.025,.009,.021,22,.6+.12*sin38(z*17.11))}}function approachZ(z){return z>=50&&z<55||z>89&&z<95}var{abs:abs31,pow,max:max27,min:min30,hypot:hypot35,sin:sin39,cos:cos39}=Math;var clamp4=(x,a,b)=>min30(b,max27(a,x)),unit13=(x,y,z)=>{let h=hypot35(x,y,z)||1;return[x/h,y/h,z/h]};function curve4(points,t){let u2=clamp4(t,0,1)*(points.length-1),i=Math.min(points.length-2,Math.floor(u2)),a=u2-i,A2=points[max27(0,i-1)],B=points[i],C3=points[i+1],D=points[min30(points.length-1,i+2)];return B.map((v,k)=>.5*(2*v+(-A2[k]+C3[k])*a+(2*A2[k]-5*v+4*C3[k]-D[k])*a*a+(-A2[k]+3*v-3*C3[k]+D[k])*a*a*a))}function ridgeCedarRib(points,radius,{path:path2,limit:limit3,groundY:groundY2}){let result=[],seed2=points[0][0]*6.23+points[0][2]*.71;for(let i=0;i<=24;i++){let t=i/24,p=curve4(points,t),a=curve4(points,t-.022),b=curve4(points,t+.022),T=unit13(b[0]-a[0],0,b[2]-a[2]),crownSoil=groundY2(p[0],p[2]),rise2=max27(0,p[1]-crownSoil),width0=radius*(.47*(1-t)**.86+.052)*(1+.09*sin39(t*14+seed2)),fade=clamp4((1-t)/.24,0,1),top=min30(rise2+.25*radius*(1-t),radius*(2.27*pow(1-t,2.6)+.1))*fade,line2=[];for(let k=0;k<=10;k++){let u2=2*k/10-1,v=u2*width0*(1+.09*cos39(seed2+t*7.1+u2*5.2)),z=p[2]-T[0]*v,center=path2(z),edge=limit3(z)+.246,raw=p[0]+T[2]*v,x=abs31(raw-center)<edge?center+edge*(p[0]>path2(p[2])?1:-1):raw,soil=groundY2(x,z),relief=pow(max27(0,1-abs31(u2+.084*sin39(t*7.1+seed2)*(1-abs31(u2)))),1.13+.49*t),d=abs31(x-path2(z))-limit3(z),space=clamp4((d-.246)/.22,0,1),grain=.94+.077*sin39(u2*14.9+seed2)+.033*cos39(t*46+u2*14);line2.push([x,soil-.062+top*relief*space*grain,z])}result.push(line2)}return result}function packRidgeCedarRoot(m,points,radius,env,shade){let rows4=ridgeCedarRib(points,radius,env),last2=rows4.length-1,L=rows4[0].length;for(let i=0;i<rows4.length;i++)for(let j=0;j<L;j++){let p=rows4[i][j],a=rows4[i][min30(L-1,j+1)],b=rows4[i][max27(0,j-1)],c=rows4[min30(last2,i+1)][j],d=rows4[max27(0,i-1)][j],x=c[0]-d[0],y=c[1]-d[1],z=c[2]-d[2],u2=a[0]-b[0],v=a[1]-b[1],w=a[2]-b[2],n=unit13(y*w-z*v,z*u2-x*w,x*v-y*u2);n[1]<0&&(n=n.map(q=>-q));let h=m.point(p,n,31,shade*(.84+.09*cos39(j*.59+i*.24)),-.99+.087*j,i*.129);i&&j&&m.cell(h-L-1,h-1,h,h-L)}}var{sin:sin40,cos:cos40,min:min31}=Math,TAU14=2*Math.PI,HEIGHTS=[1,.49,-.11],ENDGRAIN=80,LOG=14,IRON=22;function entryRailEnd(z,side2,{path:path2,floor:floor2,groundY:groundY2}){let x=path2(z)+side2*.86,y=floor2(z);return{postFoot:[x,min31(y-.37,groundY2(x,z)-.225),z],postTop:[x,y+1.105,z],beamCenters:HEIGHTS.map(h=>[x,y+h,z]),outersign:Math.sign(z)}}function entryRailCap(m,p,n,r,sides2,shade){let top=Math.abs(n[1])>.5,mark=(p2,u2,v)=>m.point(p2,n,ENDGRAIN,shade,u2,v),center=mark(p,.5,.5),edge=[];for(let i=0;i<sides2;i++){let angle=i*TAU14/sides2,u2=cos40(angle),v=sin40(angle),pt=top?[p[0]+r*u2,p[1],p[2]-r*v*n[1]]:[p[0]+r*u2,p[1]+r*v*n[2],p[2]];edge.push(mark(pt,.5+.5*u2,.5+.5*v))}for(let i=0;i<sides2;i++)m.tri(center,edge[i],edge[(i+1)%sides2])}function packEntryEnd(m,z,side2,env){let{postFoot,postTop,beamCenters,outersign}=entryRailEnd(z,side2,env);m.tube([postFoot,[postFoot[0],postTop[1]-.024,z],postTop],[.125,.115,.106],LOG,12,.79,0,z*.761+side2,!0),entryRailCap(m,postTop,[0,1,0],.104,12,.72);for(let i=0;i<beamCenters.length;i++){let[x,y]=beamCenters[i],cent=[x,y,z+outersign*.19],r=i===2?.12:.074,end=[x,y,z-outersign*.014];m.tube([end,cent],[r,r],3,7,.78,0,z*.761+side2),entryRailCap(m,cent,[0,0,outersign],r*.995,7,.78)}}function packEntryRailCoupling(m,p,side2){for(let h of HEIGHTS.slice(0,2)){let[x,y,z]=p;m.box([x-side2*.075,y+h-.012,z+.007],.032,.025,.025,IRON,.53)}}var norm6=v=>{let k=Math.hypot(...v)||1;return v.map(x=>x/k)},delta=(a,b)=>a.map((v,i)=>v-b[i]),cross13=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],BEAM=81;function entryBeamRing(z,h,side2,j,N2,{path:path2,floor:floor2}){let c=at2=>[path2(at2)+side2*.86+.008*sin40(1.13*at2+2.6*side2+h),floor2(at2)+h+.009*sin40(.72*at2+h*3.9),at2],p=c(z),T=norm6(delta(c(z+.065),c(z-.065))),U=norm6(cross13([0,1,0],T)),V2=norm6(cross13(T,U)),t=j*TAU14/N2,ca=cos40(t),sa=sin40(t),n=U.map((x,i)=>x*ca+V2[i]*sa),cut=z-.145*ca-.04*sa+(side2<0?0:2)+(h<.8?2:0),scarf=Math.exp(-Math.pow((cut-4*Math.round(cut/4))/.063,2)),radius=(h<0?.12:.074)*(1+.085*sin40(t*3+.29*z+h)+.055*cos40(t*5-.39*z)-.076*scarf);return[p.map((x,i)=>x+radius*n[i]),n,.79+.12*sin40(.51*z+t*.72+h*2.1)+.035*cos40(z*2.41+3*t),scarf]}function packEntryBeam(m,z,h,side2,terrain2){for(let i=0;i<=2;i++){let at=z+i*.5;for(let j=0;j<=9;j++){let[p,n,shade]=entryBeamRing(at,h,side2,j%9,9,terrain2),k=m.point(p,n,BEAM,shade,j/9,at+(side2<0?0:2)+(h<.8?2:0));i&&j&&m.cell(k-10-1,k-10,k,k-1)}}}function packEntryPost(m,p,groundY2,phase2){let[x,y,z]=p,top=[x,y+1.07,z],foot=[x,min31(y-.29,groundY2(x,z)-.22),z],sides2=10;m.tube([foot,[x,y+.11,z],[x,y+.89,z],top],[.092,.077,.073,.071],LOG,sides2,.79,0,phase2,!0);let at=m.n-sides2-1,center=m.point(top,[0,1,0],ENDGRAIN,.83,.5,.5),rim=[];for(let j=0;j<sides2;j++){let a=(at+j)*10,p2=Array.from(m.v.subarray(a,a+3));rim.push(m.point(p2,[0,1,0],ENDGRAIN,.82,.5+(p2[0]-x)*5.3,.5+(p2[2]-z)*5.3))}for(let j=0;j<sides2;j++)m.tri(center,rim[j],rim[(j+1)%sides2])}var rise=z=>1.24+2.4*((z-72)/15)**2,up=([x,y,z],by)=>[x,y+by,z],line=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);function footing(m,x,z,width,depth,top,groundY2,light2){let bottom=top-.21;for(let u2 of[-.5,0,.5])for(let v of[-.5,0,.5])bottom=Math.min(bottom,groundY2(x+u2*width,z+v*depth)-.21);m.box([x,(top+bottom)*.5,z],width,top-bottom,depth,60,light2)}function tower(m,p,side2,{path:path2,groundY:groundY2},phase2){let[x,y,z]=p,a=x+side2*.17,cap=y+3.85,base=y-1.24,rot=z*.239+side2*.38;footing(m,a,z,.502,.6,base+.15,groundY2,.8),m.tube([base+.106,base+.177,base+.26,y+.25,y+2.54,y+3.72,cap,cap+.018].map(h=>[a,h,z]),[.245,.236,.157,.143,.139,.128,.123,.026],59,18,.95,0,rot);for(let dx of[-.175,.175])for(let dz of[-.156,.156]){let q=[a+dx,base+.194,z+dz];m.box(q,.04,.038,.047,22,.93),m.tube([up(q,-.066),up(q,.031)],[.013,.012],59,6,.91,0,rot)}if(side2<0){m.box([path2(z),y+3.55,z],1.77,.187,.105,59,.81);for(let h of[3.437,3.661])m.box([path2(z),y+h,z],1.83,.045,.261,59,.95);for(let s of[-1,1]){m.box([path2(z)+s*.827,y+3.55,z],.057,.258,.267,59,.91);for(let h of[3.469,3.625])m.box([path2(z)+s*.802,y+h,z-.099],.043,.063,.065,22,.87)}}let saddle=up(p,rise(z));m.box(saddle,.213,.175,.35,59,.95),m.box(up(saddle,.089),.185,.05,.329,59,1.01),m.box([a-side2*.062,saddle[1]-.051,z],.242,.14,.188,59,.88);let close2=z===57,bank=close2?side2<0?51.63:51.77:side2<0?92.14:92.19,d=close2?side2<0?-1.212:1.67:side2<0?-1.58:1.19,xx=path2(bank)+d,top=groundY2(xx,bank)+.14;footing(m,xx,bank,.49,.65,top,groundY2,.82);let socket=[xx,top+.074,bank];m.box([xx,top+.012,bank],.307,.055,.36,59,.91),m.box(socket,.202,.174,.266,59,.89);let stay=t=>up(line(saddle,socket,t),-.12*t*(1-t));m.tube([0,.24,.53,.78,1].map(stay),[.039,.038,.039,.038,.037],7,10,.93,0,phase2),m.tube([.903,.923,.985,1.016].map(stay),[.041,.052,.054,.044],22,10,.92,0,0);for(let dx of[-.117,.117])for(let dz of[-.128,.128])m.box([xx+dx,top+.044,bank+dz],.042,.041,.041,22,1.04)}function handlineClip(m,p,side2,h){let at=(dx,dy,dz)=>[p[0]+side2*dx,p[1]+h+dy,p[2]+dz],tone2=.71+.065*Math.sin(p[2]*1.63+side2*.62+h);m.tube([at(0,0,-.062),at(0,0,-.036),at(0,0,.034),at(0,0,.062)],[.022,.038,.037,.022],59,8,tone2,0,.2),m.box(at(.02,-.015,0),.043,.05,.062,59,tone2*.87),m.tube([at(.019,-.019,0),at(.041,-.019,0),at(.048,-.019,0),at(.05,-.019,0)],[.012,.016,.015,.001],22,6,tone2*.9,0,0)}function bridgeStation(m,z,env){let{path:path2,floor:floor2}=env,phase2=()=>m.R()*11;for(let side2 of[-1,1]){let rail=at=>[path2(at)+side2*.675,floor2(at),at],p=rail(z),cableAt=at=>up(rail(at),rise(at)),foot=up(p,-.226);m.tube([foot,up(p,1.056)],[.026,.024],22,7,.94,0,phase2()),m.box(up(p,-.13),.141,.229,.112,22,.82);for(let h of[1,.49,-.11]){let seed2=phase2();if(z>=89)continue;let end=rail(z+1);if(h<0)m.tube([up(p,h),up(end,h)],[.121,.121],3,7,.98,0,seed2);else{let t=.5+.09*Math.sin(z*.69+side2*.38+h),fall=.015+.014*(.5+.5*Math.sin(z*.52+side2));m.tube([up(p,h),up(line(p,end,t),h-fall),up(end,h)],[.022,.022,.022],7,10,.98,0,side2*.275+h*.62)}}if(z>55&&z<89)for(let h of[1,.49])handlineClip(m,p,side2,h);if(z===55||z===89)for(let h of[1,.49])m.box(up(p,h),.087,.084,.114,22,.93);if(z>=57&&z<87){let crown=cableAt(z),span=[crown,cableAt(z+.5),cableAt(z+1)];phase2(),m.tube(span,[.0365,.0365,.0365],7,12,.99,0,side2*.446),m.tube([foot,crown],[.011,.01],7,6,.91,0,phase2()),z>57&&(m.tube([-.062,-.041,.041,.062].map(d=>cableAt(z+d)),[.0365,.048,.048,.0365],22,10,.87,0,0),m.box(up(crown,-.048),.048,.045,.059,22,.88))}(z===57||z===87)&&tower(m,p,side2,env,phase2())}}function approachRail(m,z,env){let{path:path2,floor:floor2,groundY:groundY2}=env,near2=z<57,edge=q=>near2?.675+.33*(55-q)/4:.675+.2*(q-89)/4;for(let s of[-1,1]){let at=q=>[path2(q)+s*edge(q),floor2(q),q],p=at(z),end=at(z+1),seed2=z*.773+s*.29;if(z!==89){let anchor=[p[0],Math.min(p[1]-.21,groundY2(p[0],p[2])-.179),p[2]];m.tube([anchor,up(p,-.08),up(p,1.07),up(p,1.092)],[.083,.073,.07,.045],3,10,.81,0,seed2)}for(let h of[.49,1])m.tube([up(p,h),up(line(p,end,.51),h-.017),up(end,h)],[.049,.048,.046],3,8,.88,0,seed2)}}var SPAN=24,DETAIL_SPAN=10,STRIDE5=10,wetFace=kind=>kind===4||kind===24||kind===27||kind===75;function packLayers(vertices,indices){let opaque=0;for(let i=0;i<indices.length;i+=3)wetFace(vertices[indices[i]*STRIDE5+6])||(opaque+=3);if(opaque===indices.length)return{ordered:indices,opaque};let ordered=new Uint32Array(indices.length),a=0,b=opaque;for(let i=0;i<indices.length;i+=3){let j=indices[i],k=indices[i+1],l=indices[i+2];wetFace(vertices[j*STRIDE5+6])?(ordered[b++]=j,ordered[b++]=k,ordered[b++]=l):(ordered[a++]=j,ordered[a++]=k,ordered[a++]=l)}return{ordered,opaque}}var{sin:sin41,cos:cos41,abs:abs32,pow:pow2,max:max28,min:min32,hypot:hypot36,PI:PI20}=Math,TAU15=2*PI20,SOIL=0,ROCK3=1,BARK2=2,WOOD4=3,WATER=4,FERN2=5,LEAF5=6,CABLE=7,STEP=8,RIDGE=9,GRANITE2=10;var BUSH=13,LOG2=14;var SIGN=16;var MOSS2=18,FROND=19,PEBBLE=20,DRY_LEAF=21,FIXING=22,TALUS=23,FALL2=24,NEEDLE2=25,WET_STONE2=26,FOAM2=27;var BED=30,ROOT=31,SPLINTER=32,CROWN=33,ANBO=34,SCREE=35,LEDGE=36,SNAG2=37,OLD_CEDAR=38,BROADLEAF=40,GRAVEL=52,up2=[0,1,0],across=[1,0,0];function random(seed2){return()=>(seed2=Math.imul(1664525,seed2)+1013904223>>>0,seed2/4294967296)}var unit14=(x,y,z)=>{let n=hypot36(x,y,z)||1;return[x/n,y/n,z/n]},cross14=(a,b)=>unit14(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]),sub10=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],shift3=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz],ring=(p,a,r,h)=>shift3(p,r*cos41(a),h,r*sin41(a)),Mesh=class _Mesh{constructor(seed2,capacity=48e3){this.R=random(seed2),this.v=new Float32Array(capacity*STRIDE5),this.f=new Uint32Array(capacity*5),this.n=this.m=0,this.planted=0}point([x,y,z],normal5,kind,light2,u2=0,v=0){let i=this.n*STRIDE5;if(i>=this.v.length){let a=new Float32Array(i*2);a.set(this.v),this.v=a}let data=this.v;return data[i++]=x,data[i++]=y,data[i++]=z,data[i++]=normal5[0],data[i++]=normal5[1],data[i++]=normal5[2],data[i++]=kind,data[i++]=light2,data[i++]=u2,data[i]=v,this.n++}cell(a,b,c,d){if(this.m+6>this.f.length){let f4=new Uint32Array(this.f.length*2);f4.set(this.f),this.f=f4}let t=this.f;t[this.m++]=a,t[this.m++]=b,t[this.m++]=d,t[this.m++]=b,t[this.m++]=c,t[this.m++]=d}tri(a,b,c){if(this.m+3>this.f.length){let f4=new Uint32Array(this.f.length*2);f4.set(this.f),this.f=f4}this.f[this.m++]=a,this.f[this.m++]=b,this.f[this.m++]=c}rect(a,b,c,d,kind,l=1,U=1,V2=1){let N2=cross14(sub10(b,a),sub10(d,a)),i=this.n;this.point(a,N2,kind,l,0,0),this.point(b,N2,kind,l,U,0),this.point(c,N2,kind,l,U,V2),this.point(d,N2,kind,l,0,V2),this.cell(i,i+1,i+2,i+3)}box([x,y,z],width,height,depth,kind,l=1,skew=0){let a=[x-width/2,y-height/2,z-depth/2],b=shift3(a,0,0,depth),c=shift3(b,width,skew,0),d=shift3(a,width,skew,0),[e,f4,g,h]=[a,b,c,d].map(p=>shift3(p,0,height,0));this.rect(e,f4,g,h,kind,l,depth,width),this.rect(a,d,c,b,kind,.58*l,width,depth),this.rect(a,e,h,d,kind,.78*l,height,width),this.rect(b,c,g,f4,kind,.82*l,width,height),this.rect(a,b,f4,e,kind,.83*l,depth,height),this.rect(d,h,g,c,kind,.75*l,height,depth)}tube(points,radii,kind,sides2=6,shade=1,colony=0,phase2,rooted=!1){let axis,run=0,offset=phase2??this.R()*11,wrap=kind===LOG2||kind===ROOT||kind===CABLE||kind===SNAG2;if(kind===BARK2&&rooted&&!colony&&cedarTrunkSite(points[0][2],abs32(points[0][0]-path(points[0][2])),radii[0],sides2,points.length)){let refined=cedarTrunkRefine(points,radii,sides2,offset);points=refined.points,radii=refined.radii,sides2=refined.sides}let aged=kind===OLD_CEDAR||kind===SNAG2||kind===47,fluted=kind===BARK2||kind===LOG2||kind===ROOT||aged,period=max28(1,Math.round(TAU15*radii[0]*1.25)),ringSize=sides2+(wrap?1:0),woodAge=kind===BARK2&&rooted&&radii[0]>.28&&abs32(points[0][0]-path(points[0][2]))<10.4&&points[0][2]>24&&points[0][2]<425,samples2=[];for(let k=0;k<points.length;k++){let end=points[min32(k+1,points.length-1)],start=points[max28(k-1,0)],tangent=unit14(...sub10(end,start));axis||(axis=abs32(tangent[1])>.88?across:up2);let B=cross14(tangent,axis);axis=cross14(B,tangent),k&&(run+=hypot36(...sub10(points[k],points[k-1])));let base=this.n;for(let i=0;i<ringSize;i++){let j=i%sides2,a=j*TAU15/sides2,ca=cos41(a),sa=sin41(a),n=[0,1,2].map(j2=>axis[j2]*ca+B[j2]*sa),grad=(radii[max28(0,k-1)]-radii[min32(radii.length-1,k+1)])/Math.max(.24,hypot36(...sub10(end,start))),surfaceNormal=unit14(...n.map((v,j2)=>v+tangent[j2]*grad*.7)),groove=fluted?1+(aged?.19:.11)*sin41(j*12.2+offset)*cos41(j*5.3)+(aged?.22:.14)*cos41(j*3.14)/(k+1):1,r=radii[k]*groove*(woodAge?cedarGrowthWarp(j,k,points.length,offset):1),p=shift3(points[k],n[0]*r,n[1]*r,n[2]*r);if(rooted&&k===0&&(p[1]=min32(p[1],groundY(p[0],p[2])-.24)),this.point(p,surfaceNormal,kind,shade*groove*(k||!fluted||colony?1:.57),wrap?offset+period*i/sides2:offset+ca*radii[0],run),colony&&i<sides2&&n[1]>.24&&cos41(j*1.91+k*.8+offset)>-.45&&samples2.push([p,surfaceNormal]),k&&i<sides2){let a2=base+i,b=base+(wrap?i+1:(i+1)%sides2);this.cell(a2-ringSize,b-ringSize,b,a2)}}}if(colony){let r=random(Math.floor(offset*162726));for(let[p,n]of samples2){let size=(.075+.155*r()**1.4)*colony;this.tuft(shift3(p,n[0]*.009,n[1]*.009,n[2]*.009),n,size,.67+.47*r(),Math.floor(r()*92829))}}}rock([x,y,z],rx,ry,rz,kind=ROCK3,shade=1,detail=7,rim=0,seat="ground"){if(seat==="climb-outcrop")return packClimbOutcrop(this,x,z,rx,ry,rz,kind,shade,detail,rim,{groundY,path,limit});let bed=seat==="attached"||kind===FIXING||kind===CROWN?null:groundY(x,z),buried=seat==="outcrop"||seat==="ford-step"?max28(0,y-ry-bed+.065):0,bankFace=seat==="bankface",welded=seat==="arrival-face",fordFace=seat==="ford-face",bankRock=seat==="rockbank"||bankFace||welded||fordFace,gradeSeat=seat==="ground"&&(kind===ROCK3||kind===WET_STONE2)&&rx>.39&&ry>.29&&abs32(x-path(z))>limit(z)+rx*.56+.42&&bed-min32(groundY(x-rx*.75,z),groundY(x+rx*.75,z),groundY(x,z-rz*.72),groundY(x,z+rz*.72))>.23+ry*.29,smallHiryuFace=seat==="ground"&&kind===ROCK3&&rx>.19&&rx<.66&&z>35&&z<50&&x-path(z)<-3.3&&bed>stream(z).h+1.12&&bed-min32(groundY(x-rx*.75,z),groundY(x+rx*.75,z),groundY(x,z-rz*.72),groundY(x,z+rz*.72))>max28(.25,rx*.48);bed!==null&&seat!=="outcrop"&&seat!=="ford-step"&&(y=min32(y,bed+ry*.72-.026));let seed2=this.R()*8,rough=kind===STEP?.14:.21,a0=this.R()*.72-.36,levels=detail>=10?7:detail>=7?5:3,softened=kind===ROCK3&&(seat==="ground"||seat==="rockbank")?mossStoneWeight(x-path(z),z,rx):0,sevenStep=kind===STEP&&seat==="ground"&&sevenStoneWeight(z,rx)>.001&&!wetBank(x-path(z),z,.25),stained=(kind===ROCK3||kind===GRAVEL||kind===PEBBLE)&&seat==="ground"&&rim<.48&&rx>.037&&rx<.61&&z>270&&z<318&&abs32(x-path(z))<4.2&&!wetBank(x-path(z),z,.3),etched=[],rockStart=this.n,rockFirst=this.m;for(let k=0;k<=levels;k++){let angle=(k/levels-.5)*PI20,f4=sin41(angle),width=pow2(max28(cos41(angle),0),.65),base=this.n;for(let i=0;i<detail;i++){let a=TAU15*i/detail+a0,dx=cos41(a),dz=sin41(a),t=width*(1+rough*(.6*sin41(3*a+seed2)+.5*cos41(5*a-seed2)+this.R()-.5)),j=t*(this.R()-.5)*rough,vertical=Math.sign(f4)*pow2(abs32(f4),.69)+j,top=kind===STEP?Math.max(0,vertical-.56)*.6:0,p=[x+rx*t*dx,y+ry*(vertical-top+.13*cos41(seed2)*t*dx)-buried*max28(0,-f4)**1.45,z+rz*t*dz+rx*t*dx*a0];if(seat==="ford-step"){let contour=fordStepContour(...p,{x,y,z,rx,ry,rz,f:f4,t,a,seed:seed2});p[0]=contour[0],p[1]=contour[1],p[2]=contour[2]}if(bankRock){let facet=(.065*cos41(3*a+.49*seed2)+.11*sin41(5*a-.66*seed2))*t;p[0]+=facet*rx*dx,p[2]+=facet*rz*dz,p[1]+=.086*ry*t*sin41(a*2+seed2);let g=groundY(p[0],p[2]);if(f4<-.1?p[1]=min32(p[1],g-.088):f4<.2&&(p[1]=min32(p[1],g+.08+.48*ry*smooth(-.11,.2,f4))),bankFace&&f4>=-.1&&(p[1]=min32(p[1],g+.39+.25*ry*smooth(.01,.81,f4))),fordFace){let ledge2=smooth(-.18,.46,f4)*(.63+.37*cos41(2*a+seed2)**2);p[1]=min32(p[1],g-.125+(.2+.59*ry)*ledge2)}if(welded){let crest=smooth(-.012,.71,f4),width2=(.77+.23*cos41(3*a+.52*seed2))*crest;p[1]=min32(p[1],g-.136+(.278+.23*ry)*width2)}}if(smallHiryuFace){let g=groundY(p[0],p[2]);f4<.1?p[1]=min32(p[1],g-.063):p[1]=min32(p[1],g+.19+.54*ry*smooth(.1,.83,f4))}if(gradeSeat){let g=groundY(p[0],p[2]);if(f4<-.092)p[1]=min32(p[1],g-.115);else if(f4<.46){let q=smooth(-.091,.46,f4);p[1]=mix(min32(p[1],g+.073+ry*.23*q),p[1],q*q)}max28(0,bed-g-.38)>.05&&(p[1]=min32(p[1],g+.32+ry*(.38+.24*max28(0,f4))))}if(softened>.001){let q=seatMossStone(p,[x,y,z],f4,ry,softened,groundY);p[0]=q[0],p[1]=q[1],p[2]=q[2]}if(sevenStep){let q=shapeSevenStone(p,{x,y,z,rx,ry,rz,f:f4,a,seed:seed2},groundY,path,floor);p[0]=q[0],p[1]=q[1],p[2]=q[2]}let n=unit14((width*dx+j)/rx,(f4+j)/ry,(width*dz-j)/rz);if(sevenStep&&(n=sevenStoneNormal(n,seed2,z,rx)),this.point(p,n,kind,shade*(.7+.3*f4)*(stained?soilStainedStone(seed2,f4):1),seed2,f4),rim&&f4>.24&&f4<.99&&sin41(a*3.7+k/2+seed2)>-.38&&etched.push([p,n]),k){let p2=base+i,q=base+(i+1)%detail;this.cell(p2-detail,q-detail,q,p2)}}}if(seat==="ground"&&!rim&&detail<=8&&z>17&&z<425&&abs32(x-path(z))<(z<150?3.78:3.22)&&!wetBank(x-path(z),z,.3)&&(kind===ROCK3&&rx>.28&&rx<1.42||kind===STEP&&rx<.19&&ry<.15)&&refineRockRings(this,rockStart,rockFirst,levels,detail,rx,ry,rz,groundY),kind===ROCK3&&nearMossBoulder(z,x-path(z),rx,detail,rim,seat,wetBank(x-path(z),z,.43))){let cost=levels*detail*6,used=this.mossBoulderTriangles||0;used+cost<=4600&&(subdivideMossBoulder(this,rockStart,rockFirst,levels,detail,rx,ry,rz,groundY),this.mossBoulderTriangles=used+cost)}if(kind===WET_STONE2&&seepRockAllowance(z,x-path(z),rx,detail,seat,rim)&&refineRockRings(this,rockStart,rockFirst,levels,detail,rx,ry,rz,groundY,(xx,y2,zz)=>roundedRillBoulderWeight(zz,y2)),etched.length){let R=random(Math.floor(seed2*723131)^Math.round(x*19837)^Math.round(z*1071));for(let i=0;i<etched.length;i++){if(R()>.76)continue;let[at,n]=etched[i];if(kind===STEP&&abs32(at[0]-path(at[2]))<.61)continue;let size=(.034+R()*.105)*rim*(kind===STEP?.62:1);this.tuft(shift3(at,n[0]*.005,n[1]*.005,n[2]*.005),n,size,shade*.88,Math.floor(R()*12342117),kind===ROCK3||kind===WET_STONE2||kind===STEP||kind===GRANITE2)}}return y}tuft(p,n,scale2,shade,seed2,stony=!1){mossFibrils(this,p,n,scale2,shade,random(seed2),stony)}spray(p,angle,length,width,rise2,kind,shade,bend2=0){let visibleTarget=(this.visibleCanopyCount||0)<6?visibleCanopyTarget(p,angle,length,kind,path,floor):null;if(visibleTarget){let visibleTier=visibleTarget[6]??2,temp=new _Mesh(728131,800),env={path,floor,limit,groundY},needles=kind===NEEDLE2;if((needles?actualCedarCard(temp,p,angle,length,width,rise2,shade,bend2,env,visibleTier===1):actualCardBranches(temp,p,angle,length,width,rise2,shade,bend2,env,visibleTier===1))>=(needles?100:34)&&anchorCanopyBranch(temp,p,visibleTarget[7],length,shade,env)&&temp.m/3<=(needles?2710:2600)){this.append(temp.pack()),this.visibleCanopyCount=(this.visibleCanopyCount||0)+1;return}}if((kind===LEAF5||kind===BROADLEAF)&&this.nativeCardCount!==3&&nearCardSite(p,angle,length,kind,path,floor)){let temp=new _Mesh(72209,500);if(actualCardBranches(temp,p,angle,length,width,rise2,shade,bend2,{path,floor,limit})>=34&&temp.m/3<=2600){this.append(temp.pack()),this.nativeCardCount=(this.nativeCardCount||0)+1;return}}let x=cos41(angle),z=sin41(angle),segments=bend2?3:2,phase2=p[0]*3.5+p[1]*1.55+angle*5.7,tilt=.36*sin41(phase2),dense=(kind===BROADLEAF||kind===NEEDLE2||kind===LEAF5)&&denseCrownSite(p,length,phase2,path,floor),d=abs32(p[0]-path(p[2])),treeFan=(kind===LEAF5||kind===NEEDLE2)&&p[2]>7&&p[2]<431&&d<7.2&&p[1]>floor(p[2])+2.9,landmark=p[2]>151&&p[2]<169||p[2]>236&&p[2]<251,sideBroad=kind===BROADLEAF&&p[2]>343&&p[2]<374&&d>2.9&&d<5.6&&p[1]>floor(p[2])+1.6&&length>1.31,lowNeedle=kind===NEEDLE2&&p[2]>339&&p[2]<401&&d>2.15&&d<7.7&&p[1]>floor(p[2])+.64&&p[1]<floor(p[2])+3.12&&length>.68&&length<1.88&&(p[2]<359||p[2]>372||p[0]-path(p[2])<0||d>5.5)&&sin41(phase2*.71)>-.1,nearFern=kind===FERN2&&d<3.18&&d>1.42&&p[2]>17&&p[2]<425&&length>.64&&p[1]<floor(p[2])+1.85,ravineFold=(kind===NEEDLE2||kind===BROADLEAF)&&p[2]>34&&p[2]<106&&d>8.4&&d<19.4&&p[1]>floor(p[2])+5.5&&length>1.35&&sin41(phase2*.71)>.57,rounded=nearFern||sideBroad||ravineFold||lowNeedle||(treeFan||kind===BROADLEAF)&&landmark&&d<5.9&&p[1]>floor(p[2])+2.9&&length>1.47&&sin41(phase2*.71)>-.12,ravineFan=(kind===NEEDLE2||kind===BROADLEAF||kind===LEAF5)&&p[2]>28&&p[2]<110&&d>7.2&&d<27.4&&p[1]>floor(p[2])+3.2&&length>1.1,close2=rounded||treeFan||ravineFan,drape=dense?length*(.078+.051*cos41(phase2*.56)):nearFern?length*.024:close2?length*(.043+.037*cos41(phase2*.56)):0,roll=dense?.61*sin41(phase2*.89+.71):close2?(ravineFan?.43:lowNeedle?.41:.23)*sin41(phase2*.89+.71):0,camber=ravineFold?width*(.145+.038*cos41(phase2*1.03+.28)):lowNeedle?width*(.103+.044*cos41(phase2*1.03+.28)):nearFern?width*(.055+.027*cos41(phase2*1.03+.28)):rounded?width*(.044+.031*cos41(phase2*1.03+.28)):0,facing=(kind===LEAF5||kind===NEEDLE2||kind===BROADLEAF)&&p[2]>24&&p[2]<432&&d<10&&cos41(phase2*.473+p[2]*.098)>.03?-1:1,pairing=rounded?[-1,0,1]:[-1,1];for(let k=0;k<=segments;k++){let f4=k/segments,sh=sin41(f4*PI20),ch=cos41(f4*PI20),twist=tilt+roll*f4+(dense?.24*sh*sin41(phase2*1.37):0),mid2=shift3(p,x*length*f4,rise2*f4+(bend2-drape)*sh,z*length*f4),slope=rise2+(bend2-drape)*PI20*ch,i=this.n,normal5=rounded?null:close2||dense?unit14(twist*z*length-x*slope,length,-twist*x*length-z*slope):unit14(-x*slope,length,-z*slope),widthAt=width*.5*(.24+.76*sin41(f4*2.98+.13))*(dense?.91+.11*sh*cos41(phase2+f4*8.8):1);for(let s of pairing){let size=close2?1+.14*s*sh*sin41(phase2+.77):1,r=s*widthAt*size,lifted=s===0?camber*sh:0,n=normal5;if(rounded){let a=twist-s*2*camber*sh/Math.max(.09,widthAt*size),d2=slope+(s===0?camber*PI20*ch:0);n=unit14(a*z*length-x*d2,length,-a*x*length-z*d2)}let ink=close2?1+.15*sh*sin41(phase2*.43+s*.8):1;this.point(shift3(mid2,-z*r,twist*r+lifted,x*r),n,kind,shade*(.7+f4*.3)*ink,clusterUV((s*facing+1)*.5,dense),f4)}if(k)for(let j=0;j+1<pairing.length;j++){let d2=i+j,n=pairing.length;this.cell(d2-n,d2-n+1,d2+1,d2)}}}solidAt([x,y,z],start){let top=-1/0;for(let i=start;i<this.m;i+=3){let a=this.f[i]*STRIDE5,b=this.f[i+1]*STRIDE5,c=this.f[i+2]*STRIDE5,v=this.v,k=v[a+6];if(k!==ROCK3&&k!==WET_STONE2&&k!==MOSS2&&k!==ROOT&&k!==LOG2&&k!==45)continue;let ax=v[a],az=v[a+2],ux=v[b]-ax,uz=v[b+2]-az,vx=v[c]-ax,vz=v[c+2]-az,det=ux*vz-uz*vx;if(abs32(det)<5e-6)continue;let s=((x-ax)*vz-(z-az)*vx)/det,t=(ux*(z-az)-uz*(x-ax))/det;if(s>=0&&t>=0&&s+t<=1){let hit=v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1]);hit<y+.19&&(top=max28(top,hit))}}return Number.isFinite(top)?top:null}append({vertices,indices}){let head=this.n,vert=this.n*STRIDE5;if(vert+vertices.length>this.v.length){let v=new Float32Array(Math.max(this.v.length*2,vert+vertices.length));v.set(this.v.subarray(0,vert)),this.v=v}if(this.m+indices.length>this.f.length){let f4=new Uint32Array(Math.max(this.f.length*2,this.m+indices.length));f4.set(this.f.subarray(0,this.m)),this.f=f4}this.v.set(vertices,vert),this.n+=vertices.length/STRIDE5;for(let v of indices)this.f[this.m++]=head+v}pack(){return{vertices:this.v.slice(0,this.n*STRIDE5),indices:this.f.slice(0,this.m)}}},fordZ=134.1;function ford(d){let z=fordZ+1.34*sin41(.206*d)+.133*d+.3*sin41(d*.73),width=1.56+.38*sin41(d*.26+.41)+.1*cos41(d*1.14),h=floor(fordZ)-.605-.056*d+.022*sin41(d*.38);return{z,width,h}}function wetBank(d,z,pad2=0){if(z>262&&z<295&&seepDepth(d,z)>.42-.19*pad2)return!0;if(z>117&&z<152){let f4=ford(d);if(abs32(z-f4.z)<f4.width+pad2)return!0}if(z<123){let f4=stream(z);return f4.extent>.38&&abs32(d-f4.x)<f4.width+pad2}return!1}function bedWetness(d,z){let amount2=.82*seepDepth(d,z);if(z<129){let f4=stream(z),edge=abs32(d-f4.x);amount2=f4.extent*(1-smooth(f4.width-.46,f4.width+.71,edge))}if(z>117&&z<152){let f4=ford(d);amount2=max28(amount2,1-smooth(f4.width-.33,f4.width+.64,abs32(z-f4.z)))}return amount2}function stream(z){let crossing=smooth(48,94,z),x=mix(-4.75,5.9,crossing)+.75*sin41(z*.17-1),gap=band(47,66,78,98,z),width=3.04+gap*5.2+.32*sin41(z*.225),h=floor(z)-1.08-gap*3.5-.23*sin41(z*.36)+.07*sin41(z*1.6),extent=1-smooth(110,133,z);return{x,width,h,extent,gap}}function surface(d,z){let D=abs32(d),h=floor(z),valley=d>0?.83:.55,hill=.47*sin41(z*.31+d*.77)+.21*sin41(z*1.1-d*.63)+.14*cos41(d*2.6+z*1.4),bank=smooth(.95,3.2,D)*(hill+.35+valley*min32(1,max28(0,D-2)*.12)*D*(.5+.36*sin41(z*.147+d*.08))),flat=band(208,215,234,241,z)*smooth(0,1,d)+band(396,410,424,432,z),trail=.048*sin41(d*4.9+z*2.71)+.033*cos41(d*11-z*3.9)-.02,y=h+trail+bank*(1-clamp(flat,0,1));if(z>425&&z<548){let edge2=smooth(.39,1.79,D),climb=scramble(z),hollow=.12*sin41(d*4.4+.27*z)*sin41(z*.97-.61*d),rill=(.047*sin41(z*3.3+d*4.8)+.032*cos41(z*1.73-d*9.4))*(1-edge2),bankRise=(d>0?.47:-.29)*edge2*min32(D,4.22);y+=climb*(hollow*edge2+rill+bankRise*(.54+.46*sin41(z*.172+d*.36)))}if(z<135){let r=stream(z),gorge=1-smooth(r.width-.3,r.width+2.2,abs32(d-r.x)),chasm=max28(gorge*smooth(1,1.95,D),band(55,61,83,89,z)*.93);y=mix(y,r.h-.65+hill*.48,r.extent*chasm),z>82&&z<109&&d>7.4&&(y=ravineTerrace(y,d,z,r)),y-=.43*band(-8,-5,15,18,z)*(1-smooth(1,1.8,D))}if(z>36.4&&z<69.6&&(y=catchment(path(z)+d,d,z,y,stream(36.12).h-.36)),z>117&&z<151){let cut=ford(d),distance=abs32(z-cut.z),ledge2=band(2.15,4.15,15.2,19.6,d),shelf=.37*sin41(d*.81)+.18*cos41(d*2.12),shore=cut.width+1.32+ledge2*(.58+shelf),inWater=1-smooth(cut.width*.68,shore,distance),riverbed=cut.h-.47+.12*sin41(d*2.1+z*.92)+.1*hill;riverbed+=ledge2*(.35*smooth(cut.width*.71,cut.width+.43,distance)+.4*smooth(cut.width+.34,shore,distance)+.1*shelf),y=mix(y,min32(y,riverbed),inWater)}let clearing=band(271,288,311,325,z)*band(1.28,2.4,7.2,10.1,-d);y=mix(y,h+.17*hill-.38,clearing*.81),y=carveSeep(y,d,z);let edge=smooth(535,548,z),brink=1.05-d*d*.104+.18*cos41(d*1.5),drop=max28(0,z-552-brink);y=mix(y,h-.27-.15*D*.17+.09*hill-min32(75,drop*2.52+max28(0,D-3)*1.42),edge);let shoulder=band(544,553,566,579,z)*band(3.55,7.9,17,25,-d),top=h-3.1-(z-552)*.15-max28(0,-d-9)*.44+.49*hill;return y=mix(y,max28(y,top),shoulder*.96),roundFordHorizon(y,d,z,h)}var groundOffsets=[0,.48,.95,1.32,1.7,2.1,2.6,3.2,3.8,4.4,5.1,5.8,6.6,7.4,8.3,9.4,10.7,12.4,14.4,17,20,24,29,36,45],terrainOffsets=groundOffsets.slice(1).reverse().map(d=>-d).concat(groundOffsets),groundRows=base=>base===120?72:48;function groundY(x,z){let base=Math.floor(z/SPAN)*SPAN,step=SPAN/groundRows(base),za=base+Math.floor((z-base)/step)*step,zb=za+step,t=(z-za)/step,ca=path(za),cb=path(zb),d=x-mix(ca,cb,t),a=terrainOffsets;if(d<=a[0]||d>=a.at(-1))return surface(x-path(z),z);let l=0,h=a.length-1;for(;h-l>1;){let k=l+h>>1;d<a[k]?h=k:l=k}let q=(d-a[l])/(a[h]-a[l]),b=surface(a[h],za),e=surface(a[l],zb);return q+t<=1?surface(a[l],za)*(1-q-t)+b*q+e*t:b*(1-t)+e*(1-q)+surface(a[h],zb)*(q+t-1)}function onGround([x,y,z],offset=0){return[x,groundY(x,z)+offset,z]}function terrain(m,base){let x=terrainOffsets,rows4=groundRows(base);for(let row=0;row<=rows4;row++){let z=base+SPAN/rows4*row,center=path(z),slope=(path(z+.1)-path(z-.1))*5;for(let col=0;col<x.length;col++){let d=x[col],y=surface(d,z),nx=surface(d-.12,z)-surface(d+.12,z),nz=surface(d,z-.12)-surface(d,z+.12)-nx*slope,n=unit14(nx,.24,nz),i=m.point([center+d,y,z],n,SOIL,.92,d,bedWetness(d,z));row&&col&&m.cell(i-x.length-1,i-x.length,i,i-1)}}if(!(base>128))for(let row=0;row<=72;row++){let z=base+row/3,r=stream(z),width=r.width+.5;for(let col=0;col<=20;col++){let d=width*(col/10-1),foam2=.04*sin41(d*3.1+z*4.35)+.03*cos41(z*3-d*6),i=m.point([path(z)+r.x+d,r.h+foam2-(1-r.extent)*5,z],up2,WATER,1,d/width,z);row&&col&&m.cell(i-22,i-21,i,i-1)}}}function wake(m,point3,stone,phase2,direction,sample2){let R=random(phase2),count=7,r=stone;for(let side2 of[-1,1]){let a=.79+.24*R(),taper=1.7+.65*R();for(let i=0;i<=count;i++){let t=i/count,l=r*(.22+2.7*t),spread=side2*r*(a+.48*t-.21*sin41(t*PI20)),px=point3[0]+direction[0]*l-direction[1]*spread,pz=point3[2]+direction[1]*l+direction[0]*spread,w=(.009+r*.105)*sin41(t*PI20)**.74*(1-.45*t**taper),head=m.n;for(let u2 of[-1,1]){let x=px+direction[1]*w*u2,z=pz-direction[0]*w*u2,y=sample2(x,z)+.016+t*.009;m.point([x,y,z],up2,FOAM2,.71+t*.28,u2,t)}i&&m.cell(head-2,head-1,head+1,head)}}}function bankLedge(m,d,z,rx,rz,h,seed2){let randomShape=random(seed2),turn=.34+(randomShape()-.5)*.58,sides2=17,y=surface(d,z),p=[path(z)+d,y,z],f4=ford(d),profile=[[.91,-.75],[1.09,-.44],[1.015,-.14],[.88,.073],[.66,.255],[.33,.304],[.01,.326]],angles=Array.from({length:sides2},(_,i)=>i*TAU15/sides2+(randomShape()-.5)*.096),lobes2=angles.map(a=>.88+.17*randomShape()+.12*sin41(a*3+turn)+.057*cos41(5*a)),points=[];for(let k=0;k<profile.length;k++){let[w,base]=profile[k],row=[];for(let j=0;j<sides2;j++){let a=angles[j],c=cos41(a),s=sin41(a),scale2=lobes2[j]*w,x=p[0]+(rx*c-rz*s*turn)*scale2,zz=z+(rz*s+rx*c*turn*.63)*scale2,dd=x-path(zz),ground=surface(dd,zz),fracture=cos41(a*4+k*.66+turn)*.061+sin41(a*7.2-k*.42)*.056,fall=.24*s+.13*c,yy=k===0?min32(groundY(x,zz)-.35,y-.69*h):mix(y,ground,.6+max28(0,.26-.075*k))+h*(base-.13*fall+fracture);row.push([x,yy,zz])}points.push(row)}for(let k=0;k<profile.length;k++){let row=points[k],start=m.n;for(let j=0;j<sides2;j++){let next=(j+1)%sides2,before=(j+sides2-1)%sides2,axis=sub10(points[min32(profile.length-1,k+1)][j],points[max28(0,k-1)][j]),n=cross14(axis,sub10(row[next],row[before])),q=row[j],a=angles[j];m.point(q,[n[0],max28(-.37,n[1]),n[2]],LEDGE,.79+.13*sin41(a*3.81+turn)+.021*k,a/TAU15,clamp((q[1]-f4.h)*.32,0,1)),k&&m.cell(start+j-sides2,start+next-sides2,start+next,start+j)}}for(let k=3;k<profile.length-1;k++)for(let j=0;j<sides2;j++){let at=points[k][j];if(randomShape()>.37||sin41(j*.9+k*.49)<-.16||at[1]<surface(at[0]-path(at[2]),at[2])-.045)continue;let axis=sub10(points[k+1][j],points[k-1][j]),edge=sub10(points[k][(j+1)%sides2],points[k][(j+sides2-1)%sides2]),n=cross14(axis,edge);n[1]>.42&&m.tuft(shift3(at,n[0]*.013,n[1]*.013,n[2]*.013),n,.11+.14*randomShape(),.63+.36*randomShape(),Math.floor(randomShape()*98742))}}function rockTopAt(m,first,last2,x,z){let y=-1/0;for(let j=first;j<last2;j+=3){let a=m.f[j]*STRIDE5,b=m.f[j+1]*STRIDE5,c=m.f[j+2]*STRIDE5,v=m.v,ux=v[b]-v[a],uz=v[b+2]-v[a+2],vx=v[c]-v[a],vz=v[c+2]-v[a+2],det=ux*vz-uz*vx;if(abs32(det)<1e-10)continue;let px=x-v[a],pz=z-v[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det;s>=0&&t>=0&&s+t<=1&&(y=max28(y,v[a+1]+s*(v[b+1]-v[a+1])+t*(v[c+1]-v[a+1])))}return y}function bedSamples(m,from,to,allows,low=131,high=139){let buckets=new Map,V2=m.v,F=m.f,key=(x,z)=>z*128+x;for(let j=from;j<to;j+=3){let a=F[j]*STRIDE5,b=F[j+1]*STRIDE5,c=F[j+2]*STRIDE5;if(!allows(V2[a+6]))continue;let x0=Math.floor(min32(V2[a],V2[b],V2[c])),x1=Math.floor(max28(V2[a],V2[b],V2[c])),z0=Math.floor(min32(V2[a+2],V2[b+2],V2[c+2])),z1=Math.floor(max28(V2[a+2],V2[b+2],V2[c+2]));for(let z=max28(low,z0);z<=min32(z1,high);z++)for(let x=x0;x<=x1;x++){let id=key(x,z);buckets.has(id)||buckets.set(id,[]),buckets.get(id).push(j)}}return(x,z)=>{let y=-1/0,triangles=buckets.get(key(Math.floor(x),Math.floor(z)));if(!triangles)return y;for(let j of triangles){let a=F[j]*STRIDE5,b=F[j+1]*STRIDE5,c=F[j+2]*STRIDE5,ux=V2[b]-V2[a],uz=V2[b+2]-V2[a+2],vx=V2[c]-V2[a],vz=V2[c+2]-V2[a+2],det=ux*vz-uz*vx;if(abs32(det)<1e-10)continue;let px=x-V2[a],pz=z-V2[a+2],s=(px*vz-pz*vx)/det,t=(ux*pz-uz*px)/det;s>=0&&t>=0&&s+t<=1&&(y=max28(y,V2[a+1]+s*(V2[b+1]-V2[a+1])+t*(V2[c+1]-V2[a+1])))}return y}}function shallowGravel(m,from){let cached=m.R,bed=random(792053),actualBed=kind=>kind===WET_STONE2||kind===ROCK3||kind===BED||kind===LEDGE||kind===STEP,height=(x,z)=>{let d=x-path(z),f4=ford(d),u2=(z-f4.z)/(f4.width+.27);return f4.h+.025*sin41(d*8.41+u2*4.1)+.025*cos41(d*11.4-u2*8)};try{m.R=bed;for(let[d,z,rx,rz,lift]of[[2.32,134.97,.61,.49,.19],[3.29,134.8,.71,.4,.19],[4.39,135.07,.93,.54,.2],[6.02,135.95,.67,.55,.17],[-1.91,134.1,.54,.43,.17]]){let x=path(z)+d,y=groundY(x,z),bank=height(x,z),sy=min32(bank-.146,y+lift)-y;sy<.055||m.rock([x,y-sy*.34,z],rx,sy*1.38,rz,BED,1.12+bed()*.13,13,.22,"outcrop")}let measuredBed=bedSamples(m,from,m.m,actualBed);for(let[d,z,rx,rz,span]of[[1.93,134.67,.5,.65,45],[2.8,135.17,.61,.48,40],[4.33,134.62,.76,.52,54],[6.17,135.62,.53,.68,37],[7.86,136.32,.67,.39,32],[-1.9,134.16,.48,.64,38]]){let x=path(z)+d;for(let j=0;j<span;j++){let phase2=bed()*TAU15,run=Math.sqrt(bed()),p=x+rx*cos41(phase2)*run,q=z+rz*sin41(phase2)*run,side2=p-path(q),f4=ford(side2);if(abs32(side2)<limit(q)+.55||abs32(q-f4.z)>f4.width*.88)continue;let ground=max28(groundY(p,q),measuredBed(p,q)),here=height(p,q),head=here-ground;if(head<.098||head>.535)continue;let w=.023+bed()**1.48*.124,width=w*(.75+.31*bed()),length=w*(.81+.63*bed()),waterLine=min32(here,height(p+width,q),height(p-width,q),height(p,q+length),height(p,q-length)),up3=min32(w*(.35+.33*bed()),waterLine-ground-.052);if(up3<.013)continue;let y=ground-.017;m.rock([p,y,q],width,up3,length,GRAVEL,.65+.66*bed(),j%3===0?7:5,0,"outcrop")}}}finally{m.R=cached}}var shelterSprigSites=Object.freeze([[51.93,3.27,1.26],[56.62,4.52,1.26],[60.31,6.88,1.12],[64.23,8.52,1.13],[68.1,9.36,1.47],[71.34,-9.91,1.29],[75.96,-7.75,1.35],[79.9,-5.89,1.15],[84.91,-4.04,1.33],[87.75,-3.11,1.26],[91.21,-4.05,1.32]].map(Object.freeze));function shelterSprigs(m,base){if(base+SPAN<50||base>=96)return;let dry2=(x,z,pad2=.17)=>z>49&&z<95&&abs32(x-path(z))>2.38&&!wetBank(x-path(z),z,pad2*.48);for(let[z,d,size]of shelterSprigSites){if(z<base||z>=base+SPAN)continue;let x=path(z)+d,g=groundY(x,z);if(!dry2(x,z,.72)||!dry2(x-Math.sign(d)*.26,z,.56))continue;let seat=m.solidAt([x,g+.91,z],0),y=Number.isFinite(seat)?max28(g,seat):g;if(y>g+1.69)continue;let n=y>g+.036?up2:unit14(groundY(x-.144,z)-groundY(x+.144,z),.288,groundY(x,z-.144)-groundY(x,z+.144));n[1]<.46||cliffSprig(m,[x,y,z],n,-Math.sign(d),size,random(Math.round(z*17353+d*6603)),dry2)}}function waterways(m,base){let here=z=>z>=base&&z<base+SPAN,R=m.R,waterLip=(x,z)=>{let f4=stream(z),u2=x-path(z)-f4.x;return f4.h+.04*sin41(u2*3.1+z*4.35)+.03*cos41(z*3-u2*6)};if(here(37)&&buildHiryu(m,{path,floor,stream,groundY,random}),here(32)){let mossR=random(182793);for(let[z,d,size]of[[29.8,.75,1.04],[31.83,-.86,.83],[32.9,1.33,.62],[34.42,.34,.98],[36.4,-.56,1.18]]){let r=stream(z),x=path(z)+r.x+d,p=[x,r.h-size*.28,z],first=m.m,firstVertex=m.n;m.rock(p,size,size*.65,size*.87,ROCK3,.7+.14*mossR(),11,1.25,"outcrop");let last2=first+462;for(let n=0;n<5;n++){let a=mossR()*TAU15,q=.23+.3*mossR(),w=.19+.19*mossR(),f4=[x+size*q*cos41(a),r.h+size*(.19+.04*mossR()),z+size*q*sin41(a)],contact=rockTopAt(m,first,last2,f4[0],f4[2]);f4[1]=Number.isFinite(contact)?contact-size*w*.16:p[1],m.rock(f4,size*w,size*w*.55,size*w*.9,MOSS2,.7+.24*mossR(),8,.66,"attached")}Math.abs(z-31.83)<.002&&shapeHiryuCap(m,firstVertex,p,waterLip,!1),wake(m,p,size,1379+Math.round(z*646),[.034,-.999],(u2,k)=>{let s=stream(k),e=u2-path(k)-s.x;return s.h+.034*sin41(e*3.1+k*4.35)+.03*cos41(k*3-e*6)})}}if(base<110)for(let i=0;i<9;i++){let z=base+1+21*R(),r=stream(z),d=r.x+(R()-.5)*r.width*1.64;if(abs32(d)<.92&&z>55&&z<89)continue;let a=.14+R()*.51,p=[path(z)+d,r.h-a*.47,z],height=a*(.82+R()*.3),first=m.n,y=m.rock(p,a,height,a*.81,WET_STONE2,.85+R()*.36,8,.16,a>.4?"outcrop":"ground");isRoundHiryuWetStone(p[0],z)&&shapeHiryuCap(m,first,p,waterLip,!0),y+height>r.h+.016&&wake(m,p,a,Math.round(z*3211+i),[.039,-.999],(x,z2)=>{let f4=stream(z2),u2=x-path(z2)-f4.x;return f4.h+.04*sin41(u2*3.1+z2*4.35)+.03*cos41(z2*3-u2*6)})}if(!here(fordZ))return;let fordBottomAt=m.m;for(let k=0;k<=92;k++){let d=k*.45-20.6,river=ford(d),w=river.width,n=unit14(.058,.995,.017);for(let j=0;j<=14;j++){let a=j/7-1,z=river.z+a*(w+.27),y=river.h+.025*sin41(d*8.41+a*4.1)+.025*cos41(d*11.4-a*8),q=m.point([path(z)+d,y,z],n,FALL2,.88,a,d*.78);k&&j&&m.cell(q-16,q-15,q,q-1)}}for(let i=0;i<116;i++){let d=(R()-.5)*38,p=ford(d),z=p.z+(R()-.5)*p.width*2.45,a=(i<43?.17:.061)+R()**2.3*(i<43?.72:.28);if(abs32(d)<1.24||!wetBank(d,z,.08))continue;let where=[path(z)+d,p.h-a*(i<43?.48:.64)-.04,z],height=a*(.6+R()*.82),y=m.rock(where,a,height,a*(.65+.52*R()),i<43?WET_STONE2:BED,.74+R()*.45,i<43?9:6,i<43?.32:0);i%3===0&&i<43&&y+height>p.h+.006&&wake(m,where,a,59119+i*12,[.99,.167],(x,z2)=>{let q=x-path(z2),f4=ford(q),u2=(z2-f4.z)/(f4.width+.27);return f4.h+.025*sin41(q*8.41+u2*4.1)+.025*cos41(q*11.4-u2*8)})}for(let s of[-1,1])for(let k=0;k<8;k++){let d=s*(.94+R()*2.6),river=ford(d),z=river.z+(s<0?-1:1)*(river.width+.64+R()*.84),a=.47+R()*.8;m.rock([path(z)+d,surface(d,z)-a*.33,z],a,a*(.52+R()*.49),a*1.07,WET_STONE2,.86+R()*.32,10)}let bankSeed=random(811042);for(let side2 of[-1,1])for(let j=0;j<18;j++){let d=side2*(3.11+bankSeed()**1.2*7.56),river=ford(d),out=j%2===0?1:-1,z=river.z+out*(river.width+.45+bankSeed()*.95);if(wetBank(d,z,.18))continue;let a=.26+bankSeed()**2.3*.81,top=surface(d,z),grade=hypot36(surface(d+a*.36,z)-surface(d-a*.36,z),surface(d,z+a*.36)-surface(d,z-a*.36))/(a*.72);if(grade>1.05)continue;let p=[path(z)+d,top-a*(.33+.23*grade),z];m.rock(p,a,a*(.47+.26*bankSeed()),a*(.96+bankSeed()*.37),j%4===0?WET_STONE2:ROCK3,.76+.26*bankSeed(),10,j%3===0?1.07:.39),j%5===1&&abs32(d)<6.16&&grade<.45&&fernShape(m,shift3(p,.57*a,a*.48,.36*a),.37+.22*bankSeed(),!1,.86)}for(let[d,z,rx,rz,h]of[[4.31,137.98,1.41,.97,.84],[5.84,138.53,1.87,1.08,.96],[7.52,138.18,1.64,.75,.77],[8.76,139.1,2.44,1.28,1.11],[11.41,138.91,2.01,1.31,.97],[13.02,139.61,2.62,1.51,1.23],[15.4,140.31,2.31,1.37,1.15]])bankLedge(m,d,z,rx,rz,h,3861+Math.round(d*268));for(let[d,z,rx,rz,h]of[[-4.8,130.25,1.22,.68,1.02],[-6.45,129.85,1.53,.74,1.37],[-8.63,129.36,1.59,.81,1.18],[-10.55,129.4,1.81,.73,1.01]])bankLedge(m,d,z,rx,rz,h,7616-Math.round(d*724));for(let[d,z,bend2,run]of[[-6.54,129.19,.58,1.3],[-8.83,128.57,-.57,1.46]]){let P=(a,b,y)=>{let zz=z+b,xx=path(zz)+d+a;return[xx,groundY(xx,zz)+y,zz]};m.tube([P(-bend2*.6,-.46,-.17),P(bend2*.31,-.11,.23),P(bend2,.36,.14),P(bend2*.68,run,-.15)],[.234,.164,.089,.024],ROOT,10,.85,.61,3.7+d*.19)}let eddies=random(209451);for(let[d,v,a]of[[2.5,.04,.44],[3.78,-.39,.61],[5.1,.35,.68],[6.33,-.52,.53],[8.21,.29,.8],[9.66,-.34,.67],[12.22,.38,.53]]){let r=ford(d),z=r.z+v*r.width,x=path(z)+d,p=[x,r.h-a*.28,z];m.rock(p,a,a*(.58+eddies()*.4),a*(.72+.31*eddies()),WET_STONE2,.73+.23*eddies(),12,1.11,"outcrop"),wake(m,p,a*.81,1979+Math.floor(d*915),[.995,.101],(x2,z2)=>{let q=x2-path(z2),f4=ford(q),u2=(z2-f4.z)/(f4.width+.27);return f4.h+.025*sin41(q*8.41+u2*4.1)+.025*cos41(q*11.4-u2*8)})}for(let k=0;k<10;k++){let z=130.5+k*.71+(R()-.5)*.17,d=(R()-.5)*.53,height=.34+R()*.18,w=.48+R()*.39,b=.37+R()*.2,p=[path(z)+d,floor(z)-height*.82,z];m.rock(p,w,height,b,STEP,.91+R()*.25,11,k%3===0?.46:.13,"ford-step"),k%2===1&&wetBank(d,z)&&wake(m,p,.48+R()*.14,13805+k*713,[.992,.128],(x,z2)=>{let q=x-path(z2),f4=ford(q),u2=(z2-f4.z)/(f4.width+.27);return f4.h+.025*sin41(q*8.41+u2*4.1)+.025*cos41(q*11.4-u2*8)})}shallowGravel(m,fordBottomAt)}function fern2(m,p,size,kind=FERN2,seat=null){let r=m.R,start=r()*TAU15,shade=.77+.45*r(),count=kind===FERN2?7:5,x=p[0],z=p[2],d=x-path(z),close2=m.nativeFlora&&(kind===FERN2||kind===BUSH)&&bedding(z)&&abs32(d)<4.3,overlap=close2&&reservesFlora(d,z)&&p[1]<groundY(x,z)+.32,graft=close2&&m.planted<16&&(size>.375||overlap)&&packBeddedFlora(m.nativeFlora,p,size,start,kind===BUSH,groundY,seat);for(let i=0;i<count;i++){let a=start+i*2.4,k=size*(.58+.55*r()),pose=k*(.07+.87*r()),tone2=shade*(.78+.4*r()),bend2=k*(.2+r()*.19);!graft&&!overlap&&m.spray(p,a,k,k*(kind===FERN2?.64:.96),pose,kind,tone2,bend2)}graft&&(m.append(graft),m.planted++)}function branchCrossesClimb(a,b,r){if(max28(a[2],b[2])<425||min32(a[2],b[2])>548)return!1;let n=max28(2,Math.ceil(hypot36(...sub10(b,a))/.21));for(let j=0;j<=n;j++){let t=j/n,z=mix(a[2],b[2],t);if(z<425||z>548)continue;let d=abs32(mix(a[0],b[0],t)-path(z)),h=mix(a[1],b[1],t)-floor(z);if(d<limit(z)+r+.18&&h>.76-r&&h<2.1+r)return!0}return!1}function cedar2(m,p,radius,height,near2){let R=m.R,twist=TAU15*R(),contrasting=near2&&p[2]>273&&p[2]<342&&sin41(p[0]*2.19+p[2]*.61)>.39,lean=(R()-.5)*height*(contrasting?.245:.15),extra=(R()-.5)*height*(contrasting?.192:.1),axis=[-.1,.026,.09,.33,.64,.86,1].map((k,i)=>shift3(p,lean*k+sin41(k*8+twist)*k,i===0?-1:k*height,extra*k+.4*k*cos41(k*8))),w=[1.76,1.37,1,.85,.59,.33,.08].map(t=>t*radius),bright=.74+.46*R();if(m.tube(axis,w,BARK2,near2?16:7,bright,0,void 0,!0),near2)for(let i=0;i<7;i++){let a=twist+TAU15*i/7,k=radius*(1.8+R()*1.85),nearGrove=p[2]>271&&p[2]<317,root=[ring(p,a,radius*.54,radius*(nearGrove?1.05:1.86)),ring(p,a+.09,radius*1.13,radius*(nearGrove?.44:.63)),ring(p,a-.19,k*.7,nearGrove?.135:.23),ring(p,a,k,-.11),ring(p,a+.13,k*1.38,-.45)];if(root=root.map((q,j)=>{if(j===0)return q;let d=q[0]-path(q[2]),edge=abs32(d);return q[1]=mix(q[1],groundY(q[0],q[2])+[0,.5,.12,.02,-.21][j],min32(1,j*.4)),edge<1.55&&(q[1]=min32(q[1],floor(q[2])-.12+(j>=3?.08:0))),q}),p[2]>501&&p[2]<520&&radius>.47&&abs32(p[0]-path(p[2]))<6)R(),packRidgeCedarRoot(m,root,radius,{path,limit,groundY},bright);else{let radii=(nearGrove?[.38,.27,.185,.086,.022]:[.44,.35,.25,.12,.029]).map(k2=>k2*radius);if(p[2]>276&&p[2]<316&&radius>=.44&&root[0][2]>274&&root.slice(2).some(q=>abs32(q[0]-path(q[2]))<2.48)){let runner=finishedGroveRunner(root,radii,groundY);m.tube(runner.points,runner.widths,ROOT,8,bright),root[2]=runner.joins[2]}else if(p[2]>93&&p[2]<425&&radius>.36&&abs32(p[0]-path(p[2]))<6.4&&needsRootSeat(root,radii,groundY)){let runner=groundGroveRunner(root,radii,groundY,.26);m.tube(runner.points,runner.widths,ROOT,7,bright),root[2]=runner.joins[2]}else m.tube(root,radii,ROOT,near2?8:6,bright)}if(i%3===0&&k>.85){let fork=root[2],q=ring(fork,a+.78,k*.43,-.038),r=ring(q,a+.53,k*.36,-.087);for(let t of[q,r])t[1]=min32(t[1],groundY(t[0],t[2])+.013);m.tube([fork,q,r],[radius*.16,radius*.078,.014],ROOT,6,bright*.92)}}let b=near2?8:4;for(let i=0;i<b;i++){let a=twist+2.4*i,mid2=i<2?3:4,primary=axis[mid2],len2=(.125+.15*R())*height,oldStart=shift3(primary,0,(R()-.5)*.245*height,0),elbow=ring(oldStart,a+.2,len2*.39,len2*(R()-.25)*.65),tip2=ring(elbow,a,len2*.61,len2*(R()-.46)*.56),thick=radius*(.16+.26*R()),candidate=nearBranchOrigin(axis,oldStart,near2,p[2],p[0]-path(p[2]),radius),start=branchCrossesClimb(candidate,elbow,thick)?oldStart:candidate,routeClear=()=>!branchCrossesClimb(oldStart,elbow,thick)&&!branchCrossesClimb(elbow,tip2,thick*.64);if(!(!routeClear()&&(elbow[1]+=1.26,tip2[1]+=1.63,!routeClear()))){(near2||i<2)&&m.tube([start,elbow,tip2],[thick,thick*.6,.027],LOG2,5,bright*.88),i<3&&near2&&closeTreeTips(p[0]-path(p[2]),p[2],radius)&&sin41(p[2]*.87+p[0]*1.7+i)>.05&&packBranchTips(m,elbow,a+.23,.85+radius*.22,.09,bright*.95,Math.trunc(8393*p[2]+727*p[0]+1157*i),{path,floor,limit});for(let j=0;j<(near2?6:4);j++){let v=a+(j%2?1:-1)*(.6+R()*.9),from=j<2?elbow:tip2,k=.91+R()*2.18,rise2=(R()-.43)*k*1.24,tint=(.76+.72*R())*(i<2?.9:1);if(!branchCrossesClimb(from,ring(from,v,k,rise2),k*.19)&&(m.spray(from,v,k,k*1.12,rise2,j%3===0?NEEDLE2:LEAF5,tint),near2&&j<4)){let q=ring(from,v,k*.65,-.15);branchCrossesClimb(q,ring(q,v-.88,k*.56,.3*k),k*.16)||m.spray(q,v-.88,k*.56,k*.63,.3*k,NEEDLE2,1.18)}}}}if(near2&&radius>.39&&sin41(p[0]*9.1+p[2]*.73)>.51){let a=twist+.83+R()*.74,total=height*(.24+R()*.24),start=axis[3],elbow=ring(start,a,total*.22,total*.26),fork=ring(elbow,a+.24,total*.23,total*.42),tip2=ring(fork,a-.37,total*.16,total*.24);m.tube([start,elbow,fork,tip2],[radius*.48,radius*.31,radius*.15,.017],BARK2,near2?9:6,bright*.92);for(let j=0;j<8;j++){let q=ring(fork,a+j*1.13,.26+R()*1.53,j%3*1.23);m.spray(q,a+j*2.42,1.18+R()*2.22,1.62+R()*.48,.32+R()*.91,j%3===0?NEEDLE2:LEAF5,bright)}}for(let j=0;j<7;j++){let length=2.6+R(),rise2=(R()-.44)*5,tint=.9+R()*.32,pose=p[2]>31&&p[2]<111?ravineCrownPose(axis[5],axis[6],j,7,length,3.1,rise2):{anchor:axis[5],length,width:3.1,rise:rise2};m.spray(pose.anchor,twist+2.4*j,pose.length,pose.width,pose.rise,LEAF5,tint)}if(mainCedarSite(p[2],p[0]-path(p[2]),radius)){let used=m.ravineBoughTriangles||0,boughs=mainCedarRavineBoughs({p,axis,r:radius,h:height,light:bright},{Mesh,path,limit,floor,groundY,random});boughs.indices.length&&used+boughs.indices.length/3<=5100&&(m.append(boughs),m.ravineBoughTriangles=used+boughs.indices.length/3)}if(ravineDepthSite(p[2],p[0]-path(p[2]),radius)){let used=m.ravineDepthTriangles||0,packet=ravineDepthCanopy({p,axis,r:radius,h:height,light:bright},{Mesh,path,floor,limit,groundY,random,wetBank});packet.indices.length&&used+packet.indices.length/3<=2200&&(m.append(packet),m.ravineDepthTriangles=used+packet.indices.length/3)}if(ravineLeaderSite(p[2],p[0]-path(p[2]),radius)){let used=m.ravineLeaderTriangles||0,crown=ravineCedarLeader({p,lower:axis[5],tip:axis[6],r:radius,h:height,light:bright},{Mesh,path,floor,limit,groundY,random});crown.indices.length&&used+crown.indices.length/3<=2900&&(m.append(crown),m.ravineLeaderTriangles=used+crown.indices.length/3)}}function forest(m,base){let R=m.R,room=(d,z,r)=>{if(z>543||abs32(d)<1.56+r*1.4||z>262&&z<295&&seepDepth(d,z)>.52||z>213&&z<235&&d>0&&d<10||z>101.9&&z<105.4&&d<0&&d>-4.47&&r>.17||z>352&&z<361.4&&d<0&&d>-5.41&&r>.16||z>386.5&&z<392.65&&d>0&&d<4.42&&r>.16||z>405&&z<424&&abs32(d)<5)return!1;if(z>122&&z<144){let w=ford(d);if(abs32(z-w.z)<w.width+1.1+r)return!1}if(z>239&&z<247&&d<-1.6&&d>-6)return!1;if(z<132){let creek=stream(z);if(abs32(d-creek.x)<creek.width+1.1||z>56&&z<88&&abs32(d)<11)return!1}return!0};for(let i=0;i<264;i++){let z=base+SPAN*R(),sign=R()>.5?1:-1,D=1.28+R()**2*16,d=D*sign,point3=[path(z)+d,surface(d,z),z],size=min32(.13+pow2(R(),2.55)*1.65,(D-1.05)*.65);if(z<543&&(z<214||z>234||d<0)&&(z<403||z>425||D>4.2)){let poolNotch=z>274.97&&z<278.1&&d>1.99&&d<3.8&&size>.48,above=z>266&&z<274.9&&d>1.75&&d<4.05&&size>.34||poolNotch?m.n:-1,baseFace=m.m,h=size*(.65+.58*R()),rim=D<5.1&&size>.38&&i%3===1&&z>21?.63:0,reach=size*(.65+.4*R()),pivot=point3[1]-h*.24,fordFace=!1,dryFord=z>123&&z<144&&D>3.35&&size>.2&&!wetBank(d,z,.58);if(size>.37||dryFord){let[x,,zz]=point3,baseHeight=groundY(x,zz),foot=min32(groundY(x-size*.8,zz),groundY(x+size*.8,zz),groundY(x,zz-reach*.76),groundY(x,zz+reach*.76));baseHeight-foot>max28(.59,size*.81)&&(pivot=min32(pivot,foot+h*.48)),dryFord&&baseHeight-foot>max28(.105,size*.39)&&(fordFace=!0,pivot=min32(pivot,baseHeight-h*.25))}let dry2=size>.54&&D>2.2&&!wetBank(d,z,.48),fixed=dry2&&(z>266&&z<315||z>426&&z<532),climbRock=fixed&&D<9.2&&z>426&&z<532&&(D<6.55||i%3!==1)&&(size>.71||D<4.75)&&clearOfClimbTrunks(point3[0],z),exposedBank2=dry2&&z>25&&z<48&&d<-7,joined=z>=51.7&&z<=56.1&&d<-8.1&&d>-11.1&&size>.67,arrival=d<-8.05&&d>-12.65&&size>.4&&z>-9.5&&z<17.2&&!wetBank(d,z,.52),footing2=arrival?min32(pivot,groundY(point3[0],z)-h*.42):joined?min32(pivot,groundY(point3[0]+.43,z+.31)-h*.28):pivot,first=m.m,y=m.rock([point3[0],footing2,z],arrival?size*1.13:joined?size*.84:fordFace?size*1.12:size,arrival?h*.77:joined?h*.48:h,arrival?reach*1.32:joined?reach*1.26:reach,ROCK3,.76+.38*R(),D<6&&size>.3?8:5,rim,arrival?"arrival-face":fordFace?"ford-face":exposedBank2||joined?"bankface":climbRock?"climb-outcrop":fixed?"rockbank":"ground");if(i%8===0&&D<8&&!wetBank(d,z,.27)){let scale2=.25+.38*R(),ground=groundY(point3[0],z),hit=rockTopAt(m,first,m.m,point3[0],z),seat=Number.isFinite(hit)&&hit>ground+.05?hit:null,p=[point3[0],max28(ground,seat??-1/0)-.024,z];fern2(m,p,scale2,FERN2,seat)}above>=0&&(m.n=above,m.m=baseFace)}if(i<106&&room(d,z,-.36)&&fern2(m,onGround(point3,-.035),(.29+R()*.68)*(z>280&&z<384?1.3:1),R()>.68?BUSH:FERN2),i<62&&z<540&&!wetBank(d,z,.06)){let q=sign*(.75+.55*R());z>18&&(z<56||z>89)&&m.rock([path(z)+q,surface(q,z)-.02,z],.08+.1*R(),.055+.09*R(),.16,z<425?STEP:SCREE,.83+R()*.25,5)}}for(let i=0;i<97;i++){let z=base+SPAN*R(),D=1.8+pow2(R(),1.5)*34,d=(i%2?1:-1)*D,width=.18+pow2(R(),2.4)*(D>15?.65:.86);if(!room(d,z,width)||abs32(d)<7.6&&(z>280.5&&z<295.7||z>298.25&&z<308.3||z>320.3&&z<332.2)&&(sin41(z*.91+d*.56)>.11||d>1.61&&z>289&&z<304))continue;let pos=onGround([path(z)+d,0,z]),first=m.n,last2=m.m;cedar2(m,pos,width,10+6*width+8*R(),D<9);let rillWindow=width<.51&&d>1.99&&d<3.49&&(z>267.4&&z<269.9||z>276&&z<278.3),rockyRim=width>.34&&d>13.4&&d<19.8&&z>80.3&&z<87.1;rillWindow||rockyRim||z<150&&D>4&&steepRoot(pos[0],z,width,groundY)?(m.n=first,m.m=last2):m.stems.push([pos[0],pos[2],width])}for(let j=0;j<4;j++){let z=base+SPAN*R(),d=(j%2?1:-1)*(3+R()*7),run=3.1+R()*5;if(!room(d,z,.3)||z+run>544)continue;let a=onGround([path(z)+d,0,z],.14),b=onGround([path(z+run)+d,0,z+run],.08),c=onGround(shift3(a,.28,0,1.25),.17),elbow=onGround(shift3(c,(b[0]-c[0])*.53,0,(b[2]-c[2])*.53),.15);m.tube([a,c,elbow,b],[.32,.29,.235,.18],LOG2,8),m.tube([c,shift3(c,d>0?-.82:.85,1,.5)],[.13,.04],LOG2,5)}if(base<137)for(let j=0;j<57;j++){let z=base+SPAN*R(),r=stream(z),d=r.x+(R()-.5)*r.width*2.4;if(z>129||abs32(d)<1.6&&!(z>58&&z<86))continue;let a=.15+1.25*pow2(R(),2);m.rock([path(z)+d,r.h-a*.41,z],a,a*(.71+.73*R()),a*.86,ROCK3,.75+R()*.33,8)}}function litter(m,base){let R=random(base*47+194);for(let i=0;i<260;i++){let z=base+R()*SPAN;if(z>542||z<17||z>54&&z<90)continue;let d=(R()<.5?1:-1)*(R()*.84+.5);if(wetBank(d,z,.14))continue;let p=[path(z)+d,surface(d,z)+.046,z],a=R()*TAU15,l=.042+.105*R(),shade=R();z>273&&z<319?i%3===0&&abs32(d)>limit(z)*.83&&l>.062&&packTreadLeaf(m,p[0],z,a,l*.94,shade,groundY):i%2===0&&l>.051&&packTreadLeaf(m,p[0],z,a,l*1.18,shade,groundY,(x,z2)=>z2>17&&!boardwalkAt(z2)&&!wetBank(x-path(z2),z2,.12))}let nativeFloor=0;for(let j=0;j<80;j++){let z=base+R()*SPAN;if(z>541||z>54&&z<89||z>215&&z<230)continue;let d=(R()<.5?1:-1)*(1.21+R()**2*2.8);if(wetBank(d,z,.14))continue;let p=[path(z)+d,groundY(path(z)+d,z)-.03,z],k=.13+R()*.51,foreground=m.nativeFlora&&bedding(z)&&abs32(d)<3.69,overlap=foreground&&reservesFlora(d,z),rillView=foreground&&d>1.38&&d<3.01&&z>266&&z<280.2,graft=(rillView||foreground&&z>264&&z<311&&abs32(d)<2.46)&&!overlap&&k>.36&&nativeFloor<4&&packBeddedFlora(m.nativeFlora,p,k*.93,TAU15*abs32(sin41(z*3.853+d*.72)),j%3===2,groundY);for(let q=0;q<5;q++){let a=TAU15*R(),rise2=k*(.38+R()*.8),shade=.94+.5*R();!graft&&!overlap&&(!rillView||q===0||q===2)&&m.spray(p,a,k*.87,k*.57,rise2,q%2?FERN2:BUSH,shade,k*.22)}graft&&(m.append(graft),nativeFloor++)}}function footway(m,base){let R=m.R;for(let s=0;s<SPAN*4;s++){let z=base+s*.25,centre=path(z),height=floor(z);if(s%4===0&&(z>=51&&z<55||z>=89&&z<93)&&approachRail(m,z,{path,floor,groundY}),boardwalkAt(z)){let suspension=z>=55,width=suspension?1.46:1.83,wobble=.008*sin41(z*19.4)+.004*cos41(z*27.6),grade=(floor(z+.13)-floor(z-.13))*.07+.006*sin41(z*8.2);if(plank(m,{x:centre,y:height+wobble,z,w:width+R()*.055,d:.218+.011*R(),shade:.77+.25*R(),bend:grade,span:suspension}),s%4===0)if(suspension)bridgeStation(m,z,{path,floor,groundY});else for(let sign of[-1,1]){let p=[centre+sign*(width/2-.055),height,z];(z===-5||z===16)&&packEntryEnd(m,z===-5?-5:17,sign,{path,floor,groundY}),s%8===0&&(packEntryRailCoupling(m,p,sign),packEntryPost(m,p,groundY,11*R()));for(let h of[1,.49,-.11])R(),packEntryBeam(m,z,h,sign,{path,floor})}}else if(s%2===0&&z>17&&z<425){let discard=kusugawaSegment(z),n=m.n,f4=m.m;if(z>260&&z<329){let Q=random(824733+Math.round(z*132)),exposure=.53+.32*sin41(z*.762)+.15*sin41(z*1.81),side2=Q()<.5?-1:1,d=side2*(.51+Q()*.63);if(Q()>.29-exposure*.22){let r=.15+Q()**1.62*.42,h=r*(.44+.23*Q()),sink=h*(.51+Q()*.31),stretch=r*(.66+.65*Q()),shade=.66+.22*Q(),q=treadStonePose(d,z,r,h,stretch);m.rock(onGround([path(q.z)+q.d,0,q.z],-sink-q.sink),q.rx,q.ry,q.rz,ROCK3,shade,8,.27)}if(Q()>.73&&exposure>.43){let trace=(q,t,lift)=>onGround([path(z+t)+q,0,z+t],lift);m.tube([trace(d*2.03,-.36,-.185),trace(d*1.06,-.13,-.071),trace(d*.65,.18,-.036),trace(d*.22,.38,-.096)],[.163,.093,.049,.012],ROOT,8,.83,0,Q()*11)}continue}let rise2=floor(z+.3)-floor(z-.3);if((z<130||z>137.2)&&(rise2>.082||R()<.23)){let d=R()*.84-.42,k=.26+R()*.15;if(z>143&&z<409&&R()<.13){let s2=R()<.5?1:-1,fork=(d2,lift,dz)=>[path(z+dz)+d2,surface(d2,z+dz)+lift,z+dz],start=fork(s2*1.59,-.113,-.46),curve7=fork(s2*.73,-.065,-.09),tip2=fork(-s2*1.37,-.094,-.31),wood=(points,radii,sides2,shade)=>{z>237.5&&z<263?compactCedarRib(m,points,radii,shade,groundY,11*R()):m.tube(points,radii,ROOT,sides2,shade)};wood([start,curve7,fork(0,-.048,.22),fork(-s2*.54,-.013,.076),tip2],[.226,.145,.076,.059,.026],9,.83+R()*.23),R()<.65&&wood([curve7,fork(s2*.92,-.031,.38),fork(s2*1.61,-.081,.98)],[.081,.047,.016],6,.83+R()*.25)}else{let giant=R()<.46,px=giant?.65+R()*.39:.31+R()*.36,pin=protectsCedarFooting(z)?giant?.156:.102:0,base2=approachZ(z)?groundY(centre+d,z)-k*.97:height-(giant?.208:.234)-pin;if(m.rock([centre+d,base2,z],px,k,.25+R()*.24,STEP,.77+.29*R(),giant?9:7),!giant||R()<.65){let x=centre-Math.sign(d)*(.45+R()*.35);m.rock([x,approachZ(z)?groundY(x,z+.19)-k*.72:height-.159-(pin>0?.088:0),z+.19],.23+R()*.42,k*.76,.26+R()*.16,STEP,.62+.39*R(),8)}}}discard&&(m.n=n,m.m=f4)}}}function roughClimb(m,base){if(base+SPAN<=425||base>=548)return;let R=random(249013+base*5561),z0=max28(base,425),zn=min32(base+SPAN,548),at=(d,z,y=0)=>onGround([path(z)+d,0,z],y);for(let z=z0+.32+R()*.43;z<zn;z+=.29+R()**.78*.91){let fade=scramble(z),s=R()>.5?1:-1,eroded=.56+.28*sin41(z*.625+s*.7)+.16*cos41(z*1.848),d=s*(.21+.95*R()**.83);if(R()>.16||eroded>.59){let cluster=1+Math.floor(R()*4*(.53+eroded));for(let j=0;j<cluster;j++){let zz=z+(R()-.5)*.42,dd=d+(R()-.5)*.69,size=.059+.32*R()**1.78,h=size*(.29+.47*R());m.rock(at(dd,zz,-h*(.56+.13*R())),size,h,size*(.48+.82*R()),SCREE,.62+.34*R(),size>.18?9:6)}}if(fade>.2&&eroded>.57&&R()<.34&&abs32(d)>.54){let slab2=.3+R()*.38,h=slab2*(.43+.57*R()),dz=z+(R()-.5)*.44,side2=s*(.72+R()*.7);m.rock(at(side2,dz,-h*.72),slab2,h,slab2*(.76+R()*.72),SCREE,.82+.18*R(),11,R()*.49)}if(fade>.08&&R()<.28){let lead=at(s*(1.21+R()*.52),z+.29,-.16),curve7=at(s*(.5+R()*.25),z,-.075),elbow=at((R()-.5)*.37,z-.23,-.058),tail=at(-s*(.61+R()*.54),z-(.46+R()*.41),-.12);m.tube([lead,curve7,elbow,tail],[.147,.112,.064,.021],ROOT,8,.71+.29*R()),R()<.7&&m.tube([curve7,at(s*.29,z+.19,-.039),at(s*.52,z+.66,-.083)],[.06,.044,.013],ROOT,6,.79+.23*R())}if(R()<.24&&fade>.2){let d0=s*(.56+R()*.23);litterPile(m,at(d0,z),.15+.16*R(),5+Math.round(R()*4))}}for(let[z,d,size]of[[454.5,-.54,.49],[474.1,.62,.47],[491.7,-.46,.57],[501.3,.62,.58],[506.8,-.43,.44],[514.27,-.63,.52],[523.13,.66,.63],[533.6,-.55,.4]]){if(z<z0||z>=zn)continue;let h=size*(.52+.11*R()),point3=at(d,z,-h*.58);m.rock(point3,size,h,size*(.95+R()*.37),SCREE,.76+.17*R(),12,.85),m.rock(at(d*1.47,z-.24,-h*.68),size*.65,h*.89,size*.54,ROCK3,.73,10,.74);let root=at(d*1.89,z+.71,-.08),bridge=at(d*.79,z+.22,-.079),tip2=at(-d*.36,z-.18,-.074);m.tube([root,bridge,tip2],[size*.24,size*.105,.022],ROOT,9,.78+.06*R())}}function oldGrowth(m,d,z,height,lean){let R=m.R,p=onGround([path(z)+d,0,z],-.28),w=.87+height*.025,s=Math.sign(d),axis=[p,shift3(p,s*.14,height*.065,-.04),shift3(p,s*.36,height*.163,-.03),shift3(p,s*.4+lean*.11,height*.34,.15),shift3(p,lean*.57,height*.53,.29),shift3(p,lean*.71,height*.73,.52),shift3(p,lean,height*.9,.81),shift3(p,lean*1.1,height,1)];m.tube(axis,[1.37,1.06,.87,.68,.56,.41,.27,.06].map(t=>w*t),OLD_CEDAR,16,.71+.12*R(),1.09);let start=axis[2],b=shift3(start,-s*1.09,height*.084,.64),fork=shift3(b,-s*.58,height*.16,1.03),u2=shift3(fork,s*.36,height*.15,.57),v=shift3(fork,-s*.52,height*.11,1.13);m.tube([start,b,fork,u2],[w*.48,.43,.2,.086],OLD_CEDAR,12,.81),m.tube([b,fork,v],[w*.32,.26,.07],OLD_CEDAR,10,.83);for(let i=0;i<8;i++){let a=i*2.4+.24*R(),r=(1.15+R())*w,from=ring(axis[1],a,w*.56,-.14),hinge=ring(p,a,r*.77,.09);hinge[1]=groundY(hinge[0],hinge[2])+.2;let tail=ring(p,a+.11,r*1.4,0);tail[1]=groundY(tail[0],tail[2])-.2,abs32(tail[0]-path(tail[2]))>1.53&&m.tube([from,hinge,tail],[w*.25,w*.14,.023],ROOT,8,.73+.18*R(),.91)}for(let j=0;j<26;j++){let a=j*2.393+R()*.74,point3=j%6<2?shift3(fork,0,.3+1.24*R(),0):axis[4+j%3],l=1.17+R()*2.74;m.spray(ring(point3,a,.39+R()*1.38,.56*R()),a,l,l*(.84+.22*R()),(R()-.42)*1.77,j%3===1?BROADLEAF:j%3===2?LEAF5:NEEDLE2,.77+.326*R(),.17+.32*R())}}function summitCrown(m,p,size,stem){let R=m.R,base=shift3(p,(R()-.5)*size*.71,size*(.58+R()*.27),(R()-.5)*size),foot=onGround(p,-.14),joint=shift3(p,.06,.44*size,0);stem?m.tube([foot,joint,base],[.13*size,.081*size,.032*size],ROOT,7,.7):m.tube([foot,joint,base],[.077*size,.048*size,.024*size],ROOT,5,.68,0,p[0]*.09);let t=TAU15*R(),n=stem?8:6,phase2=.72+R()*.37;for(let i=0;i<n;i++){let a=t+i*2.41+R()*.55,w=size*(.28+.34*R()**1.25),q=ring(base,a,i===0?0:size*(.17+.51*R()),i===0?size*.28:(R()-.52)*size*.64);if(m.rock(q,w*.62,w*(.22+.28*R()),w*(.41+.37*R()),CROWN,phase2*(.72+R()*.21),8),p[2]<566&&i>0){let fork=shift3(base,0,-size*.12,0);m.tube([fork,q],[size*.043,size*.017],ROOT,5,.69,0,i*.3)}let close2=stem||p[2]<563;for(let k=0;k<(close2?10:5);k++){let t2=a+k*2.39+.84*R(),l=w*(.49+.64*R()),h=ring(q,t2,w*(.16+R()*.56),w*(.16+.62*R()));if(m.spray(h,t2-.32,l,l*(.88+R()*.55),(R()-.56)*l*.76,BROADLEAF,phase2*(.74+.48*R()),l*(.1+R()*.29)),close2&&k%3===0){let point3=ring(h,t2,l*.37,l*.12),blade3=l*(.18+.18*R());leafBlade(m,point3,t2+.72,blade3,blade3*.31,blade3*.14,FROND,phase2*(.88+.3*R()))}}}}function graniteShelf(m,h){let shelf=[];for(let j=0;j<=27;j++){let row=[],r=j/27;for(let i=0;i<104;i++){let a=i*TAU15/104,lobe=(1+.077*cos41(a*3+.18)+.031*cos41(5*a-1.7))*r,x=5.31*sin41(a)*lobe,front=cos41(a),rear=1-smooth(-.92,-.38,front),z=(front>0?2.2:3.64)*front*lobe+.018-rear*lobe*lobe*(.64+.108*sin41(a*6)+.08*cos41(a*9)),seam=smooth(.74,.98,sin41(x*1.45+z*.64+.37*sin41(z*1.7)))*.049,fracture=abs32(z-(x*.391-.86+.16*sin41(x*1.57+.11*(z+552)))),fissure=(1-smooth(.02,.127,fracture))*smooth(-4.62,-3.87,x)*(1-smooth(1.94,2.59,x)),rough=.062*sin41(x*1.113+z*2.1)*sin41(z*1.53-.6*x)-seam-.081*fissure,contact=smooth(.48,.94,r)*rear,rounded=(.66+.25*sin41(a-.4)+.11*sin41(a*7))*mix(smooth(.76,1,r),smooth(.5,.99,r),rear)+contact*(.09*x+.06*sin41(a*11)),veins=z+x*.329+.13*sin41(x*1.13+z*.67),surfacePlate=smooth(-.61,-.49,veins)*(1-smooth(.06,.27,veins)),tipPlate=smooth(.7,.83,veins)*(1-smooth(1.18,1.35,veins)),overlap=smooth(-4.93,-4.18,x)*(1-smooth(-2.77,-2.47,x)),split=abs32(x+3.15+.18*z+.18*cos41(z*1.4)),hardEdge=overlap*smooth(-2.79,-1.37,z)*(1-smooth(.12,.99,z)),face2=(.068*surfacePlate-.051*tipPlate+.269*hardEdge-.125*(1-smooth(.054,.22,split))*hardEdge)*(1-smooth(.79,1,r)),roll=.041*sin41(x*1.63+z*.81)*(1-smooth(.76,1,r)),y=h+.16-.26*r*r-rounded+rough+face2+roll;row.push([x,y,552+z])}shelf.push(row)}for(let j=0;j<=27;j++)for(let i=0;i<104;i++){let a=(i+1)%104,b=(i+104-1)%104,along2=sub10(shelf[j][a],shelf[j][b]),out=sub10(shelf[min32(27,j+1)][i],shelf[max28(0,j-1)][i]),q=m.point(shelf[j][i],j?cross14(out,along2):up2,GRANITE2,1,0,0);if(j){let next=i===103?q-i:q+1;m.cell(q-104,next-104,next,q)}}let rim=shelf[27],footing2=rim.map(([x,y,z],i)=>{let a=i*TAU15/104,ledge2=.19+.13*cos41(7*a),q=[x+ledge2*sin41(a),y,z+ledge2*cos41(a)];return q[1]=min32(y-.18,groundY(q[0],q[2])-.31),q}),broken=rim.map((p,i)=>{let b=footing2[i],w=.38+.12*sin41(i*.38)+.067*cos41(i*1.3);return[mix(p[0],b[0],.82),mix(p[1],b[1],w),mix(p[2],b[2],.82)]});for(let i=0;i<104;i++){let k=(i+1)%104;rim[i][1]-footing2[i][1]<.31&&rim[k][1]-footing2[k][1]<.31||(m.rect(rim[i],rim[k],broken[k],broken[i],GRANITE2,.86+.096*cos41(i*.89)),m.rect(broken[i],broken[k],footing2[k],footing2[i],GRANITE2,.71+.081*cos41(i*.95)))}}function perch(axis,radii,x,side2){for(let i=1;i<axis.length;i++){let a=axis[i-1],b=axis[i];if(x<min32(a[0],b[0])||x>max28(a[0],b[0]))continue;let t=(x-a[0])/(b[0]-a[0]),r=mix(radii[i-1],radii[i],t);return[x,mix(a[1],b[1],t)+r*.68,mix(a[2],b[2],t)+clamp(side2,-r*.32,r*.32)]}return axis[0]}function sights(m,base,yakusugi,named){let here=z=>z>=base&&z<base+SPAN;if(here(8)&&cedar2(m,[path(8)+3.1,surface(3.1,8),8],1.17,19,!0),here(162)&&yakusugi)m.append(placeYakusugi(yakusugi,0,groundY));else if(here(162)){let p=[path(162),floor(162),162],left=shift3(p,-2,0,0),right=shift3(p,2.2,0,0);cedar2(m,onGround(left),1.05,21,!0);let arch=[onGround(left,-.48),shift3(left,.2,2.3,0),shift3(p,-.56,3.32,0),shift3(p,.58,3.22,0),shift3(right,-.58,2,0),onGround(right,-.43)],widths=[1.04,.64,.69,.52,.57,.95];m.tube(arch,widths,LOG2,11);for(let j=0;j<11;j++){let x=p[0]+m.R()*2.2-1,side2=-.35+m.R()*.67;fern2(m,perch(arch,widths,x,side2),.32+m.R()*.43)}}if(here(222)&&hutGeometry(m,{path,floor,groundY}),here(243)&&yakusugi)m.append(placeYakusugi(yakusugi,1,groundY));else if(here(243)){let p=[path(244)+-2.98,surface(-2.98,244),244];cedar2(m,p,1.42,22,!0);let R=m.R,hub=shift3(p,.2,12.4,.4);for(let j=0;j<7;j++){let a=TAU15*j/7,k=1.23+R()*1.22,top=10.6+R()*4.8,q=ring(hub,a,k*.42,.77+R()),r=ring(q,a,k*.78,top*.52),tip2=ring(r,a,k*.37,top*.52);m.tube([hub,q,r,tip2],[.46,.36,.23,.045],BARK2,9,.86+R()*.25);for(let i=0;i<6;i++)m.spray(ring(r,a,.8+i*.21,1.13*i),a+i*2.4,2.2+R()*1.35,2.04+R()*.67,.32+R()*1.34,i%2?LEAF5:NEEDLE2,1.06)}for(let j=0;j<9;j++){let a=TAU15*R(),q=ring(p,a,1.9+R()*1.45,.1),d2=q[0]-path(q[2]);abs32(d2)>1.1&&fern2(m,[q[0],groundY(q[0],q[2])-.025,q[2]],.54+R()*.64)}}if(here(285)){let R=m.R;for(let i=0;i<24;i++){let z=286+R()*13,d=-2.58-R()**1.5*5.36,point3=[path(z)+d,surface(d,z),z],k=.31+R()*.88;i%2===0&&(m.rock(shift3(point3,0,-.26*k,0),k,k*(.55+R()*.75),k*.92,ROCK3,.86+R()*.32,11,.81,"rockbank"),mossMat(m,shift3(point3,0,-.02,0),k*.91,k*.7,1.13,i%4===0)),fern2(m,onGround(point3,-.025),.3+R()*.69)}let a0=(d,z,y)=>[path(z)+d,surface(d,z)+y,z],axis=[a0(-3.05,286.93,.46),a0(-3.7,287.84,.62),a0(-4.15,289.26,.51),a0(-3.64,290.72,.52),a0(-3.28,292.71,.44),a0(-2.54,294.87,.22)],sizes=[.68,.72,.62,.55,.49,.29],logIndex=m.n;m.tube(axis,sizes,LOG2,16,.92,1);let loft=17;packNurseShelves(m,logIndex,loft,STRIDE5,groundY);let photos=[[.03,.16],[.49,.72],[.81,.46]];for(let i=0;i<axis.length-1;i++)for(let j=0;j<loft-1;j++){let pa=(logIndex+i*loft+j)*STRIDE5,qa=pa+STRIDE5*loft,ra=qa+STRIDE5;if(!(m.v[pa+4]<.04||sin41(i*1.7+j*.94)>.79))for(let[f4,g]of photos){let at=[0,1,2].map(k=>(1-f4)*m.v[pa+k]+f4*mix(m.v[qa+k],m.v[ra+k],g)),N2=unit14(...[3,4,5].map(k=>(1-f4)*m.v[pa+k]+f4*mix(m.v[qa+k],m.v[ra+k],g))),size=(.057+R()**1.58*.18)*(1+.21*sin41(i+j));m.tuft(shift3(at,N2[0]*.012,N2[1]*.012,N2[2]*.012),N2,size,.65+.33*R(),Math.round(R()*823641))}}let p=axis[0],forward=unit14(...sub10(axis[1],p)),side2=cross14(up2,forward),crown=cross14(forward,side2),around=(a,r,slide)=>p.map((v,j)=>v+r*(cos41(a)*side2[j]+sin41(a)*crown[j])+forward[j]*slide),center=around(0,0,.041),cut=sizes[0]*.96;for(let i=0;i<21;i++){let a=TAU15*i/21,b=TAU15*(i+1)/21,ra=cut*(.88+.105*cos41(5*a)),rb=cut*(.88+.105*cos41(5*b)),split=.042*sin41(a*11+2)+.14*R()**2,l=around(a,ra,-split),r=around(b,rb,.04*sin41(b*11)),curl=around(a+.08,ra*(.88+.2*R()),-split-.1-R()*.27),mid2=around(a+.07,ra*(.4+.17*R()),.04*sin41(a*4));m.rect(center,l,mid2,r,SPLINTER,.57+.29*R()),i%4!==0&&m.rect(l,r,curl,mid2,SPLINTER,.7+.2*R()),sin41(a)>.19&&i%2===0&&m.tuft(l,unit14(...sub10(l,center)),.115,.83+i/70,435+i*743)}for(let j=0;j<12;j++){let a=.27+j*2.39,pos=around(a,cut*(.27+.22*R()),-.023-R()*.032),t=.033+.09*R();leafBlade(m,pos,a*.67,t,t*(.23+.17*R()),t*.33,FROND,.65+.43*R(),-.3)}let stump=axis[2],branch=shift3(stump,-.73,.35,.2);m.tube([stump,branch,shift3(branch,-.63,.25,-.28)],[.24,.17,.072],ROOT,9,.83,.68),m.rock(shift3(axis[1],.52,-.26,.02),.68,.49,.79,ROCK3,.81,11,1.18),m.rock(shift3(axis[4],-.31,-.18,-.16),.82,.51,.69,ROCK3,.78,10,.94);for(let k=1;k<axis.length;k++){let at=shift3(axis[k],k%2?.12:-.24,sizes[k]*.82,-.065);if(fernShape(m,at,.58+R()*.43,k<=2,.81+.18*R()),k%2){let p2=shift3(at,-.37,-.17,.17),size=.32+R()*.31,seat=m.nativeFlora?m.solidAt(p2,max28(0,m.m-24e3)-max28(0,m.m-24e3)%3):null;fern2(m,p2,size,FERN2,seat)}}for(let i=0;i<4;i++){let z=287.23+i*1.07,d=-2.15-i*.23;litterPile(m,a0(d,z,0),.23+.08*R(),11)}}if(here(296.6)&&(oldGrowth(m,-5.77,296.6,15.7,-.9),oldGrowth(m,6.44,304.1,18.9,.43)),here(295)){let p=[path(295)+3.6,surface(3.6,295),295];cedar2(m,p,1.43,23,!0);let branch=[shift3(p,0,5,.3),shift3(p,-3,4.4,-.7),shift3(p,-6.1,4.51,-.1),shift3(p,-9.8,5.8,-1.1)],widths=[.52,.31,.22,.09];m.tube(branch,widths,LOG2,8);for(let j=0;j<17;j++){let x=p[0]-m.R()*6,side2=m.R()-.95;fern2(m,perch(branch,widths,x,side2),.45)}}if(here(356)&&named){for(let i of[0,1])m.append(placeNamedTree(named,i,groundY));namedTreePlaque(m,353.98,-2.04,67,groundY)}else if(here(356)){let a=[path(357)+-2.53,surface(-2.53,357),357],b=[path(361)+2.86,surface(2.86,361),361];cedar2(m,a,.98,23.4,!0),cedar2(m,b,1.17,20.4,!0);for(let j=0;j<22;j++){let t=m.R(),q=m.R()*2+.16,s=j%2?-1:1,e=s*(1.48+.41*q),pz=355+t*9,at=[path(pz)+e,surface(e,pz)-.03,pz];j%6===0?fernShape(m,at,.35+q*.17,!1,.85):fern2(m,at,.21+q*.16)}}if(here(390)&&named&&(m.append(placeNamedTree(named,2,groundY)),namedTreePlaque(m,387.83,2.07,68,groundY)),here(414)){rootedSaddle(m,{path,floor,groundY,limit,random,cedar:cedar2,fern:fern2}),saddleRestDressing(m,{path,floor,groundY,limit,random});let p=[path(420)-1.86,floor(420),420];m.box(shift3(p,.24,1.46,0),1.18,.3,.12,WOOD4),m.box(shift3(p,-.14,1.12,0),1,.23,.12,WOOD4);let face2=(dx,y,w,h,s)=>m.rect(shift3(p,dx-w,y+h,-.064),shift3(p,dx+w,y+h,-.064),shift3(p,dx+w,y-h,-.064),shift3(p,dx-w,y-h,-.064),SIGN,s);face2(.24,1.46,.54,.125,1),face2(-.14,1.12,.43,.096,.6)}if(here(552)){let h=floor(552),R=m.R,before=m.m;graniteShelf(m,h);let last2=m.m,shelfTop=bedSamples(m,before,last2,k=>k===GRANITE2,547,557);summitShoulder(m,{floor,groundY,END:552,shelfTop});for(let[x,d,rx,rz]of[[-4.8,-.61,1.32,1.38],[-3.46,1.06,.85,.72],[4.93,1.18,.64,.57],[4.65,-2.35,.94,1.54],[1.9,-2.6,1.12,.62]])m.rock([x,h-.94-R()*.45,552+d],rx,.41+.29*R(),rz,TALUS,.8+.11*R(),13);for(let s of[-1,1])for(let i=0;i<60;i++){let z=541+14*R(),d=s*(2.7+R()*2.5);if(z>552-2.9&&abs32(d)<4.8)continue;let size=.59+R()*.51;if(i%4===0)fern2(m,[path(z)+d,groundY(path(z)+d,z),z],size*.64,BUSH);else for(let q=0;q<22;q++)R()}summitHeath(m,{path,groundY,shelfTop,END:552,random}),summitChips(m,{path,limit,groundY,shelfTop,random});for(let i=0;i<81;i++){let z=552+1.42+R()**1.22*26.9,d=-5.53-.31*(z-552)-R()**1.41*12.2;if(z<552+3.1&&d>-5.6)continue;let root=[path(z)+d,surface(d,z)-.08,z],size=(.53+R()**1.3*1.32)*(1+.037*max28(0,z-552));summitCrown(m,root,size,i%4===0||z<560&&i%2===0)}summitRemnants(m,{path,groundY});for(let i=0;i<9;i++)R();for(let k=0;k<43;k++){let z=553+R()**1.41*20.4,d=-4.4-R()**1.2*13.2,p=[path(z)+d,surface(d,z)-.08,z];if(fern2(m,p,.61+R()*.77,BUSH),k===12&&z>556&&d<-11){let q=shift3(p,-.39,2.68,.16),tip2=shift3(q,.34,2.68+R()*.7,-.19);m.tube([p,q,tip2],[.31,.175,.038],SNAG2,8,.72+R()*.27);for(let j=0;j<3;j++){let a=R()*TAU15,start=shift3(q,0,.48+j*.59,0);m.tube([start,ring(start,a,.61+j*.17,.19),ring(start,a+.11,1.06+j*.2,.49)],[.091,.048,.009],SNAG2,6,.9)}}}}}function chunk(i,nativeFlora=null,yakusugi=null,named=null){let m=new Mesh(121031+i*11593),base=SPAN*i;m.stems=[];let useNative=Array.isArray(nativeFlora)&&(bedding(base+.001)||bedding(base+SPAN-.001)||bedding(base+SPAN*.5));return m.nativeFlora=useNative?nativeFlora:null,terrain(m,base),base<552&&(footway(m,base),stoneWalk(m,base,SPAN,{path,floor,groundY,wetBank}),packKuguriTimbers(m,base,SPAN,{path,floor,groundY}),treadRoots(m,base,SPAN,{groundY,random},wetBank),roughClimb(m,base),scrambleRibs(m,base,SPAN,{path,floor,limit,groundY,random}),forest(m,base),litter(m,base),packGroveLeafPockets(m,base,SPAN,{path,limit,groundY,wetBank,random}),waterways(m,base),shelterSprigs(m,base),dressFordBank(m,base,SPAN,{path,groundY,wetBank,random}),mossSeep(m,base,SPAN,{path,groundY,random})),sights(m,base,yakusugi,named),arrivalGarden(m,base,SPAN,{groundY,wetBank,random}),paintAncientGrove(m,base,{path,floor,limit,groundY,random,fern:fern2,nativeFlora:useNative}),packEntryBluffs(m,base,SPAN,{path,groundY,wetBank,random}),hiryuWallPlates(m,base,SPAN,{path,groundY,stream}),packEntryRaincourse(m,base,SPAN,{path,groundY,stream}),packCreekGarden(m,base,SPAN,{path,limit,groundY,wetBank,random}),packEntryBankPlants(m,base,SPAN,{path,limit,groundY,wetBank}),packEpiphyteFerns(m,base,SPAN,{path,limit,groundY,wetBank,random}),{...m.pack(),stems:m.stems}}function hash(x,y){let h=Math.imul(79847,x)^Math.imul(234791,y);return h=Math.imul(h^h>>>15,73244475),((h^h>>>13)>>>0)/4294967296}function noise(x,y){let u2=Math.floor(x),v=Math.floor(y),a=smooth(0,1,x-u2),b=smooth(0,1,y-v);return mix(mix(hash(u2,v),hash(u2+1,v),a),mix(hash(u2,v+1),hash(u2+1,v+1),a),b)}var anboCenter=z=>13.6+21*sin41(z*.017+1.6)+8.5*sin41(z*.055+.13)+.097*(z-201),anboElevation=z=>-36-.065*(z-115)+2.7*sin41(.025*(z-70));function landscape(){let m=new Mesh(529,153e3),slices=600,rows4=39,layers2=[[43,-31,17,.62],[116,-34,35,.98],[291,-14,66,1],[635,36,99,1.38],[1020,89,107,1.24],[1750,94,148,1.37]];for(let k=0;k<layers2.length;k++){let[radius,h,depth,size]=layers2[k],offset=k*4.81,points=[];for(let j=0;j<=rows4;j++){let list2=[];for(let i=0;i<slices;i++){let a=i*TAU15/slices,dx=sin41(a),dz=cos41(a),peak=a2=>Math.exp(-a2*a2),front=Math.atan2(dx,dz),t=j/rows4,fold=.32*sin41(5*a+offset)+.25*sin41(13*a-offset*.48)+.07*sin41(22*a+offset),rise2=k===3?1.13*peak((front-.145)/.245)+.3*peak((front+.51)/.35):k===2?.22+abs32(dx)*.8:k<2?abs32(dx)*1.3-.25:.44,r=radius*(.35+t*.96+fold*.23),x=r*dx,z=r*dz,channel2=sin41(4*a-offset)*.12,tt=t-.69-.08*sin41(3*a+offset)-.039*sin41(9*a-offset),detail=0;for(let b=1;b<=32;b*=2){let stream2=.4-abs32(noise((x/radius*6+offset+tt*.7)*b,z/radius*7*b)-.5),ridge=.32-abs32(noise((a*6.1-tt*1.9+channel2+offset)*b,t*2.6*b)-.5);detail+=(stream2*.36+ridge*.29)/pow2(b,.79)}let shape2=h+depth*(rise2+fold*.48+detail-size*2.27*abs32(tt)),low=-(.48*radius+38),y=mix(low,shape2,smooth(0,.55,t)*(1-smooth(.78,1,t)));if(k<4&&z>49&&z<406){let d=abs32(x-anboCenter(z)),channel3=band(49,71,343,406,z)*(1-smooth(6.3,65+z*.091,d)),riverbed=anboElevation(z)-.51+max28(0,d-3.9)*(.61+.4*fold);y=mix(y,mix(riverbed,min32(y+6,riverbed),smooth(12,60,d)),channel3)}list2.push([x,y,z+552])}points.push(list2)}for(let j=0;j<=rows4;j++)for(let i=0;i<slices;i++){let q=(i+1)%slices,r=(i+slices-1)%slices,tangent=sub10(points[j][q],points[j][r]),radial=sub10(points[min32(rows4,j+1)][i],points[max28(0,j-1)][i]),n=cross14(radial,tangent),a=m.point(points[j][i],n,RIDGE,1,k,i/slices);if(j){let b=i===slices-1?a-i:a+1;m.cell(a-slices,b-slices,b,a)}}}for(let i=0;i<=174;i++){let a=i/174,z=68+a*280,x=anboCenter(z),bend2=(anboCenter(z+.29)-anboCenter(z-.29))/.58,y=anboElevation(z)+.13+min32(a,1-a)*.23,width=(.43+.13*sin41(z*.135)+.14*cos41(z*.061))*band(.23,.36,.88,1,a)*(.2+.8*(1-band(.46,.51,.57,.63,a))),r=m.n;for(let j of[-1,1])m.point([x+j*width,y,552+z-j*bend2*width],up2,ANBO,1,j,a);i&&m.cell(r-2,r-1,r+1,r)}return m.pack()}function detailWindow(z,low=!1){let i=Math.floor(z/DETAIL_SPAN),radius=low?1:2;return Array.from({length:radius*2+1},(_,n)=>i+n-radius).filter(k=>k>=-2&&k<=Math.floor(552/DETAIL_SPAN))}function leafBlade(m,p,a,length,width,rise2,kind,l,roll=0){let tip2=ring(p,a,length,rise2),mid2=ring(p,a,length*.56,rise2*.56+.066*length),b=ring(mid2,a+PI20/2,width,width*roll),c=ring(mid2,a-PI20/2,width*.86,-width*roll);m.rect(p,b,tip2,mid2,kind,l),m.rect(p,mid2,tip2,c,kind,l*.84)}function fernShape(m,p,size,density,shade){let R=m.R,base=TAU15*R(),selector=R(),type=selector<.28?1:selector>.83?2:0,count=density?7:5;for(let j=0;j<count;j++){let a=base+2.38*j+R()*.3,l=size*(.5+R()*.6),r=(type===1?.2:.42)+R()*.47,f4=u2=>ring(p,a,u2*l,l*(sin41(u2*PI20*(type===2?.69:.91))*r+u2*(type===2?.48:.14))),stems=[f4(0),f4(.28),f4(.66),f4(1)];m.tube(stems,[.012,.009,.006,.002].map(k=>k*size),FROND,3,shade*1.13);let slots2=type===1?density?7:5:density?10:7;for(let k=1;k<=slots2;k++){let t=k/(slots2+1),at=f4(t),span=l*max28(.02,((type===1?.23:.14)+.08*sin41(t*PI20))*(1-t*.61));for(let s of[-1,1]){let dir2=a+s*(.88+(1-t)*.43),w=span*(.67+.45*R()),h=w*(.52-.56*t),wide=type===1?.26+.16*R():.105+.1*R();if(leafBlade(m,at,dir2,w,w*wide,h,FROND,shade*(.79+.34*R())*(type===1?1.01:.94),.58*Math.sin(t*TAU15+s)),density&&type!==1&&k<7&&R()<.52){let q=ring(at,dir2,w*.39,h*.82);leafBlade(m,q,dir2-s*.8,w*.37,w*.075,w*.06,FROND,shade*.82)}}}leafBlade(m,f4(.84),a,l*.19,l*.04,.035,FROND,shade*1.15)}}function mossMat(m,p,rx,rz,strength,rich){let R=m.R,n=rich?12:7;for(let j=0;j<n;j++){let a=TAU15*R(),r=R()**.74,q=shift3(p,rx*cos41(a)*r,0,rz*sin41(a)*r),d=q[0]-path(q[2]),s=(.045+R()**1.46*.16)*strength;if(climbMossMatSite(q[2],d,s)&&!wetBank(d,q[2],.3)&&(m.climbMossMatCount||0)<28){q[1]=groundY(q[0],q[2])+s*.04;let ry2=s*(.31+R()*.54),rockRz2=s*(.7+R()*.52),tone3=.74+.54*R(),before=m.n,faces2=m.m;m.rock(q,s,ry2,rockRz2,MOSS2,tone3,5),m.n=before,m.m=faces2;let crown2=packClimbMossMat(m,q,s,ry2,rockRz2,tone3,a,groundY),plant2=[q[0],crown2,q[2]];rich&&j%3===0&&m.tuft(plant2,up2,s*.44,.76+.58*R(),Math.floor(R()*11243731)),rich&&j%3===0&&leafBlade(m,plant2,a+.7,s*1.15,s*.17,s*.62,MOSS2,1.14),m.climbMossMatCount=(m.climbMossMatCount||0)+1;continue}if((q[2]<213||q[2]>321)&&!slopeMossSite(q,s,path,groundY)){if(q[1]=surface(d,q[2])+s*.04,m.rock(q,s,s*(.31+R()*.54),s*(.7+R()*.52),MOSS2,.74+.54*R(),5),rich&&j%3===0&&m.tuft(shift3(q,0,s*.57,0),up2,s*.44,.76+.58*R(),Math.floor(R()*11243731)),rich&&j%3===0){let plant2=shift3(q,0,s*.51,0);leafBlade(m,plant2,a+.7,s*1.15,s*.17,s*.62,MOSS2,1.14)}continue}q[1]=groundY(q[0],q[2])+s*.04;let ry=s*(.31+R()*.54),rockRz=s*(.7+R()*.52),tone2=.74+.54*R(),start=m.n,center=m.rock(q,s,ry,rockRz,MOSS2,tone2,5),fitted=conformMossCushion(m,start,m.n,q,s,ry,rockRz,groundY),crown=mix(center+ry*.67,groundY(q[0],q[2])+ry*.53,fitted),plant=[q[0],crown,q[2]];rich&&j%3===0&&m.tuft(plant,up2,s*.44,.76+.58*R(),Math.floor(R()*11243731)),rich&&j%3===0&&leafBlade(m,plant,a+.7,s*1.15,s*.17,s*.62,MOSS2,1.14)}}function litterPile(m,p,radius,count){let R=m.R;for(let j=0;j<count;j++){let a=R()*TAU15,r=R()**1.04*radius,q=ring(p,a,r,.023),d=q[0]-path(q[2]);q[1]=surface(d,q[2])+.023+R()*.016;let l=.04+.129*R()**1.6,w=l*(.14+.2*R()),heading2=a+3*R(),lift=.009+R()*.016,tint=R(),curl=R()-.5;q[2]>273&&q[2]<319?j%3!==1&&packTreadLeaf(m,q[0],q[2],heading2,l*.94,tint,groundY):!boardwalkAt(q[2])&&j%4!==1&&packTreadLeaf(m,q[0],q[2],heading2,l*1.1,tint,groundY,(x,z)=>z>17&&!boardwalkAt(z)&&!wetBank(x-path(z),z,.09))}}function wetWood(m,z,low){let R=m.R,suspension=z>52,width=suspension?1.46:1.83,height=floor(z),center=path(z),material=suspension?FIXING:PEBBLE;for(let s of[-1,1]){let d=s*(width*.33+R()*.033);if(m.rock([center+d,height-.004,z],.025+.008*R(),.012,.021,FIXING,1.1,6),z%(suspension?1:2)===0){let p=[center+s*(width*.5-.037),height,z];if(suspension){let n=m.n,face2=m.m;for(let h of[.49,1.002])m.box(shift3(p,0,h,0),.087,.099,.098,material,1.08),m.rock(shift3(p,-s*.048,h,0),.017,.026,.024,FIXING,.78,5);z>55&&z<89&&(m.n=n,m.m=face2)}else{for(let j=0;j<(low?3:5);j++){let u2=.34+j*.115+R()*.09,q=shift3(p,-s*.048,u2,(R()-.5)*.047);m.rock(q,.019+R()*.027,.032+R()*.039,.028,MOSS2,.82+.3*R(),6,0,"attached")}m.box(shift3(p,-s*.015,1.016,0),.151,.046,.147,22,.72,R()*.06)}}}if(R()<.42&&!suspension){let p=[center+(R()-.5)*1.4,height+.008,z+.09];leafBlade(m,p,R()*TAU15,.11+R()*.1,.028,.021,DRY_LEAF,.83+.3*R())}}function closeDetail(tile,low=!1,nativeFlora=null){let useNative=Array.isArray(nativeFlora),m=new Mesh(928316+tile*10861,low?4500:12e3),R=m.R,base=tile*DETAIL_SPAN,rich=!low,byTrail=(d,z,y=0)=>onGround([path(z)+d,0,z],y);for(let i=0;i<(rich?85:49);i++){let z=base+(i+R())*DETAIL_SPAN/(rich?85:49),garden=band(241,275,382,403,z),bridge=band(49,55,89,97,z),edge=smooth(531,548,z),s=R()>.5?1:-1,d=s*(1.1+R()**1.9*(rich?7:5.35)),habitat=.53+.27*sin41(z*.73+s*4.16)+.16*cos41(d*1.8+z*.27);if(edge>.78){if(i%4===0&&abs32(d)>2.6){let h=floor(z),top=min32(h+.01,surface(d,z)),size=.19+R()**1.55*.55;m.rock([path(z)+d,top-.135,z],size,.17+R()*.16,size*1.44,TALUS,.78+R()*.28,11),z<=552&&abs32(d)>3.25&&R()<.65&&fernShape(m,byTrail(d,z,-.025),.37+R()*.44,!1,.86)}else if(i%3===1&&z<552&&abs32(d)<2.8){let a=.075+R()*.2;m.rock(byTrail(d,z,-.038),a,.045+R()*.035,a*1.2,TALUS,1+R()*.3,7)}continue}if(z>55&&z<89&&abs32(d)<2.7||z>212&&z<231&&d>0&&abs32(d)<10||z>400&&z<424&&abs32(d)>3.1&&R()<.68)continue;let nearRiver=wetBank(d,z,.25);if((i%5===1||nearRiver)&&(!nearRiver||bridge<.78)){let a=.038+R()**2*.27,p=byTrail(d,z,a*.08),ry=a*(.42+R()*.66),rz=a*(.64+R()*.72),shade=.78+R()*.39,v=m.n,faces2=m.m;m.rock(p,a,ry,rz,PEBBLE,shade,rich?7:6);let contact=hiryuWallPebble(p,a,rz,groundY,stream(z).h);if(contact==="omit")m.n=v,m.m=faces2;else if(contact==="seat")for(let j=v*STRIDE5;j<m.n*STRIDE5;j+=STRIDE5){let q=m.v.subarray(j,j+3);m.v[j+1]=seatWallPebble(q,m.v[j+9],a,groundY)}}if(!nearRiver){if(habitat+.245*garden>.605&&abs32(d)>1.43&&i%2===0){let p=byTrail(d,z);mossMat(m,p,.34+R()*.57,.19+R()*.49,.79+R()*.59,rich&&abs32(d)<3.37)}if(z>17&&bridge<.4&&i%4===0&&habitat>.51){let d0=s*(limit(z)+.13+R()*.63);litterPile(m,byTrail(d0,z),.17+R()*.3,rich?11:5)}if(abs32(d)>1.54&&i%(rich?7:11)===2&&habitat+.36*garden>.47){let p=byTrail(d,z,-.04),size=(.39+R()**1.3*.72)*(1+.21*garden),hidden=useNative&&reservesFlora(d,z),verts=m.n,faces2=m.m,graft=!hidden&&useNative&&m.planted<(low?3:5)&&size>.49&&packBeddedFlora(nativeFlora,p,size,TAU15*Math.abs(sin41(z*2.3+d)),!1,groundY);fernShape(m,p,size,rich&&abs32(d)<3.8,.76+.42*R()),rich&&abs32(d)<2.9&&R()<.46&&fernShape(m,byTrail(d+s*.38,z+.34),size*.66,!1,1.09),(hidden||graft)&&(m.n=verts,m.m=faces2),graft&&(m.append(graft),m.planted++)}if(z>92&&z<527&&i%12===3&&abs32(d)>1.42&&abs32(d)<4.5){let a=TAU15*R(),p=byTrail(d,z,.078),k=.46+.97*R(),q=ring(p,a,k,.05),r=ring(p,a+.32,k*.43,.066),conform=x=>{let w=x[0]-path(x[2]);return x[1]=(x[2]>150?groundY(x[0],x[2]):surface(w,x[2]))+.04,abs32(w)<limit(x[2])&&(x[1]=min32(x[1],floor(x[2])+.02)),x};if(z>150){let twig=seatFallenTwig([p,r,q],{groundY,path,floor,limit});m.tube(twig.points,twig.radii,LOG2,5,.69)}else m.tube([p,conform(r),conform(q)],[.065,.042,.01],PEBBLE,5,.75)}}}for(let i=0;i<DETAIL_SPAN*(rich?4:2);i++){let z=base+i*(rich?.25:.5);(z>=-5&&z<17||z>=55&&z<=89)&&wetWood(m,z,low)}return packTreadGravel(m,base,DETAIL_SPAN,{random,path,limit,floor,groundY,wetBank},low),m.pack()}var allowed2=z=>z>=170&&z<190||z>=250&&z<320||z>=340&&z<390,empty=()=>({vertices:new Float32Array(0),indices:new Uint32Array(0)});function pathNeedleLitter(tile,lite){let start=tile*DETAIL_SPAN,end=start+DETAIL_SPAN;if(!allowed2(start+DETAIL_SPAN*.5))return empty();let R=random(641331^tile*892093917),v=[],ix=[],valid2=(x,z)=>{let d=x-path(z);return allowed2(z)&&z>start+.012&&z<end-.012&&Math.abs(d)<Math.min(1.28,limit(z)+.16)&&!wetBank(d,z,.1)};for(let group=0;group<(lite?22:30);group++){let z=start+.48+R()*(DETAIL_SPAN-.96),side2=R()<.5?-1:1,offset=R()<.27?(R()-.5)*.88:side2*(.52+.63*R()),x=path(z)+offset,angle=R()*Math.PI*2;for(let j=0;j<(lite?5:8);j++){let a=angle+(R()-.5)*4.4,xx=x+(R()-.5)*.39,zz=z+(R()-.5)*.54,dx=Math.sin(a),dz=Math.cos(a),length=.039+.083*R(),width=.004+.007*R(),points=[[-.5,0,.003],[-.07,-.5,.006],[.23,.58,.009],[.5,0,.005]].map(([t,k,h])=>{let X2=xx+dx*length*t+dz*width*k,Z=zz+dz*length*t-dx*width*k;return[X2,groundY(X2,Z)+h,Z]});if(!points.every(p=>valid2(p[0],p[2]))||[[0,2,1],[1,2,3]].some(f4=>{let p=f4.map(i=>points[i]),X2=(p[0][0]+p[1][0]+p[2][0])/3,Z=(p[0][2]+p[1][2]+p[2][2])/3,h=(p[0][1]+p[1][1]+p[2][1])/3-groundY(X2,Z);return h<-.002||h>.017}))continue;let base=v.length/STRIDE5,shade=.68+.29*R(),kind=R()<.58?56:57;for(let k=0;k<points.length;k++){let p=points[k],e=.025,u2=groundY(p[0]-e,p[2])-groundY(p[0]+e,p[2]),w=groundY(p[0],p[2]-e)-groundY(p[0],p[2]+e),n=Math.hypot(u2,.05,w)||1;v.push(...p,u2/n,.05/n,w/n,kind,shade,k===1?0:k===2?1:.5,k/3)}ix.push(base,base+2,base+1,base+1,base+2,base+3)}}return{vertices:new Float32Array(v),indices:new Uint32Array(ix)}}var{sin:sin42,cos:cos42,PI:PI21,abs:abs33,hypot:hypot37}=Math,allowed3=z=>z>=170&&z<190||z>=250&&z<320||z>=340&&z<390,empty2=()=>({vertices:new Float32Array(0),indices:new Uint32Array(0)});function pathLeafDrift(tile,lite){let start=tile*DETAIL_SPAN,end=start+DETAIL_SPAN;if(!allowed3(start+DETAIL_SPAN*.5))return empty2();let R=random(274229^tile*1810032173),v=[],ix=[],valid2=(x,z)=>{let d=x-path(z),w=limit(z);return allowed3(z)&&z>start+.015&&z<end-.015&&abs33(d)>w*.5&&abs33(d)<1.24&&!wetBank(d,z,.1)};for(let i=0;i<(lite?8:19);i++){let z=start+.45+(i+R()*.83)*9.1/(lite?8:19),side2=R()<.5?-1:1,center=path(z)+side2*(.69+.27*R()),tilt=(R()-.5)*1.94+side2*.35,abundance=3+Math.floor(R()*5);for(let j=0;j<abundance;j++){let f4=R(),xx=center+side2*(.17*f4-.07)+(R()-.5)*.095,zz=z+(R()-.5)*.44,angle=tilt+(R()-.5)*3.1,dx=sin42(angle),dz=cos42(angle),len2=.047+.113*R()**1.1,wide=len2*(.18+.19*R()),curl=.005+.02*R()**1.9,twist=(R()-.5)*.47,shade=.48+.36*R(),type=R()<.64?56:57,pts=[];for(let row=0;row<5;row++){let s=row*.25,taper=.061+.939*sin42(PI21*s)**1.15;for(let k=-1;k<=1;k++){let a=len2*(s-.5),b=wide*taper*(k+twist*sin42(s*PI21)),X2=xx+a*dx+b*dz,Z=zz+a*dz-b*dx;if(!valid2(X2,Z))continue;let Y=groundY(X2,Z)+.006+curl*(.14+.6*s*s+.17*abs33(k))+.007*taper*(k===0?1:0);pts.push([X2,Y,Z])}}if(pts.length!==15)continue;let base=v.length/STRIDE5;for(let row=0;row<5;row++)for(let k=0;k<3;k++){let p=pts[row*3+k],a=pts[row*3+Math.max(0,k-1)],b=pts[row*3+Math.min(2,k+1)],low=pts[Math.max(0,row-1)*3+k],high=pts[Math.min(4,row+1)*3+k],u2=b.map((x,i2)=>x-a[i2]),w=high.map((x,i2)=>x-low[i2]),n=[u2[1]*w[2]-u2[2]*w[1],u2[2]*w[0]-u2[0]*w[2],u2[0]*w[1]-u2[1]*w[0]],h=(hypot37(...n)||1)*(n[1]<0?-1:1);if(v.push(...p,...n.map(x=>x/h),type,shade,k*.5,row*.25),row&&k){let q=base+row*3+k;ix.push(q-4,q-3,q,q-4,q,q-1)}}}}return{vertices:new Float32Array(v),indices:new Uint32Array(ix)}}function appendDetail(old,leaves2){if(!leaves2.indices.length)return old;let vertices=new Float32Array(old.vertices.length+leaves2.vertices.length);vertices.set(old.vertices),vertices.set(leaves2.vertices,old.vertices.length);let indices=new Uint32Array(old.indices.length+leaves2.indices.length);indices.set(old.indices);let off=old.vertices.length/STRIDE5;for(let j=0;j<leaves2.indices.length;j++)indices[old.indices.length+j]=leaves2.indices[j]+off;return{vertices,indices}}function addPathLeafDrift(old,tile,lite){return appendDetail(appendDetail(old,pathLeafDrift(tile,lite)),pathNeedleLitter(tile,lite))}var clamp5=x=>Math.min(.984,Math.max(.016,x)),point=(x,y)=>[clamp5(x),clamp5(y)];function broadleafCrown(seed2,fullness=0){let r=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,center=t=>point(.5+.033*Math.sin(t*6.1)-.021*Math.sin(t*12),.017+.955*t),stem=Array.from({length:19},(_,i)=>center(i/18)),axes2=[];for(let i=0;i<22;i++){let t=.052+.039*i+(r()-.5)*.039,a=center(t),s=i%7===1||i%7===2||i%7===4?-1:1,ext=(.1+.34*r())*(.64+.36*Math.sin(t*Math.PI)**.58)+.036,reach=(.073+.116*r())*(1-.61*t),b=point(a[0]+s*ext*.37,a[1]+reach*.13+(r()-.5)*.056),c=point(a[0]+s*ext,a[1]+reach),leaves2=[],count=4+Math.floor(5*r());for(let j=0;j<count;j++){let u2=.1+.84*(j+.36+.32*r())/count,v=1-u2,root=[v*v*a[0]+2*u2*v*b[0]+u2*u2*c[0],v*v*a[1]+2*u2*v*b[1]+u2*u2*c[1]],sin54=j%2?-1:1,cluster=.5+.5*Math.sin(i*.83+j*.69+.85),length=(.087+.077*r())*(.94-.4*u2)*(1+fullness*(.088+.195*cluster)),dx=s*length*(.39+.77*r()),tip2=point(root[0]+dx,root[1]+sin54*length*(.39+.51*r())),width=(.174+.156*r())*(1+fullness*(.055+.16*cluster)),kink=(r()-.5)*.54;leaves2.push({root,tip:tip2,width,kink,u:u2})}axes2.push({a,b,c,leaves:leaves2,width:.0087-.0041*t})}return{stem,axes:axes2}}function paintBroadleafCrown(g,seed2,fullness=0){let cv=([x,y])=>[256*x,256*y],{stem,axes:axes2}=broadleafCrown(seed2,fullness);g.beginPath(),g.moveTo(...cv(stem[0]));for(let at of stem.slice(1))g.lineTo(...cv(at));g.lineWidth=2.9,g.stroke();for(let{a,b,c,leaves:leaves2,width}of axes2){g.beginPath(),g.moveTo(...cv(a)),g.quadraticCurveTo(...cv(b),...cv(c)),g.lineWidth=256*width,g.stroke();for(let{root,tip:tip2,width:width2,kink}of leaves2){let[x,y]=cv(root),[ex,ey]=cv(tip2),dx=ex-x,dy=ey-y,baseX=x+.17*dx,baseY=y+.17*dy;g.beginPath(),g.moveTo(x,y),g.lineTo(baseX,baseY),g.lineWidth=.91,g.stroke(),g.beginPath(),g.moveTo(baseX,baseY);let right=width2*(1+kink),left=width2*(1-kink);g.bezierCurveTo(x+dx*.29-dy*right,y+dy*.29+dx*right,x+dx*.74-dy*right*.81,y+dy*.74+dx*right*.81,ex,ey),g.bezierCurveTo(x+dx*.85+dy*left*.52,y+dy*.85-dx*left*.52,x+dx*.34+dy*left,y+dy*.34-dx*left,baseX,baseY),g.fill()}}}var point2=(x,y)=>[Math.max(.013,Math.min(.987,x)),Math.max(.013,Math.min(.987,y))],curve5=(a,b,c,t)=>point2((1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1]);function cedarNeedleWhorls(seed2){let random2=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,at=t=>point2(.495+.044*Math.sin(t*5.3)+.014*Math.sin(t*11.1),.017+.951*t),spine=Array.from({length:19},(_,i)=>at(i/18)),sprays=[];for(let j=0;j<25;j++){let t=.049+j*.0361+(random2()-.5)*.02,s=j%5===2||j%5===3||j%5===4&&random2()<.55?-1:1,root=at(t),breadth=(.13+.34*random2())*(.49+.51*Math.sin(Math.PI*t)**.48),tip2=point2(root[0]+s*breadth,root[1]+(.089+.154*random2())*(1-.66*t)),bent=point2(root[0]+s*breadth*.31,root[1]+(.043+.039*random2())*(.23+random2())),twigs=[],whorl=3+j%3;for(let k=0;k<whorl;k++){let u2=.12+(k+.39+.29*random2())*.85/whorl,a=curve5(root,bent,tip2,u2),sgn=k%2?-1:1,l=(.044+.085*random2())*(.96-.47*u2),c=point2(a[0]+s*l*(.75+.37*random2()),a[1]+sgn*l*(.41+.39*random2())),b=point2(a[0]+s*l*.35,a[1]+sgn*l*.18),pins=[],n=7+Math.floor(5*random2());for(let m=0;m<n;m++){let f4=(m+.58)/n,p=curve5(a,b,c,f4),r=(.015+.027*random2())*(1-.44*f4),rotate=m%2?-1:1,finish=point2(p[0]+s*r*(.56+.48*random2()),p[1]+rotate*r*(.83+.65*random2())),elbow=point2(p[0]+s*r*.31,p[1]+rotate*r*.62);pins.push({a:p,b:elbow,c:finish,w:.0107+.0067*random2()})}twigs.push({root:a,bent:b,tip:c,pins,width:.0035+.0018*random2()})}sprays.push({root,bent,tip:tip2,twigs,width:.0045+.0022*(1-t)})}return{spine,sprays}}function needleProfile(w,fullness){let f4=Math.max(0,Math.min(1,fullness));return{outer:w*(1+.38*f4),inner:w*.43*f4}}function paintCedarNeedles(g,seed2,fullness=0){let to=([x,y])=>[2+507*x,2+507*y],stem=(a,b,c,w)=>{g.beginPath(),g.moveTo(...to(a)),g.quadraticCurveTo(...to(b),...to(c)),g.lineWidth=w*507,g.stroke()},{spine,sprays}=cedarNeedleWhorls(seed2);g.beginPath(),g.moveTo(...to(spine[0]));for(let p of spine.slice(1))g.lineTo(...to(p));g.lineWidth=4.9,g.stroke();for(let{root,bent,tip:tip2,width,twigs}of sprays){stem(root,bent,tip2,width);for(let t of twigs){stem(t.root,t.bent,t.tip,t.width);for(let{a,b,c,w}of t.pins){let dir2=c[1]>=a[1]?1:-1,shape2=needleProfile(w,fullness*(.69+.31*Math.sin(a[0]*23+a[1]*41)**2)),shoulder=point2(b[0]+dir2*shape2.outer,b[1]+shape2.outer*.29),opposite=point2(b[0]-dir2*shape2.inner,b[1]-shape2.inner*.21);g.beginPath(),g.moveTo(...to(a)),g.quadraticCurveTo(...to(shoulder),...to(c)),g.quadraticCurveTo(...to(opposite),...to(a)),g.fill()}}}}var clamp6=(v,a,b)=>Math.max(a,Math.min(b,v)),mix13=(a,b,t)=>a+(b-a)*t,mainSpine=t=>[.49+.032*Math.sin(t*4.3)-.022*t,.018+.953*t];function treeSpray(seed2){let R=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,p=(x,y)=>[clamp6(x,.023,.977),clamp6(y,.014,.985)],along2=(a,k,b,t)=>p((1-t)**2*a[0]+2*(1-t)*t*k[0]+t*t*b[0],(1-t)**2*a[1]+2*(1-t)*t*k[1]+t*t*b[1]),out=[],spine=t=>p(...mainSpine(t));for(let j=0;j<12;j++){let t=.07+j*.071+(R()-.5)*.04,side2=j%4===1||j%4===2?-1:1,a=spine(t),dx=side2*(.18+.252*R())*(.62+.38*Math.sin(Math.PI*t)),b=p(a[0]+dx,a[1]+.118+.13*R()),k=p(a[0]+dx*.67,a[1]+.013+.055*R()),blades=[],broad=j===1||j===5||j===8||j===11;out.push({a,k,b,blades,width:.0043-.0016*t});for(let n=0;n<12;n++){let u2=(n+.55)/12+(R()-.5)*.043,root=along2(a,k,b,u2),sign=n%2===0?-1:1,len2=(.053+(broad?.056:.039)*R())*(1-.42*u2);blades.push({a:root,b:p(root[0]+side2*(.3+.53*R())*len2,root[1]+sign*len2*(.57+.34*R())),width:broad?.267+.13*R():.107+.073*R(),roll:(R()-.5)*.31})}for(let h=0;h<3;h++){let a2=along2(a,k,b,.22+.245*h+R()*.13),s=h===1?-1:1,e=p(a2[0]+dx*(.18+.15*R()),a2[1]+s*(.043+.077*R())),k2=p(mix13(a2[0],e[0],.42),mix13(a2[1],e[1],.65)+.014),f4=[];for(let i=0;i<8;i++){let u2=(i+.75)/8.4,q=along2(a2,k2,e,u2),len2=(.04+.048*R())*(1-.43*u2);f4.push({a:q,b:p(q[0]+side2*len2*(.48+.42*R()),q[1]+len2*(i%2?-.66:.7)),width:broad?.271+.153*R():.131+.07*R(),roll:(R()-.5)*.38})}out.push({a:a2,k:k2,b:e,blades:f4,width:.0024})}}return out}function paintTreeSpray(ctx,seed2,fullness=0){let point3=([x,y])=>[11+490*x,10+490*y],optical=v=>"rgb(255,255,"+Math.round(v)+")";ctx.strokeStyle=optical(51),ctx.beginPath(),ctx.moveTo(...point3(mainSpine(0)));for(let j=1;j<=36;j++)ctx.lineTo(...point3(mainSpine(j/36)));ctx.lineWidth=2.7,ctx.stroke();for(let{a,k,b,width,blades}of treeSpray(seed2)){ctx.beginPath(),ctx.moveTo(...point3(a)),ctx.quadraticCurveTo(...point3(k),...point3(b)),ctx.lineWidth=490*width,ctx.stroke();for(let leaf2 of blades){let[x,y]=point3(leaf2.a),[a2,b2]=point3(leaf2.b),dx=a2-x,dy=b2-y,expansion=1+Math.max(0,Math.min(1,fullness))*(.27+.13*Math.sin(x*.11+y*.29)**2),u2=leaf2.width*(1+leaf2.roll)*expansion,v=leaf2.width*(1-leaf2.roll)*expansion;ctx.beginPath(),ctx.moveTo(x,y),ctx.bezierCurveTo(x+dx*.32-dy*u2,y+dy*.32+dx*u2,x+dx*.83-dy*u2*.51,y+dy*.83+dx*u2*.51,a2,b2),ctx.bezierCurveTo(x+dx*.76+dy*v*.66,y+dy*.76-dx*v*.66,x+dx*.25+dy*v,y+dy*.25-dx*v,x,y),ctx.fillStyle=optical(192+28*Math.sin(x*.11+y*.29)),ctx.fill(),ctx.save(),ctx.clip(),ctx.strokeStyle=optical(68),ctx.lineWidth=Math.max(.54,Math.min(1.67,Math.hypot(dx,dy)*.04)),ctx.beginPath(),ctx.moveTo(x,y),ctx.quadraticCurveTo(x+.52*dx-dy*leaf2.roll*.14,y+.52*dy+dx*leaf2.roll*.14,x+.87*dx,y+.87*dy),ctx.stroke(),ctx.restore()}}}var windTreeSites=Object.freeze([Object.freeze({z:524.08,d:2.45,scale:.87,yaw:.13})]),windTreeNear=z=>z>496&&z<549,kinds2=new Set([31,32,37,38,49,51]),stride2=10;function decodeWindTree(buffer){let d=new DataView(buffer);if(d.byteLength<64||d.byteLength>244e3||d.getUint32(0)!==1498108978||d.getUint16(4,!0)!==1||d.getUint16(6,!0)!==18)throw Error("Ridge tree header");let n=d.getUint32(8,!0),faces2=d.getUint32(12,!0);if(n<20||n>12500||faces2<3||faces2>31500||faces2%3||16+n*18+faces2*2!==d.byteLength)throw Error("Ridge tree counts");let vertices=new Float32Array(n*stride2),indices=new Uint32Array(faces2),p=16;for(let a=0;a<vertices.length;a+=stride2,p+=18){let x=d.getInt16(p,!0)/2048,y=d.getInt16(p+2,!0)/2048,z=d.getInt16(p+4,!0)/2048,A2=d.getInt16(p+6,!0),B=d.getInt16(p+8,!0),C3=d.getInt16(p+10,!0),n2=Math.hypot(A2,B,C3),k=d.getUint8(p+12);if(Math.abs(x)>4.5||Math.abs(z)>3.5||y<-.92||y>8.1||n2<1e4||!kinds2.has(k))throw Error("Ridge tree vertex");vertices.set([x,y,z,A2/n2,B/n2,C3/n2,k,d.getUint8(p+13)/255,d.getUint16(p+14,!0)/65535,d.getUint16(p+16,!0)/65535],a)}for(let i=0;i<faces2;i++,p+=2){let index=d.getUint16(p,!0);if(index>=n)throw Error("Ridge tree index");indices[i]=index}return{vertices,indices}}function placeWindTree({vertices:src,indices},site,groundY2){let vertices=new Float32Array(src),origin=path(site.z)+site.d,level=groundY2(origin,site.z),s=Math.sin(site.yaw),c=Math.cos(site.yaw);for(let a=0;a<src.length;a+=stride2){let x=origin+site.scale*(c*src[a]-s*src[a+2]),z=site.z+site.scale*(s*src[a]+c*src[a+2]),y=src[a+1],bedding2=1-smooth(.17,1.14,y),settle=groundY2(x,z)-level;vertices.set([x,level+settle*bedding2+y*site.scale-.052,z,c*src[a+3]-s*src[a+5],src[a+4],s*src[a+3]+c*src[a+5]],a)}return{vertices,indices}}async function loadWindTree(){try{let r=await fetch(new URL("./flora/wind-tree.ykd?v=20261219.2",import.meta.url));return r.ok?decodeWindTree(await r.arrayBuffer()):null}catch{return null}}var snagSites=Object.freeze([Object.freeze({z:561.7,d:-8.66,scale:1,yaw:.112})]),snagNear=z=>z>531,decodeSnag=decodeWindTree,placeSnag=placeWindTree;async function loadSnag(){try{let r=await fetch(new URL("./flora/taikoiwa-snag.ykd?v=20261224.1",import.meta.url));return r.ok?decodeSnag(await r.arrayBuffer()):null}catch{return null}}var ravineBoughSites=Object.freeze([Object.freeze({z:83.97,d:-6.57,a:-.2,s:1.14})]),ravineBoughNear=z=>z>59&&z<99,STRIDE6=10,kinds3=new Set([40,42,43]);function decodeRavineBough(buffer){let v=new DataView(buffer);if(v.byteLength<30||v.byteLength>243e3||v.getUint32(0)!==1498563121)throw Error("Ravine bough header");let n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(n<1400||n>9300||m<3800||m>34890||m%3||12+18*n+2*m!==v.byteLength)throw Error("Ravine bough counts");let vertices=new Float32Array(n*STRIDE6),indices=new Uint32Array(m);for(let i=0;i<n;i++){let at=12+18*i,x=v.getInt16(at,!0),y=v.getInt16(at+2,!0),z=v.getInt16(at+4,!0),u2=v.getInt16(at+6,!0),w=v.getInt16(at+8,!0),p=v.getInt16(at+10,!0),len2=Math.hypot(u2,w,p),kind=v.getUint8(at+12);if(Math.abs(x)>3250||Math.abs(z)>3250||y<-1170||y>7e3||len2<22e3||!kinds3.has(kind))throw Error("Ravine bough vertex");vertices.set([.001*x,.001*y,.001*z,u2/len2,w/len2,p/len2,kind,v.getUint8(at+13)/255,v.getUint16(at+14,!0)/65535,v.getUint16(at+16,!0)/65535],i*STRIDE6)}for(let i=0;i<m;i++){let q=v.getUint16(12+18*n+2*i,!0);if(q>=n)throw Error("Ravine bough index");indices[i]=q}return{vertices,indices}}function placeRavineBough({vertices,indices},site,ground){let{z,d,a,s}=site,c=Math.cos(a),q=Math.sin(a),X2=path(z)+d,y0=ground(X2,z)-.14,out=new Float32Array(vertices);for(let i=0;i<vertices.length;i+=STRIDE6){let[u2,y,v,nx,ny,nz]=vertices.subarray(i,i+6),Z=z+(q*u2+c*v)*s,x=X2+(c*u2-q*v)*s,adjust=(1-smooth(.008,.67,y))*(ground(x,Z)-y0-.14);out.set([x,y0+y*s+adjust,Z,nx*c-nz*q,ny,nx*q+nz*c],i)}return{vertices:out,indices}}async function loadRavineBough(){try{let r=await fetch(new URL("./flora/ravine-bough.ykd?v=20261219.3",import.meta.url));return r.ok?decodeRavineBough(await r.arrayBuffer()):null}catch{return null}}var columns=768,rows2=160,stride3=10,sectorWidth=48,nearEnd=20;function partitionRelief({vertices,indices}){if(indices.length!==columns*(rows2-1)*6||vertices.length!==columns*rows2*stride3)return{vertices,indices};let ordered=new Uint32Array(indices.length),sections=[],terminal=0;function direction(col){let q=(24*columns+col%columns)*stride3,x=vertices[q],z=vertices[q+2]-552,H=Math.hypot(x,z);return[x/H,z/H]}function radius(row){let q=row*columns*stride3;return Math.hypot(vertices[q],vertices[q+2]-552)}for(let[low,high]of[[0,nearEnd],[nearEnd,rows2-1]]){let r0=radius(low)-.15,r1=radius(high)+.15;for(let i=0;i<columns;i+=sectorWidth){let first=terminal,[x0,z0]=direction(i),[x1,z1]=direction(i+sectorWidth),H=Math.hypot(x0+x1,z0+z1),mx=(x0+x1)/H,mz=(z0+z1)/H,cosArc=mx*x0+mz*z0-11e-5;for(let j=low;j<high;j++){let offset=(j*columns+i)*6;ordered.set(indices.subarray(offset,offset+sectorWidth*6),terminal),terminal+=sectorWidth*6}let y0=1/0,y1=-1/0;for(let row=low;row<=high;row++)for(let col=i;col<=i+sectorWidth;col++){let y=vertices[(row*columns+col%columns)*stride3+1];y0=Math.min(y0,y),y1=Math.max(y1,y)}sections.push({first,count:terminal-first,r0,r1,y0,y1,x0,z0,x1,z1,mx,mz,cosArc})}}return{vertices,indices:ordered,sections}}function reliefSupport(s,x,y,z){let h=Math.sqrt(x*x+z*z),edge=Math.max(x*s.x0+z*s.z0,x*s.x1+z*s.z1),forward=x*s.mx+z*s.mz>=h*s.cosArc?h:edge;return(forward>=0?s.r1:s.r0)*forward+y*(y>=0?s.y1:s.y0)}function visibleRelief(section,eye,F,R,U,lx,ly){let ez=eye[2]-552,inside=(x,y,z)=>reliefSupport(section,x,y,z)-x*eye[0]-y*eye[1]-z*ez>=-.43;if(!inside(F[0],F[1],F[2]))return!1;for(let q of[-1,1]){let a=q*lx,b=q*ly;if(!inside(F[0]+R[0]*a,F[1]+R[1]*a,F[2]+R[2]*a)||!inside(F[0]+U[0]*b,F[1]+U[1]*b,F[2]+U[2]*b))return!1}return!0}var readyRidge=z=>z>514,fallbackRidge=z=>z>523,ridgePrep=z=>z>500&&!fallbackRidge(z);var{abs:abs34,cos:cos43,sin:sin43,hypot:hypot38,min:min33,max:max29,PI:PI22}=Math,rearRavineSite=(z,d)=>z>27&&z<112&&abs34(d)>26&&abs34(d)<41,shift4=([x,y,z],a,l,h)=>[x+cos43(a)*l,y+h,z+sin43(a)*l],lerp4=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),empty3=()=>({vertices:new Float32Array(0),indices:new Uint32Array(0)});function rearRavineTile(tile,side2,stems=[]){let start=tile*SPAN;if(start+SPAN<27||start>=112)return null;let seed2=tile*615713^(side2>0?281571:194611),R=random(seed2),trees2=[],m=new Mesh(seed2,1400);for(let j=0;j<20;j++){let z=start+SPAN*(j+.2+.66*R())/20,band2=j%3===0?0:j%3===1?1:2,d=side2*(26.1+band2*4.54+R()*4.2+.45*sin43(z*.47)),x=path(z)+d,r=.19+.27*R(),h=11.1+6.4*R(),a=R()*2*PI22;if(!rearRavineSite(z,d)||wetBank(d,z,1.2)||stems.some(([sx,sz,sr])=>hypot38(sx-x,sz-z)<1.5+sr+r)||trees2.some(t=>hypot38(t.x-x,t.z-z)<1.7+t.r+r))continue;let y=min33(groundY(x,z),groundY(x-r,z),groundY(x+r,z),groundY(x,z-r),groundY(x,z+r))-.12,p=[x,y,z],lean=h*(.025+.09*R()),q=shift4(p,a,lean*.26,h*.39),c=shift4(p,a+.21,lean*.7,h*.76),tip2=shift4(p,a-.25,lean,h),light2=.77+.2*R();m.tube([p,q,c,tip2],[r*1.16,r*.8,r*.36,.019],2,4,light2,0,a,!0);for(let k=0;k<7;k++){let t=.13+.81*k/6,from=lerp4(c,tip2,t*.71),direction=a+k*2.399963,run=h*(.125+.07*R())*(1-.34*t),rise2=run*(k%3===0?-.38:k%3===1?.63:.27);m.spray(from,direction,run,run*(.8+.24*R()),rise2,k%4===0?40:25,light2*(.9+.2*R()))}for(let k=0;k<2;k++){let from=lerp4(q,c,.36+.43*k),a0=a+1.4+k*2.7,run=h*(.143+.062*R()),end=shift4(from,a0,run*.47,run*.09);m.tube([from,end],[r*.19,.011],14,4,light2,0,a0),m.spray(end,a0,run*.91,run*.71,run*(.11-.25*k),25,light2)}trees2.push({x,y,z,r})}if(trees2.length<3)return null;let mesh=m.pack(),lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let j=0;j<mesh.vertices.length;j+=STRIDE5)for(let k=0;k<3;k++)lo[k]=min33(lo[k],mesh.vertices[j+k]),hi[k]=max29(hi[k],mesh.vertices[j+k]);let bounds=lo.map((x,i)=>(x+hi[i])*.5).concat(lo.map((x,i)=>(hi[i]-x)*.5+.66));return{...mesh,bounds,trees:trees2,shadow:empty3()}}var sevenTile=(i,span)=>i*span>=216&&(i+1)*span<=288,mossTile=(i,span)=>i*span>=288&&(i+1)*span<=336,lateRouteTile=(i,span)=>i*span>=336&&(i+1)*span<=552,earlyRouteTile=(i,span)=>i*span>=24&&(i+1)*span<=216,columns2=5,rows3=3,slots=columns2*rows3,centerBin=x=>x<-12?0:x<-5?1:x<5?2:x<12?3:4;function partitionSevenRoute(tile,i,span,stride4){if(!sevenTile(i,span)&&!mossTile(i,span)&&!lateRouteTile(i,span)&&!earlyRouteTile(i,span))return tile;let{vertices,indices}=tile,{ordered,opaque}=packLayers(vertices,indices),firstZ=i*span,center=path(firstZ+.5*span),tag=new Uint8Array(opaque/3),counts=new Uint32Array(slots);for(let k=0;k<opaque;k+=3){let a=ordered[k]*stride4,b=ordered[k+1]*stride4,c=ordered[k+2]*stride4,x=(vertices[a]+vertices[b]+vertices[c])/3-center,z=(vertices[a+2]+vertices[b+2]+vertices[c+2])/3,row=Math.max(0,Math.min(rows3-1,Math.floor((z-firstZ)*rows3/span))),spot=columns2*row+centerBin(x);counts[spot]+=3,tag[k/3]=spot}let write=new Uint32Array(slots),starts=new Uint32Array(slots),lo=new Float32Array(slots*3).fill(1/0),hi=new Float32Array(slots*3).fill(-1/0);for(let k=1;k<slots;k++)write[k]=starts[k]=starts[k-1]+counts[k-1];let result=new Uint32Array(indices.length);for(let k=0;k<opaque;k+=3){let spot=tag[k/3],first=write[spot],q=spot*3;for(let j=0;j<3;j++){let id=ordered[k+j],a=id*stride4;result[first+j]=id;for(let s=0;s<3;s++){let v=vertices[a+s],b=q+s;v<lo[b]&&(lo[b]=v),v>hi[b]&&(hi[b]=v)}}write[spot]+=3}result.set(ordered.subarray(opaque),opaque);let opaqueCuts=[];for(let k=0;k<slots;k++)if(counts[k]){let at=3*k,l=Array.from(lo.subarray(at,at+3)),h=hi.subarray(at,at+3),bounds=l.map((v,j)=>(v+h[j])*.5).concat(l.map((v,j)=>(h[j]-v)*.5+.66));opaqueCuts.push({bounds,first:starts[k],count:counts[k]})}return{...tile,indices:result,cutOpaque:opaque,opaqueCuts}}var cuts=[[1.51,-11.96,1.44,1.13,1.03,.13],[4.66,-12.13,2.69,2.14,1.71,-.27],[8.01,-11.94,2.28,2.26,1.67,.19],[12.11,-12.53,1.93,1.88,1.05,.08],[16.08,-11.88,1.53,1.63,1.18,-.32],[20.41,-12.43,2.06,2.13,1.23,.33],[50.24,-11.88,1.3,1.53,.92,.33],[54.24,-11.64,2.64,2.83,1.14,.12],[57.76,-11.91,2.01,1.64,1.39,-.26],[61.45,-11.42,2.16,1.92,1.08,.41],[54.02,7.31,2.38,1.73,.93,.33],[58.2,10.87,3.1,3.3,1.72,-.26],[60.51,12.85,3.21,3.9,2.55,.41],[63.29,13.71,3.4,4.85,2.39,-.24],[65.45,13.4,2.37,2.92,1.96,.31],[68.1,15.63,3.44,3.91,2.33,.5],[70.33,16.39,3.98,2.49,2.74,.28],[75.17,16.34,3.15,3.17,1.81,-.19],[80.16,15.8,2.83,2.95,1.65,-.3],[85.77,15.01,2.64,2.96,1.93,-.21],[58.85,-13.66,3.38,2.98,2.5,.5],[61.24,-15.39,2.86,3.25,2.55,.49],[64.6,-16.14,3.32,3.75,2.14,-.08],[67.9,-12.55,2.32,2.2,1.52,.29],[71.38,-12.81,2.91,3.62,1.84,-.5],[74.44,-13.85,4.62,4.14,2.99,.12],[78.77,-10.77,3.37,2.03,1.98,-.11],[81.73,-9.68,2.2,1.61,1.47,.38],[83.55,-10.79,3.51,3.22,1.96,.5],[88.48,-9.59,3.47,3.95,2.43,-.09],[89.74,-11.21,4.15,4.61,2.85,-.26],[90.34,14.59,2.37,2.02,1.41,-.17],[93.39,14.16,2.17,2.74,1.66,.34],[96.37,12.91,2.63,2.44,1.95,-.22],[98.71,12.87,2.22,2.03,1.33,.26],[102.68,11.41,2.84,1.51,1.57,-.38],[105.41,12.52,2,1.78,1.39,.15]],sides=16,layers=[[1.09,-.57,.02],[1.23,-.23,-.01],[1.18,.04,-.04],[1,.23,-.02],[.99,.42,.032],[.88,.46,.1],[.84,.66,.141],[.66,.77,.18],[.55,.8,.24],[.36,.94,.26],[.012,1,.28]],A=Math.abs,S2=Math.sin,C2=Math.cos,norm7=(x,y,z)=>{let d=Math.hypot(x,y,z)||1;return[x/d,y/d,z/d]},allowed4=(x,z,ex=.51)=>A(x-path(z))>6.9&&(z>49&&z<109.6||z>0&&z<24)&&!wetBank(x-path(z),z,ex);function satsukiCliff(tile,span){let m=new Mesh(40797+tile*77,2750);if(tile<0||tile===1||tile>4)return m.pack();for(let[zz,d,len2,height,wide,lean]of cuts){if(Math.floor(zz/span)!==tile)continue;let R=random(Math.round(zz*9157+d*1043)),widths=[],shift7=R()*6.28,side2=Math.sign(d);for(let i=0;i<sides;i++)widths.push(.86+.25*R()+.155*S2(i*.91+shift7));let P=[];for(let j=0;j<layers.length;j++){let[scale2,h,f4]=layers[j],row=[];for(let i=0;i<sides;i++){let a=i*2*Math.PI/sides,r=widths[i]*scale2,u2=Math.sign(C2(a))*A(C2(a))**.66,v=Math.sign(S2(a))*A(S2(a))**.72,z=zz+v*len2*r+lean*u2*.93,xx=d+u2*wide*r+v*lean*len2+side2*f4*wide,x=path(z)+xx,g=groundY(x,z),scar=(.094*S2(a*2+shift7)+.056*C2(a*4.8+j*.17))*scale2,y=g+(h+scar)*height;row.push([x,j<2?Math.min(y,g-.23):y,z])}P.push(row)}if(!P.every(row=>row.every(p=>allowed4(p[0],p[2]))))continue;let foliage=[],at=m.n;for(let j=0;j<layers.length;j++)for(let i=0;i<sides;i++){let p=P[j][i],a=P[j][(i+1)%sides],b=P[j][(i+sides-1)%sides],low=P[Math.max(0,j-1)][i],high=P[Math.min(j+1,layers.length-1)][i],u2=a.map((x,k2)=>x-b[k2]),v=high.map((x,k2)=>x-low[k2]),n=norm7(v[1]*u2[2]-v[2]*u2[1],v[2]*u2[0]-v[0]*u2[2],v[0]*u2[1]-v[1]*u2[0]),next=at+j*sides+(i+1)%sides,shade=.64+.19*S2(shift7+i*.59+zz)+.16*R()+.15*j/layers.length,k=m.point(p,n,73,shade,i/sides,j/10);j&&m.cell(k-sides,next-sides,next,k),j>2&&j<10&&n[1]>.37&&R()<.29&&foliage.push([p,n,R(),R()])}for(let[p,n,k,q]of foliage){let span2=.124+.16*k;if(!(!allowed4(p[0]-span2,p[2]+span2)||!allowed4(p[0]+span2,p[2]-span2))&&(m.tuft(p,n,span2,.66+.24*R(),Math.round(1e5*q)),n[1]>.59&&q>.48)){let b=[p[0]-.016*n[0],p[1]-.023,p[2]-.012*n[2]];for(let i=0;i<6;i++){let a=i*1.047+9*k,l=(.34+.36*q)*(.68+.44*R());m.spray(b,a,l,.49*l,.37*l,i%4===0?6:5,.79+.21*R(),l*.22)}}}}return m.pack()}var{sin:sin44,cos:cos44,hypot:hypot39,PI:PI23}=Math,TAU16=PI23*2,families=[[27.6,-8.85,1.07,2.22,.82,1.14],[30,-9.72,1.22,2.42,1.05,.16],[31.7,-11.25,1.29,2.87,.83,-.21],[34.4,-9.5,1.66,2.91,1.06,.27],[37.1,-10.82,1.28,2.49,.92,.69],[39.6,-11.69,1.35,2.12,.81,-.36],[41.1,-13.55,2.27,2.96,1.12,.52],[43.9,-11.7,1.65,1.65,.67,-.08],[45.5,-14.28,1.34,1.82,1.25,.52]],clean=(x,z)=>z>24.3&&z<49.7&&x-path(z)<-limit(z)-2.6&&!wetBank(x-path(z),z,.53),u=(a,b,c)=>{let s=hypot39(a,b,c)||1;return[a/s,b/s,c/s]},vec2=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];function hiryuBanks(){return sculptBanks(families,clean,88891937)}var ravine=[[54.66,7.52,1.25,2.02,.85,.53],[58.57,9.85,2.12,2.35,1.19,.65],[58.88,-13.12,1.45,1.92,1.21,-.32],[61.24,-13.39,1.48,2.14,1.29,.41],[63.77,-13.82,1.11,2.63,1.15,.21],[65.42,-14.75,1.72,2.4,.91,.64],[67.1,13.38,1.41,2.4,1.24,-.44],[70.37,16.52,1.87,3.4,1.19,.72],[72.9,-15.2,2.03,2.66,1.21,.36],[76.7,-16.38,1.68,2.84,1.37,-.36],[80.19,-12.25,1.48,1.48,.89,.68],[82.62,-12.21,1.2,2.42,1.2,.62],[84.73,14.1,1.08,1.72,.78,.58],[86.22,15.9,1.53,2.01,1.12,.22],[89.14,-8.14,1.76,1.94,.94,.47],[91.3,-9.71,1.83,2.12,1.13,-.58]],bridgeDry=(x,z)=>z>50&&z<95&&Math.abs(x-path(z))>5.4&&!wetBank(x-path(z),z,.66);function satsukiBanks(chunk2,span){let sites3=ravine.filter(([z])=>Math.floor(z/span)===chunk2);return sites3.length?sculptBanks(sites3,bridgeDry,811301+chunk2*991):null}function sculptBanks(list2,allowed5,seed2){let m=new Mesh(990872,5600),R=random(seed2),profiles2=[[.93,-.61],[1.04,-.2],[1.11,.045],[.96,.29],[.86,.48],[.66,.48],[.37,.52],[.01,.568]],N2=15;for(let[z,d,rx,rz,h,rotation2]of list2){let x=path(z)+d,P=[],soil=groundY(x,z),c=Math.cos(rotation2),s=Math.sin(rotation2),freq=R()*3+.51,shift7=R()*TAU16,edges=Array.from({length:N2},(_,k)=>1+.185*cos44(k/N2*TAU16*3+shift7)+.094*sin44(k/N2*TAU16*5-freq)+.068*(R()-.5));for(let[width,height]of profiles2){let row=[];for(let i=0;i<N2;i++){let a=i*TAU16/N2,xx=Math.sign(cos44(a))*Math.abs(cos44(a))**.81*rx,zz=sin44(a)*rz,X2=x+(c*xx-s*zz)*width*edges[i],Z=z+(s*xx+c*zz)*width*edges[i],g=groundY(X2,Z),skew=.089*sin44(a*4.7+shift7)+.055*cos44(a*8.5+freq)-.077*xx,y=g+(soil-g)*.13+height*h+skew*width;row.push([X2,height<0?Math.min(y,g-.24):y,Z])}P.push(row)}if(!P.every(row=>row.every(([x2,y,z2])=>allowed5(x2,z2))))continue;let tint=.84+.14*R(),tufts=[];for(let j=0;j<profiles2.length;j++)for(let i=0;i<N2;i++){let p=P[j][i],a=vec2(P[j][(i+1)%N2],P[j][(i+N2-1)%N2]),b=vec2(P[Math.min(j+1,profiles2.length-1)][i],P[Math.max(0,j-1)][i]),no=u(b[1]*a[2]-b[2]*a[1],b[2]*a[0]-b[0]*a[2],b[0]*a[1]-b[1]*a[0]),k=m.point(p,no,36,tint*(.86+.25*j/6),i/N2,j/6);if(j){let next=i===N2-1?k-i:k+1;m.cell(k-N2,next-N2,next,k)}if(j>3&&j<7&&no[1]>.29&&R()>.44&&allowed5(p[0]-.115,p[2]-.12)&&allowed5(p[0]+.115,p[2]+.12)){let size=.048+.063*R();tufts.push([[p[0]+no[0]*.004,p[1]+no[1]*.007,p[2]+no[2]*.004],no,size,.7+.24*R(),Math.round(R()*43943)])}}for(let cluster of tufts)m.tuft(...cluster)}return m.pack()}function mergeBanks(a,b){if(!b?.indices.length)return a;let vertices=new Float32Array(a.vertices.length+b.vertices.length),indices=new Uint32Array(a.indices.length+b.indices.length);vertices.set(a.vertices),vertices.set(b.vertices,a.vertices.length),indices.set(a.indices);for(let j=0;j<b.indices.length;j++)indices[a.indices.length+j]=b.indices[j]+a.vertices.length/10;return{...a,vertices,indices}}var{sin:sin45,cos:cos45,abs:abs35}=Math;function realNeedleSite(p,length,path2,floor2){let d=abs35(p[0]-path2(p[2])),h=p[1]-floor2(p[2]);return p[2]>339&&p[2]<399&&d>2.8&&d<6.2&&h>.84&&h<2.45&&length>.79&&length<1.53}function realNeedleSpray(m,{p,angle,length,rise:rise2,shade,seed:seed2},env){let{path:path2,floor:floor2,limit:limit3,groundY:groundY2}=env,valid2=([x,y,z])=>y>groundY2(x,z)+.06&&(abs35(x-path2(z))>limit3(z)+.43||y>floor2(z)+2.69),at=t=>[p[0]+cos45(angle)*length*t,p[1]+rise2*t+.05*sin45(t*Math.PI),p[2]+sin45(angle)*length*t],shaft=[at(0),at(.39),at(.73),at(.98)];if(!shaft.every(valid2))return 0;m.tube(shaft,[.013,.01,.006,.0028].map(x=>x*length),14,5,shade*.75,0,angle);let count=0;for(let[t,a,s]of[[.25,angle-.89,length*1.24],[.51,angle+1.15,length*1.19]]){let origin=at(t);count+=addCedarShoot(m,origin,a,s,shade*.84,seed2+Math.round(t*917),env)}let packet=m.pack();for(let i=0;i<packet.vertices.length;i+=10)if(!valid2(packet.vertices.subarray(i,i+3)))return 0;return count}var{sin:sin46,cos:cos46,abs:abs36,PI:PI24}=Math,shift5=([x,y,z],a,l,r)=>[x+cos46(a)*l,y+r,z+sin46(a)*l],lerp5=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t),ravineSkirtSite2=(z,d,layer)=>z>27&&z<109&&abs36(d)>4.3&&abs36(d)<20.5&&layer<2;function ravineCrownSkirts2({p,bend:bend2,fork,r,h,light:light2,leafy,layer},{path:path2,limit:limit3,floor:floor2,groundY:groundY2,random:random2,Mesh:Mesh2}){let seed2=Math.trunc(3241*p[0]+9073*p[2]+913*layer),R=random2(seed2),m=new Mesh2(seed2,380),sh=new Mesh2(seed2+17,100),d=p[0]-path2(p[2]);if(!ravineSkirtSite2(p[2],d,layer))return{mesh:m.pack(),shadow:sh.pack()};let T=d>0?PI24:0,clear=([x,y,z])=>y>groundY2(x,z)+.22&&(abs36(x-path2(z))>limit3(z)+.87||y>floor2(z)+2.95),clean2=packet=>{for(let i=0;i<packet.vertices.length;i+=10)if(!clear(packet.vertices.subarray(i,i+3)))return!1;return!0};for(let j=0;j<2;j++){let t=.13+.64*R(),from=j===0?lerp5(bend2,fork,t*.57):lerp5(bend2,fork,.54+.45*t),a=T+(j===0?-1:1)*(.41+.65*R())+(R()-.5)*.62,reach=h*(.18+.1*R())*(j===1?.92:1),elbow=shift5(from,a+.21,reach*.44,reach*(.055+.145*R())),tip2=shift5(elbow,a-.19,reach*.56,reach*(-.21+.18*R()));if(![from,elbow,tip2].every(clear))continue;let twig=new Mesh2(seed2+j*131,230),shadow=new Mesh2(seed2+j*347,70);twig.tube([from,elbow,tip2],[r*.22,r*.127,.012],14,5,light2*.91,0,a);for(let k=0;k<3;k++){let root=k===0?lerp5(from,elbow,.81):lerp5(elbow,tip2,k*.38),direction=a+(k%2?1:-1)*(.43+.78*R()),length=reach*(.42+.32*R()),width=length*(leafy?.82:.61),rise2=length*(-.24+.34*R()),kind=leafy?40:25,tint=light2*(.82+.29*R()),camber=length*(.1+.1*R()),sprig=new Mesh2(seed2+k*419,45);sprig.spray(root,direction,length,width,rise2,kind,tint,camber);let blade3=sprig.pack();clean2(blade3)&&(twig.append(blade3),k===1&&shadow.append(blade3))}let built=twig.pack();built.indices.length&&shadow.m>0&&clean2(built)&&(m.append(built),sh.append(shadow.pack()))}return{mesh:m.pack(),shadow:sh.pack()}}var{abs:abs37,cos:cos47,sin:sin47,PI:PI25,hypot:hypot40}=Math,sum=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),vec3=(a,r=0)=>[cos47(a),r,sin47(a)],sub11=(a,b)=>sum(a,b,-1),mid=(a,b,t)=>sum(a,sub11(b,a),t),cross15=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm8=a=>{let n=hypot40(...a)||1;return a.map(v=>v/n)},tipSpan=z=>z>95&&z<121||z>179&&z<203||z>269&&z<318||z>348&&z<382;function evergreenDetailSite(z,d,a){return tipSpan(z)&&abs37(d)<6.83&&cos47(a)*Math.sign(d)<-.3}function addEvergreenSprig(m,from,az,size,tint,seed2,{path:path2,floor:floor2,limit:limit3}){let clear=([x,y,z])=>y>floor2(z)+2.61||abs37(x-path2(z))>limit3(z)+.43;if(!clear(from))return 0;let R=()=>(seed2=Math.imul(seed2,1664525)+1013904223>>>0)/4294967296,elbow=sum(from,vec3(az-.17,.27),.34*size),tip2=sum(elbow,vec3(az+.18,-.32),.46*size);if(![elbow,tip2].every(clear))return 0;m.tube([from,elbow,tip2],[.013,.0095,.0029].map(n=>n*size),2,5,tint*.77,0,az);let position=t=>t<.44?mid(from,elbow,t/.44):mid(elbow,tip2,(t-.44)/.56),count=0;for(let group=0;group<3;group++){let a=az+(group%2===0?1:-1)*(.65+R()*.88),start=position(.24+group*.237),bend2=sum(start,vec3(a,.25*(R()-.51)),.14*size),end=sum(bend2,vec3(a+.31,-.38),.18*size);if(![bend2,end].every(clear))continue;m.tube([start,bend2,end],[.0062,.0045,.0014].map(n=>n*size),2,3,tint*.81,0,a);let color2=(.73+.22*R()+.03*group)*tint;for(let j=0;j<5;j++){let stem=j<2?mid(start,bend2,.31+j*.43):mid(bend2,end,.24+(j-2)*.27),b=a+(j===4?.38:(j%2===0?1:-1)*(.72+.58*R())),length=size*(.12+.175*R())*(1-.19*j/4),skew=(R()-.48)*.55,angle=R()*.68-.35,axis=norm8(vec3(b,angle)),side2=norm8(vec3(b+PI25*.5,skew)),up3=norm8(cross15(side2,axis)),base=sum(stem,axis,length*.105),apex=sum(sum(base,axis,length),up3,-length*(.045+.12*R())),width=length*(.15+.11*R()),waist=sum(sum(base,axis,length*.35),up3,length*(.04+.071*R())),shoulder=sum(sum(base,axis,length*.68),up3,length*.097),pts=[stem,base,sum(waist,side2,-width*.92),waist,sum(waist,side2,width),sum(shoulder,side2,-width*.75),shoulder,sum(shoulder,side2,width*.8),apex],sides2=[0,0,-1,0,1,-1,0,1,0],u2=[.5,.5,0,.5,1,.07,.5,.94,.5],v=[0,.06,.35,.35,.35,.68,.68,.68,1];if(!pts.every(clear))continue;let startV=m.n,tone2=color2*(.81+.25*R());for(let h=0;h<9;h++){let face2=norm8(sum(up3,side2,sides2[h]*.58));m.point(pts[h],face2,58,tone2*(.83+.17*v[h]+.061*sides2[h]),u2[h],v[h])}for(let[a2,b2,c]of[[0,1,2],[0,4,1],[1,3,2],[1,4,3],[2,3,5],[3,6,5],[3,4,7],[3,7,6],[5,6,8],[6,7,8]])m.tri(startV+a2,startV+b2,startV+c);count++}}return count}var sun2=[.433,.797,.421],BEAM_AXIS=Object.freeze(sun2.map(k=>k/Math.hypot(...sun2))),beamAnchors=Object.freeze([[37.4,-2.4,1.1,10.8,.26],[75.5,3.06,1.25,13.2,.13],[137.9,-1.72,.93,10.4,.24],[237.5,1.46,.78,11.2,.18],[274.72,2.51,.76,13.9,.41],[276.1,-2.29,.93,15.9,.24],[281.5,1.3,1.27,16.6,.3],[285.41,-.29,.63,15.1,.2],[289.82,-3.17,1.25,16.1,.16],[292.41,1.82,.76,14.25,.35],[308.5,2.64,1.02,14.4,.32],[356.9,-1.6,1.28,13.1,.2],[512.4,2.15,.93,10.2,.26]].map(([z,d,r,len2,h])=>Object.freeze([path(z)+d,floor(z)+h,z,r,len2])));function amount(p,a){let q=p.map((v,i)=>v-a[i]),len2=a[4],r=a[3],t=q[0]*BEAM_AXIS[0]+q[1]*BEAM_AXIS[1]+q[2]*BEAM_AXIS[2];if(t<0||t>len2)return 0;let radial=Math.hypot(...q.map((v,i)=>v-t*BEAM_AXIS[i]))/(r*(.78+.39*t/len2));return(1-smooth(.17,.98,radial))*smooth(.1,2.9,t)*(1-smooth(len2*.75,len2,t))}var beamAt=p=>Math.max(...beamAnchors.map(a=>amount(p,a)));function isHighCanopyGap(a,b){if(a[2]<266||a[2]>312||a[1]<floor(a[2])+6.9)return!1;let samples2=[a,a.map((v,i)=>(v+b[i])*.5),b],count=0;for(let p of samples2)beamAt(p)>.39&&count++;return count>1}var f2=x=>Number(x.toFixed(5)).toFixed(5),beamPathGLSL=`
float canopyColumn(vec3 p,vec3 centre,float radius,float len){
  vec3 axis=normalize(vec3(.433,.797,.421));
  vec3 q=p-centre;
  float t=dot(q,axis);
  if(t<0.||t>len)return 0.;
  float rad=length(q-t*axis)/(radius*(.78+.39*t/len));
  return (1.-smoothstep(.17,.98,rad))*smoothstep(.10,2.9,t)*(1.-smoothstep(len*.75,len,t));
}
float beamAt(vec3 p){
  float s=0.;
  ${beamAnchors.map(([x,y,z,r,l])=>`if(abs(p.z-${f2(z)})<${f2(l*.52+r)})s=max(s,canopyColumn(p,vec3(${f2(x)},${f2(y)},${f2(z)}),${f2(r)},${f2(l)}));`).join(`
  `)}
  return s;
}
`;var beamIntegrationGLSL=`
vec2 finiteCanopySpan(vec3 O,vec3 R,vec3 origin,float r,float lengthOfBeam,float maxDepth){
  vec3 axis=normalize(sun),q=O-origin;
  float h=dot(q,axis),v=dot(R,axis);
  vec2 span=vec2(0.,maxDepth);
  if(abs(v)<.00001){
    if(h<0.||h>lengthOfBeam)return vec2(0.);
  }else{
    vec2 axial=vec2(-h,lengthOfBeam-h)/v;
    span.x=max(span.x,min(axial.x,axial.y));
    span.y=min(span.y,max(axial.x,axial.y));
  }
  vec3 side=q-axis*h,p=R-axis*v;
  float A=dot(p,p),B=dot(side,p),C=dot(side,side)-r*r*1.364224;
  if(A<.0000001){
    if(C>0.)return vec2(0.);
  }else{
    float D=B*B-A*C;
    if(D<0.)return vec2(0.);
    vec2 rim=(-B+vec2(-1.,1.)*sqrt(D))/A;
    span.x=max(span.x,rim.x);span.y=min(span.y,rim.y);
  }
  return span;
}
float sampleCanopyLight(vec3 p){
  vec3 at=lightSpace(p)*.5+.5;
  float cover=1.-smoothstep(.410,.496,max(abs(at.x-.5),abs(at.y-.5)));
  float light=texture(shade,at-vec3(0.,0.,.00043));
  return cover*light;
}
float integrateColumn(vec3 ray,float dist,vec3 origin,float r,float len,float low){
  if(abs(eye.z-origin.z)>25.7||dist<.08)return 0.;
  vec2 reach=finiteCanopySpan(eye,ray,origin,r,len,dist);
  if(reach.y-reach.x<.028)return 0.;
  float d=reach.y-reach.x;
  float light=0.;
  int count=low>.5?2:5;
  for(int i=0;i<5;i++){
    if(i>=count)break;
    float s=reach.x+(float(i)+.5)*d/float(count);
    vec3 point=eye+s*ray;
    float density=canopyColumn(point,origin,r,len);
    float clear=sampleCanopyLight(point);
    float variation=.70+.30*sin(dot(point,vec3(.40,.79,.46))+sin(time*.25)*.22);
    // Thin scatter remains around the edges of a narrow illuminated
    // lobe even if one foliage sample fully covers its center.
    float lightPatch=clamp(clear+.17*sampleCanopyLight(point+vec3(.24,.19,-.21)),0.,1.);
    light+=density*(.079+.921*lightPatch)*variation;
  }
  return light*d/float(count);
}
float integratedShafts(vec3 ray,float dist,float low){
  float amount=0.;
  ${beamAnchors.map(([x,y,z,r,l])=>`amount+=integrateColumn(ray,dist,vec3(${f2(x)},${f2(y)},${f2(z)}),${f2(r)},${f2(l)},low);`).join(`
  `)}
  return amount;
}
`;var BARK3=2,LOG3=14,ROOT2=31,LEAF6=6,NEEDLE3=25,BROAD2=40,{abs:abs38,cos:cos48,sin:sin48,hypot:hypot41,max:max30,min:min34,PI:PI26}=Math,TAU17=2*PI26,shift6=([x,y,z],a,d,h=0)=>[x+cos48(a)*d,y+h,z+sin48(a)*d],interpolate=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);function forestAllowed(d,z){let s=abs38(d),ravine2=z>=50&&z<92;return!(z<24||z>=540||s<2.95||s>(ravine2?25:19)||wetBank(d,z,2.3)||ravine2&&s<9.14||d>13.4&&d<19.8&&z>80.3&&z<87.1||z<49&&s<4.16||z>116&&z<145||z>147&&z<169&&s<8.7||z>201&&z<232&&(d>0||s<7.5)||z>234&&z<250&&s<8.5||z>398&&z<420&&s<6.8||z>268&&z<317&&s<4.15)}function isOpen([x,y,z],r){return abs38(x-path(z))<limit(z)+r+.48&&y>floor(z)-r+.08&&y<floor(z)+r+2.38}function clearBranch(a,b,r){let n=max30(2,Math.ceil(hypot41(...b.map((x,i)=>x-a[i]))/.43));for(let i=0;i<=n;i++)if(isOpen(interpolate(a,b,i/n),r))return!1;return!0}function tree(m,p,r,h,layer,casters,nearShoots){let R=m.R,az=R()*TAU17,lean=(R()-.22)*h*.117,leafy=R()<.54,light2=.64+.34*R(),sides2=layer===0?7:5,bend2=shift6(p,az,lean*.23,h*(layer===0?.23:.29)),fork=shift6(p,az+.32,lean*.54,h*.56),crown=shift6(p,az,lean*.89,h*.83),tip2=shift6(p,az-.24,lean,h),heel=shift6(p,az+PI26,r*.14);if(m.tube([heel,bend2,fork,crown,tip2],[r*1.49,r*.93,r*.71,r*.39,r*.065],BARK3,sides2,light2,r*1.5,void 0,!0),layer===0)for(let k=0;k<3;k++){let a=az+k*2.39,stem=shift6(p,a,r*.49,r*2.2),middle=shift6(p,a+.2,r*(1.42+R()*.4)),end=shift6(p,a-.25,r*(2.3+R()*1.2));middle[1]=groundY(middle[0],middle[2])+.026,end[1]=groundY(end[0],end[2])-.13,clearBranch(stem,middle,r*.36)&&clearBranch(middle,end,r*.22)&&m.tube([stem,middle,end],[r*.37,r*.19,r*.045],ROOT2,4,light2*.95)}for(let k=0;k<(layer===2?4:5);k++){let a=az+2.39996*k+.43*R(),reach=h*(.13+.135*R())*(1-k*.063);k<2&&layer===0&&hangingSpray(m,p,bend2,a,r,h,light2,leafy,k===0,nearShoots);let from=k<3?interpolate(bend2,fork,.29+k*.24):interpolate(fork,crown,.28+(k-3)*.48),turn=shift6(from,a+.31,reach*.48,reach*(.02+.15*R())),to=shift6(turn,a,reach*.52,reach*(-.09+.19*R()));if(!clearBranch(from,turn,r*.55)||!clearBranch(turn,to,.31))continue;(layer<2||k<2)&&m.tube([from,turn,to],[r*.32,r*.18,.014],LOG3,4,light2);let sprays=layer===0?5:layer===1?4:3;for(let i=0;i<sprays;i++){let s=interpolate(turn,to,i%3*.5),angle=a+(i%2?1:-1)*(.54+.85*R()),run=h*(.115+.092*R()),rise2=run*(-.3+.6*R()),tip3=shift6(s,angle,run,rise2);if(!clearBranch(s,tip3,run*.38))continue;let kind=leafy?i%3===0?LEAF6:BROAD2:NEEDLE3,branchTint=light2*(.89+.44*R()),curve7=layer===0?run*.12:0;isHighCanopyGap(s,tip3)&&i%3!==2||(m.spray(s,angle,run,run*(leafy?.83:.68),rise2,kind,branchTint,curve7),(i===0&&layer<2||i===1&&layer===0&&k%2===0)&&casters.spray(s,angle,run,run*(leafy?.83:.68),rise2,kind,branchTint,curve7))}}for(let j=0;j<5;j++){let run=h*(.094+.053*R()),rise2=(R()-.28)*run,tint=light2*(.96+.29*R()),angle=az+j*2.39996,kind=leafy?BROAD2:NEEDLE3,pose=p[2]>31&&p[2]<111?ravineCrownPose(crown,tip2,j,5,run,run*.76,rise2):{anchor:crown,length:run,width:run*.76,rise:rise2};m.spray(pose.anchor,angle,pose.length,pose.width,pose.rise,kind,tint),j%2===0&&layer<2&&casters.spray(pose.anchor,angle,pose.length,pose.width,pose.rise,kind,tint)}return{p,bend:bend2,fork,r,h,light:light2,leafy,layer,crown,tip:tip2}}function hangingSpray(m,p,bend2,a,r,h,light2,leafy,primary,nearShoots){let R=m.R,base=interpolate(p,bend2,.78+.19*R()),run=h*(.14+.12*R()),end=shift6(base,a+.17,run,.22+.24*R());if(!clearBranch(base,end,run*.42))return;m.tube([base,interpolate(base,end,.46),end],[r*.19,r*.12,.011],LOG3,4,light2);let d=p[0]-path(p[2]),crafted=0;if(primary&&leafy&&nearShoots.count<2&&evergreenDetailSite(p[2],d,a)){let seed2=Math.trunc(1131*end[0]+7091*p[2]),size=.97+.37*r,env={path,floor,limit};crafted+=addEvergreenSprig(m,interpolate(base,end,.64),a-.3,size,light2*1.08,seed2,env),crafted+=addEvergreenSprig(m,interpolate(base,end,.86),a+.56,size*.88,light2*.97,seed2+419,env),crafted&&nearShoots.count++}for(let j=0;j<5;j++){let at=interpolate(base,end,.35+j*.15),theta=a+(j%2?1:-1)*(.62+.53*R()),width=run*(.58+.45*R()),fall=width*(-.22+.4*R());if(clearBranch(at,shift6(at,theta,width,fall),width*.43)){let shade=light2*(.94+.42*R());if((crafted<13||j!==4)&&(crafted<24||j!==3)){let start=m.m;m.spray(at,theta,width,width*.91,fall,leafy?BROAD2:NEEDLE3,shade,width*.12),!leafy&&realNeedleSite(at,width,path,floor)&&nearShoots.needles.push({p:at,angle:theta,length:width,rise:fall,shade,start,end:m.m,seed:Math.trunc(at[0]*829+at[2]*9143),score:abs38(abs38(at[0]-path(at[2]))-3.9)+.37*abs38(at[1]-floor(at[2])-1.4)})}}}}function canopyTile(i,side2,stems=[]){let z0=i*SPAN,trees2=[],ravine2=[],leaders=[],casters=new Mesh(i*17+side2,2500),nearShoots={count:0,needles:[]};if(z0+SPAN<=24||z0>=540)return null;let m=new Mesh(i*128917^(side2>0?95071:53861),4200),R=random(i*721189^(side2>0?87501:35183));for(let layer=0;layer<3;layer++){let count=[10,10,12][layer];for(let j=0;j<count;j++){let z=z0+SPAN*(j+.14+.7*R())/count,lean=sin48(z*.28+side2*1.6)*.58,slope=z>=50&&z<92?[5.98,4.08,4.34][layer]:0,d=side2*([3.08,6.65,11.75][layer]+[2.68,3.96,6.5][layer]*R()+lean+slope),r=[.13,.21,.2][layer]+R()*[.14,.25,.25][layer],h=[4.15,6.8,8.3][layer]+[2.55,4.7,5.9][layer]*R(),x=path(z)+d;if(!forestAllowed(d,z)||abs38(d)-r*1.6<=limit(z)+1.7||steepRoot(x,z,r,groundY)||stems.some(([sx,sz,sr])=>hypot41(sx-x,sz-z)<(sr+r)*1.52+.3)||trees2.some(t=>hypot41(t.x-x,t.z-z)<(t.r+r)*1.44+.43))continue;let a=groundY(x,z),y=min34(a,groundY(x-r,z),groundY(x+r,z),groundY(x,z-r),groundY(x,z+r))-.08;trees2.push({x,y,z,r,layer});let geometry=tree(m,[x,y,z],r,h,layer,casters,nearShoots);ravineSkirtSite2(z,d,layer)&&ravine2.push(geometry),layer>=1&&ravineLeaderSite(z,d,r,layer)&&leaders.push(geometry)}}if(trees2.length<3)return null;for(let geometry of ravine2){let part=ravineCrownSkirts2(geometry,{path,limit,floor,groundY,random,Mesh});!part.mesh.indices.length||m.m+part.mesh.indices.length>6600*3||casters.m+part.shadow.indices.length>1500*3||(m.append(part.mesh),casters.append(part.shadow))}for(let{p,r,h,light:light2,layer,crown,tip:tip2}of leaders){let leader=ravineCedarLeader({p,lower:crown,tip:tip2,r,h,light:light2,layer},{Mesh,path,floor,limit,groundY,random});if(!leader.indices.length||m.m+leader.indices.length>6600*3)continue;let sparse=[];for(let j=0;j<leader.indices.length;j+=3){let k=leader.vertices[leader.indices[j]*STRIDE5+6];(k===25||k===40)&&Math.floor(j/3)%4<2&&sparse.push(...leader.indices.subarray(j,j+3))}casters.m+sparse.length>1500*3||(m.append(leader),sparse.length&&casters.append({vertices:leader.vertices,indices:new Uint32Array(sparse)}))}for(let candidate of nearShoots.needles.sort((a,b)=>a.score-b.score)){let sprig=new Mesh(candidate.seed,440);if(!(realNeedleSpray(sprig,candidate,{path,floor,limit,groundY})<40||m.m-(candidate.end-candidate.start)+sprig.m>6600*3)){m.f.copyWithin(candidate.start,candidate.end,m.m),m.m-=candidate.end-candidate.start,m.append(sprig.pack());break}}let mesh=m.pack(),lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let j=0;j<mesh.vertices.length;j+=STRIDE5)for(let k=0;k<3;k++){let p=mesh.vertices[j+k];lo[k]=min34(lo[k],p),hi[k]=max30(hi[k],p)}let bounds=lo.map((a,k)=>(a+hi[k])*.5).concat(lo.map((a,k)=>(hi[k]-a)*.5+.38));return{...mesh,bounds,trees:trees2,shadow:casters.pack()}}function canopyVisible(b,eye,F,R,U,lensX,lensY){let x=b[0]-eye[0],y=b[1]-eye[1],z=b[2]-eye[2],inside=(a,c,d)=>a*x+c*y+d*z+abs38(a)*b[3]+abs38(c)*b[4]+abs38(d)*b[5]>=0;if(!inside(F[0],F[1],F[2]))return!1;for(let[dir2,lens]of[[R,lensX],[U,lensY]])for(let s of[-1,1]){let k=s*lens;if(!inside(F[0]+dir2[0]*k,F[1]+dir2[1]*k,F[2]+dir2[2]*k))return!1}return!0}function buildRouteTile(i,flora=null,rooted=null,named=null){let original=chunk(i,flora,rooted,named),solid=i===1?mergeBanks(original,hiryuBanks()):i>=2&&i<=3?mergeBanks(mergeBanks(original,satsukiBanks(i,SPAN)),satsukiCliff(i,SPAN)):i===0||i===4?mergeBanks(original,satsukiCliff(i,SPAN)):original,sides2=[];for(let side2 of[-1,1]){let tile=canopyTile(i,side2,solid.stems);tile&&sides2.push(tile);let rear=rearRavineTile(i,side2,solid.stems);rear&&sides2.push(rear)}return{solid:partitionSevenRoute(solid,i,SPAN,STRIDE5),sides:sides2}}function preloadNext(center,z,previous,cache){let direction=previous===null||z>=previous?1:-1,forward=center+direction*3,other=center-direction*3;return[forward,other].filter(i=>i>=-2&&i<=23&&!cache.has(i))}var airRooms=Object.freeze([[37.4,2.4,4.2,3.6],[98.7,-1.9,2.3,2.5],[184.6,1.9,3.2,3.6],[270.6,-2.21,2.9,4],[281.8,2.63,3.9,4.1],[291.9,-2.1,2.9,4.2],[350.2,2.68,2.8,3.6],[407.8,-2.11,3.4,3.8],[468.2,2,2.7,4.1]].map(Object.freeze)),airRoomAt=z=>airRooms.filter(([p])=>Math.abs(p-z)<20),spiral=n=>n*2.3999632297;function packAir(rooms,ground,rand,high=!0){let vertices=[],indices=[];for(let[z,d,R,Z]of rooms){let random2=rand(177911+Math.round(z*6493)),x=path(z)+d,count=high?30:14;for(let j=0;j<count;j++){let phi=spiral(j),reach=.25+.7*random2(),u2=x+R*reach*Math.cos(phi),v=z+Z*reach*Math.sin(phi),seed2=random2(),leaf2=j%9===1&&j<count-2,base=vertices.length/10,y=ground(u2,v)+(leaf2?4+2.57*random2():.85+3.51*random2()),span=leaf2?.039+.063*random2():.0048+.009*random2(),L=leaf2?.53+.38*random2():.36+.9*random2(),style=leaf2?.2+.74*random2():0,spread=leaf2?.24+.42*random2():.07+.18*random2();for(let[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])vertices.push(u2,y,v,L,span,style,seed2,spread,a,b);indices.push(base,base+1,base+2,base,base+2,base+3)}}return{vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}}var airVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 source;
layout(location=1) in vec3 blade;
layout(location=2) in vec4 properties;
uniform vec3 eye,rightDir,upDir,forward;
uniform vec2 lens;
uniform float time;
out vec3 point;
out vec2 local;
out float alpha,style,spin;
void main(){
  float seed=properties.x;
  bool leafy=blade.z>.12;
  float base=seed*19.;
  float t=fract(time*(leafy?.094:.031)+seed);
  vec3 p=source;
  vec2 wind=vec2(sin(time*.42+base),cos(time*.49+base*.81));
  p.xz+=properties.y*(wind*.17+vec2(sin(t*8.41+base),cos(t*6.61+base)));
  float fall=leafy?(t*(.46+.54*t))*5.81:.39*sin(time*.58+seed*29.);
  p.y-=fall*blade.x;
  point=p;
  vec3 delta=p-eye;
  float range=length(delta);
  float fade=smoothstep(.08,.23,t)*(1.-smoothstep(.63,.90,t));
  alpha=(1.-smoothstep(11.5,21.8,range))*smoothstep(.80,2.35,range)*fade;
  local=properties.zw;style=blade.z;
  spin=time*(.32+seed*2.31)+base;
  if(leafy){
    vec3 a=vec3(cos(spin),.36*sin(spin*.82),sin(spin));
    vec3 b=vec3(-sin(spin)*cos(spin*.77),sin(spin*.77),cos(spin)*cos(spin*.77));
    p+=a*local.x*(blade.y*.49)+b*local.y*blade.y;
  }else p+=rightDir*local.x*blade.y+upDir*local.y*blade.y*.83;
  delta=p-eye;
  float z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`,airFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 point;
in vec2 local;
in float alpha,style,spin;
uniform sampler2DShadow shade;
uniform vec3 anchor;
out vec4 pixel;
const vec3 sun=vec3(.433,.797,.421);
float lit(vec3 p){
  vec3 q=p-anchor,e=normalize(vec3(sun.z,0.,-sun.x));
  vec3 at=.5+.5*vec3(dot(q,e)/27.,dot(q,cross(e,sun))/27.,-dot(q,sun)/60.);
  float inMap=1.-smoothstep(.395,.491,max(abs(at.x-.5),abs(at.y-.5)));
  return inMap*texture(shade,at-vec3(0.,0.,.00038));
}
void main(){
  if(alpha<.006)discard;
  float sunlit=lit(point);
  if(style<.12){
    float rim=1.-smoothstep(.28,1.,dot(local,local));
    float spot=rim*alpha*.30*smoothstep(.54,.89,sunlit);
    if(spot<.009)discard;
    pixel=vec4(.843,.866,.716,spot);
  }else{
    float width=(1.-pow(abs(local.y),1.31));
    float taper=width*(.76+.05*sin(local.y*9.4+2.1*style));
    float edge=1.-smoothstep(taper-.079,taper,abs(local.x+.14*local.y));
    if(edge<.035)discard;
    float vein=(1.-smoothstep(.018,.076,abs(local.x+.15*local.y)))*width;
    vec3 tone=mix(vec3(.22,.243,.118),vec3(.507,.346,.168),style);
    float flutter=.73+.27*sin(spin*1.77);
    tone*=mix(.70,1.44,sunlit*flutter);
    pixel=vec4(tone+vec3(.133,.071,.025)*vein,alpha*edge*.92);
  }
}`;var STRIDE7=10,layout2=[[24.9,4.62,1,.47,.83],[38.6,5.03,0,4.45,1.18],[47.4,6.35,2,-.81,1.01],[95.1,-4.91,1,2.63,1.07],[106.3,-6.24,0,.48,1.04],[115.8,-6.7,2,1.3,1.05],[176.9,-6.1,1,1.6,1.01],[186.4,5.71,2,-2.4,.96],[258.7,-5.93,0,-.3,.98],[264.6,6.96,2,4.8,1.06],[272.5,-5.34,1,.24,1.03],[277.7,7.68,2,1.3,1.1],[285.68,5.78,0,2.3,1.16],[288.8,-5.39,1,.9,1.05],[292.4,5.2,2,1.2,.97],[298.9,5.58,0,.6,1],[305.2,-6.44,1,2.3,1.06],[310.1,5.42,2,3.31,.93],[321,5.18,1,1.9,.91],[343.4,-5.18,0,.32,1.08],[359.5,5.38,2,1.83,1.05],[458.5,5.22,1,.94,.97],[486.1,-5.74,0,-.6,1.01],[511.2,5.18,1,1.17,1.02],[525.1,-5.02,2,1.6,.94]],sites2=Object.freeze(layout2.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),midstoryNear=z=>sites2.some(site=>Math.abs(z-site.z)<23);function decodeMidstory(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>22e4||v.getUint32(0)!==1498107186||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Midstory header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("Midstory mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>5400||m<3||m>14997||m%3||p+n*18+m*2>v.byteLength)throw Error("Midstory size");let vertices=new Float32Array(n*STRIDE7),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(xyz.some(x=>Math.abs(x)>5.8)||mag<1e4||![54,42,51].includes(kind))throw Error("Midstory vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE7)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Midstory index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Midstory extra bytes");return data}function placeMidstory(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE7){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.85*Math.min(1,Math.max(0,y)*.65),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadMidstory(){try{let r=await fetch(new URL("./flora/midstory.ykm?v=1",import.meta.url));return r.ok?decodeMidstory(await r.arrayBuffer()):null}catch{return null}}var placements3=[[41.8,-15.83,1,.57,1.2],[46.9,-15.74,0,-.92,1.31],[58.9,-13.6,0,-.26,1.42],[61.71,10.29,2,1.43,1.22],[64.75,13.94,1,-.51,1.33],[66.45,-11.65,2,.59,1.17],[70.8,14.83,2,.39,1.42],[73.48,-10.91,1,.91,1.25],[78.4,15.58,0,-3.01,1.26],[83.59,-8.66,2,-.69,1.28],[95.4,16.25,1,-2.44,1.29],[111.3,-8.6,2,.91,1.21],[146.07,-7.53,1,-1.56,1.12],[184.01,6.95,1,1.68,1.23],[244.06,7.02,2,-.73,1.15],[267.9,8.12,1,.61,1.31],[274.7,-7.52,0,1.52,1.31],[279.27,6.56,2,-.92,1.22],[286.7,-7.21,2,.73,1.16],[295.38,6.76,0,-.84,1.14],[303.39,-6.83,1,-1.39,1.21],[312.67,7.53,2,1.18,1.25],[325.2,-7.64,2,-.78,1.2],[340.6,6.92,0,-2.04,1.09],[397.1,7.11,1,-.28,1.14],[459.3,-9.4,2,1.23,1.2]],canopyBankSites=Object.freeze(placements3.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),canopyBankNear=z=>canopyBankSites.some(site=>Math.abs(z-site.z)<22);function placeCanopyBank(pack,site,groundY2){let{vertices,indices}=pack[site.kind],out=new Float32Array(vertices),{a,s,d,z}=site,x=path(z)+d,y=groundY2(x,z),c=Math.cos(a),u2=Math.sin(a);for(let p=0;p<out.length;p+=10){let[vx,vy,vz,nx,ny,nz]=vertices.subarray(p,p+6),xx=x+(vx*c-vz*u2)*s,zz=z+(vx*u2+vz*c)*s,local=groundY2(xx,zz),root=1-.95*Math.min(1,Math.max(0,vy)*.54),yy=y+(local-y)*root+vy*s-.15;out.set([xx,yy,zz,nx*c-nz*u2,ny,nx*u2+nz*c],p)}return{vertices:out,indices}}async function loadCanopyBank(){try{let r=await fetch(new URL("./flora/bank-canopy.ykm?v=20261218.3",import.meta.url));return r.ok?decodeMidstory(await r.arrayBuffer()):null}catch{return null}}var STRIDE8=10,himesharaSites=Object.freeze([Object.freeze({z:103.66,d:-3.54,a:-.13,s:.94})]),himesharaNear=z=>z>68&&z<123;function decodeHimeshara(buffer){if(buffer.byteLength<40||buffer.byteLength>32e4)throw Error("Himeshara byte size");let v=new DataView(buffer),n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(v.getUint32(0)!==1498105906||n<16||n>12500||m<12||m%3||m>49e3||v.byteLength!==12+18*n+2*m)throw Error("Himeshara header");let vertices=new Float32Array(n*STRIDE8),indices=new Uint32Array(m),p=12;for(let i=0;i<n;i++,p+=18){let[x,y,z]=[0,2,4].map(k=>v.getInt16(p+k,!0)*.001),N2=[6,8,10].map(k=>v.getInt16(p+k,!0)),s=Math.hypot(...N2),kind=v.getUint8(p+12);if(Math.max(Math.abs(x),Math.abs(z))>4.46||y<-.51||y>15.3||s<1e4||![42,43,54,70,71].includes(kind))throw Error("Himeshara vertex");vertices.set([x,y,z,...N2.map(d=>d/s),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],i*STRIDE8)}for(let i=0;i<m;i++,p+=2){let k=v.getUint16(p,!0);if(k>=n)throw Error("Himeshara index");indices[i]=k}return{vertices,indices}}function placeHimeshara(mesh,site,groundY2){let{vertices,indices}=mesh,c=Math.cos(site.a),s=Math.sin(site.a),copy=new Float32Array(vertices),x0=path(site.z)+site.d,y0=groundY2(x0,site.z);for(let i=0;i<vertices.length;i+=STRIDE8){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=site.z+site.s*(s*x+c*z),xx=path(zz)+site.d+site.s*(c*x-s*z),g=groundY2(xx,zz),foot=y0+(g-y0)*(1-.91*Math.min(1,Math.max(0,y)*.59));copy.set([xx,foot+y*site.s-.077,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}async function loadHimeshara(){try{let r=await fetch(new URL("./flora/himeshara.ykh?v=20261218.3",import.meta.url));return r.ok?decodeHimeshara(await r.arrayBuffer()):null}catch{return null}}var creekWoodSites=Object.freeze([Object.freeze({z:10.67,d:2.83,a:.096,s:1.17})]),creekWoodNear=z=>z>3.3&&z<37,STRIDE9=10,clamp7=x=>Math.min(1,Math.max(0,x)),kinds4=new Set([42,43,53,54]);function decodeCreekWood(buffer){let v=new DataView(buffer);if(v.byteLength<32||v.byteLength>19e4||v.getUint32(0)!==1498109745)throw Error("Creek wood header");let n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(n<900||n>7500||m<2400||m>35e3||m%3||12+18*n+2*m!==v.byteLength)throw Error("Creek wood geometry");let vertices=new Float32Array(n*STRIDE9),indices=new Uint32Array(m),at=12;for(let i=0;i<n;i++,at+=18){let x=v.getInt16(at,!0),y=v.getInt16(at+2,!0),z=v.getInt16(at+4,!0),nx=v.getInt16(at+6,!0),ny=v.getInt16(at+8,!0),nz=v.getInt16(at+10,!0),s=Math.hypot(nx,ny,nz),type=v.getUint8(at+12);if(Math.abs(x)>2e3||y<-950||y>1950||Math.abs(z)>3950||s<21e3||!kinds4.has(type))throw Error("Creek wood vertex");vertices.set([x*.001,y*.001,z*.001,nx/s,ny/s,nz/s,type,v.getUint8(at+13)/255,v.getUint16(at+14,!0)/65535,v.getUint16(at+16,!0)/65535],i*STRIDE9)}for(let i=0;i<m;i++,at+=2){let j=v.getUint16(at,!0);if(j>=n)throw Error("Creek wood index");indices[i]=j}return{vertices,indices}}function placeCreekWood({vertices,indices},site,ground){let{z,d,a,s}=site,c=Math.cos(a),sn=Math.sin(a),out=new Float32Array(vertices),at=(x,w)=>{let Z=z+(sn*x+c*w)*s;return[path(Z)+d+(c*x-sn*w)*s,Z]};for(let i=0;i<vertices.length;i+=STRIDE9){let[x,y,w,nx,ny,nz]=vertices.subarray(i,i+6),[X2,Z]=at(x,w),[A2,B]=at(0,w),bed=ground(X2,Z),spine=ground(A2,B),e=Math.max(0,Math.min(1,(y+.095)*2.6)),y0=bed+(spine-bed)*e*.78,fore=clamp7(-w/1.22),top=y0+y*s-.169-.132*fore*fore;out.set([X2,top,Z,nx*c-nz*sn,ny,nx*sn+nz*c],i)}return{vertices:out,indices}}async function loadCreekWood(){try{let r=await fetch(new URL("./flora/creek-wood.ykd?v=20261219.2",import.meta.url));return r.ok?decodeCreekWood(await r.arrayBuffer()):null}catch{return null}}var STRIDE10=10,ikoiwaSites=Object.freeze([Object.freeze({z:20.78,d:-10.03,a:.212,s:1.07})]),ikoiwaNear=z=>z>4&&z<48;function decodeIkoiwa(buffer){if(buffer.byteLength<40||buffer.byteLength>19e4)throw Error("Ikoiwa byte size");let v=new DataView(buffer),n=v.getUint32(4,!0),m=v.getUint32(8,!0);if(v.getUint32(0)!==1498106161||n<16||n>6200||m<12||m%3||m>3e4||v.byteLength!==12+18*n+2*m)throw Error("Ikoiwa header");let vertices=new Float32Array(n*STRIDE10),indices=new Uint32Array(m),p=12;for(let i=0;i<n;i++,p+=18){let[x,y,z]=[0,2,4].map(k=>v.getInt16(p+k,!0)*.001),N2=[6,8,10].map(k=>v.getInt16(p+k,!0)),s=Math.hypot(...N2),kind=v.getUint8(p+12);if(Math.max(Math.abs(x),Math.abs(z))>4.46||Math.abs(y)>2.21||s<1e4||![42,43,58,66].includes(kind))throw Error("Ikoiwa vertex");vertices.set([x,y,z,...N2.map(d=>d/s),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],i*STRIDE10)}for(let i=0;i<m;i++,p+=2){let k=v.getUint16(p,!0);if(k>=n)throw Error("Ikoiwa index");indices[i]=k}return{vertices,indices}}function placeIkoiwa(mesh,site,groundY2){let{vertices,indices}=mesh,c=Math.cos(site.a),s=Math.sin(site.a),copy=new Float32Array(vertices),x0=path(site.z)+site.d,y0=groundY2(x0,site.z);for(let i=0;i<vertices.length;i+=STRIDE10){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),zz=site.z+site.s*(s*x+c*z),xx=path(zz)+site.d+site.s*(c*x-s*z),g=groundY2(xx,zz),foot=y0+(g-y0)*(1-.68*Math.min(1,Math.max(0,y)*.9));copy.set([xx,foot+y*site.s-.128,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:copy,indices}}async function loadIkoiwa(){try{let r=await fetch(new URL("./flora/ikoiwa.yki?v=20261219.2",import.meta.url));return r.ok?decodeIkoiwa(await r.arrayBuffer()):null}catch{return null}}function meshBounds(vertices,stride4,pad2=.21){let lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let i=0;i<vertices.length;i+=stride4)for(let a=0;a<3;a++)lo[a]=Math.min(lo[a],vertices[i+a]),hi[a]=Math.max(hi[a],vertices[i+a]);return vertices.length?lo.map((v,a)=>(v+hi[a])*.5).concat(lo.map((v,a)=>(hi[a]-v)*.5+pad2)):null}function visibleBounds(b,eye,F,R,U,lx,ly){if(!b)return!0;let[x,y,z]=[b[0]-eye[0],b[1]-eye[1],b[2]-eye[2]],inside=(a,c,d)=>a*x+c*y+d*z+Math.abs(a)*b[3]+Math.abs(c)*b[4]+Math.abs(d)*b[5]>=-.12;if(!inside(...F))return!1;for(let[side2,lens]of[[R,lx],[U,ly]])for(let sign of[-1,1]){let m=lens*sign;if(!inside(F[0]+side2[0]*m,F[1]+side2[1]*m,F[2]+side2[2]*m))return!1}return!0}function indexedBounds(vertices,indices,from,stride4,pad2=.21){let lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];for(let j=from;j<indices.length;j++){let p=indices[j]*stride4;for(let k=0;k<3;k++){let value=vertices[p+k];lo[k]=Math.min(lo[k],value),hi[k]=Math.max(hi[k],value)}}return from<indices.length?lo.map((v,i)=>(v+hi[i])*.5).concat(lo.map((v,i)=>(hi[i]-v)*.5+pad2)):null}var STRIDE11=10,layout3=[[286.45,4.74,0,-.19,.92],[320.22,-4.75,1,.71,.84]],mossBoughSites=Object.freeze(layout3.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),mossBoughNear=z=>z>261&&z<346;function decodeMossBoughs(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>145e4||v.getUint32(0)!==1498104113||v.getUint16(4,!0)!==2||v.getUint16(6,!0)!==18)throw Error("Moss bough header");let data=[],p=8;for(let j=0;j<2;j++){if(p+8>v.byteLength)throw Error("Moss bough mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>3e4||m<3||m>9e4||m%3||p+n*18+m*2>v.byteLength)throw Error("Moss bough size");let vertices=new Float32Array(n*STRIDE11),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>10.8||Math.abs(xyz[2])>9||xyz[1]<-1.26||xyz[1]>15.3||mag<1e4||![54,44,43].includes(kind))throw Error("Moss bough vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE11)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Moss bough index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Moss bough extra bytes");return data}function placeMossBough(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE11){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.9*Math.min(1,Math.max(0,y)*.39),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function unpackMossBoughs(buffer){if(typeof DecompressionStream!="function"||buffer.byteLength<20||buffer.byteLength>84e4)throw Error("Compressed moss bough size");let h=new DataView(buffer),expected=h.getUint32(4,!0);if(h.getUint32(0)!==1498110513||expected<36||expected>145e4)throw Error("Compressed moss bough header");let raw=new Uint8Array(expected),reader=new Blob([new Uint8Array(buffer,8)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),offset=0;try{for(;;){let result=await reader.read();if(result.done)break;if(offset+result.value.length>expected)throw await reader.cancel(),Error("Compressed moss bough overflow");raw.set(result.value,offset),offset+=result.value.length}}finally{reader.releaseLock()}if(offset!==expected)throw Error("Compressed moss bough truncated");return decodeMossBoughs(raw.buffer)}async function loadMossBoughs(){try{if(typeof DecompressionStream!="function")return null;let r=await fetch(new URL("./flora/moss-boughs.ykz?v=20261224.1",import.meta.url));return r.ok?await unpackMossBoughs(await r.arrayBuffer()):null}catch{return null}}var STRIDE12=10,layout4=[[10.9,2.04,0,-.51,.92],[15.9,2.61,1,1.16,.93],[28.1,2.98,0,-.76,1.12],[40.6,3.5,1,-.95,.94],[45.5,3.7,0,.76,.86],[31.8,-10.73,1,.39,1.22],[35.5,-10.91,0,2.61,1.43],[37.8,-12.08,1,.74,1.36],[42.7,-12.19,0,2.12,1.39],[45.8,-14.09,1,1.75,1.31],[47.3,-12.82,0,1.31,1.47],[50.2,-14.01,1,1.71,1.38],[54.2,3.01,0,-1.08,.97],[59.5,8.83,1,.55,1.02],[59,-14.6,0,1.31,1.39],[61.1,-13.27,1,1.32,1.25],[63.6,-11.89,0,1.21,1.23],[66.4,10.3,0,.56,1.29],[70.6,-13.64,1,.86,1.31],[74.7,13.3,1,1.35,1.47],[79.4,-10.44,0,.67,1.19],[84.3,-9.3,1,1.22,1.29],[86.3,14.8,0,2.02,1.15],[91.55,-4.45,1,2.22,1.01],[103.2,-3.96,0,1.18,.99],[117.7,-3.65,1,2.2,.95],[143.8,3.34,0,.92,1.04],[159.8,-3.73,0,.56,.93],[192.1,3.07,1,1.7,1.09],[232.5,-3.08,0,2.67,.86],[242.8,3.26,1,1.52,1.08],[269.8,-3.58,1,.65,1.06],[279.2,2.74,0,-1.1,1.01],[286.9,-3.13,1,.28,.94],[296.65,4.6,0,2.56,1.01],[310.3,-3.48,0,-1.23,.92],[353.12,-3.67,1,1.35,.92],[388.7,3.46,0,-.84,.87],[433.8,-2.94,1,2.04,.86],[461.2,3.12,0,1.51,.88],[484.8,-2.92,0,1.79,.82],[504.2,3.45,1,-2.1,.78],[525.7,-3.27,1,1.58,.74]],evergreenSites=Object.freeze(layout4.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),evergreenNear=z=>z>6&&z<538&&evergreenSites.some(p=>Math.abs(p.z-z)<20);function decodeEvergreen(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>28e4||v.getUint32(0)!==1498104369||v.getUint16(4,!0)!==2||v.getUint16(6,!0)!==18)throw Error("Evergreen header");let data=[],p=8;for(let j=0;j<2;j++){if(p+8>v.byteLength)throw Error("Evergreen mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>7200||m<3||m>26e3||m%3||p+n*18+m*2>v.byteLength)throw Error("Evergreen size");let vertices=new Float32Array(n*STRIDE12),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(xyz.some(x=>Math.abs(x)>2.9)||mag<1e4||![54,58,42,51].includes(kind))throw Error("Evergreen vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE12)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Evergreen index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Evergreen extra bytes");return data}function placeEvergreen(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE12){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.72*Math.min(1,Math.max(0,y)),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadEvergreen(){try{let r=await fetch(new URL("./flora/evergreen-shrubs.ykb?v=20261224.1",import.meta.url));return r.ok?decodeEvergreen(await r.arrayBuffer()):null}catch{return null}}var STRIDE13=10,motifs=[[24.8,3.27,0,.92,.91],[32.6,3.94,1,.64,1],[46.2,3.78,2,-.33,.96],[99.5,-3.69,1,-.83,1.02],[126.9,-3.47,0,-.13,.9],[141.1,3.22,2,-.42,.86],[264.2,-3.25,1,1.9,.98],[280.1,2.75,0,.43,1.15],[286.6,-3.21,1,.72,1.12],[295.8,3.18,1,-.47,1.05],[326.9,3.8,0,1.59,.98],[463.1,-3.89,2,2.29,.9],[501.3,3.89,1,-.44,.88]],rockSites=Object.freeze(motifs.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),rockNear=z=>z>8&&z<534&&rockSites.some(d=>Math.abs(d.z-z)<27);function decodeSculptedRocks(array){let v=new DataView(array);if(v.byteLength<40||v.byteLength>295e3||v.getUint32(0)!==1498108465||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Sculpted rock header");let parts=[],p=8;for(let k=0;k<3;k++){let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>1e4||m<3||m>20600||m%3||p+18*n+2*m>v.byteLength)throw Error("Sculpted rock counts");let vertices=new Float32Array(n*STRIDE13),indices=new Uint32Array(m);for(let i=0;i<n;i++){let a=i*STRIDE13;for(let j=0;j<3;j++){let x2=v.getInt16(p+j*2,!0)/1e3;if(Math.abs(x2)>3.3)throw Error("Sculpted rock bounds");vertices[a+j]=x2}let x=v.getInt16(p+6,!0),y=v.getInt16(p+8,!0),z=v.getInt16(p+10,!0),d=Math.hypot(x,y,z);if(d<1e4)throw Error("Sculpted rock normals");let material=v.getUint8(p+12);if(material!==41&&material!==43&&material!==74)throw Error("Sculpted rock materials");vertices.set([x/d,y/d,z/d,material,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],a+3),p+=18}for(let i=0;i<m;i++,p+=2){let a=v.getUint16(p,!0);if(a>=n)throw Error("Sculpted rock indices");indices[i]=a}parts.push({vertices,indices})}if(p!==v.byteLength)throw Error("Sculpted rock trailing bytes");return parts}function placeSculptedRock(geometry,site,groundY2){let{vertices,indices}=geometry[site.kind],bed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),rootX=path(site.z)+site.d,rootY=groundY2(rootX,site.z);for(let i=0;i<vertices.length;i+=STRIDE13){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),a=rootX+(c*x-s*z)*site.s,b=site.z+(s*x+c*z)*site.s,w=1-.28*Math.min(1,Math.max(0,y)),h=groundY2(a,b);bed.set([a,rootY+(h-rootY)*w+y*site.s-.07,b,c*nx-s*nz,ny,s*nx+c*nz],i)}return{vertices:bed,indices}}async function loadSculptedRocks(){try{let r=await fetch(new URL("./flora/grounded-rocks.ykr?v=20261224.1",import.meta.url));return r.ok?decodeSculptedRocks(await r.arrayBuffer()):null}catch{return null}}function alphaMipmaps(rgba,size,grid=1,optics=!1){if(size<2||(size&size-1)!==0||rgba.length!==size*size*4||![1,2].includes(grid))throw Error("Bad alpha atlas");let threshold=96,baseCounts=new Float32Array(grid*grid),initial=size/grid,raw=new Uint8Array(size*size),tissue=optics?new Uint8Array(raw.length):null;for(let y=0;y<size;y++)for(let x=0;x<size;x++){let i=y*size+x,v=rgba[i*4+3];raw[i]=v,tissue&&(tissue[i]=rgba[i*4+2]),v>=threshold&&baseCounts[Math.floor(y/initial)*grid+Math.floor(x/initial)]++}for(let i=0;i<baseCounts.length;i++)baseCounts[i]/=initial*initial;let levels=[{size,data:rgba}],prev=size;for(;prev>1;){let n=prev>>1,smaller=new Uint8Array(n*n),corrected=new Uint8Array(n*n*4),filtered=tissue?new Uint8Array(smaller.length):null;for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=y*n+x,k=2*y*prev+2*x,a=raw[k],b=raw[k+1],c=raw[k+prev],d=raw[k+prev+1],sum2=a+b+c+d;smaller[i]=sum2+2>>2,filtered&&(filtered[i]=sum2?Math.round((a*tissue[k]+b*tissue[k+1]+c*tissue[k+prev]+d*tissue[k+prev+1])/sum2):255)}let g=Math.min(n,grid),side2=n/g;for(let j=0;j<g;j++)for(let i=0;i<g;i++){let span=new Uint32Array(256),from=j*side2*n+i*side2,reference=g===grid?baseCounts[j*grid+i]:baseCounts.reduce((a,b)=>a+b,0)/baseCounts.length;for(let y=0;y<side2;y++)for(let x=0;x<side2;x++)span[smaller[from+y*n+x]]++;let count=0,cut=threshold,target=.905*reference*side2*side2;if(target>.03){for(let k=255;k>0;k--)if(count+=span[k],count>=target){cut=k;break}}let boost=Math.min(1.97,Math.max(.88,1+1.045*(threshold/Math.max(23,cut)-1)));for(let y=0;y<side2;y++)for(let x=0;x<side2;x++){let k=from+y*n+x,f4=255*Math.min(1,smaller[k]/255*boost);corrected[k*4]=corrected[k*4+1]=255,corrected[k*4+2]=filtered?filtered[k]:255,corrected[k*4+3]=Math.min(255,Math.round(f4))}}levels.push({size:n,data:corrected}),raw=smaller,tissue=filtered,prev=n}return levels}var mossBakeNear=z=>z>=20&&z<536;var SOURCES=Object.freeze([[-3.186,1.101,38.418],[-3.742,1.64,39.114],[-4.756,2.574,39.787],[-7.242,5.121,42.37],[-8.601,6.444,43.95]].map(Object.freeze)),SLOPE=[[-.52,.099],[-.884,.367],[-.91,-.145],[-.623,.584],[-.14,.219]],nearCascadeSpray=z=>z>20&&z<69;function cascadeSpray(high){let rng=random(994861),vertices=[],indices=[],count=high?46:24;for(let k=0;k<SOURCES.length;k++){let[x,y,z]=SOURCES[k];for(let i=0;i<count;i++){let dir2=(rng()-.5)*.44,along2=.28+.51*rng(),dx=(rng()-.5)*.087,dy=.014+rng()*.019,dz=(rng()-.5)*.095,[ax,az]=SLOPE[k],p=[x+dx,y+ax*dx+az*dz+dy,z+dz],velocity=[.78*along2+dir2,.55+rng()*(k<3?1.01:.74),-.64*along2+dir2*.8],size=.0085+rng()**1.95*.0166,phase2=rng(),base=vertices.length/10;for(let[u2,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])vertices.push(...p,...velocity,size,phase2,u2,v);indices.push(base,base+1,base+2,base,base+2,base+3)}}return{vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}}function cascadeImpactVapour(high){let R=random(512698),vertices=[],indices=[];for(let k=0;k<SOURCES.length;k++){let[x,y,z]=SOURCES[k],count=k<2?high?8:5:k===2?high?7:4:high?5+k%2:2;for(let j=0;j<count;j++){let dx=(R()-.5)*.072,dz=(R()-.5)*.077,[ax,az]=SLOPE[k],p=[x+dx,y+ax*dx+az*dz+.034+.018*R(),z+dz],speed=.19+.27*R(),velocity=[speed,.13+.16*R(),-.13-.19*R()],span=.086+.125*R(),phase2=R(),base=vertices.length/10;for(let[u2,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])vertices.push(...p,...velocity,span,phase2,u2,v);indices.push(base,base+1,base+2,base,base+2,base+3)}}return{vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}}function cascadeSprayWithVapour(high){let dry2=cascadeSpray(high),mist=cascadeImpactVapour(high),vertices=new Float32Array(dry2.vertices.length+mist.vertices.length),indices=new Uint32Array(dry2.indices.length+mist.indices.length);return vertices.set(dry2.vertices),vertices.set(mist.vertices,dry2.vertices.length),indices.set(dry2.indices),indices.set(mist.indices.map(i=>i+dry2.vertices.length/10),dry2.indices.length),{vertices,indices}}var sprayVertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 source;
layout(location=1) in vec3 startVelocity;
layout(location=2) in vec4 properties;
uniform vec3 eye,rightDir,upDir,forward;
uniform vec2 lens;
uniform float time;
out vec2 local;
out float alpha;
out float mist;
out float vapour;
out float seed;
void main(){
  float randomLife=fract(properties.y*79.245);
  vapour=step(.04,properties.x);seed=properties.y;
  float t=fract(mix(.84+.31*randomLife,.39+.22*randomLife,vapour)*time+properties.y);
  mist=1.-smoothstep(.009,.020,properties.x);
  float span=mix(.32+.26*randomLife+.10*mist,.84+.38*randomLife,vapour),u=t*span;
  float gravity=mix(mix(4.15,2.14,mist),.05,vapour);
  vec3 p=source+startVelocity*u+vec3(.094*mist,-gravity,.115*mist)*u*u;
  local=properties.zw;
  vec3 delta=p-eye;
  float range=length(delta),z=dot(delta,forward);
  float lifespan=smoothstep(.012,.112,t)*(1.-smoothstep(.52,.96,t));
  float farFade=1.-smoothstep(9.0,17.5,range);
  alpha=lifespan*farFade*mix((.19+.25*properties.y)*(1.-.32*mist),.048+.069*properties.y,vapour);
  float size=properties.x*(1.02+mix(.26+.72*mist,1.66,vapour)*t);
  vec3 velocity=startVelocity+vec3(.188*mist,-2.*gravity,.230*mist)*u;
  vec2 tangent=vec2(dot(velocity,rightDir),dot(velocity,upDir));
  float speed=length(tangent);
  vec2 along=tangent/(speed+.0001);
  along=speed>.025?along:vec2(0.,1.);
  vec2 across=vec2(along.y,-along.x);
  vec2 smear=size*(local.x*across+local.y*along*(1.+mix(.51*speed*(1.-.64*mist),.32,vapour)));
  p+=rightDir*smear.x+upDir*smear.y;
  delta=p-eye;z=dot(delta,forward);
  gl_Position=vec4(dot(delta,rightDir)*lens.x,dot(delta,upDir)*lens.y,z*1.000042-.11999,z);
}`,sprayFragment=`#version 300 es
precision highp float;
in vec2 local;
in float alpha;
in float mist;
in float vapour;
in float seed;
out vec4 pixel;
void main(){
  float r=dot(local,local);
  float a=(1.-smoothstep(mix(.16,.01,mist),1.,r))*alpha;
  if(vapour>.5){
    float fray=.78+.13*sin(local.x*7.7+seed*8.2+local.y*5.3)+.09*cos(local.y*9.4-local.x*4.2+seed*17.);
    a=pow(max(0.,1.-r),1.75)*alpha*fray;
  }
  if(a<mix(.009,.003,vapour))discard;
  vec3 ice=mix(vec3(.50,.60,.61),vec3(.78,.85,.83),(1.-r)*(1.-.71*mist));
  pixel=vec4(mix(ice,vec3(.71,.81,.78),vapour),a);
}`;var scanAttribution="Contains modified Copernicus Sentinel data 2023",LAND_RADIUS=704,LAND_SIZE=1024,valleyLandNear=z=>z>=473;var valleyLandGLSL=`
vec2 valleyLandUV(vec2 p){
  return .5+(p-vec2(0.,${552}.0))/${LAND_RADIUS*2}.0;
}
`;var DUFF_SPAN=DETAIL_SPAN,{abs:abs39,cos:cos49,sin:sin49,hypot:hypot42,PI:PI27}=Math,leave=()=>({vertices:new Float32Array,indices:new Uint32Array}),valid=(x,z,c)=>{let d=x-path(z);return abs39(d)>limit(z)+.22&&abs39(d)<4.62&&!wetBank(d,z,.1)&&!(z>211&&z<232&&d>0)&&!(z>401&&z<424&&abs39(d)<2.7)&&abs39(z-c)<DUFF_SPAN*.5+.14};function unit15(a,b,c){let h=hypot42(a,b,c)||1;return[a/h,b/h,c/h]}function duffTile(tile,lite){let center=DUFF_SPAN*(tile+.5);if(center<95||center>532)return leave();let R=random(173155^tile*1779033703),scene=band(243,269,326,399,center),vertices=[],indices=[];clusters:for(let cluster=0;cluster<(lite?23:36);cluster++){let side2=R()<.5?-1:1,rank=.2+R()**1.65*2.82,z=center+(R()-.5)*8.7,shoulder=side2*(limit(z)+.8+rank),x=path(z)+shoulder,yaw=R()*6.2831853,wide=R()>.68,loose=.37+.56*R(),fallen=3+Math.floor(R()*(lite?6:10));for(let j=0;j<fallen;j++){if(indices.length+48>(lite?2200:4200)*3)break clusters;let t=(j+.5)/fallen,phi=R()*6.2831853,spread=Math.sqrt(R())*loose,xx=x+cos49(phi)*spread+cos49(yaw)*(t-.5)*.8,zz=z+sin49(phi)*spread+sin49(yaw)*(t-.5)*.81,axis=yaw+(R()-.5)*4.2,sn=sin49(axis),cs=cos49(axis),len2=(.068+.18*R()**1.45)*(wide?1.28:1),breadth=len2*(.16+.21*R()),curve7=(.006+R()*.058)*(1.12-.47*scene),leafType=R()>.66?57:56,lit=.55+R()*.44;if(!valid(xx,zz,center))continue;let base=groundY(xx,zz),pts=[];for(let i=0;i<5;i++){let s=i/4,taper=.084+.916*sin49(PI27*s)**1.12;for(let k of[-1,0,1]){let offset=breadth*k*taper,X2=xx+(s-.5)*len2*cs-offset*sn,Z=zz+(s-.5)*len2*sn+offset*cs;if(!valid(X2,Z,center)){pts.length=0;break}let bed=groundY(X2,Z);if(abs39(bed-base)>len2*.54){pts.length=0;break}let Y=bed+.007+curve7*(.21+.79*s*s)*(.96+.21*abs39(k))+.007*taper*(k===0?1:0);pts.push([X2,Y,Z])}if(pts.length!==3*(i+1))break}if(pts.length!==15)continue;let start=vertices.length/STRIDE5;for(let row=0;row<5;row++)for(let k=0;k<3;k++){let p=pts[row*3+k],last2=pts[Math.max(0,row-1)*3+k],next=pts[Math.min(4,row+1)*3+k],a=pts[row*3+Math.max(0,k-1)],dx=pts[row*3+Math.min(2,k+1)].map((v,i)=>v-a[i]),dy=next.map((v,i)=>v-last2[i]),normal5=unit15(dx[1]*dy[2]-dx[2]*dy[1],dx[2]*dy[0]-dx[0]*dy[2],dx[0]*dy[1]-dx[1]*dy[0]);if(vertices.push(...p,...normal5,leafType,lit,k*.5,row/4),row&&k){let q=start+row*3+k;indices.push(q-4,q-3,q,q-4,q,q-1)}}}}return{vertices:new Float32Array(vertices),indices:new Uint32Array(indices)}}function addDuff(old,tile,lite){let fresh=duffTile(tile,lite);if(!fresh.indices.length)return old;let vertices=new Float32Array(old.vertices.length+fresh.vertices.length);vertices.set(old.vertices),vertices.set(fresh.vertices,old.vertices.length);let indices=new Uint32Array(old.indices.length+fresh.indices.length);indices.set(old.indices);let n=old.vertices.length/STRIDE5,m=old.indices.length;for(let i=0;i<fresh.indices.length;i++)indices[m+i]=n+fresh.indices[i];return{vertices,indices}}var STRIDE14=10,layout5=[[108.6,-4.96,0,-.62,.89],[244.8,5.9,1,1.3,.88],[278.7,-5.86,0,.64,1],[287.5,6.46,1,-1.56,1.02],[321.8,-5.45,1,1.76,.9],[365.8,6.88,0,-1.44,1.11],[419.92,-4.84,2,.12,.91],[468.6,5.91,1,.58,.94],[517.4,-5.53,0,1.67,.87]],livingSites=Object.freeze(layout5.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),livingNear=z=>livingSites.some(site=>Math.abs(z-site.z)<23);function decodeLivingWood(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>395e3||v.getUint32(0)!==1498105652||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Living woodland header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("Living woodland mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>7600||m<3||m>22497||m%3||p+n*18+m*2>v.byteLength)throw Error("Living woodland size");let vertices=new Float32Array(n*STRIDE14),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(Math.abs(xyz[0])>6.8||Math.abs(xyz[2])>6.8||xyz[1]<-.83||xyz[1]>16.4||mag<1e4||![54,42,43,79].includes(kind))throw Error("Living woodland vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE14)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Living woodland index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Living woodland extra bytes");return data}function placeLivingWood(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE14){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=1-.85*Math.min(1,Math.max(0,y)*.48),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadLivingWood(){try{let r=await fetch(new URL("./flora/living-wood.ykg?v=20261224.1",import.meta.url));return r.ok?decodeLivingWood(await r.arrayBuffer()):null}catch{return null}}var STRIDE15=10,layout6=[[16.9,2.82,1,.79,.95],[18.1,3.65,0,1.89,1.01],[23.2,2.49,2,1.3,1.02],[25.4,3.6,1,2.21,1.07],[31.4,2.3,0,-.52,1.01],[34.7,4.15,2,2.51,1.25],[39.2,2.57,1,-.72,1.23],[46.1,3.13,0,2.4,1],[54.2,5.52,1,.95,.95],[89.5,-2.39,2,-1.2,1.13],[92.1,-3.06,1,.54,.91],[97.8,-2.56,0,.58,.99],[101.7,-3.76,1,-.73,1.16],[107.3,-2.99,2,2.41,1.23],[124.1,-3.02,2,1.2,.97],[126.8,3.88,0,-.3,.91],[132.3,4.96,1,2.2,1.19],[136.8,-3.47,1,2.2,1.12],[142.9,3.28,2,.3,1.22],[145.2,-3.02,0,.8,1.04],[271.3,4.64,2,1.1,1.08],[275.9,-3.16,0,2.3,1.05],[282.5,2.15,1,-1.2,1.24],[282.9,3.04,2,2.6,1.22],[284.3,1.98,0,.34,1.06],[285.3,-2.37,1,1.18,1.26],[286.2,-1.84,2,.71,.98],[285.4,3.84,1,.86,1.48],[287.3,-2.76,2,-.2,1.16],[290.1,2.22,0,.43,1.12],[289.8,1.89,2,1.54,1.14],[291.7,5.02,1,2.72,1.34],[294.1,-3.25,2,2.08,.94],[298,3.95,1,1.26,1.1],[302.3,-3.8,0,2.3,1.2],[307.4,3.06,2,.8,.91],[476.1,-2.76,2,1.9,.95],[485.7,2.97,0,-1.8,1.09],[514.3,-2.91,1,2.01,1.04]],understorySites=Object.freeze(layout6.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),understoryNear=z=>z>=4&&understorySites.some(site=>Math.abs(z-site.z)<23);function unpackUnderstory(bytes){let v=new DataView(bytes);if(v.byteLength<36||v.byteLength>19e4||v.getUint32(0)!==1498109233||v.getUint16(4,!0)!==3||v.getUint16(6,!0)!==18)throw Error("Understory header");let data=[],p=8;for(let j=0;j<3;j++){if(p+8>v.byteLength)throw Error("Understory mesh header");let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>5400||m<3||m>10197||m%3||p+n*18+m*2>v.byteLength)throw Error("Understory size");let vertices=new Float32Array(n*STRIDE15),indices=new Uint32Array(m);for(let k=0;k<n;k++,p+=18){let xyz=[0,2,4].map(i=>v.getInt16(p+i,!0)/1e3),normal5=[6,8,10].map(i=>v.getInt16(p+i,!0)),mag=Math.hypot(...normal5),kind=v.getUint8(p+12);if(xyz.some(x=>Math.abs(x)>2.2)||mag<1e4||![54,49,51].includes(kind))throw Error("Understory vertex");vertices.set([...xyz,...normal5.map(x=>x/mag),kind,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],k*STRIDE15)}for(let k=0;k<m;k++,p+=2){let i=v.getUint16(p,!0);if(i>=n)throw Error("Understory index");indices[k]=i}data.push({vertices,indices})}if(p!==v.byteLength)throw Error("Understory extra bytes");return data}function placeUnderstory(pack,site,groundY2){let{vertices,indices}=pack[site.kind],placed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),center=path(site.z)+site.d,root=groundY2(center,site.z);for(let i=0;i<vertices.length;i+=STRIDE15){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),xx=center+(x*c-z*s)*site.s,zz=site.z+(x*s+z*c)*site.s,w=.7-.34*Math.min(1,Math.max(0,y)),yy=root+(groundY2(xx,zz)-root)*w+y*site.s-.032;placed.set([xx,yy,zz,nx*c-nz*s,ny,nx*s+nz*c],i)}return{vertices:placed,indices}}async function loadUnderstory(){try{let r=await fetch(new URL("./flora/understory.yku?v=20261224.1",import.meta.url));return r.ok?unpackUnderstory(await r.arrayBuffer()):null}catch{return null}}var STRIDE16=10,motifs2=[[104.5,-3.08,2,-.49,.96],[183.5,-2.74,0,-.46,.91],[276.3,-2.78,2,-.26,.91],[284.1,2.86,0,.15,1.09],[299.2,-3,1,.88,1.02],[309.6,-2.6,1,.68,.94],[352.8,3.1,1,-.53,1.07],[431.6,-2.92,0,.73,.95],[498.32,-2.91,3,1.28,.97]],deadwoodSites=Object.freeze(motifs2.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s}))),deadwoodNear=z=>deadwoodSites.some(d=>Math.abs(d.z-z)<27);function decodeDeadwood(array){let v=new DataView(array);if(v.byteLength<40||v.byteLength>24e4||v.getUint32(0)!==1498104881||v.getUint16(4,!0)!==4||v.getUint16(6,!0)!==18)throw Error("Deadwood header");let parts=[],p=8;for(let k=0;k<4;k++){let n=v.getUint32(p,!0),m=v.getUint32(p+4,!0);if(p+=8,!n||n>1e4||m<3||m>15e3||m%3||p+18*n+2*m>v.byteLength)throw Error("Deadwood counts");let vertices=new Float32Array(n*STRIDE16),indices=new Uint32Array(m);for(let i=0;i<n;i++){let a=i*STRIDE16;for(let j=0;j<3;j++){let x2=v.getInt16(p+j*2,!0)/1e3;if(Math.abs(x2)>3.3)throw Error("Deadwood bounds");vertices[a+j]=x2}let x=v.getInt16(p+6,!0),y=v.getInt16(p+8,!0),z=v.getInt16(p+10,!0),d=Math.hypot(x,y,z);if(d<1e4)throw Error("Deadwood normals");let material=v.getUint8(p+12);if(material!==53&&material!==41&&material!==42&&material!==43&&material!==55&&material!==54&&material!==77)throw Error("Deadwood materials");vertices.set([x/d,y/d,z/d,material,v.getUint8(p+13)/255,v.getUint16(p+14,!0)/65535,v.getUint16(p+16,!0)/65535],a+3),p+=18}for(let i=0;i<m;i++,p+=2){let a=v.getUint16(p,!0);if(a>=n)throw Error("Deadwood indices");indices[i]=a}parts.push({vertices,indices})}if(p!==v.byteLength)throw Error("Deadwood trailing bytes");return parts}function bedDeadwood(geometry,site,groundY2){let{vertices,indices}=geometry[site.kind],bed=new Float32Array(vertices),c=Math.cos(site.a),s=Math.sin(site.a),rootX=path(site.z)+site.d,rootY=groundY2(rootX,site.z);for(let i=0;i<vertices.length;i+=STRIDE16){let[x,y,z,nx,ny,nz]=vertices.subarray(i,i+6),a=rootX+(c*x-s*z)*site.s,b=site.z+(s*x+c*z)*site.s,w=site.kind===0?.94-.3*Math.min(1,Math.max(0,y)):site.kind===3?1-.36*Math.min(1,Math.max(0,y/.86)):1,h=groundY2(a,b);bed.set([a,rootY+(h-rootY)*w+y*site.s-(site.kind===1?.132:.06),b,c*nx-s*nz,ny,s*nx+c*nz],i)}return{vertices:bed,indices}}async function loadDeadwood(){try{let r=await fetch(new URL("./hero/deadwood.ykd?v=20261224.1",import.meta.url));return r.ok?decodeDeadwood(await r.arrayBuffer()):null}catch{return null}}var trunkMossColonyGLSL=`
float trunkMossWeight(int k,float z,float run,float d){
 return (k==2||k==38||k==47)?smoothstep(216.,231.,z)*(1.-smoothstep(327.,345.,z))*
 (1.-smoothstep(1.55,5.5,run))*(1.-smoothstep(14.,25.,d)):0.;
}
float trunkMossColony(float stripe,float coarse,float fine,float run){
 return smoothstep(.36,.76,.62*stripe+.26*coarse+.12*fine)*(.67+.33*(1.-smoothstep(.7,4.2,run)));
}
`;var crownMosaicGLSL=`
float crownMosaicWeight(int kind,float dist,float above){
 return kind==48?.86*(1.-smoothstep(62.,150.,dist))*(1.-smoothstep(.65,.96,above)):0.;
}
vec3 crownMosaic(vec4 clump,vec4 fine,float sun,float weight){
 float depth=smoothstep(.25,.68,.57*clump.a+.43*clump.r);
 float gap=(1.-smoothstep(.25,.54,clump.a))*(1.-smoothstep(.26,.61,fine.r));
 float crest=smoothstep(.32,.73,.54*clump.r+.46*clump.a)*smoothstep(.26,.74,fine.r);
 // The same leaf groups receive different light on the humid slopes:
 // recesses are cooler and fine top edges take a small warm reflection.
 vec3 leaf=mix(vec3(.62,.77,.82),vec3(1.25,1.23,1.00),depth);
 leaf*=mix(vec3(1.),vec3(.57,.72,.78),gap*.62);
 leaf*=mix(vec3(1.),vec3(1.35,1.33,1.13),crest*(.39+.61*sun)*.65);
 return mix(vec3(1.),leaf,weight);
}
`;var summitSkyColorGLSL=`
vec3 summitSkyColor(vec3 original,vec3 ray,float open){
 float weight=smoothstep(.022,.28,ray.y)*smoothstep(.65,.99,open);
 vec3 clear=mix(vec3(.48,.75,.86),vec3(.058,.455,.702),smoothstep(.047,.39,ray.y));
 return mix(original,clear,weight*.72);
}
`;var cardGlareGLSL=`
float nearCardGloss(int k,float d,float optics,float glance){
 if(k!=6&&k!=25&&k!=40)return 1.;
 float near=1.-smoothstep(10.,24.,d);
 return 1.-near*(.23+.35*(1.-smoothstep(.24,.78,optics)))*(.66+.34*(1.-glance));
}
`;var distantForestSilhouetteGLSL=`
float distantForestTint(float dist,float river,float open){
 return smoothstep(23.,48.,dist)*(1.-smoothstep(74.,113.,dist))*(.45+.55*river)*(1.-open);
}
vec3 distantForestFog(vec3 fog,vec3 p,vec3 N,float dist,float river,float open,int kind,float lightness){
 float w=distantForestTint(dist,river,open);
 if(w<.002)return fog;
 // Distinguish material groups and broad incoming light on the upper
 // surface. No new texture, shadow or geometry in the distant fast path.
 float sunlit=smoothstep(-.43,.70,dot(N,normalize(vec3(.68,.64,.37))));
 float stand=.50+.24*sin(p.x*.27+p.z*.16)+.22*cos(p.z*.22-p.x*.14+p.y*.09);
 if(kind==6||kind==25||kind==40||kind==54||kind==86||kind==19){
    vec3 shade=mix(vec3(.60,.78,.71),vec3(.88,.966,.804),sunlit*.66+stand*.34);
    shade*=.95+.09*clamp(lightness,.6,1.2);
    return mix(fog,fog*shade,w*.79);
 }
 if(kind==2||kind==14||kind==31||kind==44||kind==47||kind==37||kind==42||kind==79){
    vec3 shade=mix(vec3(.66,.75,.77),vec3(.84,.875,.83),sunlit);
    return mix(fog,fog*shade,w*.76);
 }
 if(kind==0||kind==1||kind==26||kind==73||kind==36||kind==41||kind==43||kind==45){
    vec3 ground=mix(vec3(.64,.74,.71),vec3(.86,.91,.865),sunlit*.70+stand*.30);
    return mix(fog,fog*ground,w*.48);
 }
 return fog;
}
`;var summitSideGraniteGLSL=`
float snagShoulderWeight(vec3 p,float d){
 return smoothstep(4.5,7.3,-p.x)*(1.-smoothstep(15.8,22.5,-p.x))*
    smoothstep(554.,558.3,p.z)*(1.-smoothstep(572.,578.,p.z))*(1.-smoothstep(24.,38.,d));
}
vec3 snagSideGranite(vec3 p,vec3 normal,vec4 fine,vec4 tile,float coarse,out float moss,out float damp){
 vec2 cut=vec2(p.x*.83+p.z*.44-p.y*.15,p.y*.88+p.z*.19-p.x*.27);
 float fold=n(cut*vec2(.53,.25)+vec2(.19,.27));
 float plates=n(cut*vec2(.71,1.3)+vec2(.37*fold,.09));
 float joint=(1.-smoothstep(.025,.105,abs(plates-.52)))*smoothstep(.28,.68,fold);
 float weather=smoothstep(.26,.83,.51*fold+.35*coarse+.14*fine.r);
 vec3 lightStone=mix(vec3(.205,.218,.201),vec3(.67,.650,.585),weather);
 lightStone=mix(lightStone,vec3(.22,.25,.24),joint*.66);
 float films=smoothstep(.34,.75,.61*plates+.39*tile.g);
 damp=films*(.31+.55*(1.-smoothstep(.16,.80,normal.y)));
 moss=smoothstep(.45,.76,.49*fold+.31*coarse+.20*fine.r+.18*max(normal.y,0.));
 moss*=.40+.44*smoothstep(.1,.8,normal.y);
 return lightStone*mix(vec3(1.),vec3(.73,.82,.81),damp*.61);
}
`;var summitInterlockGLSL=`
float interlockWeight(float upper,float lower,float blend,float amount){
 float select=smoothstep(-.13,.13,lower-upper+(blend-.5)*.16);
 return mix(blend,select,amount);
}
float canopyReliefStrength(float dist,float above,float veg){
 return smoothstep(24.,59.,dist)*(1.-smoothstep(260.,630.,dist))*(1.-smoothstep(.60,.92,above))*smoothstep(.19,.63,veg);
}
vec3 interlockedCanopy(vec4 c,float weight,float sunlight){
 float valley=(1.-smoothstep(.21,.57,c.r))*(1.-smoothstep(.48,.83,c.a));
 float tip=smoothstep(.41,.86,c.r)*smoothstep(.47,.89,c.a);
 return mix(vec3(1.),mix(vec3(1.),vec3(.39,.51,.54),valley*.83)*mix(vec3(1.),vec3(1.49,1.47,1.16),tip*(.56+.44*sunlight)),weight);
}
`;var patches=[[-25,621,51,52,.92],[-63,735,83,83,.82],[12,673,45,68,.51]];var summitClearGLSL=`
float summitClearWindow(vec3 p,float d,float up,float cloud,float strike,float water,float aboveTree){
 float local=0.;
 ${patches.map(([a,b,w,h,k])=>" {vec2 q=(p.xz-vec2("+a+".0,"+b+".0))/vec2("+w+".0,"+h+".0);local=max(local,"+k+"*exp(-dot(q,q)));}").join("")}
 return local*smoothstep(19.,42.,d)*(1.-smoothstep(310.,625.,d))*smoothstep(.22,.82,up)
 *(.47+.53*(1.-cloud))*(.34+.66*smoothstep(.12,.78,strike))*(1.-water)*(1.-aboveTree);
}
`;var ravineAirDepthGLSL=`
float ravineAirDepth(float z,float d,float river,float openness){
 return 1.-.32*smoothstep(24.,35.,z)*(1.-smoothstep(86.,111.,z))*
 smoothstep(8.,17.,d)*(1.-smoothstep(36.,51.,d))*river*(1.-openness);
}
`;var summitCrownTissueGLSL=`
float nearCrownTissue(float d,float above){return .86*(1.-smoothstep(72.,230.,d))*(1.-smoothstep(.66,1.,above));}
float nearRidgeTissue(float d,float above,float veg){
 return .58*smoothstep(22.,67.,d)*(1.-smoothstep(190.,420.,d))*(1.-smoothstep(.63,.96,above))*smoothstep(.2,.73,veg);
}
vec3 canopyFoliageTissue(vec4 canopy,float weight,float sun){
 float pocket=(1.-smoothstep(.26,.62,canopy.r))*(1.-smoothstep(.24,.68,canopy.a));
 float young=smoothstep(.38,.76,canopy.r)*smoothstep(.37,.79,canopy.a);
 vec3 a=mix(vec3(1.),vec3(.36,.54,.57),pocket);
 vec3 b=mix(vec3(1.),vec3(1.38,1.29,.972),young*(.50+.50*sun));
 return mix(vec3(1.),a*b,weight);
}
`;var mossFeltGLSL=`
float mossFeltWeight(float z,float dist){
 return smoothstep(258.,277.,z)*(1.-smoothstep(314.,333.,z))*(1.-smoothstep(8.,20.,dist));
}
float mossSoilBoundary(float coverage,float organic){
 return smoothstep(.035,.18,coverage)*(1.-smoothstep(.37,.68,coverage))*(.44+.56*smoothstep(.25,.67,organic));
}
`;var needlePigmentGLSL=`
float paleCardWeight(int k,float d,vec3 col,float mist){
 if(k!=25&&k!=40&&k!=6)return 0.;
 return smoothstep(.25,.48,col.g)*(1.-smoothstep(.04,.18,col.g-max(col.r,col.b)))*
   (1.-smoothstep(10.,26.,d))*(1.-smoothstep(.35,.76,mist))*(k==25?1.:k==6?.87:.64);
}
`;var hiryuWallMaterialGLSL=`
float hiryuRockWallWeight(vec3 p,float d,vec3 N){
 return smoothstep(37.,41.,p.z)*(1.-smoothstep(51.,54.,p.z))*
 smoothstep(3.9,5.0,-d)*(1.-smoothstep(7.75,9.4,-d))*smoothstep(.65,1.7,p.y)*
 smoothstep(.16,.76,1.-N.y);
}
vec3 hiryuRockWall(vec3 p,vec4 tile,vec4 fine,float breakup,out float moisture,out float vegetation){
 vec2 section=vec2(p.z*.36+p.x*.61,p.y*.81+p.z*.14);
 float faces=n(section*vec2(.73,1.28)+vec2(.07,.24));
 float grains=n(section*vec2(2.1,5.3)+vec2(.061*tile.r,.42));
 float seams=n(section*vec2(1.47,.63)+vec2(.13*faces,.08));
 float joint=(1.-smoothstep(.035,.139,abs(seams-.47)))*smoothstep(.31,.72,faces);
 moisture=smoothstep(.24,.79,.48*faces+.30*tile.b+.22*grains);
 float sheen=smoothstep(.29,.77,.38*faces+.41*breakup+.21*fine.g);
 vec3 granite=mix(vec3(.122,.164,.164),vec3(.388,.431,.394),sheen);
 granite*=1.-joint*.31;
 vegetation=smoothstep(.57,.79,.57*moisture+.31*tile.g+.12*fine.r)*(1.-.47*joint);
 return mix(granite*mix(vec3(1.),vec3(.72,.84,.86),moisture*.55),
   mix(vec3(.087,.161,.079),vec3(.214,.293,.139),grains),vegetation*.51);
}
`;var summitNearBounceGLSL=`
float summitNearBounce(float d,float strike,float aboveTree,float openWater){
 return smoothstep(14.,24.,d)*(1.-smoothstep(92.,158.,d))*
 (1.-smoothstep(.25,.80,strike))*(1.-aboveTree)*(1.-openWater);
}`;var shadowToeGLSL=`
vec3 forestShadowToe(vec3 c,float mood,float openness){
  float contrast=1.081+.033*mood;
  vec3 graded=max(vec3(0.),(c-.224)*contrast+.224);
  float luma=dot(c,vec3(.2126,.7152,.0722));
  float recover=(1.-smoothstep(.035,.175,luma))*.70*(1.-openness);
  return mix(graded,c,recover);
}
`;var rootSkinGLSL=`
float rootSkinWeight(float z,float distance,float up,float moss){
  return smoothstep(18.,32.,z)*(1.-smoothstep(533.,544.,z))*
    (1.-smoothstep(5.,16.,distance))*smoothstep(-.04,.65,up)*(1.-moss);
}
vec3 wornRootSkin(vec2 uv,float fine,float coarse,float variation){
  float bend=.18*sin(uv.y*.69)+.095*sin(uv.y*1.74);
  float fibre=n(vec2((uv.x+bend)*8.56,uv.y*.52)+vec2(.04*variation,.19));
  float slits=smoothstep(.38,.72,.68*fibre+.32*fine);
  float ridge=smoothstep(.32,.76,.56*coarse+.27*fibre+.17*variation);
  vec3 wood=mix(vec3(.264,.183,.122),vec3(.510,.367,.227),ridge);
  return wood*(1.-.30*slits);
}
`;var trailEarthGLSL=`
float treadEarthWeight(float d,float z,float distance){
  return smoothstep(250.,268.,z)*(1.-smoothstep(313.,335.,z))*
    (1.-smoothstep(14.,27.,distance))*(1.-smoothstep(1.35,1.82,abs(d)));
}
vec3 wetForestEarth(vec3 p,float d,vec4 tile,vec4 fine,float coarse,out float damp,out float mossTongue){
  vec2 at=vec2(p.x*.73+p.z*.169,p.z*.31-p.x*.228);
  float humusPatch=n(at*.63+vec2(.87,.22));
  float crumb=.53*tile.g+.32*fine.r+.15*coarse;
  float edge=smoothstep(.68,1.19,abs(d)+.25*(humusPatch-.50)+.14*(crumb-.50));
  damp=smoothstep(.24,.73,.59*humusPatch+.24*coarse+.17*tile.b)*(.47+.53*crumb);
  float sand=smoothstep(.26,.80,.39*fine.r+.33*crumb+.28*tile.r);
  vec3 rich=mix(vec3(.136,.103,.067),vec3(.288,.238,.169),sand);
  vec3 leafFibre=mix(vec3(.247,.175,.107),vec3(.449,.340,.223),sand);
  mossTongue=edge*smoothstep(.45,.80,.58*humusPatch+.29*crumb+.13*fine.g);
  return mix(leafFibre,rich,.37+.58*damp);
}
`;var boughSkinGLSL=`
float boughSkinWeight(float z,float distance,float moss){
 return smoothstep(272.,278.,z)*(1.-smoothstep(327.,343.,z))*
   (1.-smoothstep(8.,22.,distance))*(1.-moss);
}
vec3 boughBarkFibre(vec2 uv,vec4 tile,vec4 fine){
 float flex=.045*sin(uv.y*18.)+.016*sin(uv.y*46.);
 float stripe=n(vec2((uv.x+flex)*19.1,uv.y*2.34)+vec2(tile.r*.057,.17));
 float small=n(vec2((uv.x+flex)*36.1,uv.y*5.27)+vec2(tile.b*.026,.12));
 float crack=smoothstep(.45,.79,.61*stripe+.39*small);
 float ridge=smoothstep(.18,.77,.58*stripe+.25*fine.r+.17*tile.b);
 vec3 old=mix(vec3(.109,.079,.055),vec3(.337,.253,.170),ridge);
 return old*(1.-.33*crack);
}
`;var crownReliefGLSL=`
float crownSurfaceScale(float distance){return .29-.19*smoothstep(40.,157.,distance);}
vec3 crownRimTone(float shoulder){
 return mix(vec3(.87,.91,.91),vec3(1.114,1.116,1.017),smoothstep(.035,.91,shoulder));
}
float crownReliefWeight(float distance,float aboveTree,float vegetation){
 return (1.-smoothstep(335.,660.,distance))*smoothstep(24.,58.,distance)*
   (1.-aboveTree)*smoothstep(.15,.73,vegetation);
}
vec3 crownRelief(vec4 crown,float weight,float light){
  float height=crown.r,occlusion=crown.a;
  float recess=(1.-smoothstep(.14,.49,height))*(1.-smoothstep(.38,.65,occlusion));
  float crest=smoothstep(.32,.76,height)*smoothstep(.40,.73,occlusion);
  float spacing=(recess*.58+max(.0,.54-occlusion)*.66);
  // Separate rounded canopy highlights from tiny inter-crown contact
  // shade. Shadow sides are cooler, never literal black stipple.
  vec3 valley=vec3(.355,.47,.53),tip=vec3(1.31,1.19,.95);
  vec3 relief=mix(vec3(1.),valley,spacing)*mix(vec3(1.),tip,crest*(.35+.56*light));
  return mix(vec3(1.),relief,weight);
}
`;var canopySkyGapGLSL=`
vec3 ravineHorizon(vec3 c,float up,float mood,float river,float openness){
 float w=.62*river*(1.-mood)*(1.-openness)*smoothstep(-.18,.08,up)*(1.-smoothstep(.22,.55,up));
 return mix(c,vec3(.64,.73,.765),w);
}
vec3 canopySkyGap(vec3 base,float up,float forestMood,float cloud){
 float W=.86*smoothstep(.04,.52,up)*(1.-.36*forestMood);
 float blue=smoothstep(.10,.60,up);
 vec3 c=mix(vec3(.76,.83,.88),vec3(.43,.63,.81),blue);
 return mix(base,mix(c,vec3(.96,.955,.919),cloud*.74),W);
}
`;var mossFiberGLSL=`
vec3 mossSpeciesTint(float coarse,float pigmentPatch,float wet,float up){
 float t=smoothstep(.28,.77,.58*coarse+.42*pigmentPatch+.12*up-.18*wet);
 return vec3(.85,1.01,.97)+vec3(.30,.05,-.23)*t;
}
vec3 mossFiberResponse(float coverage,float distance,float view,float sun,float beam,float textureLight,float wetness){
 float W=clamp(coverage,0.,1.)*(1.-smoothstep(14.,31.,distance));
 float rim=pow(1.-clamp(view,0.,1.),1.65);
 float ao=.71+.29*smoothstep(.21,.79,textureLight);
 float shade=1.-W*(1.-ao)*(1.-rim);
 float wet=clamp(wetness,0.,1.);
 float wrap=max(0.,clamp((sun+.31)/1.31,0.,1.)-max(0.,sun));
 float scat=W*beam*wrap*(.65+.30*rim)*(.79+.21*wet);
 float tip=W*beam*rim*smoothstep(-.04,.7,sun)*(.12+.075*wet)*(.6+.4*smoothstep(.22,.78,textureLight));
 return vec3(shade,scat,tip);
}
`;var layeredAirGLSL=`
float layeredAirScale(float distance,float relativeHeight,float ravine,float lee,float openness){
  float middle=smoothstep(1.8,11.,distance)*(1.-smoothstep(24.,49.,distance))*(1.-openness);
  float low=1.-smoothstep(-.4,6.2,relativeHeight);
  float damp=ravine*low*(.27+.73*lee);
  return 1.+middle*(-.29+.17*damp-.07*(1.-low));
}
`;var pebbleContactGLSL=`
float grovePebblePatina(float z,float distance,float facet,float stain){
 return smoothstep(268.,283.,z)*(1.-smoothstep(310.,330.,z))
  *(1.-smoothstep(9.,24.,distance))*(.31+.56*(1.-smoothstep(.14,.76,facet)))
  *(.61+.39*smoothstep(.26,.80,stain));
}
`;var groveLeafGLSL=`
float groveShadeLeaf(float z,float dist,float age){
 return smoothstep(264.,280.,z)*(1.-smoothstep(314.,331.,z))
  *(1.-smoothstep(8.,22.,dist))*(.52+.48*smoothstep(.25,.83,age));
}
`;var summitStoneGLSL=`
vec3 summitStoneBed(vec3 previous,vec2 surface,vec3 normal,vec4 fine, float weather,
    float rainfall,float grade,float z,float distanceToStone,out float lichen,out float seam){
  float near=smoothstep(544.,549.,z)*(1.-smoothstep(10.,25.,distanceToStone));
  vec2 strike=mat2(.809,.59,-.59,.809)*surface;
  float bend=.19*n(strike*vec2(.51,.31))-.096;
  float strata=n(vec2((strike.x+bend)*.52,strike.y*.136+.39));
  float layer=n(strike*vec2(.89,.49)+vec2(.07,.12));
  float breakline=abs(strata-.503-.079*(layer-.50));
  seam=(1.-smoothstep(.029,.122,breakline))*smoothstep(.26,.68,.56*layer+.44*weather);
  float flake=smoothstep(.54,.85,.57*fine.r+.31*layer+.12*strata);
  float mineral=smoothstep(.28,.78,.71*layer+.29*fine.b);
  vec3 slate=mix(vec3(.181,.221,.222),vec3(.607,.594,.551),mineral);
  slate*=mix(vec3(1.096,1.034,.955),vec3(.77,.83,.91),rainfall*.82);
  float junction=(1.-smoothstep(.035,.135,abs(layer-.616)))*smoothstep(.29,.79,weather);
  slate*=1.-.18*junction*(.64+.36*rainfall);
  slate=mix(slate,vec3(.775,.755,.685),seam*(.56+.40*flake));
  slate-=vec3(.049,.034,.024)*smoothstep(.47,.85,rainfall)*flake;
  float rim=(1.-smoothstep(.54,.91,normal.y))*.79+.12;
  lichen=near*rim*smoothstep(.62,.86,.54*layer+.27*flake+.19*fine.g)*(1.-seam*.82);
  seam*=near;
  return mix(previous,slate,near*(.55+.31*grade));
}
`;var summitReliefGLSL=`
float ridgeAirFill(float distance,float strike){
  return smoothstep(78.,190.,distance)*(1.-smoothstep(418.,1070.,distance))*
    (1.-smoothstep(.37,.89,strike));
}
// The denser middle slopes below the rock carry cool bounced sky;
// close hornfels and the far silhouette keep their own appearance.
vec3 ridgeReliefTint(vec3 land,float weight,float valley,float patchwork,float lit){
  float shade=weight*(.31+.69*valley);
  vec3 cool=vec3(.103,.177,.200);
  vec3 warm=vec3(.327,.301,.173);
  vec3 up=mix(cool,warm,smoothstep(.46,.82,lit)*(.34+.20*patchwork));
  return mix(land,land*vec3(.91,1.017,1.105)+up*.39,shade*(.38+.45*patchwork));
}
`;var range2=[263,278,311,337],view=[7,20];var rootFinishGLSL=`
float rootFinishWeight(float z,float dist){
  return smoothstep(${range2[0]}.0,${range2[1]}.0,z)*(1.-smoothstep(${range2[2]}.0,${range2[3]}.0,z))
    *(1.-smoothstep(${view[0]}.0,${view[1]}.0,dist));
}
vec4 mossRootAccent(vec2 uv,vec4 tile,vec4 fine,float up){
  float twist=uv.x+.047*sin(uv.y*2.68)+.027*tile.b;
  float seams=.63*n(vec2(twist*7.3,uv.y*.77))+.37*fine.r;
  float cracks=smoothstep(.47,.82,seams);
  float mineral=smoothstep(.55,.79,.66*fine.g+.34*tile.b);
  float mossNape=smoothstep(.24,.86,up)*smoothstep(.43,.79,.58*tile.g+.28*cracks+.14*fine.b);
  float shoulder=smoothstep(.12,.7,up);
  vec3 lift=mix(vec3(.82,.78,.75),vec3(1.25,1.14,1.05),(.62*cracks+.38*mineral)*(.57+.43*shoulder));
  return vec4(lift,mossNape);
}
`;var tone={needles:{old:[.69,.79,.92],tips:[1.04,1.07,.89]},evergreen:{old:[.89,.86,.74],tips:[1.13,1.051,.86]},mixed:{old:[.78,.84,.825],tips:[1.107,1.057,.878]},underside:[.92,.975,1.085],wet:[.95,.974,1.014]};var color=a=>"vec3("+a.map(v=>v.toFixed(3)).join(",")+")",expr=t=>"mix("+color(t.old)+","+color(t.tips)+",young)",evergreenSurfaceGLSL=`
vec3 canopyFinish(int species,float young,float damp,bool underside){
 vec3 pigment=species==25?${expr(tone.needles)}:
                 species==40?${expr(tone.evergreen)}:${expr(tone.mixed)};
 pigment*=mix(vec3(1.),${color(tone.wet)},damp);
 return pigment*(underside?${color(tone.underside)}:vec3(1.));
}
`;var treeLeafTissueGLSL=`
vec3 leafMaturity(float instance,float grain,float coarse){
 float age=smoothstep(.58,.91,.86*instance+.09*grain+.05*coarse);
 return vec3(.72,.79,.76)+vec3(.36,.29,.18)*age;
}
vec2 leafVeinFinish(vec2 uv,float distance,float cell){
 float width=abs(uv.x-.5)*2.;
 float t=7.1*uv.y-(.45+.34*width)*width+.065*sin(uv.y*17.3+uv.x*6.3)*width;
 float aa=clamp(fwidth(t),.021,.13);
 float taper=smoothstep(.05,.17,width)*(1.-smoothstep(.80,1.,width))*
   smoothstep(.07,.21,uv.y)*(1.-smoothstep(.78,.99,uv.y));
 float lateral=(1.-smoothstep(.025,.064+aa,abs(fract(t)-.5)))*taper;
 float detail=(1.-smoothstep(5.,11.,distance));
 float branch=t*2.+width*.62+.19*sin(width*4.9+uv.y*9.8);
 float tiny=(1.-smoothstep(.022,.061+aa*2.,abs(fract(branch)-.5)))*taper*
   smoothstep(.22,.45,width)*smoothstep(.31,.67,cell);
 return vec2(lateral,tiny)*detail;
}
vec3 treeLeafTissue(float t,float age,float damp,bool underside){
 float young=smoothstep(.27,.90,.49*t+.51*age);
 float veil=.19+young*.63;
 float glaze=(.32+.68*damp)*(.37+.63*young);
 return vec3(veil,.72-.30*glaze+(underside?.085:0.),(.064+.147*glaze)*(underside?.45:1.));
}
`;var bridgeWireGLSL=`
vec2 wireBraidProfile(float strand){
 float f=fract(strand);
 float roll=.5+.5*cos(6.283185*f);
 float trench=1.-smoothstep(.040,.181,abs(f-.50));
 return vec2(roll,trench);
}

float weatherBridgeWire(float roll,float distanceToWire,float grain,float grime){
 float driven=smoothstep(.23,.80,grain*.55+grime*.45);
 return (1.-smoothstep(2.7,6.8,distanceToWire))*driven*(1.-.33*roll);
}
`;var sevenLoamGLSL=`
vec3 sevenLoam(vec3 p,float d,vec4 fine,vec4 tile,float coarse,float dist,out float moisture,out float tint){
 // Put cinnamon-brown, springy duff at the actual roots, not a line
 // drawn around the many triangles of the model. Keep mineral crown
 // patches light in the middle of the trail.
 float rootBed=(1.-smoothstep(2.4,3.4,length(vec2(d+3.12,(p.z-243.8)*.61))))*smoothstep(-1.16,-.36,-d);
 float trail=1.-smoothstep(.58,1.49,abs(d));
 float lengthwise=smoothstep(225.,235.,p.z)*(1.-smoothstep(253.,265.,p.z))*(1.-smoothstep(12.,23.,dist));
 float fibres=.49*tile.g+.27*fine.r+.24*coarse;
 float chip=smoothstep(.46,.79,.55*fine.g+.45*tile.r);
 float soft=smoothstep(.28,.755,.57*coarse+.29*tile.b+.14*fine.b);
 vec3 warm=mix(vec3(.117,.090,.065),vec3(.403,.297,.194),fibres);
 vec3 silt=mix(vec3(.114,.108,.078),vec3(.287,.273,.212),fibres);
 vec3 duff=mix(warm,silt,.68*soft);
 vec3 grain=mix(vec3(.315,.261,.193),vec3(.492,.426,.311),fibres);
 moisture=soft*(.46+.34*rootBed+.20*(1.-chip));
 tint=lengthwise*max(.52*trail,rootBed);
 return mix(duff,grain,chip*(.32+.31*trail)*(1.-.54*moisture));
}
`;var satsukiDeckGLSL=`
vec4 satsukiDeck(vec3 p,vec2 uv,vec3 normal,float dist,vec4 fine,vec4 tile){
 float weight=smoothstep(55.,57.,p.z)*(1.-smoothstep(87.,89.,p.z))*(1.-smoothstep(9.,18.,dist));
 if(weight<=.002||normal.y<.38)return vec4(0.);
 float curvature=abs(uv.x-.53)*2.;
 float heel=smoothstep(.22,.70,curvature);
 float plate=floor(p.z*4.+.49);
 float seed=fract(sin(plate*4.04+7.91)*3921.071);
 // Some wet boards remain in the shadow of both banks. Fibre follows
 // the real transverse grain and starts anew at the end of each plank.
 float broad=n(vec2(p.x*.83,p.z*.145+.11*seed));
 float drift=clamp(.57*tile.g+.27*fine.r+.16*seed,0.,1.);
 float rain=smoothstep(.34,.68,.52*broad+.21*drift+.27*heel);
 float spanFade=1.-smoothstep(.16,.62,abs(uv.y-.55));
 float pooled=smoothstep(.416,.745,.66*rain+.23*drift+.11*seed)*spanFade;
 float soft=1.-smoothstep(.013,.057,length(fwidth(uv)));
 float staple=.56*fine.g+.44*tile.r;
 float scuff=smoothstep(.51,.78,.64*staple+.36*drift)
  *(1.-smoothstep(.21,.66,curvature))*soft*(.5+.5*seed);
 return vec4(rain,pooled,scuff,weight);
}
`;var fordFinishGLSL=`
float fordStoneWeight(float z,float dist){
 return smoothstep(123.,130.,z)*(1.-smoothstep(138.,143.,z))*(1.-smoothstep(13.,28.,dist));
}
vec3 mineralFord(vec3 p,vec3 normal,vec4 fine,vec4 tile,float coarse,float height,out float chip,out float porous){
 vec2 face=vec2(p.x*.69+p.z*.58,p.y*1.13-p.z*.212);
 float shale=n(face*vec2(.412,.378)+vec2(.078,.125));
 float groove=n(face*vec2(1.29,.88)+.25*shale);
 float plate=smoothstep(.33,.75,.54*shale+.29*coarse+.17*tile.r);
 float rib=shale*.27+groove*.54+.19*fine.r;
 float seam=(1.-smoothstep(.026,.098,abs(rib-.493)))*(.33+.67*plate);
 float crystals=smoothstep(.55,.865,.38*fine.g+.32*tile.r+.30*groove);
 float exposed=smoothstep(.07,.83,normal.y+.12*plate);
 float iron=smoothstep(.21,.75,.56*coarse+.44*groove);
 vec3 charcoal=mix(vec3(.126,.171,.174),vec3(.393,.370,.316),plate);
 vec3 dry=mix(vec3(.311,.364,.338),vec3(.652,.578,.450),iron);
 float stepWet=(1.-smoothstep(.064,.88,height))*(.36+.64*smoothstep(.16,.82,shale));
 vec3 faceColour=mix(charcoal,dry,exposed*(1.-stepWet)*.74);
 vec3 crystalline=mix(vec3(.35,.354,.306),vec3(.70,.684,.587),exposed);
 faceColour=mix(faceColour,crystalline,crystals*.44*(1.-stepWet*.76));
 chip=seam*stepWet;
 porous=plate*(1.-.64*stepWet)+.17*groove;
 return faceColour*(1.-.34*seam);
}
`;var glassStems=Object.freeze([[5.174,219.726,.182,16.05],[3.617,222.051,.229,16.15],[2.704,226.121,.184,15.96],[11.698,212.905,.249,15.99],[2.051,218.27,.183,17.09]].map(Object.freeze));var glassInterior=`
float softHutTrunk(vec3 p,vec3 R,vec4 tree){
  vec2 displacement=tree.xy-p.xz;
  float vv=max(.004,dot(R.xz,R.xz));
  float along=dot(displacement,R.xz)/vv;
  if(along<1.4)return 0.;
  float height=p.y+along*R.y-tree.w;
  float across=abs(displacement.x*R.z-displacement.y*R.x)*inversesqrt(vv);
  float crown=smoothstep(-.30,.55,height)*(1.-smoothstep(7.,13.,height));
  return (1.-smoothstep(tree.z*.61,tree.z*2.06+.25,across))*crown;
}
vec3 reflectHutForest(vec3 p,vec3 ray,float moisture,float angle,vec3 irradiance){
  float trim=0.;
  ${glassStems.map(site=>`trim=max(trim,softHutTrunk(p,ray,vec4(${site.map(x=>x.toFixed(3)).join(",")})));`).join(`
  `)}
  float canopy=n(ray.xz*vec2(3.7,4.21)+vec2(.22*ray.y,.13));
  float mottled=.53+.47*smoothstep(.25,.78,.63*canopy+.37*max(.0,ray.y));
  float ground=1.-smoothstep(-.26,.07,ray.y);
  vec3 soft=mix(vec3(.14,.175,.129),vec3(.245,.288,.269),1.-ground);
  vec3 mixed=mix(soft,clamp(irradiance*1.1,vec3(.08),vec3(.46)),.21);
  float coating=(.280+.236*angle)*(1.-.48*moisture);
  return mixed*mixed*coating*mottled*(1.-trim*.66);
}
`;var mossTreadGLSL=`
// Soft soil both from dark humus and the pale grains still exposed on
// the higher dry crowns. It is not a homogeneous track of light gravel.
float shadedDirt(float d,float z){
 return smoothstep(237.,256.,z)*(1.-smoothstep(308.,338.,z))
  *(1.-smoothstep(.64,1.38,abs(d-treadOffset(d,z))));
}
vec3 wetMulch(vec3 p,float d,vec4 fine,vec4 tile,float coarse,out float damp,out float pockets){
 float seam=n(vec2(p.x*.84+.21*p.z,p.z*.107-.266*p.x)+vec2(.14*tile.r,.249));
 float loops=n(p.xz*vec2(2.10,.408)+vec2(.025,.17*seam));
 float sediment=smoothstep(.25,.81,.66*seam+.21*loops+.13*coarse);
 float tint=smoothstep(.21,.83,.57*fine.g+.25*tile.r+.18*loops);
 float leafDust=smoothstep(.52,.83,.58*fine.r+.33*tile.g+.09*seam);
 damp=smoothstep(.27,.79,.54*seam+.24*loops+.22*coarse)*(1.-.62*leafDust);
 pockets=smoothstep(.47,.77,.68*loops+.32*sediment)
  *smoothstep(.16,.48,abs(d))*(1.-smoothstep(.79,1.09,abs(d)));
 vec3 leafOre=mix(vec3(.199,.124,.077),vec3(.504,.394,.268),tint);
 vec3 ground=mix(vec3(.125,.116,.092),vec3(.352,.321,.243),tint);
 vec3 lit=mix(leafOre,ground,.38+.53*damp);
 return mix(lit,vec3(.458,.387,.254)*(.84+.23*leafDust),leafDust*.30);
}
`,rills=[[267.3,275.9,282.2,288.1,-.38,.112,.2],[277.3,282.5,290.7,296.1,.48,.138,2.4],[286.2,294.1,296.8,303.6,-.29,.139,3.2],[296.5,302.3,309.7,315.9,.41,.107,1.2]],precise=v=>v.toFixed(4);var rainTrackGLSL=`
float oldGroveWetTrace(float d,float z){
 float wet=0.;
 ${rills.map(r=>`
   {float off=d-(${precise(r[4])}+.17*sin(z*.32+${precise(r[6])})+.052*sin(z*.93+${precise(r[6]*2)}));
   float width=${precise(r[5])};
   float feather=smoothstep(${precise(r[0])},${precise(r[1])},z)*(1.-smoothstep(${precise(r[2])},${precise(r[3])},z));
   wet=max(wet,feather*(1.-smoothstep(width*.14,width*2.1,abs(off))));}
 `).join("")}
 return wet;
}
`;var forestVolumeGLSL=`
vec3 forestVolume(vec3 ray,float z,float jitter,float low,bool refined){
  if(openness>.997)return vec3(0.);
  float reach=refined?22.7:17.;
  float d=min(z/max(.291,dot(ray,forward)),reach);
  float scatter=0.,weight=0.;
  int probes=refined?(low>.5?12:23):(low>.5?4:7);
  float core=smoothstep(246.,273.,eye.z)*(1.-smoothstep(312.,343.,eye.z));
  for(int k=0;k<23;k++){
    if(k>=probes)break;
    float along=(float(k)+.35+jitter*.30)/float(probes);
    vec3 p=eye+ray*d*along;
    float density=.49+.46*smoothstep(-1.2,2.8,4.5-abs(p.y-eye.y+.8));
    float channel=refined?lightPools(p.xz):0.;
    density*=1.+(core*.81+.18)*channel;
    vec3 at=lightSpace(p)*.5+.5;
    float cover=1.-smoothstep(.419,.496,max(abs(at.x-.5),abs(at.y-.5)));
    float sunlit=texture(shade,at-vec3(0.,0.,.00017))*cover;
    float fade=(.85+.15*along)*density;
    scatter+=sunlit*fade;
    weight+=fade;
  }
  float facing=max(.0,dot(ray,sun));
  float field=(1.-exp(-d*(refined?.056:.071)));
  float vol=field*(.056+.45*pow(facing,4.7))*(1.-.15*core);
  vec3 shaft=mix(vec3(.995,.861,.625),vec3(.992,.928,.758),core);
  float opening=lightPools((eye+ray*min(11.,d*.69)).xz);
  vec3 c=shaft*(scatter/max(.1,weight))*vol*(1.-openness)*(1.+forestMood*.22+opening*.75);
  float veil=opening*(1.-exp(-d*.058))*(1.-openness)*smoothstep(-.20,.32,ray.y);
  c+=vec3(.010,.024,.026)*veil;
  float local=1.-exp(-integratedShafts(ray,d,low)*(.137+.189*core));
  vec3 airborne=mix(vec3(.497,.576,.471),vec3(.824,.749,.542),.37+.63*pow(facing,2.34));
  c+=airborne*local*(1.-openness)*(.54+core*.49);
  c+=garden*vec3(.007,.012,.009)*smoothstep(5.,32.,z);
  float humid=riverAir*smoothstep(8.,32.,z)*(1.-smoothstep(.025,.235,ray.y));
  c+=vec3(.019,.029,.023)*humid;
  return c;
}
float volumeDepth(float z){ return log2(1.+min(z,128.))/7.012; }
`,volumeUpsampleGLSL=`
uniform sampler2D volumeMap;
uniform vec2 volumeSize;
uniform float volumeAvailable;
vec3 sampleVolume(vec2 uv,float z){
  vec2 relative=uv*volumeSize-.5, cell=floor(relative),bary=fract(relative);
  float guide=volumeDepth(z),total=.0;
  vec3 c=vec3(0.);
  for(int j=0;j<4;j++){
    vec2 d=vec2(float(j&1),float(j>>1));
    vec2 s=(clamp(cell+d,vec2(0.),volumeSize-1.)+.5)/volumeSize;
    vec4 data=texture(volumeMap,s);
    vec2 area=mix(1.-bary,bary,d);
    float weight=area.x*area.y/(.0025+pow(1.7*abs(data.a-guide),2.));
    total+=weight;c+=data.rgb*weight;
  }
  return c/max(total,.001);
}
`;var mistPockets=Object.freeze([[-3.86,1.4,37.87,1.26,.36,1.38,.137,0],[-3.1,1.29,35.6,1.36,.29,1.74,.104,0],[-3.22,1.63,38.14,.53,.44,.85,.119,0],[-5.77,3.8,41.02,.65,.34,.84,.124,0],[-2.32,-1.25,64.61,1.92,.39,6.08,.027,1],[1.13,-2.91,76.4,3.31,.51,7.31,.025,1],[4.07,6.89,135.85,3.89,.28,1.28,.047,2],[10.12,6.56,137.75,4.15,.38,1.26,.031,2]].map(Object.freeze));var literal=n=>Number(n).toFixed(4),lines=mistPockets.map(([x,y,z,rx,ry,rz,w,group])=>`  if(zone==${group}) mist+=${literal(w)}*pocket(clearance,ray,
      vec3(${[x,y,z].map(literal).join(",")}),vec3(${[rx,ry,rz].map(literal).join(",")}),${literal(z*.27)});`).join(`
`),riverMistGLSL=`
float pocket(float depth,vec3 ray,vec3 center,vec3 size,float phase){
  vec3 drift=vec3(.21*sin(time*.39+phase),.029*sin(time*.52+phase),.18*cos(time*.28+phase));
  vec3 off=(eye-center-drift)/size,along=ray/size;
  float qa=dot(along,along),qb=dot(along,off),qc=dot(off,off);
  float disc=qb*qb-qa*(qc-1.);
  if(disc<=0.)return .0;
  float root=sqrt(disc);
  float a=max(0.,(-qb-root)/qa),b=min(depth,(-qb+root)/qa);
  if(a>=b)return .0;
  // Integral of 1-(ray point in the scaled ellipsoid)^2.
  float area=(b-a)*(1.-qc-qb*(a+b)-qa*(a*a+a*b+b*b)/3.);
  vec3 p=eye+ray*(a+b)*.5;
  float banding=.5+.5*sin(3.72*p.x+2.26*p.z+.84*p.y+sin(p.y*4.9-.36*time));
  return max(0.,area)*(.68+.32*banding);
}
float riverMoisture(vec3 ray,float clearance){
  if(eye.z<20.||eye.z>151.||eye.z>104.&&eye.z<116.)return .0;
  int zone=eye.z<52.?0:eye.z<115.?1:2;
  float mist=.0;
${lines}
  return 1.-exp(-min(.38,mist));
}
`;var{sin:sin50,cos:cos50}=Math;var leafMotionGLSL=`
vec2 groveWind(vec3 p,float t){
  float across=dot(p.xz,vec2(.510,-.861));
  float wave=.56*sin(.67*t-across*.13)+.28*sin(.31*t-across*.072+.76)
             +.16*cos(1.21*t-across*.42+p.y*.073);
  float cover=sin(.031*p.z+1.43);
  float shelter=.69+.31*cover*cover;
  float curl=.29*sin(t*.85+.40*p.x+p.z*.019);
  return vec2(wave,curl)*shelter;
}
vec3 leafFlex(vec3 p,float tip,float t){
  vec2 w=groveWind(p,t);
  float bow=tip*tip,f=.006*sin(2.04*t+p.x*.81-p.z*.519);
  return bow*vec3(.025*w.x+.008*w.y+f,
    .005*w.x+.005*sin(1.64*t+p.x*.29+p.z*.41),
    -.033*w.x+.006*w.y+.46*f);
}
`;var HOLD=[263.5,273,306,321.8],GROVE_WIDTH=[3.2,5.94],POOLS=[[279.24,.64,1.63,2.4,-.31,.68],[285.48,-.54,1.41,2.77,.31,.94],[298.26,.59,1.95,3.51,-.175,.65],[309.17,-.89,2.02,4.74,.235,.72]];var f3=x=>x.toFixed(4),grovePenumbraGLSL=`
float grovePenumbra(vec3 p,vec3 n,int kind,vec2 uv) {
  bool isGround=kind==0||kind==8||kind==20||kind==52||kind==17||kind==21||kind==56||kind==57;
  if(!isGround||p.z<${HOLD[0]}||p.z>${HOLD[3]})return 0.;
  float glade=smoothstep(${HOLD[0]},${HOLD[1].toFixed(1)},p.z)*(1.-smoothstep(${HOLD[2].toFixed(1)},${HOLD[3]},p.z));
  float corridor=kind==0?(1.-smoothstep(${GROVE_WIDTH[0]},${GROVE_WIDTH[1]},abs(uv.x))):.72;
  return glade*corridor*smoothstep(.07,.52,n.y);
}
float groveFloorBounce(float z,float d,float shape){
  float floorLight=0.;
  ${POOLS.map(([z,d,w,l,k,s])=>`{
     float y=z-${f3(z)};
     vec2 q=vec2((d-(${f3(d)})+y*(${f3(k)}))/${f3(w)},y/${f3(l)});
     floorLight=max(floorLight,${f3(s)}*exp(-dot(q,q+vec2(.063*shape,0.))));
   }`).join(`
`)}
  return floorLight;
}
`;var entryDeckRainGLSL=`
vec3 entryDeckRain(vec3 p,vec2 uv,float up,float dist){
  if(up<.68||p.z<${-4.85}||p.z>${16.82}||dist>15.8)return vec3(0.);
  float board=floor(p.z*4.+.48);
  float seed=fract(sin(board*26.319+13.442)*15719.316);
  float slot=fract(sin(board*.865+1.77)*1931.42);
  float visible=(1.-smoothstep(11.,15.8,dist))*smoothstep(.68,.91,up);
  float border=smoothstep(.03,.21,uv.x)*(1.-smoothstep(.80,.99,uv.x))*
    smoothstep(.05,.20,uv.y)*(1.-smoothstep(.79,.98,uv.y));
  float stain=.53*n(vec2(p.x*.98,p.z*.73))+.47*n(vec2(p.x*3.34+board*.31,uv.y*2.4));
  float soaked=smoothstep(.39,.85,stain+(slot-.50)*.20);
  float into=.23+.54*seed,lo=.26+.42*slot;
  vec2 at=vec2((uv.x-into)*(3.67+1.41*slot),(uv.y-lo)*(4.09+1.83*seed));
  at.y+=.29*sin(uv.x*5.13+board*.671);
  float dent=.069*sin(uv.x*34.4+board*2.1)+.045*sin(uv.y*32.2-uv.x*21.7);
  float spread=(1.-smoothstep(.41,.98,sqrt(dot(at,at))+dent))*border;
  float streak=n(vec2(uv.x*4.5+(board*.65),uv.y*11.9));
  float erosion=smoothstep(.18,.56,.62*streak+.38*stain);
  float pooled=spread*smoothstep(.29,.68,slot)*(.45+.55*erosion);
  float dryness=1.-smoothstep(.03,.21,abs(uv.y-.093))*.13;
  return vec3(soaked*visible*dryness,pooled*visible,
      smoothstep(.47,.74,streak)*visible*spread*erosion);
}
`;var CENTRE=-4.75,EDGE=3.04,CURVE=.75,CUT=.23;var entryWetRockGLSL=`
float entryRockWetness(vec3 p,float grainOffset,vec3 normal,out float mineralEdge,out float trickle){
  mineralEdge=0.;trickle=0.;
  if(p.z< -6.||p.z>46.)return 0.;
  float z=p.z,w=smoothstep(22.,53.,z);
  float edgePath=(4.*sin(z*.071)-1.65*sin(z*.139)+6.*sin(z*.034))*(1.-smoothstep(17.,53.,z));
  float centre=edgePath+(${CENTRE})+${CURVE}*sin(z*.17-1.);
  float corridor=abs(p.x-edgePath);
  float width=${EDGE}+.32*sin(z*.225);
  float water=mix(.062*z,2.28,w)-1.08-${CUT}*sin(z*.36)+.07*sin(z*1.6);
  float bank=abs(p.x-centre)-width;
  float wetEdge=(1.-smoothstep(.40,2.66,bank))*smoothstep(1.24,2.36,corridor)* (1.-smoothstep(40.,46.,z));
  if(wetEdge<.002)return 0.;
  float mark=p.y-water+.27*(grainOffset-.5);
  vec2 along=vec2(p.x*.419+p.z*.243,p.y*.31-p.z*.084);
  float gray=n(along+vec2(.05,.38));
  float drip=n(vec2(along.x*2.26,along.y*.69+.17*gray));
  float frost=smoothstep(.38,.81,.59*gray+.41*drip);
  float wet=wetEdge*(1.-smoothstep(.041,1.13,mark));
  float stripe=(1.-smoothstep(.094,.319,abs(mark-.115+.13*(gray-.5))));
  float face=1.-smoothstep(.37,.91,normal.y);
  mineralEdge=wetEdge*stripe*(.14+.86*frost);
  trickle=wetEdge*face*smoothstep(.52,.78,drip)*(1.-smoothstep(.31,2.46,mark));
  return wet*(.65+.35*frost);
}
`;var{sin:sin51,abs:abs40,max:max31}=Math;var scrambleWashGLSL=`
float scrambleRain(float z){
  return smoothstep(449.,455.,z)*(1.-smoothstep(533.,540.,z));
}
float washGroove(float d,float z){
  float a=.443+.134*sin(.127*z+.12)+.057*sin(.436*z);
  float b=-.462+.102*sin(.166*z+.96)+.051*sin(.357*z+2.1);
  float erosionA=smoothstep(.12,.73,.52+.36*sin(.219*z)+.17*sin(.557*z+2.0));
  float erosionB=smoothstep(.24,.86,.53+.39*sin(.277*z+1.16)+.15*sin(.663*z));
  float widthA=.081+.044*erosionA,widthB=.070+.038*erosionB;
  float laidA=(1.-smoothstep(.017,widthA,abs(d-a)))*erosionA;
  float laidB=(1.-smoothstep(.015,widthB,abs(d-b)))*erosionB;
  return max(laidA,laidB)*scrambleRain(z);
}
vec2 tiltedGraniteJoints(vec3 p,vec3 N,float grit){
  vec2 face=vec2(p.x*.629+p.z*.79,p.y*1.35-p.z*.73+.197*p.x);
  float fault=n(face*vec2(.413,.28)+vec2(12.50,.39));
  float split=n(face*vec2(.753,1.14)+vec2(.478,.046));
  float weather=smoothstep(.24,.76,.75*fault+.25*grit);
  float u=face.y+.46*split+.19*n(face*vec2(.747,.303))+.14*weather;
  float v=face.x*.58+face.y*.39+.27*fault+.21*n(face*vec2(.530,.369));
  float joint=(1.-smoothstep(.017,.084,abs(fract(u*.82+.04)-.37)))*(.31+.69*weather);
  float crossJoint=(1.-smoothstep(.022,.108,abs(fract(v+.21)-.67)))*(.32+.68*split);
  float quartz=1.-smoothstep(.033,.089,abs(fract(u*.82+.04)-.415));
  quartz*=smoothstep(.57,.83,.59*split+.41*fault)*smoothstep(.20,.85,N.y+.14*fault);
  return vec2(max(joint,.51*crossJoint),quartz);
}
`;var fieldGradeGLSL=`
float fieldCurve(float y){
  y=clamp(y,0.,1.);
  // Cool shadows stay dark. Only the exposed wood and waxy leaves
  // rise through the upper midrange, with the same white endpoint.
  return .72*y+.56*smoothstep(.098,.37,y)*pow(1.-y,.92)+.28*y*smoothstep(.48,1.,y)
    +.137*smoothstep(.28,.63,y)*(1.-smoothstep(.68,1.,y));
}
vec3 fieldGrade(vec3 c,float amount){
  float y=dot(c,vec3(.2126,.7152,.0722));
  float value=mix(y,fieldCurve(y),amount)/max(.003,y);
  float foliage=clamp((c.g-c.r)/max(.09,y),0.,1.);
  float cool=amount*smoothstep(.03,.34,foliage)*(1.-smoothstep(.22,.49,y));
  // The field photos separate wet, saturated, dark moss from the
  // neutral warm highlights seen through the brighter side of leaves.
  // Ambient water and the wet materials already contribute blue.
  // Leave headroom for this grade rather than tinting those surfaces twice.
  float room=1.-.61*smoothstep(.49,.92,c.b/max(.025,c.g));
  vec3 c0=c*value*vec3(1.-.251*.83*cool*room,1.+.035*cool,1.+.43*.80*cool*room);
  float verdant=amount*smoothstep(.052,.34,foliage);
  float bright=verdant*smoothstep(.258,.601,y);
  float deep=verdant*(1.-smoothstep(.141,.355,y))*smoothstep(.042,.101,y);
  return c0*vec3(1.-.136*.97*deep+.15*1.12*bright,1.+.078*1.10*bright,
                 1.+.12*.97*deep*room-.15*1.12*bright);
}
`;var ridgeWindows=Object.freeze([[-197,935,127,116,.89],[-323,1084,126,172,.68],[152,845,94,101,.56],[308,1168,164,141,.77]].map(Object.freeze));var ridgeLightGLSL=`
float ridgeWindow(vec3 p,float distance){
  float fade=smoothstep(95.,180.,distance)*(1.-smoothstep(965.,1415.,distance));
  float window=0.;
  ${ridgeWindows.map(([x,z,rx,rz,k])=>`
    {vec2 s=(p.xz-vec2(${x}.0+time*.075,${z}.0))/vec2(${rx}.0,${rz}.0);
     window=max(window,${k}*exp(-dot(s,s)));}
  `).join("")}
  return fade*window;
}
`;var DRY_DENSITY=74e-5,HUMID_DENSITY=.001055,ELEVATION_DECAY=.028,CLEARANCE=53,HEIGHT_PIVOT=25,dryTint=[.471,.602,.743],wetTint=[.449,.622,.692],{exp,abs:abs41,max:max32,min:min35}=Math;var scalar=a=>Number.isInteger(a)?a+".0":String(a),glVec2=a=>"vec3("+a.map(scalar).join(",")+")",summitAirGLSL=`
float humidityPrimitive(float h){
  return sign(h)*(1.-exp(-abs(h)*${ELEVATION_DECAY}));
}
float summitHumidityMean(float a,float b){
  a-=${scalar(HEIGHT_PIVOT)};b-=${scalar(HEIGHT_PIVOT)};
  if(abs(a-b)<.15)return exp(-abs(.5*(a+b))*${ELEVATION_DECAY});
  return (humidityPrimitive(b)-humidityPrimitive(a))/((b-a)*${ELEVATION_DECAY});
}
vec3 airThroughSummit(vec3 land,vec3 p,vec3 dir,float distance,float cloud){
  float humidity=summitHumidityMean(eye.y,p.y)*${HUMID_DENSITY};
  float climb=1.-.17*smoothstep(41.,151.,min(eye.y,p.y));
  float dry=${DRY_DENSITY}*climb;
  float travel=max(0.,distance-${scalar(CLEARANCE)})*(dry+humidity);
  vec3 trans=exp(-travel*vec3(1.084,1.017,.928));
  float humidFraction=humidity/(dry+humidity);
  vec3 pigment=mix(${glVec2(dryTint)},${glVec2(wetTint)},humidFraction);
  // Forward scatter is a slight milky lift under clouds, not a warm
  // overlay; toward the open sky high ridges keep a cooler silhouette.
  float solar=pow(max(0.,dot(sun,dir)),4.9);
  pigment+=vec3(.109,.091,.062)*solar*(.48+.52*(1.-cloud));
  pigment+=vec3(.018,.024,.045)*smoothstep(-.16,.22,dir.y)*(1.-humidFraction);
  return land*trans+pigment*(1.-trans);
}
`;var silhouetteGLSL=`
float gray(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 settleSilhouette(vec2 p,vec3 src,vec3 l,vec3 r,vec3 d,vec3 u,float z,float low,out float weight){
  vec4 g=vec4(gray(l),gray(r),gray(d),gray(u));
  float mid=gray(src);
  float upper=max(mid,max(max(g.x,g.y),max(g.z,g.w)));
  float lower=min(mid,min(min(g.x,g.y),min(g.z,g.w)));
  float span=upper-lower;
  weight=0.;
  if(span<.078)return src;
  vec2 dir=vec2(g.z-g.w,g.y-g.x);
  float size=length(dir);
  if(size<.010)return src;
  dir/=size;
  // Detect boundaries from depth on both sides of only the dominant
  // edge. Never use a far depth to spread oozing shadows through trunks.
  vec2 across=vec2(-dir.y,dir.x)*texel;
  vec2 diagonal=dir*texel*(low>.5?.59:.89);
  float dz=max(abs(cameraDepth(clamp(p+across,texel,1.-texel))-z),
               abs(cameraDepth(clamp(p-across,texel,1.-texel))-z))/max(z,.33);
  weight=smoothstep(.078,.268,span)*(.105+.413*smoothstep(.075,.52,dz));
  vec3 A=texture(colorBuffer,clamp(p+diagonal,texel,1.-texel)).rgb;
  vec3 B=texture(colorBuffer,clamp(p-diagonal,texel,1.-texel)).rgb;
  return mix(src,(A+B)*.5,weight*(low>.5?.83:1.));
}
`;var openings=Object.freeze([[33.7,-2.55,3.8,6.7,.72],[69.1,2.45,3.3,7.1,.68],[101.2,-.8,3.8,7.3,.6],[134.4,.4,7,5.1,.77],[184.9,1.45,3.4,6.5,.62],[237.8,-.1,4,6.7,.52],[277.7,2.9,3.4,5,.61],[288.8,-2.8,4.9,5.5,.79],[306.9,2,4.2,6.7,.68],[350.1,-2.5,5.2,7.5,.61],[407.8,.55,5.1,7.5,.64],[474.1,-3,4.1,8.5,.61],[521.6,2.5,4.8,6.8,.7]].map(([z,d,rx,rz,k])=>Object.freeze([path(z)+d,z,rx,rz,k])));var gl=x=>Number(x.toFixed(4)).toFixed(4),sceneLight=`
float lightPools(vec2 p){
  float amount=0.;
  ${openings.map(([x,z,rx,rz,k])=>`if(abs(p.y-${gl(z)})<${gl(rz*2.7)}){
   vec2 g=(p-vec2(${gl(x)},${gl(z)}))*vec2(${gl(1/rx)},${gl(1/rz)});
   amount=max(amount,${gl(k)}*exp(-dot(g,g)));
  }`).join(`
  `)}
  return amount;
}
`;var lobes=[[[-.4,-.08,.03],[.65,.72,.86]],[[.01,.2,-.02],[.58,.81,.85]],[[.44,-.15,-.035],[.57,.71,.81]],[[.03,-.32,.04],[.86,.49,.84]]];var glv=a=>"vec3("+a.map(n=>n.toFixed(4)).join(",")+")",cloudLobeGLSL=`
float cloudLobe(vec3 p,vec3 c,vec3 r){
 vec3 q=(p-c)/r;
 return 1.-dot(q,q);
}
float cloudLobeEnvelope(vec3 p,float salt){
 vec3 q=vec3(salt>.5?-p.x:p.x,p.yz);
 float outer=1.-dot(p,p);
 float core=-4.;
 ${lobes.map(([c,r])=>"core=max(core,cloudLobe(q,"+glv(c)+","+glv(r)+"));").join(`
 `)}
 return mix(outer,min(outer,core+.095),.62);
}
`;var cloudBillowGLSL=`
float cloudBillowDensity(float envelope,float wide,float fold,float grain){
  float edge=1.-smoothstep(.17,.78,envelope);
  float erosion=edge*(.12+.25*smoothstep(.36,.72,1.-grain));
  float shaped=.91*envelope+.60*(wide-.50)+.38*(fold-.50)-erosion;
  return smoothstep(.025,.57,shaped)*smoothstep(.006,.30,envelope);
}
vec3 cloudBillowLighting(float envelope,float altitude,float bulk,float density,float detail,float phase){
  float shoulder=smoothstep(-.72,.67,altitude+.57*(bulk-.50));
  float rim=(1.-smoothstep(.10,.58,envelope))*smoothstep(.36,.72,bulk);
  float transmitted=.29+.43*shoulder+.15*rim*(.50+.50*phase)+.13*detail-.18*density*(1.-shoulder);
  return mix(vec3(.473,.583,.680),vec3(.985,.988,.978),clamp(transmitted,0.,1.));
}
`;var gorgePockets=[{centre:[-127,17,723],radius:[27,7.3,132],angle:1.14,density:.0092,seed:.31},{centre:[-48,20.5,880],radius:[59,6.4,109],angle:.64,density:.0058,seed:.72},{centre:[-61,33,961],radius:[69,7.6,115],angle:.89,density:.0059,seed:.44},{centre:[116,37.5,956],radius:[63,8.4,112],angle:.53,density:.0062,seed:.89}],scalar2=a=>Number.isInteger(a)?a+".0":String(a),glVec3=a=>"vec"+a.length+"("+a.map(scalar2).join(",")+")";var pocket3=p=>[glVec3(p.centre),glVec3(p.radius),glVec3([Math.cos(p.angle),Math.sin(p.angle)].map(v=>Number(v.toFixed(6)))),scalar2(p.density),scalar2(p.seed)].join(","),pocketsGLSL=gorgePockets.map(p=>"gorgePocket(ray, dist, "+pocket3(p)+", air, trans);").join(`
  `),summitAtmosphere=`
${cloudBillowGLSL}
${cloudLobeGLSL}
vec2 vapourInterval(vec3 ray,float distance,vec3 centre,vec3 extent){
  vec3 q=(eye-centre)/extent,v=ray/extent;
  float a=dot(v,v),b=dot(v,q),c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return vec2(0.);
  float d=sqrt(det);
  return vec2(max(0.,(-b-d)/a),min(distance,(-b+d)/a));
}
vec3 alongValley(vec3 p,vec2 basis){
  return vec3(p.x*basis.x-p.z*basis.y,p.y,p.x*basis.y+p.z*basis.x);
}
void gorgePocket(vec3 ray,float dist,vec3 centre,vec3 radius,vec2 basis,
                 float opacity,float seed,inout vec3 air,inout float trans){
  vec3 q=alongValley(eye-centre,basis)/radius;
  vec3 v=alongValley(ray,basis)/radius;
  float a=dot(v,v),b=dot(v,q),c=dot(q,q)-1.;
  float det=b*b-a*c;
  if(det<=0.)return;
  float d=sqrt(det);
  vec2 hit=vec2(max(0.,(-b-d)/a),min(dist,(-b+d)/a));
  float run=max(0.,hit.y-hit.x);
  if(run<=0.)return;

  // A few ordered extinction samples instead of a tinted ripple at a
  // single world point. Pull each strand along the bend in the real valley.
  float delta=run/3.;
  float phase=pow(clamp(.50+.50*dot(sun,ray),0.,1.),2.7);
  vec3 diffuse=vec3(.406,.547,.629),sunlit=vec3(.644,.725,.757);
  for(int i=0;i<3;i++){
    float t=hit.x+(float(i)+.5)*delta;
    vec3 local=q+v*t;
    vec2 ribbon=local.xz*vec2(.24,.30)+vec2(seed,time*.0017);
    float curl=n(ribbon*vec2(1.60,2.09)+vec2(.21,local.y*.025));
    float wisps=n(ribbon*vec2(2.91,4.03)+vec2(local.y*.034,1.901));
    float billow=.58*n(ribbon)+.29*curl+.13*wisps;
    float falloff=smoothstep(.012,.98,1.-dot(local,local));
    float density=falloff*smoothstep(.23,.78,billow+.065*local.y);
    float shade=smoothstep(-.65,.53,local.y+(billow-.5)*.78);
    vec3 lit=mix(diffuse,sunlit,shade*(.76+.24*phase));
    float part=1.-exp(-delta*density*opacity);
    air+=trans*part*lit;
    trans*=1.-part;
  }
}
vec3 overGorge(vec3 color,vec3 ray,float dist){
  if(dist<87.||eye.z<490.||ray.z<.26||ray.y>.027)return color;
  vec3 air=vec3(0.);float trans=1.;
  ${pocketsGLSL}
  float envelope=smoothstep(88.,155.,dist)*smoothstep(.26,.45,ray.z)
    *(1.-smoothstep(-.014,.027,ray.y))*smoothstep(490.,533.,eye.z);
  return mix(color,air+color*trans,envelope);
}
float bankNoise(vec3 p){
  // Vary density over true 3-D smooth slices. Explicit mip levels keep
  // sky and mountain-edge samples identical despite different derivatives.
  float y=floor(p.y),u=fract(p.y);
  vec2 at=p.xz+y*vec2(.176,.349);
  return mix(textureLod(grain,at,1.75).r,
             textureLod(grain,at+vec2(.176,.349),1.75).r,
             u*u*(3.-2.*u));
}
vec4 cloudShoulder(vec3 ray,float dist,vec3 centre,vec3 radius,float salt){
  vec2 hit=vapourInterval(ray,dist,centre,radius);
  if(hit.y<=hit.x)return vec4(0.);
  float run=(hit.y-hit.x)/5.;
  vec3 mixed=vec3(0.);
  float rest=1.;
  for(int i=0;i<5;i++){
    vec3 p=eye+ray*(hit.x+(float(i)+.50)*run);
    vec3 local=(p-centre)/radius;
    vec3 at=p*vec3(.0048,.0068,.0044)+vec3(time*.00051,salt*.44,salt);
    // Rotate the noise coordinates so the columnar slices cannot line
    // up as streaks along world vertical. Still use the existing grain.
    at=mat3(.879,-.376,.293,.457,.847,-.269,-.147,.370,.918)*at;
    float wide=bankNoise(at);
    float fold=bankNoise(at*vec3(2.73,2.53,2.89)+vec3(.37,wide*.29,.46));
    float bulk=.69*wide+.31*fold;
    float envelope=cloudLobeEnvelope(local,salt);
    if(envelope<=.006)continue;
    float grain=bankNoise(at*vec3(4.62,4.14,4.79)+vec3(.58,fold*.43,.13));
    float sculpted=cloudBillowDensity(envelope,wide,fold,grain);
    float softBank=smoothstep(.064,.64,envelope*.86+.76*(bulk-.51))*smoothstep(.012,.38,envelope);
    float density=mix(softBank,sculpted,.62);
    if(density<.002)continue;
    float phase=pow(clamp(.50+.50*dot(sun,ray),0.,1.),2.5);
    vec3 illuminate=cloudBillowLighting(envelope,local.y,bulk,density,grain,phase);
    float a=1.-exp(-run*density*.0128);
    mixed+=rest*a*illuminate;
    rest*=1.-a;
  }
  return vec4(mixed,1.-rest);
}
vec3 ridgeClouds(vec3 color,vec3 dir,float dist){
  if(openness<.46||dir.z<.12||dir.y<.014||dir.y>.72||dist<282.)return color;
  // Separate banks at the far crest and high above each side of the
  // valley. They share real terrain depth; the opening between banks
  // leaves the distant peak and the glint of the river readable.
  vec4 far=cloudShoulder(dir,dist,vec3(169.+time*.13,207.,1628.),
                         vec3(186.,23.,155.),.49);
  vec4 west=cloudShoulder(dir,dist,vec3(-235.+time*.19,182.,963.),
                          vec3(189.,83.,176.),.26);
  vec4 east=cloudShoulder(dir,dist,vec3(278.+time*.14,219.,1022.),
                          vec3(189.,113.,140.),.68);
  float ready=smoothstep(.46,.96,openness)*smoothstep(.014,.043,dir.y)
    *smoothstep(.12,.37,dir.z)*smoothstep(283.,364.,dist)
    *(1.-smoothstep(.57,.72,dir.y));
  // On silhouettes, letting some light through reveals exactly the
  // geometry of the remaining slope instead of erasing a landmark.
  float bank=ready*(.43+.52*smoothstep(.041,.21,dir.y));
  color=mix(color,far.rgb+color*(1.-far.a),ready*.87);
  color=mix(color,west.rgb+color*(1.-west.a),bank);
  return mix(color,east.rgb+color*(1.-east.a),bank*.85);
}
`;var waves=[[1,0,18.4,4.06,1.18,.42],[.43,.902828,24.2,4.68,-1.37,1.83],[-.808736,.588435,13.5,2.72,.81,3.11],[.207912,-.978148,29.1,4.19,1.62,2.52]];var causticFocusGLSL=`
float refractedCaustic(vec2 p,float t,float depth){
 float xx=0.,yy=0.,xy=0.;
 ${waves.map(([x,z,k,C3,w,phase2],i)=>`{
    vec2 d=vec2(${x.toFixed(7)},${z.toFixed(7)});
    float c=${C3.toFixed(4)}*cos(${k.toFixed(4)}*dot(d,p)+(${w.toFixed(4)})*t+${phase2.toFixed(4)});
    xx+=c*d.x*d.x;yy+=c*d.y*d.y;xy+=c*d.x*d.y;
 }`).join(`
 `)}
 float q=clamp(depth,0.,.92)*.247;
 float determinant=(1.+q*xx)*(1.+q*yy)-q*q*xy*xy;
 return smoothstep(1.10,3.12,1./(.13+abs(determinant)))*smoothstep(.025,.10,depth);
}
`;var bands=[[270.04,270.27,270.72,271.03],[277.97,278.17,278.65,278.85],[279.93,280.15,280.63,280.84]];var rillWhitewaterGLSL=`
float rillWhitewater(float z,float u,float slope){
 float bank=1.-smoothstep(.37,.91,abs(u));
 float drop=0.;
 ${bands.map(([a,b,c,d])=>"drop=max(drop,smoothstep("+a+","+b+",z)*(1.-smoothstep("+c+","+d+",z)));").join("")}
 return drop*bank*smoothstep(.022,.085,slope);
}
`;var hiryuWhiteCoreGLSL=`
float hiryuWhiteCore(float d,float t,float slope,bool side,bool rain){
 if(side||rain)return 0.;
 return (1.-smoothstep(.34,1.02,abs(d)))*smoothstep(.12,.29,t)*
 (1.-smoothstep(.76,.93,t))*smoothstep(.07,.31,slope);
}
float hiryuPoolTint(float depth,float body){return smoothstep(.22,.70,depth)*body;}
`;var streamClearwaterGLSL=`
float clearStreamWindow(float depth,float bubbles,float distanceToWater,float accepted,float solved,float quiet,float plunge){
 return smoothstep(.025,.15,depth)*(1.-smoothstep(.48,1.26,depth))*(1.-smoothstep(.19,.64,bubbles))*
  (1.-smoothstep(12.,26.,distanceToWater))*clamp(accepted,0.,1.)*clamp(solved,0.,1.)*
  (.65+.35*quiet)*(1.-clamp(plunge,0.,1.));
}
`;var streamReflectionGLSL=`
vec3 streamReflectionFinish(float speed,float bubbles,float quiet,float slope,float distanceToWater,float solved){
 float fade=clamp(solved,0.,1.)*(1.-smoothstep(17.,32.,distanceToWater));
 float turbulence=clamp(.43*smoothstep(.04,.55,speed)+.44*smoothstep(.06,.68,bubbles)+.22*smoothstep(.04,.22,slope),0.,1.);
 float roughness=.10+.88*turbulence*(1.-.56*quiet);
 return vec3(mix(1.5,mix(.65,4.10,roughness),fade),mix(1.,1.-.55*roughness,fade),
   mix(96.,mix(148.,46.,roughness),fade));
}
`;var laceGLSL=`
float waterThreadFoam(float foam,float weight,float ribbons){
 return clamp(foam-.178*weight*(1.-ribbons)+.160*weight*smoothstep(.54,.88,ribbons),0.,.90);
}

float cascadeLaceWeight(float across,float down,float slope,float distanceToWater){
 return (1.-smoothstep(.38,1.02,abs(across)))*
   smoothstep(.11,.27,down)*(1.-smoothstep(.78,.96,down))*
   smoothstep(.09,.35,slope)*(1.-smoothstep(9.,24.,distanceToWater));
}
// A thin sloping film alternates threads of aerated water and clear gaps.
// Long downhill marks move faster than the slower cross-stream swirl.
float cascadeLace(vec2 uv,float t,float shear,float distanceToWater){
 float lane=uv.x+.038*sin(6.7*uv.y)+.027*sin(13.1*uv.y-.9*t)+.024*shear;
 vec2 ribbon=vec2(lane*8.7,uv.y*.37+t*.97);
 float strand=n(ribbon);
 float second=n(vec2(lane*13.3+.13+.11*strand,uv.y*.71+t*1.39));
 float fibre=.62*strand+.38*second;
 fibre+=.081*sin(lane*15.7+strand*3.1+uv.y*.47+t*.62)*(1.-smoothstep(12.,24.,distanceToWater));
 float width=.042+.073*smoothstep(6.,21.,distanceToWater);
 return smoothstep(.52-width,.65+width,fibre);
}
`;var curve6=(name,a,b,x)=>`${name}(${a.toFixed(3)},${b.toFixed(3)},${x})`,near=[8,23],dry=[.019,.102],ledge=[.33,.72],deep=[.27,.97],foam=[.29,.72];var gl2=(range3,x)=>curve6("smoothstep",...range3,x),streamFinishGLSL=`
vec2 streamFinish(float depth,float bubbles,float distanceToWater,float accepted,float shadeValue){
  float fade=1.-${gl2(near,"distanceToWater")};
  float granite=fade*${gl2(dry,"depth")}*(1.-${gl2(ledge,"depth")})
    *(1.-${gl2(foam,"bubbles")})*accepted*(.46+.54*shadeValue);
  float band=fade*${gl2(deep,"depth")}*(1.-.63*${gl2(foam,"bubbles")});
  return vec2(granite,band);
}
`;var rainDropSites=Object.freeze([[267.61,-.22,8.16,2.13],[268.99,.28,6.34,3.42],[269.73,-.5,7.51,1.73],[276.11,-.33,6.48,3.58],[277.27,.26,8.79,5.53],[277.51,-.49,7.95,4.9]].map(([z,across2,period,phase2])=>{let{x,width,level}=seepBed2(z);return Object.freeze({x:path(z)+x+width*across2,z,across:across2,period,phase:phase2,level})}));var rillDropGLSL=`
vec3 rainRing(vec2 plane,vec2 centre,vec2 rhythm){
  float age=mod(time+rhythm.y,rhythm.x);
  if(age>=1.08)return vec3(0.);
  vec2 p=plane-centre;
  p.y=(p.y+.063*age)*1.13;
  if(dot(p,p)>=.3969)return vec3(0.);
  float r=length(p);
  float delta=r-(.036+.47*age);
  float decay=smoothstep(.016,.13,age)*(1.-smoothstep(.41,1.08,age));
  float crest=1.-smoothstep(.013,.058,abs(delta));
  float soft=1.-smoothstep(.028,.103,abs(delta));
  float derivative=sin((delta+.011)*76.)*decay*soft;
  return vec3(p*(derivative/max(r,.012)),decay*crest*.87);
}
vec3 rainAfterStorm(vec2 p){
  vec3 rings=vec3(0.);
  ${rainDropSites.map(({x,z,period,phase:phase2})=>`rings+=rainRing(p,vec2(${x.toFixed(5)},${z.toFixed(5)}),vec2(${period.toFixed(2)},${phase2.toFixed(2)}));`).join(`
  `)}
  return rings;
}
`;var hiryuPlungeGLSL=`
vec4 plungePocket(vec2 p,float clock,out vec2 ripple){
  ripple=vec2(0.);
  if(p.y<27.9||p.y>44.8||p.x< -7.6||p.x>2.94)return vec4(0.);
  const vec2 down=vec2(${.491},${-.871}),sideAxis=vec2(${.871},${.491});
  vec2 q=p-vec2(${-2.83},${37.38});
  vec2 uv=vec2(dot(q,down),dot(q,sideAxis));
  float bowl=1.-smoothstep(.54,1.28,length(vec2((uv.x-.55)/4.98,uv.y/1.54)));
  float bed=(1.-smoothstep(.68,1.35,length(vec2((uv.x-.79)/5.90,(uv.y-.68)/2.07))))*(1.-.78*bowl);
  // Elliptic ripples issue at the toe and are pushed downstream.
  // Where the river deepens and can no longer show the bed, their
  // light is seen only in the upward reflection and the bubbles.
  vec2 q0=uv*vec2(.70,1.27),q1=(uv-vec2(.43,.22))*vec2(.73,1.12);
  float d0=max(.022,length(q0)),d1=max(.022,length(q1));
  float flow=.072*sin(uv.x*1.63+uv.y*3.6-clock*.53);
  float wave0=sin(d0*15.7-clock*5.27+flow*3.6);
  float wave1=sin(d1*18.1-clock*5.92);
  float wet=(1.-smoothstep(.50,2.56,d0))*smoothstep(-.67,.67,uv.x);
  ripple=vec2(dot(vec2(wave0,d0*.053),vec2(.151,.22)),.113*wave1)*wet*.81;
  ripple=ripple.x*down+ripple.y*sideAxis;
  float crests=smoothstep(.483,.862,wave0*.5+.5)*smoothstep(.22,.83,n(q0*2.65+vec2(clock*.052,-clock*.023)));
  float density=1.-smoothstep(.54,1.81,d0);
  float ribbon=smoothstep(.08,.41,uv.x)*(1.-smoothstep(1.96,3.28,uv.x))
    *(1.-smoothstep(.21,1.11,abs(uv.y+.30-.16*sin(uv.x*2.4))));
  float seams=max(density*smoothstep(-.45,.39,uv.x),.43*ribbon)*crests;
  return vec4(bowl,bed,seams,wet);
}
`;var rippleFieldGLSL=`
float shoreWeight(float depth,float velocity,float shear,float bubbles){
  return smoothstep(.006,.031,depth)*(1.-smoothstep(.069,.216,depth))*
    smoothstep(.11,.48,velocity)*smoothstep(.07,.36,shear)*(.48+.52*smoothstep(.13,.61,bubbles));
}
// Pair samples along the bank-to-bank direction of the same world-space
// current grid we use for advection. The velocity change in the eddy is
// a soft source of surface curl, anchored to the actual obstruction.
vec2 bankShear(vec2 worldPoint,vec2 along,float depth,int region){
  vec2 side=vec2(-along.y,along.x);
  float wide=.28+.37*smoothstep(.029,.50,depth);
  vec4 a=currentAt(worldPoint-side*wide,region);
  vec4 b=currentAt(worldPoint+side*wide,region);
  float scale=smoothstep(.012,.053,min(a.b,b.b));
  float difference=dot(b.rg-a.rg,along);
  return vec2(difference*scale,abs(a.b-b.b));
}
`;var CAUSTIC_NEAR=7,CAUSTIC_FAR=18;var bedLightGLSL=`
float bedLightWeight(float depth,float sun,float distance,float bubbles){
  return smoothstep(.047,.23,depth)*(1.-smoothstep(.53,1.31,depth))*
    smoothstep(.24,.85,sun)*(1.-smoothstep(${CAUSTIC_NEAR}.0,${CAUSTIC_FAR}.0,distance))*
    (1.-.84*smoothstep(.24,.81,bubbles));
}
// Two families of convergent wave crests are projected on the actual
// riverbed hit, not on the upper water. The same solved flow moves both.
float bladeWeb(vec2 p,float t,float aperture){
  const mat2 turn=mat2(.81,.588,-.588,.81);
  vec2 q = (p+vec2(.046,-.035)*t)*4.72;
  vec2 v=turn*q+vec2(n(q*.089+t*.014),n(q*.061+.23))*.63;
  float u=sin(v.x*3.51+.83*sin(v.y*1.71+t*.37));
  float w=sin(v.y*3.12+.75*sin(v.x*1.49-t*.29));
  float cell=abs(.38*u+.48*w+.14*sin((v.x+v.y)*2.09));
  float core=1.-smoothstep(aperture,aperture*2.17,cell);
  float falloff=.45+.55*smoothstep(.24,.78,n(v*.079+.03*t));
  return core*falloff;
}
`;var CURRENT_TILES=Object.freeze([{name:"creek",row:1,width:176,height:343,bounds:[-18,-14,18.6,124.5]},{name:"ford",row:346,width:208,height:144,bounds:[-27,122,21,148.6]},{name:"falls",row:492,width:152,height:148,bounds:[-15,31,4.7,51.7]}].map(t=>Object.freeze({...t,bounds:Object.freeze(t.bounds)})));async function decodeCurrent(input){if(!(input instanceof ArrayBuffer)||input.byteLength<21||input.byteLength>27e4)throw Error("YWF1 bounds");let header2=new DataView(input,0,12);if(header2.getUint32(0)!==1498891825||header2.getUint16(4,!0)!==208||header2.getUint16(6,!0)!==641||header2.getUint32(8,!0)!==533312)throw Error("YWF1 signature");let out=new Uint8Array(533312),reader=new Blob([new Uint8Array(input,12)]).stream().pipeThrough(new DecompressionStream("deflate")).getReader(),size=0;try{for(;;){let{value,done}=await reader.read();if(done)break;if(size+value.byteLength>out.length)throw await reader.cancel(),Error("YWF1 oversized body");out.set(value,size),size+=value.byteLength}}finally{reader.releaseLock()}if(size!==out.length)throw Error("YWF1 truncated body");return out}async function loadCurrent(){if(typeof DecompressionStream!="function")return null;try{let response=await fetch(new URL("./materials/river-current.ywf?v=20261218.3",import.meta.url));if(response.ok)return await decodeCurrent(await response.arrayBuffer())}catch{}return null}var float=n=>n.toFixed(4).replace(/0+$/,"").replace(/\.$/,".0"),list=items=>items.map(float).join(","),shapes=CURRENT_TILES.map((t,i)=>`if(region==${i}){ domain=vec4(${list(t.bounds)}); rect=vec4(0.5,${float(t.row+.5)},${float(t.width-1)},${float(t.height-1)}); }`).join(`
  `),currentGLSL=`
uniform sampler2D motionMap;
uniform float motionMix;
vec4 currentAt(vec2 p,int region){
  vec4 domain=vec4(0.),rect=vec4(0.);
  ${shapes}
  vec2 q=(p-domain.xy)/(domain.zw-domain.xy);
  if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return vec4(0.);
  vec4 cell=texture(motionMap,(rect.xy+rect.zw*q)/vec2(${float(208)},${float(641)}));
  return vec4((cell.rg*255.-128.)*(${float(2.6)}/127.),cell.b*cell.b*2.8,cell.a);
}
`;var waterOptics=`
uniform sampler2D beforeColor;
uniform highp sampler2D beforeDepth;
uniform sampler2D probeMap;
uniform highp sampler2DShadow shade;
uniform float probeMix, reflectionTier;
${localWaterProbeGLSL}
${currentGLSL}
${hiryuWhiteCoreGLSL}
${bedLightGLSL}
${causticFocusGLSL}
${streamFinishGLSL}
${streamReflectionGLSL}
${streamClearwaterGLSL}
${laceGLSL}
${rippleFieldGLSL}
${seepOpticsGLSL2}
${rillWhitewaterGLSL}
${rillDropGLSL}
${hiryuPlungeGLSL}
float sceneDepth(vec2 p){return .059995/max(.000021,1.000021-texture(beforeDepth,p).r);}
vec3 eyeRay(vec2 p){
  vec2 ndc=p*2.-1.;
  return forward+rightDir*ndc.x/lens.x+upDir*ndc.y/lens.y;
}
vec3 screen(vec3 p){
  vec3 v=p-eye;
  float z=dot(v,forward);
  return vec3(.5+.5*vec2(dot(v,rightDir),dot(v,upDir))*lens/max(.013,z),z);
}
float margin(vec2 p){return min(min(p.x,p.y),min(1.-p.x,1.-p.y));}
vec3 linear(vec3 c){return c*c;}
vec3 encoded(vec3 c){return sqrt(max(c,vec3(0.)));}
vec3 reflectionProbe(vec3 ray,float lod){
  vec3 sky=linear(skyColor(ray))*.48;
  if(probeMix<.016)return sky;
  vec2 p=vec2(atan(ray.x,ray.z)/6.2831853+.5,acos(clamp(ray.y,-1.,1.))/3.14159265);
  vec3 light=exp2(textureLod(probeMap,p,lod).rgb*4.)-1.;
  return mix(sky,light/(1.+light*.66)*.45,probeMix*.89);
}
float sunlight(vec3 p,vec3 nor){
  vec3 q=lightSpace(p+nor*.032)*.5+.5;
  float fade=1.-smoothstep(.405,.496,max(abs(q.x-.5),abs(q.y-.5)));
  return mix(.48,texture(shade,q-vec3(0.,0.,.00038)),fade);
}
// Near, upward rays can reflect the actual bank or a cedar trunk. Misses
// and screen edges fade to the directional probe, not to black.
vec3 geometryReflection(vec3 p,vec3 r,vec3 normal,vec3 fallback){
  float t=.29,lastT=.06,lastDiff=-1.;
  vec3 best=fallback;
  for(int i=0;i<9;i++){
    vec3 q=screen(p+t*r);
    if(q.z<.09||margin(q.xy)<.009)break;
    float d=sceneDepth(q.xy);
    float diff=q.z-d;
    if(diff>.0&&lastDiff<.0&&diff<max(.46,t*.54)){
      float a=lastT,b=t;
      for(int j=0;j<3;j++){
        float h=.5*(a+b);
        vec3 uv=screen(p+h*r);
        if(uv.z>sceneDepth(uv.xy))b=h;else a=h;
      }
      vec3 uv=screen(p+(.5*(a+b))*r);
      float at=sceneDepth(uv.xy);
      vec3 hit=eye+eyeRay(uv.xy)*at;
      float away=dot(hit-p,normal);
      float weight=smoothstep(.026,.095,margin(uv.xy))*(1.-smoothstep(7.,16.,t))
                   *smoothstep(.035,.18,away)*.91;
      if(dot(hit-p,r)>.17){
        best=mix(fallback,linear(texture(beforeColor,uv.xy).rgb),weight);
        if(weight>.015)break;
      }
    }
    lastT=t;lastDiff=diff;
    t=t*1.41+.16;
  }
  return best;
}
float delta(vec2 s,vec2 di){return n(s+di)-n(s-di);}

// Push the two decorrelated films through the same solved world-space
// velocity. The slower reset is cross-faded: there is no backwards sweep
// and a slipstream does not teleport through the boulder it wraps around.
vec2 streamCoordinates(vec2 q,int region){
  if(region==1)return vec2(q.y-q.x*.18,q.x)*vec2(1.93,.87);
  if(region==2)return vec2(q.x*.67+q.y*.74,q.x*.74-q.y*.67)*vec2(2.22,1.18);
  return vec2(q.x,q.y)*vec2(1.39,.71);
}
vec2 trailSample(vec2 p,vec2 velocity,float phase,int region,float high){
  vec2 q=p-velocity*phase;
  if(high>.5&&phase>.09){
    vec4 mid=currentAt(p-velocity*phase*.5,region);
    if(mid.b>.019)q=p-mix(velocity,mid.rg,.61)*phase;
  }
  return streamCoordinates(q,region);
}
vec2 filmGradient(vec2 p){
  return vec2(delta(p,vec2(.016,.0)),delta(p,vec2(.0,.022)));
}
void main(){
  vec3 normal0=normalize(normal);
  vec3 ray=world-eye;float distanceToWater=length(ray);
  vec3 dir=ray/max(.002,distanceToWater);
  bool seep=kind==75;
  float rillStill=seep?rillPause(world.z):0.;
  bool cascade=kind==24&&world.z<61.;
  bool ford=kind==24&&!cascade;
  bool sideFall=cascade&&lightness>1.10;
  bool raincourse=cascade&&world.z<17.&&lightness<.40;
  // Small surface overlays still have their original grounded curves.
  // Choose the correct local field for e.g. the toe of a fall, which
  // joins the creek instead of inheriting the hillside's velocity.
  int region=ford?1:cascade?2:0;
  if(kind==27){
    if(world.z>124.)region=1;
    if(world.z>34.&&world.z<51.&&world.x<-.93&&normal0.y<.91)region=2;
  }
  vec4 field=motionMix>.001?currentAt(world.xz,region):vec4(0.);
  float solved=motionMix*(region==2?smoothstep(.003,.028,field.b):smoothstep(.007,.060,field.b));
  vec2 direction=field.rg;
  float speed=length(direction);
  vec2 along=speed>.004?direction/speed:region==1?vec2(.99,.13):region==2?vec2(.74,-.67):vec2(.0,-1.);
  if(cascade){
    // Gravity speeds up the thin downslope sheet; keep the projection's
    // angle so separate lanes advect differently before the common toe.
    vec2 down=vec2(.741,-.671);
    vec2 v=mix(down,along,smoothstep(.06,.33,speed));
    direction=normalize(v)*(speed+.27+.34*(1.-normal0.y));
  }
  const float loopTime=1.23;
  float f0=fract(time/loopTime),f1=fract(f0+.5);
  float front=1.-abs(2.*f0-1.);
  front=front*front*(3.-2.*front);
  float high=reflectionTier>.5&&distanceToWater<17.?1.:0.;
  vec2 stream0=vec2(0.),stream1=vec2(0.);
  if(solved>.002){
    stream0=trailSample(world.xz,direction,f0*loopTime,region,high);
    stream1=trailSample(world.xz,direction,f1*loopTime,region,high)+vec2(12.7,4.3);
  }
  if(kind==27){
    float rope=(1.-smoothstep(.38,1.,abs(uv.x)))*uv.y*(1.-uv.y)*2.26;
    float bubbles=.58*n(vec2(uv.x*.83+uv.y*.53,uv.y*1.48-time*.57))
                   +.42*n(vec2(uv.x*.59+uv.y*.24,uv.y*4.21-time*1.08));
    if(solved>.002){
      vec2 pattern=vec2(2.58,2.44);
      bubbles=mix(bubbles,mix(n(stream1*pattern),n(stream0*pattern),front),solved*.86);
    }
    float broken=smoothstep(.38,.72,bubbles);
    float shadow=sunlight(world,normal0);
    vec3 color=mix(vec3(.57,.68,.65),vec3(.91,.941,.904),shadow);
    pixel=vec4(color,rope*broken*min(.78,lightness)*(1.-solved*.32));
    return;
  }
  vec2 s=seep?uv*vec2(.57,.78):ford?uv*vec2(.31,.36):cascade?uv*vec2(.69,.48):world.xz*vec2(.19,.36);
  float rate=seep?mix(.56,.213,rillStill):ford?-.29:cascade?.62:.22;
  vec2 flow=s+vec2(.021*time,rate*time);
  vec2 crossflow=vec2(s.x*1.53+s.y*.29,s.y*.58)+vec2(.036*time,rate*1.51*time);
  vec2 t=vec2(delta(flow,vec2(.011,.0)),delta(flow,vec2(.0,.018)));
  vec2 q=vec2(delta(crossflow,vec2(.026,.0)),delta(crossflow,vec2(.0,.023)));
  vec2 slope=t*.57+q*.46;
  float quiet=ford?(1.-smoothstep(.16,.57,field.b))*(1.-smoothstep(.10,.51,field.a))*solved:0.;
  float surge=0.,aeration=0.,shortFoam=0.;
  if(solved>.002){
    vec2 wav0=filmGradient(stream0),wav1=filmGradient(stream1);
    vec2 form=mix(wav1,wav0,front);
    vec2 side=vec2(-along.y,along.x);
    vec2 rotated=form.x*side+form.y*along;
    slope=mix(slope,rotated*(.60+.25*field.a+.28*speed),solved*.93);
    slope*=1.-quiet*.34;
    vec2 bankFlakes=cascade?vec2(5.1,2.65):vec2(2.72,2.72);
    vec2 veins=cascade?vec2(3.94,.74):vec2(1.77,.74);
    vec2 a=vec2(n(stream0*bankFlakes),n(stream0*veins));
    vec2 b=vec2(n(stream1*bankFlakes),n(stream1*veins));
    vec2 shape=mix(b,a,front);
    surge=shape.x;
    shortFoam=smoothstep(cascade?.46:.515,cascade?.69:.716,.58*shape.x+.42*shape.y);
    aeration=field.a;
  }
  // The clear pockets retain still bottom texture. Along the edge, the
  // transverse speed gradients twist small ripples around bedrock.
  float edgeCurl=0.;
  if(!cascade&&solved>.027&&distanceToWater<20.&&field.b<.676){
    vec2 shear=bankShear(world.xz,along,field.b,region);
    float strength=(1.-smoothstep(11.,20.,distanceToWater))*(.41+.59*aeration);
    edgeCurl=(smoothstep(.11,.72,abs(shear.x))+.35*smoothstep(.022,.212,shear.y))*strength;
    vec2 rib=vec2(-along.y,along.x)*shear.x;
    float drift=n((world.xz-direction*.44*time)*vec2(1.27,1.67)+.29*surge);
    slope+=rib*.137*strength*(.37+.63*drift);
  }
  vec3 droplets=vec3(0.);
  if(seep&&distanceToWater<13.&&world.z>266.8&&world.z<278.4){
    droplets=rainAfterStorm(world.xz)*(1.-smoothstep(8.,13.,distanceToWater));
    slope+=droplets.xy*(.15+.07*rillStill);
  }
  vec2 plungeRipple;
  vec4 plunge=kind==4?plungePocket(world.xz,time,plungeRipple):vec4(0.);
  if(plunge.w>.002)
    slope+=plungeRipple*(1.-smoothstep(10.,24.,distanceToWater))*(.58+.42*solved);
  vec3 N=normalize(normal0+vec3(slope.x,0.,slope.y)*(seep?mix(.78,.46,rillStill):cascade?(sideFall?.56:.98):1.06));
  vec3 P=screen(world);vec2 original=clamp(P.xy,vec2(.001),vec2(.999));
  float zBed=sceneDepth(original);
  float vFacing=clamp(dot(-dir,N),0.,1.);
  float distanceUnder=clamp((zBed-P.z)/max(.12,dot(dir,forward)),0.,5.2);
  float thickness=distanceUnder*max(.13,abs(dot(dir,normal0)));
  vec3 refracted=refract(dir,N,.7519);
  float underwaterRay=clamp(thickness/max(.14,abs(dot(refracted,normal0))),0.,5.7);
  vec3 distorted=screen(world+refracted*underwaterRay);
  vec2 shift=original+(distorted.xy-original)*(cascade?(sideFall?.24:.41):.81+.055*quiet);
  float inView=smoothstep(.009,.06,margin(shift));
  float refractedDepth=sceneDepth(clamp(shift,vec2(.002),vec2(.998)));
  // Do not pull a dry stone, unrelated riverbank, or the sky through the
  // surface when the refracted ray leaves the water.
  float disjoint=abs(refractedDepth-zBed)/max(.64,distanceUnder*.88);
  float accept=inView*smoothstep(P.z-.009,P.z+.11,refractedDepth)*(1.-smoothstep(.77,2.6,disjoint));
  vec3 bed=linear(texture(beforeColor,mix(original,shift,accept)).rgb);
  float canyon=(!cascade&&!seep&&!ford)?smoothstep(43.,61.,world.z)*(1.-smoothstep(96.,112.,world.z)):0.;
  vec3 attenuation=mix(vec3(.96,.51,.395),vec3(.86,.410,.333),solved);
  attenuation=mix(attenuation,vec3(1.006,.535,.431),canyon*.77);
  float plungeDeep=plunge.x*smoothstep(.09,.58,mix(thickness,field.b,.51*solved));
  float plungeEdge=plunge.y*smoothstep(.052,.171,thickness)*(1.-smoothstep(.47,1.03,thickness));
  attenuation=mix(attenuation,vec3(1.53,.395,.291),.92*plungeDeep);
  if(seep)attenuation=mix(vec3(1.18,.856,.709),vec3(1.02,.728,.665),rillStill);
  float clarity=cascade||seep?0.:clearStreamWindow(thickness,aeration,distanceToWater,accept,solved,quiet,plungeDeep);
  // clear rock shelf is low suspension: soften extinction, not alpha;
  // optical path length and deep pools still preserve their color.
  attenuation=mix(attenuation,vec3(.49,.23,.16),clarity*.75);
  vec3 extinction=exp(-attenuation*underwaterRay);
  vec3 scattered=mix(vec3(.035,.108,.098),vec3(.024,.080,.063),solved*.79)*(1.+.20*n(flow*.73));
  scattered=mix(scattered,vec3(.021,.150,.131),.87*plungeDeep);
  if(seep)scattered*=vec3(.65,.61,.48);
  scattered*=1.-.42*clarity;
  float shadeValue=sunlight(world,N);
  float shiver=mix(n(crossflow*vec2(2.37,1.35)+slope*.24),surge,solved*.88);
  float caustic=(1.-smoothstep(.011,.074,abs(shiver-.519)))*smoothstep(.18,.83,shadeValue)
                *smoothstep(.078,.29,thickness)*(1.-smoothstep(.50,1.31,thickness))*(1.-aeration*.49);
  // Light lenses are allowed only on a continuous shallow bed under
  // the refracted ray. In this shaded valley they are sparse, not pool-blue.
  float webWeight=cascade?0.:bedLightWeight(thickness,shadeValue,distanceToWater,aeration);
  float fineBed=0.;
  if(webWeight>.012&&distanceUnder>.07){
    vec2 bedUV=mix(original,shift,accept);
    float reproject=sceneDepth(bedUV);
    vec3 hit=eye+eyeRay(bedUV)*reproject;
    vec2 advection=direction*(.11*sin(time*.72)+.17*cos(time*.28));
    float oldWeb=bladeWeb(hit.xz-advection,time,.041+.044*smoothstep(.23,1.1,thickness));
    float focus=refractedCaustic(hit.xz-direction*time*.079,time,thickness);
    // The wave lenses collect light only in an accepted shallow bed,
    // with the original soft web retaining a little fine-scale texture.
    fineBed=mix(oldWeb,focus,.74)*webWeight*(.43+.57*accept);
  }
  float spread=.98+caustic*mix(.26,.38,solved)+.12*quiet;
  vec3 paleBed=bed*spread*(1.+vec3(.85,.94,.78)*fineBed*.82)
    +vec3(.018,.029,.020)*fineBed;
  paleBed*=vec3(1.)+plungeEdge*vec3(.203,.141,.112);
  vec3 transmitted=paleBed*extinction+scattered*(1.-extinction);
  transmitted*=mix(vec3(1.),vec3(.71,.91,.91),plungeDeep*.54);
  // The river on the bridge look-down has luminous shallow stones, but
  // the narrow slot below the shaded bank is deep and desaturated.
  float poolShade=smoothstep(.18,.97,thickness)*canyon;
  transmitted*=mix(vec3(1.),vec3(.61,.79,.83),poolShade*(.44+.37*(1.-shadeValue)));
  transmitted=mix(transmitted,transmitted*vec3(.70,.95,1.06),.35*poolShade);
  if(ford){
    // Where clear water is thin enough to see the bed, keep granite
    // neutral rather than glazing it with the deep channel's green.
    // The screen-space depth check prevents a dry edge or sky popping in.
    float lithic=smoothstep(.027,.117,thickness)*(1.-smoothstep(.25,.78,thickness))
      *(1.-smoothstep(.23,.56,aeration))*(.55+.45*quiet)*accept;
    vec3 coldGravel=paleBed*mix(vec3(.89,.955,.982),vec3(.97,.98,.952),shadeValue);
    transmitted=mix(transmitted,coldGravel,lithic*.32);
    float deepBed=smoothstep(.46,1.35,thickness)*(.56+.44*solved);
    transmitted*=mix(vec3(1.),vec3(.76,.89,.92),deepBed*.45);
  }
  // Read the neutral granite only through an accepted ray. Where the
  // river falls away beside it, let the olive tone sit in the deep water
  // instead of applying the same pale green to every part of the channel.
  if(!cascade&&!seep&&plungeDeep<.94&&distanceToWater<23.){
    vec2 pocket=streamFinish(thickness,aeration,distanceToWater,accept,shadeValue);
    float visibleBed=pocket.x*(1.-.87*plungeDeep);
    vec3 graniteTone=paleBed*mix(vec3(.69,.755,.735),vec3(.89,.925,.872),shadeValue);
    transmitted=mix(transmitted,graniteTone,.48*visibleBed);
    float quietShade=pocket.y*(.43+.57*(1.-shadeValue))*(1.-.84*plungeDeep);
    transmitted*=mix(vec3(1.),vec3(.87,.79,.77),.51*quietShade);
  }
  vec3 reflectRay=reflect(dir,N);
  vec3 surfaceLook=cascade||seep?vec3(cascade?2.9:1.5,1.,cascade?65.:96.):
    streamReflectionFinish(speed,aeration,quiet,length(slope),distanceToWater,solved);
  vec3 reflected=reflectionProbe(reflectRay,surfaceLook.x);
  if(!cascade)reflected=localReflection(world,reflectRay,surfaceLook.x,reflected);
  float fresnel=.0204+.9796*pow(1.-vFacing,5.);
  if(reflectionTier>.5&&distanceToWater<30.&&fresnel>.073&&reflectRay.y>.037&&!cascade)
    reflected=mix(reflected,geometryReflection(world+N*.038,reflectRay,N,reflected),surfaceLook.y);
  float rippled=smoothstep(.30,.86,.72*surge+.28*n(crossflow*.94));
  reflected*=mix(vec3(1.),vec3(.64,.783,.76)+.20*rippled,canyon*(.27+.59*(1.-shadeValue)));
  vec3 c=mix(transmitted,reflected,fresnel*(cascade?.67:.90-.12*quiet));
  float banding=.43*n(flow)+.34*n(crossflow*vec2(2.3,.81))+.23*n(s*.61);
  float bit=smoothstep(.563,.733,banding);
  // Surface thickness still protects silhouettes, but thin aeration uses
  // mostly the world-space riverbed field. It will not draw a bright halo
  // that changes size when the camera turns around a rock.
  float bankDepth=mix(thickness,field.b,.72*solved*(cascade?0.:1.));
  float seam=smoothstep(.009,.039,bankDepth)*(1.-smoothstep(.071,.207,bankDepth));
  float movingBank=smoothstep(.064,.30,speed)*(.58+.42*smoothstep(.11,.62,aeration));
  float attached=1.-smoothstep(.066,.132,thickness);
  float sweep=.68*n(flow*vec2(1.61,.85))+.32*n(crossflow*vec2(2.47,1.17));
  float scatteredFroth=smoothstep(.603,.742,sweep)*smoothstep(.036,.143,thickness)
    *(1.-smoothstep(.33,.73,thickness));
  // The steeper sheets entrain air, but glassy pauses between the
  // drops still show submerged granite. Thin, irregular streams spend
  // less light on foam than a uniform white strip would.
  float drop=smoothstep(.071,.48,1.-normal0.y);
  float spark=smoothstep(.38,.81,.63*n(flow*vec2(2.6,1.41))+.37*n(crossflow*vec2(3.1,.93)));
  float turbulent=mix(.31,.91,drop)*(.59+.41*spark);
  float streak=smoothstep(.565,.756,.58*banding+.42*sweep);
  float plainFoam=bit*(cascade?turbulent:.021)
    +seam*streak*(cascade?.53:.37)+scatteredFroth*(cascade?.21+.23*drop:.18);
  float clear=smoothstep(cascade?.004:.012,cascade?.031:.046,thickness);
  // Slope aerates a film even when its refraction depth is below a finger.
  // Smooth shelves get only small broken flecks; steep drops retain their
  // narrow white legs without painting opaque colour all over the granite.
  float falling=cascade?drop*(.088+.74*shortFoam)*(.68+.32*clear):0.;
  float seeded=smoothstep(.17,.69,aeration)*shortFoam*clear*(cascade?.79:.64);
  float flecks=seam*smoothstep(.541,.733,.60*surge+.4*sweep)
    *(cascade?.42:.26+.13*movingBank)*(1.-.49*attached)
    +shortFoam*(cascade?.065:.018+.028*movingBank);
  float inherit=cascade?.33*drop:0.;
  float foam=mix(plainFoam,falling+seeded+flecks,solved*(1.-inherit));
  if(plunge.z>.01){
    // Small foam breaks are anchored to the toe but carried with the
    // existing local current. They cannot paint white on dry stones.
    float bubbles=plunge.z*smoothstep(.035,.16,bankDepth)*(.42+.58*shortFoam);
    foam+=bubbles*(.28+.29*aeration)*(1.-quiet*.54);
  }
  if(seep){
    float arm=seepSplit(world.xz);
    float ledge=smoothstep(.032,.21,1.-normal0.y);
    foam=foam*.09+seepMovement(uv,clear,ledge)+arm*clear*(.18+.22*ledge);
    float ribbon=rillWhitewater(world.z,uv.x,1.-normal0.y);
    float streak=smoothstep(.32,.77,n(vec2(uv.x*3.6+.09*sin(uv.y*.58),uv.y*.49+time*.63)));
    // Thin divided cascades stand out against the adjacent dark rounded
    // moss boulders, but smooth pools stay clear enough to see stones.
    foam=max(foam,ribbon*clear*(.24+.63*streak));
  }
  if(!cascade&&edgeCurl>.015){
    float shape=.63*shortFoam+.37*sweep;
    float broken=smoothstep(.48,.83,shape)*smoothstep(.23,.76,surge);
    float wakes=shoreWeight(thickness,speed,edgeCurl,aeration)*broken;
    // Break the most energetic seams into little strands, rather than
    // outlining all the shallow stones in continuous white.
    foam+=wakes*(.29+.29*bit)*(.79+.21*smoothstep(.32,.68,rippled));
  }
  float whiteCore=0.;
  if(cascade){
    // Aeration begins where the sheet accelerates in the granite slot.
    // Fine streaks move lengthwise inside a continuous clear/white film;
    // don't make a second velocity model or an opaque white rectangle.
    float axis=.737*(world.x+1.52)+.675*(world.z-36.12);
    float channelT=(-9.32*(world.x+1.52)+10.30*(world.z-36.12))/192.9524;
    float cut=smoothstep(.115,.315,channelT)*(1.-smoothstep(.755,.917,channelT));
    float belly=1.-smoothstep(.38,1.07,abs(uv.x));
    float slit=1.-smoothstep(.43,1.18,abs(axis));
    float lace=n(vec2(uv.x*1.47+sin(uv.y*.77)*.09,uv.y*.41+time*.72));
    float body=belly*cut*slit*smoothstep(.069,.33,1.-normal0.y);
    foam=max(foam,.81*body*(.57+.43*smoothstep(.27,.74,lace)));
    if(!sideFall&&!raincourse){
      float split=cascadeLaceWeight(uv.x,channelT,1.-normal0.y,distanceToWater)*slit;
      if(split>.006){
        float ribbons=cascadeLace(uv,time,surge,distanceToWater);
        float glossThreads=smoothstep(.54,.88,ribbons)*split;
        foam=waterThreadFoam(foam,split,ribbons);
        c+=glossThreads*vec3(.025,.033,.037)*(.43+.57*shadeValue);
      }
    }
    whiteCore=hiryuWhiteCore(uv.x,channelT,1.-normal0.y,sideFall,raincourse)*slit;
    float flowCore=.73+.27*smoothstep(.23,.76,lace);
    foam=max(foam,.92*whiteCore*flowCore);
  }
  float shallowSpill=1.;
  if(sideFall){
    // A transparent rain-fed veneer flows over the shoulder. Most
    // aeration stays in the main granite slot, so the two short side
    // runs cannot read as another equally large waterfall.
    float roll=uv.y*.71+time*.92;
    float width=uv.x*.98+.14*sin(roll*1.71);
    float grit=n(vec2(width*1.44+roll*.22,roll*.61+7.));
    float widthFade=1.-smoothstep(.45,1.02,abs(uv.x));
    float shoulder=widthFade*smoothstep(.09,.392,1.-normal0.y);
    float streak=smoothstep(.30,.77,grit);
    foam=mix(.30*foam,.18*foam+.36*streak,shoulder*.61);
    shallowSpill=.38+.37*shoulder*streak+.12*pow(fresnel,1.55);
  }
  float solar=pow(max(0.,dot(reflectRay,sun)),surfaceLook.z)*(seep?.48:1.)
    *clamp(sqrt(surfaceLook.z/(cascade?65.:96.)),.72,1.15);
  c+=solar*vec3(.79,.68,.54)*shadeValue*(sideFall?.64:1.)*(.22+.88*mix(n(crossflow),surge,solved*.76));
  c+=vec3(.13,.19,.24)*smoothstep(.615,.78,mix(sweep,surge,solved*.74))*fresnel*(.38+.62*shadeValue);
  // Preserve the transparent riverbed above and below the shallow
  // contact; only the actual deeper plunge pocket absorbs the sky.
  if(!cascade&&!seep&&!ford)c*=mix(vec3(1.),vec3(.75,.94,.82),.56*hiryuPoolTint(thickness,plungeDeep));
  vec3 whiteWater=mix(vec3(.71,.78,.744),vec3(.842,.884,.862),whiteCore*.71);
  c=mix(c,whiteWater*(.72+.28*shadeValue),clamp(foam,.0,.84+.03*whiteCore));
  float haze=smoothstep(8.,45.,distanceToWater);
  if(seep){
    float ripple=smoothstep(.59,.81,n(vec2(uv.x*3.49,uv.y*3.46+time*.68)));
    float tea=1.-smoothstep(.16,.53,thickness);
    vec3 creek=transmitted*mix(vec3(.87,1.0,.91),vec3(.67,.82,.69),tea*.62);
    reflected*=vec3(.73,.86,.80);
    float gloss=ripple*(.09+.18*rillStill)*fresnel;
    float lightRibbon=smoothstep(.52,.78,n(vec2(uv.x*1.93+.30*sin(time*.22),uv.y*.76)));
    c=mix(c,mix(creek,reflected,.05+(.45+.19*lightRibbon)*fresnel+gloss),.64+.16*rillStill);
    c+=reflected*(.011+.052*ripple)*lightRibbon*(1.-tea*.46)*pow(fresnel,.72);
    c+=mix(vec3(.19,.25,.205),reflected,.60)*droplets.z
      *(.048+.095*fresnel)*smoothstep(.026,.14,thickness);
  }
  vec3 colour=mix(encoded(c),vec3(.474,.609,.647),haze*.54);
  float edge=1.-smoothstep(.81,1.045,abs(uv.x));
  float opacity=(cascade?(.86+.09*whiteCore):.95)*(.18+.82*edge)*shallowSpill;
  if(raincourse){
    float rumble=1.-smoothstep(.39,.96,abs(uv.x));
    float roll=n(vec2(uv.x*.92,uv.y*1.48+time*1.07));
    float white=rumble*smoothstep(.10,.54,1.-normal0.y)*(.30+.61*smoothstep(.26,.83,roll));
    float staircase=smoothstep(.10,.53,uv.y)*(1.-smoothstep(3.77,5.5,uv.y));
    colour=mix(colour,vec3(.56,.694,.667)*(.77+.23*shadeValue),white*(.39+.25*staircase));
    opacity*=.13+.87*smoothstep(.02,.41,uv.y)*(1.-smoothstep(4.78,5.60,uv.y));
  }
  if(seep)opacity=lightness*mix(.42,.96,smoothstep(.016,.171,thickness))
    *(.037+.963*(1.-smoothstep(.871,1.016,abs(uv.x))));
  pixel=vec4(colour,opacity);
}
`;var materialLight=`
vec3 schlick(vec3 f0,float facing){
  float a=1.-clamp(facing,0.,1.),a2=a*a;
  return f0+(1.-f0)*a2*a2*a;
}
vec3 ggxSun(vec3 N,vec3 V,vec3 L,float roughness,vec3 f0){
  vec3 H=normalize(V+L);
  float nv=max(.028,dot(N,V)),nl=max(0.,dot(N,L)),nh=max(0.,dot(N,H));
  float a=roughness*roughness,a2=a*a;
  float q=nh*nh*(a2-1.)+1.;
  float distrib=a2/(3.141593*max(.000005,q*q));
  float v=nl*sqrt(a2+(1.-a2)*nv*nv);
  float l=nv*sqrt(a2+(1.-a2)*nl*nl);
  return schlick(f0,max(0.,dot(V,H)))*distrib*.5*nl/max(.07,v+l);
}
`,contactLight=`
float cameraDepth(vec2 p){
  return .059995/max(.000021,1.000021-texture(zBuffer,p).r);
}
vec3 viewPoint(vec2 uv,float z){
  return vec3((2.*uv-1.)*z/lens,z);
}
vec3 vp(vec2 uv){return viewPoint(uv,cameraDepth(uv));}
float occludePoint(vec2 uv,vec3 C,vec3 N,float radius){
  vec3 d=vp(uv)-C;
  float w=length(d);
  float elevation=max(.0,dot(N,d)/max(.013,w)-.097);
  return min(.88,elevation)*(1.-smoothstep(radius*.52,radius*1.40,w));
}
float contactOcclusion(vec2 p,float z,float low){
  vec3 C=viewPoint(p,z);
  vec2 dx=vec2(texel.x*1.5,0.),dy=vec2(.0,texel.y*1.5);
  vec3 L=C-vp(p-dx),R=vp(p+dx)-C,D=C-vp(p-dy),U=vp(p+dy)-C;
  vec3 tangent=abs(L.z)<abs(R.z)?L:R;
  vec3 bitangent=abs(D.z)<abs(U.z)?D:U;
  vec3 normal=cross(bitangent,tangent);
  vec3 N=normal*inversesqrt(max(1e-9,dot(normal,normal)));
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 a=vec2(.943,.332),project=lens*.5/max(.54,z);
  int dirs=low>.5?2:4;
  float average=.0,deepest=.0;
  for(int i=0;i<4;i++){
    if(i>=dirs)break;
    float ro=(.44+.16*noise),rn=.17+.09*noise;
    vec2 outer=a*project*ro,inner=a*project*rn;
    float pos=max(occludePoint(p+outer,C,N,ro),occludePoint(p+inner,C,N,rn));
    float neg=max(occludePoint(p-outer,C,N,ro),occludePoint(p-inner,C,N,rn));
    average+=pos+neg;deepest=max(deepest,max(pos,neg));
    a=mat2(.527,.849,-.849,.527)*a;
  }
  return clamp(average*.72/float(dirs)+deepest*.30,.0,.74);
}
`;var cloudFormation=`
const vec3 cloudCentres[9]=vec3[9](
  vec3(-213.,115.,847.),vec3(-186.,136.,844.),vec3(-99.,148.,894.),
  vec3(-265.,118.,779.),vec3(-102.,117.,986.),vec3(238.,121.,953.),
  vec3(260.,144.,931.),vec3(79.,130.,836.),vec3(-19.,153.,458.));
const vec3 cloudRadii[9]=vec3[9](
  vec3(93.,25.,98.),vec3(67.,36.,78.),vec3(42.,32.,58.),
  vec3(81.,32.,68.),vec3(58.,22.,72.),vec3(112.,31.,126.),
  vec3(83.,39.,89.),vec3(67.,31.,84.),vec3(67.,21.,68.));
// The same silhouettes also shade the slope, under a directional sun.
float cloudFormationAt(vec3 p){
  p.x+=time*.28;
  float field=-2.;
  for(int i=0;i<9;i++){
    vec3 v=(p-cloudCentres[i])/cloudRadii[i];
    field=max(field,1.-dot(v,v));
  }
  return field;
}
`,cloudVolume=`
uniform float lowSky;
vec2 cloudBounds(vec3 point,vec3 ray){
  point.x+=time*.28;
  vec2 hit=vec2(100000.,0.);
  for(int i=0;i<9;i++){
    vec3 radius=cloudRadii[i]*1.065;
    vec3 p=(point-cloudCentres[i])/radius,d=ray/radius;
    float a=dot(d,d),b=dot(p,d),c=dot(p,p)-1.,q=b*b-a*c;
    if(q>.0&&a>.00000001){
      vec2 interval=(-b+vec2(-1.,1.)*sqrt(q))/a;
      if(interval.y>.0)hit=vec2(min(hit.x,interval.x),max(hit.y,interval.y));
    }
  }
  return hit;
}
float vnoise(vec3 p){
  float i=floor(p.y),r=fract(p.y),s=r*r*(3.-2.*r);
  vec2 v=p.xz+i*vec2(.173,.413);
  return mix(n(v),n(v+vec2(.173,.413)),s);
}
float cloudField(vec3 p,float high){
  vec3 world=p*vec3(.0043,.018,.0041)+vec3(.131+time*.00035,.173,.42);
  world.y+=(n(world.xz*.52)-.5)*.61;
  float bulk=vnoise(world);
  float swirl=vnoise(world*vec3(2.68,1.81,2.51)+vec3(.16,.23,bulk*.14));
  float detail=high>.5?vnoise(world*vec3(6.17,3.13,5.71)+vec3(bulk*.22,.19,swirl*.14)):swirl;
  return .60*bulk+.29*swirl+.11*detail;
}
vec3 cloudSky(vec3 ray,vec3 background){
  if(openness<.15||ray.y<.005)return background;
  vec2 hit=cloudBounds(eye,ray);
  float start=max(max(.0,hit.x),(91.0-eye.y)/ray.y);
  float end=min(min(1370.0,hit.y),(161.0-eye.y)/ray.y);
  if(end<=start)return background;
  int steps=lowSky>.5?8:14;
  float lengthOfStep=(end-start)/float(steps);
  float variance=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.50;
  vec3 scattering=vec3(.0);
  float left=1.;
  for(int i=0;i<14;i++){
    if(i>=steps||left<.025)break;
    float rayLength=start+lengthOfStep*(float(i)+.52+variance*.21);
    vec3 point=eye+ray*rayLength;
    float altitude=(point.y-91.0)/(70.0);
    float form=smoothstep(.018,.255,altitude)*(1.-smoothstep(.79,.995,altitude));
    float envelope=cloudFormationAt(point);
    if(envelope<-.20)continue;
    float raw=cloudField(point,1.-lowSky);
    float fringe=smoothstep(.335,.691,raw);
    float density=smoothstep(.107,.69,envelope+(raw-.53)*1.31)*form*(.37+.63*fringe);
    if(density<.004)continue;
    float shadow=smoothstep(.12,.77,cloudFormationAt(point+sun*27.)+(raw-.59)*.36);
    float rim=1.-smoothstep(.052,.47,envelope);
    vec3 cool=vec3(.563,.674,.759),warm=vec3(.994,.987,.970);
    vec3 shade=mix(cool,warm,clamp(.30+altitude*.64+.34*rim-.31*shadow,0.,1.));
    float opacity=1.-exp(-density*lengthOfStep*.047);
    scattering+=left*opacity*shade;
    left*=1.-opacity;
  }
  vec3 sky=scattering+left*background;
  return mix(background,sky,smoothstep(.15,.96,openness)*smoothstep(.018,.049,ray.y)*.82);
}
`;var camera=`
uniform vec3 eye, forward, rightDir, upDir;
uniform vec2 lens;
uniform float openness, time, forestMood, riverAir;
const vec3 sun=vec3(.433,.797,.421);
`,light=`
uniform vec3 anchor;
vec3 lightSpace(vec3 p){
  vec3 q=p-anchor;
  vec3 east=normalize(vec3(sun.z,0.,-sun.x));
  return vec3(dot(q,east)/27., dot(q,cross(east,sun))/27., -dot(q,sun)/60.);
}
`,leaves=`
uniform sampler2D foliage,crownAlpha;
${crownClusterGLSL}
vec4 leafSurface(vec2 uv,int k){
  if(k==40)return texture(crownAlpha,crownClusterUV(uv,textureSize(crownAlpha,0).x==512));
  bool denseNeedle=(k==25||k==6)&&uv.x>1.125;
  vec2 raw=vec2(denseNeedle?uv.x-1.25:uv.x,uv.y);
  if(denseNeedle&&textureSize(crownAlpha,0).x==512){
    vec2 q=clamp(raw,vec2(.004),vec2(.996))*.5+vec2(0.,.5);
    return texture(crownAlpha,q);
  }
  vec2 at=clamp(raw,vec2(.004),vec2(.996))*.5;
  if(k==6||k==25)at.x+=.5;
  if(k==6||k==13)at.y+=.5;
  return texture(foliage,at);
}
float leafMask(vec2 uv,int k){return leafSurface(uv,k).a;}
`,textureFunctions=`
uniform sampler2D grain;
float n(vec2 p){return texture(grain,p).r;}
${canopySkyGapGLSL}
vec3 skyColor(vec3 dir){
  float facing=max(0.,dot(dir,sun));
  float blue=smoothstep(-.04,.55,dir.y);
  vec3 sky=mix(vec3(.81,.90,.96),vec3(.165,.508,.754),blue);
  vec2 p=dir.xz/(max(.016,dir.y+.042))*vec2(.014,.024)+vec2(time*.00018,0.);
  float cloud=.6*n(p)+.27*n(p*2.6+.0003*time)+.13*n(p*5.8);
  float clouds=smoothstep(.49,.664,cloud)*smoothstep(-.025,.08,dir.y);
  sky=mix(sky,vec3(1.,.99,.97)-.4*max(0.,.6-cloud),clouds*.87);
  if(openness>.018){
    // A soft lower cloud bank, shaped in angular coordinates so the
    // horizon stays legible and the clouds don't stretch into thin lines.
    vec2 q=vec2(atan(dir.x,dir.z)*.24,dir.y*.92)+vec2(.131+time*.00011,.337);
    float bulk=.59*n(q)+.27*n(q*2.7+.047*n(q*6.4)) +.15*n(q*5.9+vec2(0.,q.x*.44));
    float bias=.076*(1.-smoothstep(-.78,.43,dir.x))-.047*sin(dir.x*4.7);
    float bank=smoothstep(.485,.635,bulk+bias)*smoothstep(-.13,.066,dir.y)*(1.-smoothstep(.45,.77,dir.y));
    vec3 cloudLight=mix(vec3(.62,.724,.795),vec3(.985,.989,.967),smoothstep(.42,.693,bulk+.053*n(q*7.)));
    sky=mix(sky,cloudLight,bank*.68);
  }
  sky+=vec3(1.,.80,.48)*(.16*pow(facing,11.)+1.15*pow(facing,480.));
  vec3 canopy=mix(vec3(.66,.8,.8),vec3(.466,.589,.499),max(forestMood,riverAir*.49));
  canopy=canopySkyGap(canopy,dir.y,forestMood,clouds);
  canopy=ravineHorizon(canopy,dir.y,forestMood,riverAir,openness);
  canopy+=mix(vec3(.87,.72,.43),vec3(.93,.81,.45),forestMood)*pow(facing,9.);
  return mix(canopy,sky,openness);
}
`,skyVertex=`#version 300 es
precision highp float;
out vec2 xy;
void main(){
  xy=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;
  gl_Position=vec4(xy,1.,1.);
}`,skyFragment=`#version 300 es
precision highp float;
in vec2 xy;
out vec4 pixel;
${camera}${textureFunctions}${cloudFormation}${cloudVolume}${summitAtmosphere}${summitSkyColorGLSL}
void main(){
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  vec3 atmosphere=mix(vec3(.680,.851,.926),vec3(.062,.448,.677),smoothstep(-.059,.45,ray.y));
  atmosphere+=vec3(.36,.288,.159)*pow(max(0.,dot(ray,sun)),14.);
  vec3 sky=cloudSky(ray,summitSkyColor(mix(skyColor(ray),atmosphere,smoothstep(.29,.95,openness)*.63),ray,openness));
  pixel=vec4(ridgeClouds(sky,ray,2280.),1.);
}`;function vertex(depth=!1){return`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 norm;
layout(location=2) in vec4 props;
${camera}${light}
out vec3 world,normal;
out vec2 uv;
out float lightness;
flat out int kind;
${leafMotionGLSL}
void main(){
  uv=props.zw;kind=int(props.x+.5);
  normal=norm;lightness=props.y;
  vec3 p=position;
  if(kind==6||kind==5||kind==13||kind==19||kind==25||kind==40||kind==49){
    float size=kind==40?.51:kind==49?.19:kind==25?.72:.92;
    p+=leafFlex(p,uv.y,time)*size;
  }
  if(kind==50){
    float tip=clamp((fract(uv.y*2.)*384.-8.5)/367.,0.,1.);
    // The fern tip shivers in forest air; the base stays on its stem.
    p+=leafFlex(p,tip,time)*.37;
  }
  if(kind==54||kind==58||kind==86){
    vec3 flex=leafFlex(p,uv.y,time)*(kind==86?.42:1.);
    p+=flex;
    normal=normalize(norm+vec3(flex.x*.85,flex.y*.57,flex.z*.83));
  }
  world=p;
  ${depth?"gl_Position=vec4(lightSpace(p),1.);":`
  vec3 rel=p-eye;
  float z=dot(rel,forward);
  gl_Position=vec4(dot(rel,rightDir)*lens.x,dot(rel,upDir)*lens.y,z*1.000042-.11999,z);`}
}`}var depthFragment=`#version 300 es
precision highp float;
in vec2 uv;
flat in int kind;
${leaves}
void main(){
  if(kind==4||kind==24||kind==27||kind==75)discard;
  if((kind==5||kind==6||kind==13||kind==25||kind==40)&&leafMask(uv,kind)<.53)discard;
}`,fragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
precision highp sampler2DArray;
in vec3 world,normal;
in vec2 uv;
in float lightness;
flat in int kind;
out vec4 pixel;
uniform sampler2DShadow shade;
uniform sampler2D lettering;
uniform float shadowStep, garden, coverageAA, farPreview;
uniform vec2 detailFade;
uniform sampler2DArray surfaceColor,surfaceRelief;
uniform sampler2D probeMap,mossMicro,canopyMap,leafAtlas,cuticleMap;
uniform float materialMix, fineTier, probeMix,canopyAvailable,leafInk,surfaceDetail,bakedMoss,cuticleMix,humusMix,barkMix;
${camera}${light}${leaves}${needlePigmentGLSL}${cedarNeedleGLSL}${cardGlareGLSL}${textureFunctions}${cloudFormation}${materialLight}${summitAtmosphere}${diffuseGLSL}${groundContactGLSL}${forestTreadGLSL}${ravineGlazeGLSL}${hiryuWallMaterialGLSL}${sevenLoamGLSL}${sevenStoneGLSL}${trunkMossColonyGLSL}

${grovePenumbraGLSL}
${cedarBarkGLSL}
${boughSkinGLSL}
${mossFiberGLSL}
${layeredAirGLSL}
${ravineAirDepthGLSL}
${distantForestSilhouetteGLSL}
${entryDeckRainGLSL}
${satsukiDeckGLSL}
${groveLeafGLSL}
${pebbleContactGLSL}
${entryWetRockGLSL}
${scrambleWashGLSL}
${mossTreadGLSL}${rainTrackGLSL}${rillGraniteGLSL}
${trailEarthGLSL}${humusDetailGLSL}${barkDetailGLSL}${mossFeltGLSL}${rootFinishGLSL}
${rootSkinGLSL}
${fordFinishGLSL}
${fordStepGLSL}
${glassInterior}
float visibleSun(vec3 p,vec3 normal,float soft){
  vec3 q=lightSpace(p+normal*.037)*.5+.5;
  float weight=1.-smoothstep(.402,.495,max(abs(q.x-.5),abs(q.y-.5)));
  if(weight<.01)return .35;
  q.z-=.00036;
  float tight=shadowStep*(.65+.47*smoothstep(4.,18.,length(p-eye)));
  // Same four to eight taps as before. Reuse the existing cross/ring
  // to average canopy gaps over a physical, world-space penumbra.
  float wide=mix(tight,.00490,soft*.88);
  vec2 d=vec2(tight,0.),e=vec2(wide,0.);
  float v=.25*(texture(shade,q+vec3(e.xy,0.))+texture(shade,q-vec3(e.xy,0.))
               +texture(shade,q+vec3(d.yx,0.))+texture(shade,q-vec3(d.yx,0.)));
  if(fineTier>.5&&v>.045&&v<.955){
    float rim=mix(tight,wide,.83);
    vec2 a=vec2(.73,.42)*rim,b=vec2(-.41,.84)*rim;
    v=mix(v,.25*(texture(shade,q+vec3(a,0.))+texture(shade,q-vec3(a,0.))
                +texture(shade,q+vec3(b,0.))+texture(shade,q-vec3(b,0.))),.56);
  }
  return mix(.35,v,weight);
}
${sceneLight}
vec3 tone(vec3 c){
  c=max(c,vec3(0.));
  return sqrt(c*(1.+.23*c)/(1.+c));
}
vec3 probe(vec3 ray,float lod) {
  vec2 uv=vec2(atan(ray.x,ray.z)/6.2831853+.5,acos(clamp(ray.y,-1.,1.))/3.14159265);
  vec3 logLight=textureLod(probeMap,uv,lod).rgb;
  return exp2(logLight*4.)-1.;
}
vec3 forestFill(vec3 N){
  // Cosine hemisphere sums of the licensed linear light probe, six axes.
  vec3 w=N*N;
  vec3 x=mix(vec3(.484,.5472,.432),vec3(.7858,.8615,.6536),step(0.,N.x));
  vec3 y=mix(vec3(.2417,.2756,.239),vec3(1.1364,1.2524,1.0055),step(0.,N.y));
  vec3 z=mix(vec3(.3919,.4365,.3097),vec3(.6469,.7234,.5194),step(0.,N.z));
  return (w.x*x+w.y*y+w.z*z)*vec3(.563,.596,.822);
}
struct Surface {
  vec3 tint;
  vec3 slope;
  float rough;
  float cavity;
};
vec4 mapped(sampler2DArray map,vec2 site,vec2 dx,vec2 dy,float layer){
  return textureGrad(map,vec3(site,layer),dx,dy);
}
vec2 reliefUV(vec2 st,vec2 dx,vec2 dy,float layer,vec2 ray,float facing,float amplitude,float access){
  if(amplitude<.0008)return st;
  vec2 slide=clamp(ray/max(.32,abs(facing)),vec2(-2.24),vec2(2.24))*amplitude;
  float first=mapped(surfaceRelief,st,dx,dy,layer).a;
  vec2 mid=st+slide*(first-.70);
  float second=mapped(surfaceRelief,mid,dx,dy,layer).a;
  vec2 fast=st+slide*(mix(first,second,.67)-.70);
  float texelScale=max(length(dx),length(dy));
  float enabled=step(.5,fineTier)*smoothstep(.019,.039,amplitude)*
    smoothstep(.35,1.05,length(slide)/max(.001,texelScale))*access;
  if(enabled<.071)return fast;
  // Search for the first hit along the view ray, not just the nearest
  // normal-map sample. The final linear step avoids terrace popping.
  float q=.958,previous=q-mapped(surfaceRelief,st+slide*(q-.70),dx,dy,layer).a;
  for(int i=0;i<5;i++){
    float h=q-.103;
    float under=h-mapped(surfaceRelief,st+slide*(h-.70),dx,dy,layer).a;
    if(under<=0.||i==4){
      float w=clamp(previous/max(1e-4,previous-under),0.,1.);
      return mix(fast,st+slide*(mix(q,h,w)-.70),enabled);
    }
    previous=under;q=h;
  }
  return fast;
}
float cavityProbe(vec2 st,vec2 dx,vec2 dy,float layer,vec2 sunDir,float amplitude,float access){
  if(amplitude<.014||access<.43)return 1.;
  vec2 along=normalize(sunDir+vec2(1.e-5))*(.014+.019*min(1.,amplitude*20.));
  float a=mapped(surfaceRelief,st,dx,dy,layer).a;
  float upstream=mapped(surfaceRelief,st+along,dx,dy,layer).a;
  float occlusion=smoothstep(.029,.271,upstream-a);
  return 1.-occlusion*access*.48*smoothstep(.013,.042,amplitude);
}
Surface sampledSurface(vec3 p,vec3 w,vec3 dx,vec3 dy,float layer,vec3 ray,float amplitude){
  Surface mat=Surface(vec3(0.),vec3(0.),0.,1.);
  // Only the dominant projection can justify a deeper height search.
  // Lesser axes retain the inexpensive continuous estimate at seams.
  if(w.x>.065){
    float access=smoothstep(.31,.81,w.x);
    vec2 st=reliefUV(p.zy+vec2(.16,.38),dx.zy,dy.zy,layer,ray.zy,ray.x,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.zy,dy.zy,layer).rgb*w.x;
    vec3 d=mapped(surfaceRelief,st,dx.zy,dy.zy,layer).rgb;
    mat.slope+=vec3(0.,-.5+d.g,.5-d.r)*w.x;
    mat.rough+=d.b*w.x;
    mat.cavity-=(1.-cavityProbe(st,dx.zy,dy.zy,layer,sun.zy,amplitude,access))*w.x;
  }
  if(w.y>.065){
    float access=smoothstep(.31,.81,w.y);
    vec2 st=reliefUV(p.xz+vec2(.45,.17),dx.xz,dy.xz,layer,ray.xz,ray.y,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.xz,dy.xz,layer).rgb*w.y;
    vec3 d=mapped(surfaceRelief,st,dx.xz,dy.xz,layer).rgb;
    mat.slope+=vec3(.5-d.r,0.,-.5+d.g)*w.y;
    mat.rough+=d.b*w.y;
    mat.cavity-=(1.-cavityProbe(st,dx.xz,dy.xz,layer,sun.xz,amplitude,access))*w.y;
  }
  if(w.z>.065){
    float access=smoothstep(.31,.81,w.z);
    vec2 st=reliefUV(p.xy+vec2(.75,.62),dx.xy,dy.xy,layer,ray.xy,ray.z,amplitude,access);
    mat.tint+=mapped(surfaceColor,st,dx.xy,dy.xy,layer).rgb*w.z;
    vec3 d=mapped(surfaceRelief,st,dx.xy,dy.xy,layer).rgb;
    mat.slope+=vec3(.5-d.r,-.5+d.g,0.)*w.z;
    mat.rough+=d.b*w.z;
    mat.cavity-=(1.-cavityProbe(st,dx.xy,dy.xy,layer,sun.xy,amplitude,access))*w.z;
  }
  return mat;
}
vec3 mountains(vec3 p,vec3 N,vec3 dir,float dist){
  vec2 at=vec2(p.x+p.z*.52,p.y+p.z*.74)*.002;
  vec3 aw=abs(N);aw/=dot(aw,vec3(1.));
  float cover=dot(aw,vec3(n(p.zy*.038),n(p.xz*.038),n(p.xy*.038)));
  float erosion=n(vec2(p.x*.013+p.z*.019,p.y*.0036-p.z*.0036));
  float edge=1.-smoothstep(145.,695.,dist);
  float seedling=n(p.xz*.39+vec2(.051*cover,.063*erosion));
  float canopy=.57*n(p.xz*.132+.07*erosion)+.43*n(p.zy*.137);
  float forest=.44*n(at)+.30*cover+.25*n(at*22.)+.18*erosion-.071;
  float rock=smoothstep(.54,.91,1.-N.y)*smoothstep(.47,.752,n(at*.33));
  vec3 stem=mix(vec3(.018,.086,.066),vec3(.307,.424,.178),
    smoothstep(.13,.9,forest+(canopy-.49)*.43*edge));
  vec3 base=stem*mix(1.,.66+.49*smoothstep(.27,.78,canopy)*(.68+.39*seedling),edge);
  base=mix(base,vec3(.361,.390,.333),rock*.77);
  float elevation=clamp((p.y+81.)*.006,0.,1.);
  float lit=dot(N,normalize(vec3(.72,.54,-.43)));
  float horizonGlow=smoothstep(.09,.56,elevation);
  vec3 fill=mix(vec3(.037,.099,.112),vec3(.100,.196,.233),horizonGlow);
  vec3 val=mix(fill,base,(.59+.31*elevation)*(.87+.14*forest));
  // Soft cloud shadows break up whole valleys independently of height.
  vec3 projected=p+sun*max(0.,(122.-p.y)/sun.y);
  float coverLight=1.-smoothstep(.11,.59,cloudFormationAt(projected));
  val*=(.51+.25*elevation+1.07*max(.0,lit-.042)*(.55+.45*coverLight))*(.87+.20*erosion);
  float aerial=1.-exp(-dist*.00086);
  float humidity=exp(-abs(p.y+14.-17.*(erosion-.42))*.020);
  float pooled=(1.-exp(-dist*.00156))*humidity;
  float breaks=smoothstep(.34,.66,.62*n(p.xz*.0057+vec2(time*.00016,.034))+.38*n(at*.53+.045*erosion));
  vec3 humid=vec3(.400,.565,.658);
  val=mix(val,humid,pooled*(.19+.30*breaks));
  vec3 blue=vec3(.534,.689,.872);
  return mix(val,blue,min(.92,aerial*(.94+.14*smoothstep(-.26,.09,dir.y))));
}
uniform sampler2D valleyLand;
uniform float valleyMix;
${valleyLandGLSL}
${ridgeLightGLSL}
${summitAirGLSL}
${summitReliefGLSL}
${summitNearBounceGLSL}
${summitStoneGLSL}
${summitSideGraniteGLSL}
${crownReliefGLSL}
${summitCrownTissueGLSL}
${crownMosaicGLSL}
${summitInterlockGLSL}
${summitClearGLSL}
// Regional relief from resampled elevation points. Triplanar shading
// leaves the lower, green Anbo valley distinct from the blue high crests.
vec3 taikoiwaTerrain(vec3 p,vec3 N,vec3 dir,float dist){
  vec3 w=pow(abs(N),vec3(2.1));w/=max(dot(w,vec3(1.)),.001);
  vec3 slope=N;
  float hill=dot(w,vec3(n(p.zy*.018+.21),n(p.xz*.017+.11),n(p.xy*.025+.38)));
  float forestPatch=dot(w,vec3(n(p.zy*.067+.512),n(p.xz*.071+.124),n(p.xy*.068+.666)));
  float crown=dot(w,vec3(n(p.zy*.321+.36),n(p.xz*.375+.57),n(p.xy*.331+.18)));
  float textureFade=1.-smoothstep(110.,620.,dist);
  float micro=dot(w,vec3(n(p.zy*.71),n(p.xz*.77),n(p.xy*.75)));
  float vegetation=smoothstep(.14,.85,hill*.43+forestPatch*.57);
  float contour=smoothstep(.40,.90,(1.-N.y)+.16*forestPatch);
  float altitude=kind==46?uv.x:(1050.+(p.y-69.6)/.19075)*.0005;
  float aboveTree=smoothstep(.723,.962,altitude+.056*(forestPatch-.5));
  float canopyDetail=0.,nearCrown=0.,nearRidge=0.;vec4 canopyShape=vec4(.5);
  float interlock=kind==46?canopyReliefStrength(dist,aboveTree,vegetation):0.;
  if(canopyAvailable>.5&&dist<730.&&aboveTree<.91){
    vec2 warp=vec2(hill+forestPatch*.4,forestPatch-hill*.28)*.21;
    mat2 turn=mat2(.83,.55,-.55,.83);
    float terrainRadius=length(p.xz-vec2(0.,552.));
    float standScale=kind==46?mix(.043,.0246,smoothstep(64.,240.,terrainRadius)):crownSurfaceScale(dist);
    vec2 at=turn*(p.xz*standScale)+warp;
    vec4 upper=texture(canopyMap,at);
    vec2 topGrad=transpose(turn)*(upper.gb-.5);
    if(dist<522.){
      // The two stands only overlap over a well feathered boundary. Carry
      // their normals through the same rotated and scaled texture frames.
      float group=smoothstep(.27,.73,.68*forestPatch+.32*hill);
      mat2 twist=mat2(.53,-.849,.849,.53);
      float scale=kind==46?mix(.019,.039,group):(standScale*mix(.79,1.43,group));
      vec2 branch=twist*(p.xz*scale)+vec2(.48,.31)+warp.yx;
      vec4 lower=texture(canopyMap,branch);
      float mixLeaves=(1.-smoothstep(345.,522.,dist))*(.22+.46*group);
      mixLeaves=interlockWeight(upper.r,lower.r,mixLeaves,interlock*.94);
      upper=mix(upper,lower,mixLeaves);
      topGrad=mix(topGrad,transpose(twist)*(lower.gb-.5)*(scale/standScale),mixLeaves);
    }
    vec4 crowns=upper;
    vec3 spread=vec3(topGrad.x,0.,topGrad.y)*w.y;
    if(w.y<.96){
      mat2 across=mat2(.59,.81,-.81,.59);
      mat2 along=mat2(.72,-.69,.69,.72);
      float crossScale=kind==48?standScale:.043;
      vec4 a=texture(canopyMap,across*(p.zy*crossScale)+warp.yx+vec2(.37,.12));
      vec4 b=texture(canopyMap,along*(p.xy*crossScale*1.093)-warp+vec2(.18,.67));
      crowns=upper*w.y+a*w.x+b*w.z;
      vec2 dx=transpose(across)*(a.gb-.5),dz=transpose(along)*(b.gb-.5);
      spread+=vec3(0.,dx.y,dx.x)*w.x+vec3(dz.x,dz.y,0.)*w.z;
    }
    spread-=dot(spread,N)*N;
    canopyShape=crowns;
    canopyDetail=kind==46?crownReliefWeight(dist,aboveTree,vegetation):0.;
    nearCrown=kind==48?nearCrownTissue(dist,aboveTree):0.;
    nearRidge=kind==46?nearRidgeTissue(dist,aboveTree,vegetation):0.;
    N=normalize(N-spread*textureFade*(1.-aboveTree)*(1.05+1.04*canopyDetail+nearCrown*.62+nearRidge*.34+interlock*1.76));
    crown=mix(crown,crowns.a*.76+crowns.r*.24,textureFade);
    micro=mix(micro,crowns.r,textureFade*.94);
  }
  float canopy=vegetation*.60+.18+(crown-.49)*textureFade*.72;
  vec3 forest=mix(vec3(.043,.129,.092),vec3(.292,.418,.177),canopy);
  float reach=smoothstep(.22,.67,.46*forestPatch+.36*hill+.18*micro);
  float vernal=.34*smoothstep(.35,.68,reach)*(1.-aboveTree)*slope.y;
  forest=mix(forest,forest*vec3(1.26,1.03,.70),vernal);
  float canopyEdges=smoothstep(.55,.81,crown)*smoothstep(.39,.62,micro)*textureFade;
  forest*=.96+.19*canopyEdges;
  vec3 trees=mix(forest,vec3(.058,.154,.129),.25*(1.-vegetation));
  float scrub=clamp(.29*contour+.74*aboveTree*vegetation,0.,.89);
  trees=mix(trees,vec3(.345,.413,.250)*(.8+.36*forestPatch),scrub*.69);
  float mantle=smoothstep(.76,.976,(1.-slope.y))*smoothstep(.52,.85,forestPatch+.13*aboveTree);
  trees=mix(trees,vec3(.446,.437,.357)*(.81+.36*crown),mantle*.70);
  trees*=1.+(micro-.52)*textureFade*.66;
  if(kind==48){
    float shoulder=clamp(uv.x,0.,1.);
    trees*=crownRimTone(shoulder);
    trees*=.96+.086*(lightness-.82);
    float specific=(1.-smoothstep(73.,245.,dist))*(1.-aboveTree);
    float age=.60*smoothstep(.03,.94,uv.y)+.40*forestPatch;
    vec3 cultivar=mix(vec3(.77,.90,.955),vec3(1.17,1.13,.883),age);
    float crownFoot=mix(.73,1.14,smoothstep(.05,.87,shoulder));
    trees*=mix(vec3(1.),cultivar*crownFoot,specific*.71);
  }
  // A single directional source separates the spine from its leeward
  // fold; low cloud spots modulate it without painting false contours.
  vec3 slopeSun=normalize(vec3(.73,.36,.57));
  float strike=max(0.,dot(N,slopeSun));
  vec3 layer=mix(vec3(.39,.51,.665),vec3(1.67,1.52,1.205),pow(strike,.96));
  float cloud=cloudFormationAt(p+sun*max(0.,(142.-p.y)/sun.y));
  float cloudShade=smoothstep(-.014,.58,cloud);
  vec3 cloudLight=mix(vec3(1.029,1.01,.968),vec3(.59,.78,.92),cloudShade*.83);
  trees*=layer*cloudLight;
  // Larger wet/dry stands blend across the photogrammetric relief
  // without replacing real folds with regular procedural texture.
  float sheltered=smoothstep(.18,.69,(1.-slope.y)*.47+hill*.38+forestPatch*.15);
  float coolStand=sheltered*smoothstep(.38,.71,hill*.67+forestPatch*.33);
  float warmStand=(1.-sheltered)*smoothstep(.37,.71,vegetation)*pow(strike,.68);
  trees*=mix(vec3(1.),vec3(.78,.91,1.11),coolStand*.62);
  trees*=mix(vec3(1.),vec3(1.17,1.09,.84),warmStand*.65);
  // The cloud-free observation contributes native variations in canopy
  // and mineral exposure. Scale out the photographed lighting, then
  // light the actual DEM here, leaving no seam at the scan perimeter.
  float scan=0.,reliefLight=1.,openAnbo=0.;
  if(valleyMix>.01&&dist>42.){
    vec2 uvLand=valleyLandUV(p.xz);
    float margin=min(min(uvLand.x,uvLand.y),min(1.-uvLand.x,1.-uvLand.y));
    scan=smoothstep(.001,.155,margin)*smoothstep(44.,114.,dist)*valleyMix;
    if(scan>.004){
      vec4 observation=texture(valleyLand,uvLand);
      vec3 tileLand=observation.rgb;
      // Atlas alpha stores elevation-ray transmittance, not opacity.
      // Deep topographic shade changes colors even where mean albedo
      // would otherwise show the same bright forest on both sides.
      float sunVisibility=smoothstep(.07,.96,observation.a);
      reliefLight=mix(1.,sunVisibility,scan*.68);
      float lumaShift=smoothstep(.085,.62,tileLand.r);
      // Rare bright sites in the reserved blue range belong to the
      // observed open river corridor, not to bare rock on other slopes.
      openAnbo=smoothstep(.658,.919,tileLand.b)*scan;
      float realMineral=smoothstep(.24,.82,min(.79,tileLand.b/.617))*(1.-.34*tileLand.g);
      float conifers=smoothstep(.48,.92,tileLand.g);
      vec3 realTone=mix(vec3(.57,.70,.83),vec3(1.39,1.36,1.10),lumaShift);
      realTone=mix(realTone,realTone*vec3(.78,.95,.87),conifers*.64);
      trees*=mix(vec3(1.),realTone,scan*.79);
      trees=mix(trees,vec3(.398,.384,.308)*layer,scan*realMineral*.61);
    }
  }
  // Broken cloud cover directs the eye: short warm slopes, shaded
  // sides in cooler diffuse air, and a low far silhouette beyond both.
  float window=ridgeWindow(p,dist);
  float lateral=smoothstep(.10,.72,strike);
  float ridgeBreak=window*(.27+.73*lateral)*(.64+.36*hill);
  // Diffuse skylight is still present on the dark side. A warm shaft
  // extends across the entire illuminated flank, but can only hit what
  // the elevation-ray bake says is visible from the light.
  float incident=ridgeBreak*reliefLight;
  float diffuse=smoothstep(.08,.67,slope.y);
  float inShade=1.-smoothstep(.25,.81,reliefLight*.69+lateral*.31);
  vec3 fill=mix(vec3(.016,.026,.036),vec3(.039,.061,.069),diffuse)*inShade;
  float sunvein=smoothstep(.31,.70,incident)*(.83+.17*forestPatch);
  trees=trees*mix(vec3(.92,.955,1.006),vec3(1.53,1.33,1.06),incident)
      *mix(vec3(.76,.87,.986),vec3(1.),reliefLight)*(.76+.24*reliefLight)+fill;
  trees+=vec3(.139,.105,.052)*sunvein;
  float canopySpark=textureFade*ridgeBreak*(smoothstep(.36,.76,crown)*.18);
  trees+=vec3(.059,.067,.025)*canopySpark;
  // Small sun gaps move across whole stands, while canopy texture follows
  // the actual relief in three axes. This keeps opposite slopes distinct
  // instead of spreading the same dark green paint down both banks.
  vec2 slopeTile=p.xz*vec2(.0152,.0137)+vec2(.051*p.y,-.039*p.y);
  float standPatch=.70*n(slopeTile)+.30*n(slopeTile*.54+vec2(.17,.56));
  float midSlope=smoothstep(68.,180.,dist)*(1.-smoothstep(487.,1110.,dist));
  float openPocket=smoothstep(.32,.72,standPatch+.17*strike-.13*cloudShade);
  float sunStand=midSlope*(1.-aboveTree)*openPocket*(.29+.71*lateral)
       *(.56+.44*reliefLight);
  vec3 leafTint=mix(vec3(.855,.966,1.091),vec3(1.308,1.199,.929),openPocket);
  trees*=mix(vec3(1.),leafTint,midSlope*(1.-aboveTree)*.66);
  trees+=vec3(.059,.057,.024)*sunStand*(.42+.58*canopy);
  // Original modelled leaf-crown recesses remain discernible across
  // the middle slopes. No extra trees, no height-map or river change.
  trees*=crownRelief(canopyShape,canopyDetail*(1.-openAnbo),strike);
  trees*=interlockedCanopy(canopyShape,interlock*(1.-openAnbo)*canopyAvailable,strike);
  // Close clustered crowns read as many individual leaf-scale pockets,
  // not plain green polygonal mounds. Keep the blue ridges untouched.
  trees*=canopyFoliageTissue(canopyShape,(nearCrown+nearRidge)*(1.-openAnbo),strike);
  float greenContrast=smoothstep(.17,.69,vegetation)*textureFade*(1.-aboveTree);
  trees=mix(trees,trees*vec3(.88+micro*.28,.96+micro*.17,1.035-.138*micro),greenContrast*.81);
  float midAir=ridgeAirFill(dist,strike)*(1.-openAnbo)*smoothstep(490.,533.,eye.z);
  if(midAir>.002){
    float gorge=smoothstep(.18,.79,(1.-slope.y)*.46+cloudShade*.29+standPatch*.25);
    float shadedSlope=.41+.59*(1.-reliefLight);
    trees=ridgeReliefTint(trees,midAir*shadedSlope,gorge,standPatch,incident);
  }
  if(kind==48){
    float mosaic=crownMosaicWeight(kind,dist,aboveTree)*canopyAvailable*(1.-openAnbo);
    if(mosaic>.003){
      // A second, wider scale separates leafy branch clumps from the
      // tiny grain of the existing crown material. Keep projection
      // continuous across sloping sides instead of vertical stripes.
      vec2 seed=vec2(uv.y*.19,uv.y*.38);
      mat2 turn=mat2(.705,.709,-.709,.705);
      vec4 cluster=texture(canopyMap,turn*(p.xz*.117)+seed)*w.y;
      if(w.y<.98){
        cluster+=texture(canopyMap,turn*(p.zy*.121)+seed+vec2(.31,.12))*w.x;
        cluster+=texture(canopyMap,turn*(p.xy*.114)+seed+vec2(.07,.56))*w.z;
      }
      trees*=crownMosaic(cluster,canopyShape,strike,mosaic);
    }
    // Low near-canopy lobes must feel illuminated by the valley's
    // diffuse sky, even when their direct face is in deep shade.
    float bounce=summitNearBounce(dist,strike,aboveTree,openAnbo);
    float exposure=.45+.55*smoothstep(.14,.77,slope.y);
    vec3 shadeTint=mix(vec3(.017,.035,.028),vec3(.036,.065,.043),forestPatch);
    trees+=shadeTint*bounce*exposure*(.72+.28*micro);
  }
  // Clear sky fills the actual foreground woodland on the left and
  // the middle exposed slopes. Keep the dark gullies and blue ridge
  // silhouette; cloud visibility still limits every sunlit patch.
  float clearing=summitClearWindow(p,dist,slope.y,cloudShade,strike,openAnbo,aboveTree);
  if(clearing>.002){
    float opening=clearing*(.62+.38*reliefLight);
    float litCrown=smoothstep(.24,.74,.49*canopyShape.r+.31*canopyShape.a+.20*micro);
    vec3 leafBounce=mix(vec3(.043,.083,.054),vec3(.116,.16,.075),litCrown);
    trees=trees*mix(vec3(1.),vec3(1.47,1.56,1.36),opening)+leafBounce*opening;
  }
  float aerial=1.-exp(-dist*.00106);
  float below=smoothstep(135.,590.,dist)*(1.-smoothstep(-49.,67.,p.y));
  float hazeRay=.85+.18*smoothstep(-.28,.14,dir.y);
  float ridgeFog=clamp(aerial*hazeRay + below*.083,0.,.92);

  if(kind==46&&lightness>0.&&abs(uv.y)<18.){
    float spine=abs(uv.y+.61*sin(.16*p.x+.23*p.z));
    float wet=lightness*(1.-smoothstep(1.70,8.65,spine));
    float pools=n(p.xz*vec2(.082,.284)+vec2(.17,.51));
    float ripples=n(p.xz*vec2(.46,.70)+vec2(time*.014,-time*.009));
    float shine=smoothstep(.37,.73,.58*pools+.42*ripples)+.17*(1.-smoothstep(1.8,4.3,spine));
    vec3 river=mix(vec3(.101,.205,.193),vec3(.516,.659,.693),clamp(shine,0.,1.));
    trees=mix(trees,river,wet*(.46+.43*shine)*(1.-ridgeFog*.44)*(1.-.84*scan));
  }
  if(kind==46&&openAnbo>.005){
    float current=n(p.xz*vec2(.35,.51)+vec2(time*.012,-time*.007));
    vec3 shallows=mix(vec3(.272,.353,.352),vec3(.702,.724,.665),smoothstep(.29,.75,current));
    trees=mix(trees,shallows,openAnbo*(.68+.14*(1.-ridgeFog)));
  }
  // The first few DEM rings blend into the outcrop below the lip.
  // On the visible steep faces of that join, stone breaks through the
  // canopy rather than stretching the forest texture down a wall.
  if(kind==46&&dist>12.&&dist<70.&&p.y<61.&&slope.y<.78&&dir.z>.11){
    float wall=(1.-smoothstep(.35,.77,slope.y))*(1.-smoothstep(40.,69.,dist))
       *smoothstep(12.,19.,dist)*(1.-smoothstep(51.,61.,p.y));
    vec2 faultPlane=vec2(p.x*.73+p.z*.35-p.y*.21,p.y+p.x*.22-p.z*.17);
    vec2 plate=faultPlane*vec2(.052,.084);
    float boulder=n(plate+vec2(.25,.65));
    float joints=n(vec2(.170,.438)*faultPlane+vec2(.26*boulder,.38*forestPatch));
    float slab=smoothstep(.26,.71,.66*boulder+.34*joints);
    float porous=smoothstep(.29,.74,.42*boulder+.58*forestPatch);
    float grooves=(1.-smoothstep(.027,.113,abs(joints-.523)))*(.52+.48*porous);
    vec3 granite=mix(vec3(.141,.158,.161),vec3(.423,.418,.371),slab);
    granite*=mix(vec3(.75,.82,.88),layer,.68)*cloudLight*(.67+.33*reliefLight);
    granite=mix(granite,granite*vec3(.53,.67,.69),grooves*.61);
    vec3 seamMoss=mix(vec3(.040,.064,.038),vec3(.179,.224,.139),porous);
    granite=mix(granite,seamMoss*(.58+.42*reliefLight),grooves*porous*.72);
    trees=mix(trees,granite,wall*(.54+.46*smoothstep(.21,.71,boulder)));
  }
  // Wet shoulders reflect neutral sky between the varied green tree
  // species. Keep the sunny face warm but lift deep greens toward the
  // blue canopy shadows visible from Taikoiwa.
  float gorgeShade=(1.-smoothstep(.25,.72,strike))*.59+.24*cloudShade;
  float forestTone=dot(trees,vec3(.214,.714,.072));
  vec3 greenCast=mix(vec3(.76,1.00,.89),vec3(.642,.886,1.045),gorgeShade);
  trees=mix(trees,forestTone*greenCast,.40+.23*gorgeShade);
  if(altitude<.0025)trees=mix(vec3(.081,.196,.251),trees,smoothstep(.0002,.0025,altitude));
  return ridgeClouds(overGorge(airThroughSummit(trees,p,dir,dist,cloudShade),dir,dist),dir,dist);
}

vec3 opaqueGroveFog(float humid,float lee,float ravineAir,float facing){
  vec3 fog=mix(mix(vec3(.477,.564,.574),vec3(.427,.561,.581),humid),vec3(.70,.819,.905),openness);
  vec3 groveAir=mix(vec3(.313,.438,.368),vec3(.414,.526,.426),1.-humid);
  fog=mix(fog,groveAir,max(forestMood*.81,riverAir*.19)*(1.-openness));
  vec3 ravineTint=mix(vec3(.411,.498,.528),vec3(.537,.56,.531),lee);
  fog=mix(fog,ravineTint,ravineAir*.39);
  fog+=pow(facing,6.)*mix(vec3(.38,.335,.173),vec3(.46,.425,.232),forestMood);
  return fog;
}

${treeLeafTissueGLSL}
${evergreenSurfaceGLSL}
${bridgeWireGLSL}
void main(){
  vec3 p=world,N=normalize(normal);
  vec3 ray=p-eye;
  float dist=length(ray);
  vec3 dir=ray/max(dist,.001);
  if(kind==46){
    pixel=vec4(taikoiwaTerrain(p,N,dir,dist),1.);
    return;
  }
  if(kind==48){
    vec3 canopyNormal=normalize(mix(vec3(0.,1.,0.),N,.34));
    pixel=vec4(taikoiwaTerrain(p,canopyNormal,dir,dist),1.);
    return;
  }
  if(kind==9){
    pixel=vec4(mountains(p,N,dir,dist),1.);
    return;
  }
  if(kind==34){
    float d=n(vec2(uv.y*3.7,time*.012));
    vec3 water=mix(vec3(.128,.265,.29),vec3(.398,.485,.484),smoothstep(.18,.80,d));
    float haze=1.-exp(-dist*.0017);
    pixel=vec4(mix(water,vec3(.433,.557,.625),haze*.60),1.);
    return;
  }
  bool underside=dot(N,dir)>0.;
  bool cutout=kind==5||kind==6||kind==13||kind==25||kind==40;
  bool leaf=cutout||kind==19||kind==49||kind==50||kind==54||kind==58||kind==86;
  float leafCoverage=1.,crownOptics=1.,fernOptics=.80,needleOptics=1.,broadleafOptics=1.;
  if(cutout){
    vec4 stamp=leafSurface(uv,kind);
    float mask=stamp.a;
    if(kind==6)crownOptics=stamp.b;
    if(kind==5)fernOptics=stamp.b;
    if(kind==25)needleOptics=stamp.b;
    if(kind==40)broadleafOptics=stamp.b;
    if(coverageAA>.5){
      float edge=clamp(fwidth(mask)*.77,.048,.147);
      leafCoverage=smoothstep(.375-edge,.375+edge,mask);
      if(leafCoverage<.026)discard;
    }else if(mask<.375)discard;
  }
  if((kind>=18&&kind<=23)||kind==28||kind==56||kind==57){
    float grainFade=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
    if(smoothstep(detailFade.x,detailFade.y,length(ray.xz))>grainFade)discard;
  }
  // In the closed forest, beyond 52 units the final mist blend is
  // exactly one. Preserve all cutout and dither coverage, but skip the
  // shadow and material work that no longer contributes to this pixel.
  if((fineTier<.5||farPreview>.5)&&dist>=52.&&openness==0.&&kind!=4&&kind!=24&&kind!=27&&kind!=75){
    float humid=1.-smoothstep(1.75,12.2,p.y-eye.y);
    float lowBank=1.-smoothstep(2.7,10.2,p.y-eye.y);
    float lee=lowBank*smoothstep(-5.4,5.1,abs(p.x-eye.x)-4.8);
    float facing=max(.0,dot(dir,sun));
    vec3 fog=distantForestFog(opaqueGroveFog(humid,lee,riverAir,facing),p,N,dist,riverAir,openness,kind,lightness);
    pixel=vec4(fog+vec3(.46,.365,.22)*pow(facing,18.)*(.046+.157),leafCoverage);
    return;
  }
  vec2 st=vec2(p.x+p.y*.59,p.z-p.y*.77);
  // On steep sculpted boulders, a blended vertex normal can select
  // an axis that is edge-on to the actual face. That projection streaks
  // moss horizontally. Correct the texture frame without flattening
  // the directional lighting of neighbouring rounded faces.
  vec3 dpdx=dFdx(p),dpdy=dFdy(p);
  vec3 faceNormal=cross(dpdx,dpdy);
  faceNormal*=inversesqrt(max(dot(faceNormal,faceNormal),1e-12));
  if(dot(faceNormal,N)<0.)faceNormal=-faceNormal;
  bool stoneFace=kind==1||kind==8||kind==10||kind==23||kind==26||
    kind==35||kind==36||kind==41||kind==52||kind==66||kind==72||kind==73||kind==76;
  float misaligned=stoneFace?(1.-smoothstep(.23,.86,dot(N,faceNormal))):0.;
  vec3 planar=mix(N,faceNormal,misaligned*.92);
  vec3 axes=planar*planar;
  axes=axes*axes;
  axes/=max(dot(axes,vec3(1.)),.001);
  vec4 tile=texture(grain,p.zy*.116)*axes.x+texture(grain,p.xz*.116)*axes.y+texture(grain,p.xy*.116)*axes.z;
  vec4 fine=texture(grain,p.zy*.63)*axes.x+texture(grain,p.xz*.63)*axes.y+texture(grain,p.xy*.63)*axes.z;
  float coarse=dot(axes,vec3(n(p.zy*.026),n(p.xz*.026),n(p.xy*.026)));
  float grove=smoothstep(244.,271.,p.z)*(1.-smoothstep(324.,391.,p.z));
  float rockGrove=max(grove,.56*forestMood);
  float breakup=.53*tile.r+.29*fine.r+.18*fine.g;
  float facing=max(.0,dot(dir,sun));
  float gloss=.0,wirePatina=0.;
  vec3 base,windowReflection=vec3(0.);
  float moss=0.,wetness=0.,rough=.74,layer=-1.,scan=.0,scale=.56,opacity=leafCoverage,graniteSeam=1.;
  float bladeRib=0.,bladeWet=0.,bladeAge=0.,leafDew=0.,seamShade=1.,leafTransmission=.52;
  float channel=kind==0?clamp(uv.y,0.,1.):kind==30?1.:0.;
  float strength=kind==0?.036:.071;
  vec3 warp=vec3(tile.r-.5,coarse-.5,tile.b-.5)*strength;
  vec3 warpX=dFdx(warp),warpY=dFdy(warp);
  vec2 du=dFdx(uv),dv=dFdy(uv);
  vec3 original=N;
  if(kind==0||kind==1||kind==8||kind==10||kind==2||kind==14||kind==20||kind==23||kind==26||kind==30||kind==31||kind==35||kind==36||kind==37||kind==38||kind==41||kind==42||kind==44||kind==47||kind==52||kind==66||kind==73||kind==76||kind==79){
    bool trunk=kind==2||kind==14||kind==31||kind==37||kind==38||kind==42||kind==44||kind==47||kind==79;
    bool trail=kind==0;
    float shoulder=(trail&&p.z>545.)?smoothstep(3.0,6.10,-uv.x)*smoothstep(546.,553.,p.z):0.;
    bool summit=kind==10||kind==23||kind==66||trail&&p.z>541.;
    float rockTongue=smoothstep(541.4,549.4,p.z+(tile.r-.5)*2.3)
      *(1.-smoothstep(2.74,5.92,abs(uv.x)+(coarse-.5)*1.27));
    if(trail)rockTongue*=1.-.94*shoulder;
    float rise=trail?smoothstep(${425}.0,443.,p.z)*(1.-smoothstep(538.,${548}.0,p.z)):0.;
    float forestTread=trail?treadAmount(p.z):0.;
    float offset=trail?treadOffset(uv.x,p.z):0.;
    float worn=abs(uv.x-offset)+(.52-.11*rise)*(tile.r-.5)+.87*(coarse-.5);
    float wear=trail?1.-smoothstep(mix(.72-.18*forestTread,.40,rise),mix(1.54-.14*forestTread,.94,rise),worn):0.;
    if(trail&&p.z>212.&&p.z<225.&&uv.x>0.){
      float spur=smoothstep(212.,215.,p.z)*(1.-smoothstep(222.,225.,p.z));
      wear=max(wear,spur*(1.-smoothstep(.24,.69,abs(uv.x-(p.z-213.)*.78))));
    }
    if(trunk){
      layer=2.;scan=.89;scale=.79;
      bool alongWood=kind==14||kind==31||kind==37||kind==42||kind==44||kind==79;
      vec2 trunkUV=alongWood?vec2(uv.x*.53,uv.y*.079):vec2((p.x+p.z*.65)*.43,p.y*.043);
      float fibre=alongWood?n(vec2(uv.x*1.93,uv.y*.055)+.034*tile.r)
        :mix(n(p.zy*vec2(.88,.059)+.028*tile.r),n(p.xy*vec2(.88,.059)+.031*tile.r),N.z*N.z);
      float split=n(trunkUV*vec2(3.8,1.6)+.019*tile.r);
      float ageRidges=n(trunkUV*vec2(2.29,.76)+.038*tile.b);
      float strips=smoothstep(.44,.57,ageRidges)*smoothstep(.26,.56,tile.r);
      float bark=.47*fibre+.32*split+.21*breakup-.16*strips;
      base=mix(vec3(.053,.035,.023),vec3(.61,.464,.35),smoothstep(.18,.78,bark));
      float root=kind==31?.085:kind==14?.113+.114*garden:.28*exp(-uv.y*.65);
      moss=smoothstep(.621,.76,.71*coarse+.29*tile.r+.30*N.y+root+.10*garden);
      if(kind==31)moss*=.48+.29*smoothstep(.43,.68,tile.r);
      if(kind==14)moss*=.58+.42*smoothstep(.15,.67,N.y+.30*coarse);
      if(kind==37){
        float silver=smoothstep(.28,.70,.57*fibre+.43*split);
        base=mix(vec3(.161,.141,.100),vec3(.593,.575,.514),silver);
        moss*=.23;
        if(p.z>557.&&p.z<564.5&&p.x<-6.){
          // Silvered high grain catches the open sky between the deep
          // twists where bark split from the weathered leader.
          float weather=n(vec2(uv.x*5.7+.095*sin(uv.y*11.),p.y*.093));
          float peel=smoothstep(.33,.76,.57*weather+.29*fibre+.14*fine.r);
          vec3 exposed=mix(vec3(.233,.191,.143),vec3(.608,.535,.421),peel);
          base=mix(base,exposed,.57);
        }
        scan=.78;
      }
      if(kind==38){
        float seams=smoothstep(.43,.69,.47*strips+.53*fibre);
        base*=.64+.27*seams;
        base=mix(base,vec3(.276,.185,.101),.32*seams*(1.-moss));
        moss*=.63+.34*smoothstep(.42,.72,.73*tile.r+.27*breakup);
        scale=.69;
      }
      if(kind==79){
        // Torsion across older hardwood makes distinct lighter bark plates.
        // Mineral-grey lichen sits near occluded crevices, not brushed on top.
        vec2 worn=trunkUV*vec2(1.47,.575)+vec2(p.z*.086+p.x*.23,.029);
        float plates=smoothstep(.38,.72,.66*n(worn)+.34*fine.r);
        float cheek=smoothstep(.58,.82,.54*fine.g+.30*tile.b+.16*coarse);
        float furrow=smoothstep(.49,.76,n(vec2(worn.x*1.85+.045*tile.r,worn.y*.75)));
        float collar=smoothstep(.44,.78,.43*plates+.36*ageRidges+.21*tile.b);
        vec3 silver=mix(vec3(.231,.195,.153),vec3(.582,.536,.445),.71*plates+.29*cheek);
        vec3 lichens=vec3(.356,.424,.341)*(.87+.23*fine.g);
        base=mix(silver,lichens,cheek*(.21+.39*collar))*(1.-furrow*.25);
        moss=smoothstep(.52,.765,.52*coarse+.25*tile.g+.12*ageRidges+.17*max(N.y,0.)
          +.12*exp(-uv.y*4.1));
      }
      if(kind==42){
        float splitRun=smoothstep(.48,.74,.64*split+.36*ageRidges);
        base*=.76+.25*splitRun;
        base=mix(base,vec3(.228,.142,.073),splitRun*.26);
        moss*=.40+.29*smoothstep(.30,.82,N.y);
        scan=.83;
      }
      if(kind==44){
        float slit=n(vec2((p.x*.81+p.z*.57)*2.04,p.y*.091)+.058*tile.r);
        float oldWood=smoothstep(.32,.72,.54*slit+.35*fibre+.11*breakup);
        base=mix(vec3(.061,.045,.036),vec3(.332,.245,.171),oldWood);
        moss*=smoothstep(.21,.68,N.y+.28*coarse)*.61;
        scan=.62;scale=1.36;
      }
      if(kind==47){
        float darkFibre=n(vec2((p.x-p.z*.447)*1.9,p.y*.064)+.042*sin(p.y*.82)+.051*tile.r);
        float checks=smoothstep(.41,.68,.51*darkFibre+.32*fibre+.17*split);
        base=mix(vec3(.061,.046,.029),vec3(.326,.247,.177),checks);
        moss*=.66+.31*smoothstep(.23,.76,N.y+.38*coarse);
        scale=1.48;scan=.62;
      }
      if(kind==14||kind==31){
        float nearbyRoot=rootFinishWeight(p.z,dist);
        if(nearbyRoot>.015){
          vec4 rootAccent=mossRootAccent(uv,tile,fine,N.y);
          base*=mix(vec3(1.),rootAccent.xyz,nearbyRoot*.56);
          moss=mix(moss,max(moss,rootAccent.a*.62),.59*nearbyRoot);
        }
      }
      float trunkMoss=trunkMossWeight(kind,p.z,uv.y,dist)*(1.-smoothstep(2.7,5.0,p.y-eye.y));
      if(trunkMoss>.003){
        vec2 furrow=vec2(p.x*.68+p.z*.73,uv.y);
        float wetStripe=n(furrow*vec2(.36,.054)+vec2(.091*tile.r,.27));
        float edge=n(furrow*vec2(1.44,.21)+vec2(.022*fine.g,.53));
        float colony=trunkMossColony(wetStripe,coarse,edge,uv.y);
        // Soft, low clumps connect the actual little tufts to the basal
        // root colonies, leaving the long red-brown bark grooves visible.
        moss=max(moss,colony*.92*trunkMoss);
        float wetFurrow=smoothstep(.40,.69,wetStripe)*(.49+.51*edge);
        base*=mix(vec3(1.),vec3(.72,.80,.75),wetFurrow*trunkMoss*.30*(1.-moss));
        float mineral=smoothstep(.54,.79,.55*fine.g+.45*edge)*(1.-smoothstep(.20,.58,moss));
        base=mix(base,vec3(.337,.363,.306),mineral*trunkMoss*.12);
      }
      moss*=1.-rockGrove*.22;
      gloss=.15-.09*moss;
      wetness=(kind==31?.39:kind==38?.43:kind==42?.42:kind==44?.61:kind==79?.39:.23)*(1.-moss);
      N=normalize(N+vec3((split-.5)*.43,(coarse-.5)*.08,(ageRidges-.5)*.46));
    }else if(summit){
      // Summit slab, not a flat pale tint: slightly darker mica bands,
      // wet fissures across weathered granite and occasional pale quartz.
      layer=0.;scan=.69;scale=1.06;
      vec2 cut=vec2(p.x*.87+p.z*.49,p.z*.87-p.x*.49);
      float stria=n(cut*vec2(.245,.037)+tile.r*.049);
      float quartz=fine.g;
      float vein=n(st*.091+tile.r*.064+fine.r*.023);
      base=mix(vec3(.203,.175,.168),vec3(.655,.591,.548),.28*stria+.43*breakup+.29*quartz);
      base*=.55+.53*smoothstep(.30,.58,stria)+.16*smoothstep(.41,.54,vein);
      moss=smoothstep(.66,.77,.67*coarse+.31*breakup)*(.70+.30*(1.-smoothstep(.36,.88,N.y)));
      vec2 ridge=cut*vec2(.196,.217);
      float fault=n(ridge*.77+tile.b*.10)+.36*n(ridge*3.84);
      float fracture=(1.-smoothstep(.015,.061,abs(fault-.685)))*smoothstep(.34,.65,coarse);
      float mica=smoothstep(.63,.91,fine.b)*(.40+.60*fine.g);
      float quartzEdge=(1.-smoothstep(.021,.068,abs(vein-.545)))*smoothstep(.44,.69,breakup);
      base=mix(base,vec3(.16,.17,.16),fracture*.62);
      float crystals=smoothstep(.64,.785,n(cut*2.78+.105*fine.g))*mica;
      float edgeChalk=smoothstep(.28,.83,abs(N.z))*(.33+.67*stria);
      base=mix(base,vec3(.828,.805,.747),quartzEdge*.31+mica*.15+crystals*.09);
      base=mix(base,vec3(.417,.403,.390),edgeChalk*.12);
      if(kind==66){
        float oxide=.57*n(cut*vec2(.091,.14)+.049*coarse)+.43*stria;
        base=mix(base*.83,vec3(.452,.369,.373),smoothstep(.41,.70,oxide)*.51);
        if(p.z<32.){
          // The river bench is cool feldspar and charcoal. Weathered
          // water routes follow the rough faces, not a single pink dome.
          float shell=smoothstep(.32,.79,.54*mica+.46*stria);
          float joint=smoothstep(.14,.71,1.-N.y)*smoothstep(.39,.73,oxide+.12*fracture);
          vec3 slate=mix(vec3(.281,.276,.310),vec3(.554,.551,.557),shell);
          base=mix(base,slate,.67-.22*moss);
          base*=1.-.25*joint;
          wetness=max(wetness,.46*joint);
        }
        moss*=.22+.57*(1.-smoothstep(.37,.81,N.y));
        wetness=max(wetness,.16+.42*fracture);
      }
      gloss=.11+.16*mica;
      wetness=max(wetness,fracture*.19);
      if((kind==10||kind==66)&&p.z>544.){
        // Freshly dried feldspar is warmer than damp grey mica. A thin
        // remaining film catches the sky only in the shallow channels.
        float chisel=n(cut*vec2(.091,.39)+vec2(.13*coarse,.025*breakup));
        float basin=smoothstep(.49,.78,.63*chisel+.37*stria);
        float stoneFold=smoothstep(.21,.68,N.y+.38*stria);
        float rainFilm=clamp(.73*fracture+.37*basin*stoneFold,0.,1.);
        float proximity=1.-smoothstep(10.,24.,dist);
        float contrastingGrain=(quartzEdge*.24+mica*.13+crystals*.11)*proximity;
        vec3 dried=base*vec3(.99,.904,.917);
        vec3 settled=dried*vec3(.72,.755,.795);
        base=mix(mix(dried,settled,rainFilm*.61),vec3(.713,.654,.623),contrastingGrain);
        wetness=max(wetness,rainFilm*.69);
        rough=mix(.81,.35,rainFilm);
        gloss+=rainFilm*.20;
        if(proximity>.001){
          float crust,whiteGrain;
          base=summitStoneBed(base,cut,original,fine,breakup,rainFilm,stria,p.z,dist,crust,whiteGrain);
          base=mix(base,vec3(.307,.363,.252),crust*.67);
          rough=min(.87,rough+.10*crust+.036*whiteGrain);
          gloss+=.065*whiteGrain*(.45+.55*rainFilm);
        }
      }
      if(trail){
        vec3 grit=mix(vec3(.114,.102,.078),vec3(.467,.409,.302),breakup);
        vec3 leafSoil=mix(grit,vec3(.179,.244,.102),coarse*.32*smoothstep(.91,3.2,abs(uv.x)));
        base=mix(leafSoil,base,rockTongue);
        moss*=rockTongue;
        gloss*=rockTongue;
        wetness*=rockTongue;
        float snagSide=snagShoulderWeight(p,dist);
        if(snagSide>.004){
          float mossSide,dampSide;
          vec3 shaped=snagSideGranite(p,N,fine,tile,coarse,mossSide,dampSide);
          base=mix(base,shaped,snagSide*.94);
          moss=max(moss,mossSide*snagSide);
          wetness=max(wetness,dampSide*snagSide);
          rough=mix(rough,.68,snagSide);
          scan=mix(scan,.54,snagSide);
        }
        layer=mix(1.,0.,step(.49,rockTongue));
        scan*=.22+.53*rockTongue;
      }

    }else{
      vec3 granite=mix(vec3(.095,.106,.11),vec3(.5,.498,.463),smoothstep(.14,.88,breakup));
      layer=(kind==26||kind==20||kind==8||kind==30||kind==35||kind==36||kind==41||kind==52||kind==73||kind==76)?0.:1.;
      scan=kind==26?.82:kind==8?.67:.79;scale=kind==8?.99:kind==30?1.87:kind==52?2.4:.56;
      if(kind==26||kind==30)granite=mix(vec3(.131,.171,.175),vec3(.71,.675,.594),smoothstep(.09,.83,breakup));
      if(kind==52){
        // Small submerged quartz and iron-stained faces. The mineral tone
        // follows the actual pebbles, not a printed gravel bed.
        float mineral=n(vec2(uv.x*.23,p.x*.47+p.z*.37));
        float brightness=smoothstep(.21,.81,.55*fine.b+.45*coarse);
        vec3 quartz=mix(vec3(.31,.329,.31),vec3(.81,.769,.657),brightness);
        vec3 oxide=mix(vec3(.29,.224,.152),vec3(.59,.419,.253),brightness);
        granite=mix(oxide,quartz,smoothstep(.32,.69,mineral));
        scan=.31;rough=.71;
      }
      if(kind==35)granite=mix(vec3(.171,.153,.125),vec3(.62,.551,.447),smoothstep(.16,.87,breakup));
      if(kind==41){
        granite=mix(vec3(.074,.101,.107),vec3(.460,.457,.399),smoothstep(.13,.9,breakup));
        granite*=.74+.28*smoothstep(.33,.77,fine.r);
        scan=.82;scale=.79;
      }
      if(kind==36||kind==73){
        float stratum=n(vec2(p.x*.127+p.z*.21,p.y*.93-p.z*.071)+vec2(.046*tile.r,.028*fine.g));
        float cleft=smoothstep(.54,.76,stratum);
        float mica=smoothstep(.53,.74,fine.b);
        granite=mix(vec3(.093,.126,.136),vec3(.487,.478,.414),.31*breakup+.59*cleft+.10*mica);
        granite*=.73+.33*smoothstep(.38,.56,coarse);
        scan=.77;scale=.93;
      }
      if(kind==76){
        // Ford granite is irregularly chipped; never draw a regular
        // horizontal joint at repeated world-space Y bands.
        float sheet=n(vec2(p.x*.37+p.z*.47,p.y*.69-p.z*.15)+vec2(.043*tile.r,.021*fine.g));
        float flake=smoothstep(.32,.75,.50*sheet+.50*breakup);
        float salts=smoothstep(.60,.89,.74*tile.b+.26*fine.r);
        vec3 g=mix(vec3(.128,.154,.146),vec3(.438,.449,.386),flake);
        granite=mix(g,vec3(.538,.531,.46),salts*.26);
        scale=.76;scan=.66;
      }
      if(trail){
        vec3 soil=mix(vec3(.128,.084,.06),vec3(.57,.405,.265),smoothstep(.18,.83,breakup));
        base=mix(granite*.84,soil,.72);
        layer=(wear>.3)?3.:4.;scan=wear>.3?.85:.76;scale=wear>.3?.83:.68;
        float wall=hiryuRockWallWeight(p,uv.x,N);
        float cliff=max(gorgeGranite(p,uv.x,N),wall*.93);
        if(cliff>.04){
          float pulse=p.y*1.96+p.z*.08+.25*sin(p.z*1.71+p.x*.93);
          float split=(1.-smoothstep(.023,.142,abs(fract(pulse)-.315)))*(.32+.68*coarse);
          vec3 g=mix(vec3(.102,.148,.149),vec3(.421,.416,.353),.58*tile.r+.42*fine.g);
          base=mix(base,g*(1.-.26*split),cliff);
          float cliffRock=cliff+.15*(coarse-.5)+.13*(tile.b-.5);
          layer=cliffRock>.42?0.:1.;scale=.82;scan=.76;
          // Neither scanned material should draw a hard contour where
          // it ends. Unify the transition with the world-space glaze.
          graniteSeam=1.-(1.-smoothstep(.018,.244,abs(cliffRock-.42)))
            *smoothstep(.08,.34,cliff)*.88;
          wetness=max(wetness,.38*cliff+.21*cliff*split);
          if(wall>.002){
            float humid,plant;
            vec3 bank=hiryuRockWall(p,tile,fine,breakup,humid,plant);
            base=mix(base,bank,.72*wall);
            wetness=max(wetness,wall*humid*.66);
            moss=max(moss,wall*plant*.48);
          }
        }
        if(forestTread>.002){
          float edge=1.-smoothstep(.64,1.65,abs(uv.x-offset));
          float ditch=smoothstep(.11,.46,abs(uv.x-offset))*(1.-smoothstep(.54,1.1,abs(uv.x-offset)));
          float soilNoise=n(p.xz*vec2(.611,.35)+vec2(.034,coarse*.24));
          float rainTrack=(1.-smoothstep(.051,.159,abs(soilNoise-.50)))*ditch*(.36+.64*coarse);
          float scar= .12+.44*smoothstep(.42,.78,.61*tile.r+.39*fine.g);
          vec3 mineral=mix(vec3(.305,.230,.178),vec3(.55,.463,.324),scar);
          vec3 humus=mix(vec3(.13,.113,.077),vec3(.292,.301,.193),scar);
          float damp=smoothstep(.23,.73,.54*tile.b+.46*soilNoise+.28*rainTrack);
          vec3 floorTint=mix(mineral,humus,damp*.86);
          base=mix(base,floorTint,forestTread*edge*(.43+.49*wear));
          wetness=max(wetness,forestTread*edge*rainTrack*.48);
          gloss+=rainTrack*.154*forestTread;
        }
        if(rise>.0){
          float erosion=.48*n(vec2(p.x*.42,p.z*.16)+fine.g*.059)+.35*fine.r+.17*coarse;
          float rut=(.73+.46*smoothstep(.24,.75,erosion))*rise*wear;
          float channel=n(vec2(p.x*.55+p.z*.142,p.z*.043+.076*tile.g));
          float rill=(1.-smoothstep(.013,.069,abs(channel-.489)))
            *smoothstep(.40,.69,.57*coarse+.43*fine.r);
          vec3 wetClay=mix(vec3(.423,.339,.259),vec3(.19,.137,.105),rill*.78);
          base=mix(base,wetClay*(.65+.67*erosion),rut*.785);
          wetness=max(wetness,rise*rill*.51);
          scan*=1.-.24*rise*wear;
        }
      }else base=granite;
      float cover=.39*tile.r+.37*coarse+.24*fine.r+.17*N.y+.055*garden;
      if(kind==8)cover-=.22;
      if(kind==20||kind==30)cover-=.19;
      if(kind==52)cover-=.34;
      if(kind==26){
        cover-=.079;
        float rill=rillGraniteBand(p,p.x-(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034)));
        // Moss creeps along the damp shoulder above the local water,
        // not onto the constantly swept submerged granite.
        if(rill>.005){
          float low=p.y-rillGraniteLevel(p.z);
          float cap=smoothstep(.065,.245,low)*smoothstep(.12,.69,N.y);
          float growth=smoothstep(.28,.72,.59*coarse+.26*tile.g+.15*fine.r);
          cover+=rill*(.20*cap*growth+.072*cap-.11*(1.-smoothstep(-.085,.11,low)));
          float damp=1.-smoothstep(.07,.41,abs(low));
          base*=mix(vec3(1.),vec3(.66,.83,.78),rill*damp*.57);
          wetness=max(wetness,rill*damp*.70);
        }
      }
      if(kind==36)cover+=.08*uv.y-.077;
      if(kind==76){
        float rain=n(vec2(p.x*.22+p.z*.35,p.y*.057)+vec2(.15,.09));
        float damp=smoothstep(.33,.73,.63*rain+.37*coarse);
        float organic=.22*damp+.18*smoothstep(.23,.91,N.y);
        base=mix(base,base*vec3(.79,.88,.82),damp*.36);
        cover+=organic-.17*smoothstep(.61,.94,uv.y);
        wetness=max(wetness,damp*.42+.18*(1.-uv.y));
      }
      if(kind==73){
        // Exposed Yakushima granite is split by a few broken, inclined
        // fractures. Avoid repeated horizontal levels like laid masonry.
        vec2 face=vec2(.31*p.x+.461*p.z,.47*p.y-.11*p.z+.13*p.x);
        float shear=n(face*vec2(.42,.38)+vec2(.2,1.07));
        float wash=n(vec2(face.x*.73+.17*shear,face.y*.30+.074*coarse));
        float shearEdge=n(face*vec2(1.28,.72)+vec2(.25*shear,.14*tile.g));
        float across=n(vec2(face.x*.93-face.y*.31,face.y*.55+.54*shear+.09*tile.r));
        float fracture=(1.-smoothstep(.019,.106,abs(shearEdge-.523)))
          *smoothstep(.39,.74,across)*smoothstep(.35,.65,shear);
        float seam=(1.-smoothstep(.022,.093,abs(across-.469)))
          *smoothstep(.33,.81,shearEdge)*smoothstep(.42,.71,wash);
        float rain=smoothstep(.35,.76,.69*wash+.22*across+.09*coarse);
        float facets=smoothstep(.18,.81,.57*shear+.31*shearEdge+.12*tile.b);
        vec3 inland=mix(vec3(.122,.154,.159),vec3(.484,.438,.370),facets);
        vec3 salt=mix(vec3(.393,.377,.335),vec3(.572,.556,.492),fine.g);
        base=mix(base,inland,.67);
        base=mix(base,salt,.27*smoothstep(.48,.83,across)*(1.-.63*rain));
        base=mix(base,base*vec3(.60,.71,.71),rain*.38);
        base*=1.-.32*fracture-.24*seam;
        cover+=.22*rain+.24*fracture+.14*seam+.26*smoothstep(.13,.80,N.y)-.285;
        wetness=max(wetness,.38*rain+.22*seam);
        rough=mix(rough,.53,.48*rain);
        scan=.62;
      }
      moss=smoothstep(.55,.677,cover)*(1.-wear);
      if((kind==0||kind==36||kind==73)&&p.z>20.&&p.z<47.){
        // On tall slabs, coherent growth follows damp cracks instead of
        // covering the whole face with equally bright moss speckles.
        float escarpment=kind==0?smoothstep(7.28,9.30,-uv.x):1.;
        float slope=(1.-smoothstep(.38,.86,N.y))*escarpment*
          smoothstep(20.,25.,p.z)*(1.-smoothstep(43.,47.,p.z));
        if(slope>.02){
          vec2 exposed=vec2(.641*p.x+.445*p.z,p.y*.53+.18*p.z);
          float slot=n(exposed*vec2(.51,.245)+vec2(.056,.591));
          float weather=n(exposed*vec2(1.940,.66)+vec2(.351,slot*.17));
          float sponge=smoothstep(.39,.78,.54*slot+.34*weather+.12*tile.b);
          float seep=smoothstep(.42,.74,.78*slot+.22*coarse);
          float green=(.20+.55*sponge)*seep;
          moss=mix(moss,green,slope*.64);
          base=mix(base,base*vec3(.74,.81,.77),slope*seep*.32);
        }
      }
      if(kind==41)moss=max(moss*.35,smoothstep(.225,.759,uv.y+(fine.r-.50)*.26)*.95);
      float byCreek=(1.-smoothstep(89.,111.,p.z))+.7*(smoothstep(123.,130.,p.z)*(1.-smoothstep(138.,146.,p.z)));
      wetness=max(wetness,clamp((.16+.84*byCreek)*smoothstep(.31,.64,tile.b+.17*(1.-original.y)),0.,1.)*(1.-moss));
      if(shoulder>.0){
        // Forest soil/cliff transition on the outside of the exposed shelf.
        float profile=smoothstep(.22,.7,.42*coarse+.24*tile.r+.34*fine.r);
        layer=1.;scale=.64;scan=.56;
        moss=max(moss,shoulder*(.33+profile*.55));
        base=mix(base,vec3(.143,.206,.102),shoulder*.48);
        wetness*=.68;
      }
      if(kind==26||kind==30||kind==52)wetness=max(wetness,(kind==30?.94:kind==52?.52:.57)*(1.-moss));
      wetness=max(wetness,rockGrove*(trail?.36:.29)*smoothstep(.23,.74,tile.b+.17*(1.-original.y))*(1.-moss));
      if(kind==36||kind==73)wetness=max(wetness,(.24+.68*(1.-uv.y))*(1.-moss));
      if(kind==41)wetness=max(wetness,(.20+.61*uv.y)*(1.-moss*.82));
      gloss+=(trail?.11:(kind==20||kind==26)?.42:.37)*(1.-moss);
      moss*=1.-channel*.81;
      wetness=max(wetness,channel*.77);
    }
    vec3 green=mix(vec3(.025,.091,.044),vec3(.51,.578,.201),
      smoothstep(.28,.88,.45*tile.r+.32*fine.r+.23*fine.g));
    vec3 wetMoss=mix(vec3(.023,.099,.063),vec3(.243,.493,.191),
      smoothstep(.24,.77,.44*tile.r+.43*fine.r+.13*fine.g));
    green=mix(green,wetMoss,rockGrove*.86);
    base=mix(base,green,moss)*(.82+.36*fine.b);
    if(dist<13.&&materialMix<.9){
      float pores=smoothstep(.42,.74,fine.b*.8+.2*fine.g);
      base*=mix(1.,.87+.28*pores,(1.-smoothstep(6.,13.,dist))*(trunk?.24:.76));
    }
    N=normalize(N+(fine.rgb-.5)*vec3(.36,.21,.39)*(1.-.59*materialMix)+(tile.rgb-.5)*.17);
  } else if(kind==33){
    // Small shadow notches between broadleaf clusters; near canopy isn't
    // painted onto the distant mountains and doesn't use flat billboards.
    float leaves=.46*n(p.xz*2.8)+.34*n(p.zy*3.37)+.20*n(p.xy*6.4);
    float cavity=smoothstep(.19,.62,leaves);
    base=mix(vec3(.036,.107,.055),vec3(.293,.428,.153),cavity*.79+.21*coarse);
    base=mix(base,vec3(.368,.426,.146),smoothstep(.55,.76,tile.r)*.34);
    float foliageTrace=.58*n(p.xz*vec2(6.1,7.6))+.42*n(p.xy*8.7);
    base*=mix(.63,1.06,smoothstep(-.50,.83,N.y))*(.79+.35*smoothstep(.33,.71,foliageTrace));
    N=normalize(N+vec3(fine.r-.5,leaves-.48,fine.g-.5)*.48);
    gloss=.035+.056*cavity;
  } else if(kind==18||kind==28||kind==43||kind==45||kind==69){
    float tiny=smoothstep(.18,.82,.45*tile.r+.33*fine.b+.22*fine.g);
    base=mix(vec3(.063,.132,.044),vec3(.41,.548,.152),tiny);
    base=mix(base,vec3(.296,.37,.087),.18*smoothstep(.39,.73,coarse));
    vec3 damp=mix(vec3(.036,.153,.088),vec3(.302,.517,.212),tiny);
    base=mix(base,damp,max(rockGrove*.78,kind==45?.88:0.));
    base*=.93+.14*fine.g;
    if(N.y<.28)base*=.72+.2*tile.r;
    gloss=.038+.065*tiny;
    if(kind==28){
      // Fibres lie on a larger colony, not opaque silhouettes of fern
      // leaves. Their olive tips subtly match the moss body behind them.
      float edge=smoothstep(.19,.96,uv.y);
      float small=smoothstep(.32,.79,.59*fine.g+.41*tile.b);
      vec3 felt=mix(vec3(.109,.202,.087),vec3(.385,.464,.192),small);
      base=mix(base,felt,.51+.21*edge)*(1.01+.12*edge);
      gloss=.031+.048*edge;rough=.82;wetness=.31;
    }
    if(kind==43)base*=mix(vec3(.79,.92,.67),vec3(.99,1.07,.96),smoothstep(.26,.81,uv.x));
    if(kind==69){
      base=mix(vec3(.074,.141,.066),vec3(.276,.379,.124),tiny)*
        (.76+.22*smoothstep(.32,.81,uv.x));
      wetness=.33;rough=.87;gloss=.035;
    }
  } else if(kind==50){
    if(dot(N,dir)>0.)N=-N;
    vec2 cell=floor(uv*2.);
    vec2 across=clamp((fract(uv*2.)*384.-8.5)/367.,0.,1.);
    vec3 mapped=leafInk>.001?texture(leafAtlas,uv).rgb:vec3(.37,.54,.49);
    mapped=mix(vec3(.37,.54,.49),mapped,leafInk);
    float breadth=1.-abs(across.x-.5)*2.;
    float mainRib=(1.-smoothstep(.012,.082,abs(across.x-.5)))*(1.-across.y*.68);
    bladeRib=clamp(.75*mainRib+.45*smoothstep(.46,.77,mapped.r),0.,1.);
    bladeAge=clamp(lightness*.83,0.,1.);
    float a=clamp(mapped.b*.82+bladeAge*.34+fine.b*.14-.15,0.,1.);
    vec3 shaded=mix(vec3(.089,.217,.103),vec3(.299,.511,.190),a);
    vec3 fresh=mix(vec3(.106,.279,.093),vec3(.449,.572,.158),a);
    shaded=mix(shaded,fresh,smoothstep(.5,1.,cell.y)*(.39+.49*cell.x));
    if(cell.x>.5&&cell.y<.5)shaded=mix(shaded,vec3(.182,.392,.133),.27*a);
    float rim=smoothstep(.78,.995,1.-breadth)*smoothstep(.48,.87,mapped.b);
    base=shaded*(.82+.26*mapped.b);
    float seam=smoothstep(.39,.65,mapped.r)*leafInk;
    base*=.87+.26*smoothstep(.38,.62,mapped.b);
    vec3 dryRib=vec3(.393,.538,.196);
    base=mix(base,dryRib,max(.28*bladeRib,.47*seam));
    base=mix(base,base*vec3(1.19,.99,.57),rim*.47);
    rough=clamp(mapped.g+.086*fine.b,.22,.79);
    bladeWet=(1.-smoothstep(.28,.57,mapped.g))*(1.-.42*bladeRib);
    wetness=.28*bladeWet+.16;
    gloss=.08+.088*bladeWet;
    float understoryShade=groveShadeLeaf(p.z,dist,bladeAge);
    base*=mix(vec3(1.),vec3(.64,.83,.94),understoryShade*(.77+.23*mapped.b));
    rough=mix(rough,.52,.38*understoryShade);
    gloss*=1.-.22*understoryShade;
    if(dist<9.&&leafInk>.05){
      // A true UV-space bump, on top of the curved, triangulated lamina.
      // Long-range leaves keep the Blender silhouette without extra taps.
      float h=mapped.r;
      float dxLeaf=texture(leafAtlas,uv+vec2(1./768.,0.)).r-h;
      float dyLeaf=texture(leafAtlas,uv+vec2(0.,1./768.)).r-h;
      vec3 T=dpdx*dv.y-dpdy*du.y,B=dpdy*du.x-dpdx*dv.x;
      float signUV=sign(du.x*dv.y-dv.x*du.y);
      vec3 t=T*signUV*inversesqrt(max(1e-12,dot(T,T)));
      vec3 b=B*signUV*inversesqrt(max(1e-12,dot(B,B)));
      float detail=(1.-smoothstep(2.8,9.,dist))*leafInk;
      N=normalize(N-(t*dxLeaf+b*dyLeaf)*detail*1.30);
    }
  } else if(kind==86){
    if(dot(N,dir)>0.)N=-N;
    float wax,age,keel;
    base=cedarNeedlePigment(uv,tile,fine,coarse,lightness,wax,age,keel);
    rough=.45+.12*(1.-wax);
    gloss=.097+.15*wax;
    wetness=.27+.29*wax;
    bladeAge=age;bladeRib=keel;leafTransmission=.29+.14*age;
  } else if(kind==54||kind==58){
    if(dot(N,dir)>0.)N=-N;
    float rib=1.-smoothstep(.014,.052,abs(uv.x-.5));
    float vein=1.-smoothstep(.022,.19,abs(fract(uv.y*10. + abs(uv.x-.5)*2.4)-.5));
    float age=clamp(.61*lightness+.23*tile.g+.16*fine.b,0.,1.);
    vec3 shade=mix(vec3(.055,.159,.081),mix(vec3(.269,.405,.179),vec3(.374,.518,.177),
                   smoothstep(.37,.72,coarse)),smoothstep(.40,.85,age));
    base=shade*(.87+.13*uv.y)+vec3(.041,.062,.013)*vein;
    base=mix(base,vec3(.363,.477,.148),rib*.63);
    if(kind==58){
      float serration=smoothstep(.30,.50,abs(uv.x-.5))*
        smoothstep(.52,.79,fine.b)*smoothstep(.14,.62,uv.y);
      base=mix(base*vec3(1.04,1.09,.81),vec3(.331,.465,.111),serration*.31);
    }
    gloss=.169;rough=(kind==58?.29:.33)+.19*breakup;wetness=.52;
    if(cuticleMix>.002&&dist<26.){
      vec2 leafUV=(vec2(kind==58?260.:4.,4.)+clamp(uv,0.,1.)*248.)/vec2(512.,256.);
      vec4 cuticle=texture(cuticleMap,leafUV);
      float degree=cuticleMix*(1.-smoothstep(16.,26.,dist));
      float cells=smoothstep(.35,.77,cuticle.b+.12*fine.r);
      float branch=smoothstep(.593,.821,cuticle.r);
      float soft=smoothstep(.28,.67,cuticle.b);
      vec3 tissue=mix(vec3(.044,.146,.066),vec3(.325,.436,.119),soft*.79+.19*age);
      tissue=mix(tissue,mix(vec3(.235,.346,.141),vec3(.427,.497,.174),age),branch*.41);
      tissue*=.836+.246*cells;
      base=mix(base,tissue,degree*.88);
      float oily=1.-smoothstep(.29,.52,cuticle.g);
      rough=mix(rough,cuticle.g+(underside?.155:.015),degree*.88);
      wetness=mix(wetness,.18+.52*oily,degree*(underside?.60:.95));
      gloss=mix(gloss,.093+.22*oily,degree*(underside?.46:.94));
      bladeAge=mix(age,soft,degree*.72);
      bladeRib=max(branch,rib*.65);
      leafTransmission=mix(leafTransmission,1.-cuticle.a,degree);
      if(dist<7.2&&fineTier>.5){
        float dxLeaf=texture(cuticleMap,leafUV+vec2(1./512.,0.)).r-cuticle.r;
        float dyLeaf=texture(cuticleMap,leafUV+vec2(0.,1./256.)).r-cuticle.r;
        vec3 T=dpdx*dv.y-dpdy*du.y,B=dpdy*du.x-dpdx*dv.x;
        float signUV=sign(du.x*dv.y-dv.x*du.y);
        vec3 t=T*signUV*inversesqrt(max(1e-12,dot(T,T))),b=B*signUV*inversesqrt(max(1e-12,dot(B,B)));
        float footprint=max(length(du),length(dv));
        float surfaceReliefScale=mix(.38,1.05,1.-smoothstep(.012,.049,footprint));
        N=normalize(N-(t*dxLeaf+b*dyLeaf)*degree*surfaceReliefScale*(1.-smoothstep(3.,7.2,dist)));
      }
    }
    // Whole-blade pigment variation survives the UV cuticle lookup.
    // Mature leaves stay deep green; the few new tips remain chartreuse.
    base*=leafMaturity(lightness,fine.b,coarse);
    bladeAge=.58*bladeAge+.42*smoothstep(.58,.91,lightness);
    if(underside){
      base=mix(base,base*vec3(.96,1.00,.85),.34);
      gloss*=.83;
    }
    if(dist<11.){
      // Keep this leaf-local: the side veins bend into the tip rather
      // than inheriting world noise streaks or UV-independent bands.
      vec2 veins=leafVeinFinish(uv,dist,fine.r);
      vec3 pale=mix(base*vec3(1.17,1.09,.81),vec3(.23,.34,.095),.32);
      base=mix(base,pale,veins.x*.55);
      base*=1.-.113*veins.y;
      bladeRib=max(bladeRib,veins.x*.63);
      rough=mix(rough,.58,veins.x*.26);
    }
    // Glassy film traces short runs along the blade, not white painted
    // dots. When the real highlight is hidden there is no apparent glow.
    if(fineTier>.5&&dist<4.3&&!underside){
      float strands=1.-smoothstep(.025,.091,abs(fract(uv.x*12.4+.26*uv.y)-.5));
      float cluster=smoothstep(.69,.83,n(vec2(uv.y*4.7+.19*fine.r,uv.x*3.6+.49)));
      leafDew=strands*cluster*(1.-smoothstep(1.2,4.3,dist))*(1.-.55*vein)*(1.-rib);
    }
  } else if(kind==74){
    if(dot(dir,N)>0.)N=-N;
    float blade=smoothstep(.10,.83,uv.y);
    float rib=(1.-smoothstep(.03,.22,abs(uv.x-.51)))*blade;
    vec3 low=mix(vec3(.039,.127,.083),vec3(.134,.311,.110),breakup);
    vec3 tip=mix(vec3(.134,.260,.095),vec3(.487,.542,.177),.58*coarse+.42*fine.r);
    base=mix(low,tip,blade*.69)*(1.+rib*.18)*(.63+.37*lightness);
    wetness=.44+.27*blade;rough=.66-.27*rib;gloss=.08+.15*blade;
  } else if(kind==51){
    float stalk=.39*coarse+.36*fine.r+.25*tile.b;
    base=mix(vec3(.059,.068,.036),vec3(.282,.244,.093),smoothstep(.27,.77,stalk));
    gloss=.07;wetness=.19;rough=.79;
  } else if(leaf){
    if(dot(N,dir)>0.)N=-N;
    float variation=.52*tile.r+.3*fine.g+.18*uv.y;
    base=mix(vec3(.052,.146,.058),vec3(.44,.65,.184),variation);
    if(kind==40){
      float lower=.38+.62*smoothstep(.04,.85,uv.y);
      base=mix(vec3(.029,.133,.057),vec3(.394,.552,.208),variation)*(.84+.16*lower);
      if(uv.x>1.125&&textureSize(crownAlpha,0).x==512){
        float depth=smoothstep(.18,.87,broadleafOptics);
        base*=mix(vec3(.66,.83,.74),vec3(.93,1.02,.92),depth);
      }
    }else if(kind==13){
      // Separate muted established foliage from a handful of young leaves.
      // Avoid the alternating neon ribbons that made cards look like cloth.
      float flush=smoothstep(.37,.79,.49*tile.r+.29*fine.b+.22*coarse);
      vec3 old=mix(vec3(.037,.127,.061),vec3(.204,.361,.137),flush);
      vec3 young=mix(vec3(.092,.225,.084),vec3(.421,.508,.173),flush);
      base=mix(old,young,smoothstep(.47,.81,coarse)*smoothstep(.15,.73,uv.y));
    }else if(kind==5){
      // A mature fern has a more subdued leathery green and an
      // irregular midrib, not repeated bright bars along the card.
      float bud=smoothstep(.33,.78,.41*tile.r+.33*fine.r+.26*coarse);
      base=mix(vec3(.042,.135,.065),vec3(.282,.434,.154),bud);
      float rachis=(1.-smoothstep(.015,.049,abs(uv.x-.5)))*(1.-.62*uv.y);
      base=mix(base,vec3(.204,.281,.096),rachis*.44);
      float tissue=smoothstep(.55,.93,fernOptics);
      base*=mix(vec3(.79,.89,.79),vec3(1.17,1.13,1.06),tissue)*(.93+.13*fine.g);
    }else if(kind==6||kind==25)base*=vec3(.73,.81,.88);
    else if(kind==19){
      float rib=(1.-smoothstep(.0,.096,abs(uv.x-.48)))*(1.-smoothstep(.15,1.,uv.y));
      base*=vec3(.83,.92,.78)*(.76+.24*tile.r+.23*fine.r+.19*rib);
    }
    else if(kind==49){
      float rib=(1.-smoothstep(.0,.063,abs(uv.x-.5)))*(1.-smoothstep(.37,1.,uv.y));
      float side=smoothstep(.05,.52,abs(uv.x-.5));
      base=mix(vec3(.041,.151,.063),vec3(.199,.513,.181),variation*.94)*(.99-.22*side);
      base=mix(base,vec3(.255,.401,.184),rib*.37);
    }else base*=.88+.24*cos(uv.y*53.+sin(uv.x*11.));
    base=mix(base,base*vec3(.78,.95,.93),rockGrove*.66);
    gloss=.085+rockGrove*.066*smoothstep(.48,.73,fine.b);
    if((kind==6||kind==25||kind==40)&&dist<38.){
      float tide=(1.-smoothstep(15.,38.,dist));
      float age=smoothstep(.16,.88,.43*tile.r+.23*coarse+.34*lightness);
      float damp=smoothstep(.22,.81,.60*fine.r+.40*tile.b);
      vec3 skin=treeLeafTissue(uv.y,age,damp,underside);
      vec3 pigment=canopyFinish(kind,skin.x,damp,underside);
      base=mix(base,base*pigment,tide*.83);
      if(kind==40){
        float tissue=smoothstep(.20,.82,broadleafOptics);
        base*=mix(vec3(.72,.78,.67),vec3(1.05,1.035,.98),tissue);
      }
      if(kind==25){
        // The 3D bake contains the optical depth of the real woody twig
        // and its curved needles. In shadow these differ naturally.
        float tissue=smoothstep(.20,.81,needleOptics);
        base*=mix(vec3(.68,.73,.63),vec3(1.04,1.035,.98),tissue);
        if(uv.x>1.125&&textureSize(crownAlpha,0).x==512)
          base*=mix(vec3(.83,.95,.82),vec3(.99,1.03,.95),tissue);
      }
      if(kind==6){
        if(uv.x>1.125&&textureSize(crownAlpha,0).x==512)base*=mix(vec3(.78,.93,.83),vec3(.96,1.03,.92),smoothstep(.22,.87,crownOptics));
        float cut=(1.-smoothstep(7.,22.,dist))*smoothstep(.24,.74,1.-crownOptics);
        base=mix(base,base*vec3(.74,.89,.78),cut*.44);
      }
      gloss=mix(gloss,skin.z,tide);
      if(kind==6)gloss*=1.-.37*(1.-smoothstep(7.,22.,dist))*smoothstep(.24,.74,1.-crownOptics);
      wetness=mix(wetness,.17+.31*damp,tide*.56);
      rough=mix(rough,skin.y,tide);
      bladeAge=skin.x*tide;
    }
  } else if(kind==27){
    float fray=texture(grain,vec2(uv.x*1.3+uv.y*.27,uv.y*1.4-time*.38)).r;
    opacity=(1.-smoothstep(.31,1.,abs(uv.x)))*smoothstep(.28,.58,fray)*uv.y*(1.-uv.y)*1.76;
    base=vec3(.746,.795,.774);
  } else if(kind==4||kind==24||kind==75) {
    bool cascade=kind==24&&p.z<61.;
    bool ford=kind==24&&!cascade;
    vec2 at=ford?vec2(uv.x*.21,uv.y*.32):cascade?vec2(uv.x*.47,uv.y*.38):p.xz*vec2(.14,.26);
    float speed=ford?-.27:cascade?.58:.178;
    vec4 flow=texture(grain,at+vec2(.041*time,speed*time));
    vec4 wake=texture(grain,at*vec2(.56,1.55)+vec2(-time*.023,speed*1.45*time));
    float current=n(at*vec2(3.6,.52)+vec2(.02*time,(speed*1.31)*time));
    float gravel=texture(grain,st*.74+flow.b*.022).r;
    float eddy=n(st*.057+vec2(.0,.017*time));
    float whitewater=cascade?.104:ford?-.022:-.03;
    float foam=smoothstep(.573,.715,.31*flow.r+.19*wake.r+.24*current+.26*eddy+.04*abs(uv.x)+whitewater);
    N=normalize(original+vec3((flow.r-.5)*.85,0.,(wake.r-.5)*.74));
    float glint=.025+.975*pow(1.-clamp(dot(-dir,N),.0,1.),4.35);
    opacity=clamp(.274+glint*.62+foam*.43+(cascade?.25:.0),.18,.97);
    opacity*=mix(1.,.065,smoothstep(.76,1.04,abs(uv.x)));
    if(kind==75)opacity*=lightness*.65;
    vec3 shallows=mix(vec3(.043,.175,.16),vec3(.225,.378,.326),gravel);
    vec3 rayReflection=reflect(dir,N);
    vec3 reflected=skyColor(rayReflection)*.69+vec3(.028,.047,.07);
    if(probeMix>.01)reflected=mix(reflected,tone(probe(rayReflection,cascade?2.74:1.73))*.73,probeMix*.82);
    vec3 wet=mix(shallows,reflected,.05+min(.91,glint*.81+current*.093));
    wet+=vec3(.18,.27,.32)*smoothstep(.56,.7,current)*glint*.32;
    wet=mix(wet,vec3(.90,.934,.921),(cascade?.97:.85)*foam);
    wet+=.75*vec3(.69,.84,1.)*pow(max(0.,dot(reflect(dir,N),sun)),35.);
    base=wet;gloss=.24;
  } else if(kind==81){
    float linear=n(vec2(uv.x*5.2+.14*uv.y,uv.y*.69));
    float resin=n(vec2(uv.x*14.2+.35*linear,uv.y*1.17));
    float side=smoothstep(.02,.76,original.y);
    float crack=(1.-smoothstep(.031,.096,abs(linear-.477)))
      *smoothstep(.47,.77,.53*resin+.47*tile.r);
    float joinAxis=uv.y-.145*cos(6.283185*uv.x)-.04*sin(6.283185*uv.x);
    float joint=(1.-smoothstep(.008,.031,abs(fract(.25*joinAxis+.5)-.5)*4.))
      *smoothstep(.24,.80,.64*fine.r+.36*tile.b);
    vec3 wood=mix(vec3(.181,.132,.091),vec3(.514,.429,.332),.50*linear+.34*tile.b+.16*fine.r);
    float wet=smoothstep(.29,.72,.53*resin+.29*coarse+.18*(1.-side));
    base=mix(wood,wood*vec3(.55,.65,.65),wet*.62);
    base=mix(base,vec3(.498,.453,.351),side*smoothstep(.41,.77,.54*tile.r+.46*linear)*.22);
    base*=1.-.32*crack-.33*joint;
    rough=mix(.76,.40,wet);
    wetness=max(wetness,.64*wet);
    gloss=.082+.097*wet;
    layer=5.;scale=.87;scan=.27;
  } else if(kind==80){
    // Real side faces use end-grain coordinates from each cambered plank.
    // Curved growth rings are visible at the edge, not painted across
    // the tread or restarted on individual triangles of the same cap.
    float board=floor(p.z*4.+.51);
    float seed=fract(sin(board*8.482+.95)*3874.521);
    vec2 ring=vec2((uv.x-.42+(seed-.5)*.65)*1.43,uv.y+.31+.59*seed);
    float run=length(ring*vec2(1.27,.76))*11.+.76*tile.r+.31*coarse;
    float calm=1.-smoothstep(.21,.66,fwidth(run));
    float knot=smoothstep(.63,.854,fract(run))*(1.-smoothstep(.875,.98,fract(run)));
    float weather=smoothstep(.51,.81,.64*coarse+.36*fine.r);
    vec3 pale=mix(vec3(.261,.183,.114),vec3(.57,.459,.325),.32+.66*tile.b);
    vec3 bark=mix(vec3(.126,.086,.059),vec3(.314,.258,.189),.67*weather+.15);
    base=mix(pale,bark,.13+.41*weather+.45*knot*calm);
    base*=.75+.24*smoothstep(.02,.79,uv.y);
    rough=.65+.22*weather;wetness=.34+.36*(1.-calm*knot);gloss=.095+.045*fine.g;
  } else if(kind==77){
    if(dot(N,dir)>0.)N=-N;
    // Stony soil caught between exposed roots is matte, unlike the wet bark.
    float grains=smoothstep(.36,.775,.41*fine.g+.37*tile.r+.22*breakup);
    float aggregate=smoothstep(.50,.82,.69*breakup+.31*tile.b);
    float settled=smoothstep(.58,.81,.52*coarse+.31*tile.b+.17*fine.g)
      *smoothstep(-.41,.45,N.y);
    vec3 crumb=mix(vec3(.115,.083,.047),vec3(.321,.257,.174),.38*grains+.49*aggregate);
    base=mix(crumb,vec3(.200,.282,.104)*(.77+.28*tile.g),.85*settled);
    rough=.86+.07*grains;
    moss=.47*settled;
    wetness=.21+.25*(1.-aggregate);
    gloss=.035;
  } else if(kind==55){
    if(dot(N,dir)>0.)N=-N;
    // The nurse log opening is an annular shell; the fitted grain is
    // darkest deeper inside, and lighter along torn fibres on the lip.
    float pore=n(vec2(uv.x*13.8,uv.y*.53)+vec2(.057*tile.r,.13));
    float split=smoothstep(.37,.71,.65*pore+.35*tile.r);
    float depth=smoothstep(.03,.77,uv.y);
    vec3 bark=mix(vec3(.081,.048,.029),vec3(.363,.249,.152),split);
    base=bark*(.91-.59*depth)*(.88+.24*fine.r);
    rough=.76+.12*coarse;
    wetness=.21+.37*split*depth;
    gloss=.046+.08*split;
  } else if(kind==53){
    if(dot(N,dir)>0.)N=-N;
    // Decayed Cryptomeria: narrow raised latewood follows the exposed
    // endgrain rather than the world axes. Sapwood is warm but never polished.
    float f=uv.y*12.9+1.37*(tile.r-.5)+.52*n(st*1.88+vec2(uv.x,.41));
    float cell=fract(f);
    float ring=smoothstep(.70,.84,cell)*(1.-smoothstep(.895,.977,cell));
    float checking=n(vec2(uv.x*7.12,uv.y*.39)+st*.027);
    float rot=smoothstep(.49,.81,.43*coarse+.57*fine.r);
    vec3 heart=mix(vec3(.105,.060,.036),vec3(.433,.246,.123),.44+.39*coarse);
    vec3 sap=mix(vec3(.204,.131,.074),vec3(.60,.389,.206),fine.b*.65+.22);
    base=mix(heart,sap,smoothstep(.46,.95,uv.y)*.79);
    base*=1.-ring*.18-rot*.23-.20*smoothstep(.66,.78,checking);
    // Fissures in the years-old break keep the deep heartwood dark.
    // On old broken wood the damp fibres never look like exposed bone.
    float ruin=smoothstep(.32,.72,.50*checking+.39*tile.r+.11*fine.r);
    if(p.z>270.&&p.z<301.)base*=mix(vec3(.56,.54,.47),vec3(.96,.85,.70),ruin);
    gloss=.063+.084*rot;
    wetness=.23+.19*rot;
    rough=.79;
  } else if(kind==32){
    float cracks=n(st*vec2(.37,1.9)+vec2(fine.r*.058,tile.r*.012));
    float knots=n(p.xy*.63+fine.r*.11);
    base=mix(vec3(.097,.054,.027),vec3(.534,.377,.205),smoothstep(.16,.79,knots));
    float latewood=smoothstep(.38,.63,cracks);
    base*=.63+.48*latewood+.19*tile.g;
    base=mix(base,base*vec3(.51,.57,.57),smoothstep(.63,.76,fine.r)*.77);
    gloss=.073;
  } else if(kind==84){
    // Tight growth rings on the leathery fan, the light underside and
    // a thin newer edge. Stable world material; no emissive spots.
    if(dot(N,dir)>0.)N=-N;
    float top=smoothstep(.22,.79,normal.y);
    float warp=.46*n(vec2(uv.x*.74,p.z*.23))+.54*fine.r;
    float rings=uv.y*42.+uv.x*3.72+(warp-.5)*3.8;
    float stripes=.57+.26*sin(rings)+.17*sin(rings*2.69+.39*uv.x);
    float mature=smoothstep(.17,.77,uv.y);
    float rim=smoothstep(.85,.98,uv.y+.07*warp);
    vec3 chestnut=mix(vec3(.140,.086,.051),vec3(.412,.288,.178),.29*stripes+.54*warp+.17*mature);
    vec3 edge=mix(vec3(.371,.292,.198),vec3(.550,.446,.307),warp);
    base=mix(vec3(.276,.215,.145)*(.80+.29*fine.r),mix(chestnut,edge,rim*.78),top);
    wetness=.33+.16*mature;
    gloss=.112+.075*rim;
    rough=.64+.11*warp;
  } else if(kind==56||kind==57){
    float vein=(1.-smoothstep(.016,.10,abs(uv.x-.50)))*(1.-.47*uv.y);
    float lace=(1.-smoothstep(.05,.20,abs(fract(uv.y*8.+abs(uv.x-.5)*2.05)-.50)));
    float rot=smoothstep(.35,.78,.54*tile.r+.46*fine.g);
    float edge=smoothstep(.43,.90,abs(uv.x-.5)*1.93+.24*fine.b);
    vec3 umber=mix(vec3(.105,.057,.030),vec3(.451,.287,.107),.48*lightness+.52*rot);
    vec3 faded=mix(vec3(.154,.080,.035),vec3(.608,.399,.148),.62*lightness+.38*fine.g);
    base=(kind==56?umber:faded)*(.97+.13*lace+.20*vein-.20*edge);
    float wet=1.-smoothstep(.34,.71,fine.b+.14*vein);
    wetness=.15+.47*wet;rough=.57+.23*rot;gloss=.076+.082*wet;
  } else if(kind==17||kind==21){
    float autumn=.8*coarse+.2*tile.r;
    base=mix(vec3(.153,.064,.029),vec3(.613,.393,.170),smoothstep(.24,.72,autumn));
    base=mix(base,vec3(.24,.327,.112),.54*smoothstep(.57,.76,tile.r));
    gloss=.046;
  } else if(kind==70||kind==71){
    if(dot(N,dir)>0.)N=-N;
    vec2 at=vec2(uv.x*3.7+p.z*.034,uv.y*.87+p.x*.14);
    float orange=smoothstep(.21,.74,.58*n(at*.58)+.27*n(at*2.48)+.15*fine.b);
    float grain=smoothstep(.51,.79,n(at*vec2(3.8,1.56)));
    vec3 under=mix(vec3(.289,.141,.083),vec3(.584,.309,.172),orange);
    vec3 peel=mix(vec3(.160,.088,.057),vec3(.474,.311,.225),fine.r);
    base=mix(under,peel,kind==71?.77:grain*.43);
    float mossLine=smoothstep(.67,.87,coarse+.096*tile.b)*(1.-smoothstep(.55,3.2,p.y-eye.y));
    base=mix(base,vec3(.143,.242,.097),mossLine*.37);
    gloss=kind==71?.086:.36;
    wetness=kind==71?.23:.43;
    rough=kind==71?.78:.47+.18*grain;
  } else if(kind==64){
    if(dot(N,dir)>0.)N=-N;
    // Amber-red cavities and old ruptures where the root arches over
    // the trail. Unlike the log's cut end, grain runs along the split.
    float rasp=n(vec2(uv.x*8.3+.077*tile.b,uv.y*1.65));
    float checks=smoothstep(.34,.72,.44*rasp+.31*fine.r+.25*tile.g);
    float heart=smoothstep(.30,.79,.68*coarse+.32*fine.b);
    vec3 cedar=mix(vec3(.124,.055,.039),vec3(.452,.255,.151),checks);
    base=mix(cedar,vec3(.548,.377,.226),.31*heart);
    base*=1.-.22*smoothstep(.559,.69,rasp);
    gloss=.064;wetness=.42;rough=.80;
  } else if(kind==78){
    // Alternating intact lime finish and rough concrete where rain works
    // back under the projecting eaves. The chips have non-regular fronts.
    vec2 at=vec2(p.x*.68+p.z*.31,p.x*-.323+p.z*.65);
    float coarseFlake=.68*n(at*.25+vec2(.42,.65))+.32*n(at*.88);
    float fineEdge=n(at*2.66+vec2(.08,.71));
    float lost=smoothstep(.520,.646,coarseFlake+.26*(fineEdge-.5));
    float lip=smoothstep(.478,.521,coarseFlake+.21*(fineEdge-.5))*(1.-lost);
    vec3 finish=mix(vec3(.651,.618,.551),vec3(.782,.739,.647),coarse);
    vec3 exposed=mix(vec3(.335,.323,.294),vec3(.52,.492,.435),breakup);
    base=mix(finish,exposed,lost)*(1.-.21*lip);
    rough=.80+.15*lost;wetness=.17+.21*lost;gloss=.043;
  } else if(kind==61){
    // Limewashed cement: rain runs under the eaves, beads at the sill
    // and then fans out on the lower splash skirt. Work in house space,
    // so thin runs align instead of jumping at each wall panel.
    vec2 q=p.xz-vec2(12.26036,222.75);
    vec2 horizontal=vec2(dot(q,vec2(.5224,-.8527)),dot(q,vec2(.8527,.5224)));
    float h=p.y-15.945;
    float front=1.-smoothstep(.073,.186,abs(horizontal.y+2.165));
    float along=mix(horizontal.y,horizontal.x,smoothstep(.19,.82,abs(dot(N.xz,vec2(.8527,.5224)))));
    float longGrain=n(vec2(along*.57+.22,h*.70+1.80));
    float run=n(vec2(along*10.1+.049*(fine.g-.5),h*.41+.19));
    float thin=n(vec2(along*25.7,h*.29+longGrain*.50));
    float wash=smoothstep(.46,.77,.40*run+.60*longGrain);
    float splash=(1.-smoothstep(.28,.78+.088*sin(along*3.71),h))*(.50+.50*wash);
    float algae=smoothstep(.31,.68,.41*tile.g+.47*wash+.12*thin)*splash;
    float roof=smoothstep(2.24,2.63,h)*smoothstep(.32,.70,.55*longGrain+.45*run);
    float sill=min(abs(horizontal.x+.105),abs(horizontal.x-2.245));
    float drips=(1.-smoothstep(.022,.21+.061*longGrain,sill+.028*(thin-.5)))
      *front*smoothstep(.30,.75,h)*(1.-smoothstep(.927,1.007,h));
    float mortar=smoothstep(.26,.77,.59*fine.r+.41*tile.g);
    base=mix(vec3(.647,.621,.554),vec3(.772,.739,.650),mortar);
    base*=1.-.095*wash-.222*splash-.18*roof;
    base=mix(base,vec3(.254,.302,.163),.53*algae);
    base=mix(base,vec3(.459,.359,.269),.55*drips);
    base+=vec3(.078,.071,.051)*smoothstep(.65,.83,thin)*wash*(1.-splash)*.42;
    wetness=.17+.39*splash+.20*drips;rough=.86;gloss=.039;
  } else if(kind==72){
    vec2 cut=vec2(p.x*.76+p.z*.49,p.z*.84-p.x*.41);
    float grainBand=n(cut*vec2(1.61,.46)+p.y*.59);
    float damp=smoothstep(.34,.79,.48*tile.r+.35*coarse+.17*grainBand);
    float oxide=smoothstep(.41,.77,.57*grainBand+.43*n(cut*.91));
    float edge=1.-smoothstep(.4,.98,N.y);
    float mica=smoothstep(.54,.88,.63*fine.g+.37*tile.b);
    base=mix(vec3(.242,.231,.203),vec3(.467,.455,.397),.39*breakup+.34*grainBand+.27*oxide);
    base=mix(base,vec3(.553,.515,.458),mica*.18);
    moss=smoothstep(.51,.78,.62*damp+.22*edge+.16*n(st*.34))*(.42+.58*edge);
    base=mix(base,vec3(.204,.273,.126),.63*moss);
    wetness=.20+.39*damp;rough=.65-.12*damp-.14*mica;gloss=.10+.14*mica;
    layer=0.;scale=.71;scan=.49;
  } else if(kind==62){
    float facingGlass=clamp(abs(dot(dir,N)),0.,1.);
    vec2 w=vec2(dot(p.xz-vec2(12.26036,222.75),vec2(.5224,-.8527)),p.y-15.945);
    float drip=smoothstep(.50,.79,n(w*vec2(18.1,.83)+vec2(.032*tile.g,.15)));
    float haze=smoothstep(.31,.78,.46*tile.r+.37*fine.r+.17*coarse);
    float veil=haze*.63+.37*drip;
    vec3 R=reflect(dir,N);
    vec3 transmitted=mix(vec3(.022,.030,.021),vec3(.089,.115,.093),.36*veil+.28*lightness);
    vec3 capture=probe(R,1.62+veil*2.3);
    vec3 reflected=capture/(.98+.81*capture);
    // Dark wired glazing, not an open rectangle. Only very low-contrast
    // foliage and sky appear in the glass. The crossed embedded wire
    // fades when it is too small to reproduce, rather than shimmering.
    float glancing=.084+.52*pow(1.-facingGlass,4.1);
    vec3 darkGlass=transmitted*(1.-.32*drip);
    vec3 forest=mix(vec3(.108,.143,.131)*(.61+.39*max(R.y,0.)),reflected,probeMix*.64);
    base=mix(darkGlass,forest,glancing);
    float down=(.32+.68*smoothstep(.05,.46,R.y));
    float leafLine=n(R.xz*7.2+vec2(.06,.54));
    float crown=.45+.55*smoothstep(.35,.65,leafLine+.24*R.y);
    windowReflection=forest*forest*down*crown*(.045+.27*glancing)*(1.-.37*veil);
    windowReflection+=vec3(.010,.015,.012)*smoothstep(.15,.62,R.y)*(.31+.69*crown)*glancing;
    // Windows have real faces and aluminum dividers. Add only a soft,
    // angle-dependent echo of nearby forest; the door stays subdued.
    float pane=smoothstep(-.22,-.002,w.x)*(1.-smoothstep(14.,26.,dist));
    if(pane>.003)windowReflection+=reflectHutForest(p,R,veil,glancing,capture)*pane;
    vec2 lattice=vec2(w.x+w.y,w.x-w.y)*24.61;
    vec2 cell=abs(fract(lattice)-.5),px=fwidth(lattice);
    vec2 wires=(vec2(1.)-smoothstep(vec2(.036),vec2(.036)+min(vec2(.34),px*.54),cell))
      *(vec2(1.)-smoothstep(vec2(.19),vec2(.53),px));
    base+=mix(vec3(.018,.024,.022),vec3(.057,.065,.061),veil)*.58*max(wires.x,wires.y);
    gloss=.31+.17*glancing;wetness=.19+.16*drip;rough=.34+.24*veil;
  } else if(kind==81){
    // Slim, oxidized aluminum glazing bead. It sits proud of the
    // dark rubber stops, keeping the pane readable from the trail.
    float abrasion=smoothstep(.31,.74,.62*tile.g+.38*fine.r);
    float oxide=smoothstep(.47,.82,.51*coarse+.49*n(vec2(p.z*2.5,p.y*.84)));
    vec3 metal=mix(vec3(.374,.399,.367),vec3(.651,.704,.667),abrasion);
    base=mix(metal,vec3(.332,.346,.296),oxide*.55);
    gloss=.47;wetness=.10+.27*oxide;rough=.34+.25*oxide;
  } else if(kind==63||kind==65||kind==67||kind==68){
    float slot=kind==63?2.:kind==65?3.:kind==67?4.:5.;
    float label=texture(lettering,vec2(kind==63?1.-uv.x:uv.x,(slot+1.-uv.y)/8.)).a;
    vec3 plaque=kind==65?vec3(.428,.225,.143):vec3(.177,.135,.096);
    base=mix(plaque*(.79+.33*fine.r),vec3(.82,.767,.60),label);
    rough=.70;gloss=.067;
  } else if(kind==85){
    float label=texture(lettering,vec2(uv.x,(6.+2.*(1.-uv.y))/8.)).a;
    float age=smoothstep(.27,.76,.64*tile.r+.36*fine.g);
    vec3 brown=mix(vec3(.356,.193,.121),vec3(.520,.296,.181),age);
    base=mix(brown,vec3(.87,.84,.72),label);rough=.79;gloss=.055;
  } else if(kind==59){
    // Galvanized steel holds a cool broad highlight and restrained zinc
    // mottling, not the same warm wood or near-black handrail material.
    vec2 at=vec2(p.x*.54+p.z*.71,p.y*.48);
    float patina=smoothstep(.27,.77,.55*n(at*.48)+.32*fine.r+.13*coarse);
    float waterTrack=n(vec2(at.x*2.87,at.y*.36)+vec2(.17*coarse,.26));
    float oxide=smoothstep(.67,.88,waterTrack)*smoothstep(.48,.72,coarse);
    base=mix(vec3(.218,.265,.253),vec3(.54,.579,.544),patina);
    base=mix(base,vec3(.228,.218,.157),oxide*.51);
    rough=.385+.24*patina;wetness=.21+.19*waterTrack;gloss=.43;
  } else if(kind==60){
    float sand=smoothstep(.32,.66,.56*fine.r+.44*tile.g);
    float pores=smoothstep(.56,.75,n(p.xz*3.18+p.y*.87));
    // White-grey face grit stays fine when close; most of the green
    // rain spatter belongs to the lower shaded skirt, not a tiled pattern.
    vec2 q=p.xz-vec2(12.26036,222.75);
    float crossSlope=dot(q,vec2(.8527,.5224));
    float h=p.y-15.945;
    float slope=(1.-smoothstep(-2.97,-2.14,crossSlope))*smoothstep(.88,.99,N.y);
    float spill=smoothstep(.39,.76,.61*pores+.27*coarse+.12*tile.g);
    float capillary=(1.-smoothstep(.23,.72,h))*smoothstep(.39,.82,.62*coarse+.38*tile.g);
    base=mix(vec3(.312,.310,.283),vec3(.547,.530,.493),.69*sand+.31*coarse);
    base*=1.-.13*pores;
    base=mix(base,vec3(.224,.259,.187),.48*capillary);
    base=mix(base,base*vec3(.72,.78,.81),slope*spill*.54);
    rough=mix(.89,.58,slope*spill);
    wetness=.15+.28*capillary+.38*spill*slope;
    gloss=.045+.15*slope*spill;
  } else if(kind==22){
    base=mix(vec3(.14,.151,.155),vec3(.355,.271,.179),smoothstep(.34,.74,tile.r));
    gloss=.34;
    if(p.z>54.&&p.z<90.){
      float grey=smoothstep(.24,.76,.61*tile.r+.39*fine.g);
      float oxide=smoothstep(.66,.87,.68*tile.b+.32*fine.r);
      base=mix(vec3(.192,.214,.205),vec3(.292,.327,.318),grey);
      base=mix(base,vec3(.295,.236,.155),oxide*.28);
      gloss=.19+.12*grey;wetness=.14+.20*oxide;rough=.58+.18*grey;
    }
  } else if(kind==7) {
    // Rounded rope strands, not a broad bright tube. The circumferential
    // coordinate is seamed on the mesh; world distance keeps each twisted
    // run coherent when the camera crosses a length joint or looks back.
    vec3 tangent=dpdy*du.x-dpdx*dv.x;
    float hand=sign(du.x*dv.y-dv.x*du.y);
    tangent*=hand*inversesqrt(max(1e-12,dot(tangent,tangent)));
    vec3 around=normalize(cross(tangent,N)+vec3(0.,1e-5,0.));
    float along=abs(tangent.y)>.88?p.y*.98:p.z;
    float strand=uv.x*6.+along*11.36;
    float fibre=uv.x*18.-along*38.14;
    vec2 braid=wireBraidProfile(strand);
    float roll=braid.x,trench=braid.y;
    float anti=1.-smoothstep(.102,.73,fwidth(strand));
    float hair=cos(6.283185*fibre)*(1.-smoothstep(.086,.56,fwidth(fibre)));
    float zinc=smoothstep(.28,.82,.57*fine.r+.43*tile.r);
    float damp=smoothstep(.35,.73,n(vec2(p.z*.297,p.y*.54)+vec2(.3,.913)));
    float oxide=smoothstep(.65,.86,.40*fine.g+.44*tile.r+.16*coarse);
    vec3 steel=mix(vec3(.105,.136,.142),vec3(.298,.382,.391),zinc*.84+.081);
    steel=mix(steel,vec3(.269,.218,.161),oxide*.44*(.64+.36*damp));
    base=steel*(.80+.36*roll*anti-.43*trench*anti+.12*fine.b+.065*hair);
    wirePatina=weatherBridgeWire(roll,dist,.61*fine.r+.39*tile.b,damp);
    N=normalize(N+(around+tangent*.18)*sin(strand*6.283185)*anti*(.33-.16*wirePatina));
    rough=.40+.19*zinc-.12*roll*anti;wetness=.31+.26*damp*(1.-oxide);
    gloss=.210+.165*roll*anti;
    if(wirePatina>.001){
      vec3 coolGrey=mix(vec3(.085,.102,.100),vec3(.224,.267,.258),zinc);
      base=mix(base,coolGrey*(.78+.25*roll*anti+.19*fine.b),wirePatina*.88);
      rough=mix(rough,.55+.17*tile.b,wirePatina*.79);
      gloss*=1.-.62*wirePatina;
    }
  } else if(kind==11)base=vec3(.275,.19,.156)*(.75+.48*tile.r);
  else if(kind==15){base=vec3(.102,.194,.217);gloss=.4;}
  else {
    vec2 grainUV=vec2((p.z+p.y)*.485,p.x*.079);
    float lines=n(grainUV*vec2(4.82,.6)+vec2(.034*tile.r,.032*coarse));
    float timber=smoothstep(.16,.83,.41*n(grainUV)+.23*tile.r+.19*fine.g+.17*lines);
    float grainFissure=smoothstep(.575,.71,lines)*smoothstep(.32,.67,fine.r);
    base=mix(vec3(.167,.125,.085),vec3(.604,.514,.394),timber);
    if(kind==12)base=vec3(.678,.643,.53)*(.82+tile.r*.28);
    if(kind==16){
      float stamp=texture(lettering,vec2(uv.x,(uv.y+step(lightness,.7))/8.)).a;
      base=mix(base*.74,vec3(1.28),stamp);
    }
    if(kind==3||kind==29){
      layer=5.;scan=kind==29?.55:.33;scale=.75;wetness=smoothstep(.46,.72,.68*tile.r+.4*coarse)*.51;
      base*=.88+.18*fine.b;
      base=mix(base,base*.48,grainFissure*.43);
      base=mix(base,vec3(.209,.283,.128),smoothstep(.62,.76,.7*coarse+.22*tile.r)*.79);
    }
    gloss=.095;
  }
  if(layer>=0.&&materialMix>.01&&dist<50.){
    vec3 weights=axes;
    // Bark photo grain follows the dominant axis. Raised moss reduces the
    // photographed substrate rather than ink-painting the same moss everywhere.
    float alive=materialMix*(1.-smoothstep(27.,50.,dist))*(1.-.68*moss)*graniteSeam;
    if(fineTier<.5&&max(weights.x,max(weights.y,weights.z))>.83)
      weights=step(vec3(.78),weights);
    Surface mat;
    if(kind==29){
      // The planks span the bridge. Restart the grain for each board so
      // the photo's seams cannot run along its entire length.
      float board=floor(p.z*4.+.51);
      float season=fract(sin(board*.918+9.69)*4372.183);
      vec3 site=p.zyx*scale+vec3(season*.729,0.,season*.339);
      mat=sampledSurface(site,weights.zyx,dpdx.zyx*scale,dpdy.zyx*scale,layer,dir.zyx,0.);
      mat.slope=mat.slope.zyx;
      float gray=dot(mat.tint,vec3(.3,.59,.11));
      mat.tint=mix(vec3(gray)*vec3(1.09,1.034,.937),mat.tint,.16+.43*wetness);
      mat.tint*=.81+.24*season;
      // Cedar grain is visible at walking distance, but filters away
      // toward the other bank. Fine cracks follow rather than cross it.
      float id=floor(p.z*4.+.51),crosscut=uv.y;
      float grainAmp=1.-smoothstep(.017,.076,length(fwidth(p.xz)));
      float knots=n(vec2(p.x*.78+id*.13,id*.113+2.));
      float seam=smoothstep(.22,.78,crosscut)*smoothstep(.19,.61,1.-crosscut);
      float fibre=n(vec2(p.x*2.1+season*3.,(crosscut+.098*knots)*5.9+id*.386));
      float crack=smoothstep(.54,.83,fibre)*smoothstep(.45,.71,knots)*seam;
      float patina=smoothstep(.45,.75,n(vec2(p.x*1.9,p.z*.54+id*.021)));
      mat.tint*=mix(vec3(1.),vec3(.73,.79,.74),.70*patina+.28*(1.-seam));
      mat.tint*=1.-crack*.45*grainAmp;
      float edge=(1.-smoothstep(.065,.235,abs(crosscut-.042)))+
        smoothstep(.83,.985,crosscut);
      float lowGrain=smoothstep(.42,.76,.45*patina+.55*n(vec2(p.x*.941+id*.151,p.z*.842)));
      float rain=clamp(edge*.39+lowGrain*.61,0.,1.);
      mat.tint*=mix(vec3(1.022,.971,.884),vec3(.552,.611,.606),rain*.68);
      mat.rough=mix(mat.rough,.38,rain*.38);
      wetness=max(wetness,rain*.66);
      if(original.y>.71&&dist<12.){
        float endSide=abs(uv.x-.5);
        float pooled=smoothstep(.48,.735,.69*patina+.31*fibre)*(1.-smoothstep(.10,.28,abs(uv.y-.48)));
        float nailSite=(1.-smoothstep(.011,.047,abs(endSide-.42)))*(1.-smoothstep(.13,.29,abs(uv.y-.513)));
        float toneDown=(1.-smoothstep(5.,12.,dist))*pooled;
        mat.tint=mix(mat.tint,mat.tint*vec3(.671,.757,.743),toneDown*.42);
        float nail=1.-step(.1,mod(board+8.,3.));
        mat.tint=mix(mat.tint,mat.tint*vec3(.614,.504,.394),nailSite*nail*.414);
        wetness=max(wetness,toneDown*.81);
        gloss+=.116*toneDown;
      }
    }else if(kind==14||kind==31||kind==37||kind==42||kind==44){
      // Along-axis UVs are transported by the rings of limbs and logs.
      // Derivatives keep the photographed relief in that same tangent frame.
      vec2 grainUV=vec2(uv.x,uv.y*.81);
      vec2 dx=vec2(du.x,du.y*.81),dy=vec2(dv.x,dv.y*.81);
      vec3 tint=mapped(surfaceColor,grainUV,dx,dy,layer).rgb;
      vec3 relief=mapped(surfaceRelief,grainUV,dx,dy,layer).rgb;
      float handed=sign(dx.x*dy.y-dy.x*dx.y);
      vec3 x=(dpdx*dy.y-dpdy*dx.y)*handed,y=(dpdy*dx.x-dpdx*dy.x)*handed;
      x*=inversesqrt(max(1e-12,dot(x,x)));
      y*=inversesqrt(max(1e-12,dot(y,y)));
      if(kind==37){
        float gray=dot(tint,vec3(.296,.611,.093));
        tint=mix(vec3(gray*.97+.074)*vec3(1.058,1.013,.921),tint,.23);
      }
      mat=Surface(tint*(kind==31?.79:kind==42?.84:1.),x*(.5-relief.r)+y*(relief.g-.5),relief.b,1.);
    }else{
      // Unique material phases on neighbouring stones, with a gentle
      // domain warp that avoids obvious straight texture repeats.
      vec3 drift=warp;
      if(kind==1||kind==8||kind==20||kind==23||kind==26||kind==35||kind==41)
        drift+=vec3(.133,.049,.089)*uv.x;
      float nearRelief=(1.-smoothstep(4.2,11.5,dist))*surfaceDetail;
      float relief=(kind==0?.059:kind==35?.042:kind==1||kind==26||kind==36?.075:.051)*
        scale*nearRelief*(.54+.46*fineTier)*(1.-.55*moss);
      mat=sampledSurface(p*scale+drift,weights,dpdx*scale+warpX,dpdy*scale+warpY,layer,dir,relief);
    }
    vec3 tint=mat.tint;
    if(kind==10||kind==23||kind==66||(kind==0&&p.z>545.&&layer<.5)){
      float value=dot(tint,vec3(.29,.61,.10));
      tint=mix(tint*.73,vec3(value*.71+.132)*vec3(1.040,.980,.944),.88);
      if(kind==66&&p.z<32.)tint=mix(tint*.80,vec3(.897,.903,.973)*(value*.70+.11),.72);
    }else if(layer<1.5){
      tint*=1.-wetness*.34;
      if(kind==35)tint=mix(tint,vec3(.343,.283,.202),.31);
      if(kind==36)tint*=.77+.24*smoothstep(.15,.75,uv.y);
      if(kind==41)tint*=.662+.23*smoothstep(.31,.70,coarse);
      if(kind==8)tint*=.72+.21*coarse+.04*step(p.z,149.);
      if(kind==26)tint*=mix(vec3(1.),vec3(.76,.86,.89),rockGrove*.63);
    }else if(layer>2.5&&layer<4.5){
      tint*=1.-wetness*.22;
    }
    base=mix(base,tint,scan*alive);
    if(kind==8&&p.z>129.4&&p.z<138.3&&dist<23.){
      base*=fordStepGrain(p,uv,fine.r,coarse,wetness,dist);
    }
    if(kind==44||kind==47)base*=.49+.34*smoothstep(.24,.83,breakup);
    if(kind==44&&dist<22.){
      float skin=boughSkinWeight(p.z,dist,moss);
      vec3 fibres=boughBarkFibre(uv,tile,fine);
      // The raised bark receives broad diffuse light through crevices;
      // the original baked occlusion still darkens where branches join.
      base=mix(base,max(base*1.23,fibres+vec3(.083,.063,.039)),skin*.72);
      rough=mix(rough,.76,skin*.39);
    }
    if(kind==31||kind==38)base*=mix(1.,.81+.13*smoothstep(.28,.73,tile.r),rockGrove);
    if(kind==0){
      vec3 sediment=vec3(.282,.337,.319)*(1.+.42*(fine.b-.54));
      base=mix(base,sediment,channel*.38);
      if(p.z>541.&&p.z<551.){
        // Carry moss and loose earth into the weathered edges rather
        // than switching to stone at a straight route coordinate.
        float fade=smoothstep(541.,543.,p.z)*(1.-smoothstep(549.7,551.,p.z));
        float edge=smoothstep(1.13,3.7,abs(uv.x)+.81*(tile.r-.5));
        vec3 shoreMoss=mix(base,vec3(.199,.293,.126)*(1.+.30*(fine.b-.5)),fade*edge*.50);
        base=mix(shoreMoss,base,smoothstep(.36,.93,breakup));
      }
      vec3 rainClay=base*vec3(.84,.79,.71)+vec3(.022,.009,.008);
      base=mix(base,rainClay,grove*.51);
    }
    vec3 tangent=mat.slope-N*dot(N,mat.slope);
    float tactile=surfaceDetail*(1.-smoothstep(9.,22.,dist))*(1.-.5*moss);
    float reliefPower=(kind==3||kind==29)?.68:kind==2?.89:kind==14?.69:1.02;
    N=normalize(N+tangent*reliefPower*alive*(1.+.32*tactile));
    if(kind==1||kind==26||kind==36||kind==41)wetness=max(wetness,
      tactile*.57*smoothstep(.28,.71,1.-mat.rough)*(.44+.56*riverAir)*(1.-.68*moss));
    seamShade=mix(1.,mat.cavity,alive);
    rough=mix(rough,mat.rough,alive);
  }
  if(kind==29&&p.z>157.0&&p.z<164.6){
    // The short worn cedar sleepers are not bridge decking. Their pale
    // exposed grain runs across the trail; rain and earth darken the lips.
    float lip=smoothstep(.075,.285,abs(uv.y-.50));
    float grain=n(vec2(p.x*1.72,p.z*31.0+tile.r*.81));
    float splits=smoothstep(.63,.82,grain)*smoothstep(.34,.66,fine.r);
    float worn=(1.-lip)*smoothstep(.27,.66,coarse);
    vec3 cedar=base*vec3(1.14,1.03,.85);
    base=mix(base,cedar,.56+.36*worn);
    base*=1.-.28*splits*(1.-smoothstep(6.,16.,dist));
    base*=mix(1.,.67,lip*.70+.28*tile.g);
    wetness=max(wetness,lip*.62+.16*tile.g);
    rough=mix(rough,.49,worn*.42);
  }
  if((kind==10||kind==23||kind==66)&&p.z>547.){
    // Water tracks start at real seams over the lip; lichen only takes
    // hold on quiet mineral patches, not along a painted terrain band.
    vec2 lip=p.xz-vec2(0.,552.);
    float rise=n(lip*vec2(.18,.27)+vec2(.56,.11));
    float staining=n(lip*.14+vec2(.14,.58));
    float track=(1.-smoothstep(.025,.133,abs(fract(p.x*.38+p.z*.22+.43*rise)-.52)))
       *smoothstep(.36,.73,.64*rise+.36*coarse);
    float clot=smoothstep(.47,.82,.45*tile.g+.35*fine.r+.20*staining)
       *(1.-smoothstep(.04,.54,track))*smoothstep(.25,.57,1.-abs(N.y-.68));
    float shellWet=track*smoothstep(.09,.58,1.-N.y);
    float ore=smoothstep(.39,.73,.54*staining+.46*breakup);
    vec3 stain=mix(vec3(.452,.403,.323),vec3(.529,.529,.51),ore);
    vec3 mineral=mix(vec3(.537,.557,.415),vec3(.661,.672,.552),fine.r);
    base=mix(base,stain,.42*ore+.17*shellWet);
    base=mix(base,mineral,.59*clot);
    base*=1.-.23*shellWet;
    wetness=max(wetness,.67*shellWet);
    rough=mix(rough,.38,.58*shellWet);
  }
  if(kind==10&&p.z>549.){
    float trace=abs((p.z-552.)-(p.x*.391-.86+.16*sin(p.x*1.57+.11*p.z)));
    float split=(1.-smoothstep(.032,.104,trace))*smoothstep(-4.62,-3.87,p.x)*(1.-smoothstep(1.94,2.59,p.x));
    float quartz=smoothstep(.64,.89,n(p.xz*2.40+.037*tile.r));
    base=mix(base,base*.49,split*.54);
    base=mix(base,vec3(.848,.817,.734),quartz*.084);
    float stratum=n(vec2(p.x*.21+p.z*.34,p.y*.39-p.z*.102)+vec2(.049*tile.r,.018*fine.g));
    float rusty=n(p.xz*.33+.032*tile.b);
    float iron=smoothstep(.43,.77,rusty)*smoothstep(.11,.64,1.-N.y);
    base=mix(base,base*vec3(1.01,.81,.65),iron*.27);
    float darkBand=smoothstep(.58,.77,stratum)*smoothstep(.29,.60,coarse);
    base*=1.-.17*darkBand;
    // The old slab is pale only on its high, dry faces. Dark pools
    // collect in shallow depressions and continue into the worn split.
    float eroded=n(p.xz*vec2(.15,.23)+vec2(1.74,-.068)+.061*tile.b);
    float dryRim=smoothstep(.09,.76,.72*N.y+.28*coarse);
    float puddle=smoothstep(.49,.77,.68*eroded+.32*coarse+.18*split)*dryRim;
    float seam=smoothstep(.42,.79,n(vec2((p.x+p.z*.61)*.79,p.y*1.42-p.z*.20))
      +.15*tile.b-.06)*smoothstep(.30,.63,eroded);
    base=mix(base,base*vec3(.55,.65,.64),max(.34*puddle,.37*seam));
    float lichen=smoothstep(.62,.86,.53*tile.g+.31*fine.b+.16*eroded)
      *smoothstep(.30,.68,coarse)*(1.-smoothstep(.26,.58,puddle));
    base=mix(base,vec3(.335,.389,.246),lichen*.52);
    wetness=max(wetness,puddle*.72);
    rough=mix(rough,.29,puddle*.65);
    // Granite is a collection of grains and slightly different sheets.
    // In particular the lip faces turn cold rather than reflecting the
    // same pale light as the flat face next to the player's feet.
    float cutAxis=(p.z-552.)+p.x*.329+.13*sin(p.x*1.13+(p.z-552.)*.67);
    float plates=smoothstep(-.66,-.48,cutAxis)*(1.-smoothstep(.04,.23,cutAxis));
    float lower=smoothstep(.71,.87,cutAxis)*(1.-smoothstep(1.15,1.38,cutAxis));
    float shell=plates*smoothstep(.12,.78,eroded)+lower*.69;
    float pits=smoothstep(.56,.88,.52*fine.r+.48*fine.b);
    float faceAge=(1.-smoothstep(.23,.91,N.y))*.68+.32*shell;
    base*=mix(vec3(1.039,1.005,1.016),vec3(.70,.769,.804),faceAge);
    float silver=smoothstep(.25,.76,.52*breakup+.48*fine.r);
    float cloudy=smoothstep(.32,.76,.57*coarse+.43*eroded);
    vec3 feldspar=mix(vec3(.224,.224,.259),vec3(.617,.589,.609),silver);
    base=mix(base,feldspar*(.86+.26*cloudy),openness*.50*(1.-.46*shell));
    base=mix(base,vec3(.29,.33,.233),lichen*.49+shell*pits*.16);
    base*=1.-pits*.18*(.26+.74*shell);
    gloss+=.10*quartz*(1.-darkBand)+.12*puddle+.079*shell;
    // Mineral transitions follow the shallow joint modelled in the slab.
    // Soft broken edges along the dry uphill side expose blonder feldspar.
    float joint=(p.z-552.)-(p.x*.391-.86+.16*sin(p.x*1.57+.11*p.z));
    float fractured=(1.-smoothstep(.085,.295,abs(joint-.045-.137*(eroded-.46))))
      *smoothstep(-4.80,-3.94,p.x)*(1.-smoothstep(2.07,2.74,p.x));
    float band=smoothstep(.31,.68,.50*rusty+.31*stratum+.19*fine.b);
    float oxidation=smoothstep(.17,.59,N.y)*band*(1.-.74*split);
    float lime=smoothstep(.35,.66,.65*breakup+.35*stratum)*pow(max(0.,N.y),.60);
    vec3 eig=mix(vec3(.391,.379,.388),vec3(.683,.653,.579),lime);
    base=mix(base,eig,.35*fractured*(.40+.60*band));
    base=mix(base,base*vec3(.77,.79,.82),.30*fractured*puddle);
    // Warm granular islands stop around the wetter, darker mica seam.
    // Filter to the existing texture bands to avoid sparkle while moving.
    float flake=smoothstep(.63,.82,.37*tile.b+.34*fine.r+.29*fine.g);
    float discoloured=smoothstep(.46,.74,.47*eroded+.38*rusty+.15*coarse);
    float film=oxidation*discoloured*(1.-.78*puddle);
    base=mix(base,base*vec3(1.067,1.034,.921)+vec3(.014,.009,.001),film*.60);
    base*=1.-.31*flake*(1.-.45*shell);
    rough=mix(rough,.43,.38*fractured*puddle);
  }
  if((kind==0||kind==1||kind==26||kind==36||kind==41||kind==52||kind==73||kind==76)&&p.z<46.&&dist<31.){
    // Deepening the actual wet seam brings the near boulders forward.
    // Rain reads as a dark mineral skin, not as a glossy painted stripe.
    float stain,run;
    float bed=entryRockWetness(p,.65*tile.r+.35*fine.g,N,stain,run);
    float front=(1.-smoothstep(16.,31.,dist))*(kind==0?.76:1.);
    float wet=clamp(bed+run*.37,0.,1.)*front;
    vec3 stone=mix(vec3(.235,.279,.254),vec3(.445,.427,.355),.49*coarse+.51*tile.g);
    float profile=(1.-.48*moss);
    base=mix(base,base*vec3(.59,.72,.75),wet*.64*profile);
    base=mix(base,stone*(.79+.21*fine.r),stain*.35*front*profile);
    base*=1.-run*front*.146;
    wetness=max(wetness,wet*(.64+.19*run));
    rough=mix(rough,.40,wet*.55);
    gloss=max(gloss,wet*(.18+.10*stain)*profile);
  }
  if(kind==0&&p.z>225.&&p.z<265.&&dist<23.&&uv.x>-6.59&&uv.x<1.49){
    float rain,local;
    vec3 loam=sevenLoam(p,uv.x,fine,tile,coarse,dist,rain,local);
    float detail=local*(1.-.88*moss)*smoothstep(.07,.81,N.y);
    base=mix(base,loam,.73*detail);
    rough=mix(rough,.58,rain*detail*.36);
    wetness=max(wetness,.44*rain*detail);
  }
  if(kind==44&&p.z>241.61&&p.z<246.28&&p.y<18.99&&p.x<-.84&&dist<17.){
    // The dark lower woods are shaded in their moister contact zone,
    // without painting the young higher bark or the actual seven leaders.
    float contact=(1.-smoothstep(17.20,19.0,p.y))*(1.-smoothstep(9.,17.,dist));
    float grain=smoothstep(.24,.72,.54*tile.b+.46*fine.r);
    base=mix(base,base*vec3(.59,.71,.68),(.33+.43*grain)*contact);
    wetness=max(wetness,.29*grain*contact);
    rough=mix(rough,.62,.43*grain*contact);
  }
  if(kind==0&&p.z>237.&&p.z<338.&&dist<31.){
    float d=uv.x;
    float shade=shadedDirt(d,p.z)*(1.-smoothstep(17.,31.,dist));
    float damp,detail;
    vec3 loam=wetMulch(p,d,fine,tile,coarse,damp,detail);
    float cover=shade*(1.-.84*moss);
    base=mix(base,loam,.63*cover*(.83+.17*coarse));
    base*=1.-.19*cover*detail*damp;
    wetness=max(wetness,.52*cover*damp);
    rough=mix(rough,.44,cover*damp*.35);
    gloss=max(gloss,.08*cover*detail*damp);
    if(p.z>267.3&&p.z<315.9&&abs(d)<1.2&&dist<29.){
      float channel=oldGroveWetTrace(d,p.z)*(1.-smoothstep(12.,29.,dist));
      vec2 sedimentUV=vec2(p.x*.567+p.z*.188,p.z*.247-p.x*.469);
      float silt=.69*n(sedimentUV+vec2(.173,.087))+.31*fine.r;
      float wash=channel*mix(.49,.94,smoothstep(.30,.73,silt))*(1.-.82*moss);
      float heightBreak=smoothstep(.27,.78,silt);
      vec3 fresh=mix(vec3(.112,.109,.096),vec3(.283,.242,.176),heightBreak);
      base=mix(base,fresh,wash*.78);
      float lip=(1.-smoothstep(.07,.38,abs(channel-.39)))*smoothstep(.44,.83,silt)*cover;
      base=mix(base,vec3(.419,.332,.225)*(.72+.40*fine.r),lip*.53);
      wetness=max(wetness,wash*.73);
      gloss+=.14*wash;
      rough=mix(rough,.43,wash*.53);
    }
  }
  if(kind==0&&p.z>250.&&p.z<335.&&dist<27.&&abs(uv.x)<1.82){
    float weight=treadEarthWeight(uv.x,p.z,dist)*(1.-.78*moss);
    float groundDamp,mossTongue;
    vec3 earth=wetForestEarth(p,uv.x,tile,fine,coarse,groundDamp,mossTongue);
    base=mix(base,base*vec3(.76,.78,.70),weight*groundDamp*.46);
    float pressed=1.-smoothstep(.18,.75,abs(uv.x));
    float fragments=smoothstep(.25,.74,.61*coarse+.25*fine.g+.14*tile.r);
    // Brown humus pockets collect near the wetter edges; pale gravel
    // is still visible at the compressed center, not a smooth clay road.
    float organic=weight*(.22+.41*groundDamp+.16*(1.-pressed)*fragments);
    base=mix(base,earth,organic);
    base*=mix(vec3(1.),vec3(.84,.86,.78),(1.-pressed)*fragments*weight*.36);
    vec3 mossDust=mix(vec3(.096,.181,.087),vec3(.262,.299,.151),fine.b);
    base=mix(base,mossDust,weight*mossTongue*.74);
    moss=max(moss,weight*mossTongue*.60);
    wetness=max(wetness,weight*groundDamp*.63);
    rough=mix(rough,.48,weight*groundDamp*.44);
    gloss+=.083*weight*groundDamp;
    if(humusMix>.002&&dist<15.){
      float w=humusDetailWeight(uv.x,p.z,dist)*humusMix*(1.-.81*moss);
      if(w>.004){
        // Physical granular relief authored independently of the scan.
        // Existing photo soil remains the substrate; the deposited fine
        // leaf and grit layer is local to the walking tread.
        vec2 site=p.xz*.94+warp.xz*.49;
        vec4 sediment=texture(surfaceColor,vec3(site,6.));
        vec4 grains=texture(surfaceRelief,vec3(site,6.));
        vec3 earthTint=sediment.rgb*(.78+.28*(1.-groundDamp));
        base=mix(base,earthTint,w*(.36+.24*groundDamp));
        vec3 slope=vec3(.5-grains.r,0.,grains.g-.5);
        slope-=N*dot(slope,N);
        N=normalize(N+slope*w*1.16);
        rough=mix(rough,grains.b,w*.57);
        seamShade*=1.-w*.12*(1.-smoothstep(.47,.83,grains.a));
      }
    }
  }
  if(dist<34.&&p.z>449.&&p.z<540.){
    float visible=scrambleRain(p.z)*(1.-smoothstep(20.,34.,dist));
    if(kind==0){
      float d=abs(uv.x),rim=(1.-smoothstep(1.05,1.87,d));
      float runnel=washGroove(uv.x,p.z)*(.64+.36*coarse)*rim;
      float shoulder=smoothstep(.41,.94,d)*(1.-smoothstep(1.16,2.51,d));
      float bed=n(vec2(p.x*.89+.23*p.z,p.z*.124-.15*p.x)+.12*tile.b);
      float aggregate=smoothstep(.34,.72,.46*bed+.39*fine.b+.15*tile.r);
      float exposed=smoothstep(.46,.83,.54*bed+.46*coarse)*rim;
      vec3 gravel=mix(vec3(.259,.205,.166),vec3(.563,.492,.386),aggregate);
      vec3 bedHue=mix(vec3(.234,.151,.104),vec3(.436,.321,.211),aggregate);
      float damp=visible*(.53*runnel+.24*shoulder*smoothstep(.22,.69,bed));
      base=mix(base,bedHue,visible*rim*.37*(1.-.66*moss));
      base=mix(base,gravel,exposed*visible*.26*(1.-moss));
      base*=mix(vec3(1.),vec3(.46,.61,.63),damp);
      wetness=max(wetness,runnel*.69);
      rough=mix(rough,.47,damp);
      gloss=max(gloss,.24*runnel*visible);
    }else if(kind==1||kind==35||kind==36){
      vec2 fracture=tiltedGraniteJoints(p,N,.61*tile.r+.39*fine.b);
      float skin=smoothstep(.17,.78,.58*coarse+.42*tile.r);
      float inner=fracture.x*visible*(1.-.57*moss);
      float crystal=fracture.y*visible*(1.-moss);
      float sand=smoothstep(.36,.90,skin+.16*N.y);
      vec3 mineral=mix(vec3(.216,.240,.229),vec3(.587,.516,.398),sand);
      base=mix(base,mineral,.25*visible*(1.-moss)*(1.-.39*skin));
      base=mix(base,base*vec3(.48,.58,.57),inner*.55);
      base=mix(base,vec3(.742,.694,.579),crystal*.21);
      rough=mix(rough,.39,inner*.58);
      gloss+=.10*inner+.13*crystal;
    }
  }
  if((kind==0||kind==31)&&p.z>409.&&p.z<425.&&dist<18.){
    // Compact soil around the rest clearing lets the older root ribs
    // show through. Feather uncrossed moss and earth between the roots.
    float feather=smoothstep(409.4,412.2,p.z)*(1.-smoothstep(420.5,425.,p.z));
    float edge=smoothstep(1.03,1.37,abs(uv.x))*(1.-smoothstep(3.27,5.93,abs(uv.x)));
    float swept=n(p.xz*vec2(.32,.238)+vec2(p.y*.053,.14));
    float crushed=smoothstep(.21,.79,.46*swept+.36*coarse+.18*fine.r);
    float floorLight=.26+.30*smoothstep(.40,.75,breakup);
    vec3 crumb=mix(vec3(.281,.238,.182),vec3(.511,.456,.347),crushed);
    if(kind==0){
      float place=feather*edge*floorLight*(1.-smoothstep(10.,18.,dist));
      base=mix(base,crumb*(.82+.29*fine.g),place*.90);
      moss*=1.-place*.77;wetness*=1.-place*.53;
    }else if(kind==31){
      float top=smoothstep(.04,.87,N.y+.17*tile.r)*feather;
      base=mix(base,vec3(.491,.428,.326)*(.72+.39*crushed),.32*top);
      gloss*=1.-top*.54;
    }
  }
  if(kind==8&&p.z>225.&&p.z<264.&&dist<26.){
    float here=smoothstep(225.,233.,p.z)*(1.-smoothstep(255.,264.,p.z))*(1.-smoothstep(12.,26.,dist));
    base=sevenStoneFinish(base,p,uv,tile,fine,coarse,here);
    float groundStain=(1.-smoothstep(.18,.79,uv.y))*here;
    wetness=max(wetness,groundStain*.46);
    rough=mix(rough,.77,groundStain*.58);
    gloss*=1.-groundStain*.27;
  }
  if(dist<36.&&p.z>120.&&p.z<151.&&
    (kind==0||kind==1||kind==8||kind==18||kind==26||kind==30||kind==43||kind==52||kind==73||kind==76)){
    // The capillary band follows the crossing's river cut, rather than
    // painting every rock beside the trail equally. Water geometry and
    // transparency are unchanged.
    float pathX=(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034))*smoothstep(90.,123.,p.z);
    float shoreX=p.x-pathX;
    float centre=134.1+1.34*sin(.206*shoreX)+.133*shoreX+.3*sin(.73*shoreX);
    float breadth=1.56+.38*sin(.26*shoreX+.41)+.10*cos(1.14*shoreX);
    float freeboard=p.y-(6.25-.056*shoreX+.022*sin(.38*shoreX));
    float flood=(1.-smoothstep(.50,2.20,abs(p.z-centre)-breadth))
        *(1.-smoothstep(.21,1.06,freeboard+.21*(tile.r-.5)));
    float rockSkin=kind==26||kind==30||kind==52||kind==1||kind==73||kind==76?1.:.63;
    float edge=(1.-smoothstep(.052,.186,abs(freeboard-.16+.19*(coarse-.5))))*flood;
    base=mix(base,base*vec3(.67,.815,.85),flood*.52*rockSkin);
    base=mix(base,base*vec3(.66,.75,.56),edge*.41*rockSkin);
    rough=mix(rough,.31,flood*.76*rockSkin);
    gloss=max(gloss,.27*flood*rockSkin);
    wetness=max(wetness,.83*flood*rockSkin);
    if(dist<28.&&p.z>123.&&p.z<143.&&(kind==1||kind==8||kind==26||kind==76)){
      float here=fordStoneWeight(p.z,dist)*(1.-.84*moss);
      float chips,pores;
      vec3 mineral=mineralFord(p,N,fine,tile,coarse,freeboard,chips,pores);
      float ledge=smoothstep(.18,.91,N.y);
      base=mix(base,mineral,here*(.62-.23*ledge));
      base*=1.-chips*.136*here;
      gloss*=1.-here*(.32+.22*pores)*(1.-chips*.5);
      rough=mix(rough,.66+.17*pores,here*.27*(1.-chips));
    }
  }
  // In drizzle the shaded south of a woody root reads as rich humus and
  // oxidized bark, not the saturated green of the exposed leaf above.
  float groveShade=rockGrove*(1.-smoothstep(10.,33.,dist));
  if(groveShade>.006&&(kind==0||kind==1||kind==18||kind==28||kind==31||kind==36||kind==43||kind==45||kind==44||kind==52)){
    vec2 stainAt=vec2(p.x*.19+p.z*.22,p.y*.34-p.z*.046);
    float stainSpread=n(stainAt+vec2(.051*coarse,.025*fine.g));
    float matt=smoothstep(.39,.75,.52*stainSpread+.31*tile.b+.17*fine.b);
    float shroom=smoothstep(.61,.83,fine.g)*smoothstep(.40,.65,coarse);
    float plantLike=kind==18||kind==28||kind==43||kind==45?1.:moss;
    float slate=(1.-smoothstep(.18,.61,plantLike))*matt;
    vec3 stoneDust=mix(vec3(.287,.303,.28),vec3(.409,.383,.298),stainSpread);
    base=mix(base,stoneDust,groveShade*slate*.265);
    vec3 foliage=mix(vec3(.10,.228,.121),vec3(.288,.368,.153),matt);
    float trampling=kind==0?smoothstep(1.0,3.3,abs(uv.x)):1.;
    base=mix(base,foliage*(.79+.36*shroom),groveShade*plantLike*trampling*(.28+.32*stainSpread));
    wetness*=1.-groveShade*plantLike*.29*matt;
    rough=mix(rough,.79,groveShade*plantLike*matt*.43);
  }
  float pebblePatina=kind==20?grovePebblePatina(p.z,dist,uv.y,.53*tile.r+.47*fine.g):0.;
  if(pebblePatina>.002){
    // Darkened, earth-stained footing. Light chips at the crown remain.
    base*=mix(vec3(1.),vec3(.53,.61,.55),pebblePatina);
    rough=mix(rough,.77,pebblePatina*.57);
    gloss*=1.-.47*pebblePatina;
  }
  vec4 bridgeFinish=kind==29?satsukiDeck(p,uv,original,dist,fine,tile):vec4(0.);
  if(bridgeFinish.w>.002){
    float damp=bridgeFinish.x*bridgeFinish.w;
    float puddle=bridgeFinish.y*bridgeFinish.w;
    float scuff=bridgeFinish.z*bridgeFinish.w;
    vec3 washed=vec3(dot(base,vec3(.295,.599,.106)))*vec3(.891,.941,.897);
    base=mix(base,washed,.30*bridgeFinish.w);
    base*=mix(vec3(1.),vec3(.51,.61,.58),.55*damp+.24*puddle);
    base=mix(base,base*vec3(1.22,1.13,.95),.32*scuff);
    rough=mix(rough,.36,.60*puddle);
    wetness=max(wetness,.70*damp+.18*puddle);
    gloss+=.11*puddle;
  }
  vec3 deckRain=kind==29?entryDeckRain(p,uv,original.y,dist):vec3(0.);
  deckRain=max(deckRain,vec3(.13*bridgeFinish.x,.38*bridgeFinish.y,.10*bridgeFinish.z)*bridgeFinish.w);
  if(deckRain.x>.006||deckRain.y>.006){
    // Capillary darkening remains in the wood; only shallow pools
    // reflect the broken canopy. Both effects stay on each board.
    base*=mix(vec3(1.),vec3(.661,.723,.705),.42*deckRain.x+.22*deckRain.y);
    wetness=max(wetness,deckRain.x*.77+deckRain.y*.12);
    rough=mix(rough,.29,.59*deckRain.y);
  }
  // Long cedar bark fissures continue across more than one texture tile.
  // The vertical trunk gets readable macro relief; do not tint the moss,
  // upward-facing roots, landmark wood, or other materials.
  if((kind==2||kind==38||kind==47)&&moss<.89&&dist<32.){
    float u=.83*p.x+.557*p.z;
    float curl=n(vec2(u*.28,p.y*.073)+.033*tile.g);
    float longitudinal=n(vec2(u*2.87+.39*curl,p.y*.094+.031*coarse));
    float fiber=n(vec2(u*6.74+.32*curl,p.y*.297+.03*tile.b));
    vec3 bark=cedarBarkFinish(longitudinal,fiber,coarse,tile.r,moss,abs(original.y),dist);
    vec3 oldFibre=base*vec3(.58,.62,.59);
    vec3 raised=base*vec3(1.14,1.10,1.025)+vec3(.065,.054,.041);
    base=mix(base,oldFibre,.69*bark.x);
    base=mix(base,raised,(.46*bark.y+.15*bark.z)*(1.-.61*bark.x));
    seamShade*=1.-.20*bark.x;
    rough=mix(rough,.86,.28*bark.y);
  }
  float mossResponse=kind==18||kind==28||kind==43||kind==45?1.:moss;
  float dew=.0,mossFiberTexture=.55,mossFiberWeight=.0;
  if(mossResponse>.075&&dist<20.&&kind!=9){
    vec2 uv,dx,dy;
    vec3 blend=abs(N);
    int tangent=blend.x>blend.y&&blend.x>blend.z?0:blend.y>blend.z?1:2;
    if(tangent==0){uv=p.zy;dx=dpdx.zy;dy=dpdy.zy;}
    else if(tangent==1){uv=p.xz;dx=dpdx.xz;dy=dpdy.xz;}
    else{uv=p.xy;dx=dpdx.xy;dy=dpdy.xy;}
    float scale=mix(.83,1.41,bakedMoss);
    vec4 micro=textureGrad(mossMicro,uv*scale,dx*scale,dy*scale);
    float rim=(1.-smoothstep(8.,20.,dist))*smoothstep(.075,.91,mossResponse);
    float tint=smoothstep(.15,.75,micro.b);
    vec3 tip=mix(vec3(.59,.715,.55),vec3(1.33,1.21,.956),tint);
    tip=mix(tip,mix(vec3(.60,.75,.68),vec3(1.17,1.22,1.05),tint),rockGrove);
    float grainBend=kind==28?.42:1.15;
    vec2 flex=(micro.rg-.5)*grainBend*rim;
    vec3 slope=tangent==0?vec3(0.,flex.y,flex.x):
      tangent==1?vec3(flex.x,0.,flex.y):vec3(flex.x,flex.y,0.);
    if(bakedMoss>.04&&dist<12.&&max(blend.x,max(blend.y,blend.z))<.94){
      // Blend the neighboring projection only at a close fold; changing
      // from top to side never leaves a rectangular seam in the moss.
      vec3 w=blend*blend;
      int secondary=tangent==0?(w.y>w.z?1:2):tangent==1?(w.x>w.z?0:2):(w.x>w.y?0:1);
      vec2 uvB=secondary==0?p.zy:secondary==1?p.xz:p.xy;
      vec2 dxB=secondary==0?dpdx.zy:secondary==1?dpdx.xz:dpdx.xy;
      vec2 dyB=secondary==0?dpdy.zy:secondary==1?dpdy.xz:dpdy.xy;
      vec4 second=textureGrad(mossMicro,uvB*scale+vec2(.19,.37),dxB*scale,dyB*scale);
      vec2 b=(second.rg-.5)*grainBend*rim;
      vec3 normalB=secondary==0?vec3(0.,b.y,b.x):secondary==1?vec3(b.x,0.,b.y):vec3(b.x,b.y,0.);
      float wB=(secondary==0?w.x:secondary==1?w.y:w.z)/max(.01,w.x+w.y+w.z);
      slope=mix(slope,normalB,wB*bakedMoss);
      micro=mix(micro,second,wB*bakedMoss*.77);
    }
    float fineGreen=smoothstep(.32,.66,micro.b);
    mossFiberTexture=.24+.76*micro.b;
    mossFiberWeight=.84*rim*bakedMoss;
    vec3 leafDark=vec3(.64,.79,.64),leafVeil=vec3(1.27,1.18,.91);
    tip=mix(tip,mix(leafDark,leafVeil,fineGreen),bakedMoss*.69);
    // Different colonies age on the wet stone, in the shade, or where
    // sun reaches the upper edge. Preserve leaf-scale bump and dampness.
    vec3 colony=mossSpeciesTint(coarse,tile.g,wetness,.5+.5*N.y);
    tip*=mix(vec3(1.),colony,.67);
    base*=mix(vec3(1.),tip,(kind==28?.46:.90)*rim);
    N=normalize(N+(slope-N*dot(slope,N)));
    dew=mix(micro.a,max(0.,micro.a-.168)*1.36,bakedMoss)*rim;
  }
  if(barkMix>.002&&dist<21.&&(kind==2||kind==14||kind==38||kind==42||kind==44||kind==47||kind==79)){
    float barkWeight=barkMix*barkDetailWeight(p.z,dist,original.y,moss);
    if(barkWeight>.003){
      // Follow the actual limb's longitudinal UV, not world up: a
      // horizontal or leaning bough must never acquire vertical pinstripes.
      float packed=kind==42||kind==44||kind==47||kind==79?1.:0.;
      vec2 scaleBark=mix(vec2(1.52,.69),vec2(4.3,5.2),packed);
      vec2 grainUV=uv*scaleBark;
      vec2 gx=du*scaleBark,gy=dv*scaleBark;
      float determinant=gx.x*gy.y-gy.x*gx.y;
      vec3 across=dpdx*gy.y-dpdy*gx.y,along=dpdy*gx.x-dpdx*gy.x;
      float valid=smoothstep(1e-11,2e-9,abs(determinant));
      float handed=sign(determinant);
      across*=handed*inversesqrt(max(1e-12,dot(across,across)));
      along*=handed*inversesqrt(max(1e-12,dot(along,along)));
      // A vertical cedar's old circumference UV can collapse at its
      // silhouette. Keep a world-projected, still longitudinal strip
      // there instead of losing all the freshly authored physical bark.
      float alternate=kind==2?(1.-valid):0.;
      barkWeight*=max(valid,alternate*.76);
      vec4 ink=textureGrad(surfaceColor,vec3(grainUV,7.),gx,gy);
      vec4 relief=textureGrad(surfaceRelief,vec3(grainUV,7.),gx,gy);
      if(alternate>.003){
        bool side=abs(original.x)>abs(original.z);
        vec2 uv2=side?p.zy*scaleBark:p.xy*scaleBark;
        vec2 dx2=side?dpdx.zy*scaleBark:dpdx.xy*scaleBark;
        vec2 dy2=side?dpdy.zy*scaleBark:dpdy.xy*scaleBark;
        vec3 worldAcross=side?vec3(0.,0.,1.):vec3(1.,0.,0.);
        worldAcross=normalize(worldAcross-N*dot(worldAcross,N)+vec3(.00001));
        vec3 worldAlong=normalize(vec3(0.,1.,0.)-N*N.y+vec3(.00001));
        ink=mix(ink,textureGrad(surfaceColor,vec3(uv2,7.),dx2,dy2),alternate);
        relief=mix(relief,textureGrad(surfaceRelief,vec3(uv2,7.),dx2,dy2),alternate);
        across=mix(across,worldAcross,alternate);along=mix(along,worldAlong,alternate);
      }
      vec3 pigment=ink.rgb;
      vec3 ratio=clamp(pigment/vec3(.212,.152,.108),vec3(.57),vec3(1.58));
      float nearPlate=1.-smoothstep(3.2,8.8,dist);
      base*=mix(vec3(1.),ratio,barkWeight*(.47+.12*nearPlate));
      base=mix(base,pigment,barkWeight*(.17+.07*nearPlate));
      vec3 slope=across*(.5-relief.r)+along*(relief.g-.5);
      slope-=N*dot(slope,N);
      N=normalize(N+slope*barkWeight*(1.05+.13*nearPlate));
      rough=mix(rough,relief.b,barkWeight*.51);
      seamShade*=1.-barkWeight*.15*(1.-smoothstep(.54,.83,relief.a));
    }
  }
  // Moss colonies retain their collective cushion form even in deep
  // diffuse shade. A thin organic frontier blends against damp mineral
  // surfaces; high-frequency contrast is lower than the granular stone.
  float felt=mossFeltWeight(p.z,dist);
  if(felt>.003&&(kind==0||kind==1||kind==18||kind==28||kind==43||kind==45||kind==41||kind==36||kind==73)){
    bool fiberMat=kind==18||kind==28||kind==43||kind==45;
    float colony=fiberMat?1.:moss;
    float boundary=fiberMat?0.:mossSoilBoundary(colony,.67*coarse+.33*tile.g);
    float leafLight=.51*mossFiberTexture+.31*tile.g+.18*fine.r;
    float fresh=smoothstep(.29,.74,.58*coarse+.42*tile.g);
    vec3 loam=mix(vec3(.126,.154,.103),vec3(.249,.268,.170),fresh);
    base=mix(base,loam,boundary*felt*.33);
    float pile=smoothstep(.47,.94,colony)*felt*(fiberMat?.72:.88);
    vec3 shaded=mix(vec3(.048,.158,.095),vec3(.123,.249,.119),fresh);
    vec3 tips=mix(vec3(.193,.353,.136),vec3(.34,.438,.174),fresh);
    vec3 velvet=mix(shaded,tips,smoothstep(.26,.78,leafLight));
    base=mix(base,max(velvet,base*.88),pile*.40);
    rough=mix(rough,.86,pile*.41);
    seamShade*=1.-boundary*felt*.13;
  }
  if(underside&&(kind==49||kind==50||kind==54||kind==58||kind==86)){
    base*=vec3(.91,1.02,.88);
    wetness*=.48;rough=max(.49,rough);
    gloss*=.70;
  }
  float broadFloor=grovePenumbra(p,original,kind,uv);
  float beam=visibleSun(p,N,broadFloor);
  const vec3 skylightDirection=normalize(vec3(-.37,.71,-.58));
  float treeGap=dist<58.?lightPools(p.xz+vec2(.41,.35)*min(6.,dist*.12)*(1.-broadFloor)):0.;
  // Leaves retain the good bright edge response; exposed mineral and
  // earth receive the softer average through the upper canopy openings.
  float indirectFloor=0.;
  if(broadFloor>.012){
    float width=kind==0?uv.x:p.x-(4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034));
    indirectFloor=groveFloorBounce(p.z,width,(coarse-.5)*2.);
  }
  float gladeFill=.15*smoothstep(.15,.74,treeGap)+.044;
  beam=mix(beam,beam*.64+gladeFill*.33+indirectFloor*.145,broadFloor*.78);
  float skyBounce=max(0.,dot(N,skylightDirection));
  float face=leaf?.095+.905*abs(dot(N,sun)):max(0.,dot(N,sun));
  float top=.5+.5*N.y,canopy=(.59+.41*beam)*(1.-openness)+openness;
  vec3 sky=mix(vec3(.234,.299,.353),vec3(.72,.825,.927),top);
  if(probeMix>.01)sky=mix(sky,forestFill(N),probeMix*(1.-openness)*.71);
  vec3 bounce=mix(vec3(.157,.198,.064),vec3(.183,.188,.085),rockGrove*.72)
    *(1.-top*.62)*(.51+garden*.43);
  vec3 fill=(sky+bounce)*(.77+.29*coarse)*(.75+.25*canopy);
  // Shaded wood has green-blue diffuse fill only; sunlight through the
  // broken upper canopy brings back the crisp chartreuse at leaf edges.
  fill*=mix(vec3(1.),vec3(.79,.885,.886)+vec3(.157,.104,.044)*beam,rockGrove*.77);
  // Soft opposing sky windows interrupt the wall of uniform shadow.
  // Blend in world coordinates so they are stable through a camera turn.
  float pocketLight=0.;
  if(grove>.03){
    vec2 w0=(p.xz-vec2(-6.1,292.5))*vec2(.118,.09);
    vec2 w1=(p.xz-vec2(4.1,281.9))*vec2(.146,.126);
    float lowLight=(1.-smoothstep(16.,35.,dist))*.48+.52;
    pocketLight=max(.86*exp(-dot(w0,w0)),exp(-dot(w1,w1)))*grove*lowLight;
    // The damp glade is cool, but bounced earth and leaf litter warm the
    // underside of low branches. Dapple still comes from the shadow map.
    float lo=1.-smoothstep(1.1,6.1,p.y-eye.y);
    fill+=pocketLight*mix(vec3(.12,.245,.221),vec3(.197,.221,.133),lo)*(.40+.60*top);
  }
  // Keep the bright patches associated with actual mesh shadows. Cool
  // diffuse sky fills the back of each object, not its specular layer.
  fill*=1.-.17*(1.-beam)*(1.-openness)*(.26+.74*(1.-top));
  fill+=vec3(.18,.39,.42)*treeGap*(.20+.80*skyBounce)*(1.-openness);
  if(diffuseMix>.007&&dist<52.&&p.z>12.&&p.z<546.){
    // Fold dynamic direct light over the baked skylight access. The
    // bake can color the shade but never moves a cast shadow or a beam.
    bool woodWall=kind==2||kind==14||kind==37||kind==38||kind==42||kind==44||kind==47||kind==64||kind==70||kind==71||kind==79;
    float upper=leaf?.81:woodWall?.48+.43*smoothstep(.13,.62,uv.y):.16+.17*(1.-top);
    float influence=smoothstep(12.,23.,p.z)*(1.-smoothstep(528.,546.,p.z));
    influence*=(1.-openness)*(1.-smoothstep(38.,52.,dist));
    vec3 room=diffuseField(p,N,upper);
    fill*=mix(vec3(1.),room,influence);
  }

  if(contactMix>.003&&kind==0&&dist<21.){
    // Blender visibility at the actual terrain surface, independent of
    // directional sun shadows. This tightens the shaded gaps under
    // adjacent stones and old wood without darkening open trail.
    vec2 occlusion=groundContact(p,uv.x);
    float local=1.-smoothstep(12.,21.,dist);
    fill*=mix(vec3(1.),vec3(pow(occlusion.x,.78)),local*.85);
    fill+=vec3(.015,.045,.022)*occlusion.y*local;
  }
  vec3 daylight=mix(vec3(2.94,2.417,1.64),vec3(3.24,2.57,1.694),rockGrove*.71);
  daylight=mix(daylight,vec3(2.73,2.675,2.492),openness*.74);
  daylight=mix(daylight,vec3(2.73,2.486,1.985),broadFloor*(.71-.20*indirectFloor));
  fill+=vec3(.093,.105,.084)*broadFloor*(1.-beam*.71)*(.37+.37*treeGap+.19*indirectFloor);
  vec3 direct=daylight*face*beam;
  direct*=1.+treeGap*(.40+.15*(leaf?1.:0.))*(1.-openness);
  vec2 nearWindow=(p.xz-vec2(1.12,296.4))*vec2(.245,.16);
  vec2 farWindow=(p.xz-vec2(-3.23,312.5))*vec2(.185,.115);
  float windows=max(exp(-dot(nearWindow,nearWindow)),.76*exp(-dot(farWindow,farWindow)));
  float falling=smoothstep(22.,31.,p.y)*(1.-smoothstep(35.,43.,p.y));
  vec3 reflectedLeaves=vec3(.26,.34,.176)*grove*windows*falling*(.39+.61*top);
  if(kind==61||kind==78||kind==81)fill+=vec3(.17,.162,.115)*(.63+.37*top);
  // Side-facing old wood gets a neutral reflected tone rather than
  // borrowing the saturated green coat of ground moss or young needles.
  bool timberWall=kind==2||kind==14||kind==37||kind==38||kind==42||kind==44||kind==47||kind==64||kind==70||kind==71||kind==79;
  if(timberWall&&dist<29.){
    float graphite=(1.-moss)*smoothstep(.32,.76,.65*coarse+.35*tile.r);
    float ash=.15+.22*smoothstep(.27,.79,breakup);
    float side=1.-smoothstep(.10,.71,max(N.y,0.));
    vec3 reflectedWood=mix(vec3(.31,.26,.19),vec3(.47,.42,.32),ash);
    base=mix(base,reflectedWood,graphite*side*(.18+.25*rockGrove)*(1.-smoothstep(17.,29.,dist)));
  }
  // In contact shadow, ambient bounce from the real earth is still
  // present on the exposed wooden crown. Avoid a pitch-black ribbon.
  // Nearby small dry granite shows damp umber at contact, while its
  // hard quartz crown can remain pale. Use a shared soil-color field
  // along the moss path rather than applying an identical gray tint.
  if((kind==1||kind==52)&&dist<18.&&p.z>270.&&p.z<318.){
    float stonePath=4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034);
    float dryEdge=1.-smoothstep(1.60,2.46,abs(p.x-stonePath));
    float contact=(1.-smoothstep(.13,.78,original.y))*.70+.30*smoothstep(.27,.78,coarse);
    float tint=dryEdge*contact*(1.-smoothstep(9.,18.,dist))*(1.-moss);
    vec3 soil=mix(vec3(.245,.225,.181),vec3(.453,.411,.337),.55*tile.r+.45*fine.r);
    base=mix(base,soil,tint*.36);
  }
  if(kind==31&&dist<16.){
    float crown=rootSkinWeight(p.z,dist,original.y,moss);
    vec3 wood=wornRootSkin(uv,fine.r,coarse,tile.g);
    base=mix(base,max(wood,base*.97),crown*.81);
    fill+=vec3(.184,.156,.120)*crown*(.70+.30*top)*(1.-.45*beam);
    rough=mix(rough,.78,crown*.44);
    // Weathered root crowns along the walked moss-valley soil retain
    // the damp bark grain but show a little mineral soil rubbed into it.
    float rootPath=4.*sin(p.z*.071)-1.65*sin(p.z*.139)+6.*sin(p.z*.034);
    float runner=smoothstep(274.,279.,p.z)*(1.-smoothstep(315.,321.,p.z))*
      (1.-smoothstep(1.35,2.87,abs(p.x-rootPath)))*smoothstep(.08,.68,original.y);
    float grit=smoothstep(.24,.77,.55*tile.g+.31*fine.r+.14*coarse);
    vec3 dusty=mix(vec3(.30,.24,.16),vec3(.43,.36,.24),fine.r);
    vec3 treadWood=mix(wood*vec3(.94,.96,.94),dusty,.16*grit);
    base=mix(base,max(treadWood,base*.96),runner*.68);
    fill+=vec3(.060,.049,.031)*runner*(1.-.58*beam);
    rough=mix(rough,.83,runner*.41);
  }
  float gradeLight=kind==24&&lightness>1.10?.99:lightness;
  vec3 c=base*base*(fill*(.90+.10*seamShade)+direct*(.64+.36*seamShade)+reflectedLeaves)*gradeLight*gradeLight+windowReflection;
  bool porous=kind==18||kind==28||kind==43||kind==45||kind==69;
  // Porous moss: an optical fiber layer, not wet plastic or self-luminous paint.
  // Respect actual sun visibility, coarse surface normal and underlying color.
  float carpet=porous?1.:smoothstep(.12,.90,moss);
  if(!leaf&&carpet>.015&&dist<31.&&kind!=52&&kind!=24&&kind!=27&&kind!=4){
    float textureLight=mix(.57*tile.r+.29*fine.g+.14*coarse,mossFiberTexture,mossFiberWeight);
    float macroFacing=max(0.,dot(original,-dir));
    float macroSun=dot(original,sun);
    vec3 fiber=mossFiberResponse(carpet,dist,macroFacing,macroSun,beam,textureLight,max(wetness,.22));
    vec3 pigment=base*base*gradeLight*gradeLight;
    c=(c-windowReflection)*fiber.x+windowReflection;
    c+=pigment*(daylight*vec3(.78,1.14,.65)*fiber.y+
                vec3(1.51,1.66,.67)*fiber.z);
  }
  float coat=wetness*(1.-moss*.89);
  float r=mix(max(.43,rough),.217,coat*.94);
  r=max(r,moss*.78+.07);
  if(leaf)r=(kind==54||kind==58||kind==86)?rough:kind==50?max(.243,rough-.094*bladeWet):kind==49?.296+.30*fine.r:.37+.30*fine.r;
  if((kind==6||kind==25||kind==40)&&dist<38.)
    r=mix(r,rough,(1.-smoothstep(15.,38.,dist))*.84);
  bool mature=kind==44||kind==47||kind==79;
  float barkWet=smoothstep(.52,.77,coarse*.57+.43*tile.b);
  if(mature)r=max(r,.77-.22*barkWet);
  if(porous)r=.82+.13*fine.r;
  vec3 f0=mix(vec3(.033,.036,.032),vec3(.022,.025,.025),coat);
  if(kind==59)f0=mix(vec3(.17,.21,.19),vec3(.41,.45,.42),smoothstep(.27,.73,.52*tile.r+.48*fine.r));
  if(kind==7)f0=mix(mix(vec3(.128,.164,.173),vec3(.304,.341,.348),fine.b),
                    vec3(.099,.115,.106),wirePatina*.73);
  if(leaf)f0=kind==50?vec3(.024,.028,.022)+vec3(.007)*bladeWet:vec3(.025,.031,.018);
  float facingView=clamp(dot(N,-dir),0.,1.);
  vec3 reflected=reflect(dir,N);
  vec3 spec=ggxSun(N,-dir,sun,r,f0);
  vec3 incoming=mix(vec3(.081,.145,.207),vec3(.41,.53,.63),top);
  if(probeMix>.01&&dist<22.&&((leaf&&dist<10.)||coat>.27)){
    vec3 capture=probe(reflected,1.6+5.4*r);
    incoming=mix(incoming,capture/(1.+.55*capture),probeMix*.71*(1.-openness));
  }
  float exposed=clamp((.17+.83*gloss)*(1.-moss*.71)+coat*.61+(leaf?.21:0.),.02,1.);
  if(mature)exposed*=.26+.22*barkWet;
  if(kind==50)exposed*=.54+.43*bladeWet;
  if(leaf)exposed*=1.+treeGap*max(0.,skyBounce)*.23;
  if(kind==6||kind==25||kind==40){
    float optical=kind==6?crownOptics:kind==25?needleOptics:broadleafOptics;
    exposed*=nearCardGloss(kind,dist,optical,facingView);
  }
  if(kind==26||kind==41||kind==36)exposed*=1.+treeGap*coat*.48;
  c+=exposed*beam*seamShade*min(vec3(1.29),spec*vec3(2.91,2.37,1.69));
  if(leafDew>.01){
    float glint=pow(max(0.,dot(reflected,sun)),79.);
    c+=leafDew*glint*beam*vec3(.195,.24,.221);
  }
  if(dew>.01){
    float glisten=pow(max(0.,dot(reflected,sun)),42.);
    c+=dew*glisten*beam*vec3(.19,.251,.221);
  }
  c+=exposed*schlick(f0,facingView)*incoming*(.48+.52*canopy)*(1.-r*.56)*.90;
  if(deckRain.y>.004||deckRain.z>.01){
    float glance=pow(1.-facingView,2.55);
    float lacquer=.27+.73*glance;
    // Directions come from the same existing probe. Display does not
    // depend on a new texture or widen screen-space post effects.
    vec3 skyLacquer=mix(vec3(.112,.170,.174),incoming,.58);
    float patina=.18+.28*deckRain.z;
    float puddleMask=deckRain.y*lacquer*(.77+.46*beam);
    c=mix(c,c*.72+skyLacquer*(.44+.36*canopy),min(.62,puddleMask*1.29));
    c+=patina*deckRain.y*vec3(.202,.182,.119)*pow(max(0.,dot(reflected,sun)),46.)*beam;
  }
  if(leaf){
    float back=max(0.,dot(-N,sun)),through=pow(facing,2.1);
    if(kind==50){
      float tissue=(1.-.62*bladeRib)*(.34+.66*bladeAge);
      vec3 transmission=vec3(.115,.230,.042);
      c+=transmission*(.043+.072*top+(pow(back,1.61)*beam*(.14+.32*through)))*tissue;
    }else if(kind==86){
      vec3 transmission=mix(vec3(.070,.141,.045),vec3(.144,.252,.077),bladeAge);
      c+=transmission*(.55+.45*leafTransmission)*beam*(.048+.44*pow(back,1.58))*(.38+.62*through)*(1.-.36*top);
    }else if(kind==54||kind==58){
      vec3 transmission=mix(vec3(.103,.216,.070),vec3(.31,.388,.081),bladeAge*.61);
      float tissue=(.51+.53*leafTransmission)*(1.-.31*bladeRib);
      c+=transmission*tissue*beam*(.073+.62*pow(back,1.50))*(.39+.61*through)*(1.-.39*top);
    }else if((kind==6||kind==25||kind==40)&&dist<38.){
      vec3 neutral=vec3(.171,.299,.054);
      vec3 tissue=mix(vec3(.089,.164,.044),vec3(.229,.297,.078),bladeAge);
      float vein=kind==6?mix(.37+.79*crownOptics,1.,smoothstep(9.,24.,dist)):
        kind==25?mix(.32+.68*needleOptics,1.,smoothstep(12.,30.,dist)):
        kind==40?mix(.40+.66*broadleafOptics,1.,smoothstep(12.,30.,dist)):1.;
      c+=mix(neutral,tissue,1.-smoothstep(15.,38.,dist))*beam*(.13+back*.57)*(.38+.62*through)*(1.-.39*top)*vein;
    }else c+=vec3(.171,.299,.054)*beam*(.13+back*.57)*(.38+.62*through)*(1.-.39*top)*(kind==13?.67:1.);
  }
  if(channel>.05){
    float ripple=n(p.xz*vec2(.37,.82)+vec2(.026*time,-.19*time));
    c+=vec3(.024,.042,.036)*smoothstep(.58,.74,ripple)*(.25+.75*beam)*channel;
  }
  // A slight cold response in the darkest exposed mineral light; warm
  // directional highlights remain legible against the shaded ravine.
  float shadowTone=1.-smoothstep(.18,.70,beam);
  if((kind==1||kind==41||kind==36||kind==26||kind==73||kind==76)&&dist<26.){
    float mineralPatch=smoothstep(.35,.75,.54*coarse+.46*tile.g);
    c*=mix(vec3(1.),vec3(.76,.91,1.05),shadowTone*mineralPatch*.21);
  }
  if(kind==4||kind==24||kind==27)c=mix(c,base*base,(kind==24||kind==27)?.79:.67);
  if(kind==15)c+=vec3(.1,.17,.16)*(.23+.54*(1.-tile.r));
  vec3 col=tone(c);
  if(dist<25.&&forestMood>.04&&(kind==18||kind==43||kind==49||kind==54||kind==58||kind==69||kind==86)){
    // Cool reflected light in the near shadows; preserve the contrast
    // between leaf surfaces, deep hollows and rain-dark wood.
    float pocket=1.-smoothstep(.13,.51,col.g);
    float growth=.49+.51*smoothstep(.24,.73,breakup);
    col+=vec3(.025,.040,.025)*growth*pocket*forestMood*(1.-smoothstep(8.,25.,dist));
  }
  float humid=1.-smoothstep(1.75,12.2,p.y-eye.y);
  // Moisture sits under the crowns and in open pockets of the ravine.
  // The camera never carries a uniform veil over nearby hard surfaces.
  float ravineAir=riverAir*(1.-openness);
  float lowBank=(1.-smoothstep(2.7,10.2,p.y-eye.y));
  float lee=lowBank*smoothstep(-5.4,5.1,abs(p.x-eye.x)-4.8);
  float fogScale=(.0168+.0085*garden)*(.68+.43*humid)*(1.-.92*openness);
  fogScale*=1.-ravineAir*(.24-.075*lee);
  fogScale*=mix(1.,.88,forestMood);
  fogScale*=layeredAirScale(dist,p.y-eye.y,ravineAir,lee,openness);
  fogScale*=ravineAirDepth(eye.z,dist,riverAir,openness);
  // Give the near trunks true contrast; light from gaps is visible only
  // across the middle of the forest, not as a milky camera overlay.
  fogScale*=1.+pocketLight*.37*smoothstep(7.,19.,dist);

  float mist=1.-exp(-pow(max(0.,dist-1.75*ravineAir)*fogScale,1.47));
  if(kind==7||kind==59||kind==60)mist*=1.-.41*(1.-smoothstep(2.,17.,dist))*ravineAir;
  mist=mix(mist,1.,smoothstep(37.5,52.,dist)*(1.-openness));
  vec3 fog=distantForestFog(opaqueGroveFog(humid,lee,ravineAir,facing),p,N,dist,riverAir,openness,kind,lightness);
  col=mix(col,fog,mist);
  if((kind==6||kind==25||kind==40)&&dist<26.){
    float pale=paleCardWeight(kind,dist,col,mist);
    float leafDepth=kind==6?crownOptics:kind==25?needleOptics:broadleafOptics;
    float seams=smoothstep(.13,.79,leafDepth)*(.68+.32*fine.r);
    float plant=pale*(.78+.22*seams)*(1.-.26*beam);
    vec3 pigment=col*mix(vec3(.64,.84,.62),vec3(.79,.94,.75),seams);
    col=mix(col,pigment,plant);
  }
  col+=vec3(.46,.365,.22)*pow(facing,18.)*(.046+.157*mist);
  pixel=vec4(col,opacity);
}`,waterFragment=`#version 300 es
precision highp float;
in vec3 world,normal;
in vec2 uv;
in float lightness;
flat in int kind;
out vec4 pixel;
${camera}${light}${textureFunctions}${waterOptics}
`,forestVolumeFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec2 xy;
out vec4 pixel;
uniform highp sampler2D zBuffer;
uniform sampler2DShadow shade;
uniform vec2 texel;
uniform float garden,lowCost;
${camera}${light}${contactLight}${sceneLight}${beamPathGLSL}${beamIntegrationGLSL}${forestVolumeGLSL}
void main(){
  vec2 p=.5+.5*xy;
  float z=cameraDepth(p);
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  pixel=vec4(forestVolume(ray,z,jitter,lowCost,true),volumeDepth(z));
}`,finishFragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec2 xy;
out vec4 pixel;
uniform sampler2D colorBuffer;
uniform highp sampler2D zBuffer;
uniform sampler2DShadow shade;
uniform vec2 texel;
uniform float garden, lowCost;
${camera}${light}${contactLight}${sceneLight}${silhouetteGLSL}${beamPathGLSL}${beamIntegrationGLSL}${fieldGradeGLSL}${shadowToeGLSL}${riverMistGLSL}${forestVolumeGLSL}${volumeUpsampleGLSL}
void main(){
  vec2 p=.5+.5*xy;
  vec3 centre=texture(colorBuffer,p).rgb;
  float z=cameraDepth(p);
  vec3 l=texture(colorBuffer,p-vec2(texel.x,0.)).rgb;
  vec3 r=texture(colorBuffer,p+vec2(texel.x,0.)).rgb;
  vec3 d=texture(colorBuffer,p-vec2(0.,texel.y)).rgb;
  vec3 u=texture(colorBuffer,p+vec2(0.,texel.y)).rgb;
  vec3 close=(l+r+d+u)*.25;
  float resolvedEdge;
  vec3 c=settleSilhouette(p,centre,l,r,d,u,z,lowCost,resolvedEdge);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(z<24.){
    float near=contactOcclusion(p,z,lowCost)*(1.-smoothstep(11.,24.,z));
    c*=1.-vec3(.49,.43,.35)*pow(near,.89);
  }
  vec3 ray=normalize(forward+xy.x*rightDir/lens.x+xy.y*upDir/lens.y);
  vec3 shafts=volumeAvailable>.5?sampleVolume(p,z):forestVolume(ray,z,jitter,lowCost,false);
  c+=shafts;
  float moisture=riverMoisture(ray,min(37.,z/max(.31,dot(ray,forward))));
  if(moisture>.001){
    float luminance=.22+.52*smoothstep(.12,.84,max(c.r,max(c.g,c.b)));
    vec3 whiten=mix(vec3(.49,.61,.58),vec3(.87,.91,.835),luminance);
    c=mix(c,whiten,moisture*(.65+.35*smoothstep(-.50,.41,dot(ray,sun))));
  }
  vec3 edges=centre-close;
  c+=clamp(edges,vec3(-.049),vec3(.049))*(lowCost>.5?.095:.185)*(1.-resolvedEdge*1.51);
  float glow=max(0.,max(close.r,max(close.g,close.b))-.81);
  c+=glow*glow*vec3(.170,.121,.064);
  // Soft rolloff protects sky and wet-rock highlights; the black
  // point stays low rather than adding a green haze across the picture.
  c=forestShadowToe(c,forestMood,openness);
  vec3 shoulder=max(vec3(0.),c-.69);
  c-=.19*shoulder*shoulder;
  float photographic=clamp(.16+.51*forestMood+.257*riverAir+.18*garden,0.,.81)*(1.-openness);
  c=fieldGrade(c,photographic);
  c*=1.-.091*dot(xy,xy);
  pixel=vec4(c+(jitter-.5)/238.,1.);
}`;var SHEETS=["base.webp","relief.webp"];function image(url){return new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>resolve(img),img.onerror=reject,img.src=new URL(url,import.meta.url).href})}var surfaceSourceSize=672,surfaceAtlasSize=low=>low?384:768;var surfaceDetailNear=z=>z>=21,DETAILS=["surface-hd.webp","relief-hd.webp"];function loadMaterials(gl3,low){let target=gl3.TEXTURE_2D_ARRAY;function reserve(tile,layers2=6){return SHEETS.map((_,i)=>{let texture=gl3.createTexture();gl3.activeTexture(gl3.TEXTURE0+6+i),gl3.bindTexture(target,texture),gl3.texStorage3D(target,1+Math.floor(Math.log2(tile)),gl3.RGBA8,tile,tile,layers2),gl3.texParameteri(target,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(target,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(target,gl3.TEXTURE_WRAP_S,gl3.REPEAT),gl3.texParameteri(target,gl3.TEXTURE_WRAP_T,gl3.REPEAT);let aniso=gl3.getExtension("EXT_texture_filter_anisotropic");return aniso&&gl3.texParameterf(target,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(low?2:6,gl3.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT))),{tex:texture,usable:!!texture&&gl3.getError()===gl3.NO_ERROR}})}let initial=low?256:512,textures=reserve(initial);function mount(img,id,group,tile,from){if(!group[id].usable||gl3.isContextLost()||img.naturalWidth!==from*3||img.naturalHeight!==from*2)return!1;let scaling=document.createElement("canvas");scaling.width=scaling.height=tile;let ctx=scaling.getContext("2d",{willReadFrequently:!0});if(!ctx)return!1;ctx.globalCompositeOperation="copy",gl3.activeTexture(gl3.TEXTURE0+6+id),gl3.bindTexture(target,group[id].tex);for(let i=0;i<6;i++){ctx.drawImage(img,i%3*from,Math.floor(i/3)*from,from,from,0,0,tile,tile);let data=ctx.getImageData(0,0,tile,tile).data;gl3.texSubImage3D(target,0,0,0,i,tile,tile,1,gl3.RGBA,gl3.UNSIGNED_BYTE,data)}return gl3.generateMipmap(target),!gl3.isContextLost()&&gl3.getError()===gl3.NO_ERROR}let enhanced=null,barkSlot=!1;function details(){return enhanced||(enhanced=Promise.all([surfaces2,...DETAILS.map(n=>image("./materials/"+n+(n==="relief-hd.webp"?"?v=2":"?v=1")))]).then(result=>{if(!result[0]||gl3.isContextLost()||result.slice(1).some(img=>img.naturalWidth!==3*surfaceSourceSize||img.naturalHeight!==2*surfaceSourceSize))return!1;let tile=surfaceAtlasSize(low),next=reserve(tile,8),ok=!1,withBark=!0;try{ok=next.every((_,i)=>mount(result[i+1],i,next,tile,surfaceSourceSize))}catch{}if(!ok){for(let entry of next)gl3.deleteTexture(entry.tex);next=reserve(tile,7),withBark=!1;try{ok=next.every((_,i)=>mount(result[i+1],i,next,tile,surfaceSourceSize))}catch{}}if(ok){barkSlot=withBark;for(let entry of textures)gl3.deleteTexture(entry.tex);textures=next}else{for(let i=0;i<textures.length;i++)gl3.activeTexture(gl3.TEXTURE0+6+i),gl3.bindTexture(target,textures[i].tex);for(let entry of next)gl3.deleteTexture(entry.tex)}return ok}).catch(()=>!1)),enhanced}let humusTask=null;function humus(){return humusTask||(humusTask=Promise.all([details(),image("./materials/humus-original.webp?v=20261224.1")]).then(([ok,img])=>{if(!ok||gl3.isContextLost()||img.naturalWidth!==768||img.naturalHeight!==384)return!1;let tile=surfaceAtlasSize(low),c=document.createElement("canvas");c.width=c.height=tile;let ctx=c.getContext("2d",{willReadFrequently:!0});if(!ctx)return!1;ctx.globalCompositeOperation="copy";for(let i=0;i<2;i++)if(ctx.drawImage(img,i*384,0,384,384,0,0,tile,tile),gl3.activeTexture(gl3.TEXTURE0+6+i),gl3.bindTexture(target,textures[i].tex),gl3.texSubImage3D(target,0,0,0,6,tile,tile,1,gl3.RGBA,gl3.UNSIGNED_BYTE,ctx.getImageData(0,0,tile,tile).data),gl3.generateMipmap(target),gl3.isContextLost()||gl3.getError()!==gl3.NO_ERROR)return!1;return!0}).catch(()=>!1)),humusTask}let barkTask=null;function bark(){return barkTask||(barkTask=Promise.all([details(),image("./materials/cedar-bark-original.webp?v=20261224.3")]).then(([ok,img])=>{if(!ok||!barkSlot||gl3.isContextLost()||img.naturalWidth!==768||img.naturalHeight!==384)return!1;let tile=surfaceAtlasSize(low),c=document.createElement("canvas");c.width=c.height=tile;let ctx=c.getContext("2d",{willReadFrequently:!0});if(!ctx)return!1;ctx.globalCompositeOperation="copy";for(let i=0;i<2;i++)if(ctx.drawImage(img,i*384,0,384,384,0,0,tile,tile),gl3.activeTexture(gl3.TEXTURE0+6+i),gl3.bindTexture(target,textures[i].tex),gl3.texSubImage3D(target,0,0,0,7,tile,tile,1,gl3.RGBA,gl3.UNSIGNED_BYTE,ctx.getImageData(0,0,tile,tile).data),gl3.generateMipmap(target),gl3.isContextLost()||gl3.getError()!==gl3.NO_ERROR)return!1;return!0}).catch(()=>!1)),barkTask}let lighting=gl3.createTexture(),target2=gl3.TEXTURE_2D;gl3.activeTexture(gl3.TEXTURE8),gl3.bindTexture(target2,lighting),gl3.texImage2D(target2,0,gl3.RGBA,1,1,0,gl3.RGBA,gl3.UNSIGNED_BYTE,new Uint8Array([0,0,0,255])),gl3.texParameteri(target2,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(target2,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE);let probe=!!lighting&&gl3.getError()===gl3.NO_ERROR?image("./materials/forest-probe.webp").then(img=>gl3.isContextLost()||img.naturalWidth!==256||img.naturalHeight!==128?!1:(gl3.activeTexture(gl3.TEXTURE8),gl3.bindTexture(target2,lighting),gl3.texImage2D(target2,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,img),gl3.texParameteri(target2,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.generateMipmap(target2),gl3.getError()===gl3.NO_ERROR)).catch(()=>!1):Promise.resolve(!1),surfaces2=Promise.all(SHEETS.map((name,i)=>image("./materials/"+name).then(img=>mount(img,i,textures,initial,448)))).then(v=>v.every(Boolean),()=>!1);return{surfaces:surfaces2,probe,details,humus,bark}}function mossMicroTile(n=128){let s=5421371,R=()=>(s=Math.imul(s,1664525)+1013904223>>>0,s*23283064365e-20),sites3=Array.from({length:256},()=>[.14+.72*R(),.14+.72*R(),.39+.48*R(),Math.PI*2*R(),.72+.56*R(),.3+.7*R(),R()]),heights=new Float32Array(n*n),colour=new Float32Array(n*n),water=new Uint8Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let sx=(x+.5)*16/n,sy=(y+.5)*16/n,ix=Math.floor(sx),iy=Math.floor(sy),relief=0,hue=.153,w=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let k=sites3[(iy+j&15)*16+(ix+i&15)],a2=(sx-ix-i-k[0])*k[4],b=(sy-iy-j-k[1])/k[4],r=Math.hypot(a2,b)/k[2];if(r>1.075)continue;let theta=Math.atan2(b,a2)+k[3],arc=.86+.173*Math.cos(7*theta+4.41*r)+.085*Math.sin(11*theta-r*4.1),q=Math.max(0,1-r/arc),h=q**.62*(.73+.24*Math.cos(theta*3-r*13.9));h>relief&&(relief=h,hue=.205+k[5]*.28+h*.44+.16*Math.cos(theta*7+r*16)*q,w=k[6]>.55&&q>.27&&q<.87&&Math.cos(theta*13.7+r*16.4)>.72?(.28+.72*k[6])*h:0)}let p=y*n+x,fine=(Math.sin(x/n*113.0973+y/n*169.646)+Math.cos(x/n*188.496-y/n*144.513))*.016;heights[p]=relief+fine,colour[p]=hue+fine,water[p]=Math.min(255,w*255)}let a=new Uint8Array(n*n*4),byte=v=>Math.max(0,Math.min(255,Math.round(v)));for(let y=0;y<n;y++)for(let x=0;x<n;x++){let p=y*n+x,dx=heights[y*n+(x+n-1)%n]-heights[y*n+(x+1)%n],dy=heights[(y+n-1)%n*n+x]-heights[(y+1)%n*n+x];a[p*4]=byte(127+dx*99),a[p*4+1]=byte(127+dy*99),a[p*4+2]=byte(colour[p]*255),a[p*4+3]=water[p]}return a}var HERO_Z=285.16,heroSite=[path(HERO_Z)-3.26,floor(HERO_Z)-.19,HERO_Z],heroNear=z=>z>=244&&z<=324,STRIDE17=10,record=18,header=16,magic=1498105905;function decodeHero(buffer,position=heroSite){if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<header||buffer.byteLength>2e5)throw Error("YKH1 byte size");let data=new DataView(buffer);if(data.getUint32(0)!==magic||data.getUint16(4,!0)!==record||data.getUint16(6,!0)!==1)throw Error("YKH1 format");let count=data.getUint32(8,!0),indicesCount=data.getUint32(12,!0);if(!count||count>12e3||indicesCount<3||indicesCount%3!==0||indicesCount>27e3||header+count*record+indicesCount*2!==buffer.byteLength)throw Error("YKH1 counts");let vertices=new Float32Array(count*STRIDE17),indices=new Uint32Array(indicesCount);for(let i=0;i<count;i++){let p=header+i*record,k=i*STRIDE17,x=data.getInt16(p,!0)*.001,y=data.getInt16(p+2,!0)*.001,z=data.getInt16(p+4,!0)*.001;if(Math.abs(x)>3||Math.abs(z)>3||y<-.9||y>3.3)throw Error("YKH1 bounds");vertices[k]=x+position[0],vertices[k+1]=y+position[1],vertices[k+2]=z+position[2];let a=data.getInt16(p+6,!0),b=data.getInt16(p+8,!0),c=data.getInt16(p+10,!0),mag=Math.hypot(a,b,c);if(mag<1e4)throw Error("YKH1 normal");vertices[k+3]=a/mag,vertices[k+4]=b/mag,vertices[k+5]=c/mag;let kind=data.getUint8(p+12);if(kind!==41&&kind!==42&&kind!==43)throw Error("YKH1 material");vertices[k+6]=kind,vertices[k+7]=data.getUint8(p+13)/255,vertices[k+8]=data.getUint16(p+14,!0)/65535,vertices[k+9]=data.getUint16(p+16,!0)/65535}for(let i=0,p=header+count*record;i<indicesCount;i++,p+=2){let j=data.getUint16(p,!0);if(j>=count)throw Error("YKH1 index");indices[i]=j}return{vertices,indices}}async function loadHero(){try{let r=await fetch(new URL("./hero/moss-roots.ykm?v=1",import.meta.url));return r.ok?decodeHero(await r.arrayBuffer()):null}catch{return null}}function program(gl3,vert,frag){let p=gl3.createProgram();for(let[type,source]of[[gl3.VERTEX_SHADER,vert],[gl3.FRAGMENT_SHADER,frag]]){let shader=gl3.createShader(type);if(gl3.shaderSource(shader,source),gl3.compileShader(shader),!gl3.getShaderParameter(shader,gl3.COMPILE_STATUS))throw new Error(gl3.getShaderInfoLog(shader));gl3.attachShader(p,shader),gl3.deleteShader(shader)}if(gl3.linkProgram(p),!gl3.getProgramParameter(p,gl3.LINK_STATUS))throw new Error(gl3.getProgramInfoLog(p));let u2={};for(let i=0;i<gl3.getProgramParameter(p,gl3.ACTIVE_UNIFORMS);i++){let name=gl3.getActiveUniform(p,i).name;u2[name]=gl3.getUniformLocation(p,name)}return{p,u:u2}}function deferredProgram(gl3,extension,vert,frag){let queued=!1,temp=null,value=null,done=!1;function start(){if(!(queued||done||gl3.isContextLost())){if(queued=!0,!extension){try{value=program(gl3,vert,frag)}catch{}done=!0;return}if(temp=gl3.createProgram(),!temp){done=!0;return}for(let[type,source]of[[gl3.VERTEX_SHADER,vert],[gl3.FRAGMENT_SHADER,frag]]){let shader=gl3.createShader(type);if(!shader){gl3.deleteProgram(temp),temp=null,done=!0;return}gl3.shaderSource(shader,source),gl3.compileShader(shader),gl3.attachShader(temp,shader),gl3.deleteShader(shader)}gl3.linkProgram(temp)}}function get(){if(!queued&&!done&&start(),done)return value;if(!temp||!gl3.getProgramParameter(temp,extension.COMPLETION_STATUS_KHR))return null;if(done=!0,!gl3.getProgramParameter(temp,gl3.LINK_STATUS))return gl3.deleteProgram(temp),temp=null,null;let u2={};for(let i=0;i<gl3.getProgramParameter(temp,gl3.ACTIVE_UNIFORMS);i++){let key=gl3.getActiveUniform(temp,i).name;u2[key]=gl3.getUniformLocation(temp,key)}return value={p:temp,u:u2},temp=null,value}return{start,get}}function texels(n){let rgba=new Uint8Array(n*n*4),R=random(93931),sum2=new Float32Array(n*n);for(let cells=8;cells<=n;cells*=2){let LUT=Float32Array.from({length:cells*cells},()=>R()-.5),mask=cells-1,weight=.96/(cells/8)**.53;for(let j=0;j<n;j++){let y=j*cells/n,i=Math.floor(y),a=i*cells,b=(i+1&mask)*cells,t=smooth(0,1,y-i);for(let x=0;x<n;x++){let q=x*cells/n,l=Math.floor(q),r=l+1&mask,k=j*n+x,f4=smooth(0,1,q-l),value=mix(mix(LUT[a+l],LUT[a+r],f4),mix(LUT[b+l],LUT[b+r],f4),t);sum2[k]+=value*weight,cells===128&&(rgba[k*4+2]=(value+.5)*255)}}}for(let i=0;i<n*n;i++)rgba[i*4]=Math.min(255,Math.max(0,127+sum2[i]*133)),rgba[i*4+1]=255*R(),rgba[i*4+3]=255;return rgba}function plants(){let c=document.createElement("canvas");c.width=1024,c.height=1024;let ctx=c.getContext("2d"),R=random(304);ctx.fillStyle=ctx.strokeStyle="white",ctx.lineCap="round";function stroke(x,y,a,b,w){ctx.beginPath(),ctx.moveTo(x,y),ctx.lineTo(a,b),ctx.lineWidth=w,ctx.stroke()}function petal(x,y,a,b,w){let dx=a-x,dy=b-y;ctx.beginPath(),ctx.moveTo(x,y),ctx.quadraticCurveTo(x+dx*.54-w*dy,y+dy*.54+w*dx,a,b),ctx.quadraticCurveTo(x+dx*.38+w*dy,y+dy*.38-w*dx,x,y),ctx.fill()}paintFernFrond(ctx,304);for(let i=0;i<50;i++)R();ctx.save(),ctx.translate(512,0);try{paintBakedSugi(ctx)}catch{paintCedarNeedles(ctx,73819,.79)}ctx.restore();for(let i=0;i<348;i++)R();let shrub=random(17411);ctx.save(),ctx.translate(6,518),ctx.scale(500/512,500/512),stroke(255,0,254,485,5.3);let limb=(x,y,dx,dy,t)=>[x+dx*t,y+dy*(.42*t+.58*t*t)];for(let j=0;j<9;j++){let y=27+41.9*j+(shrub()-.5)*13,s=j%2?1:-1,dx=s*(126+107*shrub())*(.76+.24*Math.sin((j+.2)*Math.PI/9.4)),dy=39+shrub()*49,end=limb(255,y,dx,dy,1);ctx.beginPath(),ctx.moveTo(255,y),ctx.quadraticCurveTo(255+dx*.5,y+dy*.29,...end),ctx.lineWidth=4.5-.24*j,ctx.stroke();for(let i=0;i<7;i++){let t=(i+.68)/7.55,[x,y0]=limb(255,y,dx,dy,t),side2=i%2?-1:1,L=(42+29*shrub())*(.67+.36*Math.sin(t*Math.PI)),bend2=.43+shrub()*.6,u2=x+s*L*.143,v=y0+side2*L*.255;stroke(x,y0,u2,v,2.1),petal(u2,v,Math.max(9,Math.min(501,u2+s*L*bend2)),Math.max(8,Math.min(505,v+side2*L*(.78-bend2*.36))),.21+shrub()*.077)}petal(end[0],end[1],Math.max(8,Math.min(501,end[0]+s*31)),Math.min(503,end[1]+24),.31)}petal(254,435,251,505,.25),ctx.restore(),ctx.save(),ctx.translate(512,512);try{paintBakedBroadleaf(ctx)}catch{paintTreeSpray(ctx,48317,.68)}return ctx.restore(),c}function crownPattern(){let c=document.createElement("canvas");c.width=c.height=256;let g=c.getContext("2d");return g.fillStyle=g.strokeStyle="#fff",g.lineCap="round",paintBroadleafCrown(g,798152,1),c}function createRenderer(canvas2){let gl3=canvas2.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!gl3)throw Error("WebGL 2");let sky=program(gl3,skyVertex,skyFragment),terrain2=program(gl3,vertex(),fragment),depth=program(gl3,vertex(!0),depthFragment),finish=program(gl3,skyVertex,finishFragment),optics=null,spray=null,drops=null,coatTier=null,warmStep=!1,parallelShaders=gl3.getExtension("KHR_parallel_shader_compile"),volumePipeline=deferredProgram(gl3,parallelShaders,skyVertex,forestVolumeFragment),airPipeline=deferredProgram(gl3,parallelShaders,airVertex,airFragment),sprayPipeline=deferredProgram(gl3,parallelShaders,sprayVertex,sprayFragment);try{optics=program(gl3,vertex(),waterFragment)}catch{}let phone=matchMedia("(pointer: coarse)").matches||innerWidth<700,edge=phone?1024:2048,maxArea=phone?96e4:198e4,textureLimit=gl3.getParameter(gl3.MAX_TEXTURE_SIZE),developed=1/0,lit=1/0,surfaceDetailed=1/0,detailJob=null,humusAt=1/0,humusJob=null,barkAt=1/0,barkJob=null,loaded=loadMaterials(gl3,phone),localProbes=localWaterProbes(gl3),surfaces2=loaded.surfaces.then(ok=>(ok&&(developed=performance.now()),ok)),env=loaded.probe.then(ok=>(ok&&(lit=performance.now()),ok)),T=gl3.TEXTURE_2D,texture=unit16=>{gl3.activeTexture(gl3.TEXTURE0+unit16);let t=gl3.createTexture();return gl3.bindTexture(T,t),t},motion=texture(15),clockGL=()=>performance.now(),riverAt=1/0;gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.texImage2D(T,0,gl3.RGBA,1,1,0,gl3.RGBA,gl3.UNSIGNED_BYTE,new Uint8Array([128,128,0,0]));let currentReady=optics?loadCurrent().then(data=>!data||gl3.isContextLost()||(gl3.activeTexture(gl3.TEXTURE0+15),gl3.bindTexture(T,motion),gl3.texImage2D(T,0,gl3.RGBA,208,641,0,gl3.RGBA,gl3.UNSIGNED_BYTE,data),gl3.getError()!==gl3.NO_ERROR)?!1:(riverAt=clockGL(),!0)).catch(()=>!1):Promise.resolve(!1),ready=Promise.all([surfaces2,env,currentReady]).then(args=>args.every(Boolean));texture(0),gl3.texImage2D(T,0,gl3.RGBA,512,512,0,gl3.RGBA,gl3.UNSIGNED_BYTE,texels(512)),gl3.generateMipmap(T);let mossMap=texture(11),mossJob=null,mossAt=1/0,mossSize=128;gl3.texImage2D(T,0,gl3.RGBA,mossSize,mossSize,0,gl3.RGBA,gl3.UNSIGNED_BYTE,mossMicroTile(mossSize)),gl3.generateMipmap(T);function uploadFoliage(unit16,canvas3,grid,optics2=unit16===1){let tex=texture(unit16);try{let pixels=canvas3.getContext("2d").getImageData(0,0,canvas3.width,canvas3.height).data,levels=alphaMipmaps(pixels,canvas3.width,grid,optics2);for(let[level,{size,data}]of levels.entries())gl3.texImage2D(T,level,gl3.RGBA,size,size,0,gl3.RGBA,gl3.UNSIGNED_BYTE,data);if(gl3.getError()!==gl3.NO_ERROR)throw Error("Canopy mips")}catch{gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,canvas3),gl3.generateMipmap(T)}return gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),tex}uploadFoliage(1,plants(),2);let oldCrown=crownPattern(),crownMask=uploadFoliage(12,oldCrown,1),denseCrownTask=null;function denseCrownReady(){return denseCrownTask||(denseCrownTask=Promise.all(["ravine-crown-cluster.webp?v=20261224.1","ravine-needle-cluster.webp?v=20261224.1"].map(name=>new Promise(resolve=>{let img=new Image;img.onerror=()=>resolve(null),img.onload=()=>resolve(img.naturalWidth===256&&img.naturalHeight===256?img:null),img.src=new URL("./flora/"+name,import.meta.url)}))).then(([broad,needle])=>{if(!broad||!needle||gl3.isContextLost()||textureLimit<512)return!1;let c=document.createElement("canvas");c.width=c.height=512;let g=c.getContext("2d");g.drawImage(oldCrown,0,0),g.drawImage(broad,256,0),g.drawImage(needle,0,256),g.drawImage(needle,256,256);let next=uploadFoliage(12,c,2,!0);if(gl3.getError()!==gl3.NO_ERROR)return gl3.deleteTexture(next),gl3.activeTexture(gl3.TEXTURE12),gl3.bindTexture(T,crownMask),!1;let previous=crownMask;return crownMask=next,gl3.deleteTexture(previous),!0}).catch(()=>!1)),denseCrownTask}texture(3);let sign=document.createElement("canvas");sign.width=512,sign.height=1024;let s=sign.getContext("2d");s.fillStyle="white",s.textAlign="center",s.textBaseline="middle",s.font="600 76px serif",s.fillText("太 鼓 岩 →",256,66),s.fillText("← 白谷小屋",256,194),s.font="600 68px serif",s.fillText("白谷小屋",256,322),s.font="600 67px serif",s.fillText("辻 峠",256,434),s.font="600 22px sans-serif",s.fillText("TSUJI PASS",256,474),s.font="600 68px serif",s.font="600 64px serif",s.fillText("武家杉・公家杉",256,578),s.fillText("かみなりおんじ",256,706),s.save(),s.textAlign="left",s.font="bold 30px sans-serif",s.fillText("太鼓岩への散策案内",22,796),s.font="20px sans-serif",s.fillText("山道は譲り合いながら",23,842),s.fillText("足元に気をつけて",23,871),s.fillText("現地の標識に従ってください",23,900),s.lineWidth=5,s.lineJoin="round",s.strokeStyle="white",s.beginPath(),s.moveTo(359,995),s.bezierCurveTo(327,961,361,940,357,916),s.bezierCurveTo(351,874,403,858,413,826),s.bezierCurveTo(463,839,469,884,431,908),s.bezierCurveTo(408,925,419,961,359,995),s.stroke(),s.beginPath(),s.moveTo(358,914),s.lineTo(349,929),s.lineTo(368,928),s.stroke(),s.beginPath(),s.moveTo(433,904),s.lineTo(450,901),s.lineTo(445,884),s.stroke(),s.font="bold 18px sans-serif",s.fillText("太鼓岩",386,814),s.fillText("辻峠",329,1009),s.font="15px sans-serif",s.fillText("散策イメージ",24,1009),s.restore(),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,sign),gl3.generateMipmap(T);let shadow=texture(2);gl3.texImage2D(T,0,gl3.DEPTH_COMPONENT24,edge,edge,0,gl3.DEPTH_COMPONENT,gl3.UNSIGNED_INT,null),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_COMPARE_MODE,gl3.COMPARE_REF_TO_TEXTURE),gl3.texParameteri(T,gl3.TEXTURE_COMPARE_FUNC,gl3.LEQUAL);let target=gl3.createFramebuffer();if(gl3.bindFramebuffer(gl3.FRAMEBUFFER,target),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,gl3.DEPTH_ATTACHMENT,T,shadow,0),gl3.drawBuffers([gl3.NONE]),gl3.readBuffer(gl3.NONE),gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)throw Error("Depth texture");gl3.bindFramebuffer(gl3.FRAMEBUFFER,null);let scene=gl3.createFramebuffer(),colors=texture(4),distances=texture(5),prevW=0,prevH=0;function frame2(w,h){if(gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene),!(prevW===w&&prevH===h)){for(let n=0;n<2;n++){let id=n?distances:colors;gl3.activeTexture(gl3.TEXTURE4+n),gl3.bindTexture(T,id),n?gl3.texImage2D(T,0,gl3.DEPTH_COMPONENT24,w,h,0,gl3.DEPTH_COMPONENT,gl3.UNSIGNED_INT,null):gl3.texImage2D(T,0,gl3.RGBA8,w,h,0,gl3.RGBA,gl3.UNSIGNED_BYTE,null),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,n?gl3.NEAREST:gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,n?gl3.NEAREST:gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,n?gl3.DEPTH_ATTACHMENT:gl3.COLOR_ATTACHMENT0,T,id,0)}if(gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)throw prevW=prevH=0,Error("Scene buffer");prevW=w,prevH=h}}let ms=null,blockedMS=!1,formats=[gl3.RGBA8,gl3.DEPTH_COMPONENT24];function dropMS(){if(ms){gl3.deleteFramebuffer(ms.target);for(let it of ms.buffers)gl3.deleteRenderbuffer(it);ms=null}}function beginMS(w,h,low){if(blockedMS||!fullSampleSurface(w,h,low,scale2))return dropMS(),!1;if(ms?.w===w&&ms?.h===h)return gl3.bindFramebuffer(gl3.FRAMEBUFFER,ms.target),!0;dropMS();try{let count=formats.map(f4=>gl3.getInternalformatParameter(gl3.RENDERBUFFER,f4,gl3.SAMPLES)).every(a=>Array.from(a).includes(2))?2:0;if(!count)throw Error("No supported sample count");ms={target:gl3.createFramebuffer(),buffers:[],w,h,checked:!1},gl3.bindFramebuffer(gl3.FRAMEBUFFER,ms.target);for(let i=0;i<formats.length;i++){let b=gl3.createRenderbuffer();ms.buffers.push(b),gl3.bindRenderbuffer(gl3.RENDERBUFFER,b),gl3.renderbufferStorageMultisample(gl3.RENDERBUFFER,count,formats[i],w,h),gl3.framebufferRenderbuffer(gl3.FRAMEBUFFER,i===0?gl3.COLOR_ATTACHMENT0:gl3.DEPTH_ATTACHMENT,gl3.RENDERBUFFER,b)}if(gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE||gl3.getError())throw Error("Multisample unavailable");return!0}catch{return blockedMS=!0,dropMS(),gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene),!1}}function resolveMS(w,h){if(gl3.bindFramebuffer(gl3.READ_FRAMEBUFFER,ms.target),gl3.bindFramebuffer(gl3.DRAW_FRAMEBUFFER,scene),gl3.blitFramebuffer(0,0,w,h,0,0,w,h,gl3.COLOR_BUFFER_BIT|gl3.DEPTH_BUFFER_BIT,gl3.NEAREST),gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene),!ms.checked){if(gl3.getError())return blockedMS=!0,dropMS(),!1;ms.checked=!0}return!0}let backdrop=null,lastWaterAt=-1/0,rillInView=!1;function releaseBackdrop(){backdrop&&(gl3.deleteFramebuffer(backdrop.buffer),gl3.deleteTexture(backdrop.base),gl3.deleteTexture(backdrop.depth),backdrop=null)}function captureWater(w,h){if(!optics)return!1;try{let resize=!backdrop||backdrop.w!==w||backdrop.h!==h;if(resize){releaseBackdrop();let buffer=gl3.createFramebuffer(),base=texture(9),depth2=texture(10);backdrop={buffer,base,depth:depth2,w,h},gl3.bindFramebuffer(gl3.FRAMEBUFFER,buffer);for(let[unit16,id,format,storage,kind,filter]of[[9,base,gl3.RGBA,gl3.RGBA8,gl3.UNSIGNED_BYTE,gl3.LINEAR],[10,depth2,gl3.DEPTH_COMPONENT,gl3.DEPTH_COMPONENT24,gl3.UNSIGNED_INT,gl3.NEAREST]])gl3.activeTexture(gl3.TEXTURE0+unit16),gl3.bindTexture(T,id),gl3.texImage2D(T,0,storage,w,h,0,format,kind,null),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,filter),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,filter),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,unit16===9?gl3.COLOR_ATTACHMENT0:gl3.DEPTH_ATTACHMENT,T,id,0);if(gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)throw Error("Water capture unavailable")}if(gl3.bindFramebuffer(gl3.READ_FRAMEBUFFER,scene),gl3.bindFramebuffer(gl3.DRAW_FRAMEBUFFER,backdrop.buffer),gl3.blitFramebuffer(0,0,w,h,0,0,w,h,gl3.COLOR_BUFFER_BIT|gl3.DEPTH_BUFFER_BIT,gl3.NEAREST),resize&&gl3.getError()!==gl3.NO_ERROR)throw Error("Water capture unsupported");return!0}catch{return releaseBackdrop(),optics=null,!1}finally{gl3.bindFramebuffer(gl3.FRAMEBUFFER,scene)}}function upload({vertices,indices,sections,opaqueCuts,cutOpaque}){let{ordered,opaque}=opaqueCuts?{ordered:indices,opaque:cutOpaque}:packLayers(vertices,indices),vao=gl3.createVertexArray(),v=gl3.createBuffer(),e=gl3.createBuffer();gl3.bindVertexArray(vao),gl3.bindBuffer(gl3.ARRAY_BUFFER,v),gl3.bufferData(gl3.ARRAY_BUFFER,vertices,gl3.STATIC_DRAW),gl3.bindBuffer(gl3.ELEMENT_ARRAY_BUFFER,e),gl3.bufferData(gl3.ELEMENT_ARRAY_BUFFER,ordered,gl3.STATIC_DRAW);for(let i=0;i<3;i++)gl3.enableVertexAttribArray(i),gl3.vertexAttribPointer(i,i===2?4:3,gl3.FLOAT,!1,STRIDE5*4,i*12);let water=indices.length-opaque;return{vao,v,e,opaque,water,sections,opaqueCuts,waterBounds:water?indexedBounds(vertices,ordered,opaque,STRIDE5,.24):null}}function paint(mesh,water=!1){let length=water?mesh.water:mesh.opaque;length&&(gl3.bindVertexArray(mesh.vao),gl3.drawElements(gl3.TRIANGLES,length,gl3.UNSIGNED_INT,water?mesh.opaque*4:0))}function paintVisibleTerrain(mesh,eye,F,R,U,lx,ly){if(!mesh.opaqueCuts){paint(mesh);return}gl3.bindVertexArray(mesh.vao);let first=0,count=0;for(let cut of mesh.opaqueCuts)if(visibleBounds(cut.bounds,eye,F,R,U,lx,ly)){if(count&&cut.first===first+count){count+=cut.count;continue}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*first),first=cut.first,count=cut.count}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*first)}function paintShadowTerrain(mesh){if(!mesh.opaqueCuts){paint(mesh);return}gl3.bindVertexArray(mesh.vao);let first=0,count=0;for(let cut of mesh.opaqueCuts)if(shadowCutVisible(cut.bounds,anchor)){if(count&&cut.first===first+count){count+=cut.count;continue}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*first),first=cut.first,count=cut.count}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*first)}let cache=new Map,detail=new Map,forest2=new Map,farPreviews=new Map,mountains=null,anchor=null,scale2=1,lowest=null,summitTask=null,summitData=null,summitIsTerrain=!1,canopyTexture=null,summitCrownData=null,summitTrees=null,diffuseTexture=null,diffuseTask=null,diffuseAt=1/0,diffuseBytes=null,contactTask=null,contactAt=1/0;function diffuseReady(){return diffuseTask||(diffuseTask=loadDiffuse().then(data=>{if(!data||gl3.isContextLost())return!1;let id=texture(15);return gl3.texImage2D(T,0,gl3.RGBA8,64,277,0,gl3.RGBA,gl3.UNSIGNED_BYTE,data),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.getError()!==gl3.NO_ERROR?(gl3.deleteTexture(id),!1):(diffuseTexture=id,diffuseBytes=data,diffuseAt=performance.now(),!0)})),diffuseTask}function groundContactReady(){return contactTask||(contactTask=Promise.all([diffuseReady(),loadGroundContact()]).then(([sky2,data])=>{if(!sky2||!diffuseBytes||!data||gl3.isContextLost()||textureLimit<277+GROUND_H)return!1;let merged=combineGroundContact(diffuseBytes,data),id=texture(15);if(gl3.texImage2D(T,0,gl3.RGBA8,64,277+GROUND_H,0,gl3.RGBA,gl3.UNSIGNED_BYTE,merged),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.getError()!==gl3.NO_ERROR)return gl3.deleteTexture(id),!1;let prev=diffuseTexture;return diffuseTexture=id,contactAt=performance.now(),prev&&gl3.deleteTexture(prev),!0}).catch(()=>!1)),contactTask}let scanTexture=null,scanTask=null,scanAt=1/0;function valleyReady(){return scanTask||(scanTask=new Promise(resolve=>{let img=new Image;img.onerror=()=>resolve(!1),img.onload=()=>{if(img.naturalWidth!==LAND_SIZE||img.naturalHeight!==LAND_SIZE||gl3.isContextLost())return resolve(!1);let tex=null;try{tex=texture(10);let colour=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL),premul=gl3.getParameter(gl3.UNPACK_PREMULTIPLY_ALPHA_WEBGL);try{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.pixelStorei(gl3.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),gl3.texImage2D(T,0,gl3.RGBA8,gl3.RGBA,gl3.UNSIGNED_BYTE,img)}finally{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,colour),gl3.pixelStorei(gl3.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premul)}if(gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.generateMipmap(T),gl3.getError()!==gl3.NO_ERROR)throw Error("Summit color upload failed");scanTexture=tex,scanAt=performance.now(),resolve(!0)}catch{tex&&gl3.deleteTexture(tex),resolve(!1)}},img.src=new URL("./terrain/valley-land-scan.webp?v=20261218.3",import.meta.url)})),scanTask}let putCanopy=pixels=>{let mode=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL),last2=canopyTexture;canopyTexture=texture(13);try{if(gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),pixels instanceof Uint8Array?gl3.texImage2D(T,0,gl3.RGBA,256,256,0,gl3.RGBA,gl3.UNSIGNED_BYTE,pixels):gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,pixels),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.generateMipmap(T),gl3.getError()!==gl3.NO_ERROR)throw Error("Canopy texture upload");return last2&&gl3.deleteTexture(last2),!0}catch{return gl3.deleteTexture(canopyTexture),canopyTexture=last2,gl3.bindTexture(T,last2),!1}finally{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,mode)}},crownsTask=null;function summitReady(){return summitTask||(summitTask=import("./walk-part-G2GKUF27.js").then(api=>api.loadRealSummit()).then(data=>(summitData=data,!!data),()=>!1),crownsTask=summitTask.then(ok=>{if(!ok)return!1;let mesh=summitData,texture2=new Promise(resolve=>{let baked=new Image,fallback=()=>import("./walk-part-NC4VA57T.js").then(api=>gl3.isContextLost()?!1:putCanopy(api.canopyTile(256))).then(resolve,()=>resolve(!1));baked.onerror=fallback,baked.onload=()=>{if(baked.width!==576||baked.height!==576||gl3.isContextLost())return fallback();putCanopy(baked)?resolve(!0):fallback()},baked.fetchPriority="low",baked.src=new URL("./terrain/summit-crowns.webp?v=20261218.3",import.meta.url)}),relief=import("./walk-part-IBDWMT3D.js").then(api=>(summitCrownData=api.summitCanopyDetail(mesh),!0),()=>!1).catch(()=>!1);return Promise.all([texture2,relief])})),summitTask}let horizonWorker=null,horizonData=null,requestedHorizon=!1,hero=null,heroData=null,heroSupport=null,wantHero=null;function heroReady(){return wantHero||(wantHero=loadHero().then(data=>(heroData=data,heroSupport=data,data&&flora.has(28)&&(dispose(flora.get(28)?.mesh),flora.delete(28),anchor=null),!!data))),wantHero}let flora=new Map,floraPack=null,floraTask=null,floraApplied=!1,leafTexture=null,leafBuildAt=1/0,cuticleTexture=null,cuticleAt=1/0,cuticleTask=null;function cuticleReady(){return cuticleTask||(cuticleTask=new Promise(resolve=>{let image2=new Image;image2.onerror=()=>resolve(!1),image2.onload=()=>{if(image2.width!==512||image2.height!==256||gl3.isContextLost())return resolve(!1);let tmp=texture(9),flip=gl3.getParameter(gl3.UNPACK_FLIP_Y_WEBGL),conversion=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL);try{gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,!0),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,image2),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.generateMipmap(T),cuticleTexture=tmp,cuticleAt=performance.now(),resolve(!0)}catch{gl3.deleteTexture(tmp),resolve(!1)}finally{gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,flip),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,conversion)}},image2.src=new URL("./flora/evergreen-cuticle.webp?v=20261220.1",import.meta.url)})),cuticleTask}function loadLeafAtlas(){return new Promise(resolve=>{let img=new Image;img.onload=()=>{if(img.width!==768||img.height!==768){resolve(!1);return}let flip=gl3.getParameter(gl3.UNPACK_FLIP_Y_WEBGL),colour=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL);try{leafTexture=texture(14),gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,!0),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,img),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.generateMipmap(T),leafBuildAt=performance.now(),resolve(!0)}catch{leafTexture=null,resolve(!1)}finally{gl3.pixelStorei(gl3.UNPACK_FLIP_Y_WEBGL,flip),gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,colour)}},img.onerror=()=>resolve(!1),img.src=new URL("./flora/leaf-relief.webp?v=1",import.meta.url)})}function floraReady(){return floraTask||(floraTask=Promise.all([loadFlora(),loadLeafAtlas()]).then(([pack,atlas])=>!pack||!atlas?!1:(floraPack=pack,!0)).catch(()=>!1)),floraTask}function prepareFlora(z,low){if(floraNear(z)&&(floraReady(),cuticleReady()),floraPack&&!floraApplied){for(let[i,m]of cache)(bedding(i*SPAN+.001)||bedding(i*SPAN+SPAN-.001)||bedding(i*SPAN+SPAN*.5))&&(dispose(m),cache.delete(i));for(let m of detail.values())dispose(m);detail.clear(),anchor=null,floraApplied=!0}let k=Math.floor(z/FLORA_SPAN),see=floraApplied&&floraNear(z),margin=low?2:3;for(let[i,o]of flora)(!see||Math.abs(i-k)>margin)&&(dispose(o.mesh),flora.delete(i));if(see)for(let i=k-margin;i<=k+margin;i++){let cheap=Math.abs(i-k)>(low?1:2),entry=flora.get(i);if(entry?.coarse===cheap)continue;entry&&(dispose(entry.mesh),flora.delete(i));let shapes2=packFloraTile(floraPack,i,cheap,groundY,heroSupport);flora.set(i,{coarse:cheap,mesh:shapes2.indices.length?upload(shapes2):null}),anchor=null}}function dispose(mesh){mesh&&(gl3.deleteVertexArray(mesh.vao),gl3.deleteBuffer(mesh.v),gl3.deleteBuffer(mesh.e))}function prefetchHorizon(){if(!(requestedHorizon||typeof Worker!="function")){requestedHorizon=!0;try{let worker2=new Worker(new URL("./horizon-worker.js?v=20261221.2",import.meta.url),{type:"module"});horizonWorker=worker2;let finish2=()=>{worker2.terminate(),horizonWorker===worker2&&(horizonWorker=null)};worker2.onmessage=e=>{mountains||(horizonData=e.data),finish2()},worker2.onerror=finish2,worker2.onmessageerror=finish2}catch{}}}let deadwoodTask=null,deadwoodData=null,deadwood=new Map;function deadwoodReady(){return deadwoodTask||(deadwoodTask=loadDeadwood().then(data=>(deadwoodData=data,!!data))),deadwoodTask}function prepareDeadwood(z){if(deadwoodNear(z)&&deadwoodReady(),!!deadwoodData){for(let[site,part]of deadwood)Math.abs(site.z-z)>31&&(dispose(part),deadwood.delete(site),anchor=null);for(let site of deadwoodSites)if(Math.abs(site.z-z)<29&&!deadwood.has(site)){let mesh=bedDeadwood(deadwoodData,site,groundY);deadwood.set(site,upload(mesh)),anchor=null}}}function plantLayer(sites3,near2,load,place,span){let task=null,geometry=null,tiles=new Map;function ready2(){return task||(task=load().then(data=>(geometry=data,!!data))),task}function prepare2(z){if(near2(z)&&ready2(),!geometry)return;let center=Math.floor(z/span);for(let[tile,parts]of tiles)if(Math.abs(tile-center)>3){for(let part of parts)dispose(part);tiles.delete(tile),anchor=null}for(let tile=center-2;tile<=center+2;tile++){if(tiles.has(tile))continue;let tagged=sites3.filter(site=>Math.floor(site.z/span)===tile),parts=[];for(let side2 of[-1,1]){let shapes2=tagged.filter(site=>Math.sign(site.d)===side2).map(site=>place(geometry,site,groundY));if(!shapes2.length)continue;let vertices=new Float32Array(shapes2.reduce((a,b)=>a+b.vertices.length,0)),indices=new Uint32Array(shapes2.reduce((a,b)=>a+b.indices.length,0)),v=0,i=0;for(let part of shapes2){vertices.set(part.vertices,v);for(let index of part.indices)indices[i++]=index+v/STRIDE5;v+=part.vertices.length}parts.push({...upload({vertices,indices}),bounds:meshBounds(vertices,STRIDE5,.28)})}tiles.set(tile,parts),parts.length&&(anchor=null)}}return{tiles,ready:ready2,prepare:prepare2,span}}let understory2=plantLayer(understorySites,understoryNear,loadUnderstory,placeUnderstory,8),midstory=plantLayer(sites2,midstoryNear,loadMidstory,placeMidstory,11),living=plantLayer(livingSites,livingNear,loadLivingWood,placeLivingWood,12),stone=plantLayer(rockSites,rockNear,loadSculptedRocks,placeSculptedRock,9),evergreen=plantLayer(evergreenSites,evergreenNear,loadEvergreen,placeEvergreen,8),arches=plantLayer(mossBoughSites,mossBoughNear,loadMossBoughs,placeMossBough,14),firstGranite=plantLayer(ikoiwaSites,ikoiwaNear,loadIkoiwa,placeIkoiwa,14),copperTree=plantLayer(himesharaSites,himesharaNear,loadHimeshara,placeHimeshara,13),shelves=plantLayer(canopyBankSites,canopyBankNear,loadCanopyBank,placeCanopyBank,11),wetFerns=plantLayer(wetFernSites,wetFernNear,loadWetFern,placeWetFern,9),youngFerns=plantLayer(youngFernSites,youngFernNear,loadYoungFern,placeYoungFern,9),creekWood=plantLayer(creekWoodSites,creekWoodNear,loadCreekWood,placeCreekWood,12),windTree=plantLayer(windTreeSites,windTreeNear,loadWindTree,placeWindTree,14),summitSnag=plantLayer(snagSites,snagNear,loadSnag,placeSnag,14),ravineBough=plantLayer(ravineBoughSites,ravineBoughNear,loadRavineBough,placeRavineBough,13),plantLayers=[understory2,midstory,living,stone,evergreen,arches,firstGranite,copperTree,shelves,wetFerns,youngFerns,creekWood,windTree,summitSnag,ravineBough],rootedTrees=null,treeTask=null;function landmarkTreesReady(){return treeTask||(treeTask=loadYakusugi().then(p=>{if(p){rootedTrees=p;for(let[i,m]of cache)if(yakusugiChunk(i,SPAN)){dispose(m),cache.delete(i);let tiles=forest2.get(i)||[];for(let{mesh,shadow:shadow2}of tiles)dispose(mesh),shadow2&&dispose(shadow2);forest2.delete(i)}anchor=null}return!!p})),treeTask}let lateTrees=null,lateTask=null;function namedTreesReady(){return lateTask||(lateTask=loadNamedTrees().then(p=>{if(p){lateTrees=p;for(let[i,m]of cache)if(namedTreesChunk(i,SPAN)){dispose(m),cache.delete(i);for(let{mesh,shadow:shadow2}of forest2.get(i)||[])dispose(mesh),shadow2&&dispose(shadow2);forest2.delete(i)}anchor=null}return!!p})),lateTask}let queuedTiles=new Map,worker=null,workerTried=!1,pendingTile=null,walkZ=null,epoch=0,workerEpoch=-1,readyConfig=[null,null,null];function prebuild(z,center){if(z<17||z>=543||typeof Worker!="function")return;if(!workerTried){workerTried=!0;try{worker=new Worker(new URL("./route-worker.js?v=20261221.2",import.meta.url),{type:"module"}),worker.onmessage=({data})=>{if(pendingTile?.i===data.i&&pendingTile?.epoch===data.epoch&&(pendingTile=null),!(!data.mesh||data.epoch!==epoch||cache.has(data.i)||walkZ===null||Math.abs(data.i-Math.floor(walkZ/SPAN))>3)){for(let i of queuedTiles.keys())Math.abs(i-Math.floor(walkZ/SPAN))>3&&queuedTiles.delete(i);queuedTiles.size>=2&&queuedTiles.delete(queuedTiles.keys().next().value),queuedTiles.set(data.i,data.mesh)}},worker.onerror=()=>{worker?.terminate(),worker=null,pendingTile=null,queuedTiles.clear()}}catch{worker=null}}if(!worker)return;let config=[floraPack,rootedTrees,lateTrees];if(config.some((it,i)=>it!==readyConfig[i])&&(readyConfig=config,epoch++,queuedTiles.clear(),pendingTile=null),workerEpoch!==epoch&&(worker.postMessage({type:"set",epoch,flora:config[0],rooted:config[1],named:config[2]}),workerEpoch=epoch),!pendingTile){let next=preloadNext(center,z,walkZ,cache).find(i=>!queuedTiles.has(i));next!==void 0&&(pendingTile={i:next,epoch},worker.postMessage({type:"tile",...pendingTile}))}walkZ=z}function prepareFarPreview(z,center){let wanted=[farPreviewRange(z,center,1),farPreviewRange(z,center,-1)].filter(i=>i!==null&&!cache.has(i));for(let[i,preview]of farPreviews)(!wanted.includes(i)||preview.epoch!==epoch)&&(dispose(preview.mesh),farPreviews.delete(i));for(let i of wanted){let ticket=queuedTiles.get(i);if(farPreviews.has(i)||!ticket)continue;let mesh=farPreviewMesh(ticket);mesh.indices.length&&farPreviews.set(i,{mesh:upload(mesh),epoch});break}}function prepare(z,low){yakusugiNear(z)&&landmarkTreesReady(),namedTreesNear(z)&&namedTreesReady(),prepareDeadwood(z);for(let layer of plantLayers)layer.prepare(z);heroNear(z)&&heroReady(),!hero&&heroData&&heroNear(z)&&(hero=upload(heroData),heroData=null,anchor=null),prepareFlora(z,low);let center=Math.floor(z/SPAN);for(let[i,mesh]of cache)Math.abs(i-center)>2&&(dispose(mesh),cache.delete(i));for(let[i,tiles2]of forest2)if(!cache.has(i)||Math.abs(i-center)>2){for(let{mesh,shadow:shadow2}of tiles2)dispose(mesh),shadow2&&dispose(shadow2);forest2.delete(i)}prebuild(z,center);for(let i=center-2;i<=Math.min(23,center+2);i++)if(!cache.has(i)){let tile=queuedTiles.get(i)||buildRouteTile(i,floraPack,rootedTrees,lateTrees);queuedTiles.delete(i),cache.set(i,upload(tile.solid));let sides2=[];for(let side2 of tile.sides)sides2.push({bounds:side2.bounds,mesh:upload(side2),shadow:side2.shadow.indices.length?upload(side2.shadow):null});forest2.set(i,sides2)}prepareFarPreview(z,center),z>450&&!summitIsTerrain&&summitReady(),ridgePrep(z)&&!mountains&&!summitData&&prefetchHorizon();let realPreview=readyRidge(z)&&summitData;if((realPreview||fallbackRidge(z))&&(!mountains||realPreview&&!summitIsTerrain)){horizonWorker&&(horizonWorker.terminate(),horizonWorker=null);let detail2=summitData;dispose(mountains),mountains=upload(detail2?partitionRelief(detail2):horizonData||landscape()),summitIsTerrain=!!detail2,horizonData=null,summitData=null}if(readyRidge(z)&&summitIsTerrain&&summitCrownData&&(summitTrees&&dispose(summitTrees),summitTrees=upload(summitCrownData),summitCrownData=null),low!==lowest){for(let mesh of detail.values())dispose(mesh);detail.clear(),lowest=low}let tiles=detailWindow(z,low);for(let[i,mesh]of detail)tiles.includes(i)||(dispose(mesh),detail.delete(i));for(let i of tiles)if(!detail.has(i)){let shapes2=addPathLeafDrift(addDuff(closeDetail(i,low,floraPack),i,low),i,low);if(shapes2.indices.length){let mesh=upload(shapes2);mesh.bounds=meshBounds(shapes2.vertices,STRIDE5,.64),detail.set(i,mesh)}else detail.set(i,null)}}let wired=new WeakSet,samplerLayout=[["grain",0],["foliage",1],["shade",2],["lettering",3],["colorBuffer",4],["zBuffer",5],["surfaceColor",6],["surfaceRelief",7],["probeMap",8],["beforeColor",9],["cuticleMap",9],["volumeMap",9],["beforeDepth",10],["valleyLand",10],["mossMicro",11],["crownAlpha",12],["canopyMap",13],["localWaterProbe",13],["leafAtlas",14],["skyAccess",15],["motionMap",15]];function use({p,u:u2},time,still=!1){if(gl3.useProgram(p),!wired.has(p)){for(let[name,unit16]of samplerLayout)u2[name]&&gl3.uniform1i(u2[name],unit16);wired.add(p)}u2.time&&gl3.uniform1f(u2.time,time),u2.canopyAvailable&&gl3.uniform1f(u2.canopyAvailable,canopyTexture?1:0),u2.leafInk&&gl3.uniform1f(u2.leafInk,leafTexture?still?1:smooth(0,230,performance.now()-leafBuildAt):0),u2.anchor&&gl3.uniform3fv(u2.anchor,anchor)}function shadows(z,time){let local=Math.round(z/6)*6;if(!(anchor&&anchor[2]===local)){anchor=[path(local),floor(local)+3,local],gl3.bindFramebuffer(gl3.FRAMEBUFFER,target),gl3.viewport(0,0,edge,edge),gl3.clear(gl3.DEPTH_BUFFER_BIT),use(depth,time),gl3.enable(gl3.POLYGON_OFFSET_FILL),gl3.polygonOffset(1.1,2);for(let[i,mesh]of cache)Math.abs(i*SPAN+SPAN/2-local)<46&&paintShadowTerrain(mesh);for(let[i,tiles]of forest2)if(Math.abs(i*SPAN+SPAN/2-local)<32)for(let{shadow:shadow2}of tiles)shadow2&&paint(shadow2);for(let[i,mesh]of detail)mesh&&Math.abs(DETAIL_SPAN*(i+.5)-local)<(lowest?10:17)&&paint(mesh);hero&&Math.abs(HERO_Z-local)<31&&paint(hero);for(let layer of plantLayers)for(let[tile,parts]of layer.tiles)if(Math.abs(layer.span*(tile+.5)-local)<18)for(let mesh of parts)paint(mesh);for(let[site,mesh]of deadwood)Math.abs(site.z-local)<28&&paint(mesh);for(let[i,o]of flora)o.mesh&&Math.abs(FLORA_SPAN*(i+.5)-local)<(lowest?16:24)&&paint(o.mesh);gl3.disable(gl3.POLYGON_OFFSET_FILL),gl3.bindFramebuffer(gl3.FRAMEBUFFER,null)}}function mossReady(){return mossJob||(mossJob=new Promise(resolve=>{let img=new Image;img.onerror=()=>resolve(!1),img.onload=()=>{if(img.naturalWidth!==512||img.naturalHeight!==512||gl3.isContextLost())return resolve(!1);let last2=mossMap,mode=gl3.getParameter(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL),next=texture(11);try{if(gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl3.NONE),gl3.texImage2D(T,0,gl3.RGBA,gl3.RGBA,gl3.UNSIGNED_BYTE,img),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.LINEAR_MIPMAP_LINEAR),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.LINEAR),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.REPEAT),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.REPEAT),gl3.generateMipmap(T),gl3.getError()!==gl3.NO_ERROR)throw Error("Moss texture decode");mossMap=next,gl3.deleteTexture(last2),mossAt=performance.now(),resolve(!0)}catch{gl3.deleteTexture(next),gl3.bindTexture(T,last2),resolve(!1)}finally{gl3.pixelStorei(gl3.UNPACK_COLORSPACE_CONVERSION_WEBGL,mode)}},img.src=new URL("./materials/moss-stems.png?v=20261224.2",import.meta.url)})),mossJob}function detailsReady(){return detailJob||(detailJob=loaded.details().then(ok=>(ok&&(surfaceDetailed=performance.now()),ok))),detailJob}function barkReady(){return barkJob||(barkJob=loaded.bark().then(ok=>(ok&&(barkAt=performance.now()),ok))),barkJob}function humusReady(){return humusJob||(humusJob=loaded.humus().then(ok=>(ok&&(humusAt=performance.now()),ok))),humusJob}let air=null,airMesh=null,airKey="";function drawForestAir(z,eye,low,uniforms){let rooms=airRoomAt(z);if(!rooms.length){airMesh&&dispose(airMesh),airMesh=null,airKey="";return}if(air||(air=airPipeline.get()),!air)return;let key=rooms.map(r=>r[0]).join(":")+(low?"L":"H");key!==airKey&&(airMesh&&dispose(airMesh),airMesh=upload(packAir(rooms,groundY,random,!low)),airKey=key),uniforms(air),gl3.uniform3fv(air.u.eye,eye),gl3.enable(gl3.BLEND),gl3.blendFuncSeparate(gl3.SRC_ALPHA,gl3.ONE_MINUS_SRC_ALPHA,gl3.ONE,gl3.ONE_MINUS_SRC_ALPHA),gl3.depthMask(!1),paint(airMesh),gl3.depthMask(!0),gl3.disable(gl3.BLEND)}let volumeRenderer=null,volumeSurface=null,volumeTried=!1;function drawVolume(z,eye,low,opened,w,h,moss,applyView){if(!(z>21&&z<533&&opened<.99)||(!volumeTried&&!volumeRenderer&&(volumeRenderer=volumePipeline.get()),!volumeRenderer))return null;let ratio=low?.42:.51,W=Math.max(2,Math.floor(w*ratio)),H=Math.max(2,Math.floor(h*ratio));if(!volumeSurface||volumeSurface.w!==W||volumeSurface.h!==H){volumeSurface&&(gl3.deleteFramebuffer(volumeSurface.buffer),gl3.deleteTexture(volumeSurface.image));let image2=texture(9),buffer=gl3.createFramebuffer();if(volumeSurface={buffer,image:image2,w:W,h:H},gl3.texImage2D(T,0,gl3.RGBA8,W,H,0,gl3.RGBA,gl3.UNSIGNED_BYTE,null),gl3.texParameteri(T,gl3.TEXTURE_MIN_FILTER,gl3.NEAREST),gl3.texParameteri(T,gl3.TEXTURE_MAG_FILTER,gl3.NEAREST),gl3.texParameteri(T,gl3.TEXTURE_WRAP_S,gl3.CLAMP_TO_EDGE),gl3.texParameteri(T,gl3.TEXTURE_WRAP_T,gl3.CLAMP_TO_EDGE),gl3.bindFramebuffer(gl3.FRAMEBUFFER,buffer),gl3.framebufferTexture2D(gl3.FRAMEBUFFER,gl3.COLOR_ATTACHMENT0,T,image2,0),gl3.checkFramebufferStatus(gl3.FRAMEBUFFER)!==gl3.FRAMEBUFFER_COMPLETE)return gl3.bindFramebuffer(gl3.FRAMEBUFFER,null),gl3.deleteFramebuffer(buffer),gl3.deleteTexture(image2),volumeSurface=null,volumeRenderer=null,volumeTried=!0,null}return gl3.bindFramebuffer(gl3.FRAMEBUFFER,volumeSurface.buffer),gl3.bindVertexArray(null),gl3.viewport(0,0,W,H),gl3.disable(gl3.DEPTH_TEST),applyView(volumeRenderer),gl3.uniform3fv(volumeRenderer.u.eye,eye),gl3.uniform1f(volumeRenderer.u.garden,moss),gl3.uniform1f(volumeRenderer.u.lowCost,low?1:0),gl3.drawArrays(gl3.TRIANGLES,0,3),volumeSurface}function draw(view3,time){let{z,offset,step,yaw,pitch,still=!1}=view3,assetFade=(at,duration,now=performance.now())=>Number.isFinite(at)?still?1:smooth(0,duration,now-at):0;if(!warmStep&&time>0&&z>=.08){warmStep=!0;let jobs=[airPipeline,sprayPipeline,volumePipeline],idle=fn=>typeof requestIdleCallback=="function"?requestIdleCallback(fn,{timeout:620}):setTimeout(fn,120);if(parallelShaders)for(let job of jobs)job.start();else jobs.forEach((job,i)=>setTimeout(()=>idle(job.start),i*180))}surfaceDetailNear(z)&&detailsReady(),localProbes.prepare(z),humusDetailNear(z)&&humusReady(),barkDetailNear(z)&&barkReady(),diffuseNear(z)&&diffuseReady(),z>22&&z<115&&denseCrownReady(),groundContactNear(z)&&groundContactReady(),mossBakeNear(z)&&mossReady(),valleyLandNear(z)&&(summitData||summitIsTerrain)&&valleyReady();let low=phone||scale2<.735;prepare(z,low);let w=Math.max(1,canvas2.clientWidth),h=Math.max(1,canvas2.clientHeight),d=Math.min(devicePixelRatio,Math.sqrt(maxArea/(w*h)))*scale2,{width,height}=view3.capture?photoSurface(w,h,phone,textureLimit):{width:Math.max(1,Math.round(w*d)),height:Math.max(1,Math.round(h*d))};(canvas2.width!==width||canvas2.height!==height)&&(canvas2.width=width,canvas2.height=height),gl3.enable(gl3.DEPTH_TEST),shadows(z,time),frame2(width,height);let msaa=beginMS(width,height,low);msaa&&gl3.enable(gl3.SAMPLE_ALPHA_TO_COVERAGE),gl3.viewport(0,0,width,height),gl3.clear(gl3.DEPTH_BUFFER_BIT);let opened=smooth(534,550,z),moss=band(246,282,365,405,z),a=heading(z)+yaw,tilt=Math.max(-1.42,Math.min(1.42,pitch+cameraRise(z))),[sa,ca,st,ct]=[Math.sin(a),Math.cos(a),Math.sin(tilt),Math.cos(tilt)],F=[sa*ct,st,ca*ct],R=[ca,0,-sa],U=[-sa*st,ct,-ca*st],eye=[path(z)+offset,floor(z)+1.56+step,z],focal=focalFor(w,h,view3.zoom);function viewUniforms(shader){use(shader,time,still);let u2=shader.u;gl3.uniform3fv(u2.forward,F),gl3.uniform3fv(u2.rightDir,R),gl3.uniform3fv(u2.upDir,U),gl3.uniform2f(u2.lens,focal*h/w,focal),gl3.uniform1f(u2.openness,opened),u2.forestMood&&gl3.uniform1f(u2.forestMood,band(239,269,326,391,z)),u2.riverAir&&gl3.uniform1f(u2.riverAir,band(14,29,77,114,z))}gl3.bindVertexArray(null),viewUniforms(terrain2),gl3.uniform3fv(terrain2.u.eye,eye),gl3.uniform1f(terrain2.u.cuticleMix,cuticleTexture?assetFade(cuticleAt,360):0),gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,cuticleTexture),gl3.uniform1f(terrain2.u.coverageAA,msaa?1:0),gl3.uniform1f(terrain2.u.diffuseMix,diffuseTexture?assetFade(diffuseAt,780):0),gl3.uniform1f(terrain2.u.contactMix,Number.isFinite(contactAt)?assetFade(contactAt,650):0),gl3.activeTexture(gl3.TEXTURE15),gl3.bindTexture(T,diffuseTexture||motion),gl3.uniform1f(terrain2.u.valleyMix,summitIsTerrain&&scanTexture?assetFade(scanAt,620):0),scanTexture&&(gl3.activeTexture(gl3.TEXTURE10),gl3.bindTexture(T,scanTexture)),gl3.uniform1f(terrain2.u.shadowStep,1/edge),gl3.uniform1f(terrain2.u.garden,moss),gl3.uniform2f(terrain2.u.detailFade,low?7:11,low?10:20),gl3.uniform1f(terrain2.u.materialMix,assetFade(developed,410)),gl3.uniform1f(terrain2.u.fineTier,low?0:1),gl3.uniform1f(terrain2.u.bakedMoss,assetFade(mossAt,630)),gl3.uniform1f(terrain2.u.surfaceDetail,assetFade(surfaceDetailed,510)),gl3.uniform1f(terrain2.u.humusMix,assetFade(humusAt,620)),gl3.uniform1f(terrain2.u.barkMix,assetFade(barkAt,680)),gl3.uniform1f(terrain2.u.probeMix,assetFade(lit,410));let sorted=[...cache.keys()].sort((x,y)=>Math.abs(SPAN*x+SPAN/2-z)-Math.abs(SPAN*y+SPAN/2-z)),water=[];for(let i of sorted){let dz=i*SPAN+SPAN*.5-z;if(Math.abs(dz)>61||dz*ca<-19-Math.abs(sa)*34)continue;let m=cache.get(i);m.opaqueCuts?paintVisibleTerrain(m,eye,F,R,U,focal*h/w,focal):paint(m),m.water&&visibleBounds(m.waterBounds,eye,F,R,U,focal*h/w,focal)&&water.push(m);for(let tile of forest2.get(i)??[])canopyVisible(tile.bounds,eye,F,R,U,focal*h/w,focal)&&paint(tile.mesh)}if(farPreviews.size){gl3.uniform1f(terrain2.u.farPreview,1);for(let[i,preview]of farPreviews){let dz=(i+.5)*SPAN-z;dz*ca>36-Math.abs(sa)*14&&Math.abs(dz)<92&&paint(preview.mesh)}gl3.uniform1f(terrain2.u.farPreview,0)}let nearest=[...detail.keys()].sort((x,y)=>Math.abs(DETAIL_SPAN*(x+.5)-z)-Math.abs(DETAIL_SPAN*(y+.5)-z));for(let i of nearest){if((DETAIL_SPAN*(i+.5)-z)*ca<-8-Math.abs(sa)*11)continue;let near2=detail.get(i);near2&&visibleBounds(near2.bounds,eye,F,R,U,focal*h/w,focal)&&paint(near2)}for(let layer of plantLayers)for(let parts of layer.tiles.values())for(let mesh of parts)visibleBounds(mesh.bounds,eye,F,R,U,focal*h/w,focal)&&paint(mesh);hero&&Math.abs(HERO_Z-z)<29&&(HERO_Z-z)*ca>-9-Math.abs(sa)*6&&paint(hero);for(let[site,mesh]of deadwood)(site.z-z)*ca>-6-Math.abs(sa)*5&&paint(mesh);for(let[i,o]of flora)o.mesh&&(FLORA_SPAN*(i+.5)-z)*ca>-9-Math.abs(sa)*12&&paint(o.mesh);if(mountains&&(summitIsTerrain?readyRidge(z):fallbackRidge(z))){if(mountains.sections){gl3.bindVertexArray(mountains.vao);let start=0,count=0;for(let range3 of mountains.sections)if(visibleRelief(range3,eye,F,R,U,focal*h/w,focal)){if(count&&range3.first===start+count){count+=range3.count;continue}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*start),start=range3.first,count=range3.count}count&&gl3.drawElements(gl3.TRIANGLES,count,gl3.UNSIGNED_INT,4*start)}else paint(mountains);summitTrees&&paint(summitTrees)}if(gl3.bindVertexArray(null),gl3.depthFunc(gl3.LEQUAL),gl3.depthMask(!1),viewUniforms(sky),gl3.uniform3fv(sky.u.eye,eye),gl3.uniform1f(sky.u.lowSky,low?1:0),gl3.drawArrays(gl3.TRIANGLES,0,3),gl3.depthMask(!0),gl3.depthFunc(gl3.LESS),msaa&&(gl3.disable(gl3.SAMPLE_ALPHA_TO_COVERAGE),!resolveMS(width,height))){draw(view3,time);return}if(rillInView=z>256&&z<294&&water.length>0,water.length){lastWaterAt=performance.now(),captureWater(width,height)?(gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,backdrop.base),gl3.activeTexture(gl3.TEXTURE10),gl3.bindTexture(T,backdrop.depth),viewUniforms(optics),gl3.uniform3fv(optics.u.eye,eye),gl3.uniform1f(optics.u.reflectionTier,low?0:1),gl3.activeTexture(gl3.TEXTURE15),gl3.bindTexture(T,motion),gl3.uniform1f(optics.u.motionMix,assetFade(riverAt,220,clockGL())),gl3.uniform1f(optics.u.probeMix,assetFade(lit,410)),localProbes.bind(),gl3.uniform4fv(optics.u.localWaterMix,localProbes.weights(still))):(gl3.useProgram(terrain2.p),gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,cuticleTexture)),gl3.enable(gl3.BLEND),gl3.blendFuncSeparate(gl3.SRC_ALPHA,gl3.ONE_MINUS_SRC_ALPHA,gl3.ONE,gl3.ONE_MINUS_SRC_ALPHA),gl3.depthMask(!1);for(let i=water.length-1;i>=0;i--)paint(water[i],!0);gl3.depthMask(!0),gl3.disable(gl3.BLEND)}else z>182&&backdrop&&performance.now()-lastWaterAt>10500&&releaseBackdrop();nearCascadeSpray(z)?(spray||(spray=sprayPipeline.get()),spray&&((!drops||coatTier!==low)&&(drops&&dispose(drops),drops=upload(cascadeSprayWithVapour(!low)),coatTier=low),viewUniforms(spray),gl3.uniform3fv(spray.u.eye,eye),gl3.enable(gl3.BLEND),gl3.blendFuncSeparate(gl3.SRC_ALPHA,gl3.ONE_MINUS_SRC_ALPHA,gl3.ONE,gl3.ONE_MINUS_SRC_ALPHA),gl3.depthMask(!1),paint(drops),gl3.depthMask(!0),gl3.disable(gl3.BLEND))):drops&&(dispose(drops),drops=null),drawForestAir(z,eye,low,viewUniforms);let volume2=drawVolume(z,eye,low,opened,width,height,moss,viewUniforms);gl3.bindFramebuffer(gl3.FRAMEBUFFER,null),gl3.bindVertexArray(null),gl3.disable(gl3.DEPTH_TEST),gl3.viewport(0,0,width,height),viewUniforms(finish),gl3.uniform3fv(finish.u.eye,eye),gl3.uniform2f(finish.u.texel,1/width,1/height),gl3.uniform1f(finish.u.garden,moss),gl3.uniform1f(finish.u.lowCost,low?1:0),gl3.uniform1f(finish.u.volumeAvailable,volume2?1:0),gl3.uniform2f(finish.u.volumeSize,volume2?.w??1,volume2?.h??1),gl3.activeTexture(gl3.TEXTURE9),gl3.bindTexture(T,volume2?.image??null),gl3.drawArrays(gl3.TRIANGLES,0,3)}function preparePhoto(z){let tasks=[localProbes.ready(z)];z>21&&tasks.push(detailsReady()),humusDetailNear(z)&&tasks.push(humusReady()),barkDetailNear(z)&&tasks.push(barkReady()),diffuseNear(z)&&tasks.push(diffuseReady()),z>22&&z<115&&tasks.push(denseCrownReady()),groundContactNear(z)&&tasks.push(groundContactReady()),readyRidge(z)&&tasks.push(summitReady().then(ok=>ok?valleyReady():!1),crownsTask),heroNear(z)&&tasks.push(heroReady()),(floraNear(z)||evergreenNear(z))&&tasks.push(floraReady(),cuticleReady()),mossBakeNear(z)&&tasks.push(mossReady()),yakusugiNear(z)&&tasks.push(landmarkTreesReady()),namedTreesNear(z)&&tasks.push(namedTreesReady()),deadwoodNear(z)&&tasks.push(deadwoodReady());for(let[near2,part]of[[understoryNear,understory2],[midstoryNear,midstory],[livingNear,living],[rockNear,stone],[evergreenNear,evergreen],[mossBoughNear,arches],[ikoiwaNear,firstGranite],[himesharaNear,copperTree],[canopyBankNear,shelves],[wetFernNear,wetFerns],[youngFernNear,youngFerns],[creekWoodNear,creekWood],[windTreeNear,windTree],[snagNear,summitSnag],[ravineBoughNear,ravineBough]])near2(z)&&tasks.push(part.ready());return Promise.allSettled(tasks)}return{draw,ready,preparePhoto,localWaterReady:localProbes.ready,farPreviewTiles:()=>[...farPreviews.keys()],activeRill:()=>rillInView,waterOptics:()=>!!(optics&&backdrop),volumeLight:()=>!!(volumeRenderer&&volumeSurface),antialiasSamples:()=>ms?.checked?2:0,detailsReady,humusReady,barkReady,mossReady,youngFernReady:youngFerns.ready,diffuseReady,groundContactReady,denseCrownReady,currentReady,heroReady,deadwoodReady,understoryReady:understory2.ready,midstoryReady:midstory.ready,livingReady:living.ready,stoneReady:stone.ready,evergreenReady:evergreen.ready,mossBoughReady:arches.ready,cuticleReady,ikoiwaReady:firstGranite.ready,creekWoodReady:creekWood.ready,ravineBoughReady:ravineBough.ready,himesharaReady:copperTree.ready,canopyBankReady:shelves.ready,landmarkTreesReady,namedTreesReady,summitReady,valleyReady,floraReady,showsRealSummit:z=>readyRidge(z)&&summitIsTerrain,quality(factor){scale2=factor}}}var WATER_SEED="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noEuSS8DSdHp0hbNOq//sod3CIJhtr1q22icJYYso9Gw1SiRklLqfiqELQxNnqctha87+chohq5MqKjkqikPYVRBvZKZozwmUTXJQX1lazEI/DToEBeMOhurqlObPyDbQIPDKdqgTbvgkJFQ0RhpsRAY/Qb9OlMIEiBdtNNAeREXroxRjema+bxWLNtpIJL2ZqjI8VEbPGk5ne70z873kID8eTZWgw302VsQNRd1nYjS5AQPG6sk5C7vQc7EoklSSw8LpimPDr2y8lr352CA62g1LDDjestfGzHsu9NaTPFLIj27KLm8rHawtXTtI9GHca32/haOXPVrhN5p4zxl6a8Za680h0shMTAHIRrKccwADTuPZ5CZCGESBEQHe57kYYrLspEJ0eTrFoLhM0If/xFJPwthZgTn6sJP3894o0PXhIzMBphJhIQBTR3Z0Ghp16MHrFiBjDG0e7ySGlb5czpOrYGpmwAcSYCkbdqmrGmZnZ72YApmYIkeRHdq3FHMHCSbukFHH4396saFRaarNd8t6y14aqCkoL8UDWX76lSXppkktyS4SUoHk8IS938f7s99SG5OCkway+TFbLViu6JQDASMGQrGAKHYKIEYGevFdV6zLvXd0vpbnzBFxp1FtM022h8CU6tr7SBNA7NLS1EcidRsZHjxN0U0d2vwWbMus/uLsvGD371g7VJGPFABkFO6HIWAliRAQ3eW1YQXBKam/Gijwxdas7XwpTMMtoN8bkM/CDxQUlFWqi/eklopniJfBSUR1XwpmruV4aSHZ26GNRGktoKCmrEwVearOqWJ3Gg0WZIazaT9nrEg+H0nOEv81YSySGQQcCEazsDz////fkUwgCxA0IXLPGlltHhcD/xO9l4kMmCSosXKDEhkyVdgZPLo7XYjIFQUdiMlQdd2c9U2FNd8LBkeEIINNOnOXDpk9Yto8LgmgIByKiif9Ubsvyn9RkPktMtScEug3MjxZ2NtdlpfFp8jHzO/m66ppScEtiPejMpQnkoTdA5e";var BASE={brook:.54,fall:.63,ford:.73,seep:.24},WATER_SECTIONS=Object.freeze({fall:"water-fall",ford:"water-ford",seep:"water-moss"});function upcomingWater(z){return z<68?"fall":z<166?"ford":z>204&&z<297?"seep":null}var WIND_SECTIONS=Object.freeze({canopy:"wind-canopy",ridge:"wind-ridge"});function upcomingWind(z){return z>442&&z<514?["canopy","ridge"]:z>=514?["ridge"]:z>103?["canopy"]:[]}var{sin:sin52,cos:cos51,hypot:hypot43,sqrt:sqrt2,PI:PI28}=Math;function localSource(z,offset,yaw,sx,sz,span=.66){let dx=sx-path(z)-offset,dz=sz-z,side2=dx*cos51(yaw)-dz*sin52(yaw);return span*side2/hypot43(dx,dz,2.65)}function channel(z,yaw,offset,start,x,gain,rawBrightness,floor2=980,span=.54){let pan=localSource(z,offset,yaw,path(start)+x,start,span);return{gain,pan,hz:mix(floor2,rawBrightness,clamp(sqrt2(gain/.59),0,1))}}function soundField(z,yaw,offset=0){let absolute=heading(z)+yaw,fallReach=band(11,32,41,65,z),fordReach=band(107,130,138,163,z),bridge=band(46,64,78,101,z),brookReach=1-smooth(84,126,z),seepReach=band(251.6,266.2,276.4,290.2,z),forest2=band(145,216,436,510,z),birdCover=Math.max(forest2,.52*band(89,99,111,121,z)),exposed=smooth(503,549,z),creekX=mix(-4.75,5.9,smooth(48,94,z))+.75*sin52(z*.17-1)-offset*.07,nearBank=clamp(1-.064*(hypot43(creekX-offset,1)-4.75),.73,1.2),sheltered=1-.22*bridge-.21*fallReach,upper=smooth(271.5,277.4,z),rippleZ=mix(270.53,278.39,upper),rippleX=seepBed2(rippleZ).x,seepNear=clamp((4.44/hypot43(rippleX-offset,(z-rippleZ)*.28,1.36))**.72,.65,1.21),crest=Math.max(0,1-Math.abs(z-rippleZ)/2.95);return{brook:channel(z,absolute,offset,z+2.4,creekX,BASE.brook*brookReach*nearBank*sheltered,3760,980),fall:channel(z,absolute,offset,37.4,-7.1,BASE.fall*fallReach*(1-.084*offset),2550,720),ford:channel(z,absolute,offset,134.1,-1.15,BASE.ford*fordReach*(1-.055*offset),4920,1250),seep:channel(z,absolute,offset,rippleZ,rippleX,BASE.seep*seepReach*seepNear*(.82+.22*crest),5080+510*crest,1430,.66),canopy:{gain:.146*forest2,hz:1940,pan:.105*sin52(.33+z*.02-absolute)},ridge:{gain:.178*exposed,hz:1620,pan:.143*sin52(.77-absolute)},forest:forest2,birdCover,exposed,wind:mix(.019,.059,exposed)}}function stitchLoop(data,from,to,overlap){if(!Number.isInteger(from)||!Number.isInteger(to)||!Number.isInteger(overlap)||from<0||to>data.length||overlap<2||to-from<3*overlap)return new Float32Array(0);let f4=new Float32Array(to-from-overlap);for(let i=0;i<f4.length-overlap;i++)f4[i]=data[from+overlap+i];for(let i=0;i<overlap;i++){let theta=i/(overlap-1)*PI28/2;f4[f4.length-overlap+i]=data[to-overlap+i]*cos51(theta)+data[from+i]*sin52(theta)}return f4}function footSurface(z,offset=0){return boardwalkAt(z)||onKuguriTimber(z,path(z)+offset,path)?"wood":stoneTreadAt(z)||z>130.13&&z<137.34||z>=548?"stone":"soil"}function stepContact(before,after){if(!Number.isFinite(before)||!Number.isFinite(after)||after<=before||after-before>PI28)return!1;let bottom=3*PI28/4;return Math.floor((after-bottom)/PI28)>Math.floor((before-bottom)/PI28)}function birdAnchor(z,offset,azimuth,distance){let a=heading(z)+azimuth;return{x:path(z)+offset+distance*sin52(a),z:z+distance*cos51(a)}}function birdBalance(z,offset,yaw,anchor){return localSource(z,offset,heading(z)+yaw,anchor.x,anchor.z,.48)}var VARIANTS={wood:5,stone:5,soil:6},clamp8=(x,a,b)=>Math.max(a,Math.min(b,x)),seed=n=>()=>(n=Math.imul(n,1664525)+1013904223>>>0)/4294967296;function buildFootstepSamples(rate,surface2,variant=0){if(!VARIANTS[surface2]||rate<8e3||rate>192e3)return new Float32Array(0);let R=seed(97211+variant*4817+VARIANTS[surface2]*1899+surface2.charCodeAt(0)*931),wood=surface2==="wood",stone=surface2==="stone",len2=(wood?.152:stone?.146:.179)+R()*.043,dst=new Float32Array(Math.floor(rate*len2)),pitch=(wood?87:stone?133:68)*(1+(R()-.5)*.29),grains=Array.from({length:wood?3:stone?5:9},(_,i)=>({start:.002+(.018+R()*.011)*i+(R()-.5)*.006,length:.009+R()*(wood?.016:.028),hit:(.36+.64*R())*(1-i*.052)})),lp=0,grain=0,peak=0;for(let i=1;i<dst.length-1;i++){let t=i/rate,u2=R()*2-1,ratio=(t+1e-4)/len2;lp+=(u2-lp)*Math.min(.4,(wood?390:stone?1200:670)*Math.PI*2/rate),grain+=(u2-grain)*Math.min(.64,(wood?1e3:stone?2620:1810)*Math.PI*2/rate);let attack=Math.min(1,t/(wood?.006:.008)),compression=Math.exp(-t/(wood?.031:stone?.021:.044)),resonance=wood?.64*sin53(t*6.283*pitch)+.26*sin53(t*6.283*pitch*1.66):.24*sin53(t*6.283*pitch)+.09*sin53(t*6.283*pitch*1.43),small=0;for(let g of grains){let q=(t-g.start)/g.length;q>0&&q<1&&(small+=g.hit*sin53(Math.PI*q)**1.75*Math.exp(-q*1.6))}let contact=(.42*lp+resonance)*attack*compression+(.69*grain-.24*lp)*small*(wood?.16:stone?.28:.37),tail=1-clamp8((ratio-.78)/.22,0,1);dst[i]=contact*tail,peak=Math.max(peak,Math.abs(dst[i]))}if(peak){let amplitude=(wood?.096:stone?.085:.079)*(.83+R()*.26);for(let i=1;i<dst.length-1;i++)dst[i]*=amplitude/peak}return dst}var{sin:sin53}=Math,footVariants=VARIANTS,surfaces=["wood","soil","stone"];function recordedStepSpans(rate,frames){if(rate<8e3||rate>192e3||!Number.isFinite(frames))return[];let clip=Math.round(.275*rate);return surfaces.flatMap((surface2,s)=>Array.from({length:6},(_,i)=>{let from=Math.round((.16+(s*6+i)*.365)*rate);return{surface:surface2,index:i,from,to:from+clip}})).filter(v=>v.to<=frames)}var CALLS=[[.2,2.7],[3.16499,3.19],[6.61998,3.55],[10.43497,3.14],[13.83995,1.7],[15.80494,1.7]],CALL_END=CALLS.at(-1)[0]+CALLS.at(-1)[1];function soundscape(onInterrupted,volume2=100){let AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio");let ctx=new AC,master=ctx.createGain(),level=ctx.createGain(),limiter=ctx.createDynamicsCompressor(),gainFor=percent=>(Math.min(100,Math.max(0,percent))/100)**1.6;limiter.threshold.value=-12,limiter.knee.value=12,limiter.ratio.value=5,limiter.attack.value=.009,limiter.release.value=.18,level.gain.value=gainFor(volume2),limiter.connect(level),level.connect(master),master.gain.value=0,master.connect(ctx.destination);let goal=new WeakMap;function drive(parameter,value,at,constant,epsilon=.001){let previous=goal.get(parameter);(previous===void 0||Math.abs(previous-value)>epsilon||value===0&&previous!==0)&&(parameter.setTargetAtTime(value,at,constant),goal.set(parameter,value))}let noise2=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate),samples2=noise2.getChannelData(0);for(let i=0;i<samples2.length;i++)samples2[i]=Math.random()*2-1;function airBand(frequency,Q){let wave=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();return wave.buffer=noise2,wave.loop=!0,filter.type="bandpass",filter.frequency.value=frequency,filter.Q.value=Q,gain.gain.value=0,wave.connect(filter),filter.connect(gain),gain.connect(limiter),wave.start(0,Math.random()*3.5),(value,t)=>drive(gain.gain,value,t,.49,16e-5)}let air=airBand(235,.91),leaves2=airBand(470,.79),birdsGain=ctx.createGain(),birdTone=ctx.createBiquadFilter();birdTone.type="highshelf",birdTone.frequency.value=3290,birdTone.gain.value=-2.4,birdsGain.gain.value=.93,birdsGain.connect(birdTone),birdTone.connect(limiter);let nextBird=1/0,nextLayer=0,birdCountry=!1,lastPhrase=-1,riverBuffer,riverJob,birdBank,birdJob,activeBird,stepJob,realSteps,windJobs=new Map,windBuffers=new Map,windArrived=new Map,closeBuffers=new Map,closeJobs=new Map,failedClose=new Set,retryAt=new Map,retries=new Set;function recoverable(error){let status=error?.status;return error instanceof TypeError||error?.name==="TimeoutError"||error?.name==="AbortError"||status===429||status>=500}function allowRetry(key,error){!retries.has(key)&&recoverable(error)&&retryAt.set(key,ctx.currentTime+5.8)}function takeRetry(key,t){let after=retryAt.get(key);return after===void 0||t<after?!1:(retryAt.delete(key),retries.add(key),!0)}let seedJob,seedMain,seedFall,intent=0,started2=!1,fade,releaseRoute,activeTime=0,previousZ=null,jumpedAt=-1/0,stepBanks=new Map,recentSteps=new Set;async function read(name,revision="",priority="auto",timeout=7e3){let file=new URL("./sound/"+name+".m4a"+(revision?"?v="+revision:""),import.meta.url),response=await fetch(file,{credentials:"omit",priority,signal:AbortSignal.timeout?.(timeout)});if(!response.ok)throw Object.assign(Error("Field recording unavailable"),{status:response.status});return ctx.decodeAudioData(await response.arrayBuffer())}function loopBuffer(raw,range3,only){let r=raw.sampleRate,left=Math.round((range3?.[0]??0)*r)+Math.round(.05*r),right=Math.min(raw.length,Math.round((range3?.[1]??raw.duration)*r))-Math.round(.062*r),channels=only===void 0?Math.min(2,raw.numberOfChannels):1,out=Array.from({length:channels},(_,k)=>stitchLoop(raw.getChannelData(only??k),left,right,Math.round(.72*r)));if(!out[0].length)throw Error("Incomplete water recording");let buffer=ctx.createBuffer(1,out[0].length,r),y=buffer.getChannelData(0);for(let i=0;i<y.length;i++)y[i]=channels===2?.5*(out[0][i]+out[1][i]):out[0][i];return buffer}function prepareSeed(){return seedJob||(seedJob=(async()=>{let packed=Uint8Array.from(atob(WATER_SEED),v=>v.charCodeAt(0)),raw=await ctx.decodeAudioData(packed.buffer);if(raw.numberOfChannels!==2||raw.duration<5)throw Error("Short water fallback unavailable");return seedMain=loopBuffer(raw,void 0,0),seedFall=loopBuffer(raw,void 0,1),!0})()),seedJob}function getRiver(priority="high"){return riverJob??=read("brook-start","1",priority,13400).catch(error=>{if(seedMain&&(error?.name==="TimeoutError"||error?.name==="AbortError"))throw error;return read("river","","low",8900)}).then(raw=>riverBuffer=loopBuffer(raw)).catch(error=>{throw riverJob=null,seedMain&&allowRetry("brook",error),error})}function prepareCloseWater(key){return key?(closeJobs.has(key)||closeJobs.set(key,read(WATER_SECTIONS[key],"1","auto",9800).then(raw=>(closeBuffers.set(key,loopBuffer(raw)),!0)).catch(error=>(failedClose.add(key),allowRetry("water/"+key,error),!1))),closeJobs.get(key)):Promise.resolve(!0)}function prepareWind(key){windJobs.has(key)||windJobs.set(key,read(WIND_SECTIONS[key],"1","low",12e3).then(raw=>{windBuffers.set(key,loopBuffer(raw)),windArrived.set(key,ctx.currentTime)}).catch(error=>(allowRetry("wind/"+key,error),!1)))}function prepareSteps(){stepJob||(stepJob=read("steps-field","2","low",11200).then(raw=>{let spans=recordedStepSpans(raw.sampleRate,raw.length);if(spans.length!==18)throw Error("Incomplete recorded footsteps");let next=new Map,source=raw.getChannelData(0);for(let{surface:surface2,from,to}of spans){let b=ctx.createBuffer(1,to-from,raw.sampleRate),y=b.getChannelData(0);y.set(source.subarray(from,to));for(let i=0;i<64;i++)y[i]*=i/64,y[y.length-1-i]*=i/64;next.has(surface2)||next.set(surface2,[]),next.get(surface2).push(b)}realSteps=next}).catch(()=>{stepJob=null}))}function prepareBirds(){function complete(buffer){if(buffer.duration<CALL_END-.004)throw Error("Incomplete bird recording");return buffer}birdJob||(birdJob=read("birds-yakushima","1","low",11e3).then(complete).catch(error=>{if(recoverable(error)&&!retries.has("birds"))throw error;return read("birds-phrases","","low",9400).then(complete)}).then(buffer=>{birdBank=buffer}).catch(error=>(allowRetry("birds",error),!1)))}function fieldLayer(resolve){let filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();filter.type="lowpass",filter.Q.value=.54,filter.frequency.value=1950,gain.gain.value=0,filter.connect(gain),pan?(gain.connect(pan),pan.connect(limiter)):gain.connect(limiter);let active=null,quiet=1/0;function retire(entry,at){entry&&(entry.input.gain.setTargetAtTime(0,at,.17),entry.node.stop(at+.9))}function open(buffer,at){let node=ctx.createBufferSource(),input=ctx.createGain();node.buffer=buffer,node.loop=!0,input.gain.value=0,node.connect(input),input.connect(filter),node.onended=()=>{node.disconnect(),input.disconnect()},node.start(at,Math.random()*buffer.duration),input.gain.setTargetAtTime(1,at,.19);let prev=active;active={node,input,buffer},retire(prev,at)}return(mix14,t,redirect=!1)=>{if(mix14.gain>.0015){quiet=t;let buffer=resolve();buffer&&active?.buffer!==buffer&&open(buffer,t)}else active&&t-quiet>3.45&&(retire(active,t),active=null);drive(filter.frequency,mix14.hz,t,redirect?.22:.37,26),pan&&drive(pan.pan,mix14.pan,t,redirect?.18:.34,.012);let floor2=mix14.gain<.0015?0:mix14.gain,fade2=redirect?floor2<.002?.18:.29:.49;drive(gain.gain,floor2,t,fade2)}}let wet=Object.fromEntries(["brook","fall","ford","seep"].map(k=>[k,fieldLayer(()=>closeBuffers.get(k)||(k==="fall"?seedFall:null)||riverBuffer||seedMain)])),breeze=Object.fromEntries(["canopy","ridge"].map(k=>[k,fieldLayer(()=>windBuffers.get(k))]));function birdCall(at,yaw,forest2,z,position){let R=Math.random,i=lastPhrase<0?Math.floor(CALLS.length*R()):(lastPhrase+1+Math.floor((CALLS.length-1)*R()))%CALLS.length;lastPhrase=i;let[offset,length]=CALLS[i],end=at+length,first=at+.109,node=ctx.createBufferSource(),voice=ctx.createGain(),cut=ctx.createGain(),pan=ctx.createStereoPanner?.(),azimuth=(R()<.5?-1:1)*(.48+R()*.9),anchor=birdAnchor(z,position,azimuth,10.5+R()*6.7),strength=(.62+.16*R())*(.49+.51*Math.sqrt(forest2))*(z<122?.7:1);voice.gain.setValueAtTime(0,at),voice.gain.linearRampToValueAtTime(strength,first),voice.gain.setValueAtTime(strength,end-.225),voice.gain.linearRampToValueAtTime(0,end-.015),node.buffer=birdBank,node.connect(voice),voice.connect(cut),pan?(pan.pan.value=birdBalance(z,position,yaw,anchor),cut.connect(pan),pan.connect(birdsGain)):cut.connect(birdsGain);let call={node,cut,pan,anchor,until:end};return activeBird=call,node.onended=()=>{node.disconnect(),voice.disconnect(),cut.disconnect(),pan?.disconnect(),activeBird===call&&(activeBird=null)},node.start(at,offset,length),end+6.8+R()*6.75}function endBird(immediately){nextBird=1/0,birdCountry=!1;let call=activeBird;if(!call)return;activeBird=null;let now=ctx.currentTime,v=call.cut.gain;immediately?v.setValueAtTime(0,now):v.setTargetAtTime(0,now,.012),call.node.stop(immediately?now:now+.094)}let lastStep=new Map,stepGain=ctx.createGain();stepGain.gain.value=.32,stepGain.connect(limiter);let footCursor=0,footSides=[-.077,.077].map(p=>{let pan=ctx.createStereoPanner?.();return pan?(pan.pan.value=p,pan.connect(stepGain),pan):stepGain});function step(t,z,offset){let s=footSurface(z,offset),recorded=realSteps?.get(s),total=recorded?.length??footVariants[s],previous=lastStep.get(s),i=previous===void 0?Math.floor(Math.random()*total):(previous+1+Math.floor(Math.random()*(total-1)))%total;lastStep.set(s,i);let buffer=recorded?.[i];if(!buffer){let key=s+i;if(!stepBanks.has(key)){let samples3=buildFootstepSamples(ctx.sampleRate,s,i),bank=ctx.createBuffer(1,samples3.length,ctx.sampleRate);bank.getChannelData(0).set(samples3),stepBanks.set(key,bank)}buffer=stepBanks.get(key)}let node=ctx.createBufferSource();node.buffer=buffer,node.connect(footSides[footCursor]),recentSteps.add(node),footCursor^=1,node.onended=()=>{node.disconnect(),recentSteps.delete(node)},node.start(t+.008)}function useMediaRoute(){try{let route=navigator.audioSession;if(!route||route.type==="playback")return;let previous=route.type;route.type="playback",releaseRoute=()=>{route.type==="playback"&&(route.type=previous)}}catch{}}function release(){try{releaseRoute?.()}catch{}releaseRoute=null,ctx.state!=="closed"&&ctx.suspend().catch(()=>{})}function stop(immediately=!1){intent++,started2=!1,clearTimeout(fade),endBird(immediately||ctx.state!=="running");let now=ctx.currentTime;for(let node of recentSteps)node.stop(immediately?now:now+.09);master.gain.cancelScheduledValues(now),immediately||ctx.state!=="running"?(master.gain.setValueAtTime(0,now),release()):(master.gain.setTargetAtTime(0,now,.026),fade=setTimeout(release,176))}async function play(z,yaw,offset=0){let token=++intent;clearTimeout(fade),useMediaRoute();let timer2;try{if(await Promise.race([ctx.resume(),new Promise((_,reject)=>{timer2=setTimeout(()=>reject(new Error("Audio output not ready")),1700)})]),token!==intent)return;if(ctx.state!=="running")throw Error("Audio output not running");clearTimeout(timer2);for(let key of failedClose)closeJobs.delete(key),retryAt.delete("water/"+key);failedClose.clear();let priorityWater=upcomingWater(z)??"ford";retryAt.delete("brook");let essential=getRiver();try{!riverBuffer&&!seedMain?await Promise.any([essential,prepareSeed()]):essential.catch(()=>{})}catch(error){if(token!==intent)return;if(!await prepareCloseWater(priorityWater))throw error;riverBuffer=closeBuffers.get(priorityWater)}if(token!==intent)return;if(ctx.state!=="running")throw Error("Audio output interrupted");nextLayer=0,nextBird=1/0,birdCountry=!1,activeTime=ctx.currentTime,previousZ=z,jumpedAt=-1/0,update(z,yaw,offset);let now=ctx.currentTime;master.gain.cancelScheduledValues(now),master.gain.setTargetAtTime(.84,now,.14),started2=!0,prepareCloseWater(upcomingWater(z)).then(()=>{token===intent&&prepareSteps()})}finally{clearTimeout(timer2)}}ctx.addEventListener("statechange",()=>{started2&&ctx.state!=="running"&&(stop(!0),onInterrupted?.())});function update(z,yaw,offset=0,contact=!1){let t=ctx.currentTime;if(contact&&step(t,z,offset),t<nextLayer)return;nextLayer=t+.11,previousZ!==null&&Math.abs(z-previousZ)>11&&(jumpedAt=t),previousZ=z;let redirect=t-jumpedAt<.68,field=soundField(z,yaw,offset);for(let[name,driveLayer]of Object.entries(wet))driveLayer(field[name],t,redirect);z<104&&takeRetry("brook",t)&&getRiver("low").catch(()=>{});let nextWater=upcomingWater(z);nextWater&&(takeRetry("water/"+nextWater,t)&&(closeJobs.delete(nextWater),failedClose.delete(nextWater)),closeJobs.has(nextWater)||prepareCloseWater(nextWater));for(let key of upcomingWind(z))takeRetry("wind/"+key,t)&&windJobs.delete(key),windJobs.has(key)||prepareWind(key);z>86&&z<520&&(takeRetry("birds",t)&&(birdJob=null),birdJob||prepareBirds());for(let[name,driveLayer]of Object.entries(breeze))driveLayer(field[name],t,redirect);let ridgeIn=smooth(0,2.1,t-(windArrived.get("ridge")??1/0)),canopyIn=smooth(0,2.1,t-(windArrived.get("canopy")??1/0)),textured=Math.max(canopyIn*field.forest,ridgeIn*field.exposed),phase2=t-activeTime,breath=.62+.23*Math.sin(phase2*.51)+.105*Math.sin(phase2*1.26+.4)+.045*Math.sin(phase2*.127+1.5);air(field.wind*breath*(1-.61*textured),t),leaves2((.0025+.0055*field.forest+.005*field.exposed)*(.61+.39*breath)*(1-.69*textured),t),activeBird&&t>=activeBird.until&&(activeBird=null),activeBird?.pan&&drive(activeBird.pan.pan,birdBalance(z,offset,yaw,activeBird.anchor),t,.33,.012);let was=birdCountry;birdCountry=field.birdCover>(was?.22:.33),birdCountry?was||(nextBird=t+1.55+1.45*Math.random()):nextBird=1/0,birdCountry&&t>=nextBird&&!activeBird&&birdBank&&(nextBird=birdCall(t+.047,yaw,field.birdCover,z,offset))}function setVolume(percent){level.gain.setTargetAtTime(gainFor(percent),ctx.currentTime,.052)}return{play,stop,update,setVolume}}import{bootDevice,bootDrawing,bootFirstFrame,bootMaterials,bootSlides,paintOpportunity}from"./loading.js?v=1";var elevationAttribution="produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.",terrainAttribution=elevationAttribution+" / "+scanAttribution;function withTerrainAttribution(jpeg){let note=new TextEncoder().encode(terrainAttribution),bytes=note.byteLength+2;return new Blob([jpeg.slice(0,2),new Uint8Array([255,254,bytes>>8,bytes&255]),note,jpeg.slice(2)],{type:"image/jpeg"})}var $=selector=>document.querySelector(selector);for(let label of document.querySelectorAll("[data-terrain-credit]"))label.textContent=terrainAttribution;var canvas=$("#scene"),pad=$("#pad"),body=document.body,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,view2={z:0,offset:0,yaw:0,pitch:0,step:0,zoom:1},keys=new Set,lookPoints=new Map,moves=["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"],renderer,started=!1,slides=!1,viewing=!1,automatic=!1,stage=-1,look=null,stick=null,pinch=null,targetLens=1,paces=[1,2,4],pace=0,along=0,side=0,clock=0,last=0,prevDraw=-1,phase=0,activeUntil=0,sound=null,audible=!1,requested=!1,audioAttempt=0,photoUrl="",timer,quality=1,slowFrames=0,lateFrames=0,samples=0,settled=0;function announce(name,note=""){clearTimeout(timer);let message=$("#notice");if(message.textContent=name,note){let small=document.createElement("small");small.textContent=note,message.append(small)}message.classList.add("active"),timer=setTimeout(()=>message.classList.remove("active"),3800)}function auto(on){automatic=on&&!slides&&view2.z<552,$("#auto").setAttribute("aria-pressed",String(automatic)),$("#auto span").textContent=view2.z>=552?"最初へ":automatic?"止まる":"自動歩行",$("#auto use").setAttribute("href",automatic?"#ic-pause":view2.z>=552?"#ic-map":"#ic-play")}function stopStick(){along=side=0,stick=null,$("#pad i").style.transform=""}function halt(){stopStick(),keys.clear(),look=null,pinch=null,lookPoints.clear(),auto(!1),view2.step=0}function face(){view2.yaw=view2.pitch=0,$("#compassNeedle").style.transform="rotate(0rad)",activeUntil=performance.now()+320}function aim(x,y){view2.yaw=(view2.yaw+x)%(2*Math.PI),view2.pitch=clamp(view2.pitch+y,-1.36,1.36),$("#compassNeedle").style.transform="rotate("+-view2.yaw+"rad)",activeUntil=performance.now()+350}function updateStage(force=!1){let i=STOPS.reduce((a,s,k)=>s.z<=view2.z?k:a,0);if($("#travel").value=view2.z,stage===i&&!force)return;stage=i,body.classList.toggle("summit",i===STOPS.length-1);let stop=STOPS[i];$("#route").dataset.stage=i,$("#route").setAttribute("aria-label",stop.name+"・ルートを開く"),$("#place").textContent=stop.name,Array.from($("#stops").children).forEach((b,j)=>b.setAttribute("aria-current",String(i===j))),profileStops.forEach((dot2,j)=>dot2.classList.toggle("current",i===j)),slides&&($("#still").alt=stop.name+"の3D風景",$("#still").src="./views/"+i+".jpg?v=22",$("#previous").disabled=i===0,$("#next").textContent=i===STOPS.length-1?"最初へ":"次へ"),(view2.z===552||$("#auto span").textContent==="最初へ")&&auto(!1),started&&(stage>0||force)&&announce(stop.name,stop.note)}function jump(i){let stop=STOPS[i];halt(),face(),setLens(1,!0),view2.z=stop.z,view2.offset=0,(stop.yaw||stop.pitch)&&aim(stop.yaw,stop.pitch),updateStage(!0),prevDraw=-1}function showSlides(){slides||(slides=!0,halt(),setViewing(!1),renderer=null,body.classList.add("slides"),canvas.hidden=!0,$("#still").hidden=!1,$("#fallback").hidden=!1,bootSlides(),$("#helpTitle").textContent="静止画での散策",$("#helpDialog p").textContent="「次へ」「前へ」で"+STOPS.length+"地点を巡れます。地図から好きな地点へ移動できます。3Dで歩くにはWebGL 2対応のブラウザで開いてください。",muteSound(!0),setVolumePanel(!1),updateStage(!0))}function switchAuto(){if(canWalk()){if(view2.z===552){jump(0);return}keys.clear(),stopStick(),auto(!automatic)}}function openModal(id){halt(),setVolumePanel(!1),$(id).showModal()}var svgNS="http://www.w3.org/2000/svg",xy=z=>[10+z/552*340,87-(floor(z)-floor(0))/(floor(552)-floor(0))*72],guide=$("#profile"),coords=Array.from({length:93},(_,i)=>xy(i*552/92).join(",")).join(" ");guide.querySelector("polyline").setAttribute("points",coords);guide.querySelector("polygon").setAttribute("points","10,89 "+coords+" 350,89");var profileStops=STOPS.map((s,i)=>{let dot2=document.createElementNS(svgNS,"circle"),[x,y]=xy(s.z);return dot2.setAttribute("cx",x),dot2.setAttribute("cy",y),dot2.setAttribute("r","3"),[1,2,4].includes(i)&&dot2.classList.add("water-stop"),guide.append(dot2),dot2});for(let[i,stop]of STOPS.entries()){let b=document.createElement("button"),label=document.createElement("span"),name=document.createElement("b"),note=document.createElement("small");name.textContent=stop.name,note.textContent=stop.note,label.append(name,note),b.append(label),b.addEventListener("click",()=>{$("#routeDialog").close(),jump(i)}),$("#stops").append(b)}for(let dialog of document.querySelectorAll("dialog"))dialog.querySelector("[data-close]").addEventListener("click",()=>dialog.close()),dialog.addEventListener("click",e=>{let r=dialog.getBoundingClientRect();e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)&&dialog.close()}),dialog.addEventListener("close",()=>{last=0,prevDraw=-1,started&&!slides&&(viewing&&dialog.id==="photoDialog"?$("#viewPhoto"):canvas).focus({preventScroll:!0})});$("#start").addEventListener("click",()=>{started=!0,body.classList.remove("cover"),slides||canvas.focus({preventScroll:!0}),setTimeout(()=>$("#hint").classList.add("faded"),6700),last=0,prevDraw=-1});$("#previous").addEventListener("click",()=>jump(Math.max(0,stage-1)));$("#next").addEventListener("click",()=>jump((stage+1)%STOPS.length));$("#help").addEventListener("click",()=>openModal("#helpDialog"));$("#route").addEventListener("click",()=>openModal("#routeDialog"));$("#auto").addEventListener("click",switchAuto);$("#speed").addEventListener("click",()=>{pace=(pace+1)%paces.length,$("#speed span").textContent=paces[pace]+"×",$("#speed").setAttribute("aria-label","自動歩行の速度："+paces[pace]+"倍")});$("#center").addEventListener("click",face);var lensButton=$("#lens"),lensValue=$("#lensValue");function setLens(value,immediate=!1){targetLens=boundedLens(value),(immediate||reduced)&&(view2.zoom=targetLens);let label=lensLabel(targetLens);lensValue.textContent!==label&&(lensValue.textContent=label,lensButton.setAttribute("aria-label","画角 "+label+"。押すと切り替え")),activeUntil=performance.now()+360,prevDraw=-1}lensButton.addEventListener("click",()=>setLens(nextLens(targetLens)));var audioButton=$("#audio"),volumeSlider=$("#volume"),volumeToggle=$("#volumeToggle"),volumePanel=$("#volumePanel"),volumeKey="yakushima-walk.volume",volume=100;try{let saved=localStorage.getItem(volumeKey);saved!==null&&/^(?:[0-9]{1,2}|100)$/.test(saved)&&(volume=Number(saved))}catch{}function displayVolume(){let percent=volume+"%";$("#volumeValue").textContent=percent,volumeSlider.setAttribute("aria-valuetext",percent)}volumeSlider.value=volume;displayVolume();function setVolumePanel(open){volumePanel.hidden=!open,volumeToggle.setAttribute("aria-expanded",String(open))}volumeToggle.addEventListener("click",()=>setVolumePanel(volumePanel.hidden));document.addEventListener("pointerdown",e=>{!volumePanel.hidden&&!volumePanel.contains(e.target)&&!volumeToggle.contains(e.target)&&setVolumePanel(!1)});volumeSlider.addEventListener("input",()=>{volume=volumeSlider.valueAsNumber,displayVolume(),sound?.setVolume(volume)});volumeSlider.addEventListener("change",()=>{try{localStorage.setItem(volumeKey,String(volume))}catch{}});function showAudio(on){audible=on,audioButton.setAttribute("aria-pressed",String(on)),audioButton.removeAttribute("aria-busy"),audioButton.title="自然音のオン・オフ",$("#audio use").setAttribute("href",on?"#ic-volume":"#ic-muted")}function muteSound(immediately=!1){audioAttempt++,requested=!1,sound?.stop(immediately),showAudio(!1)}function interrupted(){audioAttempt++,requested=!1,showAudio(!1),announce("自然音が止まりました","音のボタンを押すと、もう一度再生できます。")}audioButton.addEventListener("click",async()=>{if(requested){muteSound();return}requested=!0;let attempt=++audioAttempt;audioButton.setAttribute("aria-busy","true"),audioButton.title="自然音を準備中（もう一度押すと中止）",$("#audio use").setAttribute("href","#ic-audio-loading");try{sound??=soundscape(interrupted,volume),await sound.play(view2.z,view2.yaw,view2.offset),attempt===audioAttempt&&showAudio(!0)}catch{if(attempt!==audioAttempt)return;muteSound(!0),announce("自然音を再生できません","もう一度タップしてみてください。")}});var photoPending=!1;$("#photo").addEventListener("click",async()=>{if(!renderer||photoPending||slides)return;halt();let imageView={...view2,still:!0},frameClock=clock,locationName=STOPS[stage]?.name||"白谷雲水峡";photoPending=!0;let photoButtons=[$("#photo"),$("#viewPhoto")];for(let button of photoButtons)button.setAttribute("aria-busy","true"),button.title="風景を準備中",button.querySelector("use").setAttribute("href","#ic-audio-loading");let timer2;try{if(renderer.preparePhoto){let budget=imageView.z>525?2180:imageView.z>233&&imageView.z<389?1530:630;await Promise.race([renderer.preparePhoto(imageView.z),new Promise(resolve=>{timer2=setTimeout(resolve,budget)})])}if(slides)return;renderer.quality(1);try{try{renderer.draw({...imageView,capture:!0},frameClock)}catch{renderer.draw(imageView,frameClock)}}finally{renderer.quality(quality),prevDraw=-1}let fromTerrain=renderer.showsRealSummit(imageView.z),blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.95));if(!blob||slides){slides||announce("撮影できませんでした");return}photoUrl&&URL.revokeObjectURL(photoUrl),$("#photoTerrainCredit").hidden=!fromTerrain,photoUrl=URL.createObjectURL(fromTerrain?withTerrainAttribution(blob):blob),$("#snapshot").src=photoUrl,$("#save").href=photoUrl,$("#save").download="屋久島-"+locationName+"-"+Date.now()+".jpg",openModal("#photoDialog")}catch{announce("撮影できませんでした","景色が表示されてから、もう一度お試しください。")}finally{clearTimeout(timer2),photoPending=!1;for(let button of photoButtons)button.removeAttribute("aria-busy"),button.title="風景を撮る",button.querySelector("use").setAttribute("href","#ic-photo")}});function canLook(){return started&&!slides&&!document.querySelector("dialog[open]")}function canWalk(){return canLook()&&!viewing}function setViewing(next){next&&!canLook()||next!==viewing&&(halt(),setVolumePanel(!1),viewing=next,body.classList.toggle("viewing",next),$("#observerControls").hidden=!next,started&&!slides&&canvas.focus({preventScroll:!0}),prevDraw=-1)}$("#viewPhoto").addEventListener("click",()=>$("#photo").click());window.addEventListener("keydown",e=>{if(e.code==="Escape"&&!volumePanel.hidden){e.preventDefault(),setVolumePanel(!1),volumeToggle.focus();return}if(!(!canLook()||e.metaKey||e.altKey||e.ctrlKey||e.target===volumeSlider)){if(e.code==="KeyH"&&!e.repeat){e.preventDefault(),setViewing(!viewing);return}if(viewing&&e.code==="Escape"){e.preventDefault(),setViewing(!1);return}if(viewing&&(moves.includes(e.code)||e.code==="Space"&&!e.target.closest("button"))){e.preventDefault();return}e.code==="Space"&&!e.target.closest("button")?(e.preventDefault(),e.repeat||switchAuto()):moves.includes(e.code)?(e.preventDefault(),automatic&&auto(!1),keys.add(e.code)):e.code==="KeyQ"||e.code==="KeyE"?(e.preventDefault(),keys.add(e.code)):e.code==="Escape"?halt():e.code==="KeyR"?face():e.code==="KeyZ"&&!e.repeat&&(e.preventDefault(),setLens(nextLens(targetLens)))}});window.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",halt);document.addEventListener("visibilitychange",()=>{halt(),last=0,document.hidden&&sound&&muteSound(!0)});window.addEventListener("pagehide",()=>{sound&&muteSound(!0)});var touchGeometry=pts=>({x:(pts[0].x+pts[1].x)*.5,y:(pts[0].y+pts[1].y)*.5,span:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)}),normalizedPoint=(p,r)=>({x:(p.x-r.left)/r.width,y:(p.y-r.top)/r.height});function zoomFromPoint(before,after,to,r){let t=clamp(view2.pitch+cameraRise(view2.z),-1.42,1.42),delta2=zoomAnchor(normalizedPoint(before,r),normalizedPoint(after,r),view2.zoom,to,t,r.width,r.height);aim(delta2.yaw,delta2.pitch),setLens(to,!0)}canvas.addEventListener("pointerdown",e=>{if(!canLook()||e.button!==0||lookPoints.size>=2||lookPoints.size&&(e.pointerType!=="touch"||look?.type!=="touch"))return;canvas.setPointerCapture(e.pointerId),canvas.focus({preventScroll:!0});let p={id:e.pointerId,type:e.pointerType,x:e.clientX,y:e.clientY};if(lookPoints.set(e.pointerId,p),lookPoints.size===1){look=p;return}let shape2=touchGeometry([...lookPoints.values()]);setLens(view2.zoom,!0),pinch={...shape2,initial:shape2.span,zoom:view2.zoom}});canvas.addEventListener("pointermove",e=>{let p=lookPoints.get(e.pointerId);if(!p)return;if(pinch){p.x=e.clientX,p.y=e.clientY;let next=touchGeometry([...lookPoints.values()]);if(pinch.initial<12&&next.span>=12){pinch={...next,initial:next.span,zoom:view2.zoom};return}let to=pinchLens(pinch.zoom,pinch.initial,next.span);zoomFromPoint(pinch,next,to,canvas.getBoundingClientRect()),pinch={...pinch,...next};return}let scale2=Math.min(.008,3.28/Math.min(innerWidth,innerHeight))*dragGain(view2.zoom);aim((p.x-e.clientX)*scale2,(e.clientY-p.y)*scale2),p.x=e.clientX,p.y=e.clientY});canvas.addEventListener("wheel",e=>{if(!canLook()||e.ctrlKey||e.metaKey||pinch||!e.deltaY)return;e.preventDefault();let point3={x:e.clientX,y:e.clientY},pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);zoomFromPoint(point3,point3,boundedLens(view2.zoom*Math.exp(clamp(-pixels*.00165,-.28,.28))),canvas.getBoundingClientRect())},{passive:!1});pad.addEventListener("pointerdown",e=>{!canWalk()||stick!==null||(auto(!1),pad.setPointerCapture(e.pointerId),stick=e.pointerId,steer(e))});function steer(e){if(stick!==e.pointerId)return;let b=pad.getBoundingClientRect(),r=b.width*.32,dx=(e.clientX-b.left-b.width*.5)/r,dy=(e.clientY-b.top-b.height*.5)/r,f4=Math.max(1,Math.hypot(dx,dy));side=Math.abs(dx/f4)<.14?0:dx/f4,along=Math.abs(dy/f4)<.1?0:-dy/f4,$("#pad i").style.transform="translate("+side*r+"px,"+-along*r+"px)"}pad.addEventListener("pointermove",steer);for(let type of["pointerup","pointercancel","lostpointercapture"])pad.addEventListener(type,e=>{stick===e.pointerId&&stopStick()}),canvas.addEventListener(type,e=>{lookPoints.delete(e.pointerId)&&(pinch=null,look=lookPoints.values().next().value??null)});canvas.addEventListener("webglcontextlost",e=>{e.preventDefault(),showSlides()});window.addEventListener("resize",()=>{prevDraw=-1,activeUntil=performance.now()+400});function frame(now){if(slides)return;if(document.hidden||document.querySelector("dialog[open]")){last=0,requestAnimationFrame(frame);return}let dt=last?Math.min((now-last)/1e3,.25):0;last=now,clock+=dt;let axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b)),direction=automatic?1:clamp(along+axis("KeyW","KeyS")+axis("ArrowUp","ArrowDown"),-1,1),across2=automatic?0:clamp(side+axis("KeyD","KeyA")+axis("ArrowRight","ArrowLeft"),-1,1),turn=axis("KeyE","KeyQ");turn&&aim(dt*turn*1.64*dragGain(view2.zoom),0);let walking=started&&!!(direction||across2),nextZoom=lensFrame(view2.zoom,targetLens,dt,reduced),moving=walking||turn||look||nextZoom!==view2.zoom||now<activeUntil;if(view2.zoom=nextZoom,walking){let z=view2.z,offset=view2.offset,rate=automatic?paces[pace]:1;automatic?advance(view2,dt,1,0,rate):advanceManual(view2,dt,direction,across2);let lateral=automatic?view2.offset-offset:path(view2.z)+view2.offset-path(z)-offset,distance=Math.hypot((view2.z-z)/rate,lateral),previousPhase=phase;phase+=distance*3.86,reduced||(view2.step=Math.sin(phase*2)*.024),audible&&sound.update(view2.z,view2.yaw,view2.offset,stepContact(previousPhase,phase)),updateStage()}else view2.step*=.76,audible&&sound.update(view2.z,view2.yaw,view2.offset);if(moving&&dt>0&&dt<.245&&(samples++,dt>.043&&slowFrames++,dt>.031&&lateFrames++,samples>=55)){let retina=devicePixelRatio>1.5&&canvas.width*canvas.height>1245e3&&matchMedia("(pointer: fine)").matches,revised=tuneDisplay(quality,settled,samples,slowFrames,lateFrames,retina);revised.scale!==quality&&(quality=revised.scale,renderer.quality(quality)),settled=revised.settled,samples=slowFrames=lateFrames=0}let interval=moving?0:reduced?1e3:renderer?.activeRill?.()?42:view2.z<132?58:121;if(prevDraw<0||now-prevDraw>=interval)try{renderer.draw(view2,clock),prevDraw=now}catch(error){console.warn(error),showSlides();return}requestAnimationFrame(frame)}async function enterForest(){bootDevice();try{if(await paintOpportunity(),renderer=createRenderer(canvas),bootDrawing(),await paintOpportunity(),slides)return;if(updateStage(),face(),renderer.draw(view2,0),canvas.getContext("webgl2")?.isContextLost())throw Error("WebGL context lost");if(bootFirstFrame(),await paintOpportunity(),slides)return;bootMaterials(renderer.ready),requestAnimationFrame(frame)}catch(error){console.warn(error),showSlides()}}enterForest();
