/* Juegos para estimular la memoria: Memorice, Sopa de letras y Completa el refrán.
   Cada juego tiene 50 etapas en 3 niveles: Fácil (1-15), Medio (16-35) y Difícil (36-50).
   Cada etapa se abre al terminar la anterior. El avance se guarda en el teléfono. */
(function(){
'use strict';
var app, UI;
var TOTAL=50;

function leer(){try{return JSON.parse(localStorage.getItem('juegos')||'{}');}catch(e){return {};}}
function guardar(v){try{localStorage.setItem('juegos',JSON.stringify(v));}catch(e){}}
function estrellas(juego,etapa){return (leer()[juego]||{})[etapa]||0;}
function marcar(juego,etapa,n){var v=leer(); v[juego]=v[juego]||{}; if((v[juego][etapa]||0)<n) v[juego][etapa]=n; guardar(v);}
function abierta(juego,etapa){return etapa===0 || estrellas(juego,etapa-1)>0;}
function completadas(juego){var v=leer()[juego]||{}, n=0; for(var k in v) if(v[k]>0) n++; return n;}
function siguienteEtapa(juego){for(var i=0;i<TOTAL;i++) if(!estrellas(juego,i)) return i; return TOTAL-1;}
function azar(semilla){var a=semilla>>>0; return function(){a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296;};}
function mezclar(a,rnd){rnd=rnd||Math.random; a=a.slice(); for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t;} return a;}
function txtEstrellas(n){return '★★★'.slice(0,n)+'<span class="apagada">'+'★★★'.slice(0,3-n)+'</span>';}

var NIVELES=[{n:'Fácil',c:'#1f8a7a',desde:0,hasta:14},{n:'Medio',c:'#3a78c2',desde:15,hasta:34},{n:'Difícil',c:'#68246f',desde:35,hasta:49}];
function nivelDe(i){return i<=14?0:i<=34?1:2;}

/* ================= Memorice ================= */
var SETS={
  frutas:['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🍑','🍍','🥝','🥥'],
  animales:['🐶','🐱','🐭','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵'],
  naturaleza:['🌸','🌻','🌹','🌷','🌼','🌳','🌲','🌵','🍀','🍁','🍄','🌾'],
  transporte:['🚗','🚕','🚌','🚑','🚒','🚓','🚚','🚜','🚲','🛵','✈️','🚂','⛵']
};
var VARIADAS=['🍎','🍌','🍇','🍓','🌻','🐶','🐱','🐟','☀️','🌙','⭐','🏠','🚗','⚽','☕','🎵','🌳','🐦','🎈','🔑','📚','⏰','🎁','🧦'];
var NOMBRES_SET={frutas:'frutas',animales:'animales',naturaleza:'plantas y flores',transporte:'vehículos'};
function memoEtapa(i){
  var pares=Math.min(3+Math.floor(i/5),12);
  var set=i>=35?['frutas','animales','naturaleza','transporte'][i%4]:null;
  return {pares:pares, cols:pares<=3?3:4, vistazo:i<15?3:(i<25?1.5:0), set:set};
}
function memoTexto(e){return e.pares+' parejas'+(e.set?' · '+NOMBRES_SET[e.set]:'')+(e.vistazo?' · con vistazo':'');}

/* ================= Sopa de letras ================= */
var TEMAS=[
 ['Frutas','PERA UVA MANZANA KIWI PLATANO NARANJA LIMON SANDIA MELON FRUTILLA CIRUELA DURAZNO CEREZA PAPAYA'],
 ['Colores','ROJO AZUL VERDE ROSADO GRIS NEGRO BLANCO MORADO NARANJO CELESTE AMARILLO CAFE'],
 ['Animales de campo','PERRO GATO CABALLO VACA OVEJA PATO GALLINA CERDO CONEJO BURRO CABRA PAVO'],
 ['Ciudades de Chile','ARICA TEMUCO TALCA CHILLAN OSORNO CALAMA OVALLE IQUIQUE VALDIVIA RANCAGUA CURICO LINARES ANGOL ANTOFAGASTA'],
 ['Comidas chilenas','EMPANADA CAZUELA HUMITAS POROTOS SOPAIPILLA CHARQUICAN PASTEL LENTEJAS CURANTO ESTOFADO PEBRE MOTE'],
 ['Oficios','PANADERO DOCTOR PROFESOR CARTERO PESCADOR CHOFER ENFERMERA BOMBERO JARDINERO CARPINTERO COCINERO GASFITER'],
 ['Partes del cuerpo','CABEZA MANO PIE BRAZO PIERNA RODILLA CODO OREJA NARIZ BOCA ESPALDA DEDO HOMBRO'],
 ['Verduras','PAPA ZANAHORIA TOMATE LECHUGA CEBOLLA ZAPALLO APIO PEPINO CHOCLO ACELGA ESPINACA AJO'],
 ['La casa','COCINA LIVING DORMITORIO PATIO MESA SILLA CAMA PUERTA VENTANA SOFA LAMPARA TECHO'],
 ['Ropa','CAMISA PANTALON CHALECO ZAPATO CALCETIN GORRO BUFANDA CHAQUETA FALDA VESTIDO POLERA GUANTE'],
 ['Naturaleza','RIO MAR LAGO ARBOL FLOR NUBE SOL LUNA ESTRELLA VOLCAN PLAYA BOSQUE CERRO'],
 ['Meses del año','ENERO FEBRERO MARZO ABRIL MAYO JUNIO JULIO AGOSTO OCTUBRE NOVIEMBRE DICIEMBRE SEPTIEMBRE'],
 ['Días y momentos','LUNES MARTES MIERCOLES JUEVES VIERNES SABADO DOMINGO TARDE NOCHE HOY AYER MEDIODIA'],
 ['Música','GUITARRA PIANO TAMBOR CUECA TONADA CANTO RADIO VIOLIN FLAUTA ARPA BOLERO TANGO'],
 ['Deportes','FUTBOL TENIS NATACION CICLISMO RODEO BOXEO GOLF ATLETISMO REMO BASQUETBOL CAMINATA'],
 ['Transporte','AUTO BUS TREN AVION BARCO METRO MICRO TAXI CAMION BICICLETA MOTO LANCHA'],
 ['Aves','LORO LOICA TORDO CONDOR GAVIOTA PALOMA CHINCOL ZORZAL PINGUINO GARZA BUHO JILGUERO'],
 ['Flores','ROSA CLAVEL LIRIO COPIHUE TULIPAN MARGARITA GIRASOL DALIA ORQUIDEA AZUCENA VIOLETA'],
 ['Cosas de cocina','OLLA SARTEN CUCHARA TENEDOR CUCHILLO PLATO TAZA VASO TETERA FUENTE PAILA HORNO'],
 ['La familia','MADRE PADRE ABUELA ABUELO HIJO HIJA TIO TIA PRIMO NIETO SOBRINA HERMANO'],
 ['Salud','HOSPITAL CAMILLA REMEDIO JARABE VENDA PULSO SUERO RECETA VACUNA CLINICA TERMOMETRO'],
 ['Bebidas','AGUA LECHE JUGO CAFE MATE CHICHA LIMONADA BEBIDA CHOCOLATE YOGURT TE'],
 ['Herramientas','MARTILLO SERRUCHO CLAVO TORNILLO ALICATE TALADRO PALA RASTRILLO HACHA LIJA BROCHA'],
 ['Países','CHILE PERU BOLIVIA ARGENTINA BRASIL MEXICO ITALIA FRANCIA CUBA URUGUAY PARAGUAY ALEMANIA'],
 ['Juegos de antes','TROMPO VOLANTIN EMBOQUE RAYUELA BOLITAS DOMINO NAIPES LOTERIA CACHIPUN TACATACA']
];
function sopaEtapa(i){
  var b=Math.floor(i/10);
  var tam=[8,9,10,11,12][b];
  var dir=[['h'],['h','v'],['h','v'],['h','v','d'],['h','v','d','hi','vi']][b];
  var cant=[4,5,6,7,8][b]+(i%10>=5?1:0);
  var t=TEMAS[i%TEMAS.length];
  var lista=t[1].split(' ').filter(function(w){return w.length<=tam;});
  var palabras=mezclar(lista,azar(1000+i)).slice(0,Math.min(cant,lista.length));
  return {tam:tam,dir:dir,tema:t[0],palabras:palabras};
}
function sopaTexto(e){return e.tema+' · '+e.palabras.length+' palabras';}

/* ================= Refranes ================= */
var REFRANES=[
 ['Más vale pájaro en mano','que cien volando'],['Si el río suena','es porque piedras trae'],['Dime con quién andas','y te diré quién eres'],
 ['Camarón que se duerme','se lo lleva la corriente'],['A caballo regalado','no se le miran los dientes'],['Al que madruga','Dios lo ayuda'],
 ['Más sabe el diablo por viejo','que por diablo'],['En casa de herrero','cuchillo de palo'],['Perro que ladra','no muerde'],
 ['A buen entendedor','pocas palabras'],['Ojos que no ven','corazón que no siente'],['Más vale tarde','que nunca'],
 ['El que mucho abarca','poco aprieta'],['No por mucho madrugar','amanece más temprano'],['Del dicho al hecho','hay mucho trecho'],
 ['Agua que no has de beber','déjala correr'],['El que nace chicharra','muere cantando'],['Cría cuervos','y te sacarán los ojos'],
 ['Al mal tiempo','buena cara'],['Más vale prevenir','que curar'],['No hay mal','que por bien no venga'],
 ['Quien siembra vientos','recoge tempestades'],['El que busca','encuentra'],['Poco a poco','se va lejos'],
 ['Donde manda capitán','no manda marinero'],['En boca cerrada','no entran moscas'],['Ladrón que roba a ladrón','tiene cien años de perdón'],
 ['Más vale solo','que mal acompañado'],['No dejes para mañana','lo que puedes hacer hoy'],['A falta de pan','buenas son tortas'],
 ['Al pan, pan','y al vino, vino'],['Cada loco','con su tema'],['Dios aprieta','pero no ahoga'],
 ['El hábito','no hace al monje'],['El tiempo','lo cura todo'],['Hierba mala','nunca muere'],
 ['La práctica','hace al maestro'],['Lo que no mata','engorda'],['Barriga llena','corazón contento'],
 ['De tal palo','tal astilla'],
 ['No hay peor sordo','que el que no quiere oír'],['Ojo por ojo','diente por diente'],['Quien mal anda','mal acaba'],
 ['Zapatero','a tus zapatos'],['Vísteme despacio','que voy apurado'],['Un clavo','saca otro clavo'],
 ['Tanto va el cántaro al agua','que al final se rompe'],['Sobre gustos','no hay nada escrito'],['Quien ríe último','ríe mejor'],
 ['Para muestra','basta un botón'],['Nunca es tarde','si la dicha es buena'],['No todo lo que brilla','es oro'],
 ['Mal de muchos','consuelo de tontos'],['Las apariencias','engañan'],['La curiosidad','mató al gato'],
 ['Hombre prevenido','vale por dos'],['Genio y figura','hasta la sepultura'],['El que la hace','la paga'],
 ['Echando a perder','se aprende'],['Cuentas claras','conservan amistades'],['Aunque la mona se vista de seda','mona se queda'],
 ['A palabras necias','oídos sordos'],['A Dios rogando','y con el mazo dando'],['El que se fue a Sevilla','perdió su silla'],
 ['Gato con guantes','no caza ratones'],['Más vale maña','que fuerza'],['Mucho ruido','y pocas nueces'],
 ['Quien no arriesga','no gana'],['Una golondrina','no hace verano'],['El que espera','desespera'],
 ['Amor con amor','se paga'],['Árbol que nace torcido','jamás su tronco endereza'],['Cada uno cosecha','lo que siembra'],
 ['Más vale ponerse una vez colorado','que cien veces amarillo'],['Pájaro que comió','voló'],['Al ojo del amo','engorda el caballo'],
 ['Cuando el gato no está','los ratones bailan'],['El que tiene tienda','que la atienda'],['Quien bien te quiere','te hará llorar'],
 ['A quien Dios se lo da','San Pedro se lo bendiga']
];
function refEtapa(i){
  var opc=i<15?2:i<35?3:4;
  var pool=i<15?40:i<35?70:REFRANES.length;
  var idx=mezclar(Array.apply(null,{length:pool}).map(function(_,k){return k;}),azar(5000+i)).slice(0,5);
  return {opc:opc, idx:idx, alreves:i>=40};
}
function refTexto(e){return '5 refranes · '+e.opc+' opciones'+(e.alreves?' · al revés':'');}

var JUEGOS=[
  {id:'memorice',nombre:'Memorice',emo:'🃏',desc:'Da vuelta las cartas y encuentra las parejas iguales.',etapa:memoEtapa,texto:memoTexto},
  {id:'sopa',nombre:'Sopa de letras',emo:'🔤',desc:'Busca las palabras escondidas entre las letras.',etapa:sopaEtapa,texto:sopaTexto},
  {id:'refranes',nombre:'Completa el refrán',emo:'💬',desc:'Elige la parte que falta de cada dicho popular.',etapa:refEtapa,texto:refTexto}
];
function juego(id){for(var i=0;i<JUEGOS.length;i++) if(JUEGOS[i].id===id) return JUEGOS[i];}

/* ================= Pantallas ================= */
function portada(){
  app.innerHTML=UI.barra('Juegos para la memoria')+'<main class="wrap">'+
    '<div class="recuadro"><h3>Ejercita tu mente</h3><p style="margin:0">Jugar un rato cada día ayuda a mantener la memoria y la atención, sobre todo durante una hospitalización. Cada juego tiene <b>50 etapas</b>: empieza en <b>Fácil</b> y avanza a tu ritmo. Al terminar una etapa se abre la siguiente.</p></div>'+
    '<div class="lista">'+JUEGOS.map(function(j){
      var tot=completadas(j.id);
      return '<a class="card juego-card" href="#/juegos/'+j.id+'"><div class="mini lista-ico juego-emo">'+j.emo+'</div>'+
        '<div class="card-txt"><h3>'+j.nombre+'</h3><p>'+j.desc+'</p><span class="dentro">'+tot+' de '+TOTAL+' etapas completadas</span>'+
        '<span class="progreso" aria-hidden="true"><i style="width:'+(100*tot/TOTAL)+'%"></i></span></div></a>';
    }).join('')+'</div></main>'+UI.pie();
  document.getElementById('volver').addEventListener('click',function(){UI.volver('');});
}

function etapas(j){
  var sig=siguienteEtapa(j.id), tot=completadas(j.id);
  var html='<div class="continuar"><div><b>'+tot+' de '+TOTAL+'</b> etapas completadas</div>'+
    '<a class="btn-prim" href="#/juegos/'+j.id+'/'+(sig+1)+'">'+(tot?'Continuar: etapa '+(sig+1):'Empezar: etapa 1')+'</a></div>';
  NIVELES.forEach(function(nv){
    var items='';
    for(var i=nv.desde;i<=nv.hasta;i++){
      var ok=abierta(j.id,i), est=estrellas(j.id,i);
      items+= ok
        ? '<a class="nro'+(est?' hecha':'')+(i===sig?' actual':'')+'" href="#/juegos/'+j.id+'/'+(i+1)+'" aria-label="Etapa '+(i+1)+(est?', '+est+' estrellas':'')+'"><b>'+(i+1)+'</b><span class="est">'+txtEstrellas(est)+'</span></a>'
        : '<span class="nro cerrada" aria-label="Etapa '+(i+1)+' bloqueada"><b>'+(i+1)+'</b><span>🔒</span></span>';
    }
    html+='<div class="seccion" style="color:'+nv.c+'">'+nv.n+' <small class="rango">etapas '+(nv.desde+1)+' a '+(nv.hasta+1)+'</small></div><div class="nros">'+items+'</div>';
  });
  app.innerHTML=UI.barra(j.nombre)+'<main class="wrap"><p class="ayuda" style="margin-top:16px">'+j.desc+' Las etapas se ponen más difíciles a medida que avanzas.</p>'+html+'</main>'+UI.pie();
  document.getElementById('volver').addEventListener('click',function(){UI.volver('/juegos');});
  var act=app.querySelector('.nro.actual'); if(act && sig>9) act.scrollIntoView({block:'center'});
}

function marco(j,i,e,cuerpo){
  var nv=NIVELES[nivelDe(i)];
  app.innerHTML=UI.barra(j.nombre+' · Etapa '+(i+1))+'<main class="wrap juego">'+
    '<div class="juego-info"><span class="tag" style="background:'+nv.c+'">'+nv.n+' · '+(i+1)+' de '+TOTAL+'</span><span id="marcador"></span></div>'+cuerpo+
    '<div id="fin" class="fin oculto" role="dialog" aria-live="polite"></div></main>';
  document.getElementById('volver').addEventListener('click',function(){UI.volver('/juegos/'+j.id);});
}

function terminar(j,i,n,mensaje){
  marcar(j.id,i,n);
  var hay=i+1<TOTAL;
  var f=document.getElementById('fin');
  f.innerHTML='<div class="fin-caja"><div class="fin-est">'+txtEstrellas(n)+'</div><h3>'+(hay?'¡Muy bien!':'¡Completaste las 50 etapas!')+'</h3><p>'+mensaje+'</p>'+
    '<div class="fin-btns">'+(hay?'<a class="btn-prim" href="#/juegos/'+j.id+'/'+(i+2)+'">Siguiente etapa ('+(i+2)+')</a>':'<a class="btn-prim" href="#/juegos">Ver otros juegos</a>')+
    '<button class="btn-sec" id="otraVez">Jugar de nuevo</button><a class="btn-sec" href="#/juegos/'+j.id+'">Ver etapas</a></div></div>';
  f.classList.remove('oculto');
  document.getElementById('otraVez').addEventListener('click',function(){mostrar(app,[j.id,String(i+1)]);});
  f.querySelector('.btn-prim').focus();
}

/* ---------- Memorice ---------- */
function memorice(j,i){
  var e=memoEtapa(i);
  var base=e.set?SETS[e.set]:VARIADAS;
  var figs=mezclar(base).slice(0,e.pares);
  var cartas=mezclar(figs.concat(figs));
  var ayuda=e.vistazo?'Mira bien: al comienzo verás todas las cartas por un momento. Luego toca dos cartas; si son iguales, quedan dadas vuelta.':
    e.set?'Todas las cartas son '+NOMBRES_SET[e.set]+', ¡fíjate bien en los detalles! Toca dos cartas; si son iguales, quedan dadas vuelta.':
    'Toca dos cartas. Si son iguales, quedan dadas vuelta.';
  marco(j,i,e,'<p class="ayuda">'+ayuda+'</p>'+
    '<div class="memo" style="grid-template-columns:repeat('+e.cols+',1fr)">'+cartas.map(function(f,k){
      return '<button class="carta" data-k="'+k+'" aria-label="Carta '+(k+1)+'"><span class="cara">'+f+'</span></button>';
    }).join('')+'</div>');
  var abiertas=[], jugadas=0, pares=0, bloqueo=false;
  var marc=document.getElementById('marcador');
  function info(){marc.textContent='Parejas: '+pares+' de '+e.pares+' · Intentos: '+jugadas;}
  info();
  var todas=app.querySelectorAll('.carta');
  if(e.vistazo){
    bloqueo=true; todas.forEach(function(b){b.classList.add('vista');});
    setTimeout(function(){todas.forEach(function(b){b.classList.remove('vista');}); bloqueo=false;},e.vistazo*1000);
  }
  todas.forEach(function(b){
    b.addEventListener('click',function(){
      if(bloqueo||b.classList.contains('vista')) return;
      b.classList.add('vista'); abiertas.push(b);
      if(abiertas.length<2) return;
      jugadas++;
      var a=abiertas[0], c=abiertas[1]; abiertas=[];
      if(cartas[+a.dataset.k]===cartas[+c.dataset.k]){
        a.classList.add('ok'); c.classList.add('ok'); pares++; info();
        if(pares===e.pares){
          var n=jugadas<=Math.ceil(e.pares*1.5)?3:jugadas<=e.pares*2.2?2:1;
          setTimeout(function(){terminar(j,i,n,'Encontraste las '+e.pares+' parejas en '+jugadas+' intentos.');},500);
        }
      } else {
        info(); bloqueo=true;
        setTimeout(function(){a.classList.remove('vista'); c.classList.remove('vista'); bloqueo=false;},1100);
      }
    });
  });
}

/* ---------- Sopa de letras ---------- */
var DIRS={h:[0,1],v:[1,0],d:[1,1],hi:[0,-1],vi:[-1,0]};
function crearSopa(e){
  var palabras=e.palabras.slice().sort(function(a,b){return b.length-a.length;});
  while(palabras.length){
    for(var intento=0;intento<150;intento++){
      var n=e.tam, g=[], pos={}, ok=true;
      for(var r=0;r<n;r++){g.push([]); for(var c=0;c<n;c++) g[r].push('');}
      for(var p=0;p<palabras.length&&ok;p++){
        var w=palabras[p], puesto=false;
        for(var t=0;t<300&&!puesto;t++){
          var d=DIRS[e.dir[Math.floor(Math.random()*e.dir.length)]];
          var r0=Math.floor(Math.random()*n), c0=Math.floor(Math.random()*n);
          var r1=r0+d[0]*(w.length-1), c1=c0+d[1]*(w.length-1);
          if(r1<0||r1>=n||c1<0||c1>=n) continue;
          var cabe=true;
          for(var k=0;k<w.length;k++){var ch=g[r0+d[0]*k][c0+d[1]*k]; if(ch&&ch!==w[k]){cabe=false;break;}}
          if(!cabe) continue;
          for(k=0;k<w.length;k++) g[r0+d[0]*k][c0+d[1]*k]=w[k];
          pos[w]=[r0,c0,r1,c1]; puesto=true;
        }
        if(!puesto) ok=false;
      }
      if(!ok) continue;
      var L='ABCDEFGHIJLMNOPRSTUV';
      for(r=0;r<n;r++) for(c=0;c<n;c++) if(!g[r][c]) g[r][c]=L[Math.floor(Math.random()*L.length)];
      return {g:g,pos:pos,palabras:palabras};
    }
    palabras=palabras.slice(1);
  }
}
function sopa(j,i){
  var e=sopaEtapa(i), s=crearSopa(e), n=e.tam;
  var palabras=e.palabras.filter(function(w){return s.pos[w];});
  var ayudaDir=e.dir.length===1?'Las palabras están escritas de izquierda a derecha.':
    e.dir.indexOf('hi')>=0?'Las palabras pueden estar en cualquier dirección, incluso al revés.':
    e.dir.indexOf('d')>=0?'Las palabras pueden estar hacia el lado, hacia abajo o en diagonal.':'Las palabras pueden estar hacia el lado o hacia abajo.';
  var celdas='';
  for(var r=0;r<n;r++) for(var c=0;c<n;c++) celdas+='<button class="letra" data-r="'+r+'" data-c="'+c+'">'+s.g[r][c]+'</button>';
  marco(j,i,e,'<p class="ayuda">Tema: <b>'+e.tema+'</b>. Toca la <b>primera</b> letra y luego la <b>última</b> letra de cada palabra. '+ayudaDir+'</p>'+
    '<div class="sopa" style="grid-template-columns:repeat('+n+',1fr);font-size:'+(n<=8?'1.25em':n<=10?'1.05em':'.9em')+'">'+celdas+'</div>'+
    '<ul class="palabras">'+palabras.map(function(w){return '<li data-w="'+w+'">'+w+'</li>';}).join('')+'</ul>');
  var marc=document.getElementById('marcador'), hallado={}, nh=0, inicio=null, errores=0;
  function info(){marc.textContent='Encontradas: '+nh+' de '+palabras.length;}
  info();
  function celda(r,c){return app.querySelector('.letra[data-r="'+r+'"][data-c="'+c+'"]');}
  app.querySelectorAll('.letra').forEach(function(b){
    b.addEventListener('click',function(){
      var r=+b.dataset.r, c=+b.dataset.c;
      if(!inicio){inicio=[r,c]; b.classList.add('sel'); return;}
      var a=inicio; inicio=null; celda(a[0],a[1]).classList.remove('sel');
      if(a[0]===r&&a[1]===c) return;
      for(var w in s.pos){
        var p=s.pos[w];
        if(hallado[w]) continue;
        if((p[0]===a[0]&&p[1]===a[1]&&p[2]===r&&p[3]===c)||(p[2]===a[0]&&p[3]===a[1]&&p[0]===r&&p[1]===c)){
          hallado[w]=true; nh++;
          var dr=Math.sign(p[2]-p[0]), dc=Math.sign(p[3]-p[1]);
          for(var k=0;k<w.length;k++) celda(p[0]+dr*k,p[1]+dc*k).classList.add('hall');
          app.querySelector('.palabras li[data-w="'+w+'"]').classList.add('lista-ok');
          info();
          if(nh===palabras.length){
            var est=errores<=1?3:errores<=4?2:1;
            setTimeout(function(){terminar(j,i,est,'Encontraste todas las palabras del tema '+e.tema.toLowerCase()+'.');},400);
          }
          return;
        }
      }
      errores++;
      b.classList.add('mal'); setTimeout(function(){b.classList.remove('mal');},500);
    });
  });
}

/* ---------- Refranes ---------- */
function refranes(j,i){
  var e=refEtapa(i);
  var lista=mezclar(e.idx);
  var parte=e.alreves?0:1;
  var q=0, aciertos=0, N=lista.length;
  marco(j,i,e,'<div id="pregunta"></div>');
  var marc=document.getElementById('marcador');
  function siguiente(){
    if(q===N){
      var n=aciertos>=N?3:aciertos>=N-2?2:1;
      terminar(j,i,n,'Acertaste '+aciertos+' de '+N+' refranes.');
      return;
    }
    marc.textContent='Refrán '+(q+1)+' de '+N+' · Aciertos: '+aciertos;
    var r=REFRANES[lista[q]], correcta=r[parte];
    var otros=mezclar(REFRANES.map(function(x){return x[parte];}).filter(function(f){return f!==correcta;})).slice(0,e.opc-1);
    var ops=mezclar(otros.concat([correcta]));
    var div=document.getElementById('pregunta');
    div.innerHTML=(e.alreves
      ? '<div class="refran">“… '+UI.esc(r[1])+'”</div><p class="ayuda">¿Cómo <b>empieza</b> este refrán?</p>'
      : '<div class="refran">“'+UI.esc(r[0])+' …”</div><p class="ayuda">¿Cómo <b>termina</b> este refrán?</p>')+
      '<div class="opciones">'+ops.map(function(o){return '<button class="opcion">'+UI.esc(o)+'</button>';}).join('')+'</div>';
    var listo=false;
    div.querySelectorAll('.opcion').forEach(function(b){
      b.addEventListener('click',function(){
        if(listo) return; listo=true;
        var bien=b.textContent===correcta;
        if(bien) aciertos++;
        div.querySelectorAll('.opcion').forEach(function(o){if(o.textContent===correcta) o.classList.add('bien');});
        if(!bien) b.classList.add('mal');
        div.insertAdjacentHTML('beforeend','<p class="respuesta">'+(bien?'¡Correcto! ':'La respuesta era: ')+'<b>“'+UI.esc(r[0])+', '+UI.esc(r[1])+'.”</b></p><button class="btn-prim" id="sig">'+(q+1<N?'Siguiente':'Ver resultado')+'</button>');
        document.getElementById('sig').addEventListener('click',function(){q++; siguiente();});
      });
    });
  }
  siguiente();
}

/* ================= Ruteo ================= */
function mostrar(contenedor,partes){
  app=contenedor; UI=window.UI;
  var j=juego(partes[0]);
  if(!j) return portada();
  var i=parseInt(partes[1],10)-1;
  if(isNaN(i)||i<0||i>=TOTAL||!abierta(j.id,i)) return etapas(j);
  if(j.id==='memorice') memorice(j,i);
  else if(j.id==='sopa') sopa(j,i);
  else refranes(j,i);
  window.scrollTo(0,0);
}
window.JUEGOS={mostrar:mostrar, _test:{memoEtapa:memoEtapa,sopaEtapa:sopaEtapa,refEtapa:refEtapa,crearSopa:crearSopa,REFRANES:REFRANES}};
})();
