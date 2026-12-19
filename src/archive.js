import {artFile} from './assets.js';
// The stills are available as previews. Each paper crane restores its own voice.
export function createArchive(sound, mayOpen, onOpen, onClose) {
  const $ = id => document.getElementById(id);
  const dialog = $('archive'), photo = $('archive-photo'), toast = $('memory-toast');
  const flag = $('memories').querySelector('i');
  const stills = [
    {
      art:'note', name:'A promise', place:'Repair shop', time:'23:41',
      alt:'Mei watches a wall of glowing television sets inside a Shenzhen repair shop.',
      story:'As kids, Yun and I had a rule. If we ever got separated, we’d leave paper cranes along the way.'
    },
    {
      art:'ride', name:'Last train', place:'Bay Line', time:'23:53',
      alt:'From an empty train Mei looks out across the snowy bay at a luminous fish in the sky.',
      story:'I saw Yun through the window. Behind her was a second Shenzhen, burning under a black sun.'
    },
    {
      art:'call', name:'The other shore', place:'Broken viaduct', time:'23:59',
      alt:'Mei reaches into a telephone booth on a flooded viaduct under an eclipsed sun.',
      story:'Her last crane unfolded into a map. The line to Platform 9 starts under our Christmas tree.'
    }
  ];
  const recovered = new Set();
  let current = 1, expires = 0, swipe;
  const frames = stills.map((item, index) => {
    const button = document.createElement('button'), image = new Image();
    image.alt = '';
    image.src = artFile(item.art);
    button.setAttribute('aria-label', item.name);
    button.append(image);
    button.onclick = () => select(index);
    $('frames').append(button);
    return button;
  });
  function select(index) {
    current = (index + stills.length) % stills.length;
    const item = stills[current];
    photo.src = frames[current].firstChild.src;
    $('archive-haze').src = photo.src;
    photo.alt = item.alt;
    $('photo-count').textContent = '0' + (current + 1) + ' / 03';
    const caption = dialog.querySelector('.photo-caption');
    caption.querySelector('small').textContent = item.time + '  /  ' + item.place;
    caption.querySelector('h2').textContent = item.name;
    caption.querySelector('p').textContent = recovered.has(current) ? item.story : 'Find this memory’s paper crane to reveal its story.';
    frames.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) photo.animate([{opacity:.52},{opacity:1}], {duration:280,easing:'ease-out'});
    sound.page();
  }
  function hideToast() {
    toast.hidden = true;
    expires = 0;
  }
  function open() {
    if (!mayOpen() || dialog.open) return;
    sound.start();
    hideToast();
    flag.hidden = true;
    onOpen();
    dialog.showModal();
    select(current);
  }
  function recover(id, time) {
    current = id;
    recovered.add(id);
    $('memory-thumb').src = frames[id].firstChild.src;
    toast.querySelector('strong').textContent = stills[id].name;
    flag.hidden = toast.hidden = false;
    expires = time + 3.7;
  }
  $('memories').onclick = $('album-menu').onclick = toast.onclick = open;
  $('album-prev').onclick = () => select(current - 1);
  $('album-next').onclick = () => select(current + 1);
  $('album-close').onclick = () => dialog.close();
  dialog.addEventListener('close', onClose);
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      event.preventDefault();
      select(current + (event.code === 'ArrowLeft' ? -1 : 1));
    } else if (event.code === 'KeyR' && !event.repeat) {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    }
  });
  dialog.addEventListener('touchstart', event => { swipe = event.touches[0]?.clientX; }, {passive:true});
  dialog.addEventListener('touchend', event => {
    const distance = swipe - event.changedTouches[0]?.clientX;
    if (Math.abs(distance) > 45) select(current + Math.sign(distance));
  }, {passive:true});
  return {
    get active() { return dialog.open; }, open, recover, hideToast,
    tick(time) { if (expires && time >= expires) hideToast(); },
    reset() { hideToast(); flag.hidden = true; recovered.clear(); current = 1; }
  };
}
