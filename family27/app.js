/* AppSchooling 0.16 — exclusivamente Manzanín; con una sola mascota ilustrada · perfiles locales; avisos de academia con Firebase al activarlos; sin analítica.
   Datos de perfiles, rutinas y registros se conservan exclusivamente en este dispositivo. */
(() => {
'use strict';
// AppSchooling · iconografía propia de trazo manual. SVG integrado y disponible sin conexión.
const pictograms = {
 avisos:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3ZM10 21h4M12 2v2"/>',
 inicio:'<path d="M3 11.2 12 3l9 8.2v9H4v-9"/><path d="M9 20v-7h6v7"/><path d="M3 11h18"/>',
 planner:'<rect x="3.3" y="5" width="17.4" height="16" rx="1.4"/><path d="M7 3v5m10-5v5M4 10h16M8 14h3m3 0h3M8 18h3"/>',
 habitos:'<path d="M12 21V9"/><path d="M12 15C4 15 3 9 5 6c5-.5 8 3 7 9Zm0-4c0-7 4-10 8-10 2 6-2 11-8 10Z"/><path d="M4 21h16"/>',
 enfoque:'<circle cx="12" cy="13" r="8"/><path d="M12 13V8m0 5 3 2M9 2h6m-3 0v3m5.5 2.5 2-2"/>',
 avatar:'<path d="M12 7C8 3 3 6 3 12c0 6 4 10 9 9 5 1 9-3 9-9 0-6-5-9-9-5Z"/><path d="M12 7c0-3 1-5 4-6"/><path d="M12 7C8 3 6 3 5 3"/><circle cx="9" cy="13" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="13" r="1" fill="currentColor" stroke="none"/><path d="M9.5 16q2.5 2.5 5 0"/>',
 juego:'<path d="M6 8h12c2 0 4 2 4 5l-1 5c-.4 2-2 2.5-3.7 1.3L14 17h-4l-3.3 2.3C5 20.5 3.4 20 3 18l-1-5c0-3 2-5 4-5Z"/><path d="M6.5 13h5m-2.5-2.5v5"/><circle cx="16.2" cy="12" r="1"/><circle cx="19" cy="14" r="1"/>',
 calma:'<path d="M12 21C6 17 3 14 3 10A5 5 0 0 1 12 7a5 5 0 0 1 9 3c0 4-3 7-9 11Z"/><path d="M9 12h6m-3-3v6"/>',
 familia:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20v-2c0-4 3-6 6-6s6 2 6 6v2H2Zm12-7c3-1 8 1 8 6v1h-5"/>',
 ajustes:'<circle cx="12" cy="12" r="3.5"/><path d="M10 3h4l.6 2.2 2.3 1 2-.9 2.6 2.7-1.1 2 .8 2.3L23 13v3l-2.2.5-1 2.3.9 2-2.6 2-2-.8-2.2.8L14 24h-4l-.5-2.3-2.4-.8-2 .8-2.4-2.4.9-2L3 15H1v-3l2.2-.7 1-2.3-.9-2L6 4.4l2 .9 2.3-.8L10 3Z" transform="translate(0 -1) scale(1 .94)"/>',
 book:'<path d="M12 6C8 3 5 4 2 4v15c4-1 7-.5 10 2 3-2.5 6-3 10-2V4c-3 0-6-1-10 2Z"/><path d="M12 6v15M5 8h4m-4 4h4m6-4h4m-4 4h4"/>',
 bag:'<rect x="4" y="7" width="16" height="15" rx="3"/><path d="M8 7V5a4 4 0 0 1 8 0v2M8 13h8m-6 0v3h4v-3M3 12h1m16 0h1"/>',
 leaf:'<path d="M20 3C9 3 4 6 4 15c0 4 3 6 6 6 9 0 12-9 10-18Z"/><path d="M5 20c4-7 7-10 13-13"/>',
 ball:'<circle cx="12" cy="12" r="9"/><path d="m12 3-3 6 3 4 5-2 1-5M3 12l6-3m3 4 1 8m4-10 4 5M7 18l6 3"/>',
 fruit:'<path d="M12 8C8 4 2 7 3 13c1 6 5 9 9 7 4 2 8-1 9-7 1-6-5-9-9-5Z"/><path d="M12 8c0-3 1-5 4-6M12 6C8 1 5 3 5 3"/>',
 jump:'<path d="M3 20h18M3 15h5V9h6V5h7"/><path d="m10 19 3-3 3 3m-3-3v5"/>',
 memory:'<rect x="3" y="4" width="13" height="16" rx="1.5"/><path d="M8 8h3m-3 4h3M18 8h3v12h-3M17 4h4"/><path d="m5 16 3-2 3 2"/>',
 routine:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M8 8h1m3 0h5M8 13h1m3 0h5M8 18h1m3 0h5"/>',
 water:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/><path d="M9 17q1 2 3 2"/>',
 move:'<path d="M7 3h5l3 5-3 3-3-3-3 4M12 11l-1 5-6 5M11 16l6 5M16 7l5 2"/><circle cx="10" cy="3" r="2"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 spark:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 moon:'<path d="M20 15c-8 1-12-4-11-12a9 9 0 1 0 11 12Z"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 pencil:'<path d="M4 20l5-1 11-11-4-4L5 15l-1 5Z"/><path d="m14 6 4 4"/>'
};
function artIcon(key,extra=''){return `<svg class="as-icon ${extra}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pictograms[key]||pictograms.spark}</svg>`}

const BUILD='2.6';
const STORE='appschooling_manzanin09'; // instalación de prueba SEPARADA: sin restos de avatares antiguos
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=()=>dateKey(new Date());
const longDate=(iso)=>new Date(iso+'T12:00:00').toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'});
const DAYS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const cats={aprendizaje:{name:'Aprendizaje',icon:'📚',color:'mint'},salud:{name:'Vida saludable',icon:'🌱',color:'cream'},emocion:{name:'Bienestar emocional',icon:'💗',color:'pink'}};
const interests=['Experimentos','Arte','Naturaleza','Música','Ciencia','Deporte','Lectura','Videojuegos','Construcción','Cocina'];
const approaches=['Movimiento','Dibujar','Historias','Desafíos breves'];
// Sólo Manzanín aparece como personaje de la aplicación.
// Los perfiles heredados se conservan; sólo cambia la representación de su acompañante.
const manzaninRoles=[
 {id:'saludo',label:'Mi Manzanín',short:'Mi Manzanín',emote:'¡Hola! Estoy contigo.',color:'#f3ebd4'},
 {id:'estudioso',label:'Estudioso',short:'Estudioso',emote:'¡Seguimos aprendiendo!',color:'#ffe3e6'},
 {id:'deportista',label:'Deportista',short:'Deportista',emote:'¡A moverse!',color:'#e1f5ff'},
 {id:'lector',label:'Lector',short:'Lector',emote:'¡Una nueva historia!',color:'#fff1ce'},
 {id:'artista',label:'Artista',short:'Artista',emote:'¡Qué creatividad!',color:'#ffdfd8'},
 {id:'explorador',label:'Aventurero',short:'Aventurero',emote:'¡Exploremos juntos!',color:'#e1f6df'},
 {id:'calma',label:'En calma',short:'En calma',emote:'Vamos con tranquilidad.',color:'#efdefc'},
 {id:'hidratacion',label:'Con mi agua',short:'Mi agua',emote:'¡Muy bien!',color:'#dcf4fc'},
 {id:'tecnologico',label:'Tecnológico',short:'Tecnológico',emote:'¡Listos para descubrir!',color:'#d4f0ff'},
 {id:'celebracion',label:'Fiestero',short:'Fiestero',emote:'¡Maravilloso!',color:'#ffe0e1'}
];
const wardrobe=[
 {id:'gafas',name:'Gafas',style:'estudioso'}, {id:'gorra',name:'Gorra',style:'deportista'},
 {id:'boina',name:'Boina',style:'artista'}, 
 {id:'audifonos',name:'Audífonos',style:'tecnologico'}, {id:'mochila',name:'Mochila',style:'explorador'},
 {id:'bicicleta',name:'Bicicleta',style:'deportista'}, 
 {id:'libro',name:'Libro',style:'lector'}, {id:'tablet',name:'Tablet',style:'tecnologico'},
 {id:'muneco',name:'Muñeco',style:'calma'}, {id:'chaqueta',name:'Chaqueta',style:'explorador'},
 {id:'delantal',name:'Delantal',style:'estudioso'}, {id:'jardinera',name:'Jardinera',style:'deportista'}
];
const avatarDefault=()=>({manzaninPose:'lector',manzaninAccessory:''});
function avatarConfig(p={}){
 const pose=manzaninRoles.some(x=>x.id===p.manzaninPose)?p.manzaninPose:'lector';
 const raw=Array.isArray(p.manzaninAccessories)?p.manzaninAccessories:p.manzaninAccessory?[p.manzaninAccessory]:[];
 const accessory=[...new Set(raw)].filter(id=>wardrobe.some(a=>a.id===id));
 return {pose,accessory};
}

function avatarSVG(p={},size=160,animated=false,motion='idle'){
 return window.AppSchoolingManzanin.render(avatarConfig(p).pose,size,animated,motion||'idle');
}

const moods=[{id:'alegre',icon:'😊',label:'Alegre'},{id:'tranquilo',icon:'😌',label:'Tranquilo/a'},{id:'frustrado',icon:'😣',label:'Frustrado/a'},{id:'preocupado',icon:'😟',label:'Preocupado/a'},{id:'cansado',icon:'😴',label:'Cansado/a'}];
const contexts=[{id:'inicio',name:'Me cuesta comenzar'},{id:'estudio',name:'Me atasqué estudiando'},{id:'pantallas',name:'Es difícil dejar la pantalla'},{id:'transicion',name:'Cambiar de actividad'},{id:'convivencia',name:'Tuvimos un conflicto'}];
const catalog=[
 {id:'lectura',icon:'📖',title:'Lectura a mi ritmo',cat:'aprendizaje',desc:'Elegir qué leer y dedicarle un momento breve.'},
 {id:'preparar',icon:'🧩',title:'Preparar mis materiales',cat:'aprendizaje',desc:'Dejar a mano lo necesario antes de comenzar.'},
 {id:'repaso',icon:'🧠',title:'Recordar lo aprendido',cat:'aprendizaje',desc:'Explicar con mis palabras una idea del día.'},
 {id:'agua',icon:'💧',title:'Hacer una pausa para beber agua',cat:'salud',desc:'Revisar si necesito agua, sin metas rígidas.'},
 {id:'movimiento',icon:'🏃',title:'Mover mi cuerpo',cat:'salud',desc:'Jugar, caminar, bailar o estirarme.'},
 {id:'pantallas',icon:'📵',title:'Acordar una pausa de pantalla',cat:'salud',desc:'Practicar un cierre anticipado y amable.'},
 {id:'respirar',icon:'🌬️',title:'Pausa de respiración',cat:'emocion',desc:'Respirar con calma, sin forzar.'},
 {id:'emocion',icon:'💛',title:'Nombrar cómo me siento',cat:'emocion',desc:'Identificar una emoción sin juzgarla.'},
 {id:'agradecer',icon:'✨',title:'Reconocer un esfuerzo',cat:'emocion',desc:'Recordar qué me ayudó hoy.'}
];
const baseProfile=()=>({id:'demo',name:'Alex',age:9,avatar:'',...avatarDefault(),interests:['Naturaleza','Lectura'],approach:'Movimiento',goals:[{id:'g1',title:'Preparar mis materiales antes de empezar',cat:'aprendizaje'},{id:'g2',title:'Alternar estudio con pausas de movimiento',cat:'salud'}],habits:['preparar','agua','movimiento','respirar'],habitsDone:{},water:{},gameBest:0,tasks:[{id:'t1',title:'Lectura libre',date:today(),cat:'aprendizaje',done:false},{id:'t2',title:'Paseo o juego activo',date:today(),cat:'salud',done:false}],moods:[],goalDone:{}});
const defaults=()=>({profiles:[{...baseProfile(),name:'Mi familia',tasks:[],goals:[],habits:[]}],activeId:'demo',demo:true,settings:{reminders:false,study:'10:00',water:'12:00',rest:'17:00',notificationLog:{}},created:Date.now()});
let state;try{state=JSON.parse(localStorage.getItem(STORE))||defaults()}catch{state=defaults()}
if(!Array.isArray(state.profiles)||!state.profiles.length)state=defaults();
if(!state.settings)state.settings=defaults().settings;state.profiles.forEach(p=>{if(!p.water||typeof p.water!=='object')p.water={};if(typeof p.gameBest!=='number')p.gameBest=0;if(!manzaninRoles.some(x=>x.id===p.manzaninPose))p.manzaninPose='lector';if(!wardrobe.some(x=>x.id===p.manzaninAccessory))p.manzaninAccessory='';if(!Array.isArray(p.manzaninAccessories))p.manzaninAccessories=p.manzaninAccessory?[p.manzaninAccessory]:[];p.favoriteMelody=window.AppSchoolingCalmMusic.normalizeId(p.favoriteMelody)});
let page='inicio',modal='',dateSelected=today(),selectedMood='frustrado',selectedContext='estudio',selectedCat='todos',focusLength=15,focusBreak=5,focus={running:false,phase:'enfoque',remaining:900,endsAt:null},breathe={running:false,phase:'in',endAt:null,seconds:0,cycles:0},timerHandle=null,breathHandle=null,toastTimer=null,selectedTool='dibujar',celebrationTimer=null,melodyStop=null,game={running:false,score:0,time:30,player:.5,items:[],frame:0,last:0,raf:null},musicObjectUrl=null;
let avatarGesture='',routineTab='agenda',manzaninTab='personaje';
// AppSchooling 0.5: cuatro experiencias lúdicas, todas opcionales y sin compras.
let selectedGame='frutas';
let runner={x:.16,round:0,score:0,jumping:false,locked:false,finished:false,question:-1};
const quizzes=[
 {q:'¿Cuánto es 4 + 3?',answers:['6','7','8'],correct:1,help:'Cuenta cuatro y agrega tres más.'},
 {q:'¿Cuál de estas palabras nombra una fruta?',answers:['Bosque','Manzana','Rápido'],correct:1,help:'Piensa en un alimento que crece en los árboles.'},
 {q:'¿Cuál ayuda a cuidar nuestro planeta?',answers:['Separar residuos','Tirar papeles al suelo','Dejar luces encendidas'],correct:0,help:'Piensa en una acción de cuidado del entorno.'},
 {q:'¿Cuánto es 6 + 5?',answers:['10','11','12'],correct:1,help:'Prueba contar desde seis.'},
 {q:'¿Cuál palabra describe una emoción?',answers:['Alegría','Mesa','Ventana'],correct:0,help:'Piensa en cómo te puedes sentir.'},
 {q:'¿Qué actividad te ayuda a moverte?',answers:['Estirarte suavemente','Mirar una pantalla','Quedarte quieto todo el día'],correct:0,help:'El movimiento puede adaptarse a cada persona.'}
];
function quizForRound(p=current()){
 const younger=[
  {q:'¿Cuánto es 4 + 3?',answers:['6','7','8'],correct:1,help:'Cuenta cuatro y agrega tres más.'},
  {q:'¿Cuál de estas palabras nombra una fruta?',answers:['Bosque','Manzana','Rápido'],correct:1,help:'Piensa en un alimento que crece en los árboles.'},
  {q:'¿Qué acción ayuda a cuidar una planta?',answers:['Regarla cuando lo necesita','Romper sus hojas','Dejarla sin luz ni agua'],correct:0,help:'Piensa qué necesita una planta para vivir.'}
 ];
 const older=[
  {q:'¿Cuánto es 6 × 4?',answers:['20','24','26'],correct:1,help:'Prueba sumar seis cuatro veces.'},
  {q:'¿Qué oración presenta una opinión?',answers:['El agua puede congelarse','Creo que leer es divertido','La semana tiene siete días'],correct:1,help:'Identifica una idea que puede variar entre personas.'},
  {q:'¿Qué acción reduce residuos?',answers:['Reutilizar un material','Usar más envoltorios','Desechar todo de inmediato'],correct:0,help:'Busca una manera de aprovechar materiales.'}
 ];
 return (p.age<=8?younger:older)[runner.round%3];
}
const pairs=[{id:'alegria',emotion:'alegre',b:'Alegría'},{id:'calma',emotion:'tranquilo',b:'Calma'},{id:'frustracion',emotion:'frustrado',b:'Frustración'},{id:'preocupacion',emotion:'preocupado',b:'Preocupación'},{id:'cansancio',emotion:'cansado',b:'Cansancio'},{id:'tristeza',emotion:'triste',b:'Tristeza'}];
const shuffle=a=>a.map(x=>({x,r:Math.random()})).sort((a,b)=>a.r-b.r).map(x=>x.x);
const freshMemory=()=>({cards:shuffle(pairs.flatMap(p=>[{id:p.id,label:p.b,emotion:p.emotion,kind:'icon'},{id:p.id,label:p.b,emotion:p.emotion,kind:'text'}])).map((c,i)=>({...c,uid:i})),open:[],solved:[],attempts:0,busy:false,timer:null});
let memory=freshMemory();
const routines=[{id:'preparar',icon:'🎒',name:'Preparo mis materiales'},{id:'aprender',icon:'📖',name:'Aprendo a mi ritmo'},{id:'pausa',icon:'🌿',name:'Hago una pausa'},{id:'juego',icon:'🎮',name:'Juego o tomo una pausa'}];
let routineOrder=routines.map(x=>x.id);
const exercises=[
 {id:'estiro',icon:'🌤️',name:'Me estiro con Manzanín',time:30,desc:'Movilidad suave para descansar del escritorio',steps:['De pie o sentado, sube los brazos con comodidad.','Estira un costado y después el otro, sin forzar.','Baja los brazos y comprueba cómo te sientes.']},
 {id:'descanso',icon:'💚',name:'Mi pausa tranquila',time:30,desc:'Pausa de calma con Manzanín',steps:['Busca una postura que te resulte cómoda.','Relaja tus hombros y mandíbula.','Respira naturalmente sin contener el aire.']},
 {id:'balanceo',icon:'🎵',name:'Me balanceo con música',time:30,desc:'Movimiento suave de brazos y tronco',steps:['Deja los brazos relajados.','Mueve suavemente el tronco si te resulta cómodo.','Detente cuando quieras y descansa.']},
 {id:'brazos',icon:'🪁',name:'Brazos al aire',time:25,desc:'Movilidad cuidadosa de hombros',steps:['Abre los brazos sin tensión.','Haz movimientos pequeños y lentos.','Baja los brazos y suéltalos.']},
 {id:'activo',icon:'⭐',name:'Activo mis músculos',time:30,desc:'Activación amable antes de jugar',steps:['Abre y cierra las manos con suavidad.','Mueve los hombros en círculos pequeños.','Si lo deseas, camina unos pasos en un espacio seguro.']},
 {id:'vista',icon:'👀',name:'Descanso mis ojos',time:30,desc:'Una pausa después de usar pantallas',steps:['Aparta la mirada de la pantalla.','Observa algo lejano unos segundos.','Parpadea con normalidad y descansa cuanto necesites.']}
];
let selectedExercise='estiro',exerciseClock=null,exerciseLeft=30,exerciseRunning=false;
const current=()=>state.profiles.find(p=>p.id===state.activeId)||state.profiles[0];
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(state))}catch{toast('El dispositivo no permitió guardar los datos.')}};
const completedHabits=(p,d=today())=>(p.habitsDone?.[d]||[]);
const checked=(p,id,d=today())=>completedHabits(p,d).includes(id);
const completedTasks=(p,d=today())=>p.tasks.filter(t=>t.date===d&&t.done).length;
const totalTasks=(p,d=today())=>p.tasks.filter(t=>t.date===d).length;
const greet=()=>{const h=new Date().getHours();return h<12?'¡Buenos días':h<19?'¡Buenas tardes':'¡Buenas noches'};
const greeting=()=>`${greet()}, ${e(current().name)}!`;
const color=(cat)=>cats[cat]?.color||'mint';

