const models=[
 {name:'DS-150',size:'До 150 м² / 450 м³',ml:150,dimensions:'180 × 60 × 220 мм',mount:'Возможно подключение к вентиляции',url:'https://aroma-system.com/shop/oborudovanie-dlya-aromatizatsii-pomeshenij/diffuzionnyj-dispenser-ds-150'},
 {name:'BTX A5000',size:'До 9 000 м³ по каталогу',ml:500,dimensions:'320 × 190 × 360 мм',mount:'Автономно, на стену или к вентиляции',url:'https://www.aroma-system.com/shop/oborudovanie-dlya-aromatizatsii-pomeshenij/diffuzionnyj-dispenser-atmospheric-d300'}
];
const aromas=[
 {name:'Ваниль',type:'Янтарное тепло',note:'Тёплый, сладкий'},
 {name:'Вишня',type:'Сад после дождя',note:'Цветочный, древесный'},
 {name:'Ангел',type:'Свет на шёлке',note:'Фрукты, ваниль и карамель'},
 {name:'Лазурные мечты',type:'Под водопадом',note:''},
 {name:'Сосна',type:'Хвойный лес после дождя',note:'Хвойный'},
 {name:'Зелёный чай',type:'Туман над чайным садом',note:'Зелёный чай, лёгкая древесная нота'}
];
const plans={
 'Бутик':['retail','Бутик: торговый зал','A — 01'],
 'Офис':['office','Офис: рабочая зона и переговорная','A — 02'],
 'Отель':['hotel','Отель: лобби и стойка','A — 03'],
 'Ресторан':['restaurant','Ресторан: гостевой зал','A — 04'],
 'Другое':['other','Зона произвольной формы','A — 05']
};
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
function dimensions(){
 const a=el('areaExact'),h=el('ceiling');
 return a.validity.valid&&h.validity.valid&&a.valueAsNumber>0&&h.valueAsNumber>0
   ? {area:a.valueAsNumber,height:h.valueAsNumber,volume:a.valueAsNumber*h.valueAsNumber}:null;
}
const num=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
function render(){
 const dims=dimensions(),room=el('room').value;
 const small=dims?dims.area<=150:el('area').value==='small';
 const rec=dims?(small&&dims.volume<=450?0:1):small?0:1;
 txt('actualVolume',dims?'Объём: '+num.format(dims.volume)+' м³. Пока без поправки на вентиляцию.':'Укажите оба значения для расчёта объёма.');
 const m=models[model],a=aromas[scent],area=dims?num.format(dims.area)+' м²':small?'до 150 м²':'больше 150 м²';
 el('devices').replaceChildren(...models.map((item,i)=>choice(i,model,item.name,item.size+' · '+item.ml+' мл',i===rec&&(!dims||dims.volume<=9000)?'Кандидат на проверку':'')));
 el('scents').replaceChildren(...aromas.map((item,i)=>choice(i,scent,item.name,item.type)));
 el('scentArt').dataset.scent=scent;
 const [kind,title,number]=plans[room];
 txt('planRoom',room);txt('planScale',number);txt('planTitle',title);txt('planArea','· '+area);
 txt('dockText',room+' · '+m.name+' · '+a.name);
 el('plan').dataset.kind=kind;
 el('plan').setAttribute('aria-label',title+'. Условная схема, не расчёт покрытия.');
 el('plan').dataset.scale=small?'small':'large';
 txt('artNumber','0'+(scent+1));txt('artName',a.name);txt('artDescriptor',a.note?'Этюд · '+a.type+' / '+a.note:'Этюд · '+a.type);
 el('briefCover').dataset.scent=scent;txt('briefScent',a.name);
 const trail=el('trail');
 if(trail.dataset.scent!==String(scent)){
   trail.dataset.scent=scent;
   el('scentArt').classList.remove('arriving');
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(()=>requestAnimationFrame(()=>el('scentArt').classList.add('arriving')));
   txt('trailTitle',a.name);txt('trailSubtitle',a.type);
   trail.querySelector('.trailIndex').textContent='0'+(scent+1)+' / 0'+aromas.length;
   for(const button of trail.querySelectorAll('.trailChoice')){
     button.setAttribute('aria-pressed',String(Number(button.dataset.scentChoice)===scent));
   }
   trail.dispatchEvent(new Event('scent-change'));
 }

 txt('volume',m.name+' · запрос на '+m.ml+' мл. Наличие фасовки уточнит менеджер.');
 const specRows=[['Габариты',m.dimensions],['Монтаж',m.mount],['Ёмкость',m.ml+' мл']];
 const productLink=node('a','Характеристики в каталоге','sourceLink');
 productLink.href=m.url;productLink.target='_blank';productLink.rel='noopener';
 el('specs').replaceChildren(...specRows.map(([key,value])=>{
   const row=document.createElement('div');row.append(node('dt',key),node('dd',value));return row;
 }));
 const source=document.createElement('div'),sourceValue=document.createElement('dd');
 sourceValue.append(productLink);source.append(node('dt','Источник'),sourceValue);el('specs').append(source);
 txt('coverageNote',dims&&dims.volume>9000?'Объём выше указанного предела обеих моделей. Нужен отдельный расчёт.':rec===1&&model===0?'DS-150 подходит для отдельной зоны в пределах паспортного покрытия, не для всего объекта.':'Паспортное покрытие не заменяет расчёт: важны высота потолка, зонирование и вентиляция.');
 const rows=[['Регион',el('region').value],['Объект',room+', '+area],['Оборудование',m.name],['Композиция',a.name+' · запрос на '+m.ml+' мл']];
 if(dims)rows.splice(2,0,['Объём',num.format(dims.volume)+' м³, потолок '+num.format(dims.height)+' м']);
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
for(const id of ['areaExact','ceiling'])el(id).addEventListener('input',render);
el('area').addEventListener('change',()=>{el('areaExact').value='';el('ceiling').value='';model=el('area').value==='small'?0:1;render()});
el('room').addEventListener('change',render);
el('region').addEventListener('change',render);
el('review').addEventListener('click',()=>{
 review=!review;render();
 if(review)el('result').scrollIntoView({block:'nearest'});
});
const venueEditorial={
 retail:{number:'01',title:'Бутик',cta:'Подобрать для бутика',prompt:'До 150 м²: начнём с одной торговой зоны. Точный расчёт зависит от высоты потолка и вентиляции.'},
 hotel:{number:'02',title:'Отель',cta:'Подобрать для отеля',prompt:'Просторное лобби: для выбора прибора особенно важны объём помещения и схема вентиляции.'},
 dining:{number:'03',title:'Ресторан',cta:'Подобрать для ресторана',prompt:'Начнём с отдельного зала. Площадь и режим вентиляции помогут уточнить расчёт.'}
};
const venueButtons=[...document.querySelectorAll('.scene')];
let shownVenue=venueButtons[0];
function selectVenue(button){
 shownVenue=button;
 const entry=venueEditorial[button.dataset.venue];
 el('venueArt').dataset.venue=button.dataset.venue;
 txt('venueNumber',entry.number+' / 03');txt('venueTitle',entry.title);txt('venuePrompt',entry.prompt);
 el('venueCta').firstChild.nodeValue=entry.cta+' ';
 el('room').value=button.dataset.room;el('area').value=button.dataset.area;el('areaExact').value='';el('ceiling').value='';
 model=button.dataset.area==='small'?0:1;render();
}
for(const button of venueButtons)button.addEventListener('click',()=>selectVenue(button));
el('venueCta').addEventListener('click',()=>selectVenue(shownVenue));
render();

for(const button of document.querySelectorAll('.trailChoice')){
 button.addEventListener('click',()=>{scent=Number(button.dataset.scentChoice);render()});
}

const dock=el('selectionDock');
let dockFrame=0;
function dockUpdate(){
 dockFrame=0;
 const entry=el('pick').getBoundingClientRect(),end=el('brief').getBoundingClientRect();
 const trailBox=el('trail').getBoundingClientRect();
 const insideTrail=trailBox.top<innerHeight*.62&&trailBox.bottom>innerHeight*.38;
 const hide=insideTrail||!(entry.top<innerHeight*.45&&end.top>innerHeight*.65);
 if(dock.hidden!==hide)dock.hidden=hide;
}
function dockSchedule(){if(!dockFrame)dockFrame=requestAnimationFrame(dockUpdate);}
addEventListener('scroll',dockSchedule,{passive:true});addEventListener('resize',dockSchedule,{passive:true});dockSchedule();
if(navigator.clipboard&&navigator.clipboard.writeText){
 const button=el('copyBrief');
 button.hidden=false;
 button.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(el('preview').textContent);txt('copyStatus','Заявка скопирована.')}
   catch{txt('copyStatus','Не удалось скопировать. Текст заявки можно выделить вручную.')}
 });
}

function stepScent(direction){
 scent=(scent+direction+aromas.length)%aromas.length;render();
}
el('scentPrev').addEventListener('click',()=>stepScent(-1));
el('scentNext').addEventListener('click',()=>stepScent(1));
let swipeStart=null;
el('scentArt').addEventListener('pointerdown',event=>{
 if(event.pointerType!=='touch'||event.target.closest('button,a'))return;
 swipeStart={id:event.pointerId,x:event.clientX,y:event.clientY};
});
el('scentArt').addEventListener('pointercancel',()=>{swipeStart=null});
el('scentArt').addEventListener('pointerup',event=>{
 if(!swipeStart||event.pointerId!==swipeStart.id)return;
 const x=event.clientX-swipeStart.x,y=event.clientY-swipeStart.y;swipeStart=null;
 if(Math.abs(x)>62&&Math.abs(y)<Math.abs(x)*.57)stepScent(x<0?1:-1);
});
