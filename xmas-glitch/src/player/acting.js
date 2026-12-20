import * as T from 'three'
import {handhold} from './grip.js'
import {smooth} from '../adventure/math.js'

// Motion cues in seconds from the start of a take. The eye normally lands
// before the chin follows. Each hold has a resting pose if the player
// decides to stay on a line. Frame stepping and the audio bus read the
// same clock, including after a pause.
const cue=(t,a,b)=>smooth((t-a)/(b-a))
const accent=(t,center,width)=>Math.exp(-(((t-center)/width)**2))
const stay=(t,lead,attack,stop,out)=>cue(t,lead,attack)*(1-cue(t,stop,out))
export function reading(d){
 if(!d)return ''
 const [name,text]=d.lines[d.n]
 if(name==='Mei'){
  if(text.startsWith('You look exactly'))return 'recognition'
  if(text.startsWith('We’re getting')||text.startsWith('Then I’ll give'))return 'promise'
  if(text.startsWith('And if I get lost'))return 'watch'
  if(text.startsWith('I watched them'))return 'river'
  if(text.startsWith('Yun?'))return 'hello'
  if(text.startsWith('Where are you'))return 'panic'
  if(text.startsWith('I never heard')||text.startsWith('Three bells'))return 'laughter'
  if(text.startsWith('You’ve got a train')||text.startsWith('She wasn’t lost'))return 'anger'
  if(d.anchor.id==='after')return 'morning'
  return text.includes('?')?'question':'idea'
 }
 if(name==='Yun'){
  if(text.startsWith('You got taller'))return 'tease'
  if(text.startsWith('Tonight is'))return 'count'
  if(text.startsWith('Listen to your watch'))return 'listen'
  if(text.startsWith('Close.'))return 'miss'
  if(d.anchor.id==='after')return 'morning'
  return 'reveal'
 }
 return ''
}

