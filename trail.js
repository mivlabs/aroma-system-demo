(() => {
  const panel = document.getElementById('trail');
  const canvas = document.getElementById('trailCanvas');
  const ctx = canvas.getContext('2d');
  const burst = document.getElementById('trailBurst');
  if (!ctx) { burst.hidden = true; return; }
  burst.hidden = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const palettes = [
    { deep:'95,49,22', mid:'194,114,64', light:'247,214,178', turn:1.04, lift:.70 },
    { deep:'97,21,52', mid:'196,57,96', light:'251,173,192', turn:1.38, lift:.51 },
    { deep:'58,72,49', mid:'133,152,119', light:'230,237,204', turn:.86, lift:.76 }
  ];
  let width = 0, height = 0, visible = false, frame = 0, until = 0;
  let progress = .55, aim = .55, pulseAt = -9999, opened = false;
  const clamp = (v, min=0, max=1) => Math.min(max, Math.max(min, v));

  function field(s, u, a, phase, extent, p, w, h) {
    // Smooth streamlines with staggered starts and gently divergent tips.
    const fade = Math.sin(Math.PI * Math.pow(u, .77));
    const spread = .047 + .24 * u;
    const turn = s * 2.6 + u * (4.8 * p.turn) + phase * .47;
    const x = w * (.12 + (.95 * extent) * u + .065 * Math.sin(turn) * fade + s * spread * .16);
    const y = h * (.70 - p.lift * extent * u + .14 * Math.sin(7.5 * u + phase * .32) * fade
      + s * spread * .41 + a * Math.sin(turn) * fade);
    return [x, y];
  }

  function paint(now, staticFrame=false) {
    if (!width || !height) return;
    const p = palettes[Number(panel.dataset.scent)] || palettes[0];
    const elapsed = now - pulseAt;
    const surge = staticFrame ? 0 : (elapsed >= 0 && elapsed < 2750 ? Math.sin(Math.PI * elapsed / 2750) : 0);
    const flow = staticFrame ? .68 : progress;
    const phase = staticFrame ? 1.2 : now * .00048;
    const spread = .68 + .27 * flow + .11 * surge;
    const mobile = width < 600;
    ctx.clearRect(0, 0, width, height);

    const center = field(0,.64,.06,phase,spread,p,width,height);
    const haloR = Math.min(width,height) * (.44 + .07 * surge);
    const halo = ctx.createRadialGradient(center[0],center[1],5,center[0],center[1],haloR);
    halo.addColorStop(0,'rgba('+p.mid+',.18)');
    halo.addColorStop(.51,'rgba('+p.deep+',.18)');
    halo.addColorStop(1,'rgba('+p.deep+',0)');
    ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);

    const inks = [
      ['.00','.085','.075','.00'], ['.00','.13','.12','.00'],
      ['.00','.20','.17','.00'], ['.00','.26','.20','.00']
    ].map(op => {
      const g = ctx.createLinearGradient(width*.13,height*.79,width*.97,height*.11);
      g.addColorStop(0,'rgba('+p.deep+','+op[0]+')');
      g.addColorStop(.38,'rgba('+p.mid+','+op[1]+')');
      g.addColorStop(.67,'rgba('+p.light+','+op[2]+')');
      g.addColorStop(1,'rgba('+p.light+','+op[3]+')');return g;
    });
    ctx.lineCap='round';
    const count = mobile ? 32 : 50, points = mobile ? 31 : 42;
    for(let i=0;i<count;i++){
      const s = i/(count-1)*2-1;
      const wobble = .034 + (i % 7) * .006;
      ctx.beginPath();
      for(let j=0;j<=points;j++){
        const u=j/points;
        const [x,y]=field(s,u,wobble,phase,spread,p,width,height);
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.lineWidth=i % 11===0 ? (mobile ? 5 : 8) : (i % 5===0 ? 1.8 : .78);
      ctx.strokeStyle=inks[i % 4];
      ctx.stroke();
    }
  }

  function syncScroll(){
    const pos=panel.getBoundingClientRect();
    const vh=innerHeight;
    aim=clamp((vh - pos.top) / (vh + pos.height) * 1.27);
  }
  function tick(now){
    frame=0;progress+=(aim-progress)*.10;
    paint(now);
    if(visible && !motion.matches && (now < until || Math.abs(aim-progress) > .006)){
      frame=requestAnimationFrame(tick);
    }
  }
  function run(ms=0){
    if (motion.matches) {paint(performance.now(),true);return;}
    if (!visible || document.hidden) {paint(performance.now(),true);return;}
    until=Math.max(until,performance.now()+ms);
    if(!frame) frame=requestAnimationFrame(tick);
  }
  function resize(){
    width=Math.round(panel.clientWidth);height=Math.round(panel.clientHeight);
    const ratio=Math.min(devicePixelRatio || 1,1.5);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    syncScroll();run();
  }
  function reveal(){
    pulseAt=performance.now();run(2800);
  }
  panel.addEventListener('scent-change',()=>{if(visible)reveal();else run();});
  burst.addEventListener('click',reveal);
  addEventListener('scroll',()=>{if(visible){syncScroll();run();}},{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}
    else if(visible){syncScroll();run();}
  });
  const updateMotion=()=>{
    panel.dataset.motion=motion.matches?'reduced':'full';
    if(motion.matches&&frame){cancelAnimationFrame(frame);frame=0;}
    run();
  };
  if(motion.addEventListener)motion.addEventListener('change',updateMotion);else motion.addListener(updateMotion);
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(panel);
  else addEventListener('resize',resize,{passive:true});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){syncScroll();if(!opened&&entry.intersectionRatio>=.24){opened=true;reveal();}else run();}
    else if(frame){cancelAnimationFrame(frame);frame=0;}
  },{threshold:[0,.24]}).observe(panel);
  else visible=true;
  resize();updateMotion();
})();
