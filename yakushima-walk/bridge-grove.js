// Six measured visible side-bank positions of compact original Blender
// trees. The actual terrain, existing trunks, river and walking route
// determine the placements. Reuse the older low-cost midstory models.
import {loadCompactMidstory} from './midstory.js?v=20261224.1'
const layout=[[83.32625,-8.70045,2,1.23272,1.22185],[77.91664,-8.32834,1,2.57855,1.17925],[61.82612,8.28438,0,0.2974,1.22136],[69.97817,-11.35121,2,2.82917,1.10981],[68.49799,9.39371,0,3.71365,1.23124],[79.97692,13.88416,2,5.22152,1.24003]]
export const bridgeGroveSites=Object.freeze(layout.map(([z,d,kind,a,s])=>Object.freeze({z,d,kind,a,s})))
export const bridgeGroveNear=z=>z>42&&z<96
export const loadBridgeGrove=loadCompactMidstory