// Euler offsets in actor space. Pitch positive looks down. The facial
// controls add to the vowel shapes rather than replacing the performance.
export function acting(d,role,out={}){
 if(!d)return null
 const line=reading(d)
 const listening=role==='Mei'&&line==='listen'&&d.time<2.961
 const beat=listening?'watch':line
 if(!beat||(!listening&&d.lines[d.n][0]!==role))return null
 const t=d.time
 const voice=listening?0:d.jaw??0
 const u=listening?1.386:d.spokenAt==null?t:Math.max(d.spokenAt,t-.113)
 const rise=cue(u,-.08,.337)
 const breath=Math.sin(t*2.14-.68)
 const nod=.013*Math.sin(u*5.711)*Math.exp(-u*.207)+voice*.026
 let lean=0,turn=0,slope=0,shoulder=0,pitch=0,tilt=0,yaw=0,reach=0,look=0,drop=0
 let open=0,inner=0,arch=0,knit=0,smile=0,dimples=0,lids=0,blink=0
 switch(beat){
 case 'recognition':case 'hello':{
  const gasp=stay(u,-.085,.283,.62,1.926),soft=cue(u,.69,1.54)
  const second=beat==='hello'?accent(u,1.286,.266):0
  shoulder=.124*gasp+.039*second
  lean=-.116*gasp+.041*soft;turn=-.138*rise;slope=-.038*rise
  tilt=.135*rise+.061*soft;pitch=-.089*gasp+.043*soft-.067*second;yaw=.071*rise
  look=-.064*accent(u,.4,.185)+.033*accent(u,.881,.2)
  drop=.046*accent(u,.822,.246)
  arch=.969*gasp+.456*soft;inner=1.004*rise-.376*soft
  open=.113*gasp+.028*soft;lids=-.171*gasp+.041*soft
  blink=.89*accent(u,1.666,.063)
  smile=.075*soft;dimples=.087*soft
  break
 }
 case 'promise':case 'anger':{
  const press=cue(u,.07,.654),end=accent(u,1.056,.191)
  lean=.068*rise+.049*press+.015*end;turn=.203*rise;slope=.055*rise
  shoulder=-.074*rise;pitch=.131*rise+.036*end;tilt=-.088*rise;yaw=-.049*rise
  knit=.817*rise+.095*end;arch=-.129*rise;inner=-.021*rise
  lids=.114*press+.041*end;smile=-.139*rise;dimples=.079*rise
  blink=.68*accent(u,.179,.074)
  drop=.025*press
  if(beat==='anger'){
   yaw+=.13*Math.sin(u*7.9)*stay(u,1,1.42,2.421,2.655)
   lean*=.679;pitch*=.638;arch+=.702*cue(u,1.78,2.557)
  }
  break
 }
 case 'watch':{
  // The watch passes up through the lower frame on "lost".
  const down=stay(u,.199,.681,1.559,2.217)
  const dip=stay(u,.336,1.031,1.56,2.346)
  const back=cue(u,1.691,2.203)
  reach=listening?1-cue(t,1.874,2.961):cue(u,.002,.881)*(1-.84*cue(u,2.04,2.962))
  turn=-.132*rise;lean=.012*rise+.076*dip;slope=-.048*rise
  pitch=.521*dip+.018*back;tilt=-.181*rise+.04*dip;yaw=-.29*dip+.026*back
  look=-.19*down+.071*back;drop=.339*down-.063*back;shoulder=.04*rise
  lids=.151*down;blink=.959*accent(u,.281,.084)+.817*accent(u,1.736,.084)
  inner=1.042*rise;arch=-.243*rise;knit=.536*rise;smile=-.238*rise
  open=.031*rise
  break
 }
 case 'river':case 'miss':case 'count':{
  const aside=stay(u,.392,1.591,3.086,4.313)
  const pause=stay(u,2.584,3.084,3.336,3.777)
  const quiet=cue(u,3.72,5.008)
  turn=.145*rise;slope=-.071*rise;lean=.033*rise-.064*aside
  pitch=.082*rise+.189*aside+.073*pause;tilt=.098*rise-.161*aside;yaw=-.279*aside+.074*quiet
  look=-.239*aside;drop=.331*aside;shoulder=-.077*rise+.057*quiet
  inner=1.119*rise;arch=-.442*rise;knit=.553*rise;smile=-.25*rise;dimples=-.111*quiet
  lids=.063*rise+.136*quiet;blink=Math.max(accent(u,.768,.082),pause,.838*accent(u,5.601,.099))
  if(beat==='miss'){lean+=.127*rise;yaw*=-.63;look*=-.74;pitch+=.191*rise}
  break
 }
 case 'tease':case 'laughter':case 'morning':{
  const grin=stay(u,.134,.86,2.507,3.449),settle=cue(u,1.86,2.846)
  const chuckle=Math.sin(u*11.21)*accent(u,1.766,.48)
  const lift=beat==='tease'?1:.671
  lean=-.088*grin+.036*settle;turn=.178*rise;slope=.056*rise
  pitch=-.119*grin+.024*chuckle+.049*settle;tilt=-.187*rise+.103*settle;yaw=.096*rise
  shoulder=.045*grin+.032*chuckle
  look=-.095*settle;drop=-.069*grin+.054*settle
  arch=.681*grin*lift;inner=.233*rise;smile=.447*grin+.178*settle
  lids=.129*grin;dimples=.222*grin+.079*settle;blink=accent(u,1.913,.094)
  break
 }
 case 'listen':case 'reveal':{
  const scan=beat==='listen'?stay(u,.056,.713,1.963,2.796):stay(u,2.412,3.227,4.111,5.113)
  const warn=beat==='reveal'?cue(u,4.332,5.197):0
  tilt=.114*rise-.185*warn;pitch=.276*scan+.08*warn;yaw=.168*scan-.129*warn
  lean=.042*rise+.078*warn;turn=-.103*rise
  drop=.149*scan;look=.112*scan
  arch=.213*rise;inner=.571*rise;knit=.44*warn;smile=beat==='listen'?.163*rise:-.128*warn
  lids=.105*scan+.113*warn;blink=.83*accent(u,2.011,.096)
  break
 }
 default:{
  const ask=beat==='question'||beat==='panic',start=accent(u,.412,.261)
  const strong=beat==='panic'?1.37:1
  shoulder=.032*start*strong;lean=(ask?.104:.053)*rise*strong;turn=-.101*rise
  pitch=(ask?-.044:.077)*rise+.076*start;tilt=(ask?-.126:.091)*rise
  yaw=-.067*rise+.069*start
  arch=(ask?.582:-.134)*rise;inner=(ask?.714:.238)*rise;knit=(ask?.193:.452)*rise
  lids=(ask?-.074:.093)*rise
  break
 }
 }
 return Object.assign(out,{beat,lean,turn,slope,shoulder:shoulder+.009*breath,
  pitch:pitch+nod+.011*breath,tilt,yaw,reach,look,drop,open,inner,arch,knit,smile,dimples,lids,blink})
}

