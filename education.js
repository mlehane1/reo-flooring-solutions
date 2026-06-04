/* ============================================================
   QUALITY LAB — interactive education.
   Three panels teach how the specs nobody explains actually
   change daily life:
     A. Carpet face weight  -> durability, plushness, traffic
     B. Carpet pad          -> noise, foot comfort, lifespan
     C. Vinyl wear layer    -> scratch/dent, waterproofing
   Each has a live animated cross-section + metric bars.
   ============================================================ */

const Lab = (() => {
  const norm=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
  let raf=null;
  // animated state {cur,target}
  const S = {
    fw:{cur:45,t:45}, padT:{cur:.44,t:.44}, padD:{cur:8,t:8}, wear:{cur:20,t:20}, step:{cur:0,t:0}
  };
  let panels=[];

  function render(root){
    root.innerHTML = `
      <div class="lab-intro">
        <span class="eyebrow">The Quality Lab</span>
        <h2>The numbers on the sample tag<br>decide how the floor actually lives.</h2>
        <p>Two floors can look identical in the showroom and feel like different products after a year. Carpet <b>face weight</b>, the <b>pad</b> underneath, and a vinyl plank's <b>wear layer</b> are the specs that quietly drive comfort, quiet, and lifespan. Drag the sliders — watch what changes.</p>
      </div>
      <div class="lab-grid">
        ${panel("fw","Carpet face weight","oz/yd²","More fiber, packed denser",`
          <input type="range" id="lab-fw" min="25" max="80" value="45" step="1">
          <div class="range-val"><span>Builder · 25 oz</span><span>Luxury · 80 oz</span></div>`)}
        ${panel("pad","Carpet pad","cushion","The half you never see",`
          <label class="lab-sub">Thickness</label>
          <input type="range" id="lab-padT" min="0.25" max="0.5" value="0.44" step="0.01">
          <div class="range-val"><span>5/16″</span><span>1/2″</span></div>
          <label class="lab-sub">Density</label>
          <input type="range" id="lab-padD" min="5" max="10" value="8" step="0.5">
          <div class="range-val"><span>5 lb</span><span>10 lb</span></div>`)}
        ${panel("wear","Vinyl wear layer","mil","Clear armor on top",`
          <input type="range" id="lab-wear" min="6" max="30" value="20" step="1">
          <div class="range-val"><span>Bedroom · 6 mil</span><span>Commercial · 30 mil</span></div>`)}
      </div>
      <div class="lab-foot">
        <div><i class="li">🔇</i><b>Noise reduction</b><span>A dense pad and thicker vinyl absorb impact — fewer footsteps travel to the room (and floor) below.</span></div>
        <div><i class="li">👣</i><b>Foot comfort</b><span>Cushion and pile height decide whether a floor feels forgiving underfoot or hard and tiring all day.</span></div>
        <div><i class="li">💧</i><b>Moisture &amp; spills</b><span>A waterproof rigid core keeps spills on top to wipe away, instead of wicking into seams like wood or laminate.</span></div>
      </div>`;

    // bind sliders
    bind("lab-fw",  v=>S.fw.t=+v);
    bind("lab-padT",v=>S.padT.t=+v);
    bind("lab-padD",v=>S.padD.t=+v);
    bind("lab-wear",v=>S.wear.t=+v);
    panels = [
      {id:"fw",   cv:document.getElementById("cv-fw")},
      {id:"pad",  cv:document.getElementById("cv-pad")},
      {id:"wear", cv:document.getElementById("cv-wear")},
    ];
    panels.forEach(p=>{ p.ctx=p.cv.getContext("2d"); });
    sizeCanvases();
    window.addEventListener("resize", sizeCanvases);
  }

  function panel(id,title,unit,tag,controls){
    return `<div class="lab-card">
      <div class="lab-head"><div><span class="eyebrow muted">${tag}</span><h3>${title}</h3></div>
        <div class="lab-num"><b id="num-${id}">—</b><span>${unit}</span></div></div>
      <canvas class="lab-cv" id="cv-${id}"></canvas>
      <div class="lab-ctl">${controls}</div>
      <div class="lab-metrics" id="met-${id}"></div>
    </div>`;
  }
  function bind(id,fn){ const el=document.getElementById(id); if(el) el.oninput=e=>fn(e.target.value); }

  function sizeCanvases(){
    panels.forEach(p=>{
      const r=p.cv.getBoundingClientRect(); const dpr=Math.min(window.devicePixelRatio||1,2);
      p.cv.width=r.width*dpr; p.cv.height=r.height*dpr; p.ctx.setTransform(dpr,0,0,dpr,0,0);
      p.W=r.width; p.H=r.height;
    });
  }

  function metricBars(id, rows){
    const el=document.getElementById("met-"+id); if(!el) return;
    el.innerHTML=rows.map(r=>`<div class="mb"><span>${r.l}</span><div class="mt"><i style="width:${Math.round(r.v*100)}%;background:${r.c||'var(--clay)'}"></i></div><b>${r.tag||Math.round(r.v*100)+'%'}</b></div>`).join("");
  }

  /* ---------- animation loop ---------- */
  function tick(){
    for(const k in S){ S[k].cur += (S[k].t-S[k].cur)*0.18; }
    draw();
    raf=requestAnimationFrame(tick);
  }
  function start(){ if(!raf){ sizeCanvases(); tick(); } }
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf=null; } }

  function draw(){
    drawCarpetWeight();
    drawPad();
    drawWear();
  }

  /* ---- A. carpet face weight cutaway ---- */
  function drawCarpetWeight(){
    const p=panels[0]; if(!p) return; const {ctx,W,H}=p; const fw=S.fw.cur;
    bg(ctx,W,H);
    const baseY=H*0.78;
    // backing
    ctx.fillStyle="#caa46f"; ctx.fillRect(0,baseY,W,H*0.10);
    ctx.fillStyle="#b08a55"; ctx.fillRect(0,baseY+H*0.10,W,H*0.12);
    // tufts — count scales with face weight
    const n=Math.round(map(fw,25,80,22,70));
    const pile=H*0.42, gap=W/n;
    for(let i=0;i<n;i++){
      const x=gap*(i+0.5)+ (i%2?1.2:-1.2);
      const sway=Math.sin(i*1.7)*2;
      ctx.strokeStyle= i%3===0?"#C7B796": i%3===1?"#A98E63":"#D8CBB2";
      ctx.lineWidth=Math.max(1.6, gap*0.42);
      ctx.lineCap="round";
      ctx.beginPath(); ctx.moveTo(x,baseY); ctx.quadraticCurveTo(x+sway,baseY-pile*0.6,x+sway, baseY-pile); ctx.stroke();
    }
    // labels
    tagText(ctx,8,16,"SIDE CUTAWAY");
    document.getElementById("num-fw").textContent=Math.round(fw);
    const d=norm(fw,25,80);
    metricBars("fw",[
      {l:"Durability",       v:0.25+d*0.75, c:"var(--clay)"},
      {l:"Plushness",        v:0.20+d*0.80, c:"var(--sage)"},
      {l:"Crush resistance", v:0.30+d*0.70, c:"var(--clay)"},
      {l:"Traffic rating",   v:0.2+d*0.8,   c:"var(--gold)", tag: fw<35?"Light":fw<52?"Medium":"Heavy"},
    ]);
  }

  /* ---- B. pad cutaway + noise + footstep ---- */
  function drawPad(){
    const p=panels[1]; if(!p) return; const {ctx,W,H}=p; const t=S.padT.cur, d=S.padD.cur;
    bg(ctx,W,H);
    const subY=H*0.86; ctx.fillStyle="#9c7b50"; ctx.fillRect(0,subY,W,H*0.14); // subfloor
    for(let x=0;x<W;x+=22){ ctx.strokeStyle="rgba(0,0,0,.08)"; ctx.beginPath(); ctx.moveTo(x,subY); ctx.lineTo(x,H); ctx.stroke(); }
    // pad thickness animates
    const padH=map(t,0.25,0.5,H*0.10,H*0.26);
    const padY=subY-padH;
    const padCol = `rgb(${Math.round(map(d,5,10,150,110))},${Math.round(map(d,5,10,190,166))},${Math.round(map(d,5,10,120,90))})`;
    ctx.fillStyle=padCol; roundRect(ctx,0,padY,W,padH,4); ctx.fill();
    // foam cells (density)
    const cells=Math.round(map(d,5,10,8,20));
    ctx.strokeStyle="rgba(255,255,255,.35)";
    for(let i=0;i<cells;i++){ const cx=W*(i+0.5)/cells; ctx.beginPath(); ctx.arc(cx,padY+padH/2,Math.min(padH,W/cells)*0.28,0,7); ctx.stroke(); }
    // carpet on top
    const carpetH=H*0.18, carpY=padY-carpetH;
    ctx.fillStyle="#caa46f"; ctx.fillRect(0,padY-H*0.03,W,H*0.03);
    for(let i=0;i<48;i++){ const x=W*(i+0.5)/48; ctx.strokeStyle=i%2?"#C7B796":"#A98E63"; ctx.lineWidth=W/48*0.5; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(x,padY-H*0.02); ctx.lineTo(x+Math.sin(i)*1.5,carpY); ctx.stroke(); }
    // footstep compression dimple animation
    const press=(Math.sin(Date.now()/700)*0.5+0.5);
    const fx=W*0.5, dip=press*padH*0.28;
    ctx.fillStyle="rgba(20,14,10,.10)"; ctx.beginPath(); ctx.ellipse(fx,carpY+dip,W*0.12,carpetH*0.4,0,0,7); ctx.fill();
    // sound waves below — fewer/weaker as pad thicker & denser
    const absorb=norm(t,0.25,0.5)*0.6+norm(d,5,10)*0.4;
    for(let i=0;i<3;i++){ ctx.strokeStyle=`rgba(30,90,168,${(1-absorb)*0.5*(1-i*0.25)})`; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(fx,subY+H*0.10,18+i*16+press*6,0.15*Math.PI,0.85*Math.PI); ctx.stroke(); }
    tagText(ctx,8,16,"FLOOR ASSEMBLY");
    labelTiny(ctx,W-4,carpY+carpetH*0.5,"carpet"); labelTiny(ctx,W-4,padY+padH*0.5,"pad"); labelTiny(ctx,W-4,subY+H*0.06,"subfloor");

    document.getElementById("num-pad").textContent = fracIn(t);
    const comfort=0.45*norm(t,0.25,0.5)+0.55*norm(d,5,10);
    const iic=Math.round(42 + norm(t,0.25,0.5)*8 + norm(d,5,10)*6);
    const life=Math.round(5 + norm(d,5,10)*7 + norm(t,0.25,0.5)*3);
    metricBars("pad",[
      {l:"Foot comfort",     v:0.3+comfort*0.7, c:"var(--sage)"},
      {l:"Noise reduction",  v:norm(iic,40,58), c:"var(--clay)", tag:iic+" IIC"},
      {l:"Carpet lifespan",  v:norm(life,5,15), c:"var(--gold)", tag:"~"+life+" yr"},
      {l:"Insulation",       v:norm(t,0.25,0.5)*0.6+0.3, c:"var(--sage)", tag:"R-"+(0.5+t*2.2).toFixed(1)},
    ]);
  }

  /* ---- C. vinyl wear layer cutaway + scratch test ---- */
  let woodStrip=null;
  function drawWear(){
    const p=panels[2]; if(!p) return; const {ctx,W,H}=p; const w=S.wear.cur;
    bg(ctx,W,H);
    if(!woodStrip) woodStrip=makeTexture("vinyl",["#C8A878","#B5915E","#856236","#DCC197"],128,"labwood");
    const x0=W*0.06, x1=W*0.94, plankW=x1-x0;
    let y=H*0.30;
    const lay=(h,col,lbl)=>{ ctx.fillStyle=col; ctx.fillRect(x0,y,plankW,h); ctx.strokeStyle="rgba(0,0,0,.12)"; ctx.strokeRect(x0,y,plankW,h); labelTiny(ctx,x1+ (x1<W-40?0:0),y+h/2,lbl,true,x1+6); y+=h; };
    // top: wear layer (clear, animates)
    const wearH=map(w,6,30,H*0.05,H*0.22);
    // wear layer
    ctx.save();
    const grad=ctx.createLinearGradient(0,y,0,y+wearH); grad.addColorStop(0,"rgba(220,235,245,.7)"); grad.addColorStop(1,"rgba(190,215,230,.35)");
    ctx.fillStyle=grad; ctx.fillRect(x0,y,plankW,wearH);
    ctx.strokeStyle="rgba(120,160,190,.6)"; ctx.strokeRect(x0,y,plankW,wearH);
    labelTiny(ctx,x1+6,y+wearH/2,"wear layer",true);
    const wearTop=y, wearBot=y+wearH; y+=wearH;
    // decorative print (wood look)
    const decoH=H*0.10; ctx.drawImage(woodStrip,0,0,woodStrip.width,woodStrip.height, x0,y,plankW,decoH);
    ctx.strokeStyle="rgba(0,0,0,.15)"; ctx.strokeRect(x0,y,plankW,decoH);
    labelTiny(ctx,x1+6,y+decoH/2,"photo film",true); const decoTop=y; y+=decoH;
    // SPC core
    lay(H*0.16,"#5b5550","rigid SPC core");
    // attached pad
    lay(H*0.07,"#3f6b56","acoustic pad");

    // scratch stylus descending, stops at wear-layer bottom (protected) — deeper layer = print untouched
    const t=(Math.sin(Date.now()/900)*0.5+0.5);
    const sx=x0+plankW*(0.2+t*0.6);
    const tipY=wearTop + wearH*Math.min(1, 0.55+t*0.6); // never reaches print
    ctx.strokeStyle="#23303a"; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(sx,wearTop-H*0.20); ctx.lineTo(sx,tipY); ctx.stroke();
    ctx.fillStyle="#23303a"; ctx.beginPath(); ctx.moveTo(sx-6,tipY-10); ctx.lineTo(sx+6,tipY-10); ctx.lineTo(sx,tipY); ctx.closePath(); ctx.fill();
    // scuff mark in wear layer only
    ctx.strokeStyle="rgba(255,255,255,.7)"; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(sx-10,tipY); ctx.lineTo(sx+10,tipY); ctx.stroke();
    // water bead on top (waterproof)
    ctx.fillStyle="rgba(120,180,220,.55)"; ctx.beginPath(); ctx.ellipse(x0+plankW*0.78, wearTop-6, 12,8,0,0,7); ctx.fill();
    ctx.fillStyle="rgba(255,255,255,.6)"; ctx.beginPath(); ctx.ellipse(x0+plankW*0.78-3, wearTop-8, 3,2,0,0,7); ctx.fill();

    tagText(ctx,8,16,"PLANK CROSS-SECTION");
    document.getElementById("num-wear").textContent=Math.round(w);
    const d=norm(w,6,30);
    metricBars("wear",[
      {l:"Scratch resistance", v:0.25+d*0.75, c:"var(--clay)"},
      {l:"Dent resistance",    v:0.40+d*0.60, c:"var(--sage)"},
      {l:"Waterproof",         v:1,           c:"#1E5AA8", tag:"100%"},
      {l:"Traffic rating",     v:0.2+d*0.8,   c:"var(--gold)", tag: w<12?"Bedrooms":w<20?"Busy home":"Commercial"},
    ]);
  }

  /* helpers */
  function bg(ctx,W,H){ ctx.clearRect(0,0,W,H); ctx.fillStyle="#15110E"; ctx.fillRect(0,0,W,H);
    const g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,"rgba(255,255,255,.05)"); g.addColorStop(1,"rgba(0,0,0,.2)"); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }
  function tagText(ctx,x,y,t){ ctx.fillStyle="rgba(255,255,255,.5)"; ctx.font="700 9px Hanken Grotesk, sans-serif"; ctx.fillText(t.toUpperCase().split("").join(" "),x,y); }
  function labelTiny(ctx,x,y,t,right,rx){ ctx.fillStyle="rgba(255,255,255,.62)"; ctx.font="600 10px Hanken Grotesk, sans-serif"; ctx.textAlign=right?"left":"right"; ctx.fillText(t, right?(rx||x):x-2, y+3); ctx.textAlign="left"; }
  function map(v,a,b,c,d){ return c+(d-c)*Math.max(0,Math.min(1,(v-a)/(b-a))); }
  function fracIn(t){ const map={0.31:'5/16″',0.44:'7/16″',0.5:'1/2″'}; // nearest label
    let best='7/16″',bd=9; for(const k in map){ const dd=Math.abs(t-k); if(dd<bd){bd=dd;best=map[k];}} return best; }

  return { render, start, stop };
})();
