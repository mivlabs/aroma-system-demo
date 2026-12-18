(() => {
 const section=document.getElementById('device');
 const stage=document.getElementById('deviceStage');
 const steps=[...section.querySelectorAll('[data-device-step]')];
 const links=[...section.querySelectorAll('.shotNav a')];
 const tag=document.getElementById('deviceTag');
 const film=document.getElementById('deviceFilm');
 const play=document.getElementById('deviceFilmPlay');
 const titles=['01 / Корпус','02 / Флакон','03 / Монтаж'];
 let queued=false;
 function resetFilm(){
   if(film){film.pause();delete stage.dataset.film;}
   if(play)play.firstChild.nodeValue='Открыть дверцу ';
 }
 function update(){
   queued=false;
   const box=section.getBoundingClientRect();
   if(box.bottom<0||box.top>innerHeight){if(stage.dataset.film)resetFilm();return;}
   const stageBox=stage.getBoundingClientRect();
   const mobile=matchMedia('(max-width:750px)').matches;
   const line=mobile?Math.min(innerHeight-40,Math.max(0,stageBox.bottom)+65):innerHeight*.47;
   const visible=steps.map(step=>step.getBoundingClientRect());
   let active=0;
   for(let i=1;i<visible.length;i++) if(visible[i].top<=line)active=i;
   const id=String(active);
   if(stage.dataset.stage!==id&&stage.dataset.film==='complete')resetFilm();
   stage.dataset.stage=id;
   if(tag.textContent!==titles[active]){
     tag.textContent=titles[active];
     links.forEach((link,i)=>i===active?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
   }
 }
 function schedule(){
   if(!queued){queued=true;requestAnimationFrame(update);}
 }
 if(film&&play){
   for(const link of links)link.addEventListener('click',resetFilm);
   play.hidden=!film.canPlayType('video/mp4');
   play.addEventListener('click',async()=>{
      if(stage.dataset.film==='running'){resetFilm();return;}
      try{
        if(film.readyState>0)film.currentTime=0;
        await film.play();stage.dataset.film='running';play.firstChild.nodeValue='Остановить ';
      }catch{resetFilm();}
   });
   film.addEventListener('ended',()=>{play.firstChild.nodeValue='Открыть ещё раз ';stage.dataset.film='complete';});
   film.addEventListener('error',()=>{resetFilm();play.hidden=true;},true);
 }
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 addEventListener('hashchange',schedule);schedule();
})();
