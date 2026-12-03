/* Búsqueda local en el catálogo: los resultados se basan en títulos y carpetas. */
(function(root){
  'use strict';
  const stop = new Set('el la los las un una unos unas de del en para por con mi mis que quiero como cual cuales necesito ejercicios ejercicio videos video audio audios ver dame mostrar muestra buscar ayuda mejorar trabajar hacer tengo puedo entrenar entrenamiento sobre mas otro otros otras sugerencias recomiendas recomienda porfavor favor chagui'.split(' '));
  function norm(value){
    return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/\b(?:dolio|dolyo|dollyo|dolio|dollyeo)\b/g,'dollyo')
      .replace(/\b(?:yop|yeop)\b/g,'yop')
      .replace(/\b(?:tae\s*guk|taeguek)\b/g,'taeguk')
      .replace(/\b(?:pyonwong|pyeongwon|pyongwon)\b/g,'pyeongwon')
      .replace(/\bt([1-8])\b/g,'taeguk $1')
      .replace(/\b(?:isometricos|isometrica|isometricas)\b/g,'isometrico')
      .replace(/\bpatada\s+(?:de\s+)?(?:lado|lateral)\b/g,'yop chagui')
      .replace(/\bpatada\s+(?:de\s+)?frente\b|\bpatada\s+frontal\b/g,'ap chagui')
      .replace(/\bpatada\s+circular\b/g,'dollyo chagui')
      .replace(/\bestiramientos?\b/g,'flexibilidad')
      .replace(/\bl(?:inea)?\s*(\d+)\b/g,' linea $1 ')
      .replace(/[^a-z0-9]+/g,' ').trim();
  }
  function tokens(text){ return [...new Set(norm(text).split(/\s+/).filter(x=>x.length>1 && !stop.has(x)))]; }
  function search(items,question,limit){
    const q=norm(question), terms=tokens(question);
    if(!terms.length) return [];
    const kick=['yop','ap','dollyo'].find(x=>new RegExp('\\b'+x+'\\b').test(q));
    const form=q.match(/\b(koryo|keumgang|taebaek|pyeongwon|sipjin|taeguk\s+\d+)\b/);
    const line=q.match(/\blinea\s+(\d+)\b/);
    const specific=terms.filter(t=>t.length>2 && !['linea','nivel','poomsae','pateo','flexibilidad','timing','isometrico','sesion','sesiones'].includes(t));
    return items.map(item=>{
      const title=norm(item.title), context=norm((item.path||[]).join(' ')), text=title+' '+context;
      if(kick && !new RegExp('\\b'+kick+'\\b').test(text)) return null;
      if(form && !text.includes(form[1])) return null;
      if(line && !new RegExp('\\blinea\\s+'+line[1]+'\\b').test(text)) return null;
      let score=0, hits=0;
      for(const term of terms){
        const rx=new RegExp('\\b'+term+'\\b');
        if(rx.test(title)){score+=4;hits++;} else if(rx.test(context)){score+=2;hits++;}
      }
      if(!hits || (specific.length && !specific.some(t=>new RegExp('\\b'+t+'\\b').test(text)))) return null;
      if(kick && title.includes(kick)) score+=4;
      if(kick) score-=2*['yop','ap','dollyo'].filter(other=>other!==kick && new RegExp('\\b'+other+'\\b').test(title)).length;
      if(form && title.includes(form[1])) score+=4;
      return {item,score};
    }).filter(Boolean).sort((a,b)=>b.score-a.score || a.item.title.localeCompare(b.item.title,'es')).slice(0,limit||3).map(x=>x.item);
  }
  const api={normalize:norm,search};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  root.ChanonaBotCatalog=api;
})(typeof globalThis!=='undefined'?globalThis:this);
