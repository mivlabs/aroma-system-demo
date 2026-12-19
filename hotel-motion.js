(() => {
 const view=document.getElementById('hotelView'),clip=document.getElementById('hotelMotion'),button=document.getElementById('hotelPlay');
 if(!view||!clip||!button||!clip.canPlayType('video/mp4'))return;
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 const clips={entry:'hotel-entry.mp4',desk:'hotel-desk.mp4',lounge:'hotel-lounge.mp4'};
 let active=null, request=0;
 function clear(){
   request++;
   clip.pause();
   if(clip.hasAttribute('src')){clip.removeAttribute('src');clip.load();}
   active=null;
   view.dataset.motion='still';
   button.textContent='Смотреть проходку';
 }
 async function start(zone,force=false){
   if(!clips[zone]||(!force&&still.matches))return;
   const token=++request;
   if(active!==zone){active=zone;clip.src=clips[zone];}
   else if(clip.readyState>0)clip.currentTime=0;
   view.dataset.motion='loading';button.textContent='Загружается…';
   try{
     await clip.play();
     if(token!==request)return;
     view.dataset.motion='playing';button.textContent='Пауза';
   }catch{
     if(token===request){view.dataset.motion='still';button.textContent='Смотреть проходку';}
   }
 }
 button.hidden=false;
 view.addEventListener('hotel-zone-change',e=>{clear();start(e.detail.zone);});
 button.addEventListener('click',()=>{
   if(!clip.paused&&view.dataset.motion==='playing'){
     clip.pause();view.dataset.motion='paused';button.textContent='Продолжить';return;
   }
   if(view.dataset.motion==='paused'){
     const token=++request;
     clip.play().then(()=>{if(token===request){view.dataset.motion='playing';button.textContent='Пауза';}})
       .catch(()=>{if(token===request)clear();});
     return;
   }
   start(view.dataset.zone,true);
 });
 clip.addEventListener('ended',()=>{
   view.dataset.motion='still';button.textContent='Повторить проходку';
 });
 new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting&&view.dataset.motion==='playing'){
     clip.pause();view.dataset.motion='paused';button.textContent='Продолжить';
   }
 },{threshold:.10}).observe(view);
})();
