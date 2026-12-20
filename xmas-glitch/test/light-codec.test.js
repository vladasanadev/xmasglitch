import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {atlasSize} from '../src/render/regions.js'
import {packLight,unpackLight} from '../src/render/light-codec.js'
test('light filter preserves all channels across slice and row boundaries',async()=>{
 const size=[11,9,7],raw=Uint8Array.from({length:4*11*9*7},(_,i)=>i**2+13*(i%9))
 assert.deepEqual(await unpackLight(packLight(raw,size[0]),size),raw)
 assert.equal(await unpackLight(raw,size),raw)
 await assert.rejects(unpackLight(new Uint8Array(raw.length+4),size))
})
test('packed winter lighting matches the original bake byte for byte',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../public/light/winter.vol',import.meta.url)))
 const pixels=await unpackLight(raw,atlasSize)
 assert.equal(createHash('sha256').update(pixels).digest('hex'),'ad3417d2c0f664eedea320973764767f96fc597b2e861ddf82b296b536fe564e')
})
test('packed fault lighting matches the original bake byte for byte',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../public/light/fault.vol',import.meta.url)))
 const pixels=await unpackLight(raw,atlasSize)
 assert.equal(createHash('sha256').update(pixels).digest('hex'),'39920827bf22a0d80a7831d5317a601fbaee2edff79384cd2e459855ba960718')
})
