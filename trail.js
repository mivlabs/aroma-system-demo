(() => {
  const panel=document.getElementById('scentArt');
  const burst=document.getElementById('trailBurst');
  const canvas=document.getElementById('trailCanvas');
  const frontCanvas=document.getElementById('trailFront');
  const ctx=canvas?.getContext('2d'), front=frontCanvas?.getContext('2d');
  if(!panel || !ctx || !front) return;
  const title=document.getElementById('trailTitle');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const vapor=new Image();vapor.src='trail-vapor.webp';
  const looks=[
    ['111,63,29','215,148,85','251,222,176'],
    ['112,24,49','187,61,97','250,171,193'],
    ['100,88,63','184,165,124','247,228,198'],
    ['23,77,97','93,156,177','198,237,246'],
    ['41,75,47','111,154,87','214,240,179'],
    ['56,88,31','136,165,72','229,242,173']
  ];
  // Destination positions extend beyond the canvas. Each stream has its own delay and bend.
  const routes=[
    [-.18,.16,-.71,-.19,.02,.28], [.12,-.22,-.35,-.32,.08,.54],
    [.46,-.20,.12,-.31,.04,.65], [.79,-.23,.27,-.28,.13,.36],
    [1.22,-.075,.38,-.29,.07,.49], [1.22,.35,.40,-.36,0,.60],
    [1.17,.73,.32,-.191,.12,.76], [1.15,.99,.32,.14,.20,.74],
    [-.21,.91,-.44,.14,.10,.41], [-.24,.53,-.42,-.07,.15,.28],
    [.46,1.22,.10,.27,.25,.56]
  ];
  const clamp=v=>Math.min(1,Math.max(0,v));
  const ease=v=>v*v*(3-2*v);
  const duration=4890;
  let w=0,h=0,frame=0,lastPaint=0,start=null,visible=false,opened=false,origins=[];
  const rgb=(c,a)=>`rgba(${c},${clamp(a)})`;

  function measure(){
    const box=panel.getBoundingClientRect();
    const text=title.firstChild;
    const len=text?.textContent.length||0;
    origins=routes.map(route=>{
      if(!len || text.nodeType!==3)return {x:w*.32,y:h*.71};
      let i=Math.min(len-1,Math.floor(route[5]*len));
      if(text.textContent[i]===' ' && i+1<len)i++;
      const range=document.createRange();range.setStart(text,i);range.setEnd(text,i+1);
      const b=range.getBoundingClientRect();
      return {x:b.left-box.left+b.width*.61,y:b.top-box.top+b.height*.53};
    });
  }

  function point(u,r,o,lane,time){
    const [ex,ey,bx,by]=r;
    const inv=1-u, t2=u*u, i2=inv*inv;
    const spread=u*(.4+.6*Math.sin(Math.PI*u*.68));
    const wave=spread*Math.sin(u*11-time*1.72+r[5]*7+lane);
    const x=i2*inv*o.x+3*i2*u*(o.x+w*bx*.52)+3*inv*t2*(w*(ex*.80+bx*.32))+t2*u*ex*w;
    const y=i2*inv*o.y+3*i2*u*(o.y+h*by)+3*inv*t2*(h*(ey*.64+.17))+t2*u*ey*h;
    return [x+w*(wave*.014+spread*lane*.030),y+h*(wave*.026+spread*lane*.078)];
  }

  function paint(clock,still=false){
    if(!w||!h||!origins.length)return;
    const [deep,mid,light]=looks[Number(panel.dataset.scent)]||looks[0];
    const t=still?3.5:clock/1000;
    const spread=still?1:ease(clamp(t/2.65));
    panel.style.setProperty('--diffusion',(.29+.60*spread).toFixed(3));
    panel.style.setProperty('--bloom-scale',(1+.088*spread).toFixed(3));
    panel.dataset.trailPhase=still?'rest':t<.08?'letters':t<2.8?'expanding':t<4.8?'flowing':'rest';
    ctx.clearRect(0,0,w,h);front.clearRect(0,0,w,h);
    if(t<=0)return;
    const size=Math.min(w,h), narrow=w<650;
    ctx.lineCap=front.lineCap='round';
    const haloAlpha=spread*.43;
    for(const [x,y,a] of [[.11,.45,.43],[.67,.24,.70],[.89,.71,.67]]){
      const g=ctx.createRadialGradient(w*x,h*y,0,w*x,h*y,Math.max(w*.36,h*.34));
      g.addColorStop(0,rgb(mid,a*haloAlpha));g.addColorStop(.52,rgb(deep,a*haloAlpha*.59));g.addColorStop(1,rgb(deep,0));
      ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    }
    function ribbons(target,isFront){
      target.globalCompositeOperation=isFront?'source-over':'screen';
      for(let j=0;j<routes.length;j++){
        const r=routes[j],o=origins[j];
        const reveal=still?1:clamp((t-.05-r[4])/(1.82+(j%4)*.24));
        if(reveal<=0)continue;
        // A powered sweep maintains speed at the edges instead of blooming in place.
        const end=1.055*Math.pow(reveal,1.09);
        const tip=point(end,r,o,0,t);
        if(Math.hypot(tip[0]-o.x,tip[1]-o.y)<2)continue;
        const alpha=clamp(reveal*5);
        const colors=target.createLinearGradient(o.x,o.y,tip[0],tip[1]);
        colors.addColorStop(0,rgb(light,.27*alpha));
        colors.addColorStop(.14,rgb(mid,.60*alpha));
        colors.addColorStop(.48,rgb(light,(isFront?.32:.44)*alpha));
        colors.addColorStop(.75,rgb(mid,.31*alpha));
        colors.addColorStop(1,rgb(mid,reveal>.91?.12:0));
        target.strokeStyle=colors;
        function line(lane){
          const n=Math.max(9,Math.ceil(end*(narrow?27:38)));
          target.beginPath();target.moveTo(o.x,o.y);
          for(let s=1;s<=n;s++){
            const [x,y]=point(end*s/n,r,o,lane,t);
            target.lineTo(x,y);
          }
          target.stroke();
        }
        // Broad translucent envelopes and sparse moving fibres create depth.
        for(let band=3;band>=1;band--){
          target.lineWidth=size*(isFront?.017:.035)*band*(.40+.60*reveal);
          target.globalAlpha=(isFront?.105:.16)*(1.36-band*.27);
          line((band-2)*.34);
        }
        const count=isFront?6:narrow?7:10;
        for(let k=0;k<count;k++){
          const lane=(k/(count-1)-.5)*2.1;
          target.globalAlpha=(isFront?.28:.30)*(.70+.30*Math.sin(t*2.9+j+k));
          target.lineWidth=k%4===0?(isFront?2:2.8):.74;
          line(lane*(.82+.17*Math.sin(t+j)));
        }
      }
      target.globalCompositeOperation='source-over';target.globalAlpha=1;
    }
    ribbons(ctx,false);
    ribbons(front,true);
    if(vapor.complete&&vapor.naturalWidth){
      front.globalCompositeOperation='source-atop';
      front.globalAlpha=.28*spread;
      front.drawImage(vapor,-w*.16+Math.sin(t*.72)*w*.08,-h*.10,w*1.29,h*1.2);
      front.globalCompositeOperation='source-over';front.globalAlpha=1;
    }
  }

  function stop(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
  }
  function tick(now){
    frame=0;
    if(!visible||document.hidden||reduce.matches||start===null)return;
    const elapsed=now-start;
    if(now-lastPaint>=30||elapsed>=duration){paint(Math.min(elapsed,duration));lastPaint=now;}
    if(elapsed<duration)frame=requestAnimationFrame(tick);
  }
  function expand(){
    if(reduce.matches){paint(0,true);return;}
    stop();measure();start=performance.now();lastPaint=0;paint(0);
    if(visible&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function resize(){
    w=panel.clientWidth;h=panel.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,1.5);
    for(const [c,g] of [[canvas,ctx],[frontCanvas,front]]){
      c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);
      g.setTransform(ratio,0,0,ratio,0,0);
    }
    measure();
    paint(start===null?0:Math.min(performance.now()-start,duration),reduce.matches);
  }
  function motion(){
    panel.dataset.motion=reduce.matches?'reduced':'full';
    if(reduce.matches){stop();paint(0,true);}
    else if(visible)expand();
    else paint(0);
  }
  burst.hidden=false;
  burst.addEventListener('click',expand);
  panel.addEventListener('scent-change',()=>requestAnimationFrame(()=>{
    measure();if(visible)expand();else if(reduce.matches)paint(0,true);else{start=null;paint(0);}
  }));
  document.fonts?.ready.then(resize);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stop();
    else if(visible&&start!==null&&!reduce.matches){stop();frame=requestAnimationFrame(tick);}
  });
  reduce.addEventListener?.('change',motion);
  new ResizeObserver(resize).observe(panel);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(!visible){stop();return;}
    if(!opened&&entry.intersectionRatio>=.24){opened=true;expand();}
    else if(start!==null&&!frame&&!reduce.matches&&performance.now()-start<duration)frame=requestAnimationFrame(tick);
  },{threshold:[0,.24]}).observe(panel);
  resize();motion();
})();
