let personas = JSON.parse(localStorage.getItem('cumpleapp_db') || '[]');
let editId = null, curFilter = 'todos';
let calFecha = new Date(), calDiaSel = new Date().getDate();
const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const COLORES = ['#6C3CE1','#F43F7A','#10B981','#F59E0B','#3B82F6','#EF4444','#8B5CF6','#EC4899','#14B8A6','#F97316'];

function colorDe(n){let h=0;for(let i=0;i<n.length;i++)h=n.charCodeAt(i)+((h<<5)-h);return COLORES[Math.abs(h)%COLORES.length];}
function iniciales(n){return n.split(' ').map(w=>w[0]).join('').substring(0,2).toUpperCase();}
function edad(b){const h=new Date(),d=new Date(b+'T00:00:00');let e=h.getFullYear()-d.getFullYear();const m=h.getMonth()-d.getMonth();if(m<0||(m===0&&h.getDate()<d.getDate()))e--;return e;}
function diasHasta(b){const h=new Date();h.setHours(0,0,0,0);const d=new Date(b+'T00:00:00');let p=new Date(h.getFullYear(),d.getMonth(),d.getDate());if(p<h)p.setFullYear(h.getFullYear()+1);return Math.ceil((p-h)/86400000);}
function fmtF(b){const d=new Date(b+'T00:00:00');return d.getDate()+' de '+MESES[d.getMonth()];}
function fmtFL(b){const d=new Date(b+'T00:00:00');return d.getDate()+' de '+MESES[d.getMonth()]+' de '+d.getFullYear();}
function saveDB(){localStorage.setItem('cumpleapp_db',JSON.stringify(personas));}

function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}

function goTo(v){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById(v).classList.add('active');
  if(v==='home')renderHome();
  if(v==='lista')renderLista();
  if(v==='calendario')renderCal();
  if(v==='proximos')renderProx();
}

function toggleMenu(){
  document.getElementById('sideMenu').classList.toggle('active');
  document.getElementById('sideOverlay').classList.toggle('active');
}

function openForm(id){
  editId=id||null;
  document.getElementById('formTitle').textContent=id?'Editar integrante':'Registrar integrante';
  if(id){
    const p=personas.find(x=>x.id===id);
    document.getElementById('fName').value=p.nombre;
    document.getElementById('fBday').value=p.cumple;
    document.getElementById('fRel').value=p.rel;
    document.getElementById('fNotes').value=p.notas||'';
  }else{
    document.getElementById('fName').value='';
    document.getElementById('fBday').value='';
    document.getElementById('fRel').value='estudiante';
    document.getElementById('fNotes').value='';
  }
  document.getElementById('modalForm').classList.add('active');
}

function closeForm(){document.getElementById('modalForm').classList.remove('active');editId=null;}

function guardar(){
  const nombre=document.getElementById('fName').value.trim();
  const cumple=document.getElementById('fBday').value;
  const rel=document.getElementById('fRel').value;
  const notas=document.getElementById('fNotes').value.trim();
  if(!nombre){toast('⚠️ Nombre requerido');return;}
  if(!cumple){toast('⚠️ Fecha requerida');return;}
  const obj={id:editId||Date.now().toString(36)+Math.random().toString(36).substr(2,5),nombre,cumple,rel,notas};
  if(editId){personas[personas.findIndex(x=>x.id===editId)]=obj;toast('✅ Actualizado');}
  else{personas.push(obj);toast('🎉 Registrado');launchConfetti();}
  saveDB();closeForm();refresh();
}

function eliminar(id){
  const p=personas.find(x=>x.id===id);
  if(confirm('¿Eliminar a '+p.nombre+'?')){
    personas=personas.filter(x=>x.id!==id);
    saveDB();toast('🗑️ Eliminado');closeDetail();refresh();
  }
}

function refresh(){
  const a=document.querySelector('.screen.active');
  if(a){const id=a.id;if(id==='home')renderHome();if(id==='lista')renderLista();if(id==='calendario')renderCal();if(id==='proximos')renderProx();}
}

