// A stereo soundscape built from filtered noise, tuned partials and a synthetic
// impulse response. There are no audio downloads. Unlock on the first gesture.
export function createSound() {
  let ctx, master, bus, noise, space, delay, air, fog, pads;
  let muted = false, echo = false, paused = false, reading = false;
  let beat = 0, foot = 1, nextNote = 0, nextTrain = 0;
  let room=0, nextWheel=0, nextRing=0, nextChord=0, wheel=0, chord=0;
  // A minor second above the tonic lingers when the familiar motif breaks.
  const melody=[7,8,-1,0,-1,-1,12,11,-1,1,0,-1,-1,7,6,-1,8,1,-1,-1,0,-1,-1,-1];
  const intervals=[[0,7,13],[0,8,12],[-4,3,11],[-1,6,12]];
  const pitch=(n,root=146.832)=>root*2**(n/12);
  const chance = (a,b) => a+Math.random()*(b-a);
  const gain = (value, output) => {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(output);
    return node;
  };
  const stereo = (pan, output) => {
    if (!ctx.createStereoPanner) return output;
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    p.connect(output);
    return p;
  };
  const glide = (param, value, rate = .055) => {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(value, ctx.currentTime, rate);
  };
  function level() {
    if (master) glide(master.gain, muted || paused ? 0 : reading ? .42 : .77);
  }
  function oscillator(freq, output) {
    const osc = ctx.createOscillator();
    osc.frequency.value = freq;
    osc.connect(output);
    osc.start();
    return osc;
  }
  function wind(freq, sweep, rate, volume, pan, q) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    filter.Q.value = q;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    src.connect(filter);
    filter.connect(stereo(pan, gain(volume, bus)));
    src.start(0, Math.random()*3);
    oscillator(rate, gain(sweep, filter.frequency));
    return filter;
  }
  function start() {
    if (muted || paused) return;
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ctx = new Audio();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.ratio.value = 5;
      compressor.knee.value = 7;
      compressor.connect(ctx.destination);
      master = gain(0,compressor);
      bus = gain(1,master);
      level();
      const sr = ctx.sampleRate;
      noise = ctx.createBuffer(1,sr*7,sr);
      const data = noise.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = chance(-1,1);
      const impulse = ctx.createBuffer(2,Math.floor(sr*3.52),sr);
      for (let c=0;c<2;c++) {
        const samples = impulse.getChannelData(c);
        let last = 0;
        for (let i=0;i<samples.length;i++) {
          last = last*.66+chance(-1,1)*.34;
          samples[i] = last * (1-i/samples.length)**3 * Math.min(1,i/(sr*.045));
        }
        for (let n=1;n<=5;n++) samples[Math.floor((.031*n+.009*c)*sr)] += .8/n;
      }
      space = ctx.createConvolver();
      space.buffer = impulse;
      space.connect(gain(.54,master));
      delay = ctx.createDelay(1);
      delay.delayTime.value = .369;
      delay.connect(stereo(.37,gain(.21,master)));
      delay.connect(gain(.24,delay));
      delay.connect(gain(.4,space));
      air = wind(540,220,.056,.064,-.56,1.2);
      fog = wind(235,93,.093,.13,.55,1.45);
      wind(1430,420,.084,.011,.27,1.92);
      pads = [73.416,110.02,146.99,220].map((f,i) => {
        const v = [.046,.023,.023,.009][i];
        const sw = gain(v,bus);
        oscillator(.041+i*.019,gain(v*.46,sw.gain));
        sw.connect(space);
        return oscillator(f,stereo([-.14,.21,.46,-.54][i],sw));
      });
      tune(echo);
      nextNote = ctx.currentTime + .56;
      nextTrain = ctx.currentTime + 5.7;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
  }
  function envelope(amp, length, t, pan, attack, bloom) {
    const env = gain(0,stereo(pan,bus));
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(amp,t+length*attack);
    env.gain.exponentialRampToValueAtTime(.00001,t+length);
    if (bloom) { env.connect(space); env.connect(delay); }
    return env;
  }
  function tone(f,amp,length,offset=0,pan=0,slide=1,bloom=false,attack=.012,type='sine') {
    if (!ctx || muted || paused) return;
    const src = ctx.createOscillator(), t = ctx.currentTime+offset;
    src.type = type;
    src.frequency.setValueAtTime(f,t);
    if (slide !== 1) src.frequency.exponentialRampToValueAtTime(f*slide,t+length);
    src.connect(envelope(amp,length,t,pan,attack,bloom));
    src.start(t);
    src.stop(t+length+.01);
  }
  function rush(f,end,amp,length,offset=0,pan=0,attack=.12,q=1,bloom=false) {
    if (!ctx || paused || muted) return;
    const t = ctx.currentTime+offset, src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(f,t);
    filter.frequency.exponentialRampToValueAtTime(end,t+length);
    src.connect(filter);
    filter.connect(envelope(amp,length,t,pan,attack,bloom));
    src.start(t,Math.random()*Math.max(0,6.95-length));
    src.stop(t+length+.01);
  }
  function chime(f,amp,t=0,pan=0,s=1.9) {
    // The upper partials decay more quickly than the body of the note.
    tone(f,amp,s,t,pan,1,true);
    tone(f*2.008,amp*.26,s*.64,t,pan,.997,true);
    tone(f*4.13,amp*.086,s*.23,t,pan);
    tone(f*.5,amp*.15,s*.88,t,pan);
  }
  function tune(corrupt) {
    echo = corrupt;
    if (!ctx) return;
    glide(air.frequency,echo ? 1010:540,.49);
    glide(fog.frequency,echo ? 154:235,.36);
    const notes = echo ? [46.25,69.35,92.98,138.3] : [55,82.21,110.54,164.81];
    nextChord=ctx.currentTime+.12;
    nextWheel=ctx.currentTime+.1;
    nextRing=ctx.currentTime+.32;
    pads.forEach((p,i)=>glide(p.frequency,notes[i],.235));
    nextTrain = ctx.currentTime + (echo ? 2.95 : 6.2);
    nextNote = ctx.currentTime + 1.24;
  }
  function train() {
    if (echo) {
      for (const f of [61.73,123.09,185.52,247.6])
        tone(f,.021,4.2,0,-.45,.92,true,.31);
      rush(880,210,.035,3.1,.52,.76,.44,8,true);
    } else {
      rush(138,340,.115,4.6,0,.78,.48,1.4,true);
      rush(275,85,.092,3.1,1.83,-.24,.36,1.7);
      for (let i=0;i<7;i++) rush(460,173,.019,.35,1.19+i*.234,.71-i*.098);
      chime(587.33,.015,1.68,.4,2.85);
      chime(440,.014,2.12,.51,2.8);
    }
  }
  // Sustained close detuning, a slow swell and a low-pass bow attack make
  // these voices distinct from the struck bells, wheel joints and machinery.
  function bowed(f,amp,len,offset,pan,down=.989,tip=.31) {
    if (!ctx || muted || paused) return;
    const t=ctx.currentTime+offset;
    const filter=ctx.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.setValueAtTime(f*1.7,t);
    filter.frequency.linearRampToValueAtTime(f*4.8,t+len*tip);
    filter.frequency.exponentialRampToValueAtTime(f*1.23,t+len);
    filter.Q.value=.62;
    const body=ctx.createGain();body.gain.value=0;
    body.gain.setValueAtTime(0,t);
    body.gain.linearRampToValueAtTime(amp,t+len*tip);
    body.gain.exponentialRampToValueAtTime(.00001,t+len);
    body.gain.linearRampToValueAtTime(0,t+len+.03);
    filter.connect(body);body.connect(stereo(pan,bus));body.connect(space);
    for(const k of [.9967,1.0043]) {
      const source=ctx.createOscillator();
      source.type='triangle';
      source.frequency.setValueAtTime(f*k,t);
      source.frequency.exponentialRampToValueAtTime(f*k*down,t+len);
      source.connect(filter);
      source.start(t);source.stop(t+len+.05);
    }
  }
  function impact(offset=0,amount=1) {
    tone(113,.163*amount,1.79,offset,0,.32,true,.011);
    tone(68,.084*amount,1.18,offset+.031,-.1,.52,false,.014,'triangle');
    rush(429,61,.29*amount,1.5,offset,0,.04,.6,true);
    rush(2780,160,.083*amount,.37,offset+.018,.27,.02,.7,true);
  }
  function horn(offset=0,amount=1) {
    [55,82.25,110.57,138.61,165.77].forEach((f,i)=>{
      bowed(f,amount*(.032-i*.004),3.74,offset+i*.029,-.48+i*.235,.928,.158);
    });
  }
  function wheels(time) {
    if(time<nextWheel)return;
    const n=wheel++%4, side=n%2?.46:-.39;
    const k=n%2?.59:.87;
    rush(178,50,.21*k,.42,0,side,.064,1.21);
    tone(n%2?107:88,.056*k,.212,0,side,.57);
    rush(771,210,.052*k,.16,.02,-side,.033,2.28);
    if (!n) rush(244,79,.13,1.65,0,.6,.26,.9,true);
    nextWheel=time+[.138,.301,.154,.46][n];
  }
  function call(pan) {
    for(let j=0;j<2;j++)for(let i=0;i<5;i++){
      const offset=j*.41+i*.042;
      tone(846+i*4,.024,.165,offset,pan,1.01,true);
      tone(1340,.012,.106,offset,pan,.993,true);
      rush(2320,870,.019,.076,offset,pan);
    }
  }
  function playScore(time,game) {
    if(time>=nextChord) {
      const notes=intervals[chord++%intervals.length];
      const base=room===3 && game.healed ? 73.416 : echo ? 46.25 : 55;
      const c=(room===3 || echo)?1.3:1;
      for (let i=0;i<notes.length;i++) {
        const hz=pitch(notes[i],base);
        bowed(hz,[.027,.017,.013][i]*c,7.5-i*.36,i*.157,(i-1)*.54,echo?.948:1.006);
      }
      if(echo) {
        bowed(pitch(notes[2]+24,base),.0052,5.6,.23,.71,1.033,.64);
        rush(315,1117,.044,3.91,0,-.57,.76,4.2,true);
      }
      nextChord=time+(echo?4.83:5.75);
    }
    if(time>=nextNote) {
      const step=melody[beat++%melody.length];
      if(step>=0){
        const f=pitch(step,echo?155.56:293.66),pan=chance(-.71,.71);
        tone(f,.021,2.98,0,pan,.975,true,.019);
        tone(f*1.012,.01,3.45,.012,pan-.025,.968,true,.052);
        tone(f*2.77,.0046,1.52,0,pan,1,true);
        if(beat%4===1)bowed(f/2,.012,3.81,.04,-pan,.949,.67);
      }
      nextNote=time+(echo?1.09:1.52);
    }
  }
  function page() {
    rush(800,5200,.046,.22,0,-.25,.48);
    rush(3600,800,.042,.23,.095,.35);
    tone(333,.026,.096,.132,.22,.49);
  }
  return {
    start, tune, page,
    archive(value) { reading = value; level(); },
    toggle() { muted = !muted; if (!muted) start(); level(); return muted; },
    pause(value) { paused = value; level(); },
    area(index,corrupt) {
      room=index; beat=chord=wheel=0; tune(corrupt);
    },
    arrival(index) {
      if(index===0) { chime(440,.036,.21); return; }
      if(index===1) { horn(0,.71); rush(184,830,.087,3.1,.175,.52,.37,1.65,true); }
      if(index===2) {
        impact(.07,.65);
        bowed(79,.042,3.8,0,-.22,2.23,.31);
        rush(210,1270,.118,2.6,0,.32,.43,2.8,true);
      }
      if(index===3) { impact(.14,.98);horn(.05,1.17); }
    },
    tick(game,phoneX) {
      if(!ctx || muted || paused || reading)return;
      const time=ctx.currentTime;
      if (room===2 && (!game.stopped || game.braking<1.1)) {
        if(time>=nextWheel) {
          wheels(time);
          if (game.stopped) nextWheel+=game.braking*.53;
        }
      }
      if (room===3 && echo && !game.answered && time>=nextRing) {
        call(phoneX*1.54-.77);
        nextRing=time+3.69;
      }
      if(time>=nextTrain) {
        if(room!==2) train();
        if(room===3 && echo)horn(.32,.59);
        nextTrain=time+chance(14.5,21.4);
      }
      playScore(time,game);
    },
    relay() {
      impact(.17,.87);
      [293.67,440,466.15,587.33].forEach((f,i)=>chime(f,.064,i*.16,(i-1)*.21,2.3));
    },
    ticket() {
      for(let i=0;i<6;i++) { rush(980,210,.111,.085,i*.053,-.3);tone(185,.041,.075,i*.053,-.37,.58); }
      page();chime(924.98,.061,.34,-.38,1.1);
    },
    board() {
      rush(3800,160,.19,1.25,0,.34,.27,.76,true);
      tone(187,.046,.84,0,-.52,1.86,true,.27,'triangle');
      impact(.58,.59);
    },
    brake() {
      impact(.006,.86);
      [348,581,837,1340].forEach((f,i)=>bowed(f,.012-i*.001,2.23,.045+i*.055,i%2?.62:-.58,.635,.34));
      rush(1470,110,.19,1.86,0,.12,.41,1.5,true);
      rush(2160,670,.087,1.41,.31,-.41,.31,3.2,true);
      impact(1.18,.71);
      rush(3130,420,.165,1.17,1.34,.6,.08,.93,true);
    },
    door() {
      tone(690,.042,.22,0,.4);
      tone(518,.039,.27,.118,.35);
      rush(870,127,.152,.43,.03,.63);
    },
    answer() {
      rush(1540,611,.164,.19,0,0,.036,1.72);
      tone(324,.05,.144,0,0,.45);
      rush(1750,912,.051,2.67,.181,0,.08,2.68,true);
      bowed(224,.021,2.85,.16,-.21,.76,.45);
      chime(462.49,.044,.26,0,2.9);
    },
    star(){[220,329.63,440].forEach((f,i)=>bowed(f,.025,4.32,.11*i,(i-1)*.65,1.001));},
    climb(x) {
      foot *= -1;
      const side = foot*.16+(x-.5)*.63, f = chance(.85,1.18);
      if(room===2) {
        tone(167*f,.049,.21,0,side,.52,false,.016,'triangle');
        tone(82*f,.072,.173,.012,side,.69);
        rush(1380,238,.107,.18,.016,side,.05,1.2);
        return;
      }
      tone(99*f,.073,.145,0,side,.52);
      rush((echo ? 880:1570)*f,350,.125,.22,.004,side,.135,.73);
      for (let i=0;i<5;i++) {
        const grit = (echo?3100:4700)*chance(.6,1.3);
        rush(grit,grit*.61,.063-i*.006,chance(.035,.11),i*.018,side,.24,1.75);
      }
      rush(620,1850,.03,.24,.091,-side);
    },
    touch() { chime(587.33,.035,0,0,.47); },
    turn(n,powered) {
      rush(2100,560,.13,.13);
      tone(183,.067,.12,0,0,.75,false,.036,'triangle');
      if (powered) chime([293.66,440,587.33,880][n],.092,.11,(n-2)*.31);
    },
    pickup(n) {
      page();
      const root = [440,587.33,659.25][n-1];
      [1,1.5,2].forEach((m,i)=>chime(root*m,.084-i*.016,.045+i*.094,(i-1)*.31));
      rush(720,4300,.064,.62,0,.14,.53,1.16,true);
    },
    shift(corrupt) {
      tune(corrupt);
      impact(.262,.88);
      if(corrupt) horn(.195,.77);
      rush(178,4100,.19,.288,0,-.37,.76,.72,true);
      rush(2800,95,.205,.97,.186,.32,.067,.78,true);
      for(let i=0;i<7;i++) {
        rush(chance(1530,4700),400,.076,.046,.056+i*.037,i%2?.82:-.82);
        tone(chance(580,1250),.015,.034,.105+i*.036,i%2?-.55:.55,.31,false,.07,'triangle');
      }
      tone(corrupt?145:59,.16,1.16,.17,0,corrupt?.26:2.51,true,.036);
      if (!corrupt) chime(587.33,.066,.38,.17);
    },
    win() {
      for (const t of [.25,.82,1.39,1.96]) impact(t,.41);
      [73.41,110,146.83,220,293.66].forEach((f,i)=>bowed(f,.032,5.5,i*.13,(i-2)*.22,1.001));
      [293.66,440,587.33,659.25,880,1174.66,1760].forEach((f,i)=>chime(f,.089,i*.134,(i-3)*.18,2.65));
      [146.83,220,293.66,369.99].forEach(f=>tone(f,.054,3.5,.36,0,1,true,.15));
      rush(580,2100,.064,1.73,0,0,.31,.74,true);
    }
  };
}
