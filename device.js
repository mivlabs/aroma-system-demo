(() => {
 const film=document.getElementById('deviceFilm');
 const button=document.getElementById('deviceFilmPlay');
 if(!film||!button||!film.canPlayType('video/mp4'))return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const visibleEnough=.55;
 let visibility=0,autoUsed=false,automatic=false;
 film.muted=true;
 film.loop=false;
 button.hidden=false;
 function label(text,playing=false){
   button.textContent=text;
   button.setAttribute('aria-pressed',String(playing));
 }
 async function start(fromAuto){
   automatic=fromAuto;
   if(film.ended)film.currentTime=0;
   try{await film.play();}
   catch(error){
     if(error?.name==='AbortError')return;
     label(fromAuto?'Открыть дверцу':'Повторить запуск');
   }
 }
 function maybeAutoplay(){
   if(autoUsed||reduce.matches||document.hidden||visibility<visibleEnough)return;
   autoUsed=true;
   start(true);
 }
 button.addEventListener('click',()=>{
   autoUsed=true;
   automatic=false;
   if(!film.paused){film.pause();return;}
   start(false);
 });
 film.addEventListener('playing',()=>label('Пауза',true));
 film.addEventListener('pause',()=>label(film.ended?'Открыть ещё раз':film.currentTime>0?'Продолжить':'Открыть дверцу'));
 film.addEventListener('ended',()=>label('Открыть ещё раз'));
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
   visibility=entries[entries.length-1].intersectionRatio;
   if(visibility<.05&&!film.paused)film.pause();
   maybeAutoplay();
 },{threshold:[0,.05,visibleEnough]}).observe(film);
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(!film.paused)film.pause();}
   else maybeAutoplay();
 });
 reduce.addEventListener?.('change',()=>{
   if(reduce.matches&&automatic&&!film.paused)film.pause();
   else maybeAutoplay();
 });
})();

