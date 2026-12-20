import {clamp} from '../adventure/math.js'
const commands={Space:'jump',ControlLeft:'slide',ControlRight:'slide',KeyC:'slide',KeyE:'shift',KeyF:'act',KeyQ:'focus',KeyJ:'journal',KeyP:'photo',Escape:'back',KeyM:'mute',KeyR:'face',KeyH:'hide',KeyV:'shot',KeyB:'assist'}
const padMap=['jump','slide','act','shift','focus','shift','slide','run','journal','back','face','photo','up','right','down','left']
const blocked=new Set(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','AltLeft','AltRight'])
const axis=v=>Math.abs(v)<=.145?0:Math.sign(v)*(Math.abs(v)-.145)/.855
export class Controls{
 constructor(app){
  this.padPresent=true;this.checkPad=0
  addEventListener('gamepadconnected',()=>{this.padPresent=true})
  this.a=app;this.keys=new Set();this.pressed={};this.lastButtons=[]
  this.touch=matchMedia('(pointer: coarse)').matches
  this.use(this.touch?'touch':'keyboard')
  const canvas=document.querySelector('#game')
  this.pad=document.querySelector('#pad')
  this.thumb=document.querySelector('#thumb')
  this.sprint=document.querySelector('#sprint')
  this.release()
  document.addEventListener('keydown',e=>this.key(e))
  document.addEventListener('keyup',e=>this.keys.delete(e.code))
  // A tablet can have a keyboard. Let an existing button receive the
  // click before touch layout repositions or rebuilds its DOM target.
  document.addEventListener('click',e=>{
   if(e.pointerType==='touch')this.use('touch')
  })
  document.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'&&!e.target.closest('button[data-command]'))this.use('touch')
   const el=e.target.closest('[data-press]')
   if(!el)return
   e.preventDefault()
   if(el.dataset.press==='sprint'){
    this.autoRun=!this.autoRun;this.sprint.classList.toggle('active',this.autoRun)
    return
   }
   el.setPointerCapture(e.pointerId);el.classList.add('active')
   this.a.command(el.dataset.press)
  })
  const end=e=>{
   if(e.pointerId===this.lookId)this.lookId=null
   if(e.pointerId===this.stickId)this.unstick()
   const el=e.target.closest('[data-press]')
   if(el&&el!==this.sprint)el.classList.remove('active')
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,end)
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointerdown',e=>{
   if(!this.canLook||this.lookId!==null)return
   if(this.a.g.watching){this.a.g.crossing=false;return}
   this.lookId=e.pointerId;this.lx=e.clientX;this.ly=e.clientY
   canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
   if(!this.canLook||this.lookId!==e.pointerId)return
   let m=e.pointerType==='touch'?3.75/Math.max(335,Math.min(806,innerWidth)):.00455
   this.turn((e.clientX-this.lx)*m,(e.clientY-this.ly)*m)
   this.lx=e.clientX;this.ly=e.clientY
  })
  canvas.addEventListener('wheel',e=>{
   if(!this.canLook)return
   e.preventDefault()
   const r=this.a.view.rig
   if(r.photo){r.photo.distance=clamp(r.photo.distance+.004*e.deltaY,.92,9.5);this.a.ui.photoSync()}
   else r.zoom=clamp(r.zoom+e.deltaY*.003,2.36,5.9)
  },{passive:false})
  this.pad.addEventListener('pointerdown',e=>{
   if(this.stickId!==null)return
   this.stickId=e.pointerId;this.pad.setPointerCapture(e.pointerId)
   const b=this.pad.getBoundingClientRect()
   this.px=b.left+b.width*.5;this.py=b.top+b.height*.5;this.limit=b.width*.35
   this.stick(e)
  })
  this.pad.addEventListener('pointermove',e=>this.stick(e))
  window.addEventListener('blur',()=>this.a.suspend())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.a.suspend()})
 }
 use(which){
  if(this.device===which)return
  this.device=which;this.touch=which==='touch'
  document.body.classList.toggle('touch',this.touch)
  this.a.ui?.refreshKeys()
 }
 get canLook(){return this.a.screen==='photo'||this.a.screen==='play'&&!this.a.g.inScene}
 turn(x,y){
  const s=this.a.prefs
  if(this.a.g.watching&&Math.abs(x)+Math.abs(y)>.001)this.a.g.crossing=false
  this.a.view.rig.look(x*s.sensitivity,y*(s.invert?-1:1)*s.sensitivity)
  this.lastTurn=performance.now()
 }
 unstick(){
  this.stickId=null
  this.sx=this.sy=0
  this.thumb.style.transform='none'
 }
 stick(e){
  if(e.pointerId!==this.stickId)return
  const x=e.clientX-this.px,y=e.clientY-this.py
  const len=Math.max(this.limit,Math.hypot(x,y))
  this.sx=x/len;this.sy=-y/len
  this.thumb.style.transform='translate('+this.sx*this.limit+'px,'+(-this.sy*this.limit)+'px)'
 }
 release(){
  this.keys.clear();this.pressed={};this.lookId=null;this.gx=this.gy=0;this.padRun=false
  this.unstick()
 }
 key(e){
  const a=this.a,k=e.code,s=a.screen
  if(e.metaKey||e.ctrlKey&&!['ControlLeft','ControlRight'].includes(k)&&s!=='play'||s==='loading')return
  this.use('keyboard')
  const typing=e.target.matches('input,select,textarea')
  if(typing&&k!=='Escape'&&!(s==='photo'&&['KeyP','KeyH','KeyV'].includes(k)))return
  if(s==='play'&&!a.g.inScene){
   if(blocked.has(k)||k in commands)e.preventDefault()
   if(e.repeat)return
   this.keys.add(k)
   if(commands[k])a.command(commands[k])
   if(k==='Enter')a.command('act')
   return
  }
  if(e.repeat)return
  const cmd=commands[k]
  if(s==='title'&&cmd==='shift'){e.preventDefault();a.command(cmd);return}
  if(k==='Escape'||cmd==='mute'||s==='journal'&&cmd==='journal'||s==='photo'&&['photo','shot','hide'].includes(cmd)){
   e.preventDefault();a.command(cmd);return
  }
  if(s==='play'&&a.g.dialogue){
   if(cmd==='shift'&&a.g.dialogue.globe){e.preventDefault();a.command(cmd);return}
   if(/^Digit[1-3]$/.test(k)){e.preventDefault();a.command('answer',Number(k[5])-1);return}
   if(['KeyF','Space','Enter'].includes(k)){
    e.preventDefault()
    const option=e.target.closest('#answers .option')
    // Holding or tapping through a line must never choose a future.
    // F can draw attention to the list, but only an explicit selection
    // commits a branch. Number keys also work without focusing first.
    if(option){if(k==='Enter')option.click()}
    else if(document.querySelector('#answers .option'))this.navigate(1)
    else a.command('act')
    return
   }
  }
  if(k==='ArrowUp'||k==='ArrowDown'){
   e.preventDefault();this.navigate(k==='ArrowUp'?-1:1)
  }else if(k==='Enter'&&!e.target.matches('button,a')){
   e.preventDefault();this.confirm()
  }
 }
 items(){
  return [...document.querySelectorAll('#title button,#panel button,#panel summary,#panel input,#panel select,#answers button')].filter(v=>!v.disabled&&v.getClientRects().length)
 }
 navigate(amount){
  const choices=this.items(),n=choices.length
  if(!n)return
  const at=choices.indexOf(document.activeElement)
  choices[at<0?(amount===1?0:n-1):(at+amount+n)%n].focus({focusVisible:true})
 }
 confirm(){
  const items=this.items()
  const el=items.includes(document.activeElement)?document.activeElement:items[0]
  if(el)el.click()
 }
 padAction(cmd){
  const a=this.a
  if(a.screen==='title'&&cmd==='shift'){a.command(cmd);return}
  if(a.screen==='play'&&a.g.dialogue?.globe){
   if(cmd==='shift'||cmd==='act'||cmd==='jump'){a.command(cmd==='jump'?'act':cmd);return}
  }
  if(a.screen==='play'&&!a.g.inScene){if(cmd!=='run')a.command(cmd);return}
  if(cmd==='up'||cmd==='down')this.navigate(cmd==='up'?-1:1)
  if(cmd==='left'||cmd==='right'){
   const el=document.activeElement
   const step=cmd==='left'?-1:1
   if(el.type==='range'){
    el.value=Number(el.value)+step*Number(el.step)
    el.dispatchEvent(new Event('input',{bubbles:true}))
   }else if(el.tagName==='SELECT'){
    el.selectedIndex=clamp(el.selectedIndex+step,0,el.options.length-1)
    el.dispatchEvent(new Event('input',{bubbles:true}))
   }
  }
  if(cmd==='act'&&a.g.dialogue&&document.querySelector('#answers .option'))return
  if(cmd==='jump'||cmd==='act')this.confirm()
  if(cmd==='slide'||cmd==='back'||cmd===a.screen)a.command('back')
 }
 poll(dt){
  this.gx=this.gy=0;this.padRun=false
  if(!this.padPresent&&(this.checkPad-=dt)>0)return
  const pad=navigator.getGamepads?.()?.find(g=>g?.connected&&g.mapping==='standard')
  this.padPresent=!!pad
  if(!pad){
   this.checkPad=1;this.lastButtons.length=0
   if(this.device==='pad')this.use('keyboard')
   return
  }
  const buttons=pad.buttons.map(el=>el.pressed)
  buttons.forEach((b,i)=>{
   if(!b||this.lastButtons[i]||!padMap[i])return
   this.use('pad');this.padAction(padMap[i])
  })
  this.lastButtons=buttons
  if(!this.canLook)return
  this.gx=axis(pad.axes[0]||0);this.gy=-axis(pad.axes[1]||0)
  const wx=axis(pad.axes[2]||0),wy=axis(pad.axes[3]||0)
  this.padRun=!!buttons[7]
  if(wx||wy||this.gx||this.gy)this.use('pad')
  if(wx||wy)this.turn(wx*dt*2.8,wy*dt*2.1)
 }
 sample(dt){
  const down=k=>+this.keys.has(k)
  const rx=down('ArrowRight')-down('ArrowLeft'),ry=down('ArrowDown')-down('ArrowUp')
  if((rx||ry)&&this.canLook)this.turn(rx*dt*2.19,ry*dt*1.63)
  const action=this.pressed
  this.pressed={}
  const x=down('KeyD')-down('KeyA')+this.sx+this.gx,z=down('KeyW')-down('KeyS')+this.sy+this.gy
  return {...this.a.view.rig.move(x,z),...action,run:!!(down('ShiftLeft')||down('ShiftRight')||this.autoRun||this.padRun),walk:!!(down('AltLeft')||down('AltRight'))}
 }
}