function avatarView(p,size=100,animated=false){return `<span class="avatar-figure">${avatarSVG(p,size,animated)}</span>`}
const companionLines=[
 '¿Qué aprendimos el día de hoy?',
 '¿Cuánto tiempo dedicamos a nuestro aprendizaje?',
 'Recuerda dejar todo organizado para tus clases virtuales.',
 'Eres un gran aprendiz.',
 'Podemos avanzar paso a paso.',
 'Si algo cuesta, podemos probar otra forma o pedir ayuda.'
];
const companionLine=p=>companionLines[Math.abs(Number(p.companionLine)||0)%companionLines.length];
const reactionLines={
 general:['¡Excelente!','¡Maravilloso!','¡Muy bien!','¡Qué alegría!'],
 agua:['¡Tu vaso quedó registrado!','¡Qué bien dedicarte un momento!','¡Una pausa para cuidarte!','¡Muy bien! Escuchar tu cuerpo también cuenta.'],
 objetivo:['¡Excelente elección!','¡Muy bien! Ya tienes un objetivo.','¡Puedes avanzar a tu propio ritmo!'],
 habito:['¡Registraste tu hábito!','¡Cada intento cuenta!','¡Qué bien dedicar un momento a tu rutina!'],
 estudio:['¡Perfecto! ¡Lo lograste!','¡Terminaste tu tiempo de concentración!','¡Muy buen esfuerzo!'],
 pausa:['Todos necesitamos un descanso de vez en cuando.','Una pausa también es parte de aprender.','Descansamos y luego elegimos cómo seguir.'],
 juego:['¡Qué divertido!','¡Genial! Gracias por jugar.','¡Maravilloso! Terminó esta partida.'],
 emocion:['Gracias por contarnos cómo te sientes.','Tus emociones merecen ser escuchadas.','Puedes tomarte el tiempo que necesites.']
};
function dance(reason='',context='general',options={}){
 const p=current(),a=manzaninRoles.find(x=>x.id===avatarConfig(p).pose)||manzaninRoles[0];
 const pool=reactionLines[context]||reactionLines.general;
 p.reactionCounts=p.reactionCounts&&typeof p.reactionCounts==='object'?p.reactionCounts:{};
 const count=Math.max(0,Math.floor(Number(p.reactionCounts[context])||0));
 p.reactionCounts[context]=count+1;save();
 const phrase=options.headline||pool[count%pool.length],gentle=context==='emocion'||context==='pausa';
 const actions=context==='agua'?['saludo','clap','dance','catch']:gentle?['calma','saludo']:['clap','dance','saludo'];
 const motion=options.motion||actions[count%actions.length];
 const root=document.createElement('div');root.className='celebrate-overlay companion-mode message-'+context;root.setAttribute('role','status');root.setAttribute('aria-live','polite');root.setAttribute('aria-label',phrase);
 root.innerHTML=`<div class="celebrate-box emote-${a.id}"><div class="companion-avatar">${avatarSVG(p,132,true,motion)}</div><h3>${e(phrase)}</h3><p>${e(reason||a.emote)}</p><button type="button" class="button small" data-action="dismissCelebration" aria-label="Cerrar mensaje de Manzanín">Seguir</button></div>`;
 document.querySelectorAll('.celebrate-overlay').forEach(x=>x.remove());document.body.append(root);syncNavigationClearance();window.AppSchoolingManzanin.mount();
 clearTimeout(celebrationTimer);celebrationTimer=setTimeout(()=>root.remove(),gentle?8500:7000);
}
function clearCompanionMessage(){clearTimeout(celebrationTimer);document.querySelectorAll('.celebrate-overlay').forEach(x=>x.remove())}
let navigationSizeObserver=null,navigationObserved=null;
function syncNavigationClearance(){
 const nav=document.querySelector?.('.mobile-nav'),rect=nav?.getBoundingClientRect?.(),height=rect?Math.max(0,rect.height):0;
 document.documentElement.style?.setProperty('--bottom-navigation-height',height+'px');
 if(nav!==navigationObserved&&typeof ResizeObserver==='function'){navigationSizeObserver?.disconnect();navigationObserved=nav;if(nav){navigationSizeObserver=new ResizeObserver(syncNavigationClearance);navigationSizeObserver.observe(nav)}}
}
window.addEventListener?.('resize',syncNavigationClearance);
window.visualViewport?.addEventListener('resize',syncNavigationClearance);
function getWater(p){const n=Number(p.water?.[today()]||0);return Number.isFinite(n)?Math.max(0,Math.min(30,n)):0}
function recordWater(delta){const p=current();p.water=p.water||{};const before=getWater(p);p.water[today()]=Math.max(0,Math.min(30,before+delta));save();render();if(delta>0&&p.water[today()]>before)dance('Un vaso anotado en tu registro de hoy.','agua')}
const tools=[
 {id:'dibujar',icon:'🎨',name:'Dibujar lo que siento',moods:['frustrado','preocupado','alegre'],steps:['Elige un color para representar lo que sientes.','Dibuja sin preocuparte por que quede bonito.','Si quieres, cuenta qué significa tu dibujo.']},
 {id:'mover',icon:'🎵',name:'Moverme con Manzanín',moods:['cansado','frustrado'],steps:['Ponte de pie si te resulta cómodo.','Elige tres movimientos sencillos: caminar, estirar los brazos y mover los hombros.','Revisa si prefieres volver a la tarea o descansar.']},
 {id:'sentidos',icon:'🦋',name:'Mirar y escuchar',moods:['preocupado','frustrado'],steps:['Busca tres cosas que puedas ver.','Escucha dos sonidos sin intentar cambiarlos.','Nombra una cosa que te haga sentir acompañado/a.']},
 {id:'cuento',icon:'📖',name:'Inventar una historia',moods:['preocupado','frustrado'],steps:['Inventa un personaje con un problema parecido.','Piensa qué ayuda podría pedirle a un amigo.','Decide si quieres probar alguna de esas ideas.']},
 {id:'musica',icon:'🎵',name:'Escuchar una melodía',moods:['cansado','preocupado','alegre'],steps:['Elige una melodía de la aplicación.','Escucha sin hacer otras tareas si te apetece.','Comenta si la música cambió o no tu sensación.']},
 {id:'pedir',icon:'🤝',name:'Pedir apoyo',moods:['preocupado','frustrado'],steps:['Piensa en una persona adulta en quien confías.','Prueba decir: «¿Puedes acompañarme un momento?».','Explícale qué necesitas, aunque todavía no lo tengas claro.']},
 {id:'mano',icon:'✋',name:'Pausa de manos',moods:['frustrado','cansado'],steps:['Aprieta suavemente ambas manos y suéltalas.','Abre y cierra los dedos sin forzar.','Nota si quieres estirarte, cambiar de posición o pausar.']},
 {id:'semáforo',icon:'🚦',name:'Semáforo de decisiones',moods:['frustrado','preocupado'],steps:['Rojo: detente y nombra cómo te sientes.','Amarillo: piensa dos opciones posibles con ayuda.','Verde: elige una opción pequeña o pide una pausa.']},
 {id:'gratitud',icon:'🌻',name:'Algo bueno del día',moods:['alegre','tranquilo','cansado'],steps:['Recuerda un momento agradable, por pequeño que sea.','Piensa qué lo hizo posible.','Puedes contarlo, dibujarlo o guardarlo para ti.']},
 {id:'respirar',icon:'🫧',name:'Respirar suave',moods:['preocupado','frustrado','tranquilo'],steps:['Si respirar conscientemente te resulta cómodo, prueba inspirar 4 segundos.','Suelta el aire suavemente durante 4 segundos.','Puedes detenerte cuando quieras. Nunca contengas el aire ni fuerces la respiración.']},
 {id:'descanso',icon:'🧸',name:'Rincón de descanso',moods:['cansado','frustrado'],steps:['Busca un lugar cómodo y seguro.','Puedes sentarte, descansar o abrazar un cojín.','Cuando quieras, dile a tu familia si necesitas más tiempo.']},
 {id:'eleccion',icon:'🌱',name:'Elegir mi próximo paso',moods:['frustrado','tranquilo','preocupado'],steps:['Di cuál es la dificultad más pequeña que puedes señalar.','Elige entre intentar dos minutos, pedir apoyo o descansar.','Revisa después cómo resultó tu elección, sin juzgarte.']}
];
async function playMelody(id){document.getElementById('myMusicPlayer')?.pause?.();if(!await window.AppSchoolingCalmMusic.play(id))toast('No fue posible iniciar la melodía. Puedes volver a intentarlo.')}
function stopMelody(){window.AppSchoolingCalmMusic.stop()}
function calmMusicWidget(){return window.AppSchoolingCalmMusic.render(current())}
function personalMusicWidget(){return `<div class="card"><h3>Mi canción del dispositivo</h3><p>También puedes elegir una canción guardada en tu dispositivo.</p><label class="form-label" for="myMusicFile">Elegir una canción</label><input class="input" id="myMusicFile" type="file" accept="audio/*"/><audio id="myMusicPlayer" controls style="width:100%;margin-top:10px" preload="none"></audio></div>`}
function avatarPage(){
 const p=current(),v=avatarConfig(p),role=manzaninRoles.find(x=>x.id===v.pose)||manzaninRoles[0];
 const ownMotions={lector:[['idle','Pasar la página']],estudioso:[['idle','Una sonrisa']],artista:[['idle','Reír']],explorador:[['saludo','Saludar']],calma:[['calma','Respirar']],deportista:[['run','Correr']],tecnologico:[['idle','Explorar mi tablet']],hidratacion:[['idle','Tomar agua']],celebracion:[['dance','Bailar']]};
 const motions=ownMotions[v.pose]||[['saludo','Saludar'],['run','Correr'],['jump','Saltar'],['catch','Atrapar'],['dance','Bailar'],['clap','Aplaudir']];
 const displayMotion=avatarGesture||'idle';
 return `<h2 class="section-heading">Mi personaje</h2><p class="page-sub">Elige un Manzanín y descubre su movimiento. Tócalo para volver a verlo o elige una acción.</p>
 <div class="customizer"><section class="customizer-main"><div class="customizer-badge">${e(role.label)}</div><button type="button" id="manzanin-showcase" class="customizer-figure character-interact" data-action="avatarReact" aria-label="Tocar a Manzanín para que reaccione">${avatarSVG(p,320,true,displayMotion)}</button><div class="customizer-speech" role="status">¡Hola, ${e(p.name)}! <span id="companion-message">${e(companionLine(p))}</span></div>
 <div class="manzanin-controls" aria-label="Movimientos de Manzanín">${motions.map(([id,label])=>`<button type="button" class="button ${avatarGesture===id?'':'secondary'}" data-action="avatarGesture" data-id="${id}" aria-pressed="${avatarGesture===id}">${label}</button>`).join('')}</div>
 <div class="manzanin-motion"><button type="button" class="button ghost small" data-action="companionPhrase">Otro mensaje de Manzanín</button><button type="button" class="button ghost small" data-action="avatarGesture" data-id="estilo">Ver mi Manzanín</button></div></section>
 <section class="customizer-options"><div class="section-title" style="margin-top:0"><h2>Los distintos Manzanines</h2></div><div class="manzanin-gallery">${manzaninRoles.map(x=>`<button class="manzanin-picker ${v.pose===x.id?'selected':''}" style="--pose-color:${x.color}" data-action="avatarPose" data-id="${x.id}" aria-label="Elegir Manzanín ${x.label}" aria-pressed="${v.pose===x.id}">${window.AppSchoolingManzanin.render(x.id,125,true)}<span>${x.short}</span></button>`).join('')}</div></section></div>`;
}

