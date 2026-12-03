const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const general=require('../data/chatbot-catalogo.json').items;
const academy=require('../data/chatbot-academia.json').items;
const search=require('../plan/chatbot-biblioteca.js');
assert.equal(new Set(academy.map(x=>x.id)).size,academy.length);
assert.ok(academy.every(x=>x.source==='academia' && x.type==='video'));
assert.ok(academy.every(x=>!general.some(g=>g.id===x.id)));
assert.ok(search.search(academy,'Pyeongwon',3).length,'normaliza Pyonwong');
function element(){return {children:[],textContent:'',appendChild(x){this.children.push(x)},set className(v){this.class=v}}}
const messages=element();messages.scrollTop=0;messages.scrollHeight=0;
const context={window:{},alumnoId:'rafa_hernandez',planActual:{},allPlanItems:()=>[],ChanonaBotCatalog:search,URL,document:{createElement:element,getElementById:()=>messages},fetch:async url=>({ok:true,json:async()=>({items:url.includes('chatbot-academia')?academy:general})})};
vm.runInNewContext(fs.readFileSync('plan/chatbot-biblioteca-interfaz.js','utf8'),context);
(async()=>{
 await context.window.addBotExchange('Pyeongwon');
 const list=messages.children.at(-1).children[0];
 assert.ok(list.children.length);
 for(const li of list.children){const link=li.children[0];const resource=academy.find(i=>i.url===link.href);if(resource)assert.match(li.children[1].textContent,/acceso a la Academia Digital/);else assert.equal(li.children.length,1)}
 await context.window.addBotExchange('más');
 console.log(`OK: ${general.length} recursos generales y ${academy.length} videos de Academia con aviso y búsqueda.`);
})().catch(e=>{console.error(e);process.exit(1)});
