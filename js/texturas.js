/* Sala de lectura · texturas procedurales (madera, cuero, papel, yeso, grano) */
/* ---------- texturas procedurales (madera, cuero, papel, yeso, grano) ---------- */
function tnoise(seed){const r=rng(seed),V=new Float32Array(65536);for(let i=0;i<65536;i++)V[i]=r();const fd=t=>t*t*(3-2*t);
 return(x,y,px,py)=>{const xi=Math.floor(x),yi=Math.floor(y),u=fd(x-xi),v=fd(y-yi),X0=((xi%px)+px)%px,Y0=((yi%py)+py)%py,X1=(X0+1)%px,Y1=(Y0+1)%py;
  const a=V[(X0*977+Y0*131)&65535],b=V[(X1*977+Y0*131)&65535],c=V[(X0*977+Y1*131)&65535],d=V[(X1*977+Y1*131)&65535];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}}
function fbm(n,x,y,cx,cy,oct){let s=0,a=.5,t=0;for(let o=0;o<oct;o++){const m=1<<o;s+=a*n(x*cx*m,y*cy*m,cx*m,cy*m);t+=a;a*=.5}return s/t}
function texCanvas(W,H,fn,jpg){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const p=(j*W+i)*4,o=fn(i/W,j/H,i,j);d[p]=o[0];d[p+1]=o[1];d[p+2]=o[2];d[p+3]=o[3]==null?255:o[3]}
 x.putImageData(im,0,0);const u=c.toDataURL(jpg?'image/jpeg':'image/png',.88);
 try{const bin=atob(u.split(',')[1]),a=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);return URL.createObjectURL(new Blob([a],{type:jpg?'image/jpeg':'image/png'}))}catch(e){return u}}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function woodTex(seed,dark,light,vertical){const n=tnoise(seed),m=tnoise(seed+7);return texCanvas(512,512,(u,v)=>{if(vertical)[u,v]=[v,u];
  const w=fbm(n,u,v,3,8,4),rings=(v*14+w*2.2)%1,line=Math.pow(Math.abs(Math.sin(rings*Math.PI)),6),streak=fbm(m,u,v,2,64,3),fine=fbm(m,u,v,64,256,2);
  let t=.55*line+.35*streak+.25*(fine-.5)+.15*w;t=clamp(t,0,1);const c=mix(dark,light,t);return c},true)}
function leatherTex(){const n=tnoise(41),m=tnoise(43);const h=(u,v)=>fbm(n,u,v,24,24,4)*.7+fbm(m,u,v,90,90,2)*.3;
 return texCanvas(384,384,(u,v)=>{const e=1/384,dx=h(u+e,v)-h(u-e,v),dy=h(u,v+e)-h(u,v-e),l=clamp(.62+(-dx*1.6-dy*2.2)*9,0,1.2),base=mix([62,22,16],[110,44,30],fbm(m,u,v,3,3,3));return[base[0]*l,base[1]*l,base[2]*l]},true)}
function paperTex(){const n=tnoise(51),m=tnoise(53),f=tnoise(55);return texCanvas(512,512,(u,v)=>{const mott=fbm(n,u,v,4,4,4),fib=fbm(m,u,v,180,22,2)*.6+fbm(f,u,v,22,180,2)*.4,spk=fbm(f,u,v,256,256,1);
  const a=clamp((mott-.5)*34+(fib-.5)*18+(spk>.9?16:0)+6,0,30);return[110,80,45,a]},false)}
function plasterTex(){const n=tnoise(61),m=tnoise(63);return texCanvas(384,384,(u,v)=>{const g=128+(fbm(n,u,v,6,6,5)-.5)*120+(fbm(m,u,v,96,96,2)-.5)*70;return[g,g,g]},true)}
function grainTex(){const r=rng(71);return texCanvas(256,256,()=>{const g=r()*255;return[g,g,g,46]},false)}
const TX={};
function buildTextures(){Object.assign(TX,{wood:woodTex(3,[58,32,17],[122,78,44],false),woodL:woodTex(5,[96,62,34],[168,122,78],false),woodV:woodTex(9,[44,26,14],[104,66,38],true),bark:woodTex(13,[30,22,15],[78,60,44],true),leather:leatherTex(),paper:paperTex(),plaster:plasterTex(),grain:grainTex()});
 const rs=document.documentElement.style;rs.setProperty('--grain',`url(${TX.paper})`);rs.setProperty('--t-wood',`url(${TX.wood})`);rs.setProperty('--t-woodv',`url(${TX.woodV})`);rs.setProperty('--t-leather',`url(${TX.leather})`);rs.setProperty('--t-film',`url(${TX.grain})`)}
