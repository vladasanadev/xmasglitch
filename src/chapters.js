import {artFile} from './assets.js';
// Metres, with +y up. The camera looks down -z at the start of each chapter.
export const chapters = [
  {
    slug:'bay', name:'Shenzhen Bay', quest:'Find Yun', photo:'bay', focus:'61%',
    start:[-1.25,7.5], bounds:[-12.9,12.9,-10,12], obstacles:[[.8,-6.8,1.86],...[-10.74,10.74].flatMap(x=>[-8.6,2.5,11.8].map(z=>[x,z,.38]))],
    line:'My sister Yun vanished on the last train. She left me three paper cranes.',
    guide:'Christmas Eve stopped at 23:59 when your sister Yun disappeared. Find her three cranes in the two versions of the bay. They hold the route to her train. Power the tree to reopen the line.'
  },
  {
    slug:'platform', name:'Platform 9', quest:'Follow Yun', photo:'note', focus:'57%',
    start:[-.8,5.6], bounds:[-12.8,12.8,-3.65,10.2], obstacles:[[-4.6,-2.5,.94],...[-12,-7.7,8.4,12].map(x=>[x,-2.51,.59])],
    line:'Yun’s ticket says “The Other Shore”. That stop isn’t on any map.',
    guide:'The cranes opened Platform 9. Buy the same ticket Yun did from the red machine. Board the last train through the lit doors.'
  },
  {
    slug:'train', name:'Last train', quest:'The missing stop', photo:'ride', focus:'52%',
    start:[-1.15,1], bounds:[-7.15,7.15,-1.14,1.24], obstacles:[],
    line:'A message in Yun’s handwriting. “Mei, pull the brake when the sky turns red.”',
    guide:'The train passes Yun’s platform without stopping. Shift to the ruined city, pull the emergency brake and wait for the doors to open.'
  },
  {
    slug:'shore', name:'The other shore', quest:'A call at midnight', photo:'call', focus:'50%',
    start:[-.5,8.9], bounds:[-16.2,16.2,-10,13.4], obstacles:[[-6.8,-1.5,.8],[5.6,-6.5,1.76],[-12.8,3.5,.38],[12.8,3.5,.38]],
    line:'The payphone is ringing. Only Yun knows I’m here.',
    guide:'Answer the red phone to hear Yun. In normal reality, light the star on the tree to guide her train back across the bay.'
  }
];

export function chapterObjects() {
  function site(area,id,name,action,x,z,y,width,height) {
    return {area,id,name,action,x,z,y,width,height};
  }
  return {
    tree:site(0,'tree','Christmas tree','Reopen the line',.8,-6.8,2.95,3.7,5.95),
    west:{...site(0,0,'West paper crane','Collect crane',-4.25,1.45,1.2,.94,.91),echo:false},
    east:{...site(0,1,'East paper crane','Collect crane',4.45,-.7,1.2,.94,.91),echo:false},
    ashen:{...site(0,2,'Lost paper crane','Collect crane',-.85,3.25,1.2,.94,.91),echo:true},
    machine:site(1,'machine','Ticket machine','Take ticket',-4.6,-2.5,1.14,1.55,2.48),
    board:site(1,'board','Train entrance','Board train',5,-4.38,1.35,2.25,2.9),
    brake:site(2,'brake','Emergency brake','Pull brake',-4.28,-1.82,1.43,.82,1.27),
    exit:site(2,'exit','Carriage doors','Step outside',4.8,-1.93,1.24,2.12,2.56),
    phone:site(3,'phone','Ringing telephone','Answer phone',-6.8,-1.5,1.25,1.56,2.5),
    star:site(3,'star','Beacon tree','Light the star',5.6,-6.5,2.65,3.4,5.55),
    back:site(3,'back','Return train','Board train',14,-10.7,1.47,2.4,3.3)
  };
}

export function createRoutes(canOpen, onOpen, onClose, onJump) {
  const $ = id => document.getElementById(id), dialog = $('routes');
  let selected;
  const buttons = chapters.map((chapter,i)=>{
    const button = document.createElement('button'), image = new Image();
    const label = document.createElement('small'), title = document.createElement('strong');
    const status = document.createElement('em');
    image.src = artFile(chapter.photo);
    image.style.objectPosition = chapter.focus+' center';
    image.alt = '';
    status.textContent = 'Current';
    label.textContent = 'Chapter 0'+(i+1);
    title.textContent = chapter.name;
    button.append(image,status,label,title);
    button.dataset.chapter = chapter.slug;
    button.addEventListener('click',()=>{
      dialog.close();
      if (i !== selected) onJump(i);
    });
    $('route-list').append(button);
    return button;
  });
  function open(i) {
    if (!canOpen() || dialog.open) return;
    selected=i;
    buttons.forEach((b,n)=>{
      b.setAttribute('aria-current',String(n===i));
      b.querySelector('em').hidden = n!==i;
    });
    onOpen();
    dialog.showModal();
    buttons[i].focus({preventScroll:true});
  }
  $('routes-close').onclick = () => dialog.close();
  dialog.addEventListener('close',onClose);
  dialog.addEventListener('keydown',event=>{
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code==='KeyC' && !event.repeat) {
      event.preventDefault(); event.stopPropagation(); dialog.close();
    } else if (/^Arrow/.test(event.code)) {
      const current=buttons.indexOf(document.activeElement);
      const step = /Up|Down/.test(event.code) && buttons[2].offsetTop>buttons[0].offsetTop ? 2 : 1;
      buttons[(Math.max(0,current)+(/Left|Up/.test(event.code)?-step:step)+4)%4].focus();
      event.preventDefault();
    }
  });
  return {get active(){return dialog.open;},open};
}
