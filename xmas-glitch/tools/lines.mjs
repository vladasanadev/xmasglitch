// Exercise the same dialogue path as the player, including alternate answers.
import {STEP,RECORD} from '../src/adventure/lastpost.js'
import {interact} from '../src/adventure/conversations.js'
import {melody} from '../src/adventure/story.js'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
const cast=['Mei','Yun','Rook','Esme','Conductor','Dad’s recording']
const lines=new Map()
function include(name,text){
 const i=cast.indexOf(name)
 if(i<0)return
 const id=[...text].reduce((n,c)=>Math.imul(n^c.codePointAt(0),16777619),2166136261)>>>0
 const key=i+'-'+id.toString(36)
 if(lines.has(key)&&lines.get(key).text!==text)throw Error('Duplicate line key')
 lines.set(key,{id:key,actor:i,name,text})
}
function play(id,flags={},ending=null){
 const g={flags:{...flags},ending,age:1,world:id==='chime2'?0:1,notes:2,
  scene(anchor,text,done,choices){
   text.forEach(([n,t])=>include(n,t))
   if(id==='nell')choices?.forEach(c=>c.act())
  },
  learn(k){this.flags[k]=true},
  emit(){},notice(){}
 }
 interact(g,{id})
}
for(const id of ['phone','nell','bar','jukebox','ledger','porter','end'])play(id)
play('phone',{call:true})
play('nell',{nell:true})
play('nell',{nell:true,spring:true,stamp:true})
play('chime'+melody.at(-1),{ledger:true})
for(const flags of [{},{nell:true},{nell:true,rook:true},{nell:true,stamp:true}])play('rook',flags)
play('safe',{rook:true})
play('gate',{nell:true,spring:true,stamp:true})
play('reader');play('reader',{signed:true})
play('porter',{porter:true});play('box',{harmony:true})
play('end',{river:true,court:true,yard:true})
for(const name of ['home','all','open'])play('after',{},name)
include('Dad’s recording',STEP)
include('Yun',RECORD)
const script=[...lines.values()]
if(!process.env.GAME_SCRATCH)throw Error('Use a temporary GAME_SCRATCH directory')
writeFileSync(join(process.env.GAME_SCRATCH,'voices.json'),JSON.stringify(script,null,2))
console.log(script.length,'lines,',script.reduce((s,a)=>s+a.text.length,0),'characters')
if(process.env.TRANSCRIPT)script.forEach((v,k)=>console.log(k,v.name,v.id,v.text))