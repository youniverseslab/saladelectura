/* Sala de lectura · arranque (se carga el último para que todo esté definido) */
setInterval(()=>{if(!T.run)return;if(Date.now()>=T.end){T.phase=T.phase==='foco'?'pausa':'foco';if(T.phase==='pausa')T.done++;T.end=Date.now()+(T.phase==='foco'?T.work:T.brk)*60000;chime();toast(T.phase==='pausa'?'¡Buen trabajo! Toca descansar unos minutos.':'Pausa terminada. De vuelta a la lectura.')}tRender()},500);
/* ---------- inicio ---------- */
if(!SCENES[S.scene])S.scene='biblioteca';
(async()=>{const r=await DB.get('__bg');if(r&&r.buf){BG.url=URL.createObjectURL(new Blob([r.buf],{type:r.type}));BG.type=String(r.type).startsWith('video')?'video':'image';scBuilt=false;if(S.scene==='propio')paintScene('propio',true)}else if(S.scene==='propio'){S.scene='biblioteca';paintScene('biblioteca',true)}})();
paintScene(S.scene==='propio'?'biblioteca':S.scene,true);applyLook();syncInputs();renderMix();tRender();poke();
(async()=>{const last=ls.get('sala.last');if(last&&last!=='welcome'){const rec=await DB.get(last);if(rec){D=null;await openId(last);if(D)return}}D=null;openId('welcome')})();
// funcionar sin conexión (solo en la web publicada y fuera de marcos)
if('serviceWorker' in navigator&&location.protocol==='https:'&&window.self===window.top)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
