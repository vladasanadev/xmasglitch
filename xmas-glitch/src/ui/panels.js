import {RECORD} from '../adventure/lastpost.js'
import {fragments,letters,endings} from '../adventure/story.js'
import {phaseName} from '../adventure/math.js'

export const button=(cmd,txt,style='')=>'<button class="'+style+'" data-command="'+cmd+'">'+txt+'</button>'
const row=(key,value)=>'<div class="row"><span>'+key+'</span><span>'+value+'</span></div>'
const footer=(...content)=>'<footer>'+content.join('')+button('back','Back','back')+'</footer>'
const panel=(label,title,body)=>'<div class="eyebrow">'+label+'</div><h2 id="panelTitle">'+title+'</h2>'+body
const note=text=>'<p class="caption">'+text+'</p>'
const heading=text=>'<h3 class="section">'+text+'</h3>'
const options=[
 ['quality','Picture quality','select',['Adaptive','Cinema','Balanced','Performance']],
 ['light','Exposure',.66,1.39,.03],
 ['bloom','Lens glow',0,1.55,.05],
 ['music','Music',0,1,.05],
 ['fx','Sound effects',0,1,.05],
 ['voices','Dialogue',0,1,.05],
 ['autoplay','Advance conversations automatically'],
 ['sensitivity','Look speed',.28,2.5,.02],
 ['invert','Invert vertical look'],
 ['reduced','Reduce motion and flashes'],
 ['large','Large subtitles and prompts'],
 ['assist','Story assist']
]
export const cameraOptions=[
 ['distance','Distance',.92,9.5,.02],['shoulder','Framing',-1.9,1.9,.01],['lift','Height',-1.08,2.4,.01],
 ['fov','Field of view',16,78,1],['focus','Focus distance',.48,26,.02],['aperture','Depth of field',0,9,.05],['roll','Roll',-.56,.56,.01],['hideHero','Hide Mei and her echo']
]
const ranges=(fields,values)=>fields.map(([key,label,min,max,step])=>{
 const v=values[key],start='<label class="row"><span>'+label+'</span>'
 let control
 if(min==='select')control='<select name="'+key+'">'+max.map(o=>'<option'+(o===v?' selected':'')+'>'+o+'</option>').join('')+'</select>'
 else if(min==null)control='<input type="checkbox" name="'+key+'"'+(v?' checked':'')+'>'
 else control='<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" name="'+key+'" value="'+v+'">'
 return start+control+'</label>'
}).join('')
function guide(d){
 const copy=d==='touch'?[
  ['Move / look','Left stick / drag right'],['Act / talk','Tap the prompt'],['Change reality','Shift'],['Sprint','Toggle Run'],['Jump / slide','Jump / Slide'],['Call the wren','Guide'],['Journal / pause','Journal / Menu']
 ]:d==='pad'?[
  ['Move / look','Left / right stick'],['Talk / investigate','X'],['Change reality','Y or RB'],['Run / jump / slide','RT / A / B'],['Call the wren','LB'],['Journal / pause','View / Menu'],['Photo mode','Right stick press'],['Confirm / back','A / B']
 ]:[
  ['Move','W A S D'],['Look','Drag the mouse or arrows'],['Talk / examine / advance','F'],['Choose a reply','1–3 or arrows and Enter'],['Change reality','E'],['Run / walk slowly','Shift / Alt'],['Jump / slide','Space / C'],['Call the wren / journal','Q / J'],['Story assist','B'],['Face forward / zoom','R / Scroll'],['Photo / pause','P / Esc']
 ]
 return '<p>Shenzhen, Christmas Eve. Your sister Yun disappeared on the last train. At 23:59, a disconnected phone starts ringing. Answer it, then use your watch to cross between realities.</p>'+copy.map(v=>row(...v)).join('')+
  note('Five chapters, three possible endings. The brass wren shows where to shift. Checkpoints save in this browser.')+footer()
}
const clues=(g,list)=>list.filter(([id])=>g.flags[id]).map(([,title,line])=>'<details><summary>'+title+'</summary><p>'+line+'</p></details>').join('')
function journal(g){
 const f=g.flags,o=g.objective
 let content='<div id="objectiveCopy">'+o.title+'</div><p>'+o.detail+'</p>'
 if(f.ledger&&!f.spring)content+=heading('The watchmaker’s tune')+'<p>“Start with the star I hung above your bed. Find one wing on the far side. Come home under the moon.”</p>'+note(g.notes+' of 3 bells in sequence')
 if(f.rook&&!f.stamp)content+=heading('Rook’s key')+'<p>The shutter opens in Glitch. The key works in Christmas.</p>'
 if(f.call)content+=heading('Source fragments &nbsp; '+g.fragments+' / 5')+clues(g,fragments)
 content+=heading('Lost letters &nbsp; '+g.letters+' / 3')+clues(g,letters)
 if(g.letters<3){
  if(g.aboard||f.ticket||g.ending)content+=note('Carry all three letters onto the Night Express to unlock another ending.')
  else content+='<p>Look for paper cranes above the cases. '+(f.river?'':'Quay. ')+(f.court?'':'Toy courtyard. ')+(f.yard?'':'Luggage yard in Glitch. ')+'Find all three before boarding to unlock another ending.</p>'
 }
 if(f.river&&!f.ferryman)content+=heading('The night ferry')+'<p>The steps by the river lead to the Starling. Her bell still works.</p>'
 if(f.ferryman)content+=heading('The night ferry')+'<details><summary>The ferryman’s reply</summary><p>Ma, I learned to stop. There’s a mark on the ice right outside our kitchen window. Leave the lamp on tonight. I’ve got one more crossing to make.</p></details>'
 if(f.recording)content+=heading('The last post')+'<details><summary>Yun’s recording</summary><p>'+RECORD+'</p>'+button('record','Play recording')+'</details>'
 if(f.globe)content+=heading('The snow globe')+'<details><summary>Two window seats</summary><p>Dad cut the key for the little train, and he cut two brass figures to fit the carriage. Yun’s on the left. She’s the one who waves.</p></details>'
 if(g.letters===3)content+='<p>Three return addresses beyond the edge of town.</p>'
 return content+footer(button('focus','Locate objective'),button('how','Controls'))
}
export function buildPanel(a,id){
 const {g,prefs:s,controls:inputs}=a
 switch(id){
 case 'pause':return panel(g.chapter,'Paused','<nav>'+[
  button('back','Resume','primary'),button('journal','Journal'),button('photo','Photo mode'),button('how','How to play'),
  button('settings','Settings'),button('rescue','Return to checkpoint'),button('title','Title screen')
 ].join('')+'</nav>'+note(a.saveError?'Browser storage is unavailable. Progress lasts for this session.':a.saveData?'Progress saved at the last checkpoint.':'Progress saves after your first discovery.'))
 case 'how':return panel('XMAS GLITCH','How to play',guide(inputs.device))
 case 'settings':return panel('XMAS GLITCH','Settings',ranges(options,s)+note('Story assist slows enemies, extends echoes and reveals puzzle hints.')+footer(button('mute',s.muted?'Enable sound':'Mute sound'),document.fullscreenEnabled?button('full',document.fullscreenElement?'Exit fullscreen':'Fullscreen'):''))
 case 'restart':return panel('XMAS GLITCH','A new Christmas?','<p>Beginning again replaces your current checkpoint. Your discovered endings will stay in the journal.</p>'+footer(button('fresh','Begin again')))
 case 'rescue':return panel(g.chapter,'Return to safety?','<p>Move to the last checkpoint. You’ll keep the clues, letters and fragments you’ve found.</p>'+footer(button('respawn','Return')))
 case 'journal':{
  let body=journal(g)
  if(a.collection.length)body+=heading('Endings &nbsp; '+a.collection.length+' / 3')+a.collection.map(k=>'<p>'+endings[k].name+'</p>').join('')
  return panel(g.chapter,'Journal',body)
 }
 case 'photo':return panel(phaseName[g.world],'Photo mode',ranges(cameraOptions,a.view.rig.photo)+note(inputs.touch?'Drag the scene to look around.':'Drag to orbit · Scroll to move · H to hide · V to save')+footer(button('shot','Save photo'),button('cameraReset','Reset')))
 case 'end':{
  const ending=endings[g.ending]
  return panel(ending.name,ending.title,'<p>'+ending.line+'</p>'+note(g.letters+' of 3 letters · '+a.collection.length+' of 3 endings')+
    '<nav>'+button('epilogue','Explore the epilogue','primary')+button('share','Share my ending')+button('title','Return to title')+'</nav>')
 }
 }
 throw Error('Unknown panel '+id)
}
