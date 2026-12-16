/* Sala de lectura · base de datos local (IndexedDB) */
/* ---------- base de datos local ---------- */
const DB={d:null,p:null,mem:new Map(),
 open(){return this.p||(this.p=new Promise(res=>{try{const r=indexedDB.open('sala-lectura',1);r.onupgradeneeded=()=>r.result.createObjectStore('docs',{keyPath:'id'});r.onsuccess=()=>{this.d=r.result;res()};r.onerror=()=>res();r.onblocked=()=>res()}catch(e){res()}}))},
 async tx(mode,fn){await this.open();if(!this.d)return undefined;return new Promise(res=>{try{const t=this.d.transaction('docs',mode),q=fn(t.objectStore('docs'));t.oncomplete=()=>res(q&&q.result);t.onerror=t.onabort=()=>res(undefined)}catch(e){res(undefined)}})},
 async put(r){await this.open();if(!this.d){this.mem.set(r.id,r);return}await this.tx('readwrite',s=>s.put(r))},
 async get(id){await this.open();return this.d?await this.tx('readonly',s=>s.get(id)):this.mem.get(id)},
 async all(){await this.open();return(this.d?await this.tx('readonly',s=>s.getAll()):[...this.mem.values()])||[]},
 async del(id){await this.open();if(!this.d){this.mem.delete(id);return}await this.tx('readwrite',s=>s.delete(id))},
 async patch(id,o){const r=await this.get(id);if(r){Object.assign(r,o);await this.put(r)}}};

