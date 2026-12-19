import { chromium } from 'playwright';
import { strict as assert } from 'node:assert';
import { mkdir } from 'node:fs/promises';

const game=process.env.GAME_URL||new URL('../play/Xmas-Glitch.html',import.meta.url).href;
const browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||'chrome'});
const save=process.env.SCREENSHOTS;
if(save)await mkdir(save,{recursive:true});
async function play(touch) {
  const mode=touch?'touch':'desktop';
  const page=await browser.newPage({
    viewport:touch?{width:390,height:844}:{width:1440,height:900},
    isMobile:touch,hasTouch:touch,offline:game.startsWith('file:'),deviceScaleFactor:1
  });
  const errors=[];
  page.setDefaultTimeout(30000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url().slice(0,128)));
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,450));});
  const find=s=>page.locator(s);
  const wait=t=>page.waitForTimeout(t);
  const click=async s=>touch?find(s).tap():find(s).click();
  const key=k=>page.keyboard.press(k);
  const snap=async name=>{
    if(save){
      await wait(410);
      await page.screenshot({path:save+'/'+mode+'-'+name+'.png'});
    }
  };
  const goal=text=>page.waitForFunction(t=>document.querySelector('#task-text').textContent.includes(t),text);
  const count=n=>page.waitForFunction(n=>Number(document.querySelector('#count b').textContent)===n,n);
  const arrive=async slug=>{
    await page.waitForFunction(s=>document.querySelector('#game').dataset.area===s&&!document.querySelector('#travel').classList.contains('active'),slug);
    console.log(mode,slug);
  };
  const shift=async()=>{if(touch)await click('#shift');else await key('q');await wait(810);};
  const site=async id=>{
    const selector='[data-site="'+id+'"]';
    await find(selector).waitFor({state:'visible'});
    const b=await find(selector).boundingBox();
    const cx=b.x+b.width/2,cy=b.y+b.height/2;
    if(await find('#direction').isVisible())return click('#direction');
    if(await find('#interact').isVisible())return touch?click('#interact'):key('e');
    const hit=await page.evaluate(([x,y,s])=>document.elementFromPoint(x,y)?.closest(s)!=null,[cx,cy,selector]);
    if(!hit)return click('#task-text');
    if(touch)await page.touchscreen.tap(cx,cy);else await page.mouse.click(cx,cy);
  };
  try{
    await page.goto(game,{timeout:90000});
    await find('#loading').waitFor({state:'detached'});
    await arrive('bay');
    assert.equal(await find('.phase i').count(),0);
    assert(await find('#world').evaluate(el=>Boolean(el.getContext('webgl2'))));
    await snap('bay');
    await click('#audio');await click('#audio');
    await click('#pause-button');await click('#chapters-button');await click('#routes-close');await click('#resume');
    if(!touch){
      const start=await find('[data-site="0"]').boundingBox();
      await page.keyboard.down('w');await wait(345);await page.keyboard.up('w');await wait(420);
      const moved=await find('[data-site="0"]').boundingBox();
      assert(Math.abs(moved.x-start.x)>5,'W should change the projection');
      await page.mouse.move(642,690);await page.mouse.down();await page.mouse.move(727,671,{steps:6});await page.mouse.up();
      await page.mouse.wheel(0,140);await wait(470);
      const orbited=await find('[data-site="0"]').boundingBox();
      assert(Math.abs(orbited.x-moved.x)>12,'Dragging should move the camera');
      await key('v');await wait(680);
    }
    await site(0);await count(1);
    await click('#memory-toast');await find('#archive[open]').waitFor();
    assert((await find('.photo-caption p').innerText()).includes('Yun'));await click('#album-close');
    await site(1);await count(2);await shift();await snap('corrupted');
    await site(2);await count(3);await shift();await goal('Power the tree');
    await site('tree');await find('#core[open]').waitFor();
    for(const n of [1,1,2,3]){
      if(touch)await click('.rotor:nth-of-type('+n+')');else await key(String(n));
      await wait(167);
    }
    await arrive('platform');await snap('platform');await goal('Take a ticket');
    await site('machine');await goal('Board the last train');await snap('ticket');
    await site('board');await arrive('train');await snap('carriage');
    await shift();await goal('Pull the emergency');await snap('eclipse');
    await site('brake');await goal('The train is slowing');await goal('Leave the train');
    await site('exit');await arrive('shore');await snap('shore');
    await site('phone');await goal('Shift to normal');await snap('phone');
    await shift();await goal('Light the star');await site('star');await find('#game.finishing').waitFor();
    await find('#menu[open]').waitFor();
    assert.equal(await find('#menu-title').textContent(),'Yun is home');
    await find('#homecoming').evaluate(el=>el.decode());await wait(810);await snap('midnight');
    await click('#resume');await goal('Explore the shore');
    await click('#pause-button');await click('#restart');await arrive('bay');await count(0);
    assert.deepEqual(errors,[]);
    console.log(mode,'complete, including replay');
  }catch(e){
    console.log('At',await find('#task-text').innerText(),errors);await snap('failure');throw e;
  }finally{await page.close();}
}
try{
  if(!process.argv.includes('--touch'))await play(false);
  if(!process.argv.includes('--desktop'))await play(true);
} finally{await browser.close();}