function verDetalle(id){
  const p=personas.find(x=>x.id===id);
  const e=edad(p.cumple),dias=diasHasta(p.cumple);
  const rl=p.rel==='estudiante'?'🎓 Estudiante':'👔 Docente';
  document.getElementById('detailBody').innerHTML=`
    <div class="detail-header">
      <div class="detail-avatar" style="background:${colorDe(p.nombre)}">${iniciales(p.nombre)}</div>
      <div class="detail-name">${p.nombre}</div>
      <div class="detail-sub">${rl} · Nació el ${fmtFL(p.cumple)}</div>
    </div>
    <div class="detail-row"><span class="ic">🎂</span><div><div class="lb">Edad actual</div><div class="vl">${e} años</div></div></div>
    <div class="detail-row"><span class="ic">🎉</span><div><div class="lb">Próximo cumple</div><div class="vl">${e+1} años en ${dias} día${dias!==1?'s':''}</div></div></div>
    <div class="detail-row"><span class="ic">📅</span><div><div class="lb">Fecha de nacimiento</div><div class="vl">${fmtFL(p.cumple)}</div></div></div>
    ${p.notas?`<div class="detail-notes"><div class="lb">📝 Notas</div><div class="tx">${p.notas}</div></div>`:''}
    <div class="form-actions">
      <button class="btn-cancel" onclick="closeDetail()">Cerrar</button>
      <button class="btn-save" onclick="closeDetail();openForm('${p.id}')">✏️ Editar</button>
      <button class="btn-save" style="background:#EF4444;flex:0.5" onclick="eliminar('${p.id}')">🗑️</button>
    </div>`;
  document.getElementById('modalDetail').classList.add('active');
}

function closeDetail(){document.getElementById('modalDetail').classList.remove('active');}

function updateStats(){
  document.getElementById('stTotal').textContent=personas.length;
  document.getElementById('stEst').textContent=personas.filter(p=>p.rel==='estudiante').length;
  document.getElementById('stDoc').textContent=personas.filter(p=>p.rel==='docente').length;
}

