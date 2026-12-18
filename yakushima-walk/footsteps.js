// Small synthetic close-ground textures without a broadband burst.
// The surfaces use different contact shapes, with a few quiet grains.
const VARIANTS={wood:5,stone:5,soil:6}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const seed=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
export function buildFootstepSamples(rate,surface,variant=0){
  if(!VARIANTS[surface]||rate<8000||rate>192000)return new Float32Array(0)
  const R=seed(97211+variant*4817+VARIANTS[surface]*1899+surface.charCodeAt(0)*931)
  const wood=surface==='wood',stone=surface==='stone'
  const len=(wood?.152:stone?.146:.179)+R()*.043,dst=new Float32Array(Math.floor(rate*len))
  const pitch=(wood?87:stone?133:68)*(1+(R()-.5)*.29)
  const grains=Array.from({length:wood?3:stone?5:9},(_,i)=>({
    start:.002+(.018+R()*.011)*i+(R()-.5)*.006,
    length:.009+R()*(wood?.016:.028),hit:(.36+.64*R())*(1-i*.052)
  }))
  let lp=0,grain=0,peak=0
  for(let i=1;i<dst.length-1;i++){
    const t=i/rate,u=R()*2-1,ratio=(t+.0001)/len
    lp+=(u-lp)*Math.min(.40,(wood?390:stone?1200:670)*Math.PI*2/rate)
    grain+=(u-grain)*Math.min(.64,(wood?1000:stone?2620:1810)*Math.PI*2/rate)
    const attack=Math.min(1,t/(wood?.006:.008)),compression=Math.exp(-t/(wood?.031:stone?.021:.044))
    const resonance=wood?.64*sin(t*6.283*pitch)+.26*sin(t*6.283*pitch*1.66):
      .24*sin(t*6.283*pitch)+.09*sin(t*6.283*pitch*1.43)
    let small=0
    for(const g of grains){
      const q=(t-g.start)/g.length
      if(q>0&&q<1)small+=g.hit*(sin(Math.PI*q)**1.75)*Math.exp(-q*1.6)
    }
    const contact=(.42*lp+resonance)*attack*compression+(.69*grain-.24*lp)*small*(wood?.16:stone?.28:.37)
    const tail=1-clamp((ratio-.78)/.22,0,1)
    dst[i]=contact*tail;peak=Math.max(peak,Math.abs(dst[i]))
  }
  if(peak){
    const amplitude=(wood?.096:stone?.085:.079)*(.83+R()*.26)
    for(let i=1;i<dst.length-1;i++)dst[i]*=amplitude/peak
  }
  return dst
}
const {sin}=Math
export const footVariants=VARIANTS


// Packing contract for the optional recorded one-shots. Their buffer
// slices start on a silent guard and end before the next contact.
const surfaces=['wood','soil','stone']
export function recordedStepSpans(rate,frames){
  if(rate<8000||rate>192000||!Number.isFinite(frames))return []
  const clip=Math.round(.275*rate)
  return surfaces.flatMap((surface,s)=>Array.from({length:6},(_,i)=>{
    const from=Math.round((.160+(s*6+i)*.365)*rate)
    return {surface,index:i,from,to:from+clip}
  })).filter(v=>v.to<=frames)
}
