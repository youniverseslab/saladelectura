/* Sala de lectura · utilidades de interfaz: avisos, espera y preguntas */
/* ---------- utilidades de interfaz ---------- */
const toastEl=$('#toast');let toastT;
function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),3400)}
function busy(on,m){$('#busy').classList.toggle('on',on);if(m)$('#busyT').textContent=m}
function ask(msg){return new Promise(res=>{$('#dlgT').textContent=msg;const d=$('#dlg');d.classList.add('on');const done=v=>{d.classList.remove('on');$('#dlgYes').onclick=$('#dlgNo').onclick=null;res(v)};$('#dlgYes').onclick=()=>done(true);$('#dlgNo').onclick=()=>done(false);$('#dlgNo').focus()})}

