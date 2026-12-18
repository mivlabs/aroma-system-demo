
const models=[{name:'DS-150',size:'До 150 м² / 450 м³',ml:150,about:'Металлический корпус; настенно или через вентиляцию'},{name:'BTX A5000',size:'До 9 000 м³ по каталогу',ml:500,about:'Автономно, настенно или через вентиляцию'}];
const aromas=[{name:'Ваниль',type:'Тёплый, сладкий',color:'#c89953'},{name:'Вишня',type:'Цветочный, древесный',color:'#973c56'},{name:'Ангел',type:'Фруктовый, парфюмный',color:'#8c7755'}];
const el=(s)=>document.getElementById(s);let m=0,s=0,review=false;
function card(group,index,current,heading,detail,extra,style){const b=document.createElement('button');b.type='button';b.className='card';b.dataset.group=group;b.dataset.key=index;b.setAttribute('aria-pressed',String(index===current));if(style){const mark=document.createElement('i');mark.className='dot';mark.style.background=style;mark.setAttribute('aria-hidden','true');b.append(mark)}if(extra){const span=document.createElement('span');span.className='flag';span.textContent=extra;b.append(span)}const title=document.createElement('strong');title.textContent=heading;const small=document.createElement('small');small.textContent=detail;b.append(title,small);return b}
function render(){
 const small=el('area').value==='small', recommended=small?0:1, model=models[m], scent=aromas[s];
 el('devices').replaceChildren(...[recommended,1-recommended].map(i=>card('m',i,m,models[i].name,models[i].size+' · '+models[i].ml+' мл',i===recommended?'Первым на проверку':small?'Более мощный вариант':'Для отдельной зоны до 150 м²')));
 el('scents').replaceChildren(...aromas.map((a,i)=>card('s',i,s,a.name,a.type,'',a.color)));
 el('volume').textContent=model.name+': ёмкость '+model.ml+' мл. В заявке проверим нужный объём выбранного аромата.';
 const rows=[['Объект',el('room').value+', '+(small?'до 150 м²':'больше 150 м²')],['Прибор',model.name],['Аромат',scent.name+' · запрос на '+model.ml+' мл']];
 el('sum').replaceChildren(...rows.map(([a,b])=>{const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=a;dd.textContent=b;row.append(dt,dd);return row}));
 el('preview').textContent=rows.map(([a,b])=>a+': '+b).join('\n')+'\nПроверить расчёт покрытия, наличие фасовки и стоимость комплекта.';
 el('result').hidden=!review;el('review').textContent=review?'Скрыть заявку':'Посмотреть заявку';el('review').setAttribute('aria-expanded',String(review));el('review').setAttribute('aria-controls','result');
}
for(const id of ['devices','scents']) el(id).addEventListener('click',e=>{const b=e.target.closest('button[data-key]');if(!b)return;const i=Number(b.dataset.key),g=b.dataset.group;if(g==='m')m=i;else s=i;render();el(id).querySelector('button[data-key="'+i+'"]').focus()});
el('area').addEventListener('change',()=>{m=el('area').value==='small'?0:1;render()});
el('room').addEventListener('change',render);
el('review').addEventListener('click',()=>{review=!review;render()});
render();

const ribbon=el('ribbon');
if(ribbon&&document.createElementNS){
 for(let i=0;i<63;i++){
   const k=i/62, path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d','M '+(548+k*146)+' '+(775-k*113)+' C '+(672+k*53)+' '+(730-k*250)+' '+(1156-k*398)+' '+(614-k*147)+' '+(1081+k*115)+' '+(486-k*74)+' C '+(992-k*44)+' '+(396-k*39)+' '+(910+k*390)+' '+(364-k*284)+' '+(1353-k*212)+' '+(94+k*95));
   path.setAttribute('opacity', String(.27+Math.sin(k*Math.PI)*.52));ribbon.append(path);
 }
}
for(const button of document.querySelectorAll('.scene')){
 button.addEventListener('click',()=>{el('room').value=button.dataset.room;el('area').value=button.dataset.area;m=button.dataset.area==='small'?0:1;render();el('pick').scrollIntoView();el('room').focus({preventScroll:true});});
}
