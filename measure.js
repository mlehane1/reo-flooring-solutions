/* ============================================================
   "Measure my room" — quick square-footage estimator.
   Two modes:
     • Sketch  — click to drop corners on a scaled grid
     • Photo   — upload a photo, set a known reference length,
                 then trace the floor to get sq ft
   Output: area, +10% waste, material units, est. material cost,
   and a one-tap hand-off into the quote form.
   NOTE: lead-quality estimate, not a contract measurement.
   ============================================================ */

const Measure = (() => {
  let cv, ctx, W, H, dpr;
  let mode = "sketch";              // "sketch" | "photo"
  let pts = [];                     // polygon points (CSS px)
  let closed = false;
  let img = null;
  let calib = null;                 // {a,b, feet}  reference segment in photo mode
  let calibMode = false;
  let ftPerPx = 0;                  // scale
  let gridFt = 2;                   // sketch: feet per grid square
  let product = null;               // optional product for pricing
  let dragPt = -1;

  function open(p){
    product = p || null;
    mode="sketch"; pts=[]; closed=false; img=null; calib=null; calibMode=false;
    buildUI();
    document.getElementById("measModal").classList.add("show");
    document.querySelector(".scrim").classList.add("show");
    requestAnimationFrame(()=>{ resize(); setSketchScale(); render(); updateReadout(); });
  }
  function close(){
    document.getElementById("measModal").classList.remove("show");
    if(!anyOtherModal2()) document.querySelector(".scrim").classList.remove("show");
  }

  function buildUI(){
    const stage=document.getElementById("measStage");
    stage.innerHTML=`<canvas id="measCanvas"></canvas><div class="hint" id="measHint"></div>`;
    cv=document.getElementById("measCanvas"); ctx=cv.getContext("2d");
    bindPointer();

    const side=document.getElementById("measSide");
    side.innerHTML=`
      <div class="seg" id="measMode">
        <button data-m="sketch" class="on">Sketch room</button>
        <button data-m="photo">From photo</button>
      </div>
      <div id="sketchCtl">
        <h4>Grid scale</h4>
        <select id="gridScale" class="sortsel" style="width:100%">
          <option value="1">1 ft per square</option>
          <option value="2" selected>2 ft per square</option>
          <option value="3">3 ft per square</option>
        </select>
        <p class="notice">Click to drop each corner of the room. Click the first dot again to close the shape.</p>
      </div>
      <div id="photoCtl" style="display:none">
        <label class="btn btn-ghost btn-block upload-btn"><input type="file" accept="image/*" id="measFile" hidden> Upload room photo</label>
        <button class="btn btn-ghost btn-block" id="calibBtn" style="margin-top:8px">① Set a known length</button>
        <div class="field" style="margin-top:8px"><label>That length in feet</label><input type="number" id="calibFt" value="3" min="0.5" step="0.5"></div>
        <p class="notice">Draw a line over something you know the size of (a door ≈ 3  ft, a counter, a tile), enter its length, then trace the floor.</p>
      </div>
      <div class="readout" id="measReadout"></div>
      <button class="btn btn-ghost btn-block" id="measClear" style="margin-top:10px">Clear & redraw</button>
      <button class="btn btn-primary btn-block" id="measQuote" style="margin-top:8px">Use this estimate in my quote</button>
    `;
    side.querySelectorAll("#measMode button").forEach(b=> b.onclick=()=>{
      side.querySelectorAll("#measMode button").forEach(x=>x.classList.remove("on")); b.classList.add("on");
      mode=b.dataset.m; pts=[]; closed=false; calib=null; calibMode=false;
      side.querySelector("#sketchCtl").style.display = mode==="sketch"?"block":"none";
      side.querySelector("#photoCtl").style.display  = mode==="photo"?"block":"none";
      if(mode==="sketch") setSketchScale(); render(); updateReadout();
    });
    side.querySelector("#gridScale").onchange=e=>{ gridFt=+e.target.value; setSketchScale(); render(); updateReadout(); };
    side.querySelector("#measFile").onchange=onUpload;
    side.querySelector("#calibBtn").onclick=()=>{ calibMode=true; calib=null; setHint(); };
    side.querySelector("#calibFt").onchange=()=>{ applyCalib(); updateReadout(); };
    side.querySelector("#measClear").onclick=()=>{ pts=[]; closed=false; render(); updateReadout(); };
    side.querySelector("#measQuote").onclick=()=>{
      const r=compute(); if(!r){ App.toast("Draw a room first to estimate square footage"); return; }
      App.openQuote(product, r);
    };
    setHint();
  }

  function setHint(){
    const h=document.getElementById("measHint");
    if(mode==="sketch") h.innerHTML=`Tap each <b>corner</b> — tap the first dot to close. 1 square = <b>${gridFt} ft</b>.`;
    else if(!img) h.innerHTML=`Upload a room photo to start.`;
    else if(calibMode) h.innerHTML=`Draw a line over a <b>known length</b>, then enter its size.`;
    else if(!ftPerPx) h.innerHTML=`First tap <b>“Set a known length”</b> to calibrate scale.`;
    else h.innerHTML=`Now <b>trace the floor</b> — tap each corner, close on the first dot.`;
  }

  function setSketchScale(){
    // grid square = ~9% of width; ftPerPx so that one square = gridFt
    const sq=W*0.09; ftPerPx = gridFt/sq;
  }
  function applyCalib(){
    if(calib){ const px=Math.hypot(calib.b.x-calib.a.x, calib.b.y-calib.a.y); const feet=+document.getElementById("calibFt").value||3; ftPerPx=feet/px; setHint(); }
  }

  function onUpload(e){
    const f=e.target.files[0]; if(!f) return;
    const im=new Image(); im.onload=()=>{ img=im; pts=[]; closed=false; ftPerPx=0; calib=null; render(); setHint(); }; im.src=URL.createObjectURL(f);
  }

  /* ---------- pointer ---------- */
  function bindPointer(){
    cv.onpointerdown=e=>{
      const p=evtPos(e);
      if(mode==="photo" && calibMode){ calib={a:p,b:p}; return; }
      if(!closed){
        // while drawing: close on first dot, otherwise drop a corner
        if(pts.length>=3 && Math.hypot(pts[0].x-p.x,pts[0].y-p.y)<18){ closed=true; render(); updateReadout(); return; }
        pts.push(p); render(); updateReadout(); return;
      }
      // after closing: drag a vertex to adjust
      dragPt=-1; pts.forEach((q,i)=>{ if(Math.hypot(q.x-p.x,q.y-p.y)<16) dragPt=i; });
      if(dragPt>=0){ try{ cv.setPointerCapture(e.pointerId); }catch(_){} }
    };
    cv.onpointermove=e=>{
      const p=evtPos(e);
      if(mode==="photo" && calibMode && calib){ calib.b=p; render(); return; }
      if(dragPt>=0){ pts[dragPt]=p; render(); updateReadout(); }
    };
    cv.onpointerup=e=>{
      if(mode==="photo" && calibMode && calib){ calibMode=false; applyCalib(); render(); updateReadout(); }
      dragPt=-1;
    };
  }
  function evtPos(e){ const r=cv.getBoundingClientRect(); return {x:e.clientX-r.left,y:e.clientY-r.top}; }

  /* ---------- render ---------- */
  function resize(){ const b=cv.getBoundingClientRect(); dpr=Math.min(window.devicePixelRatio||1,2); W=b.width;H=b.height; cv.width=W*dpr;cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0); }

  function render(){
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);
    if(mode==="sketch"){ paintGrid(); } else if(img){ drawImageCover(ctx,img,W,H); ctx.fillStyle="rgba(20,12,6,.18)"; ctx.fillRect(0,0,W,H); } else { ctx.fillStyle="#1d1813"; ctx.fillRect(0,0,W,H); }

    // calibration line
    if(calib){ ctx.strokeStyle="#D6A23C"; ctx.lineWidth=3; ctx.setLineDash([6,5]);
      ctx.beginPath(); ctx.moveTo(calib.a.x,calib.a.y); ctx.lineTo(calib.b.x,calib.b.y); ctx.stroke(); ctx.setLineDash([]);
      endcap(calib.a); endcap(calib.b);
    }

    // polygon
    if(pts.length){
      ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
      for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x,pts[i].y);
      if(closed) ctx.closePath();
      ctx.fillStyle="rgba(30,90,168,.22)"; if(closed) ctx.fill();
      ctx.strokeStyle="#1E5AA8"; ctx.lineWidth=3; ctx.stroke();
      // edge labels (length in ft)
      if(ftPerPx){ for(let i=0;i<pts.length-(closed?0:1);i++){ const a=pts[i],b=pts[(i+1)%pts.length]; const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2}; const ft=Math.hypot(b.x-a.x,b.y-a.y)*ftPerPx; label(mid.x,mid.y, ft.toFixed(1)+"′"); } }
      pts.forEach((p,i)=>{ ctx.beginPath(); ctx.arc(p.x,p.y,7,0,7); ctx.fillStyle= i===0?"#6FA63C":"#fff"; ctx.fill(); ctx.lineWidth=3; ctx.strokeStyle="#1E5AA8"; ctx.stroke(); });
      // area label in centroid
      if(closed && ftPerPx){ const c=centroid(pts); const a=areaFt(); label(c.x,c.y, a.toFixed(0)+" sq ft", true); }
    }
  }
  function endcap(p){ ctx.beginPath(); ctx.arc(p.x,p.y,6,0,7); ctx.fillStyle="#D6A23C"; ctx.fill(); }
  function label(x,y,t,big){ ctx.font=`700 ${big?15:11}px Hanken Grotesk, sans-serif`; const w=ctx.measureText(t).width+12;
    ctx.fillStyle="rgba(20,14,10,.82)"; roundRect(ctx,x-w/2,y-(big?12:9),w,big?24:18,9); ctx.fill();
    ctx.fillStyle="#fff"; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText(t,x,y+1); ctx.textAlign="left"; ctx.textBaseline="alphabetic"; }
  function paintGrid(){
    ctx.fillStyle="#FBF8F2"; ctx.fillRect(0,0,W,H);
    const sq=W*0.09;
    ctx.strokeStyle="#E4DBCB"; ctx.lineWidth=1;
    for(let x=0;x<=W;x+=sq){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for(let y=0;y<=H;y+=sq){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
    ctx.strokeStyle="#D8CDBA"; ctx.lineWidth=1.5;
    for(let x=0;x<=W;x+=sq*5){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
    for(let y=0;y<=H;y+=sq*5){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
  }

  /* ---------- math ---------- */
  function areaPx(){ let s=0; for(let i=0;i<pts.length;i++){ const a=pts[i],b=pts[(i+1)%pts.length]; s+=a.x*b.y-b.x*a.y; } return Math.abs(s)/2; }
  function areaFt(){ return areaPx()*ftPerPx*ftPerPx; }
  function perimFt(){ let s=0; for(let i=0;i<pts.length;i++){ const a=pts[i],b=pts[(i+1)%pts.length]; s+=Math.hypot(b.x-a.x,b.y-a.y);} return s*ftPerPx; }
  function centroid(p){ let x=0,y=0; p.forEach(q=>{x+=q.x;y+=q.y;}); return {x:x/p.length,y:y/p.length}; }

  function compute(){
    if(!closed || !ftPerPx || pts.length<3) return null;
    const area=areaFt(); const waste=area*1.10; const price=product?product.price:0;
    return { sqft:Math.round(area), withWaste:Math.round(waste), perim:Math.round(perimFt()), price, cost: price?Math.round(waste*price):0, product };
  }

  function updateReadout(){
    const el=document.getElementById("measReadout"); const r=compute();
    if(!r){ el.innerHTML=`<div class="big">— <span>sq ft</span></div><p class="notice" style="margin-top:8px">${mode==="photo"&&!ftPerPx?"Set a reference length, then trace the floor.":"Draw your room to see the estimate."}</p>`; return; }
    el.innerHTML=`
      <div class="big">${r.sqft.toLocaleString()} <span>sq ft</span></div>
      <div class="row"><span>+ 10% cut/waste</span><b>${r.withWaste.toLocaleString()} sq ft</b></div>
      <div class="row"><span>Perimeter (trim)</span><b>${r.perim} ft</b></div>
      ${r.price?`<div class="row"><span>${r.product.name} @ $${r.price.toFixed(2)}</span><b>—</b></div>
      <div class="row"><span>Est. material</span><b>$${r.cost.toLocaleString()}</b></div>`:`<p class="notice" style="margin-top:8px">Open this from a product to add material cost.</p>`}
    `;
  }

  window.addEventListener("resize",()=>{ if(document.getElementById("measModal").classList.contains("show")){ resize(); if(mode==="sketch") setSketchScale(); render(); } });
  return { open, close };
})();

function anyOtherModal2(){ return [...document.querySelectorAll(".modal,.drawer")].some(m=>m.classList.contains("show") && m.id!=="measModal"); }