function waterWidget(){const n=getWater(current());return `<div class="card water-card"><div class="section-title" style="margin:0 0 5px"><h2>💧 ¿Cuánta agua tomé hoy?</h2><span class="badge">Registro voluntario</span></div><p>Si tomaste agua, puedes anotarlo aquí. No hay una cuota ni una meta obligatoria: escucha a tu cuerpo y pide orientación a tu familia.</p><div class="water-counter"><button class="button ghost" data-action="waterMinus" aria-label="Quitar un vaso registrado">−</button><div class="center"><strong>${n}</strong><small>${n===1?'vaso registrado':'vasos registrados'}</small></div><button class="button" data-action="waterPlus" aria-label="Registrar un vaso de agua">+ Mi vaso</button></div><div class="water-glasses">${Array.from({length:Math.min(10,Math.max(n,3))},(_,i)=>`<span class="${i<n?'filled':''}">💧</span>`).join('')}</div></div>`}
function supplyArt(kind){
 const shapes={tablet:'<rect x="10" y="5" width="28" height="38" rx="5" fill="#466477"/><rect x="13" y="9" width="22" height="28" rx="2" fill="#b8e5ed"/><path d="m17 28 6-8 5 5 4-3v11H16Z" fill="#76b49b"/><circle cx="24" cy="40" r="1.5" fill="#fff5df"/>',cuaderno:'<rect x="9" y="5" width="30" height="39" rx="4" fill="#f2c95f"/><path d="M15 5v39" stroke="#d19a3d" stroke-width="3"/><rect x="20" y="14" width="14" height="12" rx="2" fill="#fff9e9"/><path d="M22 19h10m-10 3h8M8 12h5m-5 8h5m-5 8h5m-5 8h5" stroke="#536b73" stroke-width="2"/>',libro:'<path d="M24 10C17 5 9 7 4 9v30c7-3 13-2 20 2 7-4 13-5 20-2V9c-5-2-13-4-20 1Z" fill="#52a995"/><path d="M24 14C17 9 11 11 8 12v21c6-2 10-1 16 3 6-4 10-5 16-3V12c-3-1-9-3-16 2Z" fill="#fff8e6"/><path d="M24 14v22m-12-19 8 1m-8 5 8 1m8-6 8-1m-8 7 8-1" stroke="#c5b78f" stroke-width="2"/>',audifonos:'<path d="M9 29V21a15 15 0 0 1 30 0v8" fill="none" stroke="#335971" stroke-width="7"/><path d="M10 20a14 14 0 0 1 28 0" fill="none" stroke="#9bd0da" stroke-width="3"/><rect x="4" y="23" width="11" height="18" rx="5" fill="#e6ae58"/><rect x="33" y="23" width="11" height="18" rx="5" fill="#e6ae58"/><path d="M11 27v10m26-10v10" stroke="#f9dba2" stroke-width="3"/>'};
 return `<svg viewBox="0 0 48 48" class="supply-art" aria-hidden="true">${shapes[kind]||shapes.libro}</svg>`;
}
function gameActor(motion='idle',size=112){
 return `<span class="game-manzanin-actor" data-motion="${motion}">${avatarSVG(current(),size,true,motion)}</span>`;
}
function setGameMotion(id,motion='idle',duration=0,direction='right'){
 const element=document.getElementById(id);if(!element)return;
 clearTimeout(element.motionTimer);
 const actor=element.querySelector('.game-manzanin-actor');
 if(!actor||actor.dataset.motion!==motion)element.innerHTML=gameActor(motion,id==='fruit-player'?122:110);
 element.dataset.direction=direction;
 if(duration)element.motionTimer=setTimeout(()=>{
  const live=document.getElementById(id);
  if(live===element&&(page==='avatar'&&manzaninTab==='juegos'))setGameMotion(id,'idle');
 },duration);
}
function finishSupplies(){
 cleanupGame();game.finished=true;
 const p=current();if(game.score>(p.suppliesBest||0)){p.suppliesBest=game.score;save()}
 render();
}

function gameCards(){
 const cards=[{id:'frutas',icon:'bag',name:'Atrapa mis útiles',sub:'Tres caídas y termina la partida',color:'frutas'},
 {id:'saltos',icon:'jump',name:'Salta y aprende',sub:'Camina, salta y responde desafíos',color:'saltos'},
 {id:'memoria',icon:'memory',name:'Caritas de Manzanín',sub:'Encuentra cada emoción y su nombre',color:'memoria'},
 {id:'rutina',icon:'routine',name:'Arma tu rutina',sub:'Ordena tus actividades a tu manera',color:'rutina'}];
 return `<div class="game-library" aria-label="Elegir minijuego">${cards.map(g=>`<button class="game-choice ${selectedGame===g.id?'selected':''} game-choice-${g.color}" data-action="selectGame" data-id="${g.id}" aria-pressed="${selectedGame===g.id}"><span class="choice-icon">${artIcon(g.icon)}</span><span><b>${g.name}</b><small>${g.sub}</small></span><span aria-hidden="true">→</span></button>`).join('')}</div>`;
}
function fruitBoard(){const p=current(),missed=game.missed||0;return `<div class="game-top supplies-stats"><span>Atrapados: <b id="game-score">${game.score}</b></span><span>Tiempo: <b id="game-clock">${Math.floor(game.elapsed||0)}</b> s</span><span>Mejor: <b>${p.suppliesBest||0}</b></span><span class="supplies-lives" aria-live="polite">Caídos: <b id="game-missed">${missed}</b>/3</span><span class="supplies-speed">Velocidad: <b id="game-speed">${(game.speed||1).toFixed(1)}</b>×</span></div><div id="fruit-game" class="fruit-game supplies-game" role="application" aria-label="Atrapa los útiles escolares. La partida termina al caer tres."><div class="game-sky supplies-sky" aria-hidden="true"><span></span><span></span></div><div id="fruit-player" class="fruit-player" style="left:${game.player*100}%">${gameActor('idle',122)}</div>${game.finished?`<div class="supplies-result" role="status"><b>Partida terminada</b><span>Se cayeron 3 útiles.</span><p>Atrapaste ${game.score} ${game.score===1?'útil':'útiles'}. Puedes volver a intentarlo.</p></div>`:`<div id="game-help" class="game-help">${game.running?'Atrapa tablets, cuadernos, libros y audífonos.':'Atrapa los útiles. Tienes 3 oportunidades.'}</div>`}</div><div class="game-controls"><button class="button secondary" data-action="gameLeft">← Izquierda</button><button class="button" data-action="gameStart">${game.running?'Reiniciar':game.finished?'Volver a jugar':'Comenzar'}</button><button class="button secondary" data-action="gameRight">Derecha →</button></div><p class="small muted supplies-rule">Muévete con el dedo, los botones o las flechas. Los útiles caen más rápido con el paso de los segundos. Al caer el tercero, termina la partida.</p>`}
function platformBoard(){return window.AppSchoolingPlatformer.render(current())}

