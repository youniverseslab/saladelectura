/* Sala de lectura · motor de lectura: páginas, modos y progreso */
/* ---------- motor de lectura ---------- */
const stage=$('#stage'),book=$('#book'),vp=$('#vp'),flow=$('#flow'),scroller=$('#scroller'),hL=$('#sL .fx'),hR=$('#sR .fx');
let D=null,GM={},rTok=0,io=null;
const setCls=(pre,v)=>{const b=document.body.classList;[...b].filter(c=>c.startsWith(pre)).forEach(c=>b.remove(c));if(v)b.add(pre+v)};
function frac(){return D&&D.total>1?D.page/(D.total-1):(D?D.frac||0:0)}
function availWH(){return[innerWidth-(innerWidth<480?20:44),innerHeight-178]}
function layout(){if(!D)return;const m=S.mode;setCls('m-',m);
 if(m==='scroll')return layoutScroll();if(io){io.disconnect();io=null}scroller.replaceChildren();
 const [aw,ah]=availWH(),narrow=innerWidth<820,spread=(m==='atril'||m==='libro')&&!narrow,asp=D.kind==='fixed'?D.aspect:.68,cols=spread?2:1;
 const sm=innerWidth<600,exW=m==='ereader'?50:m==='atril'?(sm?70:110):m==='libro'?30:12,exH=m==='ereader'?90:m==='atril'?90:30;
 let ph=ah-exH,pw=ph*asp;if(pw*cols>aw-exW){pw=(aw-exW)/cols;ph=pw/asp}
 pw=Math.max(140,Math.floor(pw*S.zoom));ph=Math.max(200,Math.floor(ph*S.zoom));GM={pw,ph,cols,spread};
 book.style.setProperty('--pw',pw+'px');book.style.setProperty('--ph',ph+'px');book.style.setProperty('--bw',pw*cols+'px');
 book.classList.toggle('spread',spread);book.classList.toggle('single',!spread);
 if(D.kind==='flow')paginate();else{D.total=D.n;go(D.page,true)}}
function paginate(){const {pw,ph,cols}=GM,f=frac();const pad=Math.round(Math.max(18,pw*.085)),padT=Math.round(Math.max(24,ph*.075)),padB=Math.round(Math.max(32,ph*.085));
 const cw=pw-2*pad,chh=ph-padT-padB,gap=2*pad,vw=cols===2?2*pw-2*pad:cw;
 document.documentElement.style.setProperty('--fsz',(S.fs*S.zoom).toFixed(2)+'px');book.style.setProperty('--chh',chh+'px');
 vp.style.cssText=`left:${pad}px;top:${padT}px;width:${vw}px;height:${chh}px`;
 flow.style.cssText=`height:${chh}px;width:${vw}px;column-width:${cw}px;column-gap:${gap}px;transform:none`;
 GM.step=cw+gap;const tot=Math.max(1,Math.round((flow.scrollWidth+gap)/GM.step));D.total=tot;D.page=Math.round(f*(tot-1));
 D.heads=[...flow.querySelectorAll('h1,h2,h3')].map((h,k)=>({k,t:h.textContent.replace(/\s+/g,' ').trim().slice(0,90),lv:+h.tagName[1],p:Math.floor(h.offsetLeft/GM.step)})).filter(h=>h.t);
 go(D.page,true)}
function layoutScroll(){const f=frac(),[aw]=availWH();if(io){io.disconnect();io=null}scroller.replaceChildren();
 if(D.kind==='flow'){const w=Math.round(Math.min(aw,720)*S.zoom);document.documentElement.style.setProperty('--fsz',(S.fs*S.zoom).toFixed(2)+'px');
  const pap=document.createElement('div');pap.className='spaper txt'+(S.jus?' j':'');pap.style.width=w+'px';pap.append(D.content.cloneNode(true));scroller.append(pap);GM={sw:w};D.total=100;D.page=Math.round(f*99);
  requestAnimationFrame(()=>{stage.scrollTop=f*(stage.scrollHeight-stage.clientHeight);updUI()})}
 else{const w=Math.round(Math.min(aw,900)*S.zoom),h=Math.round(w/D.aspect),doc=D;GM={sw:w};D.total=D.n;
  io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)drawFixed(+e.target.dataset.i,e.target,w,h,()=>S.mode==='scroll'&&D===doc)},{root:stage,rootMargin:'900px 0px'});
  for(let i=0;i<D.n;i++){const d=document.createElement('div');d.className='spage';d.style.width=w+'px';d.style.height=h+'px';d.dataset.i=i;scroller.append(d);io.observe(d)}
  requestAnimationFrame(()=>goScroll(D.page))}
 updUI()}
