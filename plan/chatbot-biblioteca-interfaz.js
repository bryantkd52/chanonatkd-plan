/* Se carga después de app.js y de los scripts de System. */
(function(){
  'use strict';
  let lastQuestion='', offset=0, catalogue;
  function items(){
    if(!catalogue) catalogue=fetch('../data/chatbot-catalogo.json?v=20261203-1')
      .then(r=>{if(!r.ok) throw new Error('catalogo');return r.json();})
      .then(data=>data.items);
    return catalogue;
  }
  function bubble(type,text){
    const el=document.createElement('div');el.className=type+'Bubble';el.textContent=text;
    document.getElementById('botMessages').appendChild(el);return el;
  }
  function more(text){ return /^(?:quiero |ver |dame |muestra |mostrar |tienes |hay )?(?:mas|otros|otras)(?:\s+(?:videos|ejercicios|opciones|recursos|sugerencias))?[?!. ]*$/.test(ChanonaBotCatalog.normalize(text)); }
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
        li.appendChild(a);list.appendChild(li);
      }
      answer.appendChild(list);
      if(offset<matches.length){const tip=document.createElement('span');tip.textContent='Si quieres más opciones, escribe «más».';answer.appendChild(tip);}
    }catch(_){catalogue=null;answer.textContent='No pude cargar la biblioteca en este momento. Inténtalo nuevamente.';}
    container.scrollTop=container.scrollHeight;
  };
})();
