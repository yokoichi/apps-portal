// Build the panoramic backdrop while the player is still in the woods.
import {landscape} from './world.js?v=20261220.1'
const terrain=landscape()
postMessage(terrain,[terrain.vertices.buffer,terrain.indices.buffer])