async function drawFixed(i,holder,w,h,valid){if(i<0||i>=D.n){holder.replaceChildren();holder.dataset.k='';return}
 const key=i+'@'+w+'x'+h+(D.pdf?'p':'i');if(holder.dataset.k===key)return;holder.dataset.k=key;const doc=D;let node;
 try{if(doc.pdf){const page=await doc.pdf.getPage(i+1);if(!valid())return;const v1=page.getViewport({scale:1}),sc=Math.min(w/v1.width,h/v1.height);let dpr=Math.min(2,devicePixelRatio||1);
   if(v1.width*sc*dpr*v1.height*sc*dpr>16e6)dpr=Math.sqrt(16e6/(v1.width*sc*v1.height*sc));const v=page.getViewport({scale:sc*dpr});
   node=document.createElement('canvas');node.width=Math.floor(v.width);node.height=Math.floor(v.height);node.style.width=Math.floor(v.width/dpr)+'px';node.style.height=Math.floor(v.height/dpr)+'px';
   await page.render({canvasContext:node.getContext('2d'),viewport:v}).promise}
  else{node=new Image();node.src=doc.imgs[i];node.alt='';node.style.maxWidth=w+'px';node.style.maxHeight=h+'px'}}
 catch(e){holder.dataset.k='';return}
 if(!valid()||holder.dataset.k!==key)return;holder.replaceChildren(node)}
function renderSpread(){const tok=++rTok,{pw,ph,spread}=GM,ins=(S.mode==='hoja'||S.mode==='ereader')?0:8,valid=()=>tok===rTok;
 drawFixed(D.page,hL,pw-ins,ph-ins,valid);if(spread)drawFixed(D.page+1,hR,pw-ins,ph-ins,valid)}
function go(p,silent){if(!D)return;if(S.mode==='scroll'){D.page=clamp(p|0,0,D.total-1);goScroll(D.page);updUI();saveProg();return}
 p=clamp(p|0,0,D.total-1);if(GM.spread)p-=p%2;const dir=Math.sign(p-D.page);D.page=p;
 if(D.kind==='flow')flow.style.transform=`translateX(${-p*GM.step}px)`;else renderSpread();
 if(dir&&!silent)turnFx(dir);updUI();saveProg()}
