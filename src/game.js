import {chapters,chapterObjects,createRoutes} from './chapters.js';
import {artFile} from './assets.js';
import {createSound} from './sound.js';
import {createCircuit} from './circuit.js';
import {createScene} from './scene.js';
import {createArchive} from './archive.js';
(async function play() {
  const $ = id => document.getElementById(id);
  const root = $('game'), menu = $('menu'), canvas = $('world');
  const sound = createSound();
  const touch = matchMedia('(pointer:coarse)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pressed = new Set();
  const keycaps = Array.from(document.querySelectorAll('kbd'));
  const movementKeys = {
    KeyA: [-1,0], ArrowLeft: [-1,0], KeyD: [1,0], ArrowRight: [1,0],
    KeyW: [0,-1], ArrowUp: [0,-1], KeyS: [0,1], ArrowDown: [0,1]
  };
  const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
  const objects = chapterObjects();
  const {tree,west,east,ashen,machine,board,brake,exit,phone,star,back} = objects;
  const gems = [west,east,ashen], all = Object.values(objects);
  const player = {};
  const game = {player,tree,gems,area:0,sites:[],target:null};
  const chapter = () => chapters[game.area];
  const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
  const crane = obj => typeof obj.id === 'number';
  let scene, destination, hint, elapsed, shifts, lastFrame, noteUntil, travel, pointer;
  let paused=false, complete=false, repairing=false, started=false;
  let stepPhase=0, offscreen, taskAction;
  const circuit = createCircuit(sound, () => {
    leaveCore();
    game.relay=true;
    tree.action='To the platform';
    scene.burst(tree,true);
    sound.relay();
    depart(1,1.16);
  }, leaveCore);
  const canBrowse = () => !repairing && !travel && (!game.ending || complete);
  const browsing = () => album.active || routes.active;
  const blocked = () => paused || repairing || travel || game.ending || browsing();
  function browseStart() {
    clearKeys(); clearNotice(); sound.start(); sound.archive(true);
  }
  function browseEnd() {
    clearKeys(); lastFrame=performance.now(); sound.archive(false);
  }
  const album = createArchive(sound,canBrowse,browseStart,browseEnd);
  const routes = createRoutes(canBrowse,browseStart,browseEnd,index=>{
    if (paused) {
      menu.close(); paused=false; complete=false;
      sound.pause(false); sound.start();
    }
    game.ending=0;
    root.classList.remove('finishing');
    depart(index,0,true);
  });
  const openRoutes=()=>routes.open(game.area);

  function clearKeys() {
    pressed.clear();
    pointer=null;
    keycaps.forEach(key=>key.classList.remove('down'));
  }
  function stop() {
    destination=pointer=null;
    player.vx=player.vz=0;
    player.moving=false;
    stepPhase=0;
  }
  function clearNotice() {
    $('voice').classList.remove('active');
    album.hideToast();
    $('ticket').hidden=true;
    $('notice').classList.remove('shown');
    noteUntil=0;
  }
  function notify(text,seconds=2.65) {
    clearNotice();
    $('notice').textContent=text;
    $('notice').classList.add('shown');
    noteUntil=game.time+seconds;
  }
  const shiftLine = () => game.corrupt ? 'Shift to normal reality':'Shift to corrupted reality';
  const available = obj => {
    if (obj.area!==game.area) return false;
    if (crane(obj)) return obj.echo===game.corrupt && !obj.found;
    return obj!==back || game.healed;
  };
  const doorReady = () => game.stopped && game.braking>=1.85;
  // The visual prompt and all input methods use this same objective.
  function objective() {
    if (game.area===0) {
      if (game.relay) return [tree,'Return to the platform',3,3];
      if (game.count===3 && !game.corrupt) return [tree,'Power the tree relay',3,3];
      const first=gems.find(available);
      return [first,first?(game.count===2?'Find the last crane':'Find Yun’s paper cranes'):shiftLine(),game.count,3];
    }
    if (game.area===1) {
      if (game.corrupt) return [null,shiftLine(),Number(game.ticket),2];
      return game.ticket ? [board,'Board the last train',1,2] : [machine,'Take a ticket',0,2];
    }
    if (game.area===2) {
      if (!game.corrupt) return [null,shiftLine(),game.stopped?2:0,3];
      if (!game.stopped) return [brake,'Pull the emergency brake',1,3];
      return doorReady() ? [exit,'Leave the train',2,3] : [null,'The train is slowing',2,3];
    }
    if (game.healed) return [back,'Explore the shore',3,3];
    if (!game.answered && game.corrupt) return [phone,'Answer the telephone',0,3];
    if (game.answered && !game.corrupt) return [star,'Light the star for Yun',2,3];
    return [null,shiftLine(),game.answered?1:0,3];
  }
  function updateQuest() {
    const [goal,text,count,total]=objective();
    game.target=goal;
    game.suggest=!goal && text===shiftLine();
    root.classList.toggle('corrupt',game.corrupt);
    root.dataset.area=chapter().slug;
    $('phase').textContent=game.corrupt?'Corrupted reality':'Normal reality';
    $('shift').classList.toggle('suggest',game.suggest);
    $('shift').setAttribute('aria-label',shiftLine()+' (Q)');
    $('place-name').textContent=chapter().name;
    $('date').innerHTML=game.healed?'25 DEC <i></i> 00:00':'24 DEC <i></i> 23:59';
    $('quest-label').textContent=game.healed && game.area===3?'Midnight':chapter().quest;
    $('task-text').textContent=text;
    $('count').querySelector('b').textContent=count;
    $('goal-total').textContent=total;
    $('task').hidden=game.area===3 && game.healed;
    document.querySelectorAll('.progress i').forEach((bar,i)=>{
      bar.classList.toggle('found',i<count);
      bar.hidden=i>=total;
    });
    tree.el.setAttribute('aria-label',goal===tree?(game.relay?'Return to the platform':'Reopen the line at the Christmas tree'):tree.name);
    game.sites=[];
    for(const o of all) {
      o.el.hidden=!available(o);
      if(!o.el.hidden) game.sites.push(o);
      o.el.tabIndex=o===game.target || crane(o) ? 0 : -1;
      o.hover=o.near=false;
    }
    locate();
  }
  function shiftReality() {
    if (blocked() || game.transition>.42 || game.area===2 && game.stopped && !doorReady()) return;
    sound.start();
    started=true;
    game.corrupt=!game.corrupt;
    game.transition=1;
    shifts++;
    destination=pointer=null;
    clearNotice();
    sound.shift(game.corrupt);
    updateQuest();
    if (game.area===0 && game.suggest) notify(game.count===3?'The tree can only power the line in normal reality':'No cranes left on this side');
    if (game.area===3 && game.answered && !game.corrupt && !game.healed) sound.star();
  }
  function pickUp(o) {
    if (!available(o)) return;
    o.found=true;
    game.count++;
    scene.burst(o);
    sound.pickup(game.count);
    clearNotice();
    album.recover(o.id,game.time);
    updateQuest();
  }
  function enterCore() {
    repairing=true; stop(); clearKeys(); clearNotice();
    root.classList.add('repairing');
    circuit.open();
  }
  function leaveCore() {
    repairing=false;
    root.classList.remove('repairing');
    clearKeys();
  }
  function finish() {
    game.healed=true;
    game.ending=.001;
    clearKeys(); stop(); clearNotice();
    root.classList.add('finishing');
    scene.burst(star,true);
    sound.win();
    updateQuest();
  }
  function perform(o) {
    if (!available(o)) return;
    if (crane(o)) { pickUp(o); return; }
    if (o!==game.target) {
      if (game.suggest) notify(shiftLine());
      else if (o===tree) notify('Bring all three paper cranes to the tree');
      else if (o===board) notify('You need a ticket from the red machine');
      else if (o===machine && game.ticket) notify('You already have a ticket');
      else if (o===exit && !game.stopped) notify('Pull the brake before opening the doors');
      else if (o===brake && game.stopped) notify('The brake is engaged');
      else if (o===phone && game.answered) notify('The line has gone quiet');
      else if (o===star && game.healed) notify('The city clock reads midnight.');
      else notify($('task-text').textContent);
      return;
    }
    stop(); clearKeys(); clearNotice();
    if (o===tree) { if(game.relay) depart(1); else enterCore(); return; }
    if (o===machine) {
      game.ticket=true; sound.ticket(); scene.burst(o);
      $('ticket').hidden=false;
      noteUntil=game.time+3.15;
    } else if (o===board || o===back) {
      game.stopped=false; game.braking=0;
      sound.board(); depart(2,.31); return;
    } else if (o===brake) {
      game.stopped=true; game.braking=0; sound.brake();
    } else if (o===exit) {
      sound.board(); depart(3,.22); return;
    } else if (o===phone) {
      game.answered=true; sound.answer();
      notify('Yun   “Mei, light our star. The driver needs a beacon to get home.”',5.5);
    } else if (o===star) { finish(); return; }
    updateQuest();
  }
  function interact() {
    if (blocked()) return;
    sound.start();
    if (hint) {
      started=true; destination=null;
      perform(hint);
    } else if (game.suggest) notify(shiftLine());
    else if (game.area===0 && game.target!==tree) notify(touch.matches?'Tap a paper crane':'Move closer or click a paper crane');
    else if (game.target) notify('Move closer to '+(game.target===star?'the star':'the '+game.target.name.toLowerCase()));
  }
  function goTo(o) {
    if (!o || blocked() || !available(o)) return;
    sound.start(); started=true;
    if (o!==game.target && !crane(o)) { perform(o); return; }
    clearNotice();
    pointer=null;
    if (distance(player,o)<reach(o)) {
      destination=null; perform(o);
    } else {
      destination=routeTo(o,o);
      sound.touch(); scene.ripple(o);
    }
  }
  function reach(o) { return o===tree || o===star ? 2.75 : crane(o) ? 1.55 : 1.94; }
  function locate() {
    hint=null;
    let closest=Infinity;
    let nextEdge='';
    for(const o of game.sites) {
      const d=distance(o,player);
      const near=d<reach(o) && (o===game.target || crane(o));
      o.near=near&&!destination;
      if (near && d<closest) {hint=o;closest=d;}
      const box=scene.getTarget(o);
      o.el.classList.toggle('goal',o===game.target && !crane(o) && !near && !destination);
      if(o===game.target && !near && !destination && !(game.area===3&&game.healed)) {
        const mid=box.x+box.w*.5;
        nextEdge=mid<18?'left':mid>innerWidth-18?'right':box.y>innerHeight-30 || box.y+box.h<44 ? (mid<innerWidth/2?'left':'right'):'';
      }
      const prev=o.bounds;
      if (prev && prev.w===box.w && prev.h===box.h && Math.abs(prev.y-box.y)<.1 && Math.abs(prev.x-box.x)<.1) continue;
      o.bounds=box;
      const style=o.el.style;
      style.width=box.w+'px';style.height=box.h+'px';
      style.transform='translate3d('+box.x+'px,'+box.y+'px,0)';
    }
    const label=nextEdge?game.target.name:'';
    if (nextEdge!==offscreen || label!==taskAction) {
      offscreen=nextEdge; taskAction=label;
      $('direction').hidden=!offscreen;
      $('direction').classList.toggle('left',offscreen==='left');
      $('direction').querySelector('span').textContent=label;
    }
    const hide=!hint || !!destination || !!game.ending || !!travel;
    if ($('interact').hidden!==hide) $('interact').hidden=hide;
    if (!hide && $('interact').querySelector('span').textContent!==hint.action)
      $('interact').querySelector('span').textContent=hint.action;
  }
  function enterArea(index) {
    game.area=index;
    const c=chapter();
    Object.assign(game,{corrupt:index===3&&!game.healed || index===2&&game.stopped,transition:0,local:0,ending:0,ride:0});
    Object.assign(player,{x:c.start[0],z:c.start[1],facing:0,moving:false,gait:0});
    hint=null; stop(); clearKeys(); clearNotice();
    root.classList.remove('finishing');
    scene.reset(game);
    sound.area(index,game.corrupt);
    if(!game.healed) {
      $('voice').textContent=c.line;
      $('voice').classList.add('active');
      noteUntil=game.time+(travel?10.5:9);
    }
    updateQuest();
    scene.draw(game,0);
    locate();
    const base=new URL(location.href);
    if(base.hash!=='#'+c.slug) {
      try { base.hash=index?c.slug:'';history.replaceState(null,'',base.href); } catch {}
    }
  }
  function depart(index,delay=0,skip=false) {
    if(travel) return;
    clearKeys(); stop(); clearNotice();
    $('interact').hidden=true;
    const screen=$('travel');
    screen.querySelector('small').textContent='Chapter 0'+(index+1);
    screen.querySelector('h2').textContent=chapters[index].name;
    screen.style.opacity=0;
    screen.classList.add('active');
    travel={index,t:-delay,changed:false,quick:skip || motion.matches};
    if (skip) sound.page();
  }
  function travelTick(dt) {
    const r=travel, scr=$('travel');
    r.t+=dt;
    const fade=r.quick?.18:.53, hold=r.quick?.28:.86;
    const amount=clamp(Math.min(r.t/fade,(2*fade+hold-r.t)/fade));
    scr.style.opacity=amount*amount*(3-2*amount);
    if (!r.changed && r.t>=fade) {
      r.changed=true;
      enterArea(r.index);
      sound.arrival(r.index);
    }
    if (r.t>=2*fade+hold) {
      scr.classList.remove('active'); travel=null;
    }
  }

  function allowedPosition(p) {
    const [xmin,xmax,zmin,zmax]=chapter().bounds;
    let x=clamp(p.x,xmin,xmax), z=clamp(p.z,zmin,zmax);
    for(const [ox,oz,r] of chapter().obstacles) {
      const d=Math.hypot(x-ox,z-oz);
      if (d<r) {
        x=ox+(d?(x-ox)/d:0)*r;
        z=oz+(d?(z-oz)/d:1)*r;
      }
    }
    return {x,z};
  }

  // Route around set pieces with a small visibility graph. The last segment
  // stops at arm's length so a pick never carries Mei through a solid prop.
  function routeTo(point,target) {
    const end=allowedPosition(point);
    if(target) {
      const d=distance(player,point)||1;
      const r=reach(point)-.25;
      Object.assign(end,allowedPosition({x:point.x+(player.x-point.x)*r/d,z:point.z+(player.z-point.z)*r/d}));
    }
    const {obstacles}=chapter(), nodes=[player,end];
    for(const [x,z,r] of obstacles) for(let j=0;j<16;j++) {
      const a=j*Math.PI/8;
      nodes.push(allowedPosition({x:x+(r+.22)*Math.sin(a),z:z+(r+.22)*Math.cos(a)}));
    }
    const clear=(a,b)=>obstacles.every(([x,z,r])=>{
      const u=b.x-a.x,v=b.z-a.z;
      const t=clamp(((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1));
      return Math.hypot(a.x+u*t-x,a.z+v*t-z)>=r-.005;
    });
    const costs=nodes.map(()=>Infinity),done=new Set(),prev=[];
    costs[0]=0;
    while(done.size<nodes.length) {
      let n=-1;
      costs.forEach((d,j)=>{if(!done.has(j)&&d<(costs[n]??Infinity))n=j;});
      if(n<0||n===1)break;
      done.add(n);
      nodes.forEach((p,j)=>{
        const d=costs[n]+distance(nodes[n],p);
        if(d<costs[j]&&clear(nodes[n],p)){prev[j]=n;costs[j]=d;}
      });
    }
    const path=[end];
    for(let j=prev[1];j>0;j=prev[j])path.unshift(nodes[j]);
    return {path,target};
  }

  function move(dt) {
    let dx=0,dz=0;
    for(const k of pressed)if(movementKeys[k]){dx+=movementKeys[k][0];dz+=movementKeys[k][1];}
    const {sin,cos}=Math, yaw=scene.yaw;
    [dx,dz]=[dx*cos(yaw)+dz*sin(yaw),dz*cos(yaw)-dx*sin(yaw)];
    let speed=game.area===2?2.75:4.45;
    const accel=24;
    if(dx||dz)destination=null;
    if(destination) {
      const {path,target}=destination;
      const remaining=distance(path[0],player);
      if(remaining<.08 || (target && distance(target,player)<reach(target)-.16)) {
        if(path.length>1 && remaining<.08){path.shift();return;}
        stop();
        if(target && distance(target,player)<reach(target)) {
          player.facing=Math.atan2(player.x-target.x,player.z-target.z);
          perform(target);
        }
        return;
      }
      dx=path[0].x-player.x;dz=path[0].z-player.z;
      if(path.length===1)speed=Math.min(speed,Math.sqrt(2*accel*remaining),remaining/dt);
      if(target)scene.follow(target,dt);
    }
    const mag=Math.hypot(dx,dz)||1;
    dx*=speed/mag;dz*=speed/mag;
    const blend=Math.min(1,dt*accel/Math.max(.001,Math.hypot(dx-player.vx,dz-player.vz)));
    player.vx+=(dx-player.vx)*blend;player.vz+=(dz-player.vz)*blend;
    const p=allowedPosition({x:player.x+player.vx*dt,z:player.z+player.vz*dt});
    const vx=p.x-player.x,vz=p.z-player.z,stride=Math.hypot(vx,vz);
    Object.assign(player,p);
    player.moving=stride>dt*.075;
    if(!player.moving){if(destination)destination=null;return;}
    player.facing=Math.atan2(-vx,-vz);
    const step=stride/(game.area===2?.87:1.14);
    player.gait+=step*Math.PI;
    stepPhase+=step;
    if(stepPhase>=1) {
      stepPhase%=1; scene.step(player);
      sound.climb(scene.screenRatio(player.x));
    }
    if (!destination && game.area===0)
      for(const o of gems)if(available(o)&&distance(player,o)<.82)pickUp(o);
  }

  function syncFullscreen() {
    $('fullscreen').hidden=!document.fullscreenEnabled;
    $('fullscreen').querySelector('span').textContent=document.fullscreenElement?'Windowed':'Fullscreen';
  }
  function showMenu(won) {
    paused=true; complete=won;
    menu.classList.toggle('home',won);
    $('homecoming').hidden=!won;
    if(won)$('homecoming').src=artFile('reunion');
    clearKeys(); sound.pause(true);
    $('guide').hidden=won;
    $('score').hidden=!won;
    $('menu-options').hidden=false;
    $('close').hidden=won;
    $('menu-title').textContent=won?'Yun is home':'Game paused';
    $('menu-label').textContent=won?'Quest complete':chapter().name;
    $('resume').querySelector('span').textContent=won?'Keep exploring':'Resume game';
    $('summary').textContent=won?'At midnight, the train pulls in. Yun steps out, a fourth paper crane tucked behind her ear. For the first time in years, you walk home together on Christmas morning.':chapter().guide;
    if (touch.matches) {
      const controls=$('guide').querySelectorAll('span + span');
      ['Tap the ground','Drag to look','Tap an object','Tap Shift Reality'].forEach((t,i)=>controls[i].textContent=t);
    }
    if (won) {
      const pad=n=>String(Math.floor(n)).padStart(2,'0');
      $('clock').textContent=pad(elapsed/60)+':'+pad(elapsed%60);
      $('shifts').textContent=shifts;
      $('score').querySelector('strong').textContent=game.count+' / 3';
    }
    syncFullscreen();
    menu.showModal();
    $('resume').focus({preventScroll:true});
  }
  function resume() {
    if(complete) {
      complete=false;game.ending=0;
      root.classList.remove('finishing');updateQuest();
    }
    menu.close();
    lastFrame=performance.now();
    paused=false; sound.pause(false); sound.start();
  }
  function reset(index=0) {
    complete=started=false; travel=null;
    elapsed=shifts=0;
    Object.assign(game,{count:0,time:0,transition:0,ending:0,relay:false,ticket:false,stopped:false,braking:0,answered:false,healed:false});
    tree.action='Reopen the line';
    for(const o of all) o.hover=o.near=o.found=false;
    album.reset(); circuit.reset(); enterArea(index);
  }
  function toggleAudio() {
    const muted=sound.toggle();
    const text=muted?'Enable sound':'Mute sound';
    $('audio').querySelector('use').setAttribute('href',muted?'#sound-off':'#sound-on');
    $('audio').setAttribute('aria-label',text);
    $('audio').title=text+' (M)';
    if(!muted) sound.touch();
  }
  function keyDown(e) {
    if(e.altKey||e.ctrlKey||e.metaKey||browsing()||repairing||travel) return;
    const code=e.code;
    if(code==='KeyC'||code==='KeyR') {
      e.preventDefault();
      if (!e.repeat) {if(code==='KeyC') openRoutes();else album.open();}
      return;
    }
    if(paused && code==='KeyP' && !e.repeat){resume();return;}
    if(paused || game.ending) return;
    if(code==='Escape'||code==='KeyP') {
      e.preventDefault(); if(!e.repeat)showMenu(false); return;
    }
    if(!movementKeys[code]&&!['KeyQ','KeyE','KeyM','Space','KeyJ','KeyL','KeyV'].includes(code))return;
    if(code==='Space'&&e.target.matches('button:focus-visible'))return;
    e.preventDefault();
    if(e.repeat) return;
    sound.start();
    pressed.add(code);
    keycaps.forEach(key=>{if('Key'+key.textContent===code)key.classList.add('down');});
    if(movementKeys[code]){started=true;destination=pointer=null;}
    else if(code==='KeyQ')shiftReality();
    else if(code==='KeyM')toggleAudio();
    else if(code==='KeyV')scene.home();
    else if(code==='KeyJ'||code==='KeyL')return;
    else interact();
  }
  function bind() {
    for(const obj of all) {
      const el=document.createElement('button');
      el.type='button';el.className='target';
      el.setAttribute('aria-label',obj.name);
      el.dataset.site=String(obj.id);
      el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')obj.hover=true;});
      el.addEventListener('pointerleave',()=>obj.hover=false);
      el.addEventListener('focus',()=>obj.hover=el.matches(':focus-visible'));
      el.addEventListener('blur',()=>obj.hover=false);
      el.addEventListener('click',()=>goTo(obj));
      $('targets').append(el);obj.el=el;
    }
    root.addEventListener('pointerdown',e=>{
      if(blocked()||!e.isPrimary||e.button!==0||!(e.target===canvas||e.target.classList.contains('target')))return;
      started=true;sound.start();
      pointer={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false,element:e.target};
      e.target.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove',e=>{
      if(!pointer||pointer.id!==e.pointerId)return;
      const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!pointer.drag&&Math.hypot(dx,dy)<5)return;
      pointer.drag=true;
      scene.orbit(-dx*3.65/innerWidth,-dy*1.4/innerHeight);
      pointer.x=e.clientX;pointer.y=e.clientY;
    });
    root.addEventListener('pointerup',e=>{
      if(pointer?.id!==e.pointerId)return;
      if(pointer.drag) {
        root.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();},{once:true,capture:true,signal:AbortSignal.timeout(180)});
      } else if(pointer.element===canvas) {
        const dest=scene.unproject(e.clientX,e.clientY);
        if(dest) {
          clearNotice();
          destination=routeTo(dest);
          scene.ripple(allowedPosition(dest));
        }
      }
      pointer=null;
    });
    root.addEventListener('pointercancel',()=>pointer=null);
    root.addEventListener('wheel',e=>{
      if(blocked())return;
      e.preventDefault();scene.zoom(e.deltaY*.004);
    },{passive:false});
    $('task-text').onclick=()=>{if(game.suggest)shiftReality();else goTo(game.target);};

    $('location').onclick=$('chapters-button').onclick=openRoutes;
    $('direction').onclick=()=>goTo(game.target);
    $('shift').onclick=shiftReality;
    $('interact').onclick=$('action-hint').onclick=interact;
    $('pause-button').onclick=()=>{if(!blocked())showMenu(false);};
    $('audio').onclick=toggleAudio;
    $('close').onclick=$('resume').onclick=resume;
    $('restart').onclick=()=>{reset();resume();};
    $('fullscreen').onclick=async()=>{
      try {if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen();}
      catch{$('fullscreen').hidden=true;}
    };
    menu.addEventListener('cancel',e=>{e.preventDefault();resume();});
    menu.addEventListener('click',e=>{if(e.target===menu&&!complete)resume();});
    document.addEventListener('fullscreenchange',syncFullscreen);
    window.addEventListener('keydown',keyDown);
    window.addEventListener('keyup',e=>{
      pressed.delete(e.code);
      keycaps.forEach(key=>{if('Key'+key.textContent===e.code)key.classList.remove('down');});
    });
    window.addEventListener('blur',clearKeys);
    document.addEventListener('visibilitychange',()=>{
      if (!paused) sound.pause(document.hidden);
      if(document.hidden&&started&&!blocked())showMenu(false);
      lastFrame=performance.now();
    });
    window.addEventListener('hashchange',()=>{
      const index=location.hash?chapters.findIndex(c=>c.slug===location.hash.slice(1)):0;
      if(index>=0 && index!==game.area && !blocked())depart(index,0,true);
    });
    window.addEventListener('resize',()=>{
      scene.resize();scene.draw(game,0);locate();
    });
  }
  function frame(now) {
    const dt=clamp((now-lastFrame)/1000,0,.085);
    lastFrame=now;
    if(!paused&&!browsing()&&!document.hidden) {
      game.time+=dt;game.local+=dt;
      game.transition=Math.max(0,game.transition-dt*1.48);
      album.tick(game.time);
      if (!blocked()) scene.orbit((Number(pressed.has('KeyJ'))-Number(pressed.has('KeyL')))*dt*1.85,0);
      if(noteUntil && game.time>noteUntil)clearNotice();
      if(travel)travelTick(dt);
      else if(game.ending) {
        game.ending+=dt;
        if(game.ending>4.3)showMenu(true);
      } else if(!repairing) {
        if(started)elapsed+=dt;
        for(let remaining=dt;remaining>1e-6&&!travel&&!repairing&&!game.ending;remaining-=1/90) move(Math.min(remaining,1/90));
      }
      if(game.area===2) {
        const last=doorReady();
        if(game.stopped)game.braking+=dt;
        game.ride+=dt*(game.stopped?clamp(1-game.braking/1.42):1);
        if(!last && doorReady()){sound.door();updateQuest();}
      }
      if(!paused && !game.ending) sound.tick(game,scene.screenRatio(phone.x));
      scene.draw(game,dt);
      if(!travel&&!game.ending&&!repairing)locate();
    }
    requestAnimationFrame(frame);
  }
  try {
    scene=await createScene(canvas);
    bind();
    const index=chapters.findIndex(c=>c.slug===location.hash.slice(1));
    reset(Math.max(0,index));
    lastFrame=performance.now();
    requestAnimationFrame(frame);
    $('loading').classList.add('ready');
    setTimeout(()=>$('loading')?.remove(),500);
  } catch(error) {
    console.error(error);
    $('loading').querySelector('span').textContent='Could not start the city. Check WebGL 2 and reload.';
  }
})();
