import {Vector3} from 'three'
import {clamp,dist,phaseName,BOTH} from '../adventure/math.js'
import {RIDE} from '../adventure/plan.js'
import {name as stopName} from '../adventure/lastpost.js'
import {district} from '../adventure/story.js'
import {buildPanel,button} from './panels.js'

const byId=id=>document.getElementById(id)
const display=(id,yes)=>{const e=byId(id);if(e.hidden===!!yes)e.hidden=!yes}
const write=(id,text='')=>{const e=byId(id);if(e.textContent!==text)e.textContent=text}
const markup=(id,html='')=>{
 const e=byId(id);if(e._content!==html){e.innerHTML=html;e._content=html}
}
const padKeys={E:'Y',F:'X',Q:'LB',J:'View',Esc:'Menu',Space:'A',Shift:'RT',C:'B',R:'L3'}
const p=new Vector3(),world=new Vector3(),to=new Vector3()
const keys=letter=>'<kbd>'+letter+'</kbd> '
function beacon(site,camera){
 const el=byId('beacon')
 display('beacon',!!site)
 if(!site)return
 // Work in view space first. A target behind the player should stay on
 // the correct turning side even when it crosses the camera plane.
 p.set(site.x,site.y+(site.id==='phone'?1.64:.62),site.z).applyMatrix4(camera.matrixWorldInverse)
 const side=p.x<0?-1:1,behind=p.z>-.12
 if(!behind)p.applyMatrix4(camera.projectionMatrix)
 const edge=behind||Math.abs(p.x)>.91
 const x=edge?.5+side*.446:.5+.5*p.x
 const y=edge?.46:clamp(.5-.5*p.y,.19,.73)
 const turn=edge?-side*90:0
 el.style.transform='translate3d('+(innerWidth*x).toFixed(1)+'px,'+(innerHeight*y).toFixed(1)+'px,0) rotate('+turn+'deg)'
}
function project(id,o,g,camera){
 if(!o){display(id,false);return}
 const d=o.via?o.range:dist(g,o),el=byId(id)
 display(id,true)
 const here=o.realm===BOTH||g.world===o.realm
 el.style.color=here?'#ffefbf':o.realm?'#85eaff':'#ffbd84'
 const ndc=p.set(o.x,o.y+.73,o.z).project(camera)
 const point=world.set(o.x,o.y,o.z).sub(camera.position)
 camera.getWorldDirection(to)
 const behind=point.dot(to)<0
 const sx=behind?-ndc.x:ndc.x,off=behind||Math.abs(sx)>.87
 const x=off?(sx<0?.13:.87):.5+sx*.5
 const y=off?.46:clamp(.458-.5*ndc.y,.235,.74)
 if(o.via&&!off&&!o.shift&&!o.crouch){display(id,false);return}
 const label=o.shift?'Shift to '+phaseName[o.realm]:o.crouch?'Slide':(!here?phaseName[o.realm]+' · ':'')+Math.ceil(d)+' m'
 write(id,off?(sx<0?'← '+label:label+' →'):label)
 // Leave room for the longest guide label without flushing layout on camera movement.
 const limit=clamp((27+el.textContent.length*5)/innerWidth,.08,.4)
 el.style.left=clamp(x,limit,1-limit)*100+'%'
 el.style.top=y*100+'%'
}
function pressure(g){
 if(g.boss?.lock)return g.boss.convert?'Echo caught the strike':g.boss.inCircle?'Switch now':'Move clear'
 if(g.boss)return 'Bellwether  ·  '+g.boss.hits+' / 3'
 if(g.hounds.some(a=>a.realm===g.world&&a.phase==='strike'))return 'Hound striking  ·  Change reality'
 return ''
}
export class Interface{
 constructor(app){
  this.a=app
  const screen=byId('screen')
  screen.addEventListener('click',e=>{
   const item=e.target.closest('button[data-command]')
   if(item){app.command(item.dataset.command,item.dataset.index);return}
   if(e.target.closest('#dialogue')&&!e.target.closest('button'))app.command('act')
  })
  byId('panel').addEventListener('input',e=>{
   const el=e.target
   if(!el.name)return
   const value=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value
   if(app.screen==='photo'){app.view.rig.photo[el.name]=value;return}
   app.preference(el.name,value)
  })
  byId('retry').onclick=()=>location.reload()
  this.refreshKeys()
 }
 refreshKeys(){
  const touch=this.a.controls.touch
  markup('preview',this.key('E')+'Shift reality')
  markup('quick',button('focus',touch?'Guide':this.key('Q')+'Guide')+button('journal',touch?'Journal':this.key('J')+'Journal')+button('back',touch?'Menu':this.key('Esc')+'Pause'))
  this.lineId=null
 }
 key(value){const d=this.a.controls.device;return d==='touch'?'':keys(d==='pad'?padKeys[value]||value:value)}
 loading(f,text){
  byId('loaded').style.transform='scaleX('+f+')'
  write('status',text)
 }
 fail(text){this.loading(0,text);display('loading',true);display('retry',true)}
 title(){
  const a=this.a,d=a.saveData
  this.reality()
  write('start',d?d.ending?'Explore epilogue':'Continue':'Begin story')
  display('restart',!!d)
  display('saveCard',!!d)
  write('saveCard',d?'Saved   /   '+a.savedPlace():'')
  this.sound()
  display('full',document.fullscreenEnabled)
  const full=byId('full')
  full.title=document.fullscreenElement?'Exit fullscreen':'Fullscreen'
  full.setAttribute('aria-label',full.title)
 }
 reality(){
  const w=this.a.g.world
  document.body.dataset.world=w
  if(w)document.querySelector('.after').classList.add('seen')
  byId('preview').setAttribute('aria-label','Switch the title scene to '+phaseName[1-w])
 }
 sound(){
  const el=byId('mute')
  el.dataset.muted=this.a.prefs.muted
  el.title=this.a.prefs.muted?'Enable sound (M)':'Mute sound (M)'
  el.setAttribute('aria-label',el.title)
 }
 photoSync(){
  const data=this.a.view.rig.photo
  for(const el of byId('panel').querySelectorAll('input[name]')){
   if(el.type==='checkbox')el.checked=data[el.name]
   else el.value=data[el.name]
  }
 }
 message(s,duration=1850){
  write('quickSave',s);clearTimeout(this.saveTimer)
  this.saveTimer=setTimeout(()=>write('quickSave',''),duration)
 }
 change(){
  const a=this.a,n=a.screen
  document.body.dataset.screen=n
  for(const id of ['loading','title'])display(id,n===id)
  display('hud',n==='play'&&!a.g.inScene)
  display('dialogue',n==='play'&&!!a.g.dialogue)
  const overlay=!['loading','title','play'].includes(n)
  display('overlay',overlay)
  byId('screen').classList.remove('clean')
  if(overlay){
   byId('panel').innerHTML=buildPanel(a,n)
   byId('overlay').scrollTop=0
  }
  byId('cover').hidden=a.origin!=='title'&&n!=='loading'
  if(n==='title')this.title()
  if(n==='play')this.render()
  if(a.controls.device==='pad'&&n!=='play')a.controls.navigate(1)
 }
 dialogue(g){
  const d=g.dialogue
  if(this.lineId===d.lines[d.n])return
  this.lineId=d.lines[d.n]
  const [name,line]=this.lineId
  write('speaker',name);write('line',line)
  const answers=byId('answers')
  answers.classList.toggle('winding',!!d.globe)
  if(d.globe){
   const act=button('act',this.key('F')+(d.globe==='key'?'Wind the key':'Step away'))
   const shift=d.globe==='music'?'':button('shift',this.key('E')+'Shift to '+phaseName[1-g.world])
   answers.innerHTML=d.globe==='key'?act+shift:shift+act
   return
  }
  if(d.choices&&d.n===d.lines.length-1){
   answers.replaceChildren(...d.choices.map(({label},n)=>{
    const el=document.createElement('button')
    el.dataset.command='answer';el.dataset.index=n;el.className='option'
    if(this.a.controls.device==='keyboard')el.innerHTML=keys(n+1)
    el.append(label)
    if(this.a.controls.device==='pad'){
     const confirm=document.createElement('kbd')
     confirm.className='confirm';confirm.textContent='A';el.append(confirm)
    }
    return el
   }))
   if(this.a.controls.device==='pad')this.a.controls.navigate(1)
  }else answers.innerHTML=button('act',this.key('F')+(d.n===d.lines.length-1?'Close':'Continue'))
 }
 worldLabel(g){
  const value=g.ending?'Christmas':'In '+phaseName[g.world]+'. Shift into '+phaseName[1-g.world]
  if(value!==this.lastRealm){this.lastRealm=value;byId('world').setAttribute('aria-label',value)}
 }
 render(){
  const {g,view:v,controls}=this.a
  if(document.body.dataset.world!==String(g.world))document.body.dataset.world=g.world
  const alpha=v.rig.opening?.hud??1
  if(this.hudAlpha!==alpha){this.hudAlpha=alpha;byId('hud').style.opacity=alpha}
  const crossing=g.watching&&!this.a.prefs.reduced
  display('hud',!g.inScene&&!crossing)
  display('dialogue',g.dialogue)
  if(g.dialogue){this.dialogue(g);return}
  this.lineId=null
  if(g.inScene||crossing)return
  if(g.rider){
   const r=g.rider
   display('hud',r.sat&&!r.arriving)
   if(!r.sat||r.arriving)return
   write('location','No. 7    /    '+stopName(-r.from))
   write('task',r.read||g.ending?'The last post':r.caught?'Bring the voice home':'Find the lost signal')
   write('detail',r.read||g.ending?'':r.caught?'Shift back to Christmas':'Cross the square in Glitch')
   write('meter','')
   for(const e of ['guide','other','beacon','danger','echoTime'])display(e,false)
   write('toast',g.notices[0]?.text||'')
   markup('health','')
   markup('world',g.ending?'Christmas':phaseName[g.world]+' '+this.key('E')+'Shift')
   this.worldLabel(g)
   byId('prompt').dataset.command='act'
   display('prompt',true)
   markup('prompt',this.key('F')+'Skip ride')
   markup('hint','')
   return
  }
  const o=g.objective,site=o.site,near=g.ground?g.nearby:null
  const guide=g.help>0||g.assist
  write('location',district(g))
  write('task',o.title)
  write('detail',guide||o.secondary||site?.id==='gate'||g.idle>9||g.z< -26&&!g.ending?o.detail:'')
  const change=g.z<26.3&&g.flags.call&&!g.flags.nell&&!g.world&&!g.ending&&!g.rewind
  markup('world',g.ending?'Christmas':phaseName[g.world]+' '+this.key('E')+'Shift')
  this.worldLabel(g)
  write('meter','Fragments  '+g.fragments+' / 5')
  markup('health',!g.boss&&!g.hounds.length?'':Array.from({length:3},(_,i)=>'<b class="'+(g.hp>i?'lit':'')+'"></b>').join(''))
  const sounding=g.signalUntil>g.age
  const left=sounding?(g.signalUntil-g.age)/(g.assist?23:12):g.echo?g.echo.life/(g.assist?14:8.8):0
  display('echoTime',left>0)
  if(left>0)byId('echoTime').firstChild.style.transform='scaleX('+clamp(left)+')'
  const danger=pressure(g)
  display('danger',danger);write('danger',danger)
  const show=guide||g.boss
  beacon(!show&&!g.crossing&&site&&site.id!==near?.id?site:null,v.camera)
  const bird=v.wren.marker
  const aim=bird&&bird.id===site?.id&&!bird.arrived?bird:site
  project('guide',show&&aim&&(site.id!==near?.id||bird?.shift)?aim:null,g,v.camera)
  project('other',guide&&o.secondary&&near?.id!==o.secondary.id?o.secondary:null,g,v.camera)
  write('toast',g.notices[0]?.text||'')
  display('prompt',(near||change)&&!g.crossing)
  const cmd=change&&!near?'shift':'act',prompt=byId('prompt')
  if(prompt.dataset.command!==cmd)prompt.dataset.command=cmd
  if(near?.id==='shipbell'&&sounding&&!g.world){
   prompt.dataset.command='shift'
   markup('prompt',this.key('E')+'Switch to Glitch')
  }else if(near)markup('prompt',this.key('F')+near.label)
  else if(change)markup('prompt',this.key('E')+'Switch to Glitch')
  let tip=''
  if(near?.id==='phone'&&change)tip=this.key('E')+'Switch to Glitch'
  else if(!near&&!g.inScene&&!g.rewind&&g.z<26.3){
   if(!g.flags.call&&g.elapsed<25)tip=controls.device==='pad'?'Left stick to move · Right stick to look':keys('W A S D')+' Move &nbsp; · &nbsp; Drag to look'
   else if(bird&&!bird.arrived)tip=bird.shift?this.key('E')+'Shift reality':bird.crouch?this.key('C')+'Slide under the beam':'Follow the brass wren'
   else if(g.flags.call&&!g.flags.nell&&g.world)tip=controls.device==='touch'?'Follow the light to the bench':this.key('Q')+'Locate Yun'
   else if(g.z< -43&&g.z> -75)tip=this.key('Shift')+'Run &nbsp; '+this.key('Space')+'Jump &nbsp; '+this.key('C')+'Slide'
   else if(g.flags.ticket&&!g.flags.arrived&&!g.ending)tip=g.ride>=RIDE-.12?this.key('E')+'Return to Christmas':'Stay in Glitch'
   else if(g.idle>8&&!g.ending)tip=this.key('Q')+'Locate your objective'
  }
  markup('hint',tip)
 }
}