function renderHome(){
  updateStats();
  const h=new Date();
  const hs=String(h.getMonth()+1).padStart(2,'0')+'-'+String(h.getDate()).padStart(2,'0');
  const hoy=personas.filter(p=>{const d=new Date(p.cumple+'T00:00:00');return String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')===hs;});
  const tb=document.getElementById('todayBdays');
  if(hoy.length>0){
    tb.innerHTML=hoy.map(p=>`<div class="member-card" style="background:#FDE8F4;border-color:#FBCFE8;margin:0 18px 8px" onclick="verDetalle('${p.id}')">
      <div class="member-avatar" style="background:linear-gradient(135deg,#F43F7A,#FF6B9D)">${iniciales(p.nombre)}</div>
      <div class="member-info"><div class="member-name">🎂 ${p.nombre}</div><div class="member-bday">¡Cumple ${edad(p.cumple)+1} años hoy!</div></div></div>`).join('');
  }else{
    tb.innerHTML='<div class="empty-card pink"><div class="emoji">🎁</div><div class="msg">Hoy no hay cumpleaños registrados.<br>¡Pronto tendremos algo que celebrar!</div></div>';
  }
  const nb=document.getElementById('nextBday');
  if(personas.length===0){
    nb.innerHTML='<div class="empty-card purple"><div class="emoji">🗓️</div><div class="msg">No hay integrantes registrados.</div></div>';
  }else{
    const prox=[...personas].map(p=>({...p,d:diasHasta(p.cumple)})).sort((a,b)=>a.d-b.d)[0];
    if(prox){
      nb.innerHTML=`<div class="member-card" style="margin:0 18px 16px" onclick="verDetalle('${prox.id}')">
        <div class="member-avatar">${iniciales(prox.nombre)}</div>
        <div class="member-info"><div class="member-name">${prox.nombre}</div><div class="member-bday">${fmtF(prox.cumple)} · en ${prox.d} día${prox.d!==1?'s':''}</div></div>
        <div style="font-size:24px">🎂</div></div>`;
    }
  }
}

function setFilter(f,btn){
  curFilter=f;
  document.querySelectorAll('.filter-tab').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  renderLista();
}

function renderLista(){
  const q=document.getElementById('searchInp').value.toLowerCase();
  let lista=personas.filter(p=>p.nombre.toLowerCase().includes(q)&&(curFilter==='todos'||p.rel===curFilter)).sort((a,b)=>a.nombre.localeCompare(b.nombre));
  document.getElementById('memCount').textContent=lista.length+' integrante'+(lista.length!==1?'s':'');
  const c=document.getElementById('listaContent');
  if(lista.length===0){
    c.innerHTML='<div class="empty-list"><div class="emoji">🔍</div><div class="msg">No se encontraron integrantes.</div><button class="fab" onclick="openForm()">＋</button></div>';
    return;
  }
  c.innerHTML='<div class="member-list">'+lista.map(p=>{
    const dias=diasHasta(p.cumple);
    return `<div class="member-card" onclick="verDetalle('${p.id}')">
      <div class="member-avatar" style="background:${colorDe(p.nombre)}">${iniciales(p.nombre)}</div>
      <div class="member-info">
        <div class="member-name">${p.nombre}</div>
        <div class="member-role">${p.rel==='estudiante'?'🎓 Estudiante':'👔 Docente'}</div>
        <div class="member-bday">🎂 ${fmtF(p.cumple)}${dias<=7&&dias>=0?' · <span style="color:#F43F7A">🎉'+(dias===0?'HOY':' en '+dias+'d')+'</span>':''}</div>
      </div>
      <div class="member-actions">
        <button onclick="event.stopPropagation();openForm('${p.id}')">✏️</button>
        <button onclick="event.stopPropagation();eliminar('${p.id}')">🗑️</button>
      </div></div>`;
  }).join('')+'</div>';
}

function cambiarMes(d){calFecha.setMonth(calFecha.getMonth()+d);renderCal();}

function renderCal(){
  const y=calFecha.getFullYear(),m=calFecha.getMonth();
  document.getElementById('mesLabel').textContent=MESES[m]+' '+y;
  const primer=new Date(y,m,1),ultimo=new Date(y,m+1,0);
  const inicio=(primer.getDay()+6)%7;
  const hoy=new Date();
  const bdays=new Set();
  personas.forEach(p=>{const d=new Date(p.cumple+'T00:00:00');if(d.getMonth()===m)bdays.add(d.getDate());});
  let html=['Lu','Ma','Mi','Ju','Vi','Sá','Do'].map(d=>`<div class="day-header">${d}</div>`).join('');
  for(let i=0;i<inicio;i++)html+='<div class="day-cell empty"></div>';
  for(let d=1;d<=ultimo.getDate();d++){
    let cls='day-cell';
    if(d===hoy.getDate()&&m===hoy.getMonth()&&y===hoy.getFullYear())cls+=' today';
    if(bdays.has(d))cls+=' has-birthday';
    html+=`<div class="${cls}" onclick="selDia(${d})">${d}</div>`;
  }
  document.getElementById('calGrid').innerHTML=html;
  renderDiaBdays();
}

function selDia(d){calDiaSel=d;renderDiaBdays();}

function renderDiaBdays(){
  const y=calFecha.getFullYear(),m=calFecha.getMonth(),d=calDiaSel;
  const lista=personas.filter(p=>{const dt=new Date(p.cumple+'T00:00:00');return dt.getMonth()===m&&dt.getDate()===d;});
  const c=document.getElementById('calDayBdays');
  if(lista.length===0){
    c.innerHTML='<div class="day-birthdays"><div class="emoji">📅</div><div class="msg">No hay cumpleaños el '+d+' de '+MESES[m]+'.</div></div>';
  }else{
    c.innerHTML=lista.map(p=>`<div class="member-card" style="margin:0 18px 8px" onclick="verDetalle('${p.id}')">
      <div class="member-avatar" style="background:${colorDe(p.nombre)}">${iniciales(p.nombre)}</div>
      <div class="member-info"><div class="member-name">${p.nombre}</div><div class="member-role">${p.rel==='estudiante'?'🎓 Estudiante':'👔 Docente'} · ${edad(p.cumple)} años</div></div></div>`).join('');
  }
}

function renderProx(){
  const c=document.getElementById('upcomingList');
  if(personas.length===0){
    c.innerHTML='<div class="empty-card purple" style="margin:20px 0"><div class="emoji">🎂</div><div class="msg">No hay integrantes registrados.<br>¡Agrega el primero!</div></div>';
    return;
  }
  const lista=[...personas].map(p=>({...p,d:diasHasta(p.cumple)})).sort((a,b)=>a.d-b.d);
  const grupos={};
  lista.forEach(p=>{const d=new Date(p.cumple+'T00:00:00');const k=MESES[d.getMonth()]+' '+d.getFullYear();if(!grupos[k])grupos[k]=[];grupos[k].push(p);});
  let html='';
  for(const[mes,items]of Object.entries(grupos)){
    html+='<div class="section-title">'+mes+'</div>';
    items.forEach(p=>{
      const esHoy=p.d===0;
      html+=`<div class="upcoming-card" onclick="verDetalle('${p.id}')" style="${esHoy?'border-color:#F43F7A;background:#FFF0F5':''}">
        <div class="upcoming-days" style="${esHoy?'background:#F43F7A':''}"><span class="num">${esHoy?'🎂':p.d}</span><span class="label">${esHoy?'hoy':'días'}</span></div>
        <div class="member-avatar" style="background:${colorDe(p.nombre)};width:44px;height:44px;font-size:15px">${iniciales(p.nombre)}</div>
        <div class="upcoming-info"><div class="name">${p.nombre}${esHoy?' 🎉':''}</div><div class="date">${p.rel==='estudiante'?'🎓':'👔'} ${p.rel} · ${fmtF(p.cumple)}</div></div>
        <div class="upcoming-emoji">🎂</div></div>`;
    });
  }
  c.innerHTML=html;
}

function notif(){
  const h=new Date();
  const hoy=personas.filter(p=>{const d=new Date(p.cumple+'T00:00:00');return d.getMonth()===h.getMonth()&&d.getDate()===h.getDate();});
  if(hoy.length>0)toast('🎂 ¡'+hoy[0].nombre+' cumple hoy!');
  else toast('🔔 No hay cumpleaños hoy');
}

function exportar(){
  if(personas.length===0){toast('⚠️ Sin datos');return;}
  const blob=new Blob([JSON.stringify(personas,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='cumpleapp_'+new Date().toISOString().split('T')[0]+'.json';
  a.click();toast('📤 Exportado');
}

function importar(){
  const i=document.createElement('input');i.type='file';i.accept='.json';
  i.onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();
    r.onload=ev=>{
      try{
        const d=JSON.parse(ev.target.result);
        if(Array.isArray(d)){
          const ids=new Set(personas.map(p=>p.id));let n=0;
          d.forEach(p=>{if(!ids.has(p.id)){personas.push(p);n++;}});
          saveDB();refresh();toast('📥 '+n+' importados');
        }
      }catch{toast('⚠️ Inválido');}
    };
    r.readAsText(f);
  };
  i.click();
}

function borrarTodo(){
  if(confirm('¿Borrar todos los datos?')){
    personas=[];saveDB();refresh();toast('🗑️ Datos borrados');
  }
}

function launchConfetti(){
  const c=document.getElementById('confetti');
  const colors=['#7B3FA0','#D8B4FE','#F43F7A','#FBCFE8','#FFD700','#FF6B6B','#4ECDC4'];
  for(let i=0;i<35;i++){
    const p=document.createElement('div');p.className='confetti-piece';
    p.style.left=Math.random()*100+'%';
    p.style.background=colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDelay=Math.random()*2+'s';
    p.style.animationDuration=(2+Math.random()*2)+'s';
    p.style.borderRadius=Math.random()>0.5?'50%':'2px';
    p.style.width=(6+Math.random()*8)+'px';
    p.style.height=(6+Math.random()*8)+'px';
    c.appendChild(p);
  }
  setTimeout(()=>c.innerHTML='',4000);
}

document.getElementById('modalForm').addEventListener('click',e=>{if(e.target===e.currentTarget)closeForm();});
document.getElementById('modalDetail').addEventListener('click',e=>{if(e.target===e.currentTarget)closeDetail();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeForm();closeDetail();}});

updateStats();