import test from 'node:test'
import assert from 'node:assert/strict'
import {deferCity,hintCity} from '../src/startup.js'

test('the cover and engine agree about Data Saver and slow connections',()=>{
 for(const [connection,wait]of [[{saveData:true},true],[{effectiveType:'2g'},true],[{effectiveType:'slow-2g'},true],[{effectiveType:'3g'},false],[undefined,false]]){
  const links=[]
  const document={documentElement:{dataset:{files:'./xmas-glitch/public/'}},createElement:()=>({}),head:{append:h=>links.push(h)}}
  hintCity(document,connection,deferCity)
  assert.equal(deferCity(connection),wait)
  assert.equal(links.length,wait?0:6)
  assert.equal(new Set(links.map(h=>h.href)).size,links.length)
  for(const h of links){
   assert.equal(h.as,'fetch');assert.equal(h.crossOrigin,'anonymous')
   assert.equal(h.fetchPriority,'low')
   assert.match(h.href,/^\.\/(dist|xmas-glitch\/public)\/.+\.vol$/)
  }
 }
})
