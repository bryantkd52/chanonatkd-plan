/* Se carga después de app.js y de los scripts de System. */
(function(){
  'use strict';
  let lastQuestion='', offset=0, catalogue;
  function items(){
    if(!catalogue) catalogue=Promise.all([
      fetch('../data/chatbot-catalogo.json?v=20261203-1'),
      fetch('../data/chatbot-academia.json?v=20261203-1')
    ]).then(async responses=>{
      if(responses.some(r=>!r.ok)) throw new Error('catalogo');
      const [general,academia]=await Promise.all(responses.map(r=>r.json()));
      return [...general.items,...academia.items];
    });
    return catalogue;
  }
  function bubble(type,text){
    const el=document.createElement('div');el.className=type+'Bubble';el.textContent=text;
    document.getElementById('botMessages').appendChild(el);return el;
  }
  function more(text){ return /^(?:quiero |ver |dame |muestra |mostrar |tienes |hay )?(?:mas|otros|otras)(?:\s+(?:videos|ejercicios|opciones|recursos|sugerencias))?[?!. ]*$/.test(ChanonaBotCatalog.normalize(text)); }
  function planAnswer(q){
    const system=alumnoId==='chanonatkd_system';
    if(/\b(hoy|que toca|que trabajo)\b/.test(q)){
      if(system) return 'En System elige la pestaña de tu nivel y el día de entrenamiento para ver las actividades correspondientes.';
      const panel=document.getElementById('rafaDaily');
      if(!panel) return 'Consulta las secciones de tu plan y los días indicados en cada ejercicio.';
      const date=document.getElementById('rafaDate')?.textContent || 'la fecha seleccionada';
      const names=Array.from(panel.querySelectorAll('.itemTitle')).map(x=>x.textContent.trim());
      return names.length ? `En la fecha que tienes seleccionada (${date}) aparecen: ${names.join('; ')}. Revisa las tarjetas para ver las repeticiones e indicaciones.` : `Para ${date}, revisa el mensaje del plan: ${panel.textContent.trim()}`;
    }
    if(/\b(apuntes|indicaciones|correcciones)\b/.test(q)){
      if(system)return 'Consulta las indicaciones del profesor en la pestaña de tu nivel y en cada ejercicio.';
      const notes=[...(planActual?.apuntes||[]),...(planActual?.indicacionesExtras||[])].filter(x=>typeof x==='string');
      return notes.length?'Tus apuntes e indicaciones aparecen en sus secciones del plan. Primera nota: '+notes[0]:'Revisa las notas de tu plan y consulta a tu entrenador si necesitas una indicación.';
    }
    if(/\b(mi plan|mi rutina|asignad[oa]s?|repeticiones|reps|series)\b/.test(q) || (/\btengo\b/.test(q) && /\bejercicios?\b/.test(q))){
      if(system)return 'En System consulta la pestaña de tu nivel y el día elegido: cada tarjeta muestra sus indicaciones y repeticiones cuando están asignadas.';
      const planItems=allPlanItems().filter(x=>x && (x.titulo||x.title));
      const resources=planItems.map((item,i)=>({title:item.titulo||item.title,path:[item.enfoque||''],index:i}));
      const specific=/\b(yop|ap|dollyo|koryo|taeguk|keumgang|taebaek|sipjin|pyeongwon|isometrico|flexibilidad)\b/.test(q);
      const selected=specific?ChanonaBotCatalog.search(resources,q,3).map(x=>planItems[x.index]):planItems.filter(x=>x.reps).slice(0,3);
      if(!selected.length)return 'No encontré ese ejercicio en tu plan. Prueba con el nombre de la patada o consulta sus tarjetas.';
      return 'En tu plan: '+selected.map(x=>`${x.titulo||x.title}${x.reps?' — '+x.reps:''}${x.enfoque?' — '+x.enfoque:''}`).join('; ')+'. Revisa el día indicado antes de practicar.';
    }
    return '';
  }
  window.addBotExchange=async function(question){
    const container=document.getElementById('botMessages');if(!container)return;
    bubble('user',question);
    const answer=bubble('bot','Buscando en la biblioteca…');
    const q=ChanonaBotCatalog.normalize(question);
    if(/\b(duele|dolor|lesion|lesionado|lesionada)\b/.test(q)){
      answer.textContent='Si sientes dolor, pausa el ejercicio y consulta a un profesional de salud o a tu entrenador antes de continuar.';return;
    }
    if(/\b(canso|cansancio|agotado|agotada)\b/.test(q)){
      answer.textContent='Escucha tu cuerpo y descansa si lo necesitas. Retoma cuando puedas entrenar con buena técnica y control.';return;
    }
    const personal=planAnswer(q);
    if(personal){answer.textContent=personal;container.scrollTop=container.scrollHeight;return;}
    const next=more(question);
    if(next && !lastQuestion){answer.textContent='¿Sobre qué patada, poomsae o ejercicio quieres ver opciones?';return;}
    if(!next){lastQuestion=question;offset=0;}
    try{
      const matches=ChanonaBotCatalog.search(await items(),lastQuestion,1000);
      const page=matches.slice(offset,offset+3);offset+=page.length;
      if(!page.length){answer.textContent=next?'Ya te mostré los recursos que encontré para esa consulta. Puedes preguntarme por otro tema.':'No encontré una coincidencia clara. Prueba con el nombre de la patada, el poomsae o la línea que quieres trabajar.';return;}
      answer.textContent='Encontré estos recursos relacionados por su nombre y categoría:';
      const list=document.createElement('ul');
      for(const item of page){
        let u;try{u=new URL(item.url);}catch(_){continue;}
        if(u.protocol!=='https:' || u.hostname!=='drive.google.com')continue;
        const li=document.createElement('li'), a=document.createElement('a');
        a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';
        a.textContent=item.title.replace(/\.(mp4|m4a|wav)$/i,'')+' ('+(item.type==='audio'?'audio':'video')+')';
        li.appendChild(a);
        if(item.source==='academia'){
          const notice=document.createElement('span');notice.textContent=' — Esto abre si tienes acceso a la Academia Digital.';li.appendChild(notice);
        }
        list.appendChild(li);
      }
      answer.appendChild(list);
      if(offset<matches.length){const tip=document.createElement('span');tip.textContent='Si quieres más opciones, escribe «más».';answer.appendChild(tip);}
    }catch(_){catalogue=null;answer.textContent='No pude cargar la biblioteca en este momento. Inténtalo nuevamente.';}
    container.scrollTop=container.scrollHeight;
  };
})();
