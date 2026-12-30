{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='vinos-historial-2',store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const lands={'España':'es','México':'mx','Argentina':'ar','Chile':'cl','Colombia':'co','Perú':'pe','Estados Unidos':'us','Francia':'fr','Italia':'it','Portugal':'pt','Alemania':'de','Reino Unido':'gb'};
$('c').innerHTML=Object.keys(lands).map(l=>`<option>${l}</option>`).join('');$('c').value=store.get('vinos-pais','España');if(!$('c').value)$('c').value='España';
$('ex').innerHTML=['Marqués de Riscal Reserva','Viña Ardanza Reserva','Catena Malbec','Casillero del Diablo Cabernet Sauvignon'].map(n=>`<button type="button" data-ex="${esc(n)}">${esc(n)}</button>`).join('');
let hist=store.get(KEY,[]),cur=null,year='',older=false,job=0;
hist=Array.isArray(hist)?hist.filter(x=>x&&typeof x.q==='string'):[];
const say=(t,sub='',btns='')=>{$('status').hidden=!t;$('status').innerHTML=t?`<b>${esc(t)}</b><span>${esc(sub)}</span><div>${btns}</div>`:'';if(t)$('status').scrollIntoView({block:'nearest'})};
// Búsqueda por características
const TYPES=['Tinto','Blanco','Rosado','Espumoso','Dulce','Generoso'],AGING=['Joven','Roble','Crianza','Reserva','Gran Reserva'];
const RED=['Tempranillo','Garnacha','Monastrell','Mencía','Bobal','Graciano','Cariñena','Cabernet Sauvignon','Merlot','Syrah','Pinot Noir','Malbec','Carmenere','Nebbiolo','Sangiovese'],WHITE=['Albariño','Verdejo','Godello','Viura','Garnacha Blanca','Treixadura','Xarel·lo','Macabeo','Palomino','Pedro Ximénez','Moscatel','Chardonnay','Sauvignon Blanc','Riesling','Gewürztraminer'];
const ZONES={'España':['Rioja','Ribera del Duero','Rías Baixas','Rueda','Priorat','Montsant','Penedès','Cava','Bierzo','Toro','Valdeorras','Ribeiro','Ribeira Sacra','Navarra','Somontano','Campo de Borja','Cariñena','Calatayud','Jumilla','Yecla','Alicante','Utiel-Requena','La Mancha','Valdepeñas','Jerez','Montilla-Moriles','Canarias','Mallorca'],'Francia':['Burdeos','Borgoña','Champagne','Ródano','Loira','Alsacia','Provenza'],'Italia':['Toscana','Chianti','Barolo','Prosecco','Sicilia'],'Portugal':['Douro','Alentejo','Vinho Verde','Oporto'],'América':['Mendoza','Valle de Colchagua','Valle de Casablanca','Valle de Guadalupe','Napa Valley']};
const opts=(l,any)=>`<option value="">${any}</option>`+l.map(x=>`<option>${x}</option>`).join(''),group=(n,l)=>`<optgroup label="${n}">${l.map(x=>`<option>${x}</option>`).join('')}</optgroup>`;
$('kt').innerHTML=opts(TYPES,'Cualquiera');$('kc').innerHTML=opts(AGING,'Cualquiera');$('kz').innerHTML=opts([],'Cualquiera')+Object.entries(ZONES).map(([n,l])=>group(n,l)).join('');
function grapes(){const v=$('ku').value,t=$('kt').value;$('ku').innerHTML=opts([],'Cualquiera')+(t!=='Blanco'?group('Tintas',RED):'')+(t!=='Tinto'?group('Blancas',WHITE):'');$('ku').value=v;if($('ku').selectedIndex<0)$('ku').value=''}
grapes();$('kt').addEventListener('change',grapes);
let mode='n';
function setMode(m){mode=m;const t=m==='t';$('tr').hidden=!t;$('lq').hidden=$('ly').hidden=$('ph').hidden=t;$('q').disabled=$('y').disabled=t;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m))}
const listed=(q,y,c,t)=>{hist=[{q,y,c,t,at:Date.now()},...hist.filter(h=>h.q.toLowerCase()!==q.toLowerCase()||!h.t!==!t)].slice(0,12);store.set(KEY,hist)};
function explore(){
 const t={type:$('kt').value,zone:$('kz').value,grape:$('ku').value,aging:$('kc').value,parker:$('kp').value},q=[t.type,t.zone,t.grape,t.aging,t.parker&&'Parker '+t.parker+(t.parker==='100'?'':' o más')].filter(Boolean).join(' · '),c=$('c').value;
 if(!q)return say('Elige al menos una característica','Por ejemplo, el tipo o la zona.');
 job++;$('photo').disabled=false;cur={q,c,t};year='';older=false;say('');listed(q,'',c,t);draw();past();$('res').scrollIntoView({block:'start'})}
