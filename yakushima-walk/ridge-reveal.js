// Real relief is already available in the gaps between the last trees.
// Keep the safe synthetic fallback at the old point, if the DEM is slow.
export const readyRidge=z=>z>514
export const fallbackRidge=z=>z>523
export const ridgePrep=z=>z>500&&!fallbackRidge(z)
