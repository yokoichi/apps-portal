// Distances in scene units, deliberately compressed. Not geodata.
export const END = 552, SPEED = 1.5, SCRAMBLE_START = 425, SCRAMBLE_END = 548
export const STOPS = [
  [0, '白谷広場', '渓流に沿って、木の歩道から森へ。'],
  [32, '飛流おとし', '白谷川の花崗岩を滑り落ちる水。登山道沿いから滝を見下ろす。', -.33, .11],
  [57, 'さつき吊り橋', '白谷川に架かる吊り橋。横を向いて、両岸の岩と流れを眺める。'],
  [92, '楠川歩道', '川を離れ、敷石と木の根が重なる古い山道へ。'],
  [128, '白谷川の渡渉', '森の奥でふたたび本流へ。浅い流れを飛び石で渡る。', .17, -.15],
  [156, 'くぐり杉', '大きな杉の根の下をくぐる。'],
  [214, '白谷小屋', '本道から短い枝道に入ったところに建つ、白谷の避難小屋。'],
  [239, '七本杉', '大きな幹の上で、七本の枝が空へ立ち上がる。', -.36, .38],
  [282, '苔むす森', '沢の音が遠のき、左手の倒木と岩が一面の苔に包まれる。', -.31, -.11],
  [409, '辻峠', '杉林のなかでひと息。ここから、木の根や岩がのぞく未舗装の急登へ。'],
  [END, '太鼓岩', '岩の向こうに広がる安房川の谷と、奥岳の山並み。']
].map(([z, name, note, yaw=0, pitch=0]) => ({z, name, note, yaw, pitch}))

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi))
export const mix = (a, b, t) => a + (b - a) * t
export function smooth(lo, hi, v) {
  const t = clamp((v - lo) / (hi - lo), 0, 1)
  return t*t*(3 - 2*t)
}
export const band = (a,b,c,d,z) => smooth(a,b,z)*(1-smooth(c,d,z))

export function path(z) {
  const bend = 4*Math.sin(z*.071) - 1.65*Math.sin(z*.139) + 6*Math.sin(z*.034)
  return bend * (1-band(17,53,90,123,z)) * (1-smooth(502,544,z))
}

// The final rise preserves the existing plateau, but concentrates its
// climb on the narrow dirt scramble rather than a constant straight ramp.
// Elevations are scene units, not surveyed data.
const ascent=[
  [SCRAMBLE_START,36],[440,37.0],[464,39.4],[479,42.2],[487,45.4],
  [495,49.9],[503,54.4],[504,55.02],[506,56.27],[510,58.76],
  [512,60.0],[516,62.13],[523,65.15],[531,67.41],
  [541,69.26],[SCRAMBLE_END,69.6]
]
const rates=ascent.slice(1).map(([z,height],i)=>(height-ascent[i][1])/(z-ascent[i][0]))
const tangents=ascent.map((_,i)=>i===0||i===ascent.length-1?0:
  2*rates[i-1]*rates[i]/(rates[i-1]+rates[i]))
export const scramble = z=>band(SCRAMBLE_START,443,538,SCRAMBLE_END,z)

export function floor(z) {
  if(z>=SCRAMBLE_START){
    if(z>=SCRAMBLE_END)return ascent.at(-1)[1]
    const i=ascent.findIndex(([at])=>at>z),[a,x]=ascent[i-1],[b,y]=ascent[i]
    const u=(z-a)/(b-a),f=u*u
    return mix(x,y,f*(3-2*u))+(b-a)*u*(1-u)*((1-u)*tangents[i-1]-u*tangents[i])
  }
  const side = smooth(22,53,z)
  const up = (z - 87) * .106 + 1.1*Math.sin((z-87)*.073) + .29*Math.sin((z-87)*.156)
  const slope = z<57 ? .062*z*(1-side) + 2.28*side
    : z<=87 ? 2.28 - .72*Math.sin((z-57)*Math.PI/30)
    : 2.28 + up
  const ford=mix(slope,6.82,band(123,129,137,146,z)*.91)
  return mix(mix(ford,16,band(195,214,232,251,z)),36,band(385,407,425,448,z))
}
export function limit(z) {
  return .74 - .28*band(-9,-3,17,21,z) - .4*band(50,56,88,95,z)
    - .38*band(152,158,164,170,z) - .235*scramble(z) + .98*smooth(545,551,z)
}
export const waterProximity = z => Math.max(1-smooth(85,112,z),.78*band(113,129,138,159,z))
export const heading = z => Math.atan2(path(z+5)-path(z), 5)
export function advance(v, dt, forward, side, pace=1) {
  const stride = SPEED*dt / Math.max(1, Math.hypot(forward, side))
  v.z = clamp(v.z + stride * forward * pace, 0, END)
  const width = limit(v.z)
  v.offset = clamp(v.offset + stride * side, -width, width)
}

// Same horizontal basis as the renderer. Work in world X/Z first, then
// project into the walkable strip, so a turn doesn't rotate the route.
export function advanceManual(v, dt, forward, side) {
  const stride=SPEED*dt/Math.max(1,Math.hypot(forward,side))
  const yaw=heading(v.z)+v.yaw
  const s=Math.sin(yaw),c=Math.cos(yaw)
  const x=path(v.z)+v.offset+stride*(forward*s+side*c)
  v.z=clamp(v.z+stride*(forward*c-side*s),0,END)
  const width=limit(v.z)
  v.offset=clamp(x-path(v.z),-width,width)
}
