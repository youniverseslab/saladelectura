/* Sala de lectura · estantería e índice */
/* ---------- estantería e índice ---------- */
const cleanName=n=>n.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim();
function hue(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;return h}
async function renderShelf(){const recs=(await DB.all()).filter(r=>r.id!=='__bg').sort((a,b)=>(b.last||b.added)-(a.last||a.added));const w=ls.get('sala.welcome')||{};
 const cards=[{id:'welcome',name:'Guía de la sala',ext:'guía',f:w.f||0}].concat(recs);
 $('#shelfList').innerHTML=cards.map(r=>{const h=hue(r.name);return`<div class="bkw"><button class="bk${D&&D.id===r.id?' cur':''}" data-id="${esc(r.id)}" style="background:linear-gradient(135deg,hsl(${h} 38% 34%),hsl(${(h+20)%360} 42% 20%))"><b>${esc(cleanName(r.name))}</b><small>${esc(String(r.ext).toUpperCase())} · ${Math.round((r.f||0)*100)} %</small></button>${r.id!=='welcome'?`<button class="ib del" data-del="${esc(r.id)}" aria-label="Quitar «${esc(cleanName(r.name))}»" title="Quitar de la estantería"><svg class="i"><use href="#i-trash"/></svg></button>`:''}</div>`}).join('')}
function renderShelfCur(){$$('#shelfList .bk').forEach(b=>b.classList.toggle('cur',!!D&&b.dataset.id===D.id))}
async function destPage(dest){try{if(typeof dest==='string')dest=await D.pdf.getDestination(dest);if(!dest)return null;const ref=dest[0];return typeof ref==='number'?ref:await D.pdf.getPageIndex(ref)}catch(e){return null}}
async function renderToc(){if(!D)return;const box=$('#tocList'),sf=S.mode==='scroll'&&D.kind==='flow';let items=[];
 if(D.kind==='flow'){items=(D.heads||[]).map(h=>({t:h.t,lv:h.lv,p:h.p,k:h.k}))}
 else if(D.pdf){box.innerHTML='<p class="note">Cargando índice…</p>';const ol=await D.pdf.getOutline().catch(()=>null);
  const walk=async(arr,lv)=>{for(const it of arr||[]){if(items.length>400)return;const p=await destPage(it.dest);items.push({t:it.title,lv,p});if(lv<3&&it.items&&it.items.length)await walk(it.items,lv+1)}};await walk(ol,1)}
 box.innerHTML=items.length?items.map((it,i)=>`<button class="lv${it.lv}" data-ti="${i}"><span>${esc(it.t)}</span>${it.p!=null&&!sf?`<small>${it.p+1}</small>`:''}</button>`).join(''):'<p class="note">Este documento no trae índice. Usa los marcadores para guardar páginas.</p>';
 box._items=items;
 $('#bmList').innerHTML=(D.bm||[]).length?D.bm.map((f,i)=>`<button data-bi="${i}"><span>${sf?Math.round(f*100)+' %':'Página '+(Math.round(f*(D.total-1))+1)}</span><small>${Math.round(f*100)} %</small></button>`).join(''):'<p class="note">Aún no hay marcadores. Pulsa el marcador de la barra inferior para guardar la página actual.</p>'}
function gotoItem(it){if(S.mode==='scroll'&&D.kind==='flow'){const el=scroller.querySelectorAll('h1,h2,h3')[it.k];if(el)stage.scrollTop=scroller.offsetTop+el.offsetTop-30}else if(it.p!=null)go(it.p)}