function memoryBoard(){const open=[...memory.open,...memory.solved];return `<div class="game-top"><span>Parejas: <b>${memory.solved.length/2}/6</b></span><span>Intentos: <b>${memory.attempts}</b></span><button class="link-btn" data-action="memoryReset">Mezclar otra vez</button></div><div class="memory-board manzanin-memory">${memory.cards.map(c=>{const visible=open.includes(c.uid);return `<button class="memory-card ${visible?'revealed':''} ${memory.solved.includes(c.uid)?'matched':''}" aria-label="${visible?e(c.kind==='icon'?'Manzanín: '+c.label:c.label):'Carta oculta'}" data-action="memoryFlip" data-id="${c.uid}" ${memory.solved.includes(c.uid)?'disabled':''}>${visible?(c.kind==='icon'?`<span class="memory-face">${window.AppSchoolingManzanin.face(c.emotion,68)}</span>`:`<span class="memory-label">${e(c.label)}</span>`):'<span class="memory-back" aria-hidden="true">M</span>'}</button>`}).join('')}</div>${memory.solved.length===12?'<div class="info">¡Encontraste todas las parejas! Cada emoción puede sentirse de maneras distintas.</div>':'<p class="small muted">Une la carita de Manzanín con el nombre de su emoción.</p>'}`}
function routineBoard(){return `<section class="routine-sheet"><div class="routine-masthead"><span class="notebook-mark">${artIcon('routine')}</span><div><span class="overline">MI CUADERNO DE RUTINAS</span><h3>Así imagino mi día</h3><p>Prueba otro orden. Lo importante es encontrar el que mejor funcione para ti.</p></div></div><div class="routine-items">${routineOrder.map((id,i)=>{const t=routines.find(x=>x.id===id);const ids={preparar:'bag',aprender:'book',pausa:'leaf',juego:'ball'};return `<div class="routine-piece routine-piece-${id}"><span class="routine-num">${String(i+1).padStart(2,'0')}</span><span class="routine-drawing">${artIcon(ids[id])}</span><strong>${t.name}</strong><div class="routine-buttons"><button data-action="routineUp" data-id="${id}" ${i===0?'disabled':''} aria-label="Subir ${t.name}">↑</button><button data-action="routineDown" data-id="${id}" ${i===routineOrder.length-1?'disabled':''} aria-label="Bajar ${t.name}">↓</button></div></div>`}).join('')}</div><div class="form-actions"><button class="button" data-action="routineSave">${artIcon('check')} Guardar mi idea</button><button class="button ghost" data-action="routineReset">Reorganizar</button></div><p class="tiny muted">Tu rutina puede cambiar. No existe un único orden correcto.</p></section>`}
function gamesPage(){return `<p class="eyebrow">JUEGA CON MANZANÍN</p><h1 class="page-title">Nuestras aventuras</h1><p class="page-sub">Atrapa útiles, salta, reconoce emociones o imagina tu día.</p><div class="games-intro"><div class="games-intro-copy"><span class="badge">CUATRO FORMAS DE JUGAR</span><h2>¡Vamos a jugar juntos!</h2><p>Manzanín camina, salta y atrapa contigo. Elige una aventura.</p></div><div class="games-intro-avatar" aria-hidden="true">${avatarSVG(current(),164,true,'saludo')}</div></div>${gameCards()}<div class="game-active card"><div class="section-title"><h2>${{frutas:'Atrapa mis útiles',saltos:'Salta y aprende',memoria:'Caritas de Manzanín',rutina:'Arma tu rutina'}[selectedGame]}</h2></div>${selectedGame==='frutas'?fruitBoard():selectedGame==='saltos'?platformBoard():selectedGame==='memoria'?memoryBoard():routineBoard()}</div>`}
function cleanupGames(){window.AppSchoolingPlatformer?.destroy();cleanupGame();clearTimeout(runner.jumpTimer);runner.jumping=false;runner.locked=false;clearTimeout(memory.timer);memory.open=[];memory.busy=false;memory.timer=null}
function selectGame(id){if(!['frutas','saltos','memoria','rutina'].includes(id))return;cleanupGames();selectedGame=id;if(id==='saltos')runnerStart(false);if(id==='memoria')memory=freshMemory();if(id==='rutina')routineOrder=(current().routineOrder?.length===4?current().routineOrder:[...routines.map(x=>x.id)]).slice();render()}
function runnerStart(repaint=true){clearTimeout(runner.jumpTimer);runner={x:.16,round:0,score:0,jumping:false,locked:false,finished:false,question:-1};if(repaint)render()}
function runnerMove(dx){
 if(!(page==='avatar'&&manzaninTab==='juegos')||selectedGame!=='saltos'||runner.locked)return;
 const before=runner.x,next=Math.max(.16,Math.min(.84,before+dx));
 const obstacle=[.31,.64].find(x=>dx>0?before<=x&&next>=x-.055:before>=x&&next<=x+.055);
 if(obstacle&&!runner.jumping){runner.x=dx>0?Math.max(.16,obstacle-.09):Math.min(.84,obstacle+.09);toast('Hay un obstáculo. Salta y avanza para cruzarlo.')}else runner.x=next;
 const actor=document.getElementById('platform-character');
 if(actor){actor.style.left=runner.x*100+'%';if(runner.x!==before&&!runner.jumping)setGameMotion('platform-character','run',570,dx<0?'left':'right')}
 if(runner.x>=.83){runner.locked=true;render()}
}
function runnerJump(){
 if(!(page==='avatar'&&manzaninTab==='juegos')||selectedGame!=='saltos'||runner.jumping||runner.locked)return;
 runner.jumping=true;let landing=Math.min(.84,runner.x+.16);for(const obstacle of [.31,.64])if(Math.abs(landing-obstacle)<.075)landing=Math.min(.84,obstacle+.08);runner.x=landing;const actor=document.getElementById('platform-character');
 if(actor){actor.classList.add('jump');actor.style.transition='left .76s linear';actor.style.left=runner.x*100+'%';setGameMotion('platform-character','jump')}
 clearTimeout(runner.jumpTimer);
 runner.jumpTimer=setTimeout(()=>{runner.jumping=false;const live=document.getElementById('platform-character');if((page==='avatar'&&manzaninTab==='juegos')&&selectedGame==='saltos'&&live){live.classList.remove('jump');live.style.transition='';if(runner.x>=.83){runner.locked=true;render()}else setGameMotion('platform-character','idle')}},760);
}
function runnerAnswer(index){if(!runner.locked||runner.finished)return;const q=quizForRound();if(Number(index)!==q.correct){toast('Buen intento. Una pista: '+q.help);return}runner.score++;runner.round++;if(runner.round>=3){runner.finished=true;render();dance('¡Exploraste los tres desafíos!','juego');return}runner.x=.16;runner.locked=false;render();dance('¡Excelente! Vamos al siguiente desafío.','juego')}
function memoryFlip(index){
 if(memory.busy)return;
 const n=Number(index),card=memory.cards.find(x=>x.uid===n);
 if(!card||memory.open.includes(n)||memory.solved.includes(n)||memory.open.length>=2)return;
 memory.open.push(n);render();if(memory.open.length!==2)return;
 memory.attempts++;const [a,b]=memory.open.map(id=>memory.cards.find(x=>x.uid===id));
 if(a.id===b.id&&a.kind!==b.kind){memory.solved.push(...memory.open);memory.open=[];render();if(memory.solved.length===12)dance('¡Encontraste las parejas!','juego')}
 else{const round=memory;memory.busy=true;memory.timer=setTimeout(()=>{if(memory!==round)return;memory.open=[];memory.busy=false;memory.timer=null;if((page==='avatar'&&manzaninTab==='juegos')&&selectedGame==='memoria')render()},950)}
}
function routineShift(id,delta){const i=routineOrder.indexOf(id);if(i<0||i+delta<0||i+delta>=routineOrder.length)return;[routineOrder[i],routineOrder[i+delta]]=[routineOrder[i+delta],routineOrder[i]];render()}
function cleanupGame(){
 if(game.raf)cancelAnimationFrame(game.raf);game.raf=null;game.running=false;
 for(const id of ['fruit-player','platform-character']){const node=document.getElementById(id);if(node)clearTimeout(node.motionTimer)}
}
function movePlayer(next){
 const before=game.player,field=document.getElementById('fruit-game'),edge=Math.min(.22,50/(field?.clientWidth||360));game.player=Math.min(1-edge,Math.max(edge,next));
 const actor=document.getElementById('fruit-player');if(actor)actor.style.left=`${game.player*100}%`;
 if(game.running&&Math.abs(game.player-before)>.001)setGameMotion('fruit-player','run',520,game.player<before?'left':'right');
}
function drawFruit(){
 const field=document.getElementById('fruit-game');if(!field)return;
 let layer=field.querySelector('.falling-supplies');if(!layer){layer=document.createElement('div');layer.className='falling-supplies';layer.setAttribute('aria-hidden','true');field.append(layer)}
 layer.innerHTML=game.items.map(item=>`<span class="falling-fruit falling-supply" style="left:${item.x*100}%;top:${item.y*100}%;--supply-turn:${item.turn}deg">${supplyArt(item.kind)}</span>`).join('');
 const values={'game-score':game.score,'game-clock':Math.floor(game.elapsed||0),'game-missed':game.missed||0,'game-speed':(game.speed||1).toFixed(1)};
 for(const[id,value]of Object.entries(values)){const element=document.getElementById(id);if(element&&element.textContent!==String(value))element.textContent=value}
 const help=document.getElementById('game-help');if(help&&game.elapsed>2.5)help.hidden=true;
}
function gameTick(ts){
 if(!game.running)return;
 if(!game.last)game.last=ts;
 const dt=Math.max(0,Math.min(.08,(ts-game.last)/1000));game.last=ts;
 game.elapsed+=dt;game.spawn+=dt;game.speed=1+Math.min(2,game.elapsed/30);
 const spawnEvery=Math.max(.35,.95-game.elapsed*.01);
 if(game.spawn>=spawnEvery){game.spawn-=spawnEvery;const kinds=['tablet','cuaderno','libro','audifonos'];game.items.push({x:.08+Math.random()*.84,y:-.1,baseSpeed:.19+Math.random()*.045,kind:kinds[Math.floor(Math.random()*kinds.length)],turn:Math.round(Math.random()*20-10)})}
 let caught=false;
 for(const item of game.items){
  const previous=item.y;item.y+=item.baseSpeed*game.speed*dt;
  if(previous<=.79&&item.y>=.74&&Math.abs(item.x-game.player)<.115){item.caught=true;game.score++;caught=true}
  else if(item.y>1.04){item.missed=true;game.missed++}
 }
 game.items=game.items.filter(item=>!item.caught&&!item.missed);
 if(caught)setGameMotion('fruit-player','catch',420);
 if(game.missed>=3){game.missed=3;finishSupplies();return}
 drawFruit();game.raf=requestAnimationFrame(gameTick);
}
function startGame(){cleanupGame();game={running:true,finished:false,score:0,missed:0,time:0,player:.5,items:[],frame:0,last:0,elapsed:0,spawn:0,speed:1,raf:null};render();game.raf=requestAnimationFrame(gameTick)}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3800)}
function noticeBadge(){const count=window.AppSchoolingAvisos.unreadCount();return `<span class="notice-nav-count" data-notice-count ${count?'':'hidden'} aria-label="${count} avisos sin leer">${count>99?'99+':count}</span>`}
function updateNoticeBadges(){const count=window.AppSchoolingAvisos.unreadCount();document.querySelectorAll('[data-notice-count]').forEach(el=>{el.hidden=!count;el.textContent=count>99?'99+':String(count);el.setAttribute('aria-label',count+' avisos sin leer')})}
function noticeSettingsCard(){return `<div class="card"><h3>${artIcon('avisos')} Mis avisos</h3><p>Evaluaciones, exámenes libres y novedades de tu academia.</p><button type="button" class="button small" data-action="go" data-page="avisos">Abrir mis avisos ${noticeBadge()}</button></div>`}
function syncStudyNative(){if(typeof window.AppSchoolingNative?.syncStudyReminders!=='function')return;try{const list=state.profiles.flatMap(p=>(Array.isArray(p.studyReminders)?p.studyReminders:[]).filter(r=>r&&!r.done&&Number.isFinite(r.at)&&r.at>Date.now()).map(r=>({id:p.id+'-'+r.id,title:r.title,at:r.at})));window.AppSchoolingNative.syncStudyReminders(JSON.stringify(list))}catch(_){}}
function applyStoredDailyReminders(){if(typeof window.AppSchoolingNative?.applyReminders!=='function')return;const s=state.settings||{};try{window.AppSchoolingNative.applyReminders(!!s.reminders,s.study||'10:00',s.water||'12:00',s.rest||'17:00')}catch(_){}}

function navButton(key,icon,label){const active=page===key;return `<button type="button" class="nav-btn ${active?'active':''}" data-action="go" data-page="${key}" ${active?'aria-current="page"':''}><span class="nav-glyph">${artIcon(icon)}</span><span class="nav-label">${label}</span></button>`}

function nav(){return `<aside class="sidebar"><div class="logo-row"><div class="logo-mark">${artIcon('book')}</div><div class="brand">AppSchooling</div></div><nav aria-label="Navegación principal">${navButton('inicio','inicio','Inicio')}${navButton('planner','planner','Hábitos y planner')}${navButton('avatar','avatar','Manzanín')}${navButton('examenes','book','Exámenes')}<p class="nav-caption">En familia</p>${navButton('calma','calma','Bienestar')}${navButton('familia','familia','Orientaciones')}</nav></aside>`}
const bottomNav=()=>window.AppSchoolingMenu.bottomNav(page,routineTab);

function routinePage(){return `<h1 class="page-title">Hábitos y planner</h1><section class="focus-top" aria-labelledby="pomodoro-title">${focusPage()}</section><div class="section-tabs" aria-label="Organizar mi día">${[['agenda','Planner'],['habitos','Hábitos'],['estrategias','Estrategias de estudio']].map(([id,label])=>`<button type="button" class="button ${routineTab===id?'':'ghost'}" data-action="routineTab" data-id="${id}" aria-pressed="${routineTab===id}">${label}</button>`).join('')}</div><section class="routine-content">${routineTab==='agenda'?planner():routineTab==='habitos'?habits():window.AppSchoolingStudy.render(current())}</section>`}
function manzaninPage(){return `<h1 class="page-title">Manzanín</h1><div class="section-tabs" aria-label="Manzanín y sus juegos"><button type="button" class="button ${manzaninTab==='personaje'?'':'ghost'}" data-action="manzaninTab" data-id="personaje" aria-pressed="${manzaninTab==='personaje'}">Mi personaje</button><button type="button" class="button ${manzaninTab==='juegos'?'':'ghost'}" data-action="manzaninTab" data-id="juegos" aria-pressed="${manzaninTab==='juegos'}">Jugar con Manzanín</button></div>${manzaninTab==='personaje'?avatarPage():gamesPage()}`}
function moreMenu(){return ''}

function render(){document.documentElement.dataset.manzaninMotion='on';document.documentElement.dataset.appPage=page;document.documentElement.dataset.familyMode='familias';const p=current();const sections={academia:()=>window.AppSchoolingAcademy.home(),boletines:()=>window.AppSchoolingAcademy.library(),boletin:()=>window.AppSchoolingAcademy.reader(),avisos:()=>window.AppSchoolingAvisos.render(),inicio:()=>window.AppSchoolingMenu.home(),planner:familyPlanner,recursos:()=>window.AppSchoolingFamily.resources(p)+familyAppInfo(),estrategias:()=>window.AppSchoolingFamily.strategies(p)+familyStudyTimer(),familia:()=>window.AppSchoolingFamily.orientation(p),calma:()=>window.AppSchoolingFamily.wellbeing(p),ajustes:familySettings,examenes:()=>window.AppSchoolingExamenes.render(p)};
 const header=window.AppSchoolingMenu.header(noticeBadge(),page);
 document.getElementById('app').innerHTML=`<div class="layout menu15-app family16-app ${page==='inicio'?'menu15-home family16-home':''}"><main class="main">${header}<div class="page-content">${(sections[page]||sections.inicio)()}</div></main>${bottomNav()}</div>${modal?modalContent():''}`;
 openReferenceLinks();syncNavigationClearance();document.fonts?.ready.then(syncNavigationClearance);updateClock();updateBreath();window.AppSchoolingManzanin.mount();window.AppSchoolingAcademy?.mount(page);if(page==='avatar'&&manzaninTab==='juegos'&&selectedGame==='saltos')window.AppSchoolingPlatformer.mount({profile:current(),onFinish:()=>dance('¡Completaste el sendero de los descubrimientos!','juego')});}

