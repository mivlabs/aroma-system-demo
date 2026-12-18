(() => {
 const detail=document.getElementById('device');
 const film=document.getElementById('deviceFilm');
 const button=document.getElementById('deviceFilmPlay');
 if(!detail||!film||!button)return;
 button.hidden=!film.canPlayType('video/mp4');
 button.addEventListener('click',async()=>{
   if(!film.paused){film.pause();return;}
   if(film.ended)film.currentTime=0;
   try{await film.play();}catch{button.textContent='Не удалось открыть видео';}
 });
 film.addEventListener('play',()=>{button.textContent='Остановить';});
 film.addEventListener('pause',()=>{button.textContent=film.ended?'Открыть ещё раз':'Продолжить';});
 film.addEventListener('ended',()=>{button.textContent='Открыть ещё раз';});
 detail.addEventListener('toggle',()=>{if(!detail.open)film.pause();});
 if(location.hash==='#device')detail.open=true;
})();
