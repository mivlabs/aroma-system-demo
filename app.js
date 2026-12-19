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
const num=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
let manual=null,scent=0,review=false,zone='entry',projectZone=null;
const zones={
 entry:{name:'Входная группа',short:'Вход',moment:'У входа · первое впечатление',aroma:5,copy:'Лёгкая зелёная нота на входе. У открывающихся дверей особенно важно учесть поток воздуха, чтобы аромат не исчезал у порога.'},
 desk:{name:'Стойка регистрации',short:'Стойка',moment:'У стойки · короткая пауза',aroma:3,copy:'Прохладное, свежее настроение у стойки. Здесь люди задерживаются, поэтому аромат должен оставаться заметным, но не навязчивым.'},
 lounge:{name:'Лаунж',short:'Лаунж',moment:'В лаунже · хочется остаться',aroma:0,copy:'Тёплый акцент для тихой зоны. Ваниль лучше пробовать деликатно: гости проводят здесь больше времени, чем в холле.'}
};
let showcaseZone='entry';
function previewZone(key){
 const item=zones[key];
 if(!item)return;
 showcaseZone=key;
 const name=aromas[item.aroma].name;
 el('caseScent').dataset.zone=key;
 const view=el('hotelView');
 if(view.dataset.accord!==key){
   view.dataset.accord=key;
   // Replace only the visual wisp so each scent cue starts a fresh, short breath.
   const wisp=view.querySelector('.accordWisp');
   if(wisp)wisp.replaceWith(wisp.cloneNode(false));
 }
 txt('zoneMoment',item.moment);txt('zoneTitle',name);txt('zoneText',item.copy);
 txt('hotelViewCaption',item.short);
 el('followZoneScent').setAttribute('aria-label','Посмотреть аромат «'+name+'»');
}
function node(tag,text,cls){
 const n=document.createElement(tag);n.textContent=text;
 if(cls)n.className=cls;
 return n;
}
function makeChoice(index,active,label,detail,note){
 const b=node('button','', 'choice');
 b.type='button';b.dataset.key=index;b.setAttribute('aria-pressed',String(active));
 const copy=node('span','','choiceCopy');
 copy.append(node('strong',label),node('small',detail));
 if(note)copy.append(node('span',note,'annotation'));
 const mark=node('span',active?'✓':'','mark');mark.setAttribute('aria-hidden','true');
 b.append(copy,mark);
 return b;
}
function readMeasure(id){
 const field=el(id);
 if(field.validity.badInput || !field.validity.valid)return NaN;
 return field.value===''?null:field.valueAsNumber;
}
function rowsTo(container,rows){
 container.replaceChildren(...rows.map(([key,value])=>{
   const row=document.createElement('div');row.append(node('dt',key),node('dd',value));return row;
 }));
}
function paintScent(){
 const art=el('scentArt'),a=aromas[scent],changed=art.dataset.scent!==String(scent);
 if(changed){
   art.dataset.scent=scent;
   art.classList.remove('arriving');
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
     requestAnimationFrame(()=>requestAnimationFrame(()=>art.classList.add('arriving')));
 }
 if(el('trailTitle').textContent!==a.name)txt('trailTitle',a.name);
 txt('artDescriptor',a.note||'Образ свежести и прохладного воздуха');
 if(changed)art.dispatchEvent(new Event('scent-change'));
 for(const b of el('scents').querySelectorAll('button')){
   const active=Number(b.dataset.key)===scent;b.setAttribute('aria-pressed',String(active));b.querySelector('.mark').textContent=active?'✓':'';
 }
}
function render(){
 const area=readMeasure('areaExact'),height=readMeasure('ceiling'),areaBand=el('area').value;
 const {candidate,effectiveModel,status,volume}=AromaSizing.resolve({areaBand,area,height,manualModel:manual});
 const m=effectiveModel===null?null:models[effectiveModel];
 const room=el('room').value;
 const formatArea=Number.isFinite(area)?num.format(area)+' м²':areaBand==='small'?'до 150 м²':areaBand==='large'?'больше 150 м²':'';
 const [kind,diagram,number]=plans[room]||plans['Другое'];
 txt('actualVolume',volume===null?'Нужны площадь и высота, чтобы посчитать объём.':'Объём зоны: '+num.format(volume)+' м³.');
 el('plan').dataset.kind=kind;
 el('plan').dataset.scale=(volume!==null?volume<=450:areaBand==='small')?'small':'large';
 el('plan').setAttribute('aria-label',(room?diagram:'Общая схема')+'. Не расчёт покрытия.');
 txt('planTitle',room?diagram:'План помещения');txt('planScale',room?number:'—');txt('planRoom',room||'Тип не выбран');txt('planArea',formatArea?'· '+formatArea:'');
 const instructions={
  'need-dimensions':'Без площади и высоты модель не назначаем. Можно сохранить запрос без оборудования.',
  'outside-catalog':'Эта зона больше паспортного максимума обеих моделей. Нужен отдельный расчёт по зонам.',
  'manual-ineligible':'Выбранную модель не включаем: она ниже известных параметров помещения.',
  candidate:'Кандидат по объёму, не готовое решение. Вентиляцию и монтаж нужно проверить.',
  preference:'Модель указана как пожелание. Покрытие и монтаж нужно проверить.'
 };
 const note=el('coverageNote');note.dataset.status=status;note.textContent=instructions[status];
 el('devices').replaceChildren(...models.map((model,i)=>{
   const tooSmall=status==='outside-catalog'||(i===0&&(candidate===1||(volume===null&&areaBand==='large')));
   const annotation=tooSmall?'Мала для указанной зоны':candidate===i?'Кандидат по объёму':null;
   const b=makeChoice(i,i===effectiveModel,model.name,model.size+' · '+model.ml+' мл',annotation);
   b.disabled=tooSmall;
   return b;
 }));
 el('clearModel').hidden=manual===null;
 const specs=el('specs');specs.hidden=!m;
 if(m){
   rowsTo(specs,[['Габариты',m.dimensions],['Монтаж',m.mount],['Ёмкость',m.ml+' мл']]);
   const row=document.createElement('div'),detail=document.createElement('dd');
   const a=node('a','Технические данные','sourceLink');a.href=m.url;a.target='_blank';a.rel='noopener';detail.append(a);
   row.append(node('dt','Источник'),detail);specs.append(row);
 }else specs.replaceChildren();
 const a=aromas[scent];
 txt('volume','Выбранный аромат: '+a.name+'.');
 const rows=[['Регион',el('region').value||'Не указан'],['Объект',[room,formatArea].filter(Boolean).join(', ')||'Не указан']];
 if(projectZone && room==='Отель')rows.push(['Зона',projectZone]);
 if(volume!==null)rows.push(['Объём',num.format(volume)+' м³, потолок '+num.format(height)+' м']);
 rows.push(m?['Оборудование',m.name+(status==='preference'?' · пожелание, требует проверки':' · кандидат, требует проверки')]:['Подбор','Нужен расчёт специалиста']);
 rows.push(['Композиция',a.name]);
 rowsTo(el('sum'),rows);
 txt('preview',rows.map(([k,v])=>k+': '+v).join('\n')+'\nЗадача: проверить зонирование, вентиляцию и способ установки, затем предложить оборудование и фасовку.');
 el('result').hidden=!review;
 txt('review',review?'Скрыть запрос':'Посмотреть запрос');el('review').setAttribute('aria-expanded',String(review));el('review').setAttribute('aria-controls','result');
 paintScent();
}
el('scents').replaceChildren(...aromas.map((a,i)=>makeChoice(i,i===scent,a.name,a.type)));
el('devices').addEventListener('click',e=>{
 const b=e.target.closest('button[data-key]');if(!b||b.disabled)return;
 manual=Number(b.dataset.key);render();el('devices').querySelector('button[data-key="'+manual+'"]')?.focus({preventScroll:true});
});
el('scents').addEventListener('click',e=>{
 const b=e.target.closest('button[data-key]');if(!b)return;
 const box=el('trailTitle').getBoundingClientRect();
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(box.top<0||box.bottom>innerHeight)el('scentArt').scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'});
 scent=Number(b.dataset.key);render();
});
el('clearModel').addEventListener('click',()=>{manual=null;render();el('devices').querySelector('button:not([disabled])')?.focus({preventScroll:true});});
for(const id of ['areaExact','ceiling'])el(id).addEventListener('input',render);
el('area').addEventListener('change',()=>{el('areaExact').value='';el('ceiling').value='';manual=null;render();});
el('room').addEventListener('change',()=>{manual=null;projectZone=null;render();});
el('region').addEventListener('change',render);
el('review').addEventListener('click',()=>{
 review=!review;render();if(review)el('result').scrollIntoView({block:'nearest'});
});
for(const b of document.querySelectorAll('.caseTabs button'))b.addEventListener('click',()=>{
 zone=b.dataset.zone;
 for(const other of document.querySelectorAll('.caseTabs button'))other.setAttribute('aria-pressed',String(other===b));
 previewZone(zone);
 const view=el('hotelView');
 view.dataset.zone=zone;
 for(const image of view.querySelectorAll('img[data-zone-view]')){
   if(image.dataset.zoneView===zone)image.removeAttribute('aria-hidden');
   else image.setAttribute('aria-hidden','true');
 }
 view.dispatchEvent(new CustomEvent('hotel-zone-change',{detail:{zone}}));
});
el('hotelView').addEventListener('hotel-scene-chapter',e=>previewZone(e.detail.zone));
el('followZoneScent').addEventListener('click',()=>{scent=zones[showcaseZone].aroma;render();});
previewZone(zone);
el('useZone').addEventListener('click',()=>{
 const nextZone=zones[showcaseZone].name;
 if(el('room').value!=='Отель'||projectZone!==nextZone){el('area').value='';el('areaExact').value='';el('ceiling').value='';manual=null;}
 el('room').value='Отель';projectZone=nextZone;scent=zones[showcaseZone].aroma;render();
});
if(navigator.clipboard?.writeText){
 const b=el('copyBrief');
 b.hidden=false;
 b.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(el('preview').textContent);txt('copyStatus','Запрос скопирован.');}
   catch{txt('copyStatus','Не удалось скопировать. Текст можно выделить вручную.');}
 });
}
function stepScent(direction){scent=(scent+direction+aromas.length)%aromas.length;render();}
el('scentPrev').addEventListener('click',()=>stepScent(-1));
el('scentNext').addEventListener('click',()=>stepScent(1));
let swipe=null;
el('scentArt').addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button,a'))swipe={id:e.pointerId,x:e.clientX,y:e.clientY};});
el('scentArt').addEventListener('pointercancel',()=>{swipe=null;});
el('scentArt').addEventListener('pointerup',e=>{
 if(!swipe||e.pointerId!==swipe.id)return;
 const x=e.clientX-swipe.x,y=e.clientY-swipe.y;swipe=null;
 if(Math.abs(x)>62&&Math.abs(y)<Math.abs(x)*.57)stepScent(x<0?1:-1);
});
render();