function ideas(t,y,c){const words=[t.type&&'vino '+t.type.toLowerCase(),t.grape,t.zone,t.aging].filter(Boolean).join(' '),n=(t.type?'':'vino ')+words+(y?' '+y:''),name=[t.zone,t.grape,t.aging].filter(Boolean).join(' '),p=Number(t.parker),nums=p?Array.from({length:101-p},(_,i)=>p+i):[],no=p?'. Aquí no se aplica la puntuación Parker':'',g='https://www.google.com/search?hl=es&gl='+(lands[c]||'es');return[
 ['Google Shopping','Vinos con precio y tiendas con entrega en '+c,g+'&udm=28&q='+enc(n+(p?` ${p} puntos Parker`:''))],
 p?['Google','Vinos con '+(p<100?p+' puntos Parker o más':'100 puntos Parker'),g+'&q='+enc(`${n} ${p<100?'('+nums.join(' OR ')+')':100} puntos Parker`)]:['Google','Listas y recomendaciones de este tipo de vino',g+'&q='+enc('mejor '+n+' recomendado')],
 ...(name?[['Vivino','Puntuaciones, opiniones y precios'+no,'https://www.vivino.com/search/wines?q='+enc(name+(y?' '+y:''))],['Wine-Searcher','Compara precios de tiendas especializadas'+no,'https://www.wine-searcher.com/find/'+enc(plain(name))+(y?'/'+y:'')]]:[])]}
// Buscar no consulta nada por su cuenta: prepara enlaces a páginas públicas de precios
function find(){
 if(view()==='j'){location.hash='buscar';show()}
 const q=$('q').value.replace(/\s+/g,' ').trim(),y=$('y').value.trim(),c=$('c').value;if(!q)return;setMode('n');
 cur={q,c};year=/^(19|20)\d\d$/.test(y)?y:'';older=false;say('');
 listed(q,year,c);draw();past();$('res').scrollIntoView({block:'start'})}