buildTextures();
let CURP='';
const IMGP=(id,u,w,h,extra='')=>`<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}" ${extra}><image href="${u}" width="${w}" height="${h}" preserveAspectRatio="none"/></pattern>`;
const wood=k=>`url(#${CURP}T${k})`;
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const st=s=>s.map(([o,c,op=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${op}"/>`).join('');
const RG=(id,s,a='')=>`<radialGradient id="${id}" ${a}>${st(s)}</radialGradient>`;
const LG=(id,s,a='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="${id}" ${a}>${st(s)}</linearGradient>`;
const GL=(id,c)=>RG(id,[[0,c,.9],[.35,c,.32],[1,c,0]]);
const wrap=(d,b)=>{const p=CURP;return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${d}${IMGP(p+'Twood',TX.wood,512,512)}${IMGP(p+'TwoodL',TX.woodL,512,512)}${IMGP(p+'TwoodV',TX.woodV,512,512)}${IMGP(p+'Tbark',TX.bark,256,512)}${IMGP(p+'Tleather',TX.leather,192,192)}${IMGP(p+'Tpl',TX.plaster,384,384)}${LG(p+'Tsp',[[0,'#000',.55],[.18,'#000',.1],[.42,'#fff',.16],[.6,'#fff',0],[.85,'#000',.25],[1,'#000',.6]],'x1="0" y1="0" x2="1" y2="0"')}${LG(p+'Tsh',[[0,'#000',.35],[.5,'#000',0],[1,'#000',.45]])}</defs>${b}<rect width="1600" height="900" fill="url(#${p}Tpl)" style="mix-blend-mode:overlay" opacity=".55"/></svg>`};
const f1=n=>n.toFixed(1);
function rainLines(r,n,x0,x1,col='#b8c8e8',op=.35){let s='';for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=r()*900,l=18+r()*16;for(const dy of[0,-900])s+=`<line x1="${f1(x)}" y1="${f1(y+dy)}" x2="${f1(x-5)}" y2="${f1(y+dy+l)}"/>`}return `<g class="rain" stroke="${col}" stroke-opacity="${op}" stroke-width="1.3" stroke-linecap="round">${s}</g>`}
function skyline(r,x0,x1,base,hmin,hmax,fill,lit,pl=.55){let s='',x=x0;while(x<x1){const w=28+r()*54|0,h=hmin+r()*(hmax-hmin)|0,y=base-h;s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;if(lit)for(let k=0;k<Math.floor(h/18);k++)if(r()<pl)s+=`<rect x="${(x+4+r()*(w-10))|0}" y="${(y+6+r()*(h-14))|0}" width="4" height="6" fill="${pick(r,lit)}" opacity="${(.45+r()*.5).toFixed(2)}"/>`;x+=w+2}return s}

function biblioteca(p){const r=rng(7);let b='';const cols=['#6b2d2a','#2f4a3a','#7a5a2a','#3a3550','#8a3b23','#2e3f55','#5a4630','#7d6a4f','#3d2b22','#5e2a3c','#2d4f4b','#8c6a3a'];
 for(let row=0;row<6;row++){const y=150+row*150;let x=0;while(x<1600){const w=12+r()*20|0,h=74+r()*48|0;if(r()<.03){x+=w+8;continue}
  b+=`<rect x="${x}" y="${y-h}" width="${w-1.5}" height="${h}" rx="1.5" fill="${pick(r,cols)}"/><rect x="${x}" y="${y-h}" width="${w-1.5}" height="${h}" rx="1.5" fill="${wood('leather')}" style="mix-blend-mode:overlay" opacity=".7"/><rect x="${x}" y="${y-h}" width="${w-1.5}" height="${h}" rx="1.5" fill="url(#${p}Tsp)"/>`;
  if(r()<.55)b+=`<rect x="${x+1}" y="${y-h+10}" width="${w-3.5}" height="3" fill="#d4ac62" opacity=".5"/>`;
  if(r()<.35)b+=`<rect x="${x+1}" y="${y-18}" width="${w-3.5}" height="2" fill="#d4ac62" opacity=".45"/>`;x+=w}
  b+=`<rect y="${y}" width="1600" height="16" fill="${wood('wood')}"/><rect y="${y}" width="1600" height="3" fill="#80512e"/><rect y="${y+16}" width="1600" height="12" fill="#000" opacity=".35"/>`}
 b+=N(5,i=>`<rect x="${i*400-16}" width="32" height="900" fill="${wood('woodV')}"/><rect x="${i*400-16}" width="32" height="900" fill="url(#${p}w)" opacity=".55"/>`)+`<rect width="1600" height="24" fill="#2a170c"/><rect width="1600" height="900" fill="url(#${p}g)"/>`;
 b+=[[200,330],[1400,330]].map(([x,y])=>`<circle class="glow" cx="${x}" cy="${y}" r="230" fill="url(#${p}l)"/><path d="M${x-26} ${y+18}h52l-10-40h-32z" fill="#2d5a3c"/><rect x="${x-3}" y="${y+18}" width="6" height="34" fill="#b88a45"/>`).join('');
 b+=N(36,()=>`<circle class="mote" cx="${r()*1600|0}" cy="${200+r()*650|0}" r="${f1(1+r()*1.8)}" fill="#ffdca6" style="--dx:${(r()*80-40)|0}px;animation-delay:-${f1(r()*14)}s;animation-duration:${f1(10+r()*10)}s"/>`);
 b+=`<rect y="560" width="1600" height="340" fill="url(#${p}f)"/>`;
 return wrap(LG(p+'w',[[0,'#2a170c'],[.5,'#5a351c'],[1,'#2a170c']],'x1="0" y1="0" x2="1" y2="0"')+RG(p+'g',[[0,'#ffb35c',.38],[.6,'#ff9a40',.1],[1,'#000',.55]],'cx=".5" cy=".38" r=".75"')+GL(p+'l','#ffc779')+LG(p+'f',[[0,'#0b0705',0],[1,'#0b0705',.85]]),`<rect width="1600" height="900" fill="#1e130c"/>`+b)}

function estudio(p){const r=rng(3);let b=`<rect width="1600" height="900" fill="url(#${p}wall)"/>`,clip='';const ww=320,wh=520;
 for(const x of[90,1190]){const y=70;clip+=`<rect x="${x}" y="${y}" width="${ww}" height="${wh}"/>`;b+=`<rect x="${x}" y="${y}" width="${ww}" height="${wh}" fill="url(#${p}sky)"/>`}
 b+=`<circle cx="190" cy="160" r="70" fill="url(#${p}mg)"/><circle cx="190" cy="160" r="24" fill="#f4ecd2"/>`;
 b+=`<g clip-path="url(#${p}c)">${skyline(r,90,410,590,90,300,'#141a2b',['#ffd98a','#ffe9b8'])}${skyline(r,1190,1510,590,90,300,'#141a2b',['#ffd98a','#ffe9b8'])}${rainLines(r,90,90,1510)}</g>`;
 for(const x of[90,1190])b+=`<rect x="${x}" y="70" width="${ww}" height="${wh}" fill="none" stroke="#14151b" stroke-width="16"/><path d="M${x+ww/2} 70v${wh}M${x} ${70+wh/2}h${ww}" stroke="#14151b" stroke-width="9"/><rect x="${x-24}" y="${70+wh}" width="${ww+48}" height="16" fill="#3b3138"/><rect x="${x-70}" y="40" width="52" height="600" fill="#5b3b3b" opacity=".85"/><rect x="${x+ww+18}" y="40" width="52" height="600" fill="#5b3b3b" opacity=".85"/>`;
 b+=`<circle class="glow" cx="1380" cy="440" r="460" fill="url(#${p}l)"/><rect y="640" width="1600" height="260" fill="${wood('woodL')}"/><rect y="640" width="1600" height="260" fill="url(#${p}d)" style="mix-blend-mode:multiply" opacity=".85"/><rect y="640" width="1600" height="7" fill="#8a5a34"/>`;
 b+=`<polygon points="1352,446 1416,426 1580,652 1170,652" fill="url(#${p}cone)"/><ellipse cx="1370" cy="660" rx="240" ry="34" fill="#ffd38a" opacity=".22"/>`;
 b+=`<ellipse cx="1330" cy="648" rx="58" ry="11" fill="#1d1d1f"/><path d="M1330 645L1290 480L1385 425" stroke="#2a2a2c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M1352 416l66-22 18 40-70 16z" fill="#2f4f3d"/><circle cx="1395" cy="440" r="9" fill="#fff4cf"/>`;
 b+=N(4,k=>`<rect x="${140+k*6}" y="${618-k*22}" width="${210-k*16}" height="22" rx="3" fill="${['#7a2e25','#2f4a5a','#8c6a3a','#3e3a5a'][k]}"/>`);
 b+=`<path d="M430 640l12-72h80l12 72z" fill="#8a4b32"/>`+N(9,k=>`<ellipse cx="482" cy="520" rx="13" ry="58" transform="rotate(${-64+k*16} 482 570)" fill="${k%2?'#3f6b3a':'#4f7d45'}"/>`);
 b+=`<rect x="1080" y="590" width="58" height="52" rx="9" fill="#c9543a"/><path d="M1138 602q24 0 24 20t-24 18" stroke="#c9543a" stroke-width="7" fill="none"/>`+N(2,k=>`<path class="steam" style="animation-delay:-${k*2.2}s" d="M${1100+k*16} 580q-10-18 0-34q10-18 0-34" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`);
 b+=`<rect y="700" width="1600" height="200" fill="url(#${p}f)"/>`;
 return wrap(`<clipPath id="${p}c">${clip}</clipPath>`+LG(p+'wall',[[0,'#2b2d38'],[1,'#1b1c24']])+LG(p+'sky',[[0,'#0d1830'],[.7,'#24395a'],[1,'#3b4b6a']])+GL(p+'mg','#cfe0ff')+GL(p+'l','#ffc473')+LG(p+'d',[[0,'#6a4428'],[1,'#2e1c10']])+LG(p+'cone',[[0,'#ffe0a0',.5],[1,'#ffd28a',0]])+LG(p+'f',[[0,'#000',0],[1,'#000',.55]]),b)}

function hoguera(p){const r=rng(5);let b=`<rect width="1600" height="900" fill="url(#${p}sky)"/>`;
 b+=N(160,i=>`<circle ${i%5?'':'class="tw" '}cx="${r()*1600|0}" cy="${r()*560|0}" r="${f1(.6+r()*1.3)}" fill="#fff" opacity="${(.3+r()*.6).toFixed(2)}" style="animation-delay:-${f1(r()*4)}s"/>`);
 b+=`<path d="M0 640L180 560L360 610L560 520L760 600L980 540L1200 610L1400 550L1600 600V900H0Z" fill="#0f1224"/>`;
 for(const [fill,base,hm] of[['#0c1020',700,200],['#070a12',730,260]]){let x=-20;while(x<1640){const h=110+r()*hm,w=40+r()*40;b+=`<polygon points="${f1(x)},${f1(base-h)} ${f1(x-w/2)},${base} ${f1(x+w/2)},${base}" fill="${fill}"/>`;x+=22+r()*36}}
 b+=`<rect y="720" width="1600" height="180" fill="url(#${p}gr)"/><circle class="glow" cx="1240" cy="770" r="520" fill="url(#${p}fg)"/><ellipse cx="1240" cy="812" rx="320" ry="62" fill="#ff9a4a" opacity=".22"/>`;
 b+=N(9,k=>{const a=k/9*Math.PI*2;return `<ellipse cx="${f1(1240+Math.cos(a)*120)}" cy="${f1(812+Math.sin(a)*26)}" rx="24" ry="14" fill="#3a3330"/>`});
 b+=`<rect x="1168" y="786" width="150" height="24" rx="11" fill="${wood('bark')}" transform="rotate(-12 1243 798)"/><rect x="1168" y="786" width="150" height="24" rx="11" fill="${wood('bark')}" transform="rotate(14 1243 798)"/>`;
 b+=`<path class="flame" d="M1240 590C1296 672 1316 724 1292 800L1188 800C1166 724 1192 672 1240 590Z" fill="#ff5a1a"/><path class="flame" style="animation-delay:-.3s" d="M1246 640C1282 694 1292 740 1276 800L1206 800C1194 740 1214 694 1246 640Z" fill="#ff9a2a"/><path class="flame" style="animation-delay:-.55s" d="M1240 698C1262 730 1266 764 1258 800L1222 800C1216 764 1222 730 1240 698Z" fill="#ffe08a"/>`;
 b+=N(26,()=>`<circle class="spark" cx="${1240+(r()*80-40)|0}" cy="${760+r()*30|0}" r="${f1(1.4+r()*1.8)}" fill="#ffc070" style="--dx:${(r()*120-60)|0}px;animation-delay:-${f1(r()*4)}s;animation-duration:${f1(2.4+r()*2.2)}s"/>`);
 b+=`<ellipse cx="300" cy="840" rx="200" ry="40" fill="#24150c"/><ellipse cx="480" cy="836" rx="24" ry="40" fill="#5a3a22"/><ellipse cx="480" cy="836" rx="14" ry="26" fill="#7a5232"/>`;
 return wrap(LG(p+'sky',[[0,'#050817'],[.55,'#151735'],[.82,'#3a2318'],[1,'#3a2318']])+LG(p+'gr',[[0,'#140d0a'],[1,'#080504']])+RG(p+'fg',[[0,'#ff8a3a',.6],[.4,'#ff6a20',.18],[1,'#ff6a20',0]]),b)}

function vinilo(p){const r=rng(9);let b=`<rect width="1600" height="900" fill="url(#${p}wall)"/><rect width="1600" height="900" fill="url(#${p}st)"/><circle class="glow" cx="280" cy="250" r="520" fill="url(#${p}l)"/>`;
 const covers=[['#d9643a','#f2c14e'],['#2f5d62','#e8d8b0'],['#6a3d7a','#ffb38a'],['#1f2a44','#e86a5a']];
 b+=covers.map(([a,c],k)=>{const x=1040+k*134,y=100+(k%2)*24;return `<rect x="${x-3}" y="${y-3}" width="126" height="126" fill="#1b0f08"/><rect x="${x}" y="${y}" width="120" height="120" fill="${a}"/>`+(k%2?`<circle cx="${x+60}" cy="${y+60}" r="34" fill="${c}"/><circle cx="${x+60}" cy="${y+60}" r="10" fill="${a}"/>`:N(4,j=>`<rect x="${x}" y="${y+18+j*24}" width="120" height="10" fill="${c}" opacity="${1-j*.2}"/>`))}).join('');
 b+=`<rect x="1040" y="380" width="520" height="14" fill="${wood('wood')}"/>`+N(26,k=>`<rect x="${1050+k*19}" y="${270+r()*12|0}" width="15" height="${110-r()*12|0}" fill="${pick(r,['#c8553d','#2f5d62','#e8c06a','#3b3550','#1b1b1b','#8a3b23','#d9a05a'])}"/>`);
 b+=`<rect y="660" width="1600" height="240" fill="${wood('wood')}"/><rect y="660" width="1600" height="240" fill="url(#${p}sb)" style="mix-blend-mode:multiply" opacity=".8"/><rect y="660" width="1600" height="9" fill="#7a4a28"/><path d="M400 700v190M800 700v190M1200 700v190" stroke="#1a0d06" stroke-width="3"/>`;
 b+=`<rect x="110" y="430" width="490" height="232" rx="14" fill="${wood('woodL')}"/><rect x="110" y="430" width="490" height="232" rx="14" fill="url(#${p}tt)" style="mix-blend-mode:multiply" opacity=".6"/><rect x="110" y="650" width="490" height="12" fill="#2b170c"/><circle cx="330" cy="545" r="108" fill="#0d0d0d"/>`;
 b+=`<g class="spin" style="transform-origin:330px 545px"><circle cx="330" cy="545" r="102" fill="#101010"/>`+N(7,k=>`<circle cx="330" cy="545" r="${94-k*8}" fill="none" stroke="#262626" stroke-width="1"/>`)+`<path d="M330 545L404 474A102 102 0 0 1 430 520Z" fill="#fff" opacity=".07"/><circle cx="330" cy="545" r="32" fill="#c8553d"/><rect x="314" y="530" width="32" height="5" fill="#f2c14e"/><circle cx="330" cy="545" r="3.5" fill="#ddd"/></g>`;
 b+=`<circle cx="540" cy="465" r="18" fill="#2a2a2a"/><path d="M540 465L486 556L452 578" stroke="#cfcfcf" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="440" y="570" width="22" height="12" rx="2" fill="#888" transform="rotate(-30 451 576)"/>`;
 b+=`<rect x="640" y="420" width="170" height="242" rx="10" fill="#1d120c"/><circle cx="725" cy="490" r="30" fill="#0f0a07" stroke="#3a2a20" stroke-width="4"/><circle cx="725" cy="590" r="52" fill="#0f0a07" stroke="#3a2a20" stroke-width="5"/><circle cx="725" cy="590" r="16" fill="#2a1d14"/>`;
 b+=`<circle class="glow" cx="1300" cy="520" r="260" fill="url(#${p}l2)"/><path d="M1270 660l10-90h40l10 90z" fill="#2c1a10"/><path d="M1240 580l30-70h60l30 70z" fill="#e8b97a"/>`;
 b+=`<path d="M1440 660l14-70h80l14 70z" fill="#a0583a"/>`+N(8,k=>`<ellipse cx="1494" cy="540" rx="12" ry="56" transform="rotate(${-56+k*16} 1494 590)" fill="${k%2?'#3f6b3a':'#557f45'}"/>`);
 b+=`<rect y="720" width="1600" height="180" fill="url(#${p}f)"/>`;
 return wrap(`<pattern id="${p}st" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="30" height="60" fill="#fff" opacity=".028"/></pattern>`+LG(p+'wall',[[0,'#55301b'],[1,'#2a140b']])+GL(p+'l','#ffb764')+GL(p+'l2','#ffcf8a')+LG(p+'sb',[[0,'#3a2112'],[1,'#1a0d06']])+LG(p+'tt',[[0,'#8a5630'],[1,'#5a341c']])+LG(p+'f',[[0,'#000',0],[1,'#000',.5]]),b)}

function arbol(p){const r=rng(13);let b=`<rect width="1600" height="900" fill="url(#${p}sky)"/><circle cx="1180" cy="560" r="330" fill="url(#${p}sun)"/><circle cx="1180" cy="560" r="70" fill="#fff3d0"/>`;
 b+=N(5,k=>{const a=-2.6+k*.32;return `<polygon points="1180,560 ${f1(1180+Math.cos(a)*1400)},${f1(560+Math.sin(a)*1400)} ${f1(1180+Math.cos(a+.1)*1400)},${f1(560+Math.sin(a+.1)*1400)}" fill="#fff" opacity=".07"/>`});
 b+=`<path d="M0 640Q300 560 600 620T1200 600T1600 610V900H0Z" fill="#d89a62" opacity=".75"/><path d="M0 700Q400 620 800 690T1600 670V900H0Z" fill="#9c8a44"/><path d="M0 770Q500 720 1000 770T1600 760V900H0Z" fill="#6f7a34"/><rect y="800" width="1600" height="100" fill="url(#${p}m)"/>`;
 b+=N(16,()=>`<ellipse cx="${r()*1100|0}" cy="${800+r()*80|0}" rx="${30+r()*50|0}" ry="${6+r()*6|0}" fill="#fff3c4" opacity=".14"/>`);
 b+=`<path d="M140 900C170 760 190 600 172 430C162 340 118 268 40 214L86 186C148 228 200 290 214 362C238 262 320 196 440 160L452 190C344 230 272 300 252 420C238 560 262 760 300 900Z" fill="${wood('bark')}"/><path d="M200 420C300 330 460 280 700 250" stroke="#3a2a1c" stroke-width="16" fill="none" stroke-linecap="round"/>`;
 b+=N(110,()=>{const x=Math.pow(r(),1.25)*1300,y=20+r()*230+x*.05;return `<circle cx="${x|0}" cy="${y|0}" r="${50+r()*80|0}" fill="${pick(r,['#3f5a2a','#4d6b31','#2f4720','#5c7a36'])}" opacity="${(.82+r()*.18).toFixed(2)}"/>`});
 b+=N(40,()=>`<circle cx="${Math.pow(r(),1.3)*1250|0}" cy="${30+r()*230|0}" r="${20+r()*40|0}" fill="#9cb85a" opacity=".35"/>`);
 b+=N(130,()=>{const x=r()*1600,h=14+r()*30;return `<line x1="${f1(x)}" y1="900" x2="${f1(x+(r()*10-5))}" y2="${f1(900-h)}" stroke="#4e5a22" stroke-width="3" stroke-linecap="round" opacity=".75"/>`});
 b+=N(20,()=>`<g transform="translate(${r()*1300|0} ${r()*260|0})"><path class="leaf" d="M0 0q7-9 14 0q-7 9-14 0z" fill="${pick(r,['#c9822e','#9a7a2a','#d9a441','#6f8a35'])}" style="--dx:${(r()*260-60)|0}px;animation-delay:-${f1(r()*14)}s;animation-duration:${f1(10+r()*8)}s"/></g>`);
 return wrap(LG(p+'sky',[[0,'#f0a35c'],[.45,'#ffcf8f'],[.8,'#ffe8c2']])+RG(p+'sun',[[0,'#fff4d6',.9],[.3,'#ffe0a0',.35],[1,'#ffd08a',0]])+LG(p+'m',[[0,'#5f6b2c'],[1,'#3f4a1c']]),b)}

function lofi(p){const r=rng(21);let b=`<rect width="1600" height="900" fill="url(#${p}wall)"/>`;const X=260,Y=60,Wd=1080,Hd=500;
 b+=`<rect x="${X}" y="${Y}" width="${Wd}" height="${Hd}" fill="url(#${p}sky)"/><g clip-path="url(#${p}c)">`+N(40,()=>`<circle cx="${X+r()*Wd|0}" cy="${Y+r()*220|0}" r="${f1(.6+r())}" fill="#fff" opacity=".7"/>`)+`<circle cx="1120" cy="170" r="110" fill="url(#${p}mg)"/><circle cx="1120" cy="170" r="44" fill="#ffe9c7"/>`;
 b+=skyline(r,X,X+Wd,Y+Hd,140,300,'#2a1d4d',null)+skyline(r,X,X+Wd,Y+Hd,60,200,'#150f2b',['#ff9ec7','#ffd48a','#9fd0ff'],.5)+rainLines(r,120,X,X+Wd,'#d8c8ff',.3)+`</g>`;
 b+=`<rect x="${X}" y="${Y}" width="${Wd}" height="${Hd}" fill="none" stroke="#120d22" stroke-width="20"/><path d="M800 ${Y}v${Hd}M${X} 310h${Wd}" stroke="#120d22" stroke-width="11"/><rect x="${X-30}" y="${Y+Hd}" width="${Wd+60}" height="26" fill="#140f24"/>`;
 b+=`<ellipse cx="430" cy="538" rx="56" ry="26" fill="#0b0816"/><circle cx="478" cy="520" r="20" fill="#0b0816"/><polygon points="464,506 470,486 480,504" fill="#0b0816"/><polygon points="482,503 492,485 496,507" fill="#0b0816"/><path d="M378 548q-40 6-30-24" stroke="#0b0816" stroke-width="10" fill="none" stroke-linecap="round"/>`;
 b+=`<path d="M1196 560l10-60h64l10 60z" fill="#c76a8a"/>`+N(7,k=>`<ellipse cx="1238" cy="450" rx="11" ry="48" transform="rotate(${-50+k*16} 1238 498)" fill="${k%2?'#3e7a5a':'#56956c'}"/>`);
 let pts=[];for(let x=0;x<=1600;x+=40)pts.push([x,30+70*Math.abs(Math.sin(Math.PI*x/800))]);
 b+=`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#0e0a1a" stroke-width="2"/>`+pts.filter((_,i)=>i%2).map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]+8}" r="18" fill="${i%2?'#ff9ec7':'#ffd48a'}" opacity=".22"/><circle class="tw" style="animation-delay:-${f1(i*.37)}s" cx="${q[0]}" cy="${q[1]+8}" r="6" fill="${i%2?'#ff9ec7':'#ffd48a'}"/>`).join('');
 b+=`<g class="neon"><path d="M1490 250a60 60 0 1 0 40 104a48 48 0 1 1 -40 -104z" fill="none" stroke="#ff6fb5" stroke-width="14" opacity=".35" filter="url(#${p}bl)"/><path d="M1490 250a60 60 0 1 0 40 104a48 48 0 1 1 -40 -104z" fill="none" stroke="#ffc1e0" stroke-width="4"/></g>`;
 b+=`<rect y="700" width="1600" height="200" fill="#1a1228"/><rect y="700" width="1600" height="6" fill="#3a2a55"/><circle cx="200" cy="820" r="320" fill="url(#${p}pk)"/>`;
 return wrap(`<clipPath id="${p}c"><rect x="${X}" y="${Y}" width="${Wd}" height="${Hd}"/></clipPath><filter id="${p}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>`+LG(p+'wall',[[0,'#2c2044'],[1,'#191230']])+LG(p+'sky',[[0,'#1a1440'],[.6,'#3d2763'],[1,'#b4527f']])+GL(p+'mg','#ffe2c0')+GL(p+'pk','#ff7fb8'),b)}

function cafe(p){const r=rng(17);let b=`<rect width="1600" height="900" fill="url(#${p}wall)"/><rect width="1600" height="900" fill="url(#${p}br)"/>`;
 b+=`<rect x="600" y="70" width="400" height="180" rx="6" fill="#1d2320" stroke="#5a3a22" stroke-width="10"/>`+N(6,k=>`<path d="M640 ${108+k*24}h${120+r()*180|0}" stroke="#e9e4d8" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" stroke-dasharray="${10+r()*20|0} 6"/>`);
 for(const [x0,x1] of[[60,540],[1060,1540]])for(const y of[330,460]){b+=`<rect x="${x0}" y="${y}" width="${x1-x0}" height="10" fill="${wood('wood')}"/>`;let x=x0+14;while(x<x1-40){const w=30+r()*24|0,h=40+r()*40|0;b+=r()<.5?`<rect x="${x}" y="${y-h}" width="${w}" height="${h}" rx="6" fill="${pick(r,['#c98a3a','#8aa05a','#d9b77a','#b0603a'])}" opacity=".7"/><rect x="${x+3}" y="${y-h-8}" width="${w-6}" height="9" rx="2" fill="#3a2414"/>`:`<path d="M${x+w/2-6} ${y-h-26}h12v18q${w/2} 10 ${w/2} 26v${h-18}h-${w+12}v-${h-18}q0-16 ${w/2-6}-26z" fill="${pick(r,['#3d5a3a','#5a2a2a','#2a3d4a'])}" opacity=".85"/>`;x+=w+12}}
 b+=N(38,()=>`<circle class="bok" cx="${r()*1600|0}" cy="${r()*700|0}" r="${10+r()*38|0}" fill="${pick(r,['#ffcf7a','#ffb35c','#ff8f5c','#ffe2a8'])}" opacity="${(.12+r()*.3).toFixed(2)}" filter="url(#${p}bl)" style="--dx:${(r()*60-30)|0}px;animation-delay:-${f1(r()*16)}s"/>`);
 b+=[250,620,980,1350].map((x,k)=>`<g class="swing" style="transform-origin:${x}px 0px;animation-delay:-${k*1.7}s"><line x1="${x}" y1="0" x2="${x}" y2="170" stroke="#140c07" stroke-width="3"/><circle cx="${x}" cy="225" r="170" fill="url(#${p}l)"/><path d="M${x-58} 222Q${x} 150 ${x+58} 222Z" fill="#1d1410"/><circle cx="${x}" cy="224" r="11" fill="#fff0c4"/></g>`).join('');
 b+=`<rect y="700" width="1600" height="200" fill="${wood('wood')}"/><rect y="700" width="1600" height="200" fill="url(#${p}ct)" style="mix-blend-mode:multiply" opacity=".75"/><rect y="700" width="1600" height="10" fill="#7a4e2c"/>`;
 b+=`<ellipse cx="1300" cy="702" rx="74" ry="13" fill="#e9e2d6"/><path d="M1250 640h100v22q0 40-50 40t-50-40z" fill="#f3ede3"/><path d="M1350 650q30 0 28 22t-30 14" stroke="#f3ede3" stroke-width="8" fill="none"/><ellipse cx="1300" cy="641" rx="50" ry="8" fill="#5a3320"/>`+N(3,k=>`<path class="steam" style="animation-delay:-${f1(k*1.5)}s" d="M${1282+k*16} 626q-12-20 0-40q12-20 0-40" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`);
 b+=`<path d="M200 700q0-60 60-60h40q60 0 60 60z" fill="#e0b36a"/><path d="M215 690q45-40 130 0" stroke="#b5803a" stroke-width="5" fill="none"/>`;
 return wrap(`<filter id="${p}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter><pattern id="${p}br" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="76" height="17" fill="#ffd2a0" opacity=".04"/><rect x="40" y="20" width="76" height="17" fill="#ffd2a0" opacity=".04"/><rect x="-40" y="20" width="76" height="17" fill="#ffd2a0" opacity=".04"/></pattern>`+LG(p+'wall',[[0,'#40271a'],[1,'#21130c']])+GL(p+'l','#ffc779')+LG(p+'ct',[[0,'#3a2414'],[1,'#1a0e07']]),b)}

function noche(p){const r=rng(29);let b=`<rect width="1600" height="900" fill="url(#${p}sky)"/><ellipse cx="800" cy="300" rx="900" ry="110" transform="rotate(-18 800 300)" fill="#a9b8ff" opacity=".1" filter="url(#${p}bl)"/>`;
 b+=N(280,i=>`<circle ${i%6?'':'class="tw" '}cx="${r()*1600|0}" cy="${r()*700|0}" r="${f1(.5+r()*1.4)}" fill="${pick(r,['#fff','#ffe9c4','#cfe0ff'])}" opacity="${(.3+r()*.7).toFixed(2)}" style="animation-delay:-${f1(r()*4)}s"/>`);
 b+=`<g transform="translate(1250 140)"><line class="shoot" x1="0" y1="0" x2="130" y2="-56" stroke="url(#${p}ss)" stroke-width="2.5" stroke-linecap="round"/></g>`;
 b+=`<path d="M0 720Q300 640 600 700T1200 680T1600 700V900H0Z" fill="#0a1124"/><path d="M0 780Q400 730 800 780T1600 770V900H0Z" fill="#050913"/>`;
 let x=900;while(x<1640){const h=60+r()*120,w=30+r()*24;b+=`<polygon points="${f1(x)},${f1(770-h)} ${f1(x-w/2)},780 ${f1(x+w/2)},780" fill="#04070f"/>`;x+=26+r()*40}
 b+=`<circle class="glow" cx="1270" cy="706" r="140" fill="url(#${p}w)"/><rect x="1200" y="660" width="150" height="90" fill="#070a13"/><polygon points="1188,662 1275,604 1362,662" fill="#070a13"/><rect x="1252" y="682" width="32" height="28" fill="#ffc76b"/><path d="M1268 682v28M1252 696h32" stroke="#070a13" stroke-width="3"/>`;
 b+=N(14,()=>`<circle class="ff" cx="${200+r()*1200|0}" cy="${720+r()*120|0}" r="2.2" fill="#e8ff9a" style="--dx:${(r()*60-30)|0}px;animation-delay:-${f1(r()*7)}s"/>`);
 return wrap(`<filter id="${p}bl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>`+LG(p+'sky',[[0,'#03060f'],[.6,'#0a1430'],[1,'#1d2c57']])+LG(p+'ss',[[0,'#fff',1],[1,'#fff',0]],'x1="0" y1="0" x2="1" y2="0"')+GL(p+'w','#ffb85a'),b)}

const SCENES={
 biblioteca:{n:'La biblioteca',acc:'#e9b866',m:'clasica',a:'biblioteca',f:biblioteca},
 estudio:{n:'Sala de estudio',acc:'#f2c879',m:'clasica',a:'lluvia',f:estudio,ui:'rgba(20,22,30,.62)'},
 hoguera:{n:'Junto a la hoguera',acc:'#ff9a4a',m:'ambiental',a:'hoguera',f:hoguera,ui:'rgba(16,12,18,.6)'},
 vinilo:{n:'Tarde de vinilo',acc:'#f0a45e',m:'jazz',a:'vinilo',f:vinilo},
 arbol:{n:'Bajo el árbol',acc:'#f3c15e',m:'ambiental',a:'bosque',f:arbol,ui:'rgba(46,32,14,.55)'},
 lofi:{n:'Lofi room',acc:'#ff8fc4',m:'lofi',a:'lluvia',f:lofi,ui:'rgba(30,20,48,.62)'},
 cafe:{n:'Café bar',acc:'#f2b46a',m:'jazz',a:'cafe',f:cafe},
 noche:{n:'Noche estrellada',acc:'#a9c1ff',m:'ambiental',a:'noche',f:noche,ui:'rgba(10,16,34,.62)'},
 propio:{n:'Tu propio fondo',acc:'#e9b866',f:()=>''}};
let scN=0;
const PH={},BG={url:null,type:null};
function photoFor(k){if(PH[k]!==undefined)return PH[k];PH[k]=null;if(!/^https?:/.test(location.protocol)){PH[k]=false;return false}const ex=['jpg','webp','png'];let i=0;
 const tryN=()=>{if(i>=ex.length){PH[k]=false;return}const u=`fondos/${k}.${ex[i++]}`,im=new Image();im.onload=()=>{PH[k]=u;if(S.scene===k)paintScene(k)};im.onerror=tryN;im.src=u};tryN();return null}
const mk=(k,p)=>{CURP=p;return SCENES[k].f(p)};
function paintScene(k,instant){const sc=SCENES[k]||SCENES.biblioteca,host=$('#scene'),el=document.createElement('div');el.className='layer';
 const ph=k==='propio'?(BG.url?BG:null):(photoFor(k)?{url:PH[k],type:'image'}:null);
 if(ph){el.classList.add('photo');el.innerHTML=ph.type==='video'?`<video src="${ph.url}" autoplay muted loop playsinline></video>`:`<img src="${ph.url}" alt="">`;const v=el.querySelector('video');if(v){v.muted=true;v.play().catch(()=>{})}}
 else el.innerHTML=mk(k==='propio'?'biblioteca':k,'s'+(++scN)+'_');el.style.opacity=instant?'1':'0';host.append(el);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.opacity='1'}));const old=[...host.children].filter(x=>x!==el);setTimeout(()=>old.forEach(o=>o.remove()),1100);
 const rs=document.documentElement.style;rs.setProperty('--acc',sc.acc);rs.setProperty('--ui',sc.ui||'rgba(24,17,12,.62)')}
function setScene(k){if(k==='propio'&&!BG.url){$('#bgIn').click();return}S.scene=k;paintScene(k);if(S.follow&&k!=='propio'){S.music=SCENES[k].m;S.amb=SCENES[k].a;applySound();renderMix()}saveS();renderScenes()}
let scBuilt=false;
function renderScenes(){const box=$('#scList');if(!scBuilt){box.innerHTML=Object.entries(SCENES).map(([k,s])=>`<button class="scn" data-s="${k}" aria-pressed="false">${k==='propio'?(BG.url?(BG.type==='video'?`<video src="${BG.url}" muted playsinline></video>`:`<img src="${BG.url}" alt="">`):'<i class="bgph">+ Foto o vídeo</i>'):mk(k,'t'+k+'_')}<span>${esc(s.n)}</span></button>`).join('');scBuilt=true}
 box.querySelectorAll('.scn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===S.scene))}

