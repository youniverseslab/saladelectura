/* Sala de lectura · lectores de formatos (PDF, EPUB, DOCX, ODT, TXT, Markdown, HTML, RTF, FB2, CBZ, imágenes) */
/* ---------- lectores de formatos ---------- */
const LIBS={pdf:['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js','https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'],jszip:['https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'],mammoth:['https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js']};
const loaded={};
function script(u){return loaded[u]||(loaded[u]=new Promise((res,rej)=>{const s=document.createElement('script');s.src=u;s.onload=res;s.onerror=()=>{delete loaded[u];rej(new Error('No se pudo cargar una librería. ¿Hay conexión a internet?'))};document.head.appendChild(s)}))}
async function need(k){for(const u of LIBS[k])await script(u)}
const extOf=n=>(n.match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();
const IMG=/^(jpe?g|png|gif|webp|avif)$/;
const MIME={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml',bmp:'image/bmp'};
const mime=n=>MIME[extOf(n)]||'application/octet-stream';
const OK=new Set(['pdf','epub','docx','odt','txt','text','md','markdown','html','htm','xhtml','rtf','fb2','cbz','zip','jpg','jpeg','png','gif','webp','avif']);
function decodeT(buf){try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){return new TextDecoder('windows-1252').decode(buf)}}
const imgAspect=u=>new Promise(res=>{const i=new Image();i.onload=()=>res(i.naturalWidth/i.naturalHeight||.7);i.onerror=()=>res(.7);i.src=u});
const BAD='script,style,link,meta,iframe,object,embed,form,input,button,select,textarea,noscript,video,audio,canvas,base,frame,frameset,applet';
function clean(root){root.querySelectorAll(BAD).forEach(e=>e.remove());
 for(const e of [...root.querySelectorAll('*')]){for(const a of [...e.attributes]){const n=a.name.toLowerCase();if(n==='class'){const k=a.value.split(/\s+/).filter(c=>/^(ch|brk|verse)$/.test(c)).join(' ');k?e.setAttribute('class',k):e.removeAttribute('class')}else if(n.startsWith('on')||n==='style'||n==='srcset'||n==='width'||n==='height'||n==='target')e.removeAttribute(a.name);else if((n==='href'||n==='src'||n.endsWith(':href')||n==='action'||n==='formaction')&&/^\s*(javascript|vbscript|data:text)/i.test(a.value))e.removeAttribute(a.name)}
  const tg=e.tagName.toLowerCase();
  if(tg==='a'){const h=e.getAttribute('href')||'';if(/^https?:/i.test(h)){e.setAttribute('target','_blank');e.setAttribute('rel','noopener')}else if(!h.startsWith('#'))e.removeAttribute('href')}
  if(tg==='img'&&!/^(data:image|blob:)/i.test(e.getAttribute('src')||''))e.remove();
  if(tg==='image'&&!/^(data:image|blob:)/i.test(e.getAttribute('href')||e.getAttribute('xlink:href')||''))e.remove()}
 return root}
function flowDoc(html,title){const d=new DOMParser().parseFromString('<div>'+html+'</div>','text/html');const root=clean(d.body.firstElementChild||d.body);const el=document.importNode(root,true);
 if(!el.querySelector('.ch'))[...el.querySelectorAll('h1')].slice(1).forEach(h=>h.classList.add('brk'));
 if(!el.textContent.trim()&&!el.querySelector('img'))throw new Error('El documento parece estar vacío');return{kind:'flow',content:el,title}}
function plain(t){t=t.replace(/\r\n?/g,'\n').replace(/^﻿/,'');const paras=/\n[ \t]*\n/.test(t)?t.split(/\n[ \t]*\n+/).map(p=>p.replace(/\s*\n\s*/g,' ').trim()):t.split('\n').map(s=>s.trim());let first=true;
 return paras.filter(Boolean).map(p=>{const h=p.length<70&&(/^(cap[ií]tulo|chapter|parte|libro|pr[oó]logo|ep[ií]logo|introducci[oó]n)\b/i.test(p)||(/[A-ZÁÉÍÓÚÑ]{3}/.test(p)&&p===p.toUpperCase()));
  if(h){const s=`<h2${first?'':' class="brk"'}>${esc(p)}</h2>`;first=false;return s}return`<p>${esc(p)}</p>`}).join('')}
function md(t){const L=t.replace(/\r\n?/g,'\n').split('\n');let o='',para=[],list=null,code=null,nh=0;
 const inl=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g,'$1<em>$2</em>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2">$1</a>');
 const fp=()=>{if(para.length){o+='<p>'+inl(para.join(' '))+'</p>';para=[]}},fl=()=>{if(list){o+=`<${list.t}>`+list.i.map(x=>'<li>'+inl(x)+'</li>').join('')+`</${list.t}>`;list=null}};
 for(const ln of L){let m;
  if(code!==null){if(/^```/.test(ln)){o+='<pre><code>'+esc(code)+'</code></pre>';code=null}else code+=ln+'\n';continue}
  if(/^```/.test(ln)){fp();fl();code='';continue}
  if(m=/^(#{1,4})\s+(.*)/.exec(ln)){fp();fl();const lv=m[1].length;o+=`<h${lv}${lv===1&&nh++?' class="brk"':''}>${inl(m[2])}</h${lv}>`;continue}
  if(m=/^\s*([-*+]|\d+[.)])\s+(.*)/.exec(ln)){fp();const tp=/\d/.test(m[1])?'ol':'ul';if(!list||list.t!==tp){fl();list={t:tp,i:[]}}list.i.push(m[2]);continue}
  if(m=/^>\s?(.*)/.exec(ln)){fp();fl();o+='<blockquote><p>'+inl(m[1])+'</p></blockquote>';continue}
  if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(ln)){fp();fl();o+='<hr>';continue}
  if(!ln.trim()){fp();fl();continue}
  fl();para.push(ln.trim())}
 fp();fl();if(code!==null)o+='<pre><code>'+esc(code)+'</code></pre>';return o}
function rtf(r){let out='',i=0,depth=0,skip=-1;const dests=/^(fonttbl|colortbl|stylesheet|info|pict|header|footer|headerl|headerr|footerl|footerr|themedata|colorschememapping|latentstyles|datastore|xmlnstbl|listtable|listoverridetable|rsidtbl|generator|object|fldinst)$/;const cp=new TextDecoder('windows-1252');
 while(i<r.length){const c=r[i];
  if(c==='{'){depth++;i++;if(r[i]==='\\'&&r[i+1]==='*'&&skip<0)skip=depth;continue}
  if(c==='}'){if(depth===skip)skip=-1;depth--;i++;continue}
  if(c==='\\'){const m=/^\\([a-z]+)(-?\d+)? ?|^\\'([0-9a-f]{2})|^\\([\s\S])/i.exec(r.slice(i,i+40));if(!m){i++;continue}i+=m[0].length;if(skip>=0)continue;
   if(m[1]){const w=m[1];if(dests.test(w)){skip=depth;continue}if(w==='par'||w==='sect')out+='\n\n';else if(w==='line')out+='\n';else if(w==='tab')out+=' ';else if(w==='u'){out+=String.fromCharCode((+m[2]+65536)%65536);if(r[i]==='?')i++}}
   else if(m[3])out+=cp.decode(new Uint8Array([parseInt(m[3],16)]));else if(m[4]){if('\\{}'.includes(m[4]))out+=m[4];else if(m[4]==='~')out+=' '}continue}
  if(skip<0&&c!=='\r'&&c!=='\n')out+=c;i++}
 return out}
function zfile(z,p){return z.file(p)||z.file(Object.keys(z.files).find(k=>k.toLowerCase()===p.toLowerCase())||'\0')}
function relPath(base,href){href=href.split('#')[0];try{href=decodeURIComponent(href)}catch(e){}const out=[];for(const s of(base+href).split('/')){if(s==='..')out.pop();else if(s&&s!=='.')out.push(s)}return out.join('/')}
const dirOf=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')+1):'';
async function epub(buf,base){await need('jszip');const z=await JSZip.loadAsync(buf);const xp=s=>new DOMParser().parseFromString(s,'application/xml');
 const cf=zfile(z,'META-INF/container.xml');if(!cf)throw new Error('EPUB no válido');const rf=xp(await cf.async('string')).getElementsByTagNameNS('*','rootfile')[0];const opfPath=rf.getAttribute('full-path');const ob=dirOf(opfPath);
 const opf=xp(await zfile(z,opfPath).async('string'));const title=(opf.getElementsByTagNameNS('*','title')[0]||{}).textContent||base;
 const man={};for(const it of opf.getElementsByTagNameNS('*','item'))man[it.getAttribute('id')]=it.getAttribute('href');
 const spine=[...opf.getElementsByTagNameNS('*','itemref')].map(r=>man[r.getAttribute('idref')]).filter(Boolean);
 const root=document.createElement('div');const XL='http://www.w3.org/1999/xlink';
 for(const href of spine){const path=relPath(ob,href),f=zfile(z,path);if(!f)continue;const s=await f.async('string');
  let d=new DOMParser().parseFromString(s,'application/xhtml+xml');if(d.getElementsByTagName('parsererror').length)d=new DOMParser().parseFromString(s,'text/html');
  const body=d.body||d.getElementsByTagName('body')[0];if(!body)continue;
  for(const im of [...body.querySelectorAll('img,image')]){const isI=im.localName==='image';const at=isI?(im.getAttributeNS(XL,'href')||im.getAttribute('href')):im.getAttribute('src');if(!at)continue;const ip=relPath(dirOf(path),at),imf=zfile(z,ip);if(!imf){im.remove();continue}
   const url='data:'+mime(ip)+';base64,'+await imf.async('base64');if(isI){const sv=im.closest('svg'),ni=d.createElementNS('http://www.w3.org/1999/xhtml','img');ni.setAttribute('src',url);ni.setAttribute('alt','');(sv||im).replaceWith(ni)}else im.setAttribute('src',url)}
  clean(body);const sec=document.createElement('section');sec.className='ch';for(const n of [...body.childNodes])sec.appendChild(document.importNode(n,true));if(sec.textContent.trim()||sec.querySelector('img'))root.appendChild(sec)}
 if(!root.childNodes.length)throw new Error('No se encontró texto en el EPUB');return{kind:'flow',content:root,title:title.trim()||base}}
async function odt(buf,base){await need('jszip');const z=await JSZip.loadAsync(buf);const x=new DOMParser().parseFromString(await zfile(z,'content.xml').async('string'),'application/xml');
 const T='urn:oasis:names:tc:opendocument:xmlns:text:1.0';const body=x.getElementsByTagNameNS('urn:oasis:names:tc:opendocument:xmlns:office:1.0','text')[0];let h='';
 const walk=n=>{for(const c of n.children){if(c.namespaceURI===T&&c.localName==='h'){const lv=clamp(+(c.getAttributeNS(T,'outline-level')||1),1,4);h+=`<h${lv}>${esc(c.textContent)}</h${lv}>`}else if(c.namespaceURI===T&&c.localName==='p'){if(c.textContent.trim())h+=`<p>${esc(c.textContent)}</p>`}else if(c.namespaceURI===T&&c.localName==='list'){h+='<ul>'+[...c.children].map(it=>'<li>'+esc(it.textContent)+'</li>').join('')+'</ul>'}else walk(c)}};
 if(body)walk(body);return flowDoc(h,base)}
function fb2(buf,base){const head=new TextDecoder('latin1').decode(buf.slice(0,300));const enc=(head.match(/encoding=["']([^"']+)/i)||[,'utf-8'])[1];let s;try{s=new TextDecoder(enc).decode(buf)}catch(e){s=decodeT(buf)}
 const x=new DOMParser().parseFromString(s,'application/xml');if(x.getElementsByTagName('parsererror').length)return flowDoc(plain(s.replace(/<[^>]+>/g,'\n')),base);
 const bins={};for(const b of x.getElementsByTagName('binary'))bins[b.getAttribute('id')]=`data:${b.getAttribute('content-type')||'image/jpeg'};base64,${b.textContent.replace(/\s+/g,'')}`;
 const title=((x.getElementsByTagName('book-title')[0]||{}).textContent||base).trim();
 const conv=n=>{let o='';for(const c of n.childNodes){if(c.nodeType===3){o+=esc(c.nodeValue);continue}if(c.nodeType!==1)continue;const t=c.localName,I=()=>conv(c);
  switch(t){case'section':o+=`<section class="ch">${I()}</section>`;break;case'title':o+=`<h2>${esc(c.textContent.trim())}</h2>`;break;case'subtitle':o+=`<h3>${I()}</h3>`;break;case'p':o+=`<p>${I()}</p>`;break;case'v':o+=`<p class="verse">${I()}</p>`;break;case'empty-line':o+='<br>';break;case'emphasis':o+=`<em>${I()}</em>`;break;case'strong':o+=`<strong>${I()}</strong>`;break;case'epigraph':case'cite':o+=`<blockquote>${I()}</blockquote>`;break;case'text-author':o+=`<p><em>${I()}</em></p>`;break;
   case'image':{const h=(c.getAttributeNS('http://www.w3.org/1999/xlink','href')||c.getAttribute('l:href')||c.getAttribute('href')||'').replace('#','');if(bins[h])o+=`<img src="${bins[h]}" alt="">`;break}default:o+=I()}}return o};
 const html=[...x.getElementsByTagName('body')].map(conv).join('');return flowDoc(html,title)}
async function parse(buf,e,name){const base=name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim();
 if(e==='pdf'){await need('pdf');const lib=window.pdfjsLib;lib.GlobalWorkerOptions.workerSrc=LIBS.pdf[1];const pdf=await lib.getDocument({data:new Uint8Array(buf.slice(0)),isEvalSupported:false}).promise;const v=(await pdf.getPage(1)).getViewport({scale:1});let title=base;try{const m=await pdf.getMetadata();const t=m&&m.info&&m.info.Title;if(t&&t.trim().length>2&&!/untitled|microsoft word/i.test(t))title=t.trim()}catch(_){}return{kind:'fixed',pdf,n:pdf.numPages,aspect:v.width/v.height,title}}
 if(e==='cbz'||e==='zip'){await need('jszip');const z=await JSZip.loadAsync(buf);const fs=Object.values(z.files).filter(f=>!f.dir&&/\.(jpe?g|png|gif|webp|avif)$/i.test(f.name)&&!/__MACOSX/.test(f.name)).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));if(!fs.length)throw new Error('El archivo no contiene imágenes');const imgs=[];for(const f of fs)imgs.push(URL.createObjectURL(new Blob([await f.async('arraybuffer')],{type:mime(f.name)})));return{kind:'fixed',imgs,n:imgs.length,aspect:await imgAspect(imgs[0]),title:base}}
 if(IMG.test(e)){const u=URL.createObjectURL(new Blob([buf],{type:mime(name)}));return{kind:'fixed',imgs:[u],n:1,aspect:await imgAspect(u),title:base}}
 if(e==='epub')return epub(buf,base);
 if(e==='docx'){await need('mammoth');const r=await window.mammoth.convertToHtml({arrayBuffer:buf});return flowDoc(r.value,base)}
 if(e==='odt')return odt(buf,base);
 if(e==='fb2')return fb2(buf,base);
 const txt=decodeT(buf);
 if(e==='md'||e==='markdown')return flowDoc(md(txt),base);
 if(e==='html'||e==='htm'||e==='xhtml'){const d=new DOMParser().parseFromString(txt,'text/html');return flowDoc(d.body?d.body.innerHTML:'',(d.title||'').trim()||base)}
 if(e==='rtf')return flowDoc(plain(rtf(txt)),base);
 return flowDoc(plain(txt),base)}

