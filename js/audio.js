/* Sala de lectura · audio generativo y sonido ambiente */
/* ---------- audio generativo ---------- */
const AU={ctx:null,on:false,mL:null,aL:null,mKey:null,aKey:null,ticks:new Set(),list:[],idx:0,el:null};
const mf=m=>440*Math.pow(2,(m-69)/12);
const F=(t,f,q=1)=>{const x=AU.ctx.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;return x};
const G=v=>{const g=AU.ctx.createGain();g.gain.value=v;return g};
const chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[0]};
const rnd=Math.random,rp=a=>a[Math.floor(rnd()*a.length)];
function actx(){if(AU.ctx)return AU.ctx;const C=window.AudioContext||window.webkitAudioContext;const c=new C();AU.ctx=c;
 AU.master=G(0);AU.master.connect(c.destination);AU.mus=G(S.mv);AU.amb=G(S.av);
 const rv=c.createConvolver();rv.buffer=impulse(3,2.6);const rg=G(.38);AU.mus.connect(AU.master);AU.mus.connect(rg);rg.connect(rv);rv.connect(AU.master);AU.amb.connect(AU.master);
 AU.nz={w:noiseBuf('w'),p:noiseBuf('p'),b:noiseBuf('b')};
 setInterval(()=>{if(c.state!=='running')return;const t=c.currentTime;AU.ticks.forEach(f=>{try{f(t)}catch(e){}})},40);return c}
function impulse(sec,dec){const c=AU.ctx,n=c.sampleRate*sec|0,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(rnd()*2-1)*Math.pow(1-i/n,dec)}return b}
function noiseBuf(k){const c=AU.ctx,n=c.sampleRate*4,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0,b0=0,b1=0,b2=0;for(let i=0;i<n;i++){const w=rnd()*2-1;if(k==='w')d[i]=w;else if(k==='b'){l=(l+.02*w)/1.02;d[i]=l*3.5}else{b0=.99765*b0+w*.099;b1=.963*b1+w*.2965;b2=.57*b2+w*1.0526;d[i]=(b0+b1+b2+w*.1848)*.18}}return b}
function layer(bus,vol=1){const c=AU.ctx,g=c.createGain();g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(vol,c.currentTime+1.5);g.connect(bus);
 const L={g,on:true,src:[],hs:[],tick:null};
 L.noise=(k,dest)=>{const s=c.createBufferSource();s.buffer=AU.nz[k];s.loop=true;s.connect(dest);s.start(c.currentTime,rnd()*3);L.src.push(s);return s};
 L.every=(fn,a,b)=>{const h={};L.hs.push(h);const go=()=>{if(!L.on)return;if(c.state==='running')try{fn(c.currentTime+.02)}catch(e){}h.id=setTimeout(go,a+rnd()*(b-a))};h.id=setTimeout(go,rnd()*a)};
 L.loop=fn=>{L.tick=fn;AU.ticks.add(fn)};
 L.stop=()=>{L.on=false;L.hs.forEach(h=>clearTimeout(h.id));if(L.tick)AU.ticks.delete(L.tick);const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+.8);setTimeout(()=>{L.src.forEach(s=>{try{s.stop()}catch(e){}});g.disconnect()},1200)};
 return L}
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(v,.0002),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function nb(dest,t,dur,type,freq,q,v,k='w',a=.002){const c=AU.ctx,s=c.createBufferSource();s.buffer=AU.nz[k];const f=F(type,freq,q),g=c.createGain();env(g,t,a,v,dur);chain(s,f,g,dest);s.start(t,rnd()*3);s.stop(t+a+dur+.05)}
function tone(dest,t,f,d,v,type='sine'){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;env(g,t,.005,v,d);chain(o,g,dest);o.start(t);o.stop(t+d+.05)}
function vPiano(dest,t,m,v=.16,d=2.4){const c=AU.ctx,f=mf(m),g=c.createGain(),lp=F('lowpass',Math.min(9000,f*7),.5),o=c.createOscillator(),o2=c.createOscillator(),g2=G(.28);o.type='triangle';o.frequency.value=f;o2.frequency.value=f*2.002;
 lp.frequency.setValueAtTime(Math.min(9000,f*7),t);lp.frequency.exponentialRampToValueAtTime(Math.max(250,f*1.2),t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.3,t+.35);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(lp);chain(o2,g2,lp);chain(lp,g,dest);o.start(t);o2.start(t);o.stop(t+d+.1);o2.stop(t+d+.1)}