const enc=t=>encodeURIComponent(t.replace(/[\/\\?#%]+/g,' ').replace(/\s+/g,' ').trim()).replace(/%20/g,'+');
const plain=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function links(q,y,c){const n=q+(y?' '+y:''),g='https://www.google.com/search?hl=es&gl='+(lands[c]||'es');return[
 ['Google Shopping','Precios y tiendas con entrega en '+c,g+'&udm=28&q='+enc('vino '+n)],
 ['Wine-Searcher','Compara precios de tiendas especializadas','https://www.wine-searcher.com/find/'+enc(plain(q))+(y?'/'+y:'')],
 ['Vivino','Puntuaciones, opiniones y precios','https://www.vivino.com/search/wines?q='+enc(n)],
 ['Google','Ficha del vino: bodega, uvas y calidad de la añada',g+'&q='+enc(n+' vino añada ficha de cata')]]}
function draw(){
 $('start').hidden=!!cur;document.body.classList.toggle('has',!!cur);if(!cur)return $('res').innerHTML='';
 const{q,c,t}=cur,now=new Date().getFullYear(),ys=Array.from({length:older?40:12},(_,i)=>String(now-1-i));if(year&&!ys.includes(year))ys.push(year);
 $('res').innerHTML=`<div class="top"><div><h2>${esc(q)}${year?' '+esc(year):''}</h2></div>${t?'':'<button type="button" data-tasted>Anotar como probado</button>'}</div>
 <h3>${t?'Añada (opcional)':'Elige la añada'}</h3><div class="years"><button type="button" data-y="" aria-pressed="${!year}">Todas</button>${ys.sort((a,b)=>b-a).map(v=>`<button type="button" data-y="${v}" aria-pressed="${year===v}">${v}</button>`).join('')}${older?'':'<button type="button" data-old>Más antiguas</button>'}</div>
 <h3>${t?'Ver vinos y precios':'Ver precios y dónde comprarlo'}</h3>
 <ul class="shops">${(t?ideas(t,year,c):links(q,year,c)).map(([n,d,u])=>`<li class="offer"><div><b>${n}</b><small>${esc(d)}</small></div><a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir ${n}">Abrir</a></li>`).join('')}</ul>
 <p class="note">Cada botón abre la búsqueda ya hecha en esa página. ${t?.parker?'Las puntuaciones Parker dependen de lo que publique cada tienda: compruébalas antes de comprar. ':''}${t?'Cuando encuentres uno que te guste, búscalo por nombre para comparar su precio.':'Puede que alguna añada no exista o no esté a la venta.'}</p>`}
function past(){$('past').hidden=!hist.length;$('hist').innerHTML=hist.map((h,i)=>`<li><button type="button" data-h="${i}">${esc(h.q)}<small>${esc([h.y,h.c].filter(Boolean).join(' · '))}</small></button></li>`).join('')}
// Lectura de la etiqueta en el propio dispositivo: la foto no se envía a ningún sitio
const OCR=new URL('./',document.baseURI).href;let engine=null;
const script=u=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=u;e.onload=ok;e.onerror=()=>{e.remove();no(Error('red'))};document.head.append(e)});
const reader=()=>engine??=(async()=>{if(!window.Tesseract)await script(OCR+'tesseract.min.js');const w=await Tesseract.createWorker('spa',1,{workerPath:OCR+'worker.min.js',corePath:OCR.slice(0,-1),langPath:OCR.slice(0,-1),workerBlobURL:false,errorHandler(){}});await w.setParameters({tessedit_pageseg_mode:'11'});return w})().catch(e=>{engine=null;throw e});
async function gray(f){const b=await createImageBitmap(f),k=1500/Math.max(b.width,b.height),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,c.width,c.height);b.close();
 const d=x.getImageData(0,0,c.width,c.height),p=d.data,n=new Uint32Array(256);for(let i=0;i<p.length;i+=4)n[p[i]=Math.round(p[i]*.3+p[i+1]*.59+p[i+2]*.11)]++;
 const at=q=>{let s=0;for(let i=0;i<256;i++)if((s+=n[i])>=q*p.length/4)return i;return 255},lo=at(.02),hi=Math.max(lo+1,at(.98));for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=(p[i]-lo)*255/(hi-lo);x.putImageData(d,0,0);return c}
const DULL=/sulfito|sulphite|\bvol\b|%|\b\d+\s?(cl|ml)\b|embotellad|bottled|producto de|product of|producid|elaborad|consejo regulador|denominaci|calificada|www\.|\.com|registro|\blote\b|alcohol|wine of|vino de españa/i;
function guess(blocks){const l=[];for(const b of blocks||[])for(const p of b.paragraphs)for(const r of p.lines){const ws=r.words.filter(w=>w.confidence>55&&/[\p{L}\d]/u.test(w.text));if(!ws.length)continue;
  const t=ws.map(w=>w.text).join(' ').replace(/[^\p{L}\p{N}'’.&\- ]+/gu,' ').replace(/\s+/g,' ').trim(),hs=ws.map(w=>w.bbox.y1-w.bbox.y0).sort((a,b)=>a-b);l.push({t,h:hs[hs.length>>1],y:r.bbox.y0})}
 const now=new Date().getFullYear(),vint=l.flatMap(x=>(x.t.match(/\b(19|20)\d\d\b/g)||[]).filter(v=>+v>=1950&&+v<now+1).map(v=>({v,h:x.h}))).sort((a,b)=>b.h-a.h)[0]?.v||'';
 const lines=l.map(x=>({...x,t:x.t.replace(/\b(19|20)\d\d\b/g,'').replace(/\s+/g,' ').trim()})).filter(x=>(x.t.match(/\p{L}/gu)||[]).length>=3&&!DULL.test(x.t)).sort((a,b)=>b.h-a.h).slice(0,8);
 const top=lines[0]?.h||0;lines.forEach((x,i)=>x.on=i<3&&x.h>=top*.5||/^(gran |vino )?(reserva|crianza|joven|roble)( especial)?$/i.test(x.t));return{vint,lines:lines.sort((a,b)=>a.y-b.y)}}
let read=[];
const nice=t=>t===t.toUpperCase()?t.toLowerCase().replace(/(^|[\s'’.-])(\p{L})/gu,(m,a,b)=>a+b.toUpperCase()).replace(/ (De|Del|La|Las|Los|Y|El)(?= )/g,m=>m.toLowerCase()):t;
const joined=()=>read.filter(x=>x.on).map(x=>nice(x.t)).join(' ').slice(0,160);
const chips=()=>`<div class="years">${read.map((x,i)=>`<button type="button" data-line="${i}" aria-pressed="${x.on}">${esc(nice(x.t))}</button>`).join('')}</div>`;
async function scan(file){
 const me=++job,j=view()==='j';$('photo').disabled=true;const stop=()=>me!==job;
 say('Leyendo la etiqueta','La primera vez se descarga el lector (unos 6 MB) y tarda un poco más.','<button type="button" data-stop>Cancelar</button>');
 try{let c;try{c=await gray(file)}catch{if(!stop())say('No se pudo abrir esa foto','Prueba con otra en JPG o PNG.');return}
  if(stop())return;
  const w=await reader();if(stop())return;const r=await w.recognize(c,{},{blocks:true,text:false});if(stop())return;
  const g=guess(r.data.blocks);read=g.lines;if(j&&assets&&!pic&&!keep&&!$('tf').hidden)attach(file);
  if(!read.length){scanned={f:file,q:''};return say('No he podido leer la etiqueta','Acércate, con luz y sin reflejos, o escribe el nombre.')}
  const n=joined();$(j?'tn':'q').value=n;if(g.vint||!j)$(j?'ty':'y').value=g.vint;scanned={f:file,q:n};
  say('Comprueba el nombre','Toca las palabras de la etiqueta para añadirlas o quitarlas. También puedes corregirlo a mano.',chips()+(j?'':'<button type="button" class="main" data-find>Ver precios</button><button type="button" data-jot>Anotar como probado</button>'));
 }catch(e){if(!stop())say('No se pudo leer la etiqueta','Comprueba la conexión y vuelve a intentarlo, o escribe el nombre.')}
 finally{if(!stop()){$('photo').disabled=false;$('photo').value=''}}}
$('f').addEventListener('submit',e=>{e.preventDefault();mode==='t'?explore():find()});
$('c').addEventListener('change',()=>{store.set('vinos-pais',$('c').value);if(cur){cur.c=$('c').value;draw()}});
$('photo').addEventListener('change',e=>{const x=e.target.files[0];if(x)scan(x)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;
 if('stop'in s){job++;engine?.then(w=>w.terminate()).catch(()=>{});engine=null;$('photo').disabled=false;$('photo').value='';say('')}
 else if('find'in s)find();
 else if('line'in s){const x=read[s.line],j=view()==='j';x.on=!x.on;b.setAttribute('aria-pressed',x.on);$(j?'tn':'q').value=joined();if(scanned)scanned.q=joined()}
 else if('ex'in s){$('q').value=s.ex;$('y').value='';find()}
 else if('zone'in s){const[z,t,g]=s.zone.split('|');$('kt').value=t;grapes();$('kz').value=z;$('ku').value=g;$('kc').value=$('kp').value='';setMode('t');explore()}
 else if('old'in s){older=true;draw()}
 else if('mode'in s){setMode(s.mode);say('')}
 else if('y'in s){year=s.y;if(!cur.t)$('y').value=s.y;draw()}
 else if('h'in s){const h=hist[s.h];if(lands[h.c])$('c').value=h.c;if(h.t){$('kt').value=h.t.type||'';grapes();$('kz').value=h.t.zone||'';$('ku').value=h.t.grape||'';$('kc').value=h.t.aging||'';$('kp').value=h.t.parker||'';setMode('t');return explore()}$('q').value=h.q;$('y').value=h.y||'';if(lands[h.c])$('c').value=h.c;find()}});
// Vinos probados: un documento por cata en el espacio privado de cada persona
const RO='Con tu permiso actual puedes buscar, pero no guardar vinos. Pide a quien compartió la app que te dé permiso de colaborador.';let ro=false,assets=null,pic=null,keep='',scanned=null,purgeT=0;
const isId=x=>/^[\w-]{8,64}$/.test(x||''),src=id=>window.photoUrl(id);
function pics(){const u=pic?.url||(isId(keep)?src(keep):'');$('pf').hidden=!assets&&!u;$('pv').hidden=$('nopic').hidden=!u;if(u)$('pv').src=u;else $('pv').removeAttribute('src');$('tfl').hidden=!assets;$('tfl').textContent=u?'Cambiar foto':'Añadir foto'}
function drop(){if(pic)URL.revokeObjectURL(pic.url);pic=null}
// Reduce la foto y la vuelve a codificar: ocupa menos y pierde los metadatos (ubicación incluida)
async function shrink(f){const b=await createImageBitmap(f),k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(b.width*k));c.height=Math.max(1,Math.round(b.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);b.close();return new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(Error('jpeg')),'image/jpeg',.85))}
let turn=0;
async function attach(f){if(!f)return;const n=++turn;try{const blob=await shrink(f);if(n!==turn||$('tf').hidden)return;drop();pic={blob,url:URL.createObjectURL(blob),id:''};pics()}catch{if(n===turn)say('No se pudo abrir esa foto','Prueba con otra en JPG o PNG.')}}
async function upload(p){if(p.id)return p.id;const go=()=>assets.upload(p.blob,{type:'image/jpeg'});let u;try{u=await go()}catch(e){if(e?.code!=='store_unavailable')throw e;await new Promise(r=>setTimeout(r,1500));u=await go()}return p.id=u.id}
const erase=id=>isId(id)&&assets?assets.delete(id).catch(()=>{}):Promise.resolve();
// Una nota eliminada queda marcada mientras se puede deshacer; después se borran su foto y la nota
async function purge(t){if(gone?.id===t.id){gone=null;if(document.querySelector('[data-undo]'))say('')}if(t.photo&&!assets)return;try{if(isId(t.photo))await assets.delete(t.photo);await col.doc(t.id).delete()}catch{}}
let tastes=[],loaded=false,col=null,edit=null,gone=null,why='';
$('rate').innerHTML=[1,2,3,4,5].map(n=>`<label><input type="radio" name="tr" id="tr${n}" value="${n}" aria-label="${n} de 5"><span>${n}</span></label>`).join('');
const today=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())};
const day=v=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(v||'');return m?new Date(+m[1],m[2]-1,+m[3]).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}):''};
const view=()=>location.hash==='#probados'?'j':'s';
function show(){const j=view()==='j';$('hj').hidden=$('vj').hidden=!j;$('hs').hidden=$('vs').hidden=$('bg1').hidden=j;$('bg2').hidden=!j;$('n1').toggleAttribute('aria-current',!j);$('n2').toggleAttribute('aria-current',j)}
const draft=()=>({name:$('tn').value,year:$('ty').value,date:$('td').value,rating:Number(document.querySelector('[name=tr]:checked')?.value)||0,place:$('tp').value,notes:$('to').value});
function open(t={},id=null){edit=id;turn++;drop();keep=t.photo||'';$('tn').value=t.name||'';$('ty').value=t.year||'';$('td').value=t.date??today();$('tp').value=t.place||'';$('to').value=t.notes||'';document.querySelectorAll('[name=tr]').forEach(x=>x.checked=+x.value===+t.rating);$('tf').hidden=false;pics();journal()}
function close(){$('tf').hidden=true;$('tf').reset();edit=null;turn++;drop();keep='';journal()}
function note(t,f){location.hash='probados';show();if(ro)return say('No puedes guardar vinos',RO);say('');open(t);if(f&&assets)attach(f);$('tf').scrollIntoView({block:'start'});$(t.name?'to':'tn').focus({preventScroll:true})}
function journal(){
 $('add').hidden=ro;
 $('tools').hidden=!tastes.length;const rs=tastes.filter(t=>t.rating);$('stat').textContent=tastes.length?`${tastes.length} ${tastes.length===1?'vino':'vinos'}${rs.length?`, ${(rs.reduce((a,t)=>a+t.rating,0)/rs.length).toLocaleString('es',{maximumFractionDigits:1})} de media sobre 5`:''}`:'Tu cuaderno de catas, guardado en este dispositivo.';
 const q=$('tq').value.trim().toLocaleLowerCase('es'),by=$('ts').value,recent=(a,b)=>(b.date||'').localeCompare(a.date||'')||(b.at||0)-(a.at||0);
 const l=tastes.filter(t=>!q||[t.name,t.year,t.place,t.notes].join(' ').toLocaleLowerCase('es').includes(q)).sort(by==='n'?(a,b)=>String(a.name).localeCompare(String(b.name),'es'):by==='r'?(a,b)=>(b.rating||0)-(a.rating||0)||recent(a,b):recent);
 $('tl').innerHTML=why?`<li>${esc(why)}</li>`:!loaded?'<li>Cargando tus vinos…</li>':!tastes.length?($('tf').hidden?`<li><h2>${ro?'No puedes guardar vinos':'Aún no has anotado ningún vino'}</h2><p class="sum">${ro?RO:'Pulsa «Añadir vino», o busca uno y elige «Anotar como probado».'}</p></li>`:''):l.map(t=>`<li class="t">${isId(t.photo)?`<button type="button" class="pic" data-big="${esc(t.photo)}" aria-label="Ampliar foto de ${esc(t.name)}"><img src="${esc(src(t.photo))}" alt="" loading="lazy"></button>`:''}<div><div class="score">${t.rating?esc(t.rating)+'<small>/5</small>':'<small>Sin puntuar</small>'}</div><h3>${esc(t.name)}${t.year?' '+esc(t.year):''}</h3><p class="meta">${esc([day(t.date),t.place].filter(Boolean).join(' · '))}</p>${t.notes?`<p>${esc(t.notes)}</p>`:''}<div class="row">${ro?'':`<button type="button" data-edit="${esc(t.id)}">Editar</button>`}<button type="button" data-price="${esc(t.id)}">Ver precios</button>${ro?'':`<button type="button" data-del="${esc(t.id)}">Eliminar</button>`}</div></div></li>`).join('')||'<li class="sum">Ninguna nota coincide con tu búsqueda.</li>'}
const saveErr=e=>say('No se pudo guardar',e?.code==='invalid_argument'?'Es posible que no tengas permiso para guardar. '+RO:e?.code==='quota_exceeded'?'La app no tiene más espacio.':'Puede que no quede espacio en el dispositivo. Lo que has escrito sigue aquí.');
$('tf').addEventListener('submit',async e=>{e.preventDefault();const t=draft();t.name=t.name.trim();if(!t.name)return;if(!col)return say('Tus vinos no están disponibles ahora',why||'Espera unos segundos y vuelve a guardar.');
 const old=tastes.find(x=>x.id===edit),id=edit||crypto.randomUUID();$('tsave').disabled=true;$('tsave').textContent='Guardando…';const was=old?.photo||'',p=pic,k=keep;
 let photo=k;try{if(p)photo=await upload(p)}catch(x){$('tsave').disabled=false;$('tsave').textContent='Guardar';return say('No se pudo subir la foto',x?.code==='quota_or_state'?'No queda espacio en este dispositivo. Quita la foto para guardar la nota.':'Vuelve a intentarlo, o quita la foto para guardar solo la nota.')}
 try{await col.doc(id).set({...t,photo,at:old?.at||Date.now()});if(was&&was!==photo)erase(was);close();say('');$('tl').scrollIntoView({block:'nearest'})}catch(x){saveErr(x)}finally{$('tsave').disabled=false;$('tsave').textContent='Guardar'}});
$('tfile').addEventListener('change',e=>{attach(e.target.files[0]);e.target.value=''});
document.addEventListener('error',e=>{const b=e.target.closest?.('.pic');if(b){b.disabled=true;b.style.aspectRatio='auto';b.style.fontSize='13px';b.textContent='Foto no disponible'}},true);
$('tq').addEventListener('input',journal);$('ts').addEventListener('change',journal);
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset,t=tastes.find(x=>x.id===(s.edit||s.del||s.price));
 if('new'in s)note({});else if('nopic'in s){turn++;drop();keep='';pics()}else if('big'in s){$('bigi').src=src(s.big);$('big').showModal()}else if('shut'in s)$('big').close();else if('close'in s)close();
 else if('tasted'in s)note({name:cur.q,year},scanned?.q&&scanned.q===cur.q?scanned.f:null);
 else if('jot'in s)note({name:$('q').value,year:$('y').value},scanned?.f);
 else if('undo'in s&&gone){const g=gone,{id,...d}=g;clearTimeout(purgeT);gone=null;try{await col.doc(id).set(d);say('')}catch{gone=g;say('No se pudo recuperar',g.name,'<button type="button" data-undo>Reintentar</button>')}}
 else if(!t)return;
 else if(s.edit){open(t,t.id);$('tf').scrollIntoView({block:'center'})}
 else if(s.price){$('q').value=t.name;$('y').value=t.year||'';find()}
 else if(s.del){b.disabled=true;try{const{id,...d}=t;await col.doc(id).set({...d,deleted:Date.now()});if(gone&&gone.id!==id)purge(gone);gone=t;clearTimeout(purgeT);purgeT=setTimeout(()=>purge(t),30000);if(edit===t.id)close();say('Nota eliminada',t.name,'<button type="button" data-undo>Deshacer</button>');$('status').scrollIntoView({block:'nearest'})}catch{b.disabled=false;say('No se pudo eliminar','Vuelve a intentarlo.')}}});
addEventListener('hashchange',()=>{show();scrollTo(0,0)});
let swept=false;const aready=(window.claude?.use?window.claude.use('assets'):Promise.resolve(null)).catch(()=>null).then(a=>{assets=a;pics()});
(async()=>{const off=t=>{why=t;journal()},T=setTimeout(()=>{if(!loaded)off('Tus vinos están tardando en cargar. Si no aparecen, recarga la página.')},10000);
 try{const[db,user]=window.claude?.use?await Promise.all([window.claude.use('db'),window.claude.use('user')]):[];const id=await user?.id();
  ro=await user?.can('data.write').catch(()=>null)===false;
  if(!db||!id){clearTimeout(T);return off('Este navegador no permite guardar datos. Si estás en modo privado, abre la página en una ventana normal.')}
  col=db.collection('data/users/'+id);
  col.onSnapshot(sn=>{if(!sn.docs.length&&sn.metadata?.fromCache)return;clearTimeout(T);loaded=true;why='';const all=sn.docs.map(d=>({...d.data(),id:d.id}));tastes=all.filter(t=>!t.deleted);journal();if(!swept&&!sn.metadata?.fromCache){swept=true;aready.then(()=>all.filter(t=>t.deleted&&Date.now()-t.deleted>60000).forEach(purge))}},()=>{clearTimeout(T);off('No se pudieron cargar tus vinos. Recarga la página para intentarlo de nuevo.')})
 }catch{clearTimeout(T);off('No se pudieron cargar tus vinos. Recarga la página para intentarlo de nuevo.')}})();
$('save').addEventListener('click',async()=>{try{const f=await window.backup.make();if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}catch{say('No se pudo crear la copia','Vuelve a intentarlo.')}});
$('load').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=await window.backup.load(f);say('Copia recuperada',n?n+(n===1?' vino añadido.':' vinos añadidos.'):'Ya tenías todos esos vinos.')}catch{say('No se pudo recuperar la copia','Elige el archivo mis-vinos.json que guardaste desde esta app.')}$('status').scrollIntoView({block:'nearest'})});
draw();past();show();journal();
}
