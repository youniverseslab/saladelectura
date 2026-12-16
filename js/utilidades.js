/* Sala de lectura · utilidades y ajustes guardados */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- ajustes ---------- */
const DEF={scene:'biblioteca',mode:'atril',zoom:1,font:'Literata',fs:18,lh:1.6,paper:'crema',jus:true,warm:.3,light:1,vig:.55,dof:2.5,film:.07,auto:true,flip:true,follow:true,music:'clasica',amb:'biblioteca',mv:.6,av:.5};
const S=Object.assign({},DEF,ls.get('sala.s')||{});
const saveS=()=>ls.set('sala.s',S);
const PAPERS={crema:['#f4ecdc','#2b2118','#9a8a72'],blanco:['#fbfaf6','#1d1d1d','#8a8a8a'],sepia:['#ead7b3','#3b2a17','#8f7552'],noche:['#1e1a16','#d8ccb8','#8a7d6a']};
const FONTS=[['Literata','Literata'],['EB Garamond','Garamond'],['Merriweather','Merriweather'],['Atkinson Hyperlegible','Lectura fácil']];

