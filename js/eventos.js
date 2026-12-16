/* Sala de lectura · eventos de los controles */
/* ---------- eventos ---------- */
let idleT;function poke(){document.body.classList.remove('idle');clearTimeout(idleT);if(S.auto)idleT=setTimeout(()=>{if(!anyOpen()&&!document.querySelector('.bar:hover,.bar:focus-within'))document.body.classList.add('idle')},3500)}
['mousemove','keydown','touchstart','wheel'].forEach(ev=>addEventListener(ev,poke,{passive:true}));
for(const b of Object.keys(PANELS))$('#'+b).addEventListener('click',()=>openPanel(PANELS[b]));
$$('[data-close]').forEach(b=>b.addEventListener('click',closePanels));
$('#file').addEventListener('change',e=>{importFiles(e.target.files);e.target.value=''});
$$('label[role=button]').forEach(l=>l.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#'+l.htmlFor).click()}}));
$('#shelfList').addEventListener('click',async e=>{const del=e.target.closest('[data-del]'),bk=e.target.closest('[data-id]');
 if(del){const id=del.dataset.del,rec=(await DB.all()).find(r=>r.id===id);if(!rec)return;if(await ask(`¿Quitar «${cleanName(rec.name)}» de tu estantería? Se borrará de este navegador.`)){await DB.del(id);if(D&&D.id===id){D.id='';await openId('welcome')}renderShelf();toast('Libro quitado de la estantería')}return}
 if(bk)openId(bk.dataset.id)});
$('#tocList').addEventListener('click',e=>{const b=e.target.closest('[data-ti]');if(b){gotoItem($('#tocList')._items[+b.dataset.ti]);if(innerWidth<700)closePanels()}});
$('#bmList').addEventListener('click',e=>{const b=e.target.closest('[data-bi]');if(b){goFrac(D.bm[+b.dataset.bi]);if(innerWidth<700)closePanels()}});
$('#scList').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b)setScene(b.dataset.s)});
$('#mChips').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;S.music=b.dataset.m;saveS();renderMix();if(S.music==='propia'&&!AU.list.length){$('#aud').click()}if(!AU.on&&S.music!=='ninguna')soundOn(true);else applySound()});
$('#aChips').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;S.amb=b.dataset.a;saveS();renderMix();if(!AU.on&&S.amb!=='ninguno')soundOn(true);else applySound()});
$('#aud').addEventListener('change',e=>{const fs=[...e.target.files];if(!fs.length)return;AU.list.forEach(x=>URL.revokeObjectURL(x.url));AU.list=fs.map(f=>({name:f.name,url:URL.createObjectURL(f)}));AU.idx=0;if(AU.el)AU.el.dataset.i='';S.music='propia';saveS();renderMix();ownName();if(!AU.on)soundOn(true);else{applySound();ownPlay()}e.target.value=''});
$('#bSnd').addEventListener('click',()=>soundOn(!AU.on));$('#bSnd2').addEventListener('click',()=>soundOn(!AU.on));
$('#mv').addEventListener('input',e=>{S.mv=+e.target.value;if(AU.ctx)AU.mus.gain.setTargetAtTime(S.mv,AU.ctx.currentTime,.05);saveS()});
$('#av').addEventListener('input',e=>{S.av=+e.target.value;if(AU.ctx)AU.amb.gain.setTargetAtTime(S.av,AU.ctx.currentTime,.05);saveS()});
$('#follow').addEventListener('change',e=>{S.follow=e.target.checked;saveS()});$('#flip').addEventListener('change',e=>{S.flip=e.target.checked;saveS()});
$('#papers').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){S.paper=b.dataset.p;applyLook();saveS()}});
$('#fonts').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){S.font=b.dataset.f;applyLook();saveS();relayout();if(document.fonts)document.fonts.load(`16px '${S.font}'`).then(relayout)}});
$('#fs').addEventListener('input',e=>{S.fs=+e.target.value;saveS();relayout()});
$('#lh').addEventListener('input',e=>{S.lh=+e.target.value;applyLook();saveS();relayout()});
$('#jus').addEventListener('change',e=>{S.jus=e.target.checked;applyLook();saveS();relayout()});
$('#warmR').addEventListener('input',e=>{S.warm=+e.target.value;applyLook();saveS()});
$('#light').addEventListener('input',e=>{S.light=+e.target.value;applyLook();saveS()});
$('#vigR').addEventListener('input',e=>{S.vig=+e.target.value;applyLook();saveS()});
$('#dofR').addEventListener('input',e=>{S.dof=+e.target.value;applyLook();saveS()});
$('#filmR').addEventListener('input',e=>{S.film=+e.target.value;applyLook();saveS()});
$('#auto').addEventListener('change',e=>{S.auto=e.target.checked;saveS();poke()});
$('#tPre').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;T.work=+b.dataset.w;T.brk=+b.dataset.b;T.run=false;T.phase='foco';T.left=T.work*60;tRender()});
$('#tGo').addEventListener('click',()=>{if(T.run){T.left=Math.max(0,(T.end-Date.now())/1000);T.run=false}else{T.end=Date.now()+T.left*1000;T.run=true}tRender()});
$('#tReset').addEventListener('click',()=>{T.run=false;T.phase='foco';T.left=T.work*60;tRender()});
$('#bPrev').addEventListener('click',prev);$('#bNext').addEventListener('click',next);
$('#prog').addEventListener('input',e=>go(+e.target.value,true));
$('#pIn').addEventListener('change',e=>{if(!D)return;const n=parseFloat(e.target.value);if(isNaN(n)){updUI();return}if(S.mode==='scroll'&&D.kind==='flow')goFrac(clamp(n,0,100)/100);else go(n-1)});
$('#pIn').addEventListener('focus',e=>e.target.select());
$('#zIn').addEventListener('click',()=>setZoom(S.zoom*1.15));$('#zOut').addEventListener('click',()=>setZoom(S.zoom/1.15));$('#zVal').addEventListener('click',()=>setZoom(1));$('#zFit').addEventListener('click',fitWidth);
$('#mode').addEventListener('change',e=>{S.mode=e.target.value;saveS();layout();stage.scrollTop=S.mode==='scroll'?stage.scrollTop:0;e.target.blur()});
$('#bMark').addEventListener('click',toggleMark);
function fullscreen(){const d=document;if(d.fullscreenElement)d.exitFullscreen().catch(()=>{});else if(d.documentElement.requestFullscreen)d.documentElement.requestFullscreen().catch(()=>toast('La pantalla completa no está disponible aquí.'));else toast('La pantalla completa no está disponible aquí.')}
$('#bFull').addEventListener('click',fullscreen);
book.addEventListener('click',e=>{if(anyOpen()){closePanels();return}const a=e.target.closest('a[href^="#"]');
 if(a){e.preventDefault();let id=a.getAttribute('href').slice(1);try{id=decodeURIComponent(id)}catch(_){}const t=id&&flow.querySelector('#'+CSS.escape(id));if(t&&GM.step)go(Math.floor(t.offsetLeft/GM.step));return}
 if(e.target.closest('a')||String(getSelection())||S.zoom>1.05)return;const r=book.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;if(x<.28)prev();else if(x>.72)next();else poke()});
