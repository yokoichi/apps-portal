// Distances in scene units, deliberately compressed. Not geodata.
export const END = 552, SPEED = 1.5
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
  [409, '辻峠', '杉林のなかでひと息。ここからは最後の急登。'],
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

export function floor(z) {
  const side = smooth(22,53,z)
  const up = (z - 87) * .106 + 1.1*Math.sin((z-87)*.073) + .29*Math.sin((z-87)*.156)
  const slope = z<57 ? .062*z*(1-side) + 2.28*side
    : z<=87 ? 2.28 - .72*Math.sin((z-57)*Math.PI/30)
    : 2.28 + up + .17*Math.max(0, z-432)
  const ford=mix(slope,6.82,band(123,129,137,146,z)*.91)
  const level = mix(mix(ford,16,band(195,214,232,251,z)),36,band(385,407,425,448,z))
  return mix(level,69.6,smooth(533,550,z))
}
export function limit(z) {
  return .74 - .28*band(-9,-3,17,21,z) - .4*band(50,56,88,95,z)
    - .38*band(152,158,164,170,z) + .98*smooth(545,551,z)
}
export const waterProximity = z => Math.max(1-smooth(85,112,z),.78*band(113,129,138,159,z))
export const heading = z => Math.atan2(path(z+5)-path(z), 5)
export function advance(v, dt, forward, side, pace=1) {
  const stride = SPEED*dt / Math.max(1, Math.hypot(forward, side))
  v.z = clamp(v.z + stride * forward * pace, 0, END)
  const width = limit(v.z)
  v.offset = clamp(v.offset + stride * side, -width, width)
}