function goScroll(p){if(D.kind==='flow'){stage.scrollTop=p/99*(stage.scrollHeight-stage.clientHeight)}else{const el=scroller.children[p];if(el)stage.scrollTop=scroller.offsetTop+el.offsetTop-14}}
const RM=matchMedia('(prefers-reduced-motion: reduce)');
function turnFx(dir){flipSnd();if(RM.matches||!book.animate)return;const t=D.kind==='flow'?[vp]:[hL,hR];t.forEach(el=>el.animate([{opacity:.2,transform:`translateX(${dir*10}px)`},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'}))}
const next=()=>D&&go(D.page+(GM.spread?2:1)),prev=()=>D&&go(D.page-(GM.spread?2:1));
function secAt(p){let s='';if(D.heads)for(const h of D.heads){if(h.p<=p&&h.lv<=2)s=h.t;if(h.p>p)break}return s}
function updUI(){if(!D)return;const sf=S.mode==='scroll'&&D.kind==='flow';
 $('#pIn').value=sf?Math.round(frac()*100)+' %':D.page+1;$('#pTot').textContent=sf?'':'/ '+D.total;
 const pr=$('#prog');pr.max=Math.max(1,D.total-1);pr.value=D.page;
 if(D.kind==='flow'&&S.mode!=='scroll'){const sec=secAt(GM.spread?D.page+1:D.page);$('#fL').textContent=D.page+1;$('#fR').textContent=D.page+2<=D.total?D.page+2:'';$('#hL').textContent=GM.spread?D.title:(sec||D.title);$('#hR').textContent=sec||D.title}
 $('#bMark').setAttribute('aria-pressed',!!bmNear());$('#ttl').textContent=D.title;document.title=D.title+' · Sala de lectura'}
let svT;
function saveProg(){clearTimeout(svT);svT=setTimeout(()=>{if(!D)return;const f=frac();D.frac=f;if(D.id==='welcome')ls.set('sala.welcome',{f,bm:D.bm});else DB.patch(D.id,{f,bm:D.bm,last:Date.now()});ls.set('sala.last',D.id)},600)}
function bmTol(){return .5/Math.max(1,D.total-1)+(GM.spread&&S.mode!=='scroll'?1/Math.max(1,D.total-1):0)}
function bmNear(){if(!D||!D.bm)return null;const f=frac();return D.bm.find(b=>Math.abs(b-f)<=bmTol()+1e-9)}
function toggleMark(){if(!D)return;const n=bmNear();if(n!=null){D.bm=D.bm.filter(b=>b!==n);toast('Marcador quitado')}else{D.bm=[...(D.bm||[]),frac()].sort((a,b)=>a-b);toast('Página marcada. La tienes en el índice.')}updUI();saveProg();if($('#pToc').classList.contains('open'))renderToc()}
function goFrac(f){if(!D)return;go(Math.round(f*(D.total-1)))}

function release(){if(!D)return;try{D.pdf&&D.pdf.destroy()}catch(e){}if(D.imgs)D.imgs.forEach(u=>URL.revokeObjectURL(u));if(io){io.disconnect();io=null}}
function mount(d){release();D=d;D.page=0;D.total=d.kind==='fixed'?d.n:0;if(d.kind==='fixed')D.page=Math.round((d.frac||0)*(d.n-1));
 setCls('is-',d.kind);document.body.classList.toggle('is-pdf',!!d.pdf);hL.replaceChildren();hR.replaceChildren();hL.dataset.k=hR.dataset.k='';
 flow.className='txt'+(S.jus?' j':'');flow.replaceChildren(d.kind==='flow'?d.content.cloneNode(true):'');
 let imT;flow.querySelectorAll('img').forEach(im=>im.addEventListener('load',()=>{clearTimeout(imT);imT=setTimeout(layout,150)}));
 layout();if(document.fonts&&d.kind==='flow')document.fonts.ready.then(()=>{if(D===d)layout()});renderShelfCur()}
async function openId(id){if(D&&D.id===id){closePanels();return}
 if(id==='welcome'){const w=ls.get('sala.welcome')||{};const el=document.createElement('div');el.append($('#welcome').content.cloneNode(true));mount({kind:'flow',content:el,title:'Guía de la sala',id:'welcome',frac:w.f||0,bm:w.bm||[]});ls.set('sala.last','welcome');closePanels();return}
 const rec=await DB.get(id);if(!rec){toast('No encuentro ese libro en la estantería.');return}
 busy(true,'Abriendo «'+cleanName(rec.name)+'»…');
 try{const d=await parse(rec.buf,rec.ext,rec.name);Object.assign(d,{id:rec.id,frac:rec.f||0,bm:rec.bm||[]});mount(d);ls.set('sala.last',id);closePanels();DB.patch(id,{last:Date.now()})}
 catch(e){console.error(e);toast('No he podido abrir este archivo: '+(e&&e.message||'formato dañado'))}
 finally{busy(false)}}
async function importFiles(files){files=[...files];if(!files.length)return;let last=null,bad=[];
 busy(true,files.length>1?`Guardando ${files.length} archivos…`:'Guardando en tu estantería…');
 for(const f of files){const e=extOf(f.name);if(!OK.has(e)){bad.push(f.name);continue}
  try{const buf=await f.arrayBuffer();const rec={id:'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:f.name,ext:e,size:f.size,added:Date.now(),last:Date.now(),buf,f:0,bm:[]};await DB.put(rec);last=rec}catch(err){bad.push(f.name)}}
 busy(false);if(bad.length)toast(`No compatible: ${bad.slice(0,3).join(', ')}${bad.length>3?'…':''}. Prueba a convertirlo a EPUB o PDF.`);
 if(last){D=D&&D.id===last.id?null:D;await openId(last.id)}if($('#pShelf').classList.contains('open'))renderShelf()}

