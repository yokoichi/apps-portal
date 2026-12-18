// Keep dense geometry and recover resolution gradually. Sustained
// missed refreshes on a retina display count, even if none is >43 ms.
export function tuneDisplay(scale,settled,samples,slow,late,retina){
  const distressed=slow/samples>.327
  const halfRate=retina&&late/samples>.545
  if(distressed||halfRate){
    return {scale:Math.max(.58,scale*(distressed?.82:.885)),settled:0}
  }
  const stable=slow<2&&late<4
  if(stable&&scale<1&&settled>=1){
    return {scale:Math.min(1,scale+.054),settled:0}
  }
  return {scale,settled:stable?Math.min(2,settled+1):0}
}
export function fullSampleSurface(w,h,low,scale){
  // Never double the pixel work halfway through lowering detail. MSAA
  // is only an option at unthrottled resolution or for a saved still.
  return !low&&scale>=.995&&w*h<=1700000
}
