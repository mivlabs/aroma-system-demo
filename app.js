const models=[
 {name:'DS-150',size:'До 150 м² / 450 м³',ml:150},
 {name:'BTX A5000',size:'До 9 000 м³ по каталогу',ml:500}
];
const aromas=[
 {name:'Ваниль',type:'Тёплый, сладкий'},
 {name:'Вишня',type:'Цветочный, древесный'},
 {name:'Ангел',type:'Фруктовый, парфюмный'}
];
const el=id=>document.getElementById(id);
const txt=(id,value)=>{el(id).textContent=value};
let model=0,scent=0,review=false;
function node(tag,text,cls){
 const n=document.createElement(tag); n.textContent=text;
 if(cls)n.className=cls;
 return n;
}
function choice(index,current,title,detail,annotation){
 const button=node('button','', 'choice');
 button.type='button';button.dataset.key=index;
 button.setAttribute('aria-pressed',String(index===current));
 const indexEl=node('span','0'+(index+1),'index');indexEl.setAttribute('aria-hidden','true');
 const copy=node('span','','choiceCopy');
 copy.append(node('strong',title),node('small',detail));
 if(annotation)copy.append(node('span',annotation,'annotation'));
 const mark=node('span',index===current?'✓':'↗','mark');mark.setAttribute('aria-hidden','true');
 button.append(indexEl,copy,mark);
 return button;
}
function render(){
 const small=el('area').value==='small',rec=small?0:1,room=el('room').value;
 const m=models[model],a=aromas[scent],area=small?'до 150 м²':'больше 150 м²';
 el('devices').replaceChildren(...models.map((item,i)=>choice(i,model,item.name,item.size+' · '+item.ml+' мл',i===rec?'Кандидат на проверку':'')));
 el('scents').replaceChildren(...aromas.map((item,i)=>choice(i,scent,item.name,item.type)));
 el('scentArt').dataset.scent=scent;
 txt('planRoom',room);txt('planScale',small?'A — 01':'A — 02');txt('planArea','· '+area);
 el('plan').dataset.scale=small?'small':'large';
 txt('artNumber','0'+(scent+1));txt('artName',a.name);
 txt('volume',m.name+' · запрос на '+m.ml+' мл. Наличие фасовки уточнит менеджер.');
 const rows=[['Объект',room+', '+area],['Оборудование',m.name],['Композиция',a.name+' · запрос на '+m.ml+' мл']];
 el('sum').replaceChildren(...rows.map(([key,value])=>{
   const row=document.createElement('div');row.append(node('dt',key),node('dd',value));return row;
 }));
 txt('preview',rows.map(([key,value])=>key+': '+value).join('\n')+'\nПроверить покрытие, наличие фасовки и стоимость комплекта.');
 el('result').hidden=!review;
 txt('review',review?'Скрыть заявку':'Посмотреть заявку');
 el('review').setAttribute('aria-expanded',String(review));
 el('review').setAttribute('aria-controls','result');
 for(const button of document.querySelectorAll('.scene')){
   button.setAttribute('aria-pressed',String(button.dataset.room===room&&button.dataset.area===el('area').value));
 }
}
for(const id of ['devices','scents'])el(id).addEventListener('click',e=>{
 const item=e.target.closest('button[data-key]');if(!item)return;
 const key=Number(item.dataset.key);if(id==='devices')model=key;else scent=key;
 render();el(id).querySelector('button[data-key="'+key+'"]').focus({preventScroll:true});
});
el('area').addEventListener('change',()=>{model=el('area').value==='small'?0:1;render()});
el('room').addEventListener('change',render);
el('review').addEventListener('click',()=>{
 review=!review;render();
 if(review)el('result').scrollIntoView({block:'nearest'});
});
for(const button of document.querySelectorAll('.scene'))button.addEventListener('click',()=>{
 el('room').value=button.dataset.room;el('area').value=button.dataset.area;
 model=button.dataset.area==='small'?0:1;render();
 el('pick').scrollIntoView();el('room').focus({preventScroll:true});
});
render();
