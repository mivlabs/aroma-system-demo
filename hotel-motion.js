(() => {
 const view=document.getElementById('hotelView'),clip=document.getElementById('hotelMotion'),button=document.getElementById('hotelPlay'),caption=document.getElementById('hotelViewCaption');
 if(!view||!clip||!button||!caption||!clip.canPlayType('video/mp4'))return;
 const stills={entry:'01 / Входная группа',desk:'02 / Стойка регистрации',lounge:'03 / Лаунж'};
 let version=0;
 function setButton(label,playing=false){
   button.textContent=label;button.setAttribute('aria-pressed',String(playing));
 }
 function reset(){
   version++;clip.pause();
   view.dataset.motion='still';caption.textContent=stills[view.dataset.zone];
   setButton('Пройти по отелю');
 }
 async function start(){
   if(!clip.hasAttribute('src'))clip.src='hotel-walkthrough.mp4';
   const token=++version;
   if(view.dataset.motion!=='paused'&&clip.readyState>0)clip.currentTime=0;
   view.dataset.motion='loading';caption.textContent='Маршрут по отелю';setButton('Загружается…');
   try{
     await clip.play();
     if(token!==version)return;
     view.dataset.motion='playing';setButton('Пауза',true);
   }catch{
     if(token!==version)return;
     view.dataset.motion='still';caption.textContent=stills[view.dataset.zone];
     setButton('Повторить попытку');
   }
 }
 button.hidden=false;
 button.setAttribute('aria-controls','hotelMotion');
 button.setAttribute('aria-pressed','false');
 view.addEventListener('hotel-zone-change',reset);
 button.addEventListener('click',()=>{
   if(!clip.paused&&view.dataset.motion==='playing'){
     clip.pause();view.dataset.motion='paused';setButton('Продолжить');return;
   }
   if(view.dataset.motion==='loading')return;
   start();
 });
 clip.addEventListener('timeupdate',()=>{
  if(view.dataset.motion==='playing'||view.dataset.motion==='paused'){
    const label=clip.currentTime<8?'Вход → стойка':'Стойка → лаунж';
    if(caption.textContent!==label)caption.textContent=label;
  }
 });
 clip.addEventListener('ended',()=>{
   view.dataset.motion='ended';caption.textContent='03 / Лаунж';setButton('Пройти ещё раз');
 });
 new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting&&view.dataset.motion==='playing'){
     clip.pause();view.dataset.motion='paused';setButton('Продолжить');
   }
 },{threshold:.08}).observe(view);
})();