function vKeys(dest,t,m,v=.07,d=2){const c=AU.ctx,f=mf(m),car=c.createOscillator(),mod=c.createOscillator(),mg=c.createGain(),g=c.createGain();car.frequency.value=f;mod.frequency.value=f;
 mg.gain.setValueAtTime(f*1.5,t);mg.gain.exponentialRampToValueAtTime(f*.12,t+.6);chain(mod,mg);mg.connect(car.frequency);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(v*.45,t+.5);g.gain.exponentialRampToValueAtTime(.0001,t+d);chain(car,g,dest);car.start(t);mod.start(t);car.stop(t+d+.05);mod.stop(t+d+.05)}
function vPad(dest,t,m,dur,v){const c=AU.ctx,f=mf(m),g=c.createGain(),lp=F('lowpass',820,.6);[-8,8].forEach(dt=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+dur+4)});
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+2.6);g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+3.6);chain(lp,g,dest)}
function vBass(dest,t,m,d=.5,v=.22){const c=AU.ctx,o=c.createOscillator(),lp=F('lowpass',650,.7),g=c.createGain();o.type='triangle';o.frequency.value=mf(m);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(v*.5,t+.15);g.gain.exponentialRampToValueAtTime(.0001,t+d);chain(o,lp,g,dest);o.start(t);o.stop(t+d+.05)}
function vBell(dest,t,m,v=.05){const f=mf(m);tone(dest,t,f,4,v);tone(dest,t,f*2.76,2,v*.25)}
function kick(dest,t,v=.55){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);env(g,t,.004,v,.38);chain(o,g,dest);o.start(t);o.stop(t+.45)}
const snare=(d,t,v=.15)=>{nb(d,t,.16,'bandpass',1900,.7,v);tone(d,t,190,.08,v*.4,'triangle')};
const hat=(d,t,v=.03)=>nb(d,t,.04,'highpass',7500,.7,v);
const brush=(d,t,v=.05)=>nb(d,t,.22,'bandpass',3800,.5,v,'w',.03);

