(function(){
'use strict';
var CATS = window.CATS, MATS = window.MATERIALS;
var EN_APP = /EducacionUCApp/.test(navigator.userAgent);
var app = document.getElementById('app');
var estado = {q:'', cat:'todas', scroll:0};

var ICO = {
  lupa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  atras:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  bajar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  compartir:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
  check:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="6" width="32" height="38" rx="5"/><path d="M16 18l3 3 6-6M16 30l3 3 6-6M29 19h4M29 31h4"/></svg>'
};

function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function cat(id){for(var i=0;i<CATS.length;i++) if(CATS[i].id===id) return CATS[i];}
function mat(id){for(var i=0;i<MATS.length;i++) if(MATS[i].id===id) return MATS[i];}

MATS.forEach(function(m){
  m._nombre = norm(m.title+' '+m.desc+' '+m.kw+' '+cat(m.cat).name);
  m._texto = norm(m.text);
});

function buscar(q){
  var palabras = norm(q).split(/\s+/).filter(function(w){return w.length>1;});
  return MATS.map(function(m){
    if(estado.cat!=='todas' && m.cat!==estado.cat) return null;
    if(!palabras.length) return {m:m, p:0, dentro:false};
    var p=0, dentro=false;
    for(var i=0;i<palabras.length;i++){
      var w=palabras[i];
      if(norm(m.title).indexOf(w)>=0) p+=10;
      else if(m._nombre.indexOf(w)>=0) p+=5;
      else if(m._texto.indexOf(w)>=0){p+=1; dentro=true;}
      else return null;
    }
    return {m:m, p:p, dentro:dentro && p<5*palabras.length};
  }).filter(Boolean).sort(function(a,b){return b.p-a.p;});
}

function tarjeta(r){
  var m=r.m, c=cat(m.cat);
  var mini = m.thumb
    ? '<div class="mini"><img src="'+m.thumb+'" alt="" loading="lazy"></div>'
    : '<div class="mini lista-ico">'+ICO.check+'</div>';
  return '<a class="card" href="#/m/'+m.id+'">'+mini+
    '<div class="card-txt"><span class="tag" style="background:'+c.color+'">'+esc(c.name)+'</span>'+
    '<h3>'+esc(m.title)+'</h3><p>'+esc(m.desc)+'</p>'+
    (r.dentro?'<span class="dentro">Tu búsqueda aparece dentro del documento</span>':'')+
    '</div></a>';
}

function pie(){
  return '<footer class="pie"><div class="wrap"><img src="img/footer.png" alt="Somos UC CHRISTUS, somos La Católica">'+
    '<p><b>Equipo de Prehabilitación</b></p><p>Educación Paciente y Familia · Dirección Corporativa de Enfermería</p></div></footer>';
}

function inicio(){
  app.innerHTML =
    '<header class="top"><div class="wrap"><img src="img/logos.png" alt="UC CHRISTUS | BPSO">'+
      '<button class="btn-letra" id="letra" aria-label="Cambiar tamaño de letra">A<small>A</small> Letra</button></div></header>'+
    '<section class="hero"><div class="wrap"><h1>Material educativo para pacientes</h1>'+
      '<p>Guías simples para prepararte, cuidarte y recuperarte de tu cirugía.</p></div></section>'+
    '<main class="wrap">'+
      '<div class="buscar"><label class="caja">'+ICO.lupa+
        '<input id="q" type="search" placeholder="Busca: dolor, herida, caídas…" autocomplete="off" enterkeyhint="search" aria-label="Buscar material">'+
        '<button class="limpiar oculto" id="limpiar" aria-label="Borrar búsqueda">×</button></label>'+
        '<div class="chips" role="group" aria-label="Filtrar por tema">'+
          '<button class="chip" data-cat="todas">Todos</button>'+
          CATS.map(function(c){return '<button class="chip" data-cat="'+c.id+'">'+esc(c.name)+'</button>';}).join('')+
        '</div></div>'+
      '<a class="banner-juegos" href="#/juegos"><span class="bj-emo" aria-hidden="true">🧩</span><span><b>Juegos para la memoria</b><br>Memorice, sopa de letras y refranes. Ejercita tu mente cada día.</span><span class="bj-ir" aria-hidden="true">›</span></a>'+
      '<div id="res"></div>'+
      '<p class="aviso">Este material no reemplaza las indicaciones de tu equipo de salud. Si tienes dudas, consulta a tu enfermero navegador.</p>'+
    '</main>'+pie();

  var q=document.getElementById('q'), lim=document.getElementById('limpiar');
  q.value=estado.q;
  q.addEventListener('input',function(){estado.q=q.value; pintar();});
  q.addEventListener('keydown',function(e){if(e.key==='Enter') q.blur();});
  lim.addEventListener('click',function(e){e.preventDefault(); q.value=''; estado.q=''; pintar(); q.focus();});
  app.querySelectorAll('.chip').forEach(function(b){
    b.addEventListener('click',function(){estado.cat=b.getAttribute('data-cat'); pintar();});
  });
  document.getElementById('letra').addEventListener('click',cambiarLetra);
  pintar();
  window.scrollTo(0,estado.scroll);
}

function pintar(){
  var res=document.getElementById('res');
  document.getElementById('limpiar').classList.toggle('oculto',!estado.q);
  app.querySelector('.banner-juegos').classList.toggle('oculto',!!estado.q.trim()&&!/jueg|memor|sopa|refran|memorice/.test(norm(estado.q)));
  app.querySelectorAll('.chip').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-cat')===estado.cat);});
  var r=buscar(estado.q);
  if(!r.length){
    res.innerHTML='<div class="vacio" style="margin-top:16px"><strong>No encontramos material con “'+esc(estado.q)+'”</strong>Prueba con otra palabra, por ejemplo “dolor”, “herida” o “caídas”. También puedes preguntarle a tu enfermero navegador.</div>';
    return;
  }
  if(estado.q.trim()){
    res.innerHTML='<div class="seccion">'+r.length+(r.length===1?' resultado':' resultados')+'</div><div class="lista">'+r.map(tarjeta).join('')+'</div>';
    return;
  }
  res.innerHTML=CATS.map(function(c){
    var del=r.filter(function(x){return x.m.cat===c.id;});
    if(!del.length) return '';
    return '<div class="seccion">'+esc(c.name)+'</div><div class="lista">'+del.map(tarjeta).join('')+'</div>';
  }).join('');
}

function barra(titulo){
  return '<header class="barra"><div class="wrap"><button class="volver" id="volver">'+ICO.atras+'Volver</button><h2>'+esc(titulo)+'</h2></div></header>';
}

function visor(m){
  var acciones='';
  if(!EN_APP){
    acciones='<div class="acciones"><a class="accion" href="'+m.pdf+'" download="'+esc(m.title)+'.pdf">'+ICO.bajar+'Descargar PDF</a>'+
      (navigator.share?'<button class="accion" id="compartir">'+ICO.compartir+'Compartir</button>':'')+'</div>';
  }
  app.innerHTML=barra(m.title)+'<main class="wrap">'+acciones+
    '<p class="ayuda">Desliza hacia abajo para leer. Junta y separa dos dedos sobre la imagen para agrandarla.</p>'+
    '<div class="paginas">'+m.pages.map(function(p,i){
      return '<figure><img src="'+p+'" alt="'+esc(m.title)+', página '+(i+1)+'" loading="'+(i<2?'eager':'lazy')+'" width="1240" height="1754"><figcaption>Página '+(i+1)+' de '+m.pages.length+'</figcaption></figure>';
    }).join('')+'</div></main>'+pie();
  // Ajustar proporción real al cargar
  app.querySelectorAll('.paginas img').forEach(function(img){img.addEventListener('load',function(){img.removeAttribute('height');});});
  var sh=document.getElementById('compartir');
  if(sh) sh.addEventListener('click',function(){navigator.share({title:m.title,text:m.desc,url:location.href}).catch(function(){});});
  document.getElementById('volver').addEventListener('click',volver);
  window.scrollTo(0,0);
}

var RECORD=[
  ['Asiste a todas tus citas con el kinesiólogo.','Los ejercicios guiados te ayudan a llegar más fuerte a la cirugía y a recuperarte mejor.'],
  ['Cumple tus citas con la nutricionista.','Te ayudará a mejorar tu alimentación, tu masa muscular y tus defensas antes de la operación.'],
  ['Haz los ejercicios indicados.','Caminar, ejercicios de fuerza y de respiración, con la frecuencia que te recomendaron.'],
  ['Sigue las recomendaciones de alimentación.','Come más proteínas (pollo, pescado, huevos, legumbres), elige carbohidratos sanos y toma suficiente agua.'],
  ['Toma o suspende tus medicamentos tal como te indicaron.','Por ejemplo, anticoagulantes o remedios para la presión o la diabetes. Sigue exactamente lo que dijo tu médico.'],
  ['Hazte todos los exámenes indicados.','Sangre, orina, imágenes u otros. Son necesarios para saber cómo estás antes de la cirugía.'],
  ['Mantén tu programa de prehabilitación hasta el día de la cirugía.','Estas medidas te ayudan a tolerar mejor la operación y a recuperarte más rápido.']
];
function leerChecks(){try{return JSON.parse(localStorage.getItem('recordatorios')||'[]');}catch(e){return [];}}
function guardarChecks(v){try{localStorage.setItem('recordatorios',JSON.stringify(v));}catch(e){}}

function recordatorios(m){
  var hechos=leerChecks();
  app.innerHTML=barra(m.title)+'<main class="wrap">'+
    '<div class="recuadro"><h3>Tu lista antes de la cirugía</h3><p style="margin:0">Estas recomendaciones te ayudarán a llegar en mejores condiciones a tu cirugía y a recuperarte más rápido. Marca cada una cuando la estés cumpliendo.</p>'+
    '<div class="progreso" aria-hidden="true"><i id="barraProg"></i></div><p class="ayuda" id="txtProg" style="margin:0"></p></div>'+
    '<div class="recuadro">'+RECORD.map(function(r,i){
      return '<label class="check"><input type="checkbox" data-i="'+i+'"'+(hechos[i]?' checked':'')+'><span><b>'+esc(r[0])+'</b><br>'+esc(r[1])+'</span></label>';
    }).join('')+'</div>'+
    '<div class="alerta"><h3 style="margin:0 0 6px;color:var(--morado)">¿Tienes dudas?</h3>Si tienes alguna duda o dificultad con tus ejercicios, alimentación, medicamentos o exámenes, comunícate con tu <b>enfermero navegador</b>. Te orientará y te ayudará a organizar todo tu proceso.</div>'+
    '</main>'+pie();
  function prog(){
    var n=0; app.querySelectorAll('.check input').forEach(function(c){c.parentNode.classList.toggle('hecho',c.checked); if(c.checked) n++;});
    document.getElementById('barraProg').style.width=(100*n/RECORD.length)+'%';
    document.getElementById('txtProg').textContent=n+' de '+RECORD.length+' listos';
  }
  app.querySelectorAll('.check input').forEach(function(c){
    c.addEventListener('change',function(){var v=leerChecks(); v[+c.getAttribute('data-i')]=c.checked; guardarChecks(v); prog();});
  });
  prog();
  document.getElementById('volver').addEventListener('click',volver);
  window.scrollTo(0,0);
}

function volver(padre){
  if(history.length>1 && sessionStorage.getItem('dentro')==='1') history.back();
  else location.replace('#'+(typeof padre==='string'?padre:''));
}

function cambiarLetra(){
  var g=!document.body.classList.contains('grande');
  document.body.classList.toggle('grande',g);
  try{localStorage.setItem('letraGrande',g?'1':'0');}catch(e){}
}
try{if(localStorage.getItem('letraGrande')==='1') document.body.classList.add('grande');}catch(e){}

var vistaActual='';
function ruta(){
  var h=location.hash.replace(/^#\/?/,'');
  var p=h.split('/');
  if(vistaActual==='inicio') estado.scroll=window.scrollY;
  try{sessionStorage.setItem('dentro',vistaActual?'1':'0');}catch(e){}
  if(p[0]==='juegos' && window.JUEGOS){
    vistaActual='juegos';
    document.title='Juegos para la memoria · Educación Prehabilitación';
    window.JUEGOS.mostrar(app,p.slice(1));
    window.scrollTo(0,0);
  } else if(p[0]==='m' && mat(p[1])){
    var m=mat(p[1]);
    vistaActual='m';
    document.title=m.title+' · Educación Prehabilitación';
    if(m.id==='recordatorios') recordatorios(m); else visor(m);
  } else {
    vistaActual='inicio';
    document.title='Educación Prehabilitación';
    inicio();
  }
}
window.UI={barra:barra,pie:pie,esc:esc,volver:volver};
window.addEventListener('hashchange',ruta);
ruta();

if(!EN_APP && 'serviceWorker' in navigator && location.protocol==='https:'){
  window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
}
})();
