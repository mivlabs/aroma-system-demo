(() => {
 const film=document.getElementById('deviceFilm');
 const button=document.getElementById('deviceFilmPlay');
 if(!film||!button)return;
 button.hidden=!film.canPlayType('video/mp4');
 button.addEventListener('click',async()=>{
   if(!film.paused){film.pause();return;}
   if(film.ended)film.currentTime=0;
   try{await film.play();}catch{button.textContent='Не удалось открыть видео';}
 });
 film.addEventListener('play',()=>{button.textContent='Пауза';});
 film.addEventListener('pause',()=>{button.textContent=film.ended?'Открыть ещё раз':'Продолжить';});
 film.addEventListener('ended',()=>{button.textContent='Открыть ещё раз';});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&!film.paused)film.pause();}).observe(film);
})();
