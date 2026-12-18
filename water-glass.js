/* Refract the photograph itself through a thin, irregular film of water.
   Canvas is visual only, drains on entry, and never runs while off screen. */
(() => {
  const panel = document.querySelector('#scentArt');
  const layer = document.querySelector('#scentGlass');
  const ctx = layer?.getContext('2d');
  if (!panel || !ctx) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const water = new Image();
  let active = false, frame = 0, pending = false;
  const paths = [
    {x:.138,y:.025,end:.76,delay:.1,time:2.55,r:2.7,bend:4.7},
    {x:.295,y:-.09,end:.51,delay:.73,time:2.25,r:1.55,bend:3.1},
    {x:.749,y:.04,end:1.06,delay:.46,time:2.75,r:3.6,bend:7.8},
    {x:.887,y:-.13,end:.72,delay:.17,time:2.85,r:2.1,bend:4.8},
    {x:.956,y:.04,end:.47,delay:1.0,time:2.32,r:1.35,bend:2}
  ];
  const clamp = (v, a=0, b=1) => Math.min(b, Math.max(a, v));
  const trace = (p, y, w) => p.x*w + p.bend * (.62*Math.sin(y*.025+p.x*23) + .38*Math.cos(y*.069));
  const isScene = () => panel.dataset.scent === '3' && panel.classList.contains('arriving') && !calm.matches && active;
  function paint(p, clock, w, h, cover, left, top) {
    const t = (clock-p.delay)/p.time;
    if (t <= 0 || t >= 1) return;
    const slide = .17*t + .83*Math.pow(t,1.7);
    const y = (p.y+(p.end-p.y)*slide)*h;
    const x = trace(p,y,w);
    const r = p.r*(w < 520 ? .82 : 1);
    const head = r*(2.2+.65*Math.sin(t*9));
    const a = clamp(t*12) * clamp((1-t)*4);
    if (y < -8 || y > h+12) return;
    const len = Math.min(87, 12+(y-p.y*h)*.34);
    const run = ctx.createLinearGradient(0,y-len,0,y);
    run.addColorStop(0,'rgba(215,237,226,0)');
    run.addColorStop(.63,`rgba(215,237,226,${a*.13})`);
    run.addColorStop(1,`rgba(226,246,236,${a*.56})`);
    ctx.beginPath();
    for(let i=0;i<15;i++){
      const sy=y-len+(len*i/14);
      ctx[i?'lineTo':'moveTo'](trace(p,sy,w)+r*.26,sy);
    }
    ctx.lineWidth=.75; ctx.strokeStyle=run; ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x-r*.33,y-head*1.7);
    ctx.bezierCurveTo(x-r*.63,y-head*.46,x-r*1.04,y-head*.25,x-r*.91,y+head*.15);
    ctx.bezierCurveTo(x-r*.78,y+head*.93,x+r*.91,y+head*.88,x+r*.96,y+head*.07);
    ctx.bezierCurveTo(x+r*.96,y-head*.52,x+r*.27,y-head*.65,x-r*.33,y-head*1.7);
    ctx.closePath(); ctx.clip();
    // Read a smaller, offset patch of the original photo into the water lens.
    const sx=clamp((x-left-r*2.85)/cover,0,water.naturalWidth-16);
    const sy=clamp((y-top-head*.92)/cover,0,water.naturalHeight-19);
    const sw=Math.min(water.naturalWidth-sx, r*2.45/cover);
    const sh=Math.min(water.naturalHeight-sy, head*1.65/cover);
    ctx.globalAlpha=a*.91;
    ctx.drawImage(water,sx,sy,sw,sh,x-r*2,y-head*2,r*4,head*3.1);
    ctx.globalAlpha=1;
    const light=ctx.createLinearGradient(x-r,y-head,x+r,y+head);
    light.addColorStop(0,`rgba(21,29,25,${a*.32})`);
    light.addColorStop(.53,'rgba(21,29,25,0)');
    light.addColorStop(.75,'rgba(255,255,255,0)');
    light.addColorStop(1,`rgba(240,253,244,${a*.78})`);
    ctx.fillStyle=light;
    ctx.fillRect(x-r*2,y-head*2,r*4,head*3.2);
    ctx.restore();
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,layer.width,layer.height);
  }
  function start(){
    stop();
    if(!isScene())return;
    if(!water.complete || !water.naturalWidth){
      if(!pending){ pending=true;water.src='waterfall.webp'; }
      return;
    }
    const w=panel.clientWidth,h=panel.clientHeight;
    if(!w || !h)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const cover=Math.max(w/water.naturalWidth,h/water.naturalHeight);
    const left=(w-water.naturalWidth*cover)*.56, top=(h-water.naturalHeight*cover)*.48;
    const begin=performance.now();
    const update=(now)=>{
      if(!isScene() || now-begin>3600 || w!==panel.clientWidth || h!==panel.clientHeight){stop();return;}
      ctx.clearRect(0,0,w,h);
      for(const path of paths)paint(path,(now-begin)/1000,w,h,cover,left,top);
      frame=requestAnimationFrame(update);
    };
    frame=requestAnimationFrame(update);
  }
  water.addEventListener('load',start);
  calm.addEventListener?.('change',()=>calm.matches?stop():start());
  new MutationObserver(start).observe(panel,{attributes:true,attributeFilter:['class','data-scent']});
  new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;if(active)start();else stop();
  }).observe(panel);
})();