// Keep the study session open when a family consults an official reference.
function openReferenceLinks(){
 if(window.AppSchoolingNative)return;
 document.querySelectorAll('#app a[href^="https://"],#app a[href^="http://"]').forEach(link=>{
  link.target='_blank';link.rel='noopener noreferrer';link.title='Se abre en otra pestaña';
 });
}
function companionRibbon(p){
 const scenes={planner:['lector','Organicemos el día a nuestro ritmo.'],habitos:['hidratacion','¡Muy bien! Cada hábito es una oportunidad.'],juego:['deportista','¡Vamos a jugar y aprender!'],calma:['calma','Estoy aquí para acompañarte.'],enfoque:['estudioso','Podemos concentrarnos y hacer pausas.'],familia:['lector','Aprendemos mejor acompañados.'],ajustes:['estudioso','Tu espacio, tus decisiones.'],examenes:['lector','Información para acompañar a las familias.'],menu:['saludo','¿Qué quieres descubrir hoy?']};
 const [,message]=scenes[page]||['saludo','¡Hola!'];
 const motion=page==='calma'?'calma':'idle';
 return `<section class="companion-ribbon"><div class="ribbon-photo">${avatarSVG(p,100,true,motion)}</div><div class="ribbon-copy"><b>Manzanín te acompaña</b><span>${message}</span></div><button class="ribbon-link" data-action="go" data-page="avatar" aria-label="Personalizar a Manzanín">Mi Manzanín →</button></section>`;
}
function home(){const p=current(),n=completedHabits(p).length,total=p.habits.length,goals=p.goals.length,m=p.moods.at(-1);const day=new Date();return `<div class="hero"><div><h1>${greeting()}</h1><p>¡Soy Manzanín! Hoy podemos aprender, jugar, movernos y descubrir cosas juntos.</p><button class="button" data-action="go" data-page="planner">Mi rutina →</button><button class="button secondary" style="margin-left:7px" data-action="go" data-page="avatar">Ver a Manzanín</button></div><div class="hero-illustration" aria-hidden="true">${avatarSVG(p,210,true)}<span class="hero-burst" aria-hidden="true">${artIcon('spark')}</span></div></div><div class="as-quick-grid"><button class="as-quick q-gold" data-action="go" data-page="planner">${artIcon('planner')}<b>Hábitos y planner</b></button><button class="as-quick q-green" data-action="go" data-page="avatar">${artIcon('avatar')}<b>Manzanín</b></button><button class="as-quick q-purple" data-action="go" data-page="calma">${artIcon('calma')}<b>Bienestar</b></button><button class="as-quick q-blue" data-action="go" data-page="examenes">${artIcon('book')}<b>Exámenes</b></button></div><div class="section-title"><h2>Tu día de un vistazo</h2><span class="small muted">${e(longDate(today()))}</span></div><div class="grid grid-3"><div class="card"><span class="metric-art">${artIcon('habitos')}</span><div class="metric"><div><strong>${n}/${total}</strong><em>hábitos del día</em></div><span class="badge">A tu ritmo</span></div><div style="margin-top:16px" class="track"><span style="width:${total?Math.round(n/total*100):0}%"></span></div></div><div class="card cream"><span class="metric-art">${artIcon('planner')}</span><div class="metric"><div><strong>${completedTasks(p)}/${totalTasks(p)}</strong><em>actividades del planner</em></div></div><button class="link-btn" data-action="go" data-page="planner">Abrir planner →</button></div><div class="card lilac"><span class="metric-art">${artIcon('target')}</span><div class="metric"><div><strong>${goals}</strong><em>objetivos en camino</em></div></div><button class="link-btn" data-action="go" data-page="ajustes">Mis objetivos →</button></div></div><div class="layout-split"><div><div class="section-title"><h2>Mis hábitos de hoy</h2><button class="link-btn" data-action="go" data-page="habitos">Ver todos →</button></div><div class="card">${p.habits.length?p.habits.slice(0,4).map(id=>habitRow(p,id)).join(''):`<div class="empty"><b>Comienza con un hábito pequeño</b><button class="button small" data-action="go" data-page="habitos">Elegir hábito</button></div>`}</div></div><div><div class="section-title"><h2>Un momento para mí</h2></div><div class="card pink"><span class="metric-art">${artIcon('calma')}</span><h3>¿Cómo te sientes hoy?</h3><p>No existe una emoción incorrecta. Puedes reconocer lo que sientes y elegir qué te ayudaría.</p><div class="pills" style="margin:15px 0">${m?`<span class="badge">Último registro: ${e(moods.find(x=>x.id===m.mood)?.label)}</span>`:'<span class="tag">Sin registro aún</span>'}</div><button class="button pink" data-action="go" data-page="calma">Explorar mis emociones →</button></div></div></div><div class="section-title"><h2>Mi compañero de aventuras</h2></div><div class="card avatar-intro">${avatarSVG(p,145,true)}<div><h3>¡Manzanín te acompaña!</h3><p>${e(companionLine(p))}</p><button class="button small" data-action="go" data-page="juego">Ir a jugar 🎮</button></div></div>${waterWidget()}<div class="section-title"><h2>Ideas para empezar</h2></div><div class="grid grid-3">${worldTile('book','Aprender sin prisa','Crear una meta breve y elegir cómo alcanzarla.','planner','mint')}${worldTile('move','Moverme y cuidarme','Pequeñas acciones cotidianas con flexibilidad.','habitos','cream')}${worldTile('calma','Respirar y volver','Un momento tranquilo antes de continuar.','calma','lilac')}</div>`}
function worldTile(icon,title,sub,go,bg){return `<button class="card ${bg}" data-action="go" data-page="${go}" style="text-align:left;border-radius:21px;cursor:pointer"><span class="metric-art">${artIcon(icon)}</span><h3>${title} ↗</h3><p>${sub}</p></button>`}
function habitPictogram(id){return ({preparar:'bag',agua:'water',movimiento:'move',respirar:'calma',leer:'book',lectura:'book',ordenar:'routine',descanso:'moon',estudio:'book'})[id]||'spark'}
function habitRow(p,id){const h=catalog.find(x=>x.id===id);if(!h)return '';const done=checked(p,id);return `<div class="hab-row"><div class="habit-icon hand-icon">${artIcon(habitPictogram(id))}</div><div class="row-main"><b>${h.title}</b><small>${h.desc}</small></div><button aria-label="${done?'Desmarcar':'Marcar'}: ${e(h.title)}" class="check-circle ${done?'done':''}" data-action="habitToggle" data-id="${id}">${done?'✓':''}</button></div>`}
function planner(){const p=current(),d=dateSelected,tasks=p.tasks.filter(x=>x.date===d),comp=tasks.filter(x=>x.done).length;const day=new Date(d+'T12:00:00');let monday=new Date(day),dow=(day.getDay()+6)%7;monday.setDate(day.getDate()-dow);return `<h2 class="section-heading">Mi planner</h2><p class="page-sub">Planifica lo importante, deja espacio para jugar y modifica la rutina cuando lo necesites.</p><div class="card"><div class="section-title" style="margin-top:0"><h2>Esta semana</h2><button class="button small" data-action="modal" data-modal="taskNew">+ Nueva actividad</button></div><div class="mini-week">${Array.from({length:7},(_,i)=>{let x=new Date(monday);x.setDate(x.getDate()+i);const iso=dateKey(x);return `<button class="day ${d===iso?'active':''}" data-action="date" data-date="${iso}">${DAYS[x.getDay()]}<b>${x.getDate()}</b></button>`}).join('')}</div><div class="section-title"><h2>${e(longDate(d))}</h2><span class="badge">${comp}/${tasks.length} realizados</span></div>${tasks.length?tasks.map(t=>`<div class="task-row"><div class="habit-icon hand-icon">${artIcon(({aprendizaje:'book',salud:'move',emocion:'calma'})[t.cat]||'routine')}</div><div class="row-main"><b style="${t.done?'text-decoration:line-through;color:#9ea9a0':''}">${e(t.title)}</b><small>${cats[t.cat]?.name||'Actividad'}</small></div><button class="check-circle ${t.done?'done':''}" data-action="taskToggle" data-id="${e(t.id)}">${t.done?'✓':''}</button><button class="link-btn" style="color:#ae7775" data-action="taskDelete" data-id="${e(t.id)}" aria-label="Borrar actividad">×</button></div>`).join(''):`<div class="empty"><span class="illustration">🌱</span><b>No hay actividades planificadas</b><p>Puedes elegir un propósito pequeño para este día.</p></div>`}<div class="info" style="margin-top:16px">💡 Si el día cambia, el plan también puede cambiar. Reorganizar es parte de aprender a autorregularse.</div></div><div class="section-title"><h2>Mis objetivos educativos</h2><button class="link-btn" data-action="modal" data-modal="goalNew">+ Agregar objetivo</button></div><div class="grid grid-2">${p.goals.length?p.goals.map(g=>`<div class="card"><h3 style="margin-top:13px;line-height:1.5">${e(g.title)}</h3><p>¿Cuál sería un paso pequeño que pueda intentar esta semana?</p><button class="link-btn" style="margin-top:6px" data-action="goalDelete" data-id="${e(g.id)}">Quitar objetivo</button></div>`).join(''):`<div class="card">Aún no has creado objetivos. Empieza con algo concreto y alcanzable.</div>`}</div>`}
function habits(){const p=current(),filtered=catalog.filter(x=>selectedCat==='todos'||x.cat===selectedCat),n=completedHabits(p).length;return `<h2 class="section-heading">Mis hábitos</h2><p class="page-sub">Elige qué rutinas te hacen bien. No necesitas completar todo ni construir rachas perfectas.</p><div class="grid grid-3"><div class="card mint"><span class="metric-art">${artIcon('spark')}</span><h3>Hoy probé</h3><div class="metric"><strong>${n}</strong><span class="badge">de ${p.habits.length} hábitos</span></div></div><div class="card cream"><span class="metric-art">${artIcon('book')}</span><h3>Empieza fácil</h3><p>Es mejor una acción breve y repetible que una rutina demasiado exigente.</p></div></div><div class="section-title"><h2>Mi selección de hábitos</h2></div><div class="card">${p.habits.length?p.habits.map(id=>habitRow(p,id)).join(''):'<div class="empty">Aún no has elegido hábitos. Selecciona algunos del catálogo.</div>'}</div>${waterWidget()}${calmMusicWidget()}<div class="section-title"><h2>Explorar nuevas ideas</h2></div><div class="pills" style="margin-bottom:15px">${[['todos','Todos'],...Object.entries(cats).map(([k,v])=>[k,v.name])].map(([k,v])=>`<button class="pill ${selectedCat===k?'active':''}" data-action="cat" data-id="${k}">${v}</button>`).join('')}</div><div class="grid grid-3">${filtered.map(h=>`<div class="card ${color(h.cat)}"><span class="big-emoji">${h.icon}</span><h3>${h.title}</h3><p style="min-height:43px">${h.desc}</p><div style="margin-top:15px"><button class="button small ${p.habits.includes(h.id)?'ghost':''}" data-action="habitSelect" data-id="${h.id}">${p.habits.includes(h.id)?'Quitar de mis hábitos':'Agregar a mi día'}</button></div></div>`).join('')}</div><div class="info" style="margin-top:20px">📵 En “Acordar una pausa de pantalla” registras un acuerdo voluntario. Esta versión no mide ni bloquea automáticamente otras aplicaciones.</div>`}
function focusSnapshot(now=Date.now()){
 const total=(focus.phase==='enfoque'?focusLength:focusBreak)*60;
 const remaining=focus.running&&focus.endsAt?Math.max(0,(focus.endsAt-now)/1000):Math.max(0,focus.remaining);
 const seconds=Math.ceil(remaining),ratio=Math.max(0,Math.min(1,total?remaining/total:0));
 return {total,remaining,seconds,ratio,offset:(1-ratio)*100,time:`${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`};
}
function focusAdjust(delta){
 if(focus.running||!Number.isFinite(delta)||Math.abs(delta)!==1)return;
 if(focus.phase==='enfoque')focusLength=Math.max(1,Math.min(60,focusLength+delta));
 else focusBreak=Math.max(1,Math.min(30,focusBreak+delta));
 focus.remaining=(focus.phase==='enfoque'?focusLength:focusBreak)*60;focus.endsAt=null;render();
}
function breathSnapshot(now=Date.now()){
 if(!breathe.running)return {phase:'idle',scale:.84,progress:0,seconds:4,cycles:breathe.cycles||0};
 const elapsed=Math.max(0,(now-breathe.endAt)/1000),cycle=elapsed%8,phase=cycle<4?'in':'out',within=cycle%4,t=within/4,ease=(1-Math.cos(Math.PI*t))/2;
 return {phase,scale:phase==='in'?.84+.16*ease:1-.16*ease,progress:cycle/8,seconds:Math.max(1,Math.ceil(4-within)),cycles:Math.floor(elapsed/8)};
}
function breathWidget(){return `<section class="card lilac center breathing-card" aria-labelledby="breathing-title"><h3 id="breathing-title">Respiramos con suavidad</h3><p>Toca el círculo y acompaña su movimiento. Inspira cuando crece y suelta el aire cuando se recoge, sin forzar.</p><div class="breath-interactive-wrap"><svg class="breath-dial-svg" viewBox="0 0 240 240" aria-hidden="true"><circle class="breath-dial-track" cx="120" cy="120" r="112"/><circle id="breath-ring-progress" class="breath-dial-progress" cx="120" cy="120" r="112" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><button type="button" id="breath-orb" class="breath-interactive idle" data-action="breathToggle" aria-label="Iniciar respiración" aria-pressed="false"><span id="breath-text">Toca para empezar</span><span id="breath-seconds" class="breath-seconds" aria-hidden="true">4 s</span></button></div><p class="breath-action-hint">Toca de nuevo para detenerte.</p><p id="breath-count" class="breath-count">4 segundos al inspirar · 4 al soltar el aire</p><p class="breath-comfort">Si te incomoda, detente y respira a tu ritmo.</p></section>`}

function focusPage(){
 const snap=focusSnapshot(),label=focus.phase==='enfoque'?'Concentración':'Descanso',duration=focus.phase==='enfoque'?focusLength:focusBreak;
 const lengths=[...new Set([5,10,15,20,25,30,45,60,focusLength])].sort((a,b)=>a-b),breaks=[...new Set([1,3,5,10,15,focusBreak])].sort((a,b)=>a-b);
 return `<div class="focus-heading"><div><h2 id="pomodoro-title">Mi tiempo de estudio</h2><p>Elige un intervalo. Toca el círculo para comenzar o pausar.</p></div><span class="badge">${label}</span></div><div class="focus-panel card"><div class="focus-clock-column">${window.AppSchoolingFocusVisual.render({profile:current(),running:focus.running,phase:focus.phase,time:snap.time,offset:snap.offset,duration})}<div class="dial-duration-adjust" aria-label="Ajustar duración del intervalo"><button type="button" class="dial-adjust" data-action="focusAdjust" data-id="-1" aria-label="Quitar un minuto" ${focus.running?'disabled':''}>−</button><span>${duration} minutos</span><button type="button" class="dial-adjust" data-action="focusAdjust" data-id="1" aria-label="Agregar un minuto" ${focus.running?'disabled':''}>+</button></div><p class="dial-adjust-note">Ajusta los minutos antes de comenzar.</p><div class="focus-actions"><button class="button" data-action="focusToggle">${focus.running?'Pausar':'Comenzar'}</button><button class="button ghost" data-action="focusReset">Reiniciar</button><button class="button secondary" data-action="focusNext">${focus.phase==='enfoque'?'Tomar una pausa':'Volver a estudiar'}</button></div></div><div class="focus-options"><label class="form-label" for="length">Concentración</label><select class="input" id="length" data-action="length" ${focus.running?'disabled':''}>${lengths.map(n=>`<option value="${n}" ${focusLength===n?'selected':''}>${n} minutos</option>`).join('')}</select><label class="form-label" for="breaktime">Descanso</label><select class="input" id="breaktime" data-action="break" ${focus.running?'disabled':''}>${breaks.map(n=>`<option value="${n}" ${focusBreak===n?'selected':''}>${n} minutos</option>`).join('')}</select><p class="focus-tip">${e(pauseSuggestion())}</p><button class="link-btn" data-action="pauseSuggestion">Otra idea para la pausa</button></div></div>`;
}

