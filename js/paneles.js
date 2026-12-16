/* Sala de lectura · paneles y ajustes */
/* ---------- paneles y ajustes ---------- */
const PANELS={bShelf:'pShelf',bToc:'pToc',bScene:'pScene',bMix:'pMix',bTimer:'pTimer',bSet:'pSet'};
function openPanel(id){const was=$('#'+id).classList.contains('open');for(const [b,p] of Object.entries(PANELS)){const on=p===id&&!was;$('#'+p).classList.toggle('open',on);$('#'+b).setAttribute('aria-expanded',on)}
 if(!was){if(id==='pShelf')renderShelf();if(id==='pToc')renderToc();if(id==='pScene')renderScenes();if(id==='pMix')renderMix();if(id==='pTimer')tRender()}poke()}
function closePanels(){for(const [b,p] of Object.entries(PANELS)){$('#'+p).classList.remove('open');$('#'+b).setAttribute('aria-expanded','false')}}
const anyOpen=()=>!!document.querySelector('.panel.open');
function applyLook(){const [pa,ink,mu]=PAPERS[S.paper]||PAPERS.crema,rs=document.documentElement.style;rs.setProperty('--paper',pa);rs.setProperty('--ink',ink);rs.setProperty('--muted',mu);
 rs.setProperty('--rf',`'${S.font}',Georgia,serif`);rs.setProperty('--lh',S.lh);setCls('pp-',S.paper);
 rs.setProperty('--dof',S.dof+'px');rs.setProperty('--film',S.film);$('#warm').style.opacity=S.warm*.75;$('#scene').style.filter=`brightness(${S.light})`;$('#vig').style.opacity=S.vig;flow.classList.toggle('j',S.jus);
 $('#papers').innerHTML=Object.entries(PAPERS).map(([k,v])=>`<button data-p="${k}" aria-pressed="${S.paper===k}" aria-label="Papel ${k}" title="${k[0].toUpperCase()+k.slice(1)}" style="background:${v[0]}"></button>`).join('');
 $('#fonts').innerHTML=FONTS.map(([f,n])=>`<button data-f="${esc(f)}" aria-pressed="${S.font===f}" style="font-family:'${f}',serif">${n}</button>`).join('')}
function syncInputs(){$('#fs').value=S.fs;$('#lh').value=S.lh;$('#jus').checked=S.jus;$('#warmR').value=S.warm;$('#light').value=S.light;$('#vigR').value=S.vig;$('#dofR').value=S.dof;$('#filmR').value=S.film;$('#auto').checked=S.auto;$('#mv').value=S.mv;$('#av').value=S.av;$('#follow').checked=S.follow;$('#flip').checked=S.flip;$('#mode').value=S.mode;$('#zVal').textContent=Math.round(S.zoom*100)+' %'}
function setZoom(z){S.zoom=clamp(Math.round(z*100)/100,.5,3);$('#zVal').textContent=Math.round(S.zoom*100)+' %';layout();saveS()}
function fitWidth(){if(!D)return;const [aw]=availWH();if(S.mode==='scroll')setZoom(S.zoom*aw/GM.sw);else setZoom(S.zoom*(aw-(S.mode==='atril'?110:30))/(GM.pw*GM.cols))}
let relT;const relayout=()=>{clearTimeout(relT);relT=setTimeout(layout,120)};

