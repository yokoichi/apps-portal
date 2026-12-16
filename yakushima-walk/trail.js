// Distances in scene units, deliberately compressed. Not geodata.
export const END = 552, SPEED = 1.5
export const STOPS = [
  [0, '白谷広場', '渓流に沿って、木の歩道から森へ。'],
  [57, 'さつき吊り橋', '沢を渡る吊り橋。横を向いて、流れを追ってみよう。'],
  [156, 'くぐり杉', '大きな杉の根の下をくぐる。'],
  [214, '白谷小屋', '杉の合間にひっそりと建つ、森の避難小屋。'],
  [282, '苔むす森', '倒木も岩も、さまざまな緑に包まれる。'],
  [409, '辻峠', '杉林のなかでひと息。ここからは最後の急登。'],
  [END, '太鼓岩', '岩の向こうに広がる安房川の谷と、奥岳の山並み。']
].map(([z, name, note]) => ({z, name, note}))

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
  const level = mix(mix(slope,16,band(195,214,232,251,z)),36,band(385,407,425,448,z))
  return mix(level,69.6,smooth(533,550,z))
}
export function limit(z) {
  return .74 - .28*band(-9,-3,17,21,z) - .4*band(50,56,88,95,z)
    - .38*band(152,158,164,170,z) + .98*smooth(545,551,z)
}
export const heading = z => Math.atan2(path(z+5)-path(z), 5)
export function advance(v, dt, forward, side) {
  const stride = SPEED*dt / Math.max(1, Math.hypot(forward, side))
  v.z = clamp(v.z + stride * forward, 0, END)
  const width = limit(v.z)
  v.offset = clamp(v.offset + stride * side, -width, width)
}