const pauses=['Estira brazos y piernas, sin apurarte.','Mira por la ventana y busca tres colores distintos.','Levántate, cambia de postura y comprueba si necesitas agua.','Sigue un movimiento suave que te muestre Manzanín.','Haz una pausa sin otra pantalla y escucha los sonidos del lugar.'];let pauseIdx=0;
const pauseSuggestion=()=>pauses[pauseIdx];
function exerciseWidget(){const item=exercises.find(x=>x.id===selectedExercise)||exercises[0],motion=exerciseRunning?({estiro:'stretch',descanso:'calma',balanceo:'dance',brazos:'stretch',activo:'march',vista:'calma'}[item.id]||'idle'):'idle';return `<div class="section-title"><h2>🐾 Muévete conmigo</h2><span class="badge">Pausas opcionales</span></div><p class="page-sub">Prueba movimientos suaves acompañado por Manzanín. No es una competencia: adapta cada actividad a tus posibilidades y espacio.</p><div class="exercise-picker">${exercises.map(x=>`<button class="exercise-tile ${selectedExercise===x.id?'selected':''}" data-action="chooseExercise" data-id="${x.id}"><span>${x.icon}</span><b>${x.name}</b><small>${x.time} s sugeridos</small></button>`).join('')}</div><div class="card exercise-detail"><div class="exercise-side"><div class="exercise-character">${avatarSVG(current(),180,true,motion)}</div><div class="exercise-clock" id="exercise-clock" aria-live="off">${exerciseLeft} s</div></div><div class="exercise-copy"><span class="badge">${e(item.desc)}</span><h3>${item.icon} ${item.name}</h3><ol>${item.steps.map(x=>`<li>${e(x)}</li>`).join('')}</ol><div class="form-actions"><button class="button" data-action="exerciseToggle">${exerciseRunning?'⏸ Pausar':'▶ Iniciar pausa'}</button><button class="button ghost" data-action="exerciseReset">↻ Reiniciar</button></div><p class="tiny muted">Si aparece dolor, mareo o incomodidad, detente. Realiza la actividad en un espacio seguro y consulta a una persona adulta cuando lo necesites.</p></div></div>`}
function exerciseStop(){exerciseRunning=false;if(exerciseClock){clearInterval(exerciseClock);exerciseClock=null}}
function exerciseChoose(id){const item=exercises.find(x=>x.id===id);if(!item)return;exerciseStop();selectedExercise=id;exerciseLeft=item.time;render()}
function exerciseToggle(){if(exerciseRunning){exerciseStop();render();return}exerciseRunning=true;exerciseClock=setInterval(()=>{exerciseLeft=Math.max(0,exerciseLeft-1);const node=document.getElementById('exercise-clock');if(node)node.textContent=exerciseLeft+' s';if(exerciseLeft===0){exerciseStop();render();dance('¡Excelente! Hiciste una pausa de movimiento.','habito')}},1000);render()}
function exerciseReset(){exerciseStop();exerciseLeft=(exercises.find(x=>x.id===selectedExercise)||exercises[0]).time;render()}
function wellbeing(){const p=current();return `<p class="eyebrow">RECONOCER Y ACOMPAÑAR</p><h1 class="page-title">Mi bienestar</h1><p class="page-sub">Las emociones nos entregan información. Podemos escucharlas, pedir ayuda y encontrar maneras de acompañarlas.</p><div class="layout-split"><div class="card"><h3>¿Cómo me siento en este momento?</h3><p>Elige la opción que más se acerque a lo que sientes. Puedes cambiar de opinión.</p><div class="mood-grid" style="margin:17px 0">${moods.map(m=>`<button class="mood-btn ${selectedMood===m.id?'selected':''}" data-action="mood" data-id="${m.id}">${window.AppSchoolingManzanin.face(m.id,66)}${m.label}</button>`).join('')}</div><div class="guided"><h3>${emotionGuide(selectedMood,p).title}</h3><p>${emotionGuide(selectedMood,p).kid}</p><div class="insight"><b>UN PASO PEQUEÑO</b><p>${emotionGuide(selectedMood,p).step}</p></div></div><div class="form-actions"><button class="button pink" data-action="saveMood">Guardar cómo me siento</button><button class="button ghost" data-action="go" data-page="familia">Orientación para mi familia →</button></div><p class="muted tiny" style="margin-top:12px">El registro es opcional y se guarda solo en este dispositivo. No es una evaluación de salud mental.</p></div><div class="section-stack">${breathWidget()}${calmMusicWidget()}${personalMusicWidget()}</div></div><div class="section-title"><h2>Mi caja de herramientas emocionales</h2></div><p class="page-sub">No todas las estrategias sirven para todos. Prueba una, cámbiala o pide compañía.</p><div class="tool-grid">${tools.map(t=>`<button class="tool-option ${selectedTool===t.id?'selected':''}" data-action="tool" data-id="${t.id}"><span>${t.icon}</span><b>${t.name}</b></button>`).join('')}</div><div class="card tool-detail"><h3>${tools.find(t=>t.id===selectedTool)?.icon} ${tools.find(t=>t.id===selectedTool)?.name}</h3><ol class="guide-steps">${tools.find(t=>t.id===selectedTool)?.steps.map(st=>`<li>${st}</li>`).join('')}</ol><button class="button ghost small" data-action="go" data-page="familia">Pedir apoyo a mi familia →</button></div><div class="section-title"><h2>Para cerrar el día</h2></div><div class="grid grid-3">${['¿Qué me salió mejor de lo que esperaba?','¿Cuándo necesité ayuda y cómo la pedí?','¿Qué podría hacer de otra manera mañana?'].map((x,i)=>`<div class="card ${['mint','cream','lilac'][i]}"><span class="big-emoji">${['🌟','🤝','🌱'][i]}</span><h3>${x}</h3><p>Puedes responder hablando, escribiendo o dibujando.</p></div>`).join('')}</div>${exerciseWidget()}`}
function emotionGuide(m,p){const smaller=p.age<=8;const choices={frustrado:{title:'Cuando algo se pone difícil',kid:'Es comprensible sentir frustración. Puedes detenerte y pedir que dividamos la actividad en partes.',step:smaller?'Elige una parte que puedas intentar durante dos minutos con ayuda.':'Identifica exactamente dónde te atascaste y elige un único paso de prueba.'},preocupado:{title:'Cuando tengo muchas preguntas',kid:'No hace falta solucionar todo ahora. Puedes contarle a alguien qué te preocupa.',step:'Nombra una cosa que sí sabes y una pregunta para conversar con tu adulto de confianza.'},cansado:{title:'Mi cuerpo necesita escucharse',kid:'El descanso no es un premio que debas ganar. Puedes revisar si necesitas moverte, comer, beber o pausar.',step:'Haz una pausa real y revisa con tu familia si conviene cambiar de actividad.'},alegre:{title:'Reconocer un momento agradable',kid:'Qué bueno reconocer cuándo algo te hace sentir bien. No hay que estar alegre todo el tiempo.',step:'Piensa qué disfrutaste hoy y si quieres compartirlo con alguien.'},tranquilo:{title:'Aprovechar un momento de calma',kid:'Puedes descubrir qué condiciones te ayudan a sentirte en equilibrio.',step:'Observa qué te ayuda a concentrarte: espacio, pausas, compañía o tipo de actividad.'}};return choices[m]||choices.tranquilo}
function customIdea(p){const a=p.interests[0]||'lo que más le interesa';switch(p.approach){case 'Dibujar':return `Representen ${a.toLowerCase()} con un dibujo y usen ese dibujo para explicar una idea.`;case 'Historias':return `Inventen una historia breve relacionada con ${a.toLowerCase()} para conectar el contenido con algo familiar.`;case 'Movimiento':return `Incluyan movimiento: representen con gestos o recorridos una idea vinculada a ${a.toLowerCase()}.`;default:return `Propongan un desafío breve inspirado en ${a.toLowerCase()}, con una sola consigna y un cierre claro.`}}
function familyGuide(p,ctx,emotion){const age=p.age<=8?'En esta etapa, modela primero la acción y ofrece elecciones de dos opciones.':'Invita a que proponga alternativas antes de ofrecer una solución.';
 const specific={inicio:{title:'Comenzar sin entrar en una lucha',observe:'A veces la dificultad no está en la tarea, sino en iniciar la transición hacia ella.',before:'Anticipa qué harán y ofrece dos puntos de partida equivalentes: “¿Primero leemos la consigna o preparamos materiales?”.',during:'Acompaña el primer minuto. Reduce la cantidad de pasos visibles sin cambiar el propósito educativo.',after:'Pregunta qué ayudó a empezar; registra esa condición como pista para otro día.'},estudio:{title:'Desatascar una tarea sin resolverla por él o ella',observe:'Distingue si el obstáculo es comprender la consigna, recuperar un conocimiento o sostener la atención.',before:'Valida la dificultad y formula una pregunta diagnóstica breve: “¿Qué parte sí entiendes?”.',during:'Ofrece una pista o un ejemplo paralelo. Evita dar la respuesta antes de observar un segundo intento.',after:'Identifiquen juntos qué estrategia permitió avanzar y cuándo podría volver a servir.'},pantallas:{title:'Cerrar una pantalla con una transición posible',observe:'Dejar una actividad muy atractiva implica cambiar de foco; un aviso repentino puede aumentar la resistencia.',before:'Acordar la duración y el siguiente paso antes de abrir el dispositivo. Avisar con anticipación razonable.',during:'Reconocer que terminar cuesta y facilitar una actividad alternativa ya preparada.',after:'Revisar si el acuerdo fue realista. Ajustar horarios sin convertirlos en una medida de valor personal.'},transicion:{title:'Cambiar de actividad sin perder seguridad',observe:'Las transiciones pueden exigir reorganizar atención, materiales y expectativas.',before:'Usen una secuencia visual sencilla: “termino, guardo, elijo lo que sigue”.',during:'Dar tiempo para cerrar lo anterior y ofrecer una sola instrucción por vez.',after:'Valorar qué parte de la transición consiguió hacer con autonomía.'},convivencia:{title:'Reparar un desacuerdo antes de continuar',observe:'Cuando hay mucha activación, insistir inmediatamente en la tarea suele complicar la conversación.',before:'Bajar el ritmo, asegurar un entorno seguro y permitir una pausa sin aislar al niño o niña como castigo.',during:'Escuchar versiones sin etiquetar a nadie y nombrar necesidades. Acordar una acción concreta de reparación.',after:'Volver al aprendizaje cuando ambos estén disponibles, sin exigir reconciliaciones apresuradas.'}}[ctx];
 let moodNote={frustrado:'Si hay frustración, ayuda más reconocer el esfuerzo y el obstáculo concreto que insistir en “ponerle ganas”.',preocupado:'Si hay preocupación, distingue lo que necesita respuesta hoy de aquello que puede conversarse después.',cansado:'Si hay cansancio, considera la posibilidad de acortar, cambiar o suspender la actividad.',alegre:'Si está contento/a, explora qué condiciones favorecieron esa experiencia, sin exigir repetirla.',tranquilo:'Si hay tranquilidad, aprovecha para conversar sobre qué condiciones le ayudan a sentirse así.'}[emotion];return {...specific,tailor:age,interest:customIdea(p),moodNote}}
function family(){const p=current(),guide=familyGuide(p,selectedContext,selectedMood);return `<p class="eyebrow">GUÍA SITUADA PARA LAS FAMILIAS</p><h1 class="page-title">Acompañar sin imponer 🤝</h1><p class="page-sub">Orientaciones breves según lo que está ocurriendo, la edad y los intereses de ${e(p.name)}. Son propuestas para probar y ajustar, no recetas universales.</p><div class="layout-split"><div class="card"><h3>¿Qué está pasando hoy?</h3><label class="form-label">Situación cotidiana</label><div class="pills">${contexts.map(c=>`<button class="pill ${selectedContext===c.id?'active':''}" data-action="context" data-id="${c.id}">${c.name}</button>`).join('')}</div><label class="form-label">¿Qué emoción observan o expresa el estudiante?</label><div class="pills">${moods.map(m=>`<button class="pill ${selectedMood===m.id?'active':''}" data-action="mood" data-id="${m.id}">${m.icon} ${m.label}</button>`).join('')}</div><div class="divider"></div><span class="badge">Orientación para ${e(p.name)} · ${p.age} años</span><h2 style="font-size:21px;letter-spacing:-.5px">${guide.title}</h2><div class="insight"><b>PRIMERO, OBSERVAR</b><p>${guide.observe}</p><p>${guide.moodNote}</p></div><div class="tip-list"><div class="guided"><h3>1 · Antes</h3><p>${guide.before}</p></div><div class="guided"><h3>2 · Durante</h3><p>${guide.during}</p></div><div class="guided"><h3>3 · Después</h3><p>${guide.after}</p></div></div></div><div class="section-stack"><div class="card cream"><span class="big-emoji">🎨</span><h3>Adaptación a sus intereses</h3><p>${guide.interest}</p></div><div class="card mint"><span class="big-emoji">🧩</span><h3>Ajuste por edad</h3><p>${guide.tailor}</p></div><div class="card pink"><span class="metric-art">${artIcon('calma')}</span><h3>Una frase que puede ayudar</h3><p>“Veo que esto está siendo difícil. ¿Quieres que miremos juntos qué parte podemos intentar primero?”</p></div><div class="info warning">Estas guías no son diagnósticos ni sustituyen ayuda profesional. Si existe sufrimiento persistente o problemas de seguridad, contacten a un profesional o servicio de salud.</div></div></div><div class="section-title"><h2>Principios para acompañar</h2></div><div class="grid grid-3">${worldTile('🫶','Primero conectar','Escuchar qué ocurre antes de intensificar las demandas.','calma','pink')}${worldTile('🔍','Mirar el proceso','Interesa cómo se avanza, no solo si se completó.','planner','mint')}${worldTile('🌱','Ajustar el plan','Flexibilizar metas y tiempos también enseña autonomía.','habitos','cream')}</div>`}
function settingsPage(){const p=current(),s=state.settings;return `<p class="eyebrow">PERSONALIZACIÓN FAMILIAR</p><h1 class="page-title">Perfiles y avisos</h1><p class="page-sub">Cada estudiante tiene su propio espacio. Los perfiles permanecen en este dispositivo y puedes exportarlos o borrarlos. Consulta los mensajes de la academia en Mis avisos.</p><div class="layout-split"><div class="section-stack"><div class="card"><div class="section-title" style="margin-top:0"><h2>Mis estudiantes</h2><button class="button small" data-action="modal" data-modal="profileNew">+ Crear perfil</button></div><div class="switcher-list">${state.profiles.map(x=>`<div class="profile-row ${x.id===p.id?'active':''}"><span class="logo-small">${avatarSVG(x,60)}</span><div><b style="font-size:13px">${e(x.name)}</b><div class="small muted">${x.age} años · ${e(x.interests.slice(0,2).join(', ')||'Sin intereses seleccionados')}</div></div><button class="button small ${x.id===p.id?'secondary':'ghost'}" data-action="profileSwitch" data-id="${e(x.id)}">${x.id===p.id?'Activo':'Elegir'}</button></div>`).join('')}</div><div class="form-actions"><button class="button ghost small" data-action="go" data-page="avatar">Conoce a Manzanín</button><button class="button ghost small" data-action="modal" data-modal="profileEdit">Editar perfil actual</button><button class="button ghost small" data-action="modal" data-modal="goalNew">+ Objetivo</button></div></div><div class="card"><h3>Objetivos de ${e(p.name)}</h3>${p.goals.length?p.goals.map(g=>`<div class="goal-row"><span class="goal-mark" aria-hidden="true"></span><div class="row-main"><b>${e(g.title)}</b></div><button class="link-btn" data-action="goalDelete" data-id="${e(g.id)}">Quitar</button></div>`).join(''):'<p>Aún no hay objetivos.</p>'}</div></div><div class="section-stack">${noticeSettingsCard()}<div class="card"><h3>🔔 Avisos suaves</h3><p>Son opcionales. Evitamos enviar mensajes sobre emociones privadas del estudiante.</p><form data-form="reminders"><label class="form-label"><input type="checkbox" name="enabled" ${s.reminders?'checked':''} /> Activar recordatorios</label><label class="form-label">Momento de estudio</label><input class="input" type="time" name="study" value="${e(s.study)}"/><label class="form-label">Pausa para el agua</label><input class="input" type="time" name="water" value="${e(s.water)}"/><label class="form-label">Cierre amable de la jornada</label><input class="input" type="time" name="rest" value="${e(s.rest)}"/><div class="form-actions"><button class="button small" type="submit">Guardar avisos</button><button class="button ghost small" type="button" data-action="testNotification">Probar un aviso</button></div></form><div class="info warning" style="margin-top:15px">En Android, los recordatorios locales se programan de forma aproximada y requieren permisos del dispositivo; con la app en navegador solo funcionan mientras está abierta. Evita usarlos como alarmas exactas.</div></div><div class="card"><h3>🔒 Tus datos, tus decisiones</h3><p>Los perfiles se guardan en este dispositivo. Al activar las notificaciones, Firebase registra el dispositivo para entregar avisos. Los perfiles, hábitos y notas no se envían con ese registro.</p><div class="form-actions"><button class="button ghost small" data-action="export">Exportar copia</button><button class="button ghost small" data-action="modal" data-modal="import">Importar copia</button><button class="button ghost small" data-action="modal" data-modal="erase">Borrar datos</button></div></div></div></div>`}
function modalContent(){let content='';const p=current();const head=(title,body)=>`<div class="modal-bg" data-action="closeBg"><div class="modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="modal-head"><h2>${title}</h2><button data-action="closeModal" aria-label="Cerrar">×</button></div>${body}</div></div>`;
 if(modal==='profiles')content=head('Elegir estudiante',`<div class="switcher-list" style="margin-top:19px">${state.profiles.map(x=>`<button class="choice-card" data-action="profileSwitch" data-id="${e(x.id)}"><span class="symbol">${avatarSVG(x,62)}</span><span><b>${e(x.name)}</b><small>${x.age} años · ${x.id===p.id?'Perfil actual':'Cambiar a este perfil'}</small></span></button>`).join('')}</div><div style="margin-top:15px"><button class="button full-width" data-action="modal" data-modal="profileNew">+ Crear nuevo perfil</button></div>`);
 if(modal==='profileNew'||modal==='profileEdit'){
 let edit=modal==='profileEdit',x=edit?p:{name:'',age:9,manzaninPose:'lector',interests:[],approach:'Movimiento'};
 content=head(edit?'Editar perfil':'Crear un perfil',`<p class="page-sub" style="margin:13px 0">Puedes usar un apodo. No necesitamos apellido, colegio, ubicación ni datos de contacto del estudiante.</p><form data-form="profile" data-edit="${edit?'yes':'no'}"><label class="form-label">Apodo del estudiante</label><input class="input" name="name" maxlength="24" required placeholder="Ej.: Vale" value="${e(x.name)}"/><label class="form-label">Edad (6 a 12 años)</label><select class="input" name="age">${Array.from({length:7},(_,i)=>i+6).map(n=>`<option value="${n}" ${x.age===n?'selected':''}>${n} años</option>`).join('')}</select><div class="info">🎨 Después podrás escoger distintas escenas y poses de Manzanín desde <b>Mi Manzanín</b>.</div><label class="form-label">Intereses (puedes elegir varios)</label><div class="pills" id="interest-choices">${interests.map(v=>`<button type="button" class="pill ${x.interests.includes(v)?'active':''}" data-action="interest" data-id="${v}">${v}</button>`).join('')}</div><input type="hidden" name="interests" value="${e(x.interests.join('|'))}"/><label class="form-label">Prefiere explorar a través de…</label><select class="input" name="approach">${approaches.map(a=>`<option ${x.approach===a?'selected':''}>${a}</option>`).join('')}</select><div class="form-actions"><button type="submit" class="button">${edit?'Guardar cambios':'Crear mi espacio'}</button><button type="button" class="button ghost" data-action="closeModal">Cancelar</button></div></form>`)
 }
 if(modal==='taskNew')content=head('Nueva actividad',`<form data-form="task"><label class="form-label">¿Qué quieres hacer?</label><input class="input" name="title" placeholder="Ej.: Investigar mariposas" required maxlength="90"/><div class="form-grid"><div><label class="form-label">Día</label><input class="input" name="date" type="date" value="${e(dateSelected)}" required/></div><div><label class="form-label">Área</label><select class="input" name="cat">${Object.entries(cats).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('')}</select></div></div><div class="form-actions"><button class="button" type="submit">Agregar actividad</button></div></form>`);
 if(modal==='goalNew')content=head('Nuevo objetivo',`<form data-form="goal"><label class="form-label">Objetivo concreto y alcanzable</label><input class="input" name="title" placeholder="Ej.: Leer un texto y comentar una idea" required maxlength="110"/><label class="form-label">Área</label><select class="input" name="cat">${Object.entries(cats).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('')}</select><div class="form-actions"><button class="button" type="submit">Guardar objetivo</button></div></form>`);
 if(modal==='erase')content=head('Borrar todos los datos',`<p class="page-sub" style="margin:18px 0">Se eliminarán todos los perfiles, tareas, hábitos y registros de este navegador. Esta acción no puede deshacerse, salvo que tengas una copia exportada.</p><div class="form-actions"><button class="button pink" data-action="eraseConfirm">Sí, borrar todo</button><button class="button ghost" data-action="closeModal">Cancelar</button></div>`);
 if(modal==='import')content=head('Importar una copia',`<p class="page-sub" style="margin:18px 0">Selecciona un archivo JSON previamente exportado. Sustituirá los datos actuales de este dispositivo.</p><form data-form="import"><input class="input" type="file" name="backup" accept=".json,application/json" required/><div class="form-actions"><button class="button" type="submit">Importar y reemplazar</button></div></form>`);
 return content;}
