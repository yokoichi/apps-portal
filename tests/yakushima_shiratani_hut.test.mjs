import assert from 'node:assert/strict'
import test from 'node:test'
import {path,floor,limit} from '../yakushima-walk/trail.js'
import {Mesh,STRIDE,groundY} from '../yakushima-walk/world.js'
import {hutGeometry} from '../yakushima-walk/shiratani-hut.js'
test('white hut is outside the route and actually touches its footings, with glazed recesses',()=>{
 const m=new Mesh(42)
 hutGeometry(m,{path,floor,groundY})
 let buried=0,glass=0,paint=0,metal=0,roof=0
 const {vertices:v}=m.pack()
 for(let i=0;i<v.length;i+=STRIDE){
    const [x,y,z,nx,ny,nz,kind]=v.subarray(i,i+7)
    assert.ok(Math.abs(x-path(z))>limit(z)+.64&&z>218&&z<228)
    assert.ok(Math.abs(Math.hypot(nx,ny,nz)-1)<.0003)
    if(kind===60&&y<groundY(x,z)-.11)buried++
    if(kind===62)glass++
    if(kind===61)paint++
    if(kind===22)metal++
    if(kind===11&&ny>.85)roof++
 }
 assert.ok(v.length>7400&&buried>20&&glass>=48&&paint>=120&&metal>110&&roof>=8,{buried,glass,paint,metal,roof})
})