const MUS={
 clasica(){const L=layer(AU.mus,.9),out=L.g,c=AU.ctx;const P=[[50,57,62,66],[45,52,57,61],[47,54,59,62],[42,49,54,57],[43,50,55,59],[38,45,50,54],[43,50,55,59],[45,52,57,61]];
  const pats=[[0,1,2,3,2,1,2,3],[0,2,1,3,2,3,1,2],[0,1,3,2,3,1,2,1]];let pat=pats[0],t=c.currentTime+.3,i=0;const e=.42;
  L.loop(now=>{while(t<now+.25){const bar=Math.floor(i/8)%P.length,s=i%8,ch=P[bar];if(s===0&&bar===0)pat=rp(pats);
   if(s===0){vPiano(out,t,ch[0]-12,.2,4);vPiano(out,t,ch[0],.1,3.5)}else vPiano(out,t,ch[pat[s]]+12,.1,2.2);
   if((s===0||s===4)&&rnd()<.5)vPiano(out,t+.01,rp(ch.slice(1))+24,.08,2.6);t+=e*(s%2?.97:1.03);i++}});return L},
 lofi(){const L=layer(AU.mus,.9),c=AU.ctx,lp=F('lowpass',2300,.4);lp.connect(L.g);const CH=[[41,[57,60,64,67]],[40,[55,59,62,64]],[38,[53,57,60,64]],[36,[52,55,59,64]]];
  const sp=60/74/4;let t=c.currentTime+.3,i=0;
  L.every(tt=>nb(L.g,tt,.004+rnd()*.01,'highpass',2000,1,.03+rnd()*.07),30,220);L.noise('p',chain(F('bandpass',1200,.4),G(.012),L.g));
  L.loop(now=>{while(t<now+.25){const s=i%16,bar=Math.floor(i/16)%4,[b,ch]=CH[bar],tt=t+((s%2)?sp*.18:0);
   if(s===0){ch.forEach((m,k)=>vKeys(lp,tt+k*.014,m,.055,sp*15));vBass(lp,tt,b,sp*7,.2)}
   if(s===10&&rnd()<.7)ch.slice(1).forEach(m=>vKeys(lp,tt,m,.03,sp*5));
   if(s===8)vBass(lp,tt,b+7,sp*5,.15);
   if(s===0||s===10||(s===7&&rnd()<.5))kick(lp,tt,.5);
   if(s===4||s===12)snare(lp,tt,.14);
   if(s%2===0)hat(lp,tt,s%4?.02:.035);
   if(s%2===0&&rnd()<.06)vKeys(lp,tt,rp([72,74,76,79,81]),.035,1.2);t+=sp;i++}});return L},
 jazz(){const L=layer(AU.mus,.9),c=AU.ctx,lp=F('lowpass',3200,.5);lp.connect(L.g);const CH=[[36,[51,55,58,62],3],[41,[51,57,60,65],4],[46,[50,53,57,62],4],[43,[53,59,62,65],4]];
  const sc=[70,72,74,75,77,79,81,82],bt=60/96;let t=c.currentTime+.3,i=0;
  L.loop(now=>{while(t<now+.3){const bi=i%4,bar=Math.floor(i/4)%4,[r0,v,th]=CH[bar],nr=CH[(bar+1)%4][0];const walk=[r0,r0+th,r0+7,nr+(rnd()<.5?-1:1)];
   vBass(lp,t,walk[bi],bt*.9,.22);brush(lp,t,.045);if(bi%2){brush(lp,t+bt*.66,.03);hat(lp,t,.025)}
   if((bi===1||bi===3)&&rnd()<.8){const off=rnd()<.5?bt*.66:0;v.forEach(m=>vPiano(lp,t+off,m,.045,.9))}
   if(rnd()<.2)vPiano(lp,t+bt*.5,rp(sc),.055,1.2);t+=bt;i++}});return L},
 ambiental(){const L=layer(AU.mus,.9),c=AU.ctx;const CH=[[48,55,59,64],[45,52,57,64],[41,48,55,60],[43,50,55,62]];let t=c.currentTime+.2,i=0;const D=9;
  L.loop(now=>{while(t<now+.5){const ch=CH[i%4];ch.forEach(m=>vPad(L.g,t,m,D,.032));vPad(L.g,t,ch[0]-12,D,.03);t+=D;i++}});
  L.every(tt=>vBell(L.g,tt,rp([72,74,76,79,81,84]),.035),1800,5200);return L}};

