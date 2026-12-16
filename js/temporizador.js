/* Sala de lectura · temporizador de estudio */
/* ---------- temporizador ---------- */
const T={work:25,brk:5,phase:'foco',run:false,end:0,left:1500,done:0};
function tRender(){const s=Math.max(0,Math.round(T.run?(T.end-Date.now())/1000:T.left)),mm=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 $('#tBig').textContent=mm;$('#tChip').textContent=T.run?mm:'';$('#tPhase').textContent=T.phase==='foco'?'Tiempo de foco':'Pausa: estira las piernas y mira lejos';$('#tGo').textContent=T.run?'Pausar':(T.left<(T.phase==='foco'?T.work:T.brk)*60?'Seguir':'Empezar');
 $('#tDone').textContent=T.done?`Sesiones de foco completadas: ${T.done}`:'';$$('#tPre button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.w===T.work))}