function modalOpen(which){modal=which;render()}
function markHabit(id){const p=current();if(!p.habits.includes(id))return;const d=today(),cur=p.habitsDone[d]||[];const wasDone=cur.includes(id);p.habitsDone[d]=wasDone?cur.filter(x=>x!==id):[...cur,id];save();render();if(!wasDone)dance('Hoy registraste una actividad que elegiste.','habito')}
// Family navigation is separate from browser history: Android Back always stays in the app.
const familyHistory=[];
function changePage(x,remember=true){
 if(window.AppSchoolingAccess && !window.AppSchoolingAccess.authorized())return;
 window.AppSchoolingSchoolHelp?.close(false);
 clearTimeout(toastTimer);document.getElementById('toast')?.classList.remove('show');
 if(x==='habitos'||x==='enfoque')x='planner';
 if(x==='avatar'||x==='juego')x='recursos';
 if(!['inicio','planner','recursos','estrategias','familia','calma','avisos','examenes','academia','boletines','boletin','ajustes'].includes(x))x='inicio';
 if(x==='inicio')familyHistory.length=0;
 else if(remember&&page!==x)familyHistory.push(page);
 window.AppSchoolingAcademy?.cleanup();clearCompanionMessage();cleanupGames();exerciseStop();
 if(x!=='calma')stopMelody();
 avatarGesture='';page=x;modal='';render();window.scrollTo({top:0,behavior:'instant'});
}
function goBackInsideApp(){
 if(window.AppSchoolingSchoolHelp?.isOpen()){window.AppSchoolingSchoolHelp.close();return true;}
 if(modal){modal='';render();return true;}
 if(page==='avisos'){
  const detailBack=document.querySelector('.notice-detail [data-notice-action="back"],.notice-page>[data-notice-action="back"]');
  if(detailBack){detailBack.click();return true;}
 }
 if(familyHistory.length){const previous=familyHistory.pop();changePage(previous,false);}
 else if(page!=='inicio')changePage('inicio',false);
 else toast('Estás en el inicio.');
 return true;
}
window.AppSchoolingNavigation=Object.freeze({back:goBackInsideApp});
document.addEventListener('appschooling:academy-navigate',ev=>{
 if(!window.AppSchoolingAccess?.authorized?.())return;
 const destination=ev.detail?.page;
 if(!['academia','boletines','boletin'].includes(destination))return;
 if(page==='boletin'&&destination==='boletines'){goBackInsideApp();return;}
 changePage(destination);
});

let familyPomodoroOpen=false;
document.addEventListener('toggle',ev=>{if(ev.target.matches?.('[data-family-pomodoro]')&&ev.target.isConnected)familyPomodoroOpen=ev.target.open;},true);
function familyStudyTimer(){return `<details class="family17-pomodoro" name="family16-study-groups" data-family-pomodoro ${familyPomodoroOpen?'open':''}><summary>Método Pomodoro</summary><div class="family17-pomodoro-content"><p>Se puede organizar el estudio en bloques breves de concentración, seguidos de una pausa. Conviene acordar una actividad concreta para cada bloque y ajustar los minutos a la tarea y a las necesidades del/la estudiante.</p>${focusPage()}</div></details>`;}
function familyPlanner(){
 const p=current(),d=dateSelected,tasks=p.tasks.filter(x=>x.date===d),done=tasks.filter(x=>x.done).length;
 const day=new Date(d+'T12:00:00'),monday=new Date(day);monday.setDate(day.getDate()-(day.getDay()+6)%7);
 return `<section class="family16-planner-page">${window.AppSchoolingFamily.helper(p,'Planner familiar','Se sugiere registrar una actividad y el día previsto. La planificación puede ajustarse según las necesidades del/la estudiante.')}<div class="card family16-planner-card"><div class="section-title" style="margin-top:0"><h2>Organizamos la semana</h2><button type="button" class="button small" data-action="modal" data-modal="taskNew">+ Nueva actividad</button></div><div class="mini-week">${Array.from({length:7},(_,i)=>{const x=new Date(monday);x.setDate(x.getDate()+i);const iso=dateKey(x);return `<button type="button" class="day ${d===iso?'active':''}" data-action="date" data-date="${iso}" aria-label="${e(longDate(iso))}" ${d===iso?'aria-pressed="true"':'aria-pressed="false"'}>${DAYS[x.getDay()]}<b>${x.getDate()}</b></button>`}).join('')}</div><div class="section-title"><h2>${e(longDate(d))}</h2><span class="badge">${done}/${tasks.length}</span></div>${tasks.length?tasks.map(t=>`<div class="task-row"><div class="row-main"><b style="${t.done?'text-decoration:line-through;opacity:.7':''}">${e(t.title)}</b><small>${cats[t.cat]?.name||'Actividad familiar'}</small></div><button type="button" class="check-circle ${t.done?'done':''}" data-action="taskToggle" data-id="${e(t.id)}" aria-label="${t.done?'Marcar pendiente':'Completar'}: ${e(t.title)}">${t.done?'✓':''}</button><button type="button" class="link-btn" data-action="taskDelete" data-id="${e(t.id)}" aria-label="Quitar actividad: ${e(t.title)}">×</button></div>`).join(''):'<p class="family16-planner-empty">No hay actividades para este día.<br>Se puede registrar una actividad breve para comenzar.</p>'}</div>${familyPlanOptions()}</section>`;
}
function familySettings(){
 return `<section class="family16-family-settings">${window.AppSchoolingAccess?`<div data-school-account-host>${window.AppSchoolingAccess.accountCard()}</div>`:''}</section>`;
}
function familyPlanOptions(){
 const p=current();
 return `<details class="family27-plan-options card"><summary>Opciones de la planificación</summary><div><h2>Plan seleccionado</h2><p>${e(p.name)}</p>${state.profiles.length>1?`<div class="family16-profile-options">${state.profiles.map(profile=>`<button type="button" class="button ${profile.id===p.id?'':'secondary'}" data-action="profileSwitch" data-id="${e(profile.id)}" aria-pressed="${profile.id===p.id}">${e(profile.name)}</button>`).join('')}</div>`:''}<h2>Respaldo de la planificación</h2><p>Se puede guardar una copia de la planificación registrada en este dispositivo.</p><div class="form-actions"><button type="button" class="button" data-action="export">Guardar copia</button><button type="button" class="button secondary" data-action="modal" data-modal="import">Importar una copia</button></div></div></details>`;
}
function familyAppInfo(){
 return `<details class="family27-app-info"><summary>Información de la aplicación</summary><div><p>APP Colegio Virtual de Chile · Versión ${BUILD}</p><div data-school-privacy-host>${window.AppSchoolingPrivacy26?.card?.()||''}</div></div></details>`;
}


function resetFocus(){focus.running=false;focus.endsAt=null;focus.remaining=(focus.phase==='enfoque'?focusLength:focusBreak)*60;clearInterval(timerHandle);timerHandle=null;render()}

function focusClock(){
 if(!focus.running)return;
 focus.remaining=focusSnapshot().seconds;updateClock();
 if(focus.remaining<=0){clearInterval(timerHandle);timerHandle=null;focus.running=false;focus.endsAt=null;toast(focus.phase==='enfoque'?'Terminó tu intervalo. Puedes tomar una pausa.':'Terminó tu descanso. Tú decides si continúas.');if(focus.phase==='enfoque')dance('Terminaste tu tiempo de concentración. Puedes mirar lo que avanzaste y tomar un descanso.','estudio',{headline:'¡Perfecto! ¡Lo lograste!',motion:'clap'});notice('AppSchooling','Tu intervalo terminó. Revisa cómo te sientes antes de continuar.');render()}
}

function updateClock(){
 const snap=focusSnapshot(),text=document.getElementById('timer-number'),ring=document.getElementById('focus-ring-progress'),dial=document.getElementById('focus-dial');
 if(text&&text.textContent!==snap.time)text.textContent=snap.time;
 if(ring)ring.setAttribute('stroke-dashoffset',String(snap.offset));
 if(dial)dial.classList.toggle('is-running',focus.running);
 window.AppSchoolingFocusVisual.update({phase:focus.phase,running:focus.running,time:snap.time,offset:snap.offset});
}

function focusToggle(){
 if(focus.running){focusClock();focus.running=false;focus.endsAt=null;clearInterval(timerHandle);timerHandle=null}
 else{if(focus.remaining<=0)focus.remaining=(focus.phase==='enfoque'?focusLength:focusBreak)*60;focus.running=true;focus.endsAt=Date.now()+focus.remaining*1000;clearInterval(timerHandle);timerHandle=setInterval(focusClock,200)}
 render();
}

function focusNext(){focus.phase=focus.phase==='enfoque'?'pausa':'enfoque';resetFocus();if(focus.phase==='pausa')dance('Puedes cambiar de postura, escuchar una melodía tranquila o descansar a tu manera.','pausa',{headline:'Todos necesitamos un descanso de vez en cuando.',motion:'calma'});else dance('Elige un paso pequeño para volver a comenzar. Estoy contigo.','general',{headline:'Seguimos a tu ritmo.',motion:'saludo'})}

function breathTick(){if(!breathe.running)return;const snap=breathSnapshot();breathe.phase=snap.phase;breathe.seconds=snap.seconds;breathe.cycles=snap.cycles;updateBreath()}

function updateBreath(){
 const orb=document.getElementById('breath-orb'),text=document.getElementById('breath-text'),counter=document.getElementById('breath-count'),seconds=document.getElementById('breath-seconds'),ring=document.getElementById('breath-ring-progress');
 if(!orb||!text)return;
 const snap=breathSnapshot(),phrase=breathe.running?(snap.phase==='in'?'Inspira suave':'Suelta el aire'):'Toca para empezar';
 orb.className='breath-interactive '+snap.phase;orb.style.setProperty('--breath-scale',String(snap.scale));orb.setAttribute('aria-pressed',String(breathe.running));orb.setAttribute('aria-label',breathe.running?'Detener respiración. '+phrase:'Iniciar respiración');
 if(text.textContent!==phrase)text.textContent=phrase;
 if(seconds)seconds.textContent=breathe.running?snap.seconds+' s':'4 s';
 if(ring)ring.setAttribute('stroke-dashoffset',String((1-snap.progress)*100));
 const count=breathe.running?`${snap.cycles} ${snap.cycles===1?'ciclo completo':'ciclos completos'}`:breathe.cycles?`${breathe.cycles} ${breathe.cycles===1?'ciclo completado':'ciclos completados'} · A tu ritmo`:'4 segundos al inspirar · 4 al soltar el aire';
 if(counter&&counter.textContent!==count)counter.textContent=count;
}

function breathToggle(){
 clearInterval(breathHandle);breathHandle=null;breathe.running=!breathe.running;
 if(breathe.running){breathe.endAt=Date.now();breathe.cycles=0;breathTick();breathHandle=setInterval(breathTick,40)}
 render();
}

