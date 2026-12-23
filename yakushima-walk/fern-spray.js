// A pinnate shaded-forest fern: separate curving pinnae with serrated
// shoulders, variable lengths and a rooted curved rachis. The atlas is
// rendered at the existing 512px quadrant; no new texture or fetch.
const {sin,cos,PI,max,min,hypot}=Math
export function fernFrondProfile(seed=304){
 let state=seed>>>0
 const R=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 const root=t=>[256+9*sin(t*PI)*sin(3.4*t+.43),5+497*t]
 const stem=Array.from({length:17},(_,i)=>root(i/16))
 const blades=[]
 for(let i=0;i<18;i++){
   const t=(.067+i*.050),size=sin(PI*min(1,(t+.09)/1.17))**.61*(1-.50*t)
   for(const side of [-1,1]){
     const s=t+(side===1?.010:-.003)+(R()-.5)*.009,base=root(s)
     const length=(57+203*size)*(.89+.19*R())
     const dx=side*length,dy=(51+27*t)*(.68+.47*R())
     const shape=R()*PI*2,wide=(5.0+12.0*size)*(.78+.31*R())
     const outline=[]
     for(const sign of [1,-1]){
       for(let j=0;j<=18;j++){
         const q=sign===1?j/18:1-j/18
         const x=base[0]+dx*q,y=base[1]+dy*q+9*sin(q*PI)
         const tangent=[dx,dy+9*PI*cos(q*PI)],len=hypot(...tangent)
         const profile=max(.018,sin(q*PI)**.56)*(1-.36*q)
         const tooth=(1+.098*sin(PI*9*q+shape+sign*.73)+.032*cos(PI*15*q+shape))
         const edge=wide*profile*tooth*sign
         outline.push([max(7,min(505,x-tangent[1]/len*edge)),max(4,min(506,y+tangent[0]/len*edge))])
       }
     }
     blades.push({outline,base,length})
   }
 }
 const tip=root(.91)
 blades.push({base:tip,length:49,outline:[[tip[0],tip[1]],[tip[0]-8,tip[1]+18],[252,507],[tip[0]+7,tip[1]+17]]})
 return {stem,blades}
}
export function paintFernFrond(ctx,seed=304){
 const {stem,blades}=fernFrondProfile(seed)
 ctx.save()
 ctx.fillStyle=ctx.strokeStyle='#fff'
 ctx.lineCap='round';ctx.lineJoin='round'
 for(const {outline} of blades){
   ctx.beginPath();ctx.moveTo(...outline[0])
   for(const p of outline.slice(1))ctx.lineTo(...p)
   ctx.closePath();ctx.fill()
 }
 for(let i=1;i<stem.length;i++){
   ctx.beginPath();ctx.moveTo(...stem[i-1]);ctx.lineTo(...stem[i])
   ctx.lineWidth=4.8*(1-i/24);ctx.stroke()
 }
 ctx.restore()
}