stage.addEventListener('click',e=>{if(e.target===stage||e.target.id==='desk')closePanels()});
let sx=null,sy=0;
book.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){sx=e.clientX;sy=e.clientY}});
book.addEventListener('pointerup',e=>{if(sx==null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;if(Math.abs(dx)>60&&Math.abs(dy)<60&&S.zoom<=1.05){dx<0?next():prev()}});
let scrT=0;
stage.addEventListener('scroll',()=>{if(S.mode!=='scroll'||!D||scrT)return;scrT=requestAnimationFrame(()=>{scrT=0;if(D.kind==='flow'){const mx=stage.scrollHeight-stage.clientHeight;D.page=mx>0?Math.round(stage.scrollTop/mx*99):0}
 else{const y=stage.scrollTop+stage.clientHeight*.35-scroller.offsetTop,ch=scroller.children;let i=0;for(;i<ch.length-1;i++)if(ch[i].offsetTop+ch[i].offsetHeight>y)break;D.page=i}updUI();saveProg()})},{passive:true});
addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea')||$('#dlg').classList.contains('on'))return;const k=e.key,sc=S.mode==='scroll';
 if(k==='Escape'){closePanels();return}if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(!sc&&(k==='ArrowRight'||k==='PageDown'||(k===' '&&!e.shiftKey))){e.preventDefault();next()}
 else if(!sc&&(k==='ArrowLeft'||k==='PageUp'||(k===' '&&e.shiftKey))){e.preventDefault();prev()}
 else if(!sc&&k==='Home'){go(0)}else if(!sc&&k==='End'){go(D?D.total-1:0)}
 else if(k==='+'||k==='='){setZoom(S.zoom*1.15)}else if(k==='-'||k==='_'){setZoom(S.zoom/1.15)}else if(k==='0'){setZoom(1)}
 else if(k==='m'||k==='M'){soundOn(!AU.on)}else if(k==='f'||k==='F'){fullscreen()}});
addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();setZoom(S.zoom*(e.deltaY<0?1.08:1/1.08))}},{passive:false});
addEventListener('resize',relayout);
let dragN=0;const hasFiles=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
addEventListener('dragenter',e=>{if(!hasFiles(e))return;dragN++;document.body.classList.add('drag')});
addEventListener('dragover',e=>{if(hasFiles(e))e.preventDefault()});
addEventListener('dragleave',()=>{if(--dragN<=0){dragN=0;document.body.classList.remove('drag')}});
addEventListener('drop',e=>{if(!hasFiles(e))return;e.preventDefault();dragN=0;document.body.classList.remove('drag');importFiles(e.dataTransfer.files)});

async function setBg(file){if(!file)return;const type=file.type.startsWith('video')?'video':'image';if(!/^(image|video)\//.test(file.type)){toast('Elige una foto o un vídeo.');return}
 if(BG.url)URL.revokeObjectURL(BG.url);BG.url=URL.createObjectURL(file);BG.type=type;scBuilt=false;
 try{await DB.put({id:'__bg',name:file.name,type:file.type,buf:await file.arrayBuffer()})}catch(e){}
 S.scene='propio';saveS();paintScene('propio');renderScenes();toast('Fondo propio aplicado. Ajusta el desenfoque en «Lectura y luz».')}
$('#bgIn').addEventListener('change',e=>{setBg(e.target.files[0]);e.target.value=''});