function importedState(parsed){
 if(!parsed||!Array.isArray(parsed.profiles)||!parsed.profiles.length)throw new Error('Formato inválido');
 const ids=new Set(),profiles=parsed.profiles.map(profile=>{
  if(!profile||typeof profile.name!=='string'||!profile.name.trim()||!['habits','tasks','goals'].every(key=>Array.isArray(profile[key])))throw new Error('Perfil inválido');
  if(!profile.tasks.every(task=>task&&typeof task.title==='string'&&typeof task.date==='string')||!profile.goals.every(goal=>goal&&typeof goal.title==='string'))throw new Error('Actividades inválidas');
  let id=typeof profile.id==='string'&&profile.id?profile.id:uid();if(ids.has(id))id=uid();ids.add(id);
  const restored={...baseProfile(),...profile,id,interests:Array.isArray(profile.interests)?profile.interests:[],moods:Array.isArray(profile.moods)?profile.moods:[]};
  for(const key of ['water','habitsDone','goalDone'])if(!restored[key]||typeof restored[key]!=='object'||Array.isArray(restored[key]))restored[key]={};
  if(!manzaninRoles.some(role=>role.id===restored.manzaninPose))restored.manzaninPose='lector';
  restored.favoriteMelody=window.AppSchoolingCalmMusic.normalizeId(restored.favoriteMelody);return restored;
 });
 const settings={...defaults().settings,...(parsed.settings&&typeof parsed.settings==='object'&&!Array.isArray(parsed.settings)?parsed.settings:{})};
 return {...defaults(),...parsed,profiles,settings,demo:false,activeId:profiles.some(profile=>profile.id===parsed.activeId)?parsed.activeId:profiles[0].id};
}
function exportBackup(){
 try{
  if(window.AppSchoolingNative&&typeof window.AppSchoolingNative.exportJson==='function'){
   window.AppSchoolingNative.exportJson(JSON.stringify(state,null,2));toast('Selecciona dónde guardar tu copia privada.');return;
  }
  const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=`AppSchooling-copia-${today()}.json`;link.hidden=true;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);toast('Copia preparada para guardar.');
 }catch{toast('No se pudo preparar la copia. Vuelve a intentarlo.');}
}
async function notice(title,body){if(!('Notification'in window)||Notification.permission!=='granted')return;try{if('serviceWorker'in navigator){let reg=await navigator.serviceWorker.getRegistration();if(reg&&reg.active){await reg.showNotification(title,{body,icon:'icons/icon-192.png',tag:'appschooling-reminder'});return}}if(!/Android|iPhone|iPad/i.test(navigator.userAgent))new Notification(title,{body})}catch{}}
async function askPermission(){if(!('Notification'in window)){toast('Este navegador no admite avisos del sistema.');return}try{const perm=await Notification.requestPermission();toast(perm==='granted'?'¡Avisos del sistema autorizados!':'Puedes seguir usando los avisos dentro de la página.')}catch{toast('El permiso no está disponible en este navegador.')}}
function checkReminders(){if(!state.settings.reminders||window.AppSchoolingNative)return;const x=state.settings,now=new Date(),clock=`${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;const types=[['study','Un momento para comenzar','¿Qué paso pequeño te gustaría intentar?'],['water','Pausa amable','Revisa si te vendría bien descansar o beber agua.'],['rest','Cierre de la jornada','¿Qué aprendiste de tu propio proceso hoy?']];for(const [id,title,body] of types){let key=today()+':'+id;if(clock===x[id]&&!x.notificationLog?.[key]){x.notificationLog=x.notificationLog||{};x.notificationLog[key]=true;save();toast(title+' · '+body);notice('AppSchooling · '+title,body)}}}
document.addEventListener('appschooling:study-change',event=>{
 const detail=event.detail;if(!detail||String(current().id)!==String(detail.profileId))return;
 const next=window.AppSchoolingStudy.normalizeState?.(detail.state);if(!next)return;
 current().studyGuidance=next;save();
});
document.addEventListener('click',ev=>{const target=ev.target.closest('[data-action]');if(!target)return;const a=target.dataset.action,id=target.dataset.id,p=current();if(a==='appBack'){goBackInsideApp();return}if(a==='closeBg'){if(ev.target===target){modal='';render()}return}if(a==='go'){changePage(target.dataset.page);return}if(a==='modal'){modalOpen(target.dataset.modal);return}if(a==='closeModal'){modal='';render();return}
 if(a==='dismissCelebration'){clearCompanionMessage();return}if(a==='routineTab'){if(['agenda','habitos','estrategias'].includes(id)){routineTab=id;render()}return}if(a==='manzaninTab'){if(['personaje','juegos'].includes(id)){if(manzaninTab==='juegos'&&id!=='juegos')cleanupGames();manzaninTab=id;render()}return}if(a==='avatarGesture'){avatarGesture=['idle','saludo','celebracion','calma','run','march','stretch','jump','catch','dance','clap'].includes(id)?id:'';render();return}if(a==='companionPhrase'){p.companionLine=(Number(p.companionLine)||0)+1;save();const line=document.getElementById('companion-message');if(line)line.textContent=companionLine(p);else render();return}if(a==='avatarPose'){if(manzaninRoles.some(x=>x.id===id)){avatarGesture='';clearCompanionMessage();p.manzaninPose=id;save();render()}return}if(a==='avatarReact'){window.AppSchoolingManzanin.react?.(target.querySelector('.manzanin-animated'));return}if(a==='avatarDance'){dance('¡Manzanín celebra contigo!','general');return}if(a==='selectGame'){selectGame(id);return}if(a==='runnerStart'){runnerStart();return}if(a==='runnerBack'){runnerMove(-.085);return}if(a==='runnerForward'){runnerMove(.085);return}if(a==='runnerJump'){runnerJump();return}if(a==='runnerAnswer'){runnerAnswer(id);return}if(a==='memoryFlip'){memoryFlip(id);return}if(a==='memoryReset'){clearTimeout(memory.timer);memory=freshMemory();render();return}if(a==='routineUp'){routineShift(id,-1);return}if(a==='routineDown'){routineShift(id,1);return}if(a==='routineReset'){routineOrder=routines.map(x=>x.id);render();return}if(a==='routineSave'){p.routineOrder=[...routineOrder];save();dance('Organizaste tu rutina como tú prefieres.','objetivo');return}if(a==='chooseExercise'){exerciseChoose(id);return}if(a==='exerciseToggle'){exerciseToggle();return}if(a==='exerciseReset'){exerciseReset();return}if(a==='gameStart'){startGame();return}if(a==='gameLeft'){movePlayer(game.player-.13);return}if(a==='gameRight'){movePlayer(game.player+.13);return}if(a==='waterPlus'){recordWater(1);return}if(a==='waterMinus'){recordWater(-1);return}if(a==='tool'){selectedTool=id;render();return}if(a==='playMelody'){playMelody(id);return}if(a==='favoriteMelody'){p.favoriteMelody=window.AppSchoolingCalmMusic.normalizeId(id);save();render();toast('Guardaste tu melodía favorita.');return}if(a==='stopMelody'){stopMelody();toast('Melodía detenida.');return}if(a==='date'){dateSelected=target.dataset.date;render();return}if(a==='cat'){selectedCat=id;render();return}if(a==='habitToggle'){markHabit(id);return}if(a==='habitSelect'){p.habits=p.habits.includes(id)?p.habits.filter(x=>x!==id):[...p.habits,id];save();render();toast(p.habits.includes(id)?'Hábito incorporado a tu día.':'Hábito quitado de tu selección.');return}
 if(a==='taskToggle'){const t=p.tasks.find(x=>x.id===id);if(t){t.done=!t.done;save();render();if(t.done)dance('Actividad completada.','objetivo')}return}if(a==='taskDelete'){p.tasks=p.tasks.filter(x=>x.id!==id);save();render();return}if(a==='goalDelete'){p.goals=p.goals.filter(x=>x.id!==id);save();render();return}
 if(a==='mood'){selectedMood=id;render();return}if(a==='context'){selectedContext=id;render();return}if(a==='saveMood'){p.moods.push({date:today(),mood:selectedMood});if(p.moods.length>100)p.moods.shift();save();render();toast('Registraste cómo te sientes. Gracias por escucharte.');return}
 if(a==='focusAdjust'){focusAdjust(Number(id));return}if(a==='focusToggle'){focusToggle();return}if(a==='focusReset'){resetFocus();return}if(a==='focusNext'){focusNext();return}if(a==='pauseSuggestion'){pauseIdx=(pauseIdx+1)%pauses.length;render();return}if(a==='breathToggle'){breathToggle();return}
 if(a==='avatar'){target.closest('#avatar-choices').querySelectorAll('.avatar-opt').forEach(n=>n.classList.toggle('selected',n.dataset.id===id));target.closest('form').elements.avatar.value=id;return}
 if(a==='interest'){target.classList.toggle('active');let nodes=target.closest('#interest-choices').querySelectorAll('.pill.active');target.closest('form').elements.interests.value=Array.from(nodes).map(n=>n.dataset.id).join('|');return}
 if(a==='profileSwitch'){if(!state.profiles.some(profile=>profile.id===id))return;cleanupGames();exerciseStop();stopMelody();clearCompanionMessage();avatarGesture='';state.activeId=id;modal='';save();render();return}if(a==='export'){exportBackup();return}
 if(a==='eraseConfirm'){localStorage.removeItem(STORE);state=defaults();syncStudyNative();applyStoredDailyReminders();modal='';page='inicio';render();toast('Datos borrados del navegador.');return}
 if(a==='testNotification'){if(window.AppSchoolingNative){window.AppSchoolingNative.testReminder();toast('Se solicitó una notificación de prueba a Android.')}else askPermission().then(()=>notice('AppSchooling · Aviso de prueba','Una pausa amable puede hacer bien.'));return}
});
document.addEventListener('pointermove',ev=>{const field=ev.target.closest?.('#fruit-game');if(!field||!game.running||!(ev.buttons||ev.pointerType==='touch'))return;const rect=field.getBoundingClientRect();movePlayer((ev.clientX-rect.left)/rect.width)});document.addEventListener('pointerdown',ev=>{const field=ev.target.closest?.('#fruit-game');if(!field||!game.running)return;const rect=field.getBoundingClientRect();movePlayer((ev.clientX-rect.left)/rect.width)});document.addEventListener('keydown',ev=>{if(!(page==='avatar'&&manzaninTab==='juegos'))return;if(selectedGame==='saltos')return;if(selectedGame!=='frutas'||!game.running||!['ArrowLeft','ArrowRight'].includes(ev.key))return;ev.preventDefault();movePlayer(game.player+(ev.key==='ArrowLeft'?-0.08:0.08))});
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='myMusicFile'){const f=t.files?.[0];if(!f||!f.type.startsWith('audio/')||f.size>35_000_000){toast('Selecciona un audio de hasta 35 MB.');return}if(musicObjectUrl)URL.revokeObjectURL(musicObjectUrl);musicObjectUrl=URL.createObjectURL(f);const player=document.getElementById('myMusicPlayer');if(player){stopMelody();player.src=musicObjectUrl;player.play().catch(()=>{})}return}if(t.dataset.action==='length'){if(focus.running)return;focusLength=Math.max(1,Math.min(60,Number(t.value)||15));if(!focus.running&&focus.phase==='enfoque'){focus.remaining=focusLength*60}render()}if(t.dataset.action==='break'){if(focus.running)return;focusBreak=Math.max(1,Math.min(30,Number(t.value)||5));if(!focus.running&&focus.phase==='pausa'){focus.remaining=focusBreak*60}render()}});
document.addEventListener('submit',async ev=>{const f=ev.target.closest('form[data-form]');if(!f)return;ev.preventDefault();const type=f.dataset.form,p=current(),data=new FormData(f);if(type==='profile'){const name=String(data.get('name')||'').trim(),age=Number(data.get('age'));if(!name||name.length>24||age<6||age>12)return toast('Revisa el apodo y la edad.');const bits={name,age,interests:String(data.get('interests')||'').split('|').filter(Boolean),approach:String(data.get('approach')||'Movimiento')};if(f.dataset.edit==='yes'){Object.assign(p,bits);if(state.demo)state.demo=false}else{let x={...baseProfile(),...bits,id:uid(),goals:[],tasks:[],habits:['preparar','agua','respirar'],habitsDone:{},water:{},gameBest:0,moods:[]};if(state.demo){state.profiles=[];state.demo=false}state.profiles.push(x);state.activeId=x.id}modal='';save();render();toast('Perfil guardado. ¡Bienvenido a AppSchooling!');return}
 if(type==='task'){const title=String(data.get('title')||'').trim(),date=String(data.get('date')||''),cat=String(data.get('cat'));if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!cats[cat])return toast('Revisa los datos de la actividad.');p.tasks.push({id:uid(),title:title.slice(0,90),date,cat,done:false});dateSelected=date;modal='';save();render();dance('Ya puedes ver tu actividad en el planner.','objetivo');return}
 if(type==='goal'){const title=String(data.get('title')||'').trim(),cat=String(data.get('cat'));if(!title||!cats[cat])return;p.goals.push({id:uid(),title:title.slice(0,110),cat});modal='';save();render();dance('Objetivo guardado.','objetivo');return}
 if(type==='reminders'){let s=state.settings;s.reminders=data.get('enabled')==='on';for(let k of ['study','water','rest'])s[k]=/^\d{2}:\d{2}$/.test(String(data.get(k)))?String(data.get(k)):s[k];save();render();if(window.AppSchoolingNative&&typeof window.AppSchoolingNative.applyReminders==='function'){window.AppSchoolingNative.applyReminders(s.reminders,s.study,s.water,s.rest);toast(s.reminders?'Recordatorios Android solicitados. Confirma el permiso si aparece.':'Recordatorios de Android desactivados.')}else{toast(s.reminders?'Avisos activados mientras esta página esté abierta.':'Avisos desactivados.');if(s.reminders)askPermission()}return}
 if(type==='import'){try{const file=f.elements.backup.files[0];if(!file||file.size>2_000_000)throw new Error('Archivo demasiado grande');const restored=importedState(JSON.parse(await file.text()));state=restored;modal='';save();syncStudyNative();applyStoredDailyReminders();render();toast('Copia restaurada en este dispositivo.')}catch{toast('No fue posible importar el archivo. Verifica que sea una copia válida.')}return}
 });
if(window.AppSchoolingNative && 'serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(regs=>regs.forEach(r=>r.unregister())).catch(()=>{});}
if(!window.AppSchoolingNative && 'serviceWorker'in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js?v=web018').catch(()=>{});
state.settings.reminders=false;save();applyStoredDailyReminders();
syncStudyNative();
window.AppSchoolingAvisos.init(()=>{if(page==='avisos')render();else updateNoticeBadges()});
document.addEventListener('appschooling:notice-open',()=>{if(page!=='avisos')changePage('avisos')});
document.addEventListener('appschooling:access-locked',()=>{
 cleanupGames();stopMelody();exerciseStop();
 focus.running=false;focus.endsAt=null;clearInterval(timerHandle);timerHandle=null;
 modal='';familyHistory.length=0;page='inicio';
 window.AppSchoolingSchoolHelp?.close(false);
});
document.addEventListener('appschooling:access-ready',()=>{
 modal='';familyHistory.length=0;page='inicio';render();
});
setInterval(checkReminders,30000);render();
})();
