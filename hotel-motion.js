(() => {
 const view=document.getElementById('hotelView'),clip=document.getElementById('hotelMotion');
 const inline=document.getElementById('hotelPlay'),launch=document.getElementById('hotelLaunch'),launchText=document.getElementById('hotelLaunchText');
 if(!view||!clip||!inline||!launch||!launchText||!clip.canPlayType('video/mp4'))return;
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
 const wisps=view.querySelector('.accordWisps');
 const visibleEnough=.60;
 let frame=0;
 const cues=[[3.4,6.8],[8.95,12.85]];
 function easeInOut(a,b,t){
   const q=Math.max(0,Math.min(1,(t-a)/(b-a)));
   return q*q*(3-2*q);
 }
 const mix=(a,b,q)=>a+(b-a)*q;
 function clearScentTimeline(){
   if(wisps){delete wisps.dataset.timed;
     for(const key of ['x','y','hue','saturation','alpha'])wisps.style.removeProperty('--vapor-'+key);
   }
   view.style.removeProperty('--vapor-label');
 }
 function paintScent(t){
   const blue=easeInOut(...cues[0],t),amber=easeInOut(...cues[1],t);
   const chapter=amber>=.5?'lounge':blue>=.5?'desk':'entry';
   if(wisps&&!motionPreference.matches){
     wisps.dataset.timed='';
     // Keep the exact same silhouette moving through the film; only its tint changes.
     const drift=Math.min(1,Math.max(0,t/16));
     wisps.style.setProperty('--vapor-x',mix(12,-17,drift).toFixed(3)+'%');
     wisps.style.setProperty('--vapor-y',mix(2,-3,drift).toFixed(3)+'%');
     wisps.style.setProperty('--vapor-hue',mix(mix(29,137,blue),0,amber).toFixed(3)+'deg');
     const saturation=mix(mix(.82,.85,blue),1.10,amber)-.48*amber*(1-amber);
     wisps.style.setProperty('--vapor-saturation',saturation.toFixed(3));
     wisps.style.setProperty('--vapor-alpha',(mix(.69,.66,drift)-.18*amber).toFixed(3));
     const titleDistance=Math.min(...cues.map(([a,b])=>Math.abs(t-(a+b)/2)));
     view.style.setProperty('--vapor-label',easeInOut(.13,.46,titleDistance).toFixed(3));
   }else clearScentTimeline();
   updateChapter(chapter);
 }
 function frameLoop(){
   frame=0;
   if(view.dataset.motion!=='playing'||clip.paused)return;
   paintScent(clip.currentTime);
   if(!motionPreference.matches)frame=requestAnimationFrame(frameLoop);
 }
 function startFrames(){
   if(frame)cancelAnimationFrame(frame);
   frameLoop();
 }
 let version=0,lastChapter=null,seen=false,visibility=0,autoUsed=false,fromAuto=false;
 clip.muted=true;
 function syncButton(state){
   const names={
    still:['Смотреть ароматный маршрут','▶ Воспроизвести'],
    loading:['Загружается…','Загружается…'],
    playing:['Пауза','Пауза'],
    paused:['Продолжить маршрут','Продолжить'],
    ended:['Смотреть ещё раз','Смотреть ещё раз'],
    error:['Повторить попытку','Повторить попытку']
   }[state];
   launchText.textContent=names[0];inline.textContent=names[1];
   for(const ui of [launch,inline]){
     ui.setAttribute('aria-pressed',String(state==='playing'));
     ui.setAttribute('aria-busy',String(state==='loading'));
   }
 }
 function updateChapter(key,force=false){
   if(lastChapter===key&&!force)return;
   lastChapter=key;
   view.dispatchEvent(new CustomEvent('hotel-scene-chapter',{detail:{zone:key}}));
 }
 function reset(){
   autoUsed=true;fromAuto=false;version++;clip.pause();
   clearScentTimeline();
   view.dataset.motion='still';updateChapter(view.dataset.zone,true);syncButton('still');
 }
 async function start(automatic=false){
   fromAuto=automatic;
   if(!clip.hasAttribute('src'))clip.src='hotel-walkthrough.mp4';
   const token=++version;
   if(view.dataset.motion!=='paused'&&clip.readyState>0)clip.currentTime=0;
   view.dataset.motion='loading';syncButton('loading');
   try{
     await clip.play();
     if(token!==version)return;
     view.dataset.motion='playing';syncButton('playing');
     startFrames();
   }catch{
     if(token!==version)return;
     clearScentTimeline();
     view.dataset.motion='still';updateChapter(view.dataset.zone,true);syncButton('error');
   }
 }
 function toggle(){
   autoUsed=true;fromAuto=false;
   if(!clip.paused&&view.dataset.motion==='playing'){
     clip.pause();view.dataset.motion='paused';syncButton('paused');return;
   }
   if(view.dataset.motion!=='loading'){
     const frameBox=view.getBoundingClientRect();
     if(frameBox.top<0||frameBox.bottom>innerHeight)
       view.scrollIntoView({block:'center',behavior:motionPreference.matches?'instant':'smooth'});
     start();
   }
 }
 for(const ui of [launch,inline]){
   ui.hidden=false;ui.setAttribute('aria-controls','hotelMotion');ui.setAttribute('aria-pressed','false');
   ui.addEventListener('click',toggle);
 }
 view.addEventListener('hotel-zone-change',reset);
 clip.addEventListener('timeupdate',()=>{
  if(view.dataset.motion==='playing'||view.dataset.motion==='paused'){
    paintScent(clip.currentTime);
  }
 });
 clip.addEventListener('ended',()=>{
   view.dataset.motion='ended';paintScent(clip.duration||clip.currentTime);syncButton('ended');
 });
 function pauseAway(){
   if(view.dataset.motion==='playing'){
     clip.pause();view.dataset.motion='paused';syncButton('paused');
   }else if(fromAuto&&view.dataset.motion==='loading'){
     version++;clip.pause();view.dataset.motion='still';syncButton('still');
   }
 }
 function maybeAutoplay(){
   if(autoUsed||motionPreference.matches||document.hidden||visibility<visibleEnough)return;
   autoUsed=true;start(true);
 }
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
   const entry=entries[entries.length-1];
   visibility=entry.intersectionRatio;
   if(visibility>=.04)seen=true;
   else if(seen)pauseAway();
   maybeAutoplay();
 },{threshold:[0,.04,visibleEnough]}).observe(view);
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)pauseAway();
   else maybeAutoplay();
 });
 motionPreference.addEventListener?.('change',()=>{
   if(motionPreference.matches&&fromAuto)pauseAway();
   if(['playing','paused','ended'].includes(view.dataset.motion)){
     paintScent(clip.currentTime);
     if(view.dataset.motion==='playing')startFrames();
   }
 });
})();
