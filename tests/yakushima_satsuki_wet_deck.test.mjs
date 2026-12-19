import test from 'node:test'
import assert from 'node:assert/strict'
import {satsukiFinishAt} from '../yakushima-walk/satsuki-deck-finish.js'
import {boardwalkAt} from '../yakushima-walk/board-grain.js'
test('the Satsuki rain coat only shades the deck and fades before the far bank',()=>{
 for(let q=-50;q<600;q+=.10){
  const scope=satsukiFinishAt(q,6)
  assert(scope>=0&&scope<=1)
  if(scope)assert(boardwalkAt(q)&&q>55&&q<89)
 }
 assert(satsukiFinishAt(70,4)>.98)
 assert(satsukiFinishAt(70,19)===0)
 assert(satsukiFinishAt(12,7)===0)
})