const v=()=>new T.Vector3(),q=()=>new T.Quaternion()
// On the title shot her eyes lead the movement towards the last tram.
// The head catches up, follows it out of frame, then returns to the lens.
// A short pause and uneven breath keep the eyes from tracing a smooth pan.
export function titleAct(clock,camera,quiet,out){
 const t=quiet?1.851:clock%13.92
 const turn=stay(t,3.75,4.65,8.53,9.62)
 const glance=stay(t,3.51,3.645,8.313,8.501)
 const down=stay(t,6.44,6.631,7.871,8.14)
 const breathe=Math.sin(t*Math.PI*4/13.92)
 const curious=accent(t,2.074,1.021)+accent(t-13.92,2.074,1.021)
 const reset=accent(t,9.04,.41)
 const tilt=.023+.032*curious-.046*turn+.026*reset
 const lift=accent(t,4.761,.88)
 const lean=-.014+.007*breathe
 const yaw=(camera.aspect<.89?.168:.442)-.281*turn-.043*lift+.009*breathe
 return Object.assign(out,{
  camera:camera.position,lean,turn:-.043*turn,slope:.021*lift,
  shoulder:.008*breathe+.029*lift,pitch:.071+.049*down+.073*reset-.041*lift,
  tilt,yaw,reach:0,
  look:-.371*glance-.313*turn,drop:.137*down-.081*lift,
  open:.031+.026*lift+.012*breathe,inner:.041+.076*curious-.094*turn,
  arch:.074*curious+.082*lift,knit:.067*turn,
  smile:.027+.158*curious-.092*turn,dimples:.049*curious,
  lids:.047*curious+.041*down-.021*lift,blink:accent(t,8.412,.076)
 })
}

export function performanceLayer(actor,role){
 const {root,body}=actor
 const watch=role==='Mei'?handhold(root,4,-1):null
 const joints={},clean={},cue={}
 for(const name of ['Spine','Spine01','Spine02','neck','Head','LeftShoulder','RightShoulder','LeftArm','RightArm','RightForeArm','RightHand']){
  joints[name]=body.getObjectByName(name)
  clean[name]=q()
 }
 const center={position:v(),direction:v(),twist:0}
 const pose=q(),parent=q(),r=q(),euler=new T.Euler()
 let applied=false
 function turn(name,x,y,z){
  const bone=joints[name]
  bone.parent.getWorldQuaternion(parent)
  // Convert a small rotation in the actor's forward frame back into the
  // current joint parent frame. It works at any angle round the bench.
  r.copy(parent).invert().multiply(root.quaternion)
  pose.setFromEuler(euler.set(x,y,z,'YXZ'))
  pose.premultiply(r).multiply(r.invert())
  bone.quaternion.premultiply(pose)
 }
 const arm=['RightArm','RightForeArm','RightHand']
 const previous=Object.fromEntries(arm.map(name=>[name,q()]))
 const axis=v(),dir=v(),spin=q(),viewRay=v(),plane=v(),now=v(),eye=v(),dial=v()
 const clock=watch&&body.getObjectByName('Meridian N° 404')
 const hold=joints.RightHand.quaternion.clone()
 function readTime(amt){
  for(const name of arm)previous[name].copy(joints[name].quaternion)
  center.position.set(-.006,1.346,.339)
  center.direction.set(.869,.311,.082)
  center.twist=.02
  watch(center)
  // Turn the radius until the crystal faces its owner. The dial is a
  // physical child of the forearm so it rolls with it on the way up.
  const fore=joints.RightForeArm,hand=joints.RightHand
  fore.getWorldPosition(axis);hand.getWorldPosition(dir).sub(axis).normalize()
  clock.parent.updateWorldMatrix(true,false,true)
  clock.getWorldPosition(dial);joints.Head.getWorldPosition(eye)
  viewRay.copy(eye).sub(dial).projectOnPlane(dir).normalize()
  clock.getWorldDirection(now).projectOnPlane(dir).normalize()
  const twist=Math.atan2(plane.crossVectors(now,viewRay).dot(dir),now.dot(viewRay))
  fore.parent.getWorldQuaternion(parent)
  spin.setFromAxisAngle(dir.applyQuaternion(parent.invert()),twist)
  fore.quaternion.premultiply(spin)
  // As the forearm pronates, the glove stays in line with the radius.
  hand.quaternion.copy(hold)
  for(const name of arm)joints[name].quaternion.slerp(previous[name],1-amt)
  clock.parent.updateWorldMatrix(true,false,true)
 }
 return {
  clear(){
   if(!applied)return
   for(const key in joints)joints[key].quaternion.copy(clean[key])
   applied=false
  },
  play(g,portrait){
   const a=role==='Mei'&&portrait?portrait:acting(g.dialogue,role,cue)
   if(!a)return
   for(const key in joints)clean[key].copy(joints[key].quaternion)
   applied=true
   const {lean,turn:y,slope:z,shoulder:h,pitch,tilt,yaw}=a
   for(const [name,f] of [['Spine02',.239],['Spine01',.361],['Spine',.4]])turn(name,f*lean,f*y,f*z)
   for(const side of [-1,1]){
    const id=side===1?'Left':'Right'
    turn(id+'Shoulder',-h*.29,-side*h*.59,side*h)
    turn(id+'Arm',-.698*lean+.202*h,-y*.428,-z-side*h*.724)
   }
   const x=pitch-lean,dy=yaw-y,dz=tilt-z
   turn('neck',.423*x,.38*dy,.307*dz)
   turn('Head',.577*x,.62*dy,.693*dz)
   if(a.reach>.001&&watch)readTime(a.reach)
  }
 }
}
