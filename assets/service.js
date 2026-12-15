const $=s=>document.querySelector(s)
const paths={
 home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 add:'M12 5v14M5 12h14',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 back:'M20 12H4m7-7-7 7 7 7',check:'M4 12l5 5L20 6',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 plate:'M2 18h20M3 16a9 9 0 0 1 18 0ZM12 7V4m-2 0h4M5 21h14',
 next:'M9 5l7 7-7 7',minus:'M5 12h14'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const art=`<svg class="botany" viewBox="0 0 160 200" stroke-width=".8"><path d="M130 210Q44 130 118 8"/>${Array.from({length:7},(_,i)=>`<g transform="translate(${115-i*10+i*i*1.55},${16+i*24}) rotate(${i*7-23})"><path d="M0 0Q-18 -47 -70 -47Q-56 -5 0 0L-61 -42 M0 0Q15 -43 59 -53Q50 -9 0 0L52 -46"/></g>`).join('')}</svg>`
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const money=n=>'$'+n.toLocaleString('es-CO')
const time=n=>new Date(n).toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit',hour12:false})
const today=()=>new Date().toDateString()
const total=items=>items.reduce((v,i)=>v+menu[i.id].price,0)
const device=window.Device
let db=JSON.parse((device?device.read():localStorage.service)||'null') ||
 {tables:[],closed:[],day:today(),off:[],limits:[20,8,3]}
let screen='home',current,draft,cart=[],category='',query='',filter=0,toastTimer
function toast(message){
 clearTimeout(toastTimer);$('#notice').textContent=message
 toastTimer=setTimeout(()=>$('#notice').textContent='',2300)
}
function rollover(){
 if(db.day!==today()){db.off=[];db.day=today()}
}
function save(){
 const data=JSON.stringify(db)
 if(device){if(!device.write(data))alert('No se pudo guardar. Revisa el espacio disponible.')}
 else localStorage.service=data
}
function deadline(i){return i.at+60000*db.limits[menu[i.id].drink?1:0]}
function pending(t){return t.items.filter(i=>!i.done)}
function due(t){
 return Math.min(t.cut?Infinity:t.at+db.limits[2]*60000,...pending(t).map(deadline))
}
function schedule(){
 const map={}
 for(const t of db.tables)if(isFinite(due(t)))map[t.num]=due(t)
 device?.schedule(JSON.stringify(map))
}
function header(title,sub='',back=false){
 return `<header>${art}<div class="row">${back?`<button aria-label="Volver" style="padding:0" onclick="goBack()">${icon('back')}</button>`:''}<span class="eyebrow grow">El Otoño &nbsp; ✦ &nbsp; Servicio</span></div><h1>${title}</h1><div class="sub">${sub}</div></header>`
}
function go(s,keep=false){
 if(screen!==s)$("#notice").textContent=""
 const y=keep?scrollY:0
 screen=s;rollover()
 const nav=$('nav')
 nav.hidden=false
 nav.style.display=['home','stock','shift','new'].includes(s)?'flex':'none'
 nav.innerHTML=[['home','Mesas','home'],['new','Nueva','add'],['stock','Carta','book'],['shift','Turno','clock']].map(([key,label,ic])=>`<button class="${s===key?'on':''}" onclick="${key==='new'?'start()':key==='stock'?'catalog(true)':`go('${key}')`}">${icon(ic)}${label}</button>`).join('')
 $('#page').innerHTML=({home,new:setup,edit:setup,order:details,menu:listing,stock:listing,basket,shift})[s]()
 if(s==='menu'||s==='stock')results()
 scrollTo(0,y)
}
function goBack(){
 if(screen==='home')return false
 if(screen==='basket')go('menu')
 else if(screen==='menu'&&cart.length){
  if(confirm('¿Descartar los productos sin confirmar?')){cart=[];go(current?'order':'new')}
 }else if(screen==='menu'||screen==='edit')go(current?'order':'new')
 else go('home')
 return true
}
function home(){
 let active=db.tables.sort((a,b)=>a.at-b.at)
 let count=active.filter(t=>due(t)<=Date.now()).length
 return header('Mis mesas',`${29-active.length} libres de 29 &nbsp; · &nbsp; ${active.reduce((n,t)=>n+pending(t).length,0)} entregas pendientes`)+
 `<div class="row"><h2>Activas · ${active.length}</h2><button class="primary" onclick="start()">${icon('add')} Nueva mesa</button></div>
 ${count?`<div class="panel late">Revisa ${count} mesa(s) con demora</div>`:''}
 ${active.length?'<small>Primero las más antiguas</small>':`<div class="empty">${icon('plate')}<h2>Todo listo para el turno</h2><p class="sub">Abre una mesa para tomar el primer pedido.</p></div>`}
 ${active.map((t,i)=>{
 const p=pending(t).length,late=due(t)<=Date.now()
 return `<button class="card" onclick="openTable(${i})">
 <div class="row"><h3>Mesa ${t.num}</h3><span class="tag ${late?'late':''}">${late?'Demora · ':''}${time(t.at)}</span></div>
 <div class="row"><span class="grow">${t.room?'Hab. '+esc(t.code):'Contado'} · ${esc(t.name)}</span><strong>${money(total(t.items))}</strong></div>
 <div class="track"><div style="width:${100*(1-p/t.items.length)}%"></div></div>
 <div class="row"><small>${p?p+' por entregar':'Todo entregado'}${t.cut?'':' · Faltan cubiertos'} · ${bill(t)}</small>${icon('next')}</div></button>`
 }).join('')}
 <button class="soft wide" onclick="catalog(true)">${icon('book')} Carta y agotados · ${db.off.length}</button>`
}
function bill(t){return t.room?(t.paid?'Firmada':'Sin firma'):(t.paid?'Pagada':'Sin pago')}
function openTable(i){current=db.tables[i];go('order')}
function start(edit=false){
 if(!edit)current=null
 draft=edit?{...current}:{room:true,name:'',code:'',num:0,cut:false}
 cart=[];go(edit?'edit':'new')
}
function segment(labels,value,action){
 return `<div class="seg">${labels.map((x,i)=>`<button class="${i===+value?'selected':''}" onclick="${action(i)}">${x}</button>`).join('')}</div>`
}
function setup(){
 let f=draft
 return header(current?'Editar mesa':'Nueva mesa','Cuenta y datos del servicio',true)+
 segment(['Habitación','Contado'],!f.room,i=>`if(draft.room!==${!i}){draft.room=${!i};draft.code='';go(screen,true)}`)+
 `<label for="code">${f.room?'Número de habitación':'Documento de identidad (opcional)'}</label>
 <input autocomplete="off" id="code" maxlength="24" value="${esc(f.code)}" oninput="draft.code=this.value">
 <label for="person">A nombre de</label><input id="person" autocomplete="off" maxlength="64" value="${esc(f.name)}" oninput="draft.name=this.value">
 <div class="row"><h2>Mesa ${f.num||''}</h2><small>Tachadas · ocupadas</small></div>
 <div class="grid">${Array.from({length:29},(_,i)=>i+1).map(n=>`<button ${db.tables.some(t=>t!==current&&t.num===n)?'disabled':''} class="${f.num===n?'selected':''}" onclick="draft.num=${n};go(screen,true)">${n}</button>`).join('')}</div>
 <label>Cubiertos</label>${segment(['Hay que llevar','Ya tiene'],f.cut,i=>`draft.cut=${!!i};go(screen,true)`)}
 <button class="primary wide" onclick="accept()">${current?'Guardar cambios':'Elegir productos'} ${icon('next')}</button>`
}
function accept(){
 draft.name=draft.name.trim();draft.code=draft.code.trim()
 if(!draft.name||(!draft.code&&draft.room)||!draft.num)return toast('Completa los datos y selecciona una mesa')
 if(current){
  if(current.room!==draft.room||current.code!==draft.code||current.name!==draft.name)draft.paid=false
  Object.assign(current,draft);save();schedule();go('order')
 }else catalog(false)
}
function catalog(stock){
 query='';category='';filter=0;cart=[]
 go(stock?'stock':'menu')
}
function listing(){
 let stock=screen==='stock'
 return header(stock?'Carta del día':'Mesa '+(current||draft).num,stock?'Toca un producto para agotar o reactivar hoy.':'Selecciona productos · Fotos de referencia',true)+
 `<div class="stick"><div class="search">${icon('search')}<input type="search" aria-label="Buscar" value="${esc(query)}" placeholder="Buscar en toda la carta" oninput="query=this.value;category='';filter=0;results();scrollTo(0,this.parentNode.parentNode.offsetTop)"></div><div id="filters"></div></div><div id="products"></div>${stock?'':'<div class="dock" id="summary"></div>'}`
}
function results(){
 rollover()
 const stock=screen==='stock'
 let list=menu.filter(p=>!filter||(filter===1?!p.drink:filter===2?p.drink:db.off.includes(p.id)))
 let cats=[...new Set(list.map(p=>p.category))]
 $('#filters').innerHTML=`<div style="height:8px"></div>`+segment(['Todo','Comida','Bebidas',...(stock?['Agotados']:[])],filter,i=>`filter=${i};category='';query='';go(screen)`)+
 `<div class="chips">${['',...cats].map((c,i)=>`<button class="${category===c?'selected':''}" onclick="category='${c}';results();scrollTo(0,0)">${c||'Todas'}</button>`).join('')}</div>`
 $('.chips .selected')?.scrollIntoView({block:'nearest',inline:'center'})
 let words=norm(query).split(' ')
 list=list.filter(p=>(!category||category===p.category)&&words.every(w=>norm(p.category+' '+p.name+' '+p.detail).includes(w)))
 let prev=''
 $('#products').innerHTML=list.map(p=>{
  let head=''
  if(prev!==p.category){
   prev=p.category;head=`<h2>${prev}</h2>`+(p.id>=23&&p.id<37?'<small>Trattoria · Desde las 4 p. m.</small>':'')
  }
  let off=db.off.includes(p.id)
  return head+`<button class="product" data-id="${p.id}" onclick="choose(${p.id})" ${off&&!stock?'disabled':''}>
  ${p.drink?'':`<img loading="lazy" alt="" src="${p.id}.jpg" onerror="this.hidden=true">`}
  <span class="grow"><b>${p.name}</b><small>${p.detail}</small><span class="price">${money(p.price)}</span></span>
  ${stock||off?`<span class="tag ${off?'late':''}">${off?'Agotado':'Disponible'}</span>`:`<span class="round" style="display:grid;place-items:center">${icon('add')}</span>`}</button>`
 }).join('')||'<div class="empty">Sin resultados</div>'
 if(!stock)summary()
}
function summary(){
 $('#summary').innerHTML=`<strong>${money(total(cart))}</strong><button class="primary" onclick="go('basket')" ${cart.length?'':'disabled'}>Ver pedido (${cart.length}) ${icon('next')}</button>`
}
function choose(id){
 rollover()
 let off=db.off.includes(id)
 if(screen==='stock'){
  db.off=off?db.off.filter(x=>x!==id):[...db.off,id];save()
  let y=scrollY;results();scrollTo(0,y);toast(off?'Disponible de nuevo':'Agotado por hoy');return
 }
 if(off)return toast('Agotado por hoy')
 if(id>=23&&id<37&&new Date().getHours()<16&&!confirm('Trattoria disponible desde las 4 p. m. ¿Añadir de todas formas?'))return
 cart.push({id,note:'',done:false})
 summary();toast(menu[id].name+' · ×'+cart.filter(i=>i.id===id).length)
}

function basket(){
 return header('Revisar pedido','Mesa '+(current||draft).num+' · Una nota por unidad',true)+cart.map((i,j)=>`<div class="panel">
 <div class="row"><div class="grow"><h3>${menu[i.id].name}</h3><small>${menu[i.id].category} · ${money(menu[i.id].price)}</small></div>
 <button class="round" aria-label="Quitar" onclick="cart.splice(${j},1);go(cart.length?'basket':'menu',true)">${icon('minus')}</button>
 <button class="round" aria-label="Repetir" onclick="cart.splice(${j},0,{...cart[${j}]});go('basket',true)">${icon('add')}</button></div>
 <input style="margin-top:12px" maxlength="160" placeholder="Nota, término, sin cebolla…" value="${esc(i.note)}" oninput="cart[${j}].note=this.value"></div>`).join('')+
 `<button class="soft wide" onclick="go('menu')">Agregar más</button>
 <div class="dock"><strong>${money(total(cart))}</strong><button class="primary" onclick="submitOrder()">Confirmar (${cart.length})</button></div>`
}
function submitOrder(){
 if(!cart.length)return
 if(cart.some(i=>db.off.includes(i.id)))return toast('Retira los productos agotados')
 const at=Date.now()
 if(!current){
  current={...draft,items:[],at};db.tables.push(current)
 }
 current.paid=false
 current.items.push(...cart.map(i=>({...i,at})))
 cart=[];save();schedule();go('order');device?.permit()
}
function checked(done,title,click,sub=''){
 return `<button class="line ${done?'done':''}" onclick="${click}" aria-pressed="${done}"><span class="tick">${done?icon('check'):''}</span><span class="grow"><b>${title}</b>${sub}</span></button>`
}
function details(){
 const t=current,p=pending(t).length
 return header('Mesa '+t.num,`${time(t.at)} · ${esc(t.name)} · ${t.room?'Hab. '+esc(t.code):'Contado'}`,true)+
 `<div class="row"><h3>${money(total(t.items))}</h3><button class="soft" onclick="start(true)">Editar datos</button></div>
 ${checked(t.cut,'Cubiertos en mesa',"toggle('cut')",!t.cut&&Date.now()>=t.at+db.limits[2]*60000?'<small class="late">Llevar cubiertos</small>':'')}
 <div class="row"><h2>Por entregar · ${p}</h2><button class="primary" onclick="catalog(false)">${icon('add')} Añadir</button></div>
 <small>Toca para tachar o deshacer una entrega.</small>
 ${t.items.map((i,j)=>{
  let late=!i.done&&Date.now()>=deadline(i)
  return `<div class="row">${checked(i.done,menu[i.id].name,'deliver('+j+')',`<small>${menu[i.id].category} · ${money(menu[i.id].price)}</small>${i.note?'<strong>'+esc(i.note)+'</strong>':''}<small class="${late?'late':''}">${time(i.at)} · ${i.done?'Entregado':(late?'Demora · ':'')+Math.floor((Date.now()-i.at)/60000)+' min'}</small>`)}
  <button aria-label="Editar producto" class="round" onclick="modify(${j})">•••</button></div>`
 }).join('')}
 <div class="panel"><h3>Cuenta · ${money(total(t.items))}</h3>
 ${checked(t.paid,t.room?'Cuenta firmada':'Pago recibido',"toggle('paid')")}
 <button class="primary wide" onclick="closeTable(false)" ${p||!t.paid?'disabled':''}>Cerrar mesa</button>
 <small>Al cerrar se eliminan los datos personales.</small></div>
 <button class="wide" onclick="closeTable(true)">Cancelar mesa</button>`
}
function changed(){save();schedule();go('order',true)}
function toggle(key){current[key]=!current[key];changed()}
function deliver(j){let item=current.items[j];item.done=!item.done;changed()}
function modify(j){
 let item=current.items[j]
 let s=prompt('Edita la nota o escribe QUITAR para retirar esta unidad',item.note)
 if(s===null)return
 if(s.trim()==='QUITAR'){
  if(current.items.length===1)return toast('Usa Cancelar mesa para quitar el último producto')
  if(!confirm('¿Retirar '+menu[item.id].name+'?'))return
  current.items.splice(j,1);current.paid=false
 }else item.note=s.slice(0,160)
 changed()
}
function closeTable(cancel){
 const t=current
 if(!cancel&&(!t.paid||pending(t).length))return
 if(!confirm((cancel?'¿Cancelar sin registrar el cobro de':'¿Cerrar')+' la mesa '+t.num+'? Se borrarán sus datos personales.'))return
 if(!cancel)db.closed.unshift({num:t.num,at:Date.now(),room:t.room,sum:total(t.items)})
 db.tables=db.tables.filter(x=>x!==t)
 current=draft=null;save();schedule();go('home')
}
function shift(){
 return header('Mi turno','Resumen local · Sin propina')+
 `<div class="panel"><small>${db.closed.length} cuentas cerradas</small><h2>${money(db.closed.reduce((n,c)=>n+c.sum,0))}</h2>
 ${[true,false].map(r=>`<div class="row"><span>${r?'Habitación':'Contado'}</span><strong>${money(db.closed.filter(c=>c.room===r).reduce((n,c)=>n+c.sum,0))}</strong></div>`).join('')}</div>
 <h2>Avisos de demora</h2><small>Minutos desde el pedido de cada unidad o desde la apertura para los cubiertos. Android puede retrasar los avisos en segundo plano.</small>
 <form onsubmit="event.preventDefault();limits()">
 ${['Comida','Bebidas','Cubiertos'].map((l,i)=>`<label for="l${i}">${l}</label><input id="l${i}" type="number" min="1" max="180" required value="${db.limits[i]}">`).join('')}
 <button class="primary wide">Guardar y activar avisos</button></form>
 <h2>Cuentas cerradas</h2>
 ${db.closed.map(c=>`<div class="panel row"><div>Mesa ${c.num} · ${c.room?'Firma':'Pago'}<small>${new Date(c.at).toLocaleDateString('es-CO')} · ${time(c.at)}</small></div><strong>${money(c.sum)}</strong></div>`).join('')||'<small>Aún no hay cierres.</small>'}
 <button class="warn wide" onclick="resetShift()">Borrar resumen de turno</button>
 <p class="sub" style="margin-top:20px">Uso personal · Precios en COP. Confirma los valores y las alergias con el hotel. Las fotos son ilustrativas. El registro no procesa pagos ni envía comandas a cocina.</p>`
}
function limits(){
 db.limits=db.limits.map((v,i)=>Number($('#l'+i).value))
 save();schedule();device?.permit();toast('Tiempos guardados')
}
function resetShift(){
 if(confirm('¿Borrar los totales e historial de cierres? Las mesas activas se conservan.')){
  db.closed=[];save();go('shift')
 }
}
let last=''
function refresh(){
 rollover()
 const now=Date.now()
 let late=db.tables.filter(t=>due(t)<=now).map(t=>t.num).join(', ')
 if(late&&late!==last)toast('Revisa las mesas '+late)
 last=late
 if(screen==='home'||screen==='order')go(screen,true)
}
go('home');schedule()
setInterval(refresh,30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();schedule()}})