function drop(d,t){const c=AU.ctx,o=c.createOscillator(),g=c.createGain(),f=1600+rnd()*2600;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.05);env(g,t,.004,.005+rnd()*.02,.06);chain(o,g,d);o.start(t);o.stop(t+.09)}
function chirp(d,t){const c=AU.ctx,n=2+rnd()*4|0,base=2300+rnd()*2200;for(let k=0;k<n;k++){const o=c.createOscillator(),g=c.createGain(),tt=t+k*(.09+rnd()*.05);o.frequency.setValueAtTime(base*(1+rnd()*.25),tt);o.frequency.exponentialRampToValueAtTime(base*1.35,tt+.07);env(g,tt,.01,.025+rnd()*.03,.07);chain(o,g,d);o.start(tt);o.stop(tt+.1)}}
function lfoGain(L,g,rate,depth){const c=AU.ctx,o=c.createOscillator(),d=G(depth);o.frequency.value=rate;chain(o,d);d.connect(g.gain);o.start();L.src.push(o)}
const AMB={
 lluvia(){const L=layer(AU.amb);L.noise('p',chain(F('highpass',400),F('lowpass',6500),G(.55),L.g));L.noise('b',chain(F('lowpass',260),G(.4),L.g));L.every(t=>drop(L.g,t),40,220);return L},
 hoguera(){const L=layer(AU.amb);L.noise('b',chain(F('lowpass',420),G(1),L.g));L.noise('p',chain(F('bandpass',900,.5),G(.05),L.g));
  L.every(t=>{const n=1+rnd()*3|0;for(let k=0;k<n;k++)nb(L.g,t+k*.03*rnd(),.006+rnd()*.02,'bandpass',1200+rnd()*3000,1.5,.1+rnd()*.25)},40,300);L.every(t=>nb(L.g,t,.4,'lowpass',380,1,.15,'b',.08),2000,6000);return L},
 bosque(){const L=layer(AU.amb),wg=G(.16);L.noise('p',chain(F('bandpass',500,.35),wg,L.g));lfoGain(L,wg,.06,.11);L.every(t=>chirp(L.g,t),900,4200);L.every(t=>nb(L.g,t,.7,'highpass',3000,.5,.03,'p',.25),3000,9000);return L},
 cafe(){const L=layer(AU.amb);[[330,.22,.13],[620,.16,.21],[1100,.08,.33]].forEach(([f,v,r])=>{const g=G(v);L.noise(rnd()<.5?'p':'b',chain(F('bandpass',f,2),g,L.g));lfoGain(L,g,r,v*.6)});
  L.every(t=>{const f=2600+rnd()*2600;tone(L.g,t,f,.5,.025);tone(L.g,t+.002,f*1.5,.3,.012)},1200,5000);L.every(t=>nb(L.g,t,.05,'lowpass',800,1,.12),2500,7000);L.every(t=>nb(L.g,t,2.5,'highpass',3000,.5,.018,'w',.6),15000,40000);return L},
 biblioteca(){const L=layer(AU.amb),c=AU.ctx;L.noise('b',chain(F('lowpass',220),G(.25),L.g));let nt=c.currentTime+.5,k=0;
  L.loop(now=>{while(nt<now+.2){nb(L.g,nt,.012,'bandpass',k%2?2100:2600,6,.16);nt+=1;k++}});
  L.every(t=>{const s=c.createBufferSource();s.buffer=AU.nz.p;const f=F('bandpass',2200,.8),g=c.createGain();f.frequency.setValueAtTime(2200,t);f.frequency.exponentialRampToValueAtTime(700,t+.4);env(g,t,.06,.08,.4);chain(s,f,g,L.g);s.start(t,rnd()*3);s.stop(t+.6)},9000,30000);return L},
 vinilo(){const L=layer(AU.amb);L.every(t=>nb(L.g,t,.003+rnd()*.006,'highpass',1500,1,.04+rnd()*.15),20,160);L.every(t=>nb(L.g,t,.012,'bandpass',900,1,.35),1500,6000);L.noise('w',chain(F('bandpass',5000,.3),G(.012),L.g));L.noise('b',chain(F('lowpass',80),G(.12),L.g));return L},
 noche(){const L=layer(AU.amb);L.noise('p',chain(F('bandpass',400,.4),G(.05),L.g));
  L.every(t=>{const f=4300+rnd()*600;for(let k=0;k<3;k++)tone(L.g,t+k*.07,f,.035,.018)},500,1400);L.every(t=>{const f=3600+rnd()*300;for(let k=0;k<4;k++)tone(L.g,t+k*.06,f,.03,.012)},800,2200);
  L.every(t=>{tone(L.g,t,380,.5,.03);tone(L.g,t+.7,340,.7,.03)},18000,40000);return L}};

