/* Herramientas de progreso locales; no envían datos a ningún servidor. */
function experienciaKey(){
  return `chanonatkd-autoevaluacion-${alumnoId}-${alumnoId==='chanonatkd_system'?'system':slugText(planActual?.ciclo || 'actual')}`;
}
function experienciaDatos(){try{return JSON.parse(localStorage.getItem(experienciaKey()) || '{}')}catch(_){return {}}}
function experienciaItems(plan){
  return ['pateoTecnico','poomsae','isometrico','chanonaflex'].flatMap(k=>Array.isArray(plan?.[k])?plan[k]:[]);
}
function renderObjetivoExperiencia(plan){
  const objetivo=plan.enfoque || plan.enfoque_corto || alumnoActual?.objetivo_proximo || 'Consulta las indicaciones de tu entrenamiento.';
  const keywords=String(objetivo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/\b(?:yop|ap|dollyo|koryo|taeguk|keumgang|taebaek|pyeongwon|sipjin|flexibilidad|isometrico)\b/g) || [];
  const video=experienciaItems(plan).find(x=>x.tipo==='video' && /^https:\/\/drive\.google\.com\//.test(x.url||'') && keywords.some(word=>new RegExp('\\b'+word+'\\b').test(String(x.titulo||x.title||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''))));
  const referencia=video?`<p><b>Video de tu plan:</b> ${safeHtml(video.titulo || video.title || 'Ejercicio')}</p><a class="action" href="${safeHtml(video.url)}" target="_blank" rel="noopener noreferrer">▶ Ver video del ejercicio</a>`:'';
  return section('objetivo-experiencia','Tu objetivo','Tu dirección',`<p>${safeHtml(objetivo)}</p>${referencia}<p>Para saber en qué concentrarte, revisa la nota y las indicaciones que acompañan cada ejercicio.</p>`);
}
function renderHerramientasExperiencia(plan,isSystem){
  const resumen=isSystem?'Tu avance sigue la ruta del nivel que te indique el profesor.':'<b>Trabajo del ciclo:</b> '+safeHtml(plan.enfoque || plan.enfoque_corto || 'Revisa tu entrenamiento asignado.');
  const notas=!isSystem && Array.isArray(plan.apuntes) && plan.apuntes.length ? `<p><b>Apunte del plan:</b> ${safeHtml(plan.apuntes[0])}</p>`:'';
  return [
    section('mi-progreso','Mi progreso','Observa tu avance',`<p>Compara cómo te sientes al comenzar y al terminar. Es una autoevaluación, no una calificación. Se guarda solo en este navegador y dispositivo; al borrar los datos del navegador se pierde.</p><form id="experienciaForm"><div class="experienciaGrid">${['Equilibrio','Control','Confianza'].map((x,i)=>`<fieldset><legend>${x}</legend><label>Al comenzar<select name="inicio${i}"><option value="">Sin registrar</option><option>Necesito apoyo</option><option>Voy mejorando</option><option>Me siento seguro</option></select></label><label>Al terminar<select name="final${i}"><option value="">Sin registrar</option><option>Necesito apoyo</option><option>Voy mejorando</option><option>Me siento seguro</option></select></label></fieldset>`).join('')}</div><label>Mi nota personal (opcional)<textarea name="nota" maxlength="500" rows="3" placeholder="¿Qué sentiste diferente?"></textarea></label><button class="action primary" type="submit">Guardar mi progreso</button><span id="experienciaGuardado" role="status"></span></form>`),
    section('si-es-dificil','Si un ejercicio te resulta difícil','Apoyo para tu práctica',`<p>Revisa de nuevo el video y las indicaciones de tu plan. Practica despacio, por partes y dentro de un rango cómodo; si no estás seguro de cómo adaptarlo, pregunta a tu entrenador. Si aparece dolor, detén el ejercicio.</p>`),
    section('autoevaluacion-video','Obsérvate en video','Autoevaluación opcional',`<p>Si lo deseas, graba unas repeticiones para revisarlas en tu propio dispositivo. El plan no sube ni envía tu video.</p><ol><li>¿Mantengo una postura y un apoyo estables?</li><li>¿Se distingue la preparación antes del movimiento?</li><li>¿Puedo controlar la ejecución y el regreso?</li></ol><p>Usa las indicaciones de tu plan como referencia. Si tu programa incluye correcciones individuales, comparte el video por el medio acordado con tu entrenador.</p>`),
    section('resumen-progreso',isSystem?'Tu camino':'Resumen de tu ciclo','Tu siguiente paso',`<p>${resumen}</p>${notas}<p>Consulta las indicaciones del profesor y registra lo que observes en «Mi progreso».</p>`)
  ].join('');
}
function renderRutaSystem(){
  return section('ruta-avance','Tu ruta de avance','Entrena a tu ritmo',`<p>Trabaja el nivel que te indique tu profesor. Usa esta guía para organizar tu práctica, sin fechas obligatorias:</p><ol><li><b>Conoce:</b> revisa la preparación y las indicaciones del ejercicio.</li><li><b>Practica:</b> realiza el ejercicio con calma, siguiendo su video.</li><li><b>Controla:</b> repite cuidando postura, apoyo y regreso.</li><li><b>Aplica:</b> cuando corresponda, lleva lo practicado al pateo o poomsae de tu plan.</li></ol><p>Explora las pestañas de tu nivel, Pateo, Poomsae y Clases según tu entrenamiento. En Herramientas puedes registrar tu progreso.</p>`);
}
function setupExperiencia(){
  const form=document.getElementById('experienciaForm');if(!form)return;
  const saved=experienciaDatos();
  for(const field of form.querySelectorAll('select,textarea')) if(typeof saved[field.name]==='string') field.value=saved[field.name];
  form.addEventListener('submit',e=>{e.preventDefault();const value={};for(const field of form.querySelectorAll('select,textarea'))value[field.name]=field.value;try{localStorage.setItem(experienciaKey(),JSON.stringify(value));document.getElementById('experienciaGuardado').textContent=' Guardado en este dispositivo.'}catch(_){document.getElementById('experienciaGuardado').textContent=' No se pudo guardar en este navegador.'}});
}
