// The publisher's exact attribution accompanies the displayed terrain
// and summit JPEGs; the image pixels and framing are unchanged.
import {scanAttribution} from './valley-land.js?v=20261218.3'
export const elevationAttribution='produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.'

export const terrainAttribution=elevationAttribution+" / "+scanAttribution

export function withTerrainAttribution(jpeg) {
  const note=new TextEncoder().encode(terrainAttribution)
  const bytes=note.byteLength+2
  return new Blob([jpeg.slice(0,2),new Uint8Array([255,254,bytes>>8,bytes&255]),note,
    jpeg.slice(2)],{type:'image/jpeg'})
}