function ownEl(){if(AU.el)return AU.el;const el=new Audio();el.preload='auto';AU.el=el;
 el.addEventListener('ended',()=>{if(AU.list.length){AU.idx=(AU.idx+1)%AU.list.length;el.src=AU.list[AU.idx].url;el.play().catch(()=>{});ownName()}});
 try{actx().createMediaElementSource(el).connect(AU.mus)}catch(e){}return el}
function ownName(){$('#ownName').textContent=AU.list.length?`${AU.idx+1}/${AU.list.length} · ${AU.list[AU.idx].name}`:'Ninguna elegida'}
function ownPlay(){if(!AU.list.length){ownName();return}const el=ownEl();if(el.dataset.i!==String(AU.idx)){el.src=AU.list[AU.idx].url;el.dataset.i=AU.idx}el.play().catch(()=>{})}
function ownStop(){if(AU.el)AU.el.pause()}
function applySound(){if(!AU.ctx)return;
 if(AU.mKey!==S.music){AU.mL&&AU.mL.stop();AU.mL=null;ownStop();AU.mKey=S.music;if(MUS[S.music])AU.mL=MUS[S.music]();}
 if(S.music==='propia'&&AU.on)ownPlay();
 if(AU.aKey!==S.amb){AU.aL&&AU.aL.stop();AU.aL=null;AU.aKey=S.amb;if(AMB[S.amb])AU.aL=AMB[S.amb]()}}
function soundOn(v){AU.on=v;
 if(v){let c;try{c=actx()}catch(e){toast('Tu navegador no permite reproducir sonido aquí.');AU.on=false;return}c.resume().catch(()=>{});applySound();AU.master.gain.cancelScheduledValues(c.currentTime);AU.master.gain.setTargetAtTime(1,c.currentTime,.4)}
 else if(AU.ctx){const c=AU.ctx;AU.master.gain.setTargetAtTime(0,c.currentTime,.2);ownStop();setTimeout(()=>{if(!AU.on)c.suspend().catch(()=>{})},900)}
 $('#bSnd').setAttribute('aria-pressed',v);$('#sndUse').setAttribute('href',v?'#i-snd':'#i-mute');$('#bSnd2').textContent=v?'Silenciar todo':'Activar sonido'}
function flipSnd(){if(!AU.on||!S.flip||!AU.ctx)return;const c=AU.ctx,t=c.currentTime+.01,s=c.createBufferSource();s.buffer=AU.nz.p;const f=F('bandpass',2600,.7),g=c.createGain();f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(700,t+.3);env(g,t,.05,.22,.3);chain(s,f,g,AU.master);s.start(t,rnd()*3);s.stop(t+.4)}
function chime(){if(!AU.on||!AU.ctx)return;const t=AU.ctx.currentTime+.05;[79,84,88].forEach((m,k)=>vBell(AU.master,t+k*.35,m,.08))}
const MLIST=[['clasica','Piano clásico'],['lofi','Lofi'],['jazz','Jazz de vinilo'],['ambiental','Ambiental'],['propia','Tu música'],['ninguna','Sin música']];
const ALIST=[['biblioteca','Biblioteca'],['lluvia','Lluvia'],['hoguera','Hoguera'],['bosque','Bosque'],['cafe','Café'],['vinilo','Crepitar de vinilo'],['noche','Grillos'],['ninguno','Silencio']];
function renderMix(){$('#mChips').innerHTML=MLIST.map(([k,n])=>`<button data-m="${k}" aria-pressed="${S.music===k}">${n}</button>`).join('');
 $('#aChips').innerHTML=ALIST.map(([k,n])=>`<button data-a="${k}" aria-pressed="${S.amb===k}">${n}</button>`).join('');$('#ownBox').hidden=S.music!=='propia'}

