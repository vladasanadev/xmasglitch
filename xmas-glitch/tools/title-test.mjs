// Title portrait and a reversible, non-persistent preview of the second city.
import {test,begin} from './browser.mjs'
import assert from 'node:assert/strict'
const prefix=process.env.PREFIX||'title-',touch=!!process.env.TOUCH
await test(async(p,shot)=>{
 const ready=(sel,timeout=5113)=>p.locator(sel).first().waitFor({state:'visible',timeout})
 const view=(name,ms=459)=>p.waitForTimeout(ms).then(()=>shot(prefix+name))
 const realm=w=>ready('body[data-world="'+w+'"]')
 const swap=async()=>touch?p.locator('#preview').tap():p.keyboard.press('e')
 async function bounds(){
  const elements=await p.evaluate(()=>[...document.querySelectorAll('#upper,#saveCard,#preview,#mainChoices,#mast h1')].filter(e=>e.getClientRects().length).map(el=>{
   const {left,top,right,bottom}=el.getBoundingClientRect()
   return {left,top,right,bottom,id:el.id||'h1',visible:left>=0&&top>=0&&bottom<=innerHeight+1&&right<=innerWidth+1}
  }))
  for(const [i,a]of elements.entries()){
   assert.ok(a.visible,JSON.stringify(a))
   for(const b of elements.slice(i+1)){
    const width=Math.min(a.right,b.right)-Math.max(a.left,b.left)
    const height=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
    assert.ok(width<3||height<2,JSON.stringify({a,b}))
   }
  }
 }
 await ready('#start',78000)
 await realm(0);await view('day',790);await bounds()
 await swap();await realm(1);await view('edge',122);await view('night',890)
 await p.locator('#preview').click();await realm(0);await p.waitForTimeout(865)
 await swap();await realm(1);await p.waitForTimeout(143)
 await begin(p)
 await realm(0);await ready('#meter')
 assert.match(await p.locator('#meter').textContent(),/0 \/ 5/)
 await view('play',850)
 // The first save is created when the phone conversation concludes.
 await p.keyboard.down('KeyW');await p.keyboard.down('KeyD')
 await p.waitForTimeout(1042)
 await p.keyboard.up('KeyD')
 await ready('#prompt',6500)
 await p.keyboard.up('KeyW')
 await p.keyboard.press('f');await ready('#dialogue')
 for(let j=0;j<5;j++)await p.keyboard.press('f')
 await ready('#hud')
 assert.match(await p.locator('#meter').textContent(),/1 \/ 5/)
 await p.reload();await ready('#start',78000)
 await realm(0)
 assert.equal(await p.locator('#start').textContent(),'Continue')
 await view('continue',913);await bounds()
 if(process.env.SIZES)for(const size of process.env.SIZES.split(',')){
  const [width,height]=size.split('x').map(Number)
  await p.setViewportSize({width,height})
  await view(size,609)
  await bounds()
 }
 await swap();await realm(1)
 await begin(p);await realm(0)
 await ready('#meter')
 assert.match(await p.locator('#meter').textContent(),/1 \/ 5/)
 console.log('Passed chapter preview and saved game',touch?'Touch':'Keyboard')
},{touch,width:touch?393:1440,height:touch?852:810,build:!!process.env.BUILD})
