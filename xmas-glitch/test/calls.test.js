import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../src/adventure/game.js'
import {advanceConversation,tightenSpeech} from '../src/voice.js'

function atPhone(g,world){
 Object.assign(g,{x:2.4,z:9.43,world})
 assert.equal(g.nearby?.id,'phone')
 g.act()
 assert.equal(g.dialogue?.anchor.id,'phone')
}
function finish(g){
 while(g.dialogue){if(!g.next())throw Error('Unexpected choice')}
}
test('repeat calls from either reality and after a reload preserve progress',()=>{
 const original=new Adventure()
 atPhone(original,0)
 const lines=original.dialogue.lines
 finish(original)
 assert.equal(original.fragments,1)
 const g=new Adventure({save:original.save()})
 for(const world of [0,1]){
  atPhone(g,world)
  assert.equal(g.dialogue.anchor.label,'Call Yun')
  g.next()
  assert.equal(g.dialogue.lines[1][0],'Yun')
  assert.equal(g.next(),false)
  g.next(1)
  assert.deepEqual(g.dialogue.lines,lines)
  finish(g)
  assert.equal(g.fragments,1)
  assert.equal(g.objective.site.id,'nell')
  assert.equal(g.saved,0)
 }
 g.learn('nell')
 atPhone(g,0);g.next()
 assert.match(g.dialogue.lines[1][1],/post office/)
 g.next(0)
 assert.equal(g.dialogue,null)
 g.ending='all';g.finalTime=7
 atPhone(g,0);finish(g)
 assert.equal(g.ending,'all')
 assert.equal(g.fragments,1)
})
test('caption-only and muted calls move smoothly, leaving choices to the player',()=>{
 const g=new Adventure()
 atPhone(g,0)
 for(let n=0;n<5;n++){
  const d=g.dialogue
  assert.equal(d.n,n)
  d.time=.3;advanceConversation(g,true,null);assert.equal(d.n,n)
  d.time=9;advanceConversation(g,false,null);assert.equal(d.n,n)
  advanceConversation(g,true,{mix:{muted:true}})
 }
 assert.equal(g.fragments,1)
 atPhone(g,1)
 g.next();g.dialogue.time=14;advanceConversation(g,true,null)
 assert.equal(g.dialogue.choices[0].label,'Hang up')
 g.next(0)
 for(const type of ['note','globe']){
  g.scene({id:type},[[type==='note'?'A letter':'Mei','Wait here']])
  if(type==='globe')g.dialogue.globe='key'
  g.dialogue.time=18;advanceConversation(g,true,null)
  assert.equal(g.dialogue.anchor.id,type)
 }
})
test('spoken lines finish, hand off quickly and respect pause',()=>{
 const g=new Adventure(),bus={mix:{paused:false,muted:false,voices:1}}
 g.scene({id:'phone'},[['Yun','A long enough line to have a reading time.'],['Mei','Hello']])
 const d=g.dialogue
 d.voiceEnd=2;d.time=1.99;d.spokenAt=1.97
 advanceConversation(g,true,bus);assert.equal(d.n,0)
 d.spokenAt=2.13;bus.mix.paused=true
 advanceConversation(g,true,bus);assert.equal(d.n,0)
 bus.mix.paused=false;advanceConversation(g,true,bus)
 assert.equal(d.n,1);assert.equal(d.voiceEnd,null)
})
test('quiet gaps tighten without retuning speech or cutting consonants',()=>{
 const ctx={createBuffer(numberOfChannels,length,sampleRate){
  const data=Array.from({length:numberOfChannels},()=>new Float32Array(length))
  return {numberOfChannels,length,sampleRate,getChannelData:i=>data[i]}
 }}
 const b=ctx.createBuffer(2,2000,1000)
 b.getChannelData(0).fill(.1,200,500)
 b.getChannelData(1).fill(-.12,1330,1750)
 const result=tightenSpeech(ctx,b)
 assert.equal(result.length,1010)
 for(let ch=0;ch<2;ch++)assert.deepEqual(result.getChannelData(ch).filter(Boolean),b.getChannelData(ch).filter(Boolean))
})
test('an unavailable audio clock falls back to caption timing',()=>{
 const g=new Adventure()
 g.scene({id:'phone'},[['Mei','Where are you?'],['Yun','Here.']])
 Object.assign(g.dialogue,{time:2,voiceEnd:1,spokenAt:0})
 advanceConversation(g,true,{mix:{muted:false,voices:1},c:{state:'suspended'}})
 assert.equal(g.dialogue.n,1)
})
test('a running device with a frozen audio clock cannot hold the next line hostage',()=>{
 const g=new Adventure(),bus={mix:{voices:1},c:{state:'running'}}
 g.scene({id:'phone'},[['Yun','I kept calling. Some years you almost picked up.'],['Mei','Where are you?']])
 const d=g.dialogue
 Object.assign(d,{voiceStart:.27,voiceEnd:3.29,spokenAt:.005,time:3.6})
 advanceConversation(g,true,bus);assert.equal(d.n,0)
 d.time=4.15;advanceConversation(g,true,bus)
 assert.equal(d.n,1);assert.equal(d.voiceEnd,null)
})
