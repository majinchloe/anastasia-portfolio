// Native coordinates of the approved illustration. All masks use this same space.
(() => {
  const hero = document.querySelector('.hero');
  const picture = hero.querySelector('.valley');
  const source = picture.querySelector('img');
  const media = matchMedia('(min-width:761px) and (prefers-reduced-motion:no-preference)');
  const W = 2100, H = 749;
  function surface(w=W,h=H) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext('2d');
  }

  // Each plane carries its own paper grain. Extend covered areas only far
  // enough for the neighbouring cutout to travel without exposing a hole.
  function separate(image) {
    const plate = surface();
    plate.drawImage(image,0,0);
    const cutouts = [];
    function cut(name,outline,repair) {
      const path = new Path2D(outline);
      const layer = surface();
      layer.save();
      layer.clip(path);
      layer.drawImage(plate.canvas,0,0);
      layer.restore();
      cutouts.push({name,canvas:layer.canvas});
      plate.save();
      plate.clip(path);
      repair(plate);
      plate.restore();
      return layer;
    }
    // The tail and eyelid are articulated separately from the seated cat.
    const tailMask = new Path2D('M1791 548 Q1814 549 1815 572 Q1805 600 1745 588 L1738 570 Q1754 567 1792 563 Q1798 555 1791 548Z');
    plate.save();
    plate.clip(tailMask);
    plate.drawImage(image,1634,568,85,55,1735,546,85,55);
    plate.restore();
    plate.drawImage(image,1712,426,9,9,1703,425,9,9);

    // Select the dark violet canopy against the much warmer paper sky.
    const canopy = surface(590,224);
    canopy.drawImage(image,-1510,0);
    const top = canopy.getImageData(0,0,590,224);
    const under = plate.getImageData(1510,0,590,224);
    const p = top.data, q = under.data;
    for(let y=0;y<224;y++) for(let x=0;x<590;x++) {
      const i=(590*y+x)*4;
      const opacity = Math.min(1,Math.max(0,(p[i+2]-p[i]+18)/26));
      const mix = Math.min(1,Math.max(0,(507-x)/15));
      p[i+3]=Math.round(255*opacity*mix);
      if (p[i]>205 && p[i]-p[i+2]>14) continue;
      const sky=[255,218,211];
      for(let k=0;k<3;k++) q[i+k]+=(sky[k]-q[i+k])*mix;
    }
    // Soften the contact shadow underneath moving leaves.
    const cleaned=surface(590,224);
    cleaned.putImageData(under,0,0);
    const soft=surface(590,224);
    soft.filter='blur(6px)';
    soft.drawImage(cleaned.canvas,0,0);
    const fill=soft.getImageData(0,0,590,224).data;
    for(let i=0;i<p.length;i+=4) {
      if(fill[i+3]>215 && fill[i]>205 && (i/4)%590<507 && ((i/4)%590>132 || i<590*65*4)) {
        for(let k=0;k<3;k++) q[i+k]=fill[i+k];
      }
    }
    canopy.putImageData(top,0,0);
    const join = surface(590,224);
    join.drawImage(image,-1510,0);
    join.globalCompositeOperation="destination-in";
    const trunk=join.createLinearGradient(406,0,493,0);
    trunk.addColorStop(0,"transparent");trunk.addColorStop(1,"black");
    join.fillStyle=trunk;join.fillRect(0,0,590,224);
    plate.putImageData(under,1510,0);

    // The close hill, cat and side foliage share a depth plane.
    const still = surface(); still.drawImage(plate.canvas,0,0);
    cut('lookout','M1220 752 C1370 719 1428 659 1504 613 V752 Z',c=>{
      c.drawImage(image,1360,646,45,24,1220,608,292,144);
    });
    // Foreground remains fixed on the right. Restore the original there to
    // keep the fine leaf edges, while allowing motion through the open valley.
    const fade=still.createLinearGradient(1330,0,1385,0);
    fade.addColorStop(0,"transparent");fade.addColorStop(1,"black");
    still.globalCompositeOperation="destination-in"; still.fillStyle=fade;still.fillRect(0,0,W,H);
    const horizon=still.createLinearGradient(0,220,0,302);
    horizon.addColorStop(0,'transparent');horizon.addColorStop(1,'black');
    still.fillStyle=horizon;still.fillRect(0,0,W,H);

    // Extend the upper surface of a ridge under the next one by reflecting
    // a narrow strip of textured paper across its traced boundary.
    function ridge(name,edge) {
      const mask = surface();
      mask.fill(new Path2D(edge+' V760 H0 Z'));
      const alpha=mask.getImageData(0,0,W,H).data;
      const prev=plate.getImageData(0,0,W,H);
      const data=prev.data;
      return cut(name,edge+' V760 H0 Z',c=>{
        for(let x=0;x<W;x++) {
          let y=0;
          while(y<H && alpha[(y*W+x)*4+3]<12) y++;
          for(let d=0;d<55 && y+d<H;d++) {
            const a=((y+d)*W+x)*4,b=(Math.max(0,y-13-d%17)*W+x)*4;
            data[a]=data[b];data[a+1]=data[b+1];data[a+2]=data[b+2];
          }
        }
        c.putImageData(prev,0,0);
      });
    }
    ridge('rose hill','M652 753 C788 641 882 690 1019 596 C1124 529 1193 537 1304 563 Q1410 589 1505 555 L2100 578');
    ridge('pine valley','M800 681 C923 561 927 543 1034 468 C1180 365 1250 356 1375 416 Q1479 450 1581 448 L2100 490');
    ridge('lavender range','M804 694 L1033 468 C1123 364 1202 241 1360 327 Q1391 349 1421 353 C1512 367 1562 406 1646 393 Q1677 369 1719 356 C1858 282 1880 189 2100 252');
    ridge('peach range','M1005 545 Q1148 328 1346 351 Q1474 363 1543 293 Q1626 190 1758 252 L2100 102');
    cut('sun','M1278 251 A173 173 0 1 1 1624 251 A173 173 0 1 1 1278 251',c=>{
      c.drawImage(image,995,2,270,140,1270,70,365,365);
    });
    // Blend a clean piece of sky into the narrow area uncovered at noon.
    const skyPatch=surface();
    skyPatch.drawImage(image,545,0,500,300,1210,0,500,300);
    skyPatch.globalCompositeOperation='destination-in';
    const rim=skyPatch.createRadialGradient(1451,251,165,1451,251,225);
    rim.addColorStop(0,'#000');rim.addColorStop(.26,'#000');rim.addColorStop(1,'transparent');
    skyPatch.fillStyle=rim;skyPatch.fillRect(0,0,W,H);
    plate.drawImage(skyPatch.canvas,0,0);
    // Retain only the visible bounds of each animated sprite.
    const bounds = {
      sun:[1276,76,350,350],
      'peach range':[990,95,1110,655],
      'lavender range':[800,205,1300,544],
      'pine valley':[790,368,1310,381],
      'rose hill':[645,520,1455,229],
      lookout:[1210,600,310,149]
    };
    const planes=cutouts.reverse().map(({name,canvas})=>{
      const [x,y,w,h]=bounds[name], sprite=surface(w,h);
      sprite.drawImage(canvas,-x,-y);
      canvas.width=0;
      return {name,canvas:sprite.canvas,x,y};
    });
    return {join:join.canvas,still:still.canvas,sky:plate.canvas,canopy:canopy.canvas,planes};
  }
  function render(ctx, layers, time, pointer) {
    const {sky,canopy,planes,still}=layers;
    const wave=Math.sin;
    ctx.drawImage(sky,0,0);
    const shifts=[
      [0,15*(1-Math.cos(time*.48))],
      [4*wave(time*.29)+pointer*3,0],
      [10*wave(time*.36)+pointer*6,0],
      [-9*wave(time*.41)+pointer*10,0],
      [13*wave(time*.32)+pointer*13,0],
      [0,0]
    ];
    planes.forEach(({canvas,x,y},i)=>ctx.drawImage(canvas,x+shifts[i][0],y+shifts[i][1]));
    ctx.drawImage(still,0,0);
    ctx.save();
    ctx.translate(2035,150);
    ctx.rotate(.013*wave(.88*time)+.005*wave(1.72*time)+.009*pointer);
    ctx.shadowColor='#78315555';ctx.shadowOffsetY=4;ctx.shadowBlur=6;
    ctx.drawImage(canopy,-525,-150);
    ctx.restore();

    ctx.drawImage(layers.join,1510,0);
    // In profile the lid closes vertically, with an occasional double blink.
    const phase=time%10;
    const eye=Math.min(1,...[2.4,6.92,7.31].map(t=>Math.max(0,(Math.abs(phase-t)-.035)/.095)));
    if(eye>0){
      ctx.fillStyle='#ffead7';
      ctx.beginPath(); ctx.ellipse(1707.8,429.9,1.7,2.05*eye,.3,0,Math.PI*2);ctx.fill();
    }
    // Two linked curves: the tip trails the base and curls up on the return.
    const arc=(1-Math.cos(time*1.41))*.5;
    const curl=wave(time*1.41-.8);
    const x=1750+62*arc, y=575+17*arc+6*curl;
    const tail=new Path2D();
    tail.moveTo(1782,549);
    tail.bezierCurveTo(1820,553,1822+5*arc,599-21*arc,x,y);
    ctx.save();
    ctx.lineCap='round';ctx.strokeStyle='#18112e';ctx.lineWidth=10;
    ctx.shadowColor='#110b29aa';ctx.shadowOffsetY=4;ctx.shadowBlur=5;ctx.stroke(tail);
    ctx.shadowColor='transparent';ctx.strokeStyle='#271b43';ctx.lineWidth=7;ctx.stroke(tail);
    ctx.restore();
  }

  let stop=()=>{};
  let generation=0;
  async function mount() {
    const token=++generation;
    stop();
    if(!media.matches || !source.complete) return;
    await source.decode();
    if(token!==generation || source.naturalWidth!==W) return;
    const layers=separate(source);
    const ctx=surface(), canvas=ctx.canvas;
    canvas.setAttribute('aria-hidden','true');
    let elapsed=0,prev=0,frame=0,goal=0,pointer=0,visible=false,paused=false;
    const button=document.createElement('button');
    button.type='button';
    button.className='valley-control';
    function label(){
      button.setAttribute('aria-label',paused?'Play landscape animation':'Pause landscape animation');
      button.textContent=paused?'▷':'Ⅱ';
    }
    function loop(now){
      frame=requestAnimationFrame(loop);
      if(now-prev<32) return;
      const dt=Math.min((now-prev)/1000,.06);
      elapsed+=dt;prev=now;pointer+=(goal-pointer)*(1-Math.exp(-dt*3));
      render(ctx,layers,elapsed,pointer);
    }
    function sync(){
      cancelAnimationFrame(frame);
      if(visible && !paused && !document.hidden) {prev=performance.now();frame=requestAnimationFrame(loop)}
    }
    function move(e){goal=e.clientX/window.innerWidth*2-1}
    function leave(){goal=0}
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
    observer.observe(hero);
    button.onclick=()=>{paused=!paused;label();sync()};
    label();
    render(ctx,layers,0,0);
    picture.append(canvas);
    hero.append(button);
    hero.addEventListener('pointermove',move);
    hero.addEventListener('pointerleave',leave);
    document.addEventListener('visibilitychange',sync);
    stop=()=>{
      cancelAnimationFrame(frame);observer.disconnect();canvas.remove();button.remove();
      hero.removeEventListener('pointermove',move);
      hero.removeEventListener('pointerleave',leave);
      document.removeEventListener('visibilitychange',sync);
      stop=()=>{};
    };
  }
  let pending=0;
  function refresh(){
    cancelAnimationFrame(pending);
    pending=requestAnimationFrame(()=>mount().catch(error=>{
      if(error.name!=='EncodingError') console.warn('Using static valley artwork',error);
    }));
  }
  media.addEventListener('change',refresh);
  source.addEventListener('load',refresh);
  if(source.complete) refresh();
})();
