import test from 'node:test'
import assert from 'node:assert/strict'
import {analyseSpeech} from '../src/voice.js'

function sustained(f,rate=44100){
 const data=Float32Array.from({length:rate},(_,j)=>.149*Math.sin(2*Math.PI*j*f/rate))
 return analyseSpeech({sampleRate:rate,getChannelData:()=>data})
}
test('silence leaves every mouth track at rest',()=>{
 for(const track of Object.values(sustained(0)))assert.ok(track.every(x=>!x))
})
test('the mouth responds to spectral changes at constant volume and common sample rates',()=>{
 for(const rate of [24000,44100,48000]){
  const low=sustained(391,rate),front=sustained(2671,rate),hiss=sustained(5911,rate),open=sustained(811,rate)
  for(const frame of [8,21,53]){
   assert.equal(low.round.length,60)
   assert.ok(low.round[frame]>front.round[frame]+.32)
   assert.ok(front.spread[frame]>low.spread[frame]+.28)
   assert.ok(hiss.consonant[frame]>low.consonant[frame]+.48)
   assert.ok(open.jaw[frame]>hiss.jaw[frame]+.32)
  }
 }
})
