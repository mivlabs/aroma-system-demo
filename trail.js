(() => {
  const panel=document.getElementById('trail');
  const canvas=document.getElementById('trailCanvas');
  const burst=document.getElementById('trailBurst');
  const ctx=canvas.getContext('2d');
  const frontCanvas=document.getElementById('trailFront');
  const front=frontCanvas.getContext('2d');
  const title=document.getElementById('trailTitle');
  const vapor=new Image();
  vapor.src='trail-vapor.webp';
  let crossing={x:170,y:480};
  if(!ctx){burst.hidden=true;return;}
  burst.hidden=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const palettes=[
    {deep:'105,65,30',mid:'211,149,91',light:'250,218,170',curl:1.04},
    {deep:'111,23,48',mid:'196,66,100',light:'250,174,197',curl:1.29},
    {deep:'65,83,61',mid:'154,175,134',light:'229,238,204',curl:.83},
    {deep:'24,75,95',mid:'85,151,171',light:'197,239,244',curl:.94},
    {deep:'43,73,43',mid:'101,149,89',light:'214,238,174',curl:.88},
    {deep:'60,87,27',mid:'138,166,68',light:'228,241,172',curl:.96}
  ];
  let w=0,h=0,frame=0,visible=false,opened=false;
  let progress=.4,target=.4,burstAt=-1e6;
  const clamp=(v)=>Math.max(0,Math.min(1,v));
  const ease=(v)=>v*v*(3-2*v);

  function field(layer,side,u,extent,t,p){
    const corridor=Math.sin(Math.PI * Math.pow(u,.82));
    const sweep=layer===1 ? 1-u : u;
    const y0=[.80,.28,.59][layer],y1=[.05,.65,.36][layer];
    const x=(-.18+1.37*sweep)*extent+.5*(1-extent)
      +.10*Math.sin(5.4*u*p.curl+layer*1.6+t+side*1.1)*corridor;
    const bend=.17*Math.sin(4.9*u*p.curl+layer*.8+t*.6)
      +.085*Math.sin(10.2*u+layer*.9-t*.55+side*1.3);
    const y=y0+(y1-y0)*u+bend*corridor
      +side*(.06+.20*u)*extent+.11*(layer===1?1:-1)*(1-extent);
    return [w*x,h*y];
  }

  function measureTitle(){
    const panelBox=panel.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(title);
    const text=range.getBoundingClientRect();
    crossing={
      x:Math.min(panelBox.width*.43,text.left-panelBox.left+text.width*.39),
      y:Math.min(panelBox.height*.81,text.top-panelBox.top+text.height*.62)
    };
  }

  function paintFront(p,full,t){
    if(!front)return;
    const {x,y}=crossing;
    const offset=Math.sin(t*.8)*h*.013;
    const width=Math.min(w,h)*(.038+.075*full);
    front.clearRect(0,0,w,h);
    front.lineCap='round';
    const mist=front.createLinearGradient(0,h*.95,w,h*.15);
    mist.addColorStop(0,'rgba('+p.mid+',0)');
    mist.addColorStop(.21,'rgba('+p.light+',.63)');
    mist.addColorStop(.48,'rgba('+p.mid+',.46)');
    mist.addColorStop(.77,'rgba('+p.light+',.54)');
    mist.addColorStop(1,'rgba('+p.mid+',.025)');
    function path(d){
      front.beginPath();
      front.moveTo(-w*.1,y+h*.12+d+offset);
      front.bezierCurveTo(w*.02,y+h*.22+d,x-w*.09,y+h*.09+d,x,y+d+offset);
      front.bezierCurveTo(x+w*.14,y-h*.15+d,w*.79,h*.76+d,w*1.12,h*(.12+(1-full)*.28)+d);
    }
    function second(d){
      front.beginPath();
      front.moveTo(w*.32,h*1.08+d);
      front.bezierCurveTo(w*.42,h*.79+d,w*.57,h*.88+d,w*.665,h*.72+d);
      front.bezierCurveTo(w*.77,h*.53+d,w*.91,h*.39+d,w*1.19,h*.48+d);
    }
    front.strokeStyle=mist;
    for(let i=7;i>=1;i--){
      const k=i/7;
      front.lineWidth=width*k;
      front.globalAlpha=(.15-k*.10)*(.28+.72*full);
      path((i-3)*2.1);front.stroke();
      front.globalAlpha*=.67;second((i-4)*2);front.stroke();
    }
    if(vapor.complete&&vapor.naturalWidth){
      front.globalCompositeOperation='source-atop';
      front.globalAlpha=.52;
      front.drawImage(vapor,-w*.025,0,w*1.05,h);
      front.globalCompositeOperation='source-over';
    }
    const crossingShade=front.createLinearGradient(w*.015,y+h*.09,w*.62,y-h*.13);
    crossingShade.addColorStop(0,'rgba('+p.deep+',0)');
    crossingShade.addColorStop(.24,'rgba('+p.deep+',.48)');
    crossingShade.addColorStop(.44,'rgba('+p.mid+',.45)');
    crossingShade.addColorStop(1,'rgba('+p.mid+',0)');
    front.strokeStyle=crossingShade;
    front.globalAlpha=.44+.26*full;front.lineWidth=width*.38;path(2);front.stroke();
    front.strokeStyle=mist;
    for(let i=0;i<8;i++){
      front.lineWidth=i%3?.86:1.55;
      front.globalAlpha=(.14+i*.014)*(.44+.56*full);
      path((i-4)*width*.059);front.stroke();
      if(i%2===0){second((i-4)*width*.054);front.stroke();}
    }
    front.globalAlpha=1;
  }

  function paint(now,still=false){
    if(!w||!h)return;
    const p=palettes[Number(panel.dataset.scent)]||palettes[0];
    const elapsed=now-burstAt;
    const wave=still||elapsed>=3100?0:ease(clamp(elapsed/780))*(1-ease(clamp((elapsed-820)/2280)));
    const full=still ? .85 :Math.max(ease(progress),wave);
    const extent=.47+.61*full;
    const t=still?1.18:now*.00036;
    panel.style.setProperty('--diffusion',String((.25+.75*full).toFixed(3)));
    panel.style.setProperty('--bloom-scale',String((1+.11*full).toFixed(3)));
    ctx.clearRect(0,0,w,h);
    for(const [x,y,a] of [[.25,.25,.24],[.79,.39,.39],[.57,.79,.27]]){
      const rad=Math.max(w*.34,h*.38);
      const glow=ctx.createRadialGradient(w*x,h*y,0,w*x,h*y,rad);
      glow.addColorStop(0,'rgba('+p.mid+','+(a*(.42+.58*full))+')');
      glow.addColorStop(.51,'rgba('+p.deep+','+(a*.65)+')');
      glow.addColorStop(1,'rgba('+p.deep+',0)');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    }
    const mobile=w<650, paths=mobile?27:39, segments=mobile?28:40;
    ctx.lineCap='round';ctx.globalCompositeOperation='screen';
    for(let layer=0;layer<3;layer++){
      const g=ctx.createLinearGradient(w*(layer===1?1:0),h*.79,w*(layer===1?0:1),h*.20);
      g.addColorStop(0,'rgba('+p.deep+',.025)');
      g.addColorStop(.27,'rgba('+p.mid+',.32)');
      g.addColorStop(.54,'rgba('+p.light+',.35)');
      g.addColorStop(.78,'rgba('+p.mid+',.28)');
      g.addColorStop(1,'rgba('+p.deep+',.015)');
      ctx.strokeStyle=g;
      for(let j=0;j<paths;j++){
        const side=j/(paths-1)*2-1;
        const widthFactor=Math.sin(Math.PI*j/(paths-1));
        ctx.globalAlpha=(.36+.44*widthFactor)*(.49+.51*full)*(layer===1?.60:1);
        ctx.beginPath();
        for(let i=0;i<=segments;i++){
          const [x,y]=field(layer,side,i/segments,extent,t,p);
          if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        }
        ctx.lineWidth=j%8===0?(mobile?6.6:11):j%3===0?2.1:.88;
        ctx.stroke();
      }
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    paintFront(p,full,t);
  }

  function sync(){
    const r=panel.getBoundingClientRect();
    target=clamp((innerHeight*.88-r.top)/(innerHeight*.89));
  }
  function tick(now){
    frame=0;progress+=(target-progress)*.10;
    paint(now);
    if(visible&&!reduce.matches&&(now-burstAt<3150||Math.abs(progress-target)>.005))
      frame=requestAnimationFrame(tick);
  }
  function run(){
    if(reduce.matches||!visible||document.hidden){paint(performance.now(),true);return;}
    if(!frame)frame=requestAnimationFrame(tick);
  }
  function resize(){
    w=panel.clientWidth;h=panel.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,1.4);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    if(front){frontCanvas.width=canvas.width;frontCanvas.height=canvas.height;front.setTransform(ratio,0,0,ratio,0,0);}
    measureTitle();sync();run();
  }
  function expand(){burstAt=performance.now();run();}
  function motion(){
    panel.dataset.motion=reduce.matches?'reduced':'full';
    if(reduce.matches&&frame){cancelAnimationFrame(frame);frame=0;}
    run();
  }
  panel.addEventListener('scent-change',()=>requestAnimationFrame(()=>{
    measureTitle();if(visible)expand();else run();
  }));
  vapor.addEventListener('load',run);
  if(document.fonts)document.fonts.ready.then(()=>{measureTitle();run();});
  burst.addEventListener('click',expand);
  addEventListener('scroll',()=>{if(visible){sync();run();}},{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}
    else if(visible){sync();run();}
  });
  if(reduce.addEventListener)reduce.addEventListener('change',motion);else reduce.addListener(motion);
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(panel);
  else addEventListener('resize',resize,{passive:true});
  if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){
      sync();if(!opened&&entry.intersectionRatio>=.32){opened=true;expand();}else run();
    }else if(frame){cancelAnimationFrame(frame);frame=0;}
  },{threshold:[0,.32]}).observe(panel);
  else visible=true;
  resize();motion();
})();
