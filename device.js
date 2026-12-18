(() => {
 const section=document.getElementById('device');
 const stage=document.getElementById('deviceStage');
 const steps=[...section.querySelectorAll('[data-device-step]')];
 const links=[...section.querySelectorAll('.shotNav a')];
 const tag=document.getElementById('deviceTag');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const titles=['01 / Корпус','02 / Флакон','03 / Монтаж'];
 let queued=false;
 function update(){
   queued=false;
   const box=section.getBoundingClientRect();
   if(box.bottom<0||box.top>innerHeight)return;
   const stageBox=stage.getBoundingClientRect();
   const mobile=matchMedia('(max-width:750px)').matches;
   const line=mobile?Math.min(innerHeight-40,Math.max(0,stageBox.bottom)+65):innerHeight*.47;
   const visible=steps.map(step=>step.getBoundingClientRect());
   let active=0;
   for(let i=1;i<visible.length;i++) if(visible[i].top<=line)active=i;
   const segment=visible[active];
   const p=Math.min(1,Math.max(0,(line-segment.top)/segment.height));
   stage.dataset.stage=String(active);
   if(tag.textContent!==titles[active]){
     tag.textContent=titles[active];
     links.forEach((link,i)=>i===active?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
   }
   stage.style.setProperty('--device-light',reduce.matches?'30%':((p*110)-8)+'%');
   stage.style.setProperty('--device-scale',reduce.matches?'1.05':String(1.01+.12*p));
 }
 function schedule(){
   if(!queued){queued=true;requestAnimationFrame(update);}
 }
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 addEventListener('hashchange',schedule);schedule();
})();
