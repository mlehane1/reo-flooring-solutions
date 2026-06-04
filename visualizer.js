/* ============================================================
   "See it in your room" — picture-in-room visualizer.
   - Pick a demo room (drawn procedurally) OR upload a photo.
   - Product texture is warped into the floor quad with
     perspective + the room's own shadows composited on top.
   - Drag the 4 corner handles to fit your own photo.
   ============================================================ */

const Visualizer = (() => {
  let cv, ctx, W, H, dpr;
  let product, colorIdx = 0;
  let mode = "demo";          // "demo" | "upload"
  let roomId = "living";
  let uploadImg = null;
  let quad = null;            // [tl,tr,br,bl] in CSS px
  let drag = -1;
  let texCache = {};

  const DEMO_ROOMS = {
    living:  { name:"Living room", quad:[ .20,.50, .80,.50, .985,.97, .015,.97 ], rep:[7,9] },
    kitchen: { name:"Kitchen",     quad:[ .16,.46, .84,.46, .98,.99, .02,.99 ],   rep:[6,8] },
    bedroom: { name:"Bedroom",     quad:[ .24,.52, .76,.52, .97,.96, .03,.96 ],   rep:[7,9] },
  };
  // resolved lazily — the draw modules are declared after this IIFE
  function roomDraw(id){ return { living:drawLiving, kitchen:drawKitchen, bedroom:drawBedroom }[id]; }

  function getTex(){
    const c = product.colors[colorIdx];
    const key = product.id + "|" + colorIdx;
    if (!texCache[key]) texCache[key] = makeTexture(product.tex, c.palette, 256, key);
    return texCache[key];
  }

  function open(p, ci){
    product = p; colorIdx = ci || 0;
    buildUI();
    document.getElementById("vizModal").classList.add("show");
    document.querySelector(".scrim").classList.add("show");
    requestAnimationFrame(()=>{ resize(); setRoom(roomId); });
  }
  function close(){
    document.getElementById("vizModal").classList.remove("show");
    if(!anyOtherModal()) document.querySelector(".scrim").classList.remove("show");
  }

  function buildUI(){
    const stage = document.getElementById("vizStage");
    stage.innerHTML = `<canvas id="vizCanvas"></canvas>
      <div class="hint">Drag the <b>4 corner dots</b> to match your floor, then tap a color to preview.</div>`;
    cv = document.getElementById("vizCanvas");
    ctx = cv.getContext("2d");
    bindPointer();

    const side = document.getElementById("vizSide");
    side.innerHTML = `
      <div class="seg" id="vizMode">
        <button data-m="demo" class="on">Demo room</button>
        <button data-m="upload">My photo</button>
      </div>
      <div id="vizRooms"></div>
      <div id="vizUpload" style="display:none">
        <label class="btn btn-ghost btn-block upload-btn" style="margin-top:12px">
          <input type="file" accept="image/*" id="vizFile" hidden> Upload room photo
        </label>
        <p class="notice">Snap a straight-on photo of your floor. Your photo never leaves this device.</p>
      </div>
      <h4>${product.vendor && vendorById(product.vendor).name} · ${product.name}</h4>
      <div class="swatches" id="vizSwatches"></div>
      <h4>More floors to try</h4>
      <div class="swatches" id="vizProducts"></div>
      <button class="btn btn-primary btn-block" id="vizQuote" style="margin-top:16px">Request a quote for this floor</button>
    `;
    // room buttons
    const rooms = side.querySelector("#vizRooms");
    rooms.innerHTML = `<h4 style="margin-top:14px">Choose a room</h4>` +
      `<div class="seg" style="margin-top:4px">` +
      Object.entries(DEMO_ROOMS).map(([id,r])=>`<button data-room="${id}" class="${id===roomId?'on':''}">${r.name.split(' ')[0]}</button>`).join("") +
      `</div>`;
    rooms.querySelectorAll("[data-room]").forEach(b=> b.onclick=()=>{
      rooms.querySelectorAll("[data-room]").forEach(x=>x.classList.remove("on"));
      b.classList.add("on"); setRoom(b.dataset.room);
    });
    // mode toggle
    side.querySelectorAll("#vizMode button").forEach(b=> b.onclick=()=>{
      side.querySelectorAll("#vizMode button").forEach(x=>x.classList.remove("on"));
      b.classList.add("on"); mode=b.dataset.m;
      side.querySelector("#vizRooms").style.display = mode==="demo"?"block":"none";
      side.querySelector("#vizUpload").style.display = mode==="upload"?"block":"none";
      if(mode==="demo") setRoom(roomId);
      else { if(uploadImg){ resetQuad(); render(); } else clearStage(); }
    });
    side.querySelector("#vizFile").onchange = onUpload;
    // color swatches
    const sw = side.querySelector("#vizSwatches");
    sw.innerHTML = product.colors.map((c,i)=>
      `<div class="sw ${i===colorIdx?'on':''}" data-ci="${i}"><canvas></canvas><small>${c.name}</small></div>`).join("");
    sw.querySelectorAll(".sw").forEach((el,i)=>{
      paintInto(el.querySelector("canvas"), product.tex, product.colors[i].palette, product.id+"|"+i);
      el.onclick=()=>{ colorIdx=i; sw.querySelectorAll(".sw").forEach(x=>x.classList.remove("on")); el.classList.add("on"); render(); };
    });
    // other products to try
    const op = side.querySelector("#vizProducts");
    const others = PRODUCTS.filter(p=>p.id!==product.id).sort((a,b)=> (b.featured?1:0)-(a.featured?1:0)).slice(0,8);
    op.innerHTML = others.map(p=>`<div class="sw" data-pid="${p.id}"><canvas></canvas><small>${p.name.split(' ').slice(0,2).join(' ')}</small></div>`).join("");
    op.querySelectorAll(".sw").forEach(el=>{
      const p = PRODUCTS.find(x=>x.id===el.dataset.pid);
      paintInto(el.querySelector("canvas"), p.tex, p.colors[0].palette, p.id+"|0");
      el.onclick=()=>{ product=p; colorIdx=0; buildUI(); mode==="upload"&&uploadImg?(resetQuad(),render()):setRoom(roomId); };
    });
    side.querySelector("#vizQuote").onclick = ()=> App.openQuote(product, null);
  }

  function clearStage(){
    ctx.fillStyle="#15110E"; ctx.fillRect(0,0,W,H);
    ctx.fillStyle="rgba(255,255,255,.5)"; ctx.font="600 15px Hanken Grotesk, sans-serif"; ctx.textAlign="center";
    ctx.fillText("Upload a photo of your room to begin", W/2, H/2);
    ctx.textAlign="left";
  }

  function setRoom(id){
    roomId=id; mode="demo";
    const r=DEMO_ROOMS[id];
    quad = quadFromNorm(r.quad);
    render();
  }
  function quadFromNorm(n){ return [ {x:n[0]*W,y:n[1]*H},{x:n[2]*W,y:n[3]*H},{x:n[4]*W,y:n[5]*H},{x:n[6]*W,y:n[7]*H} ]; }
  function resetQuad(){ quad = quadFromNorm([ .12,.55, .88,.55, .99,.99, .01,.99 ]); }

  function onUpload(e){
    const f=e.target.files[0]; if(!f) return;
    const img=new Image();
    img.onload=()=>{ uploadImg=img; mode="upload"; resetQuad(); render(); };
    img.src=URL.createObjectURL(f);
  }

  /* ---------- rendering ---------- */
  function resize(){
    const box=cv.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=box.width; H=box.height;
    cv.width=W*dpr; cv.height=H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  function render(){
    if(!quad) return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,W,H);

    if(mode==="upload" && uploadImg){
      drawImageCover(ctx, uploadImg, W, H);
      warpTexture(ctx, getTex(), quad, repForProduct());
      // composite original photo's light/shadow over the new floor
      ctx.save(); clipQuad(ctx,quad);
      ctx.globalAlpha=.55; ctx.globalCompositeOperation="multiply";
      drawImageCover(ctx, uploadImg, W, H);
      ctx.restore();
      ctx.globalCompositeOperation="source-over"; ctx.globalAlpha=1;
    } else {
      const dr=roomDraw(roomId);
      dr.back(ctx,W,H);
      warpTexture(ctx, getTex(), quad, repForProduct());
      dr.front(ctx,W,H,quad);
    }
    drawHandles();
  }

  function repForProduct(){
    const base = DEMO_ROOMS[roomId] ? DEMO_ROOMS[roomId].rep : [7,9];
    if(product.tex==="tile")   return [Math.round(base[0]*0.6), Math.round(base[1]*0.6)];
    if(product.tex==="carpet") return [3,3];
    return base;
  }

  function drawHandles(){
    quad.forEach((p,i)=>{
      ctx.beginPath(); ctx.arc(p.x,p.y,9,0,7);
      ctx.fillStyle="#fff"; ctx.fill();
      ctx.lineWidth=3; ctx.strokeStyle= i===drag? "#6FA63C":"#1E5AA8"; ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x,p.y,3,0,7); ctx.fillStyle="#1E5AA8"; ctx.fill();
    });
  }

  /* ---------- pointer ---------- */
  function bindPointer(){
    cv.onpointerdown=e=>{
      const p=evtPos(e); drag=-1;
      quad.forEach((q,i)=>{ if(Math.hypot(q.x-p.x,q.y-p.y)<20) drag=i; });
      if(drag>=0){ try{ cv.setPointerCapture(e.pointerId); }catch(_){} }
    };
    cv.onpointermove=e=>{
      if(drag<0) return;
      const p=evtPos(e);
      quad[drag]={x:Math.max(0,Math.min(W,p.x)),y:Math.max(0,Math.min(H,p.y))};
      render();
    };
    cv.onpointerup=()=>{ drag=-1; render(); };
  }
  function evtPos(e){ const r=cv.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; }

  window.addEventListener("resize",()=>{ if(document.getElementById("vizModal").classList.contains("show")){ resize(); if(mode==="demo") setRoom(roomId); else render(); } });

  return { open, close, _render:render };
})();

/* ============================================================
   Shared geometry helpers (used by visualizer)
   ============================================================ */
function clipQuad(ctx,q){ ctx.beginPath(); ctx.moveTo(q[0].x,q[0].y); ctx.lineTo(q[1].x,q[1].y); ctx.lineTo(q[2].x,q[2].y); ctx.lineTo(q[3].x,q[3].y); ctx.closePath(); ctx.clip(); }

function bilerpQuad(q,u,v){
  const top  = { x:q[0].x+(q[1].x-q[0].x)*u, y:q[0].y+(q[1].y-q[0].y)*u };
  const bot  = { x:q[3].x+(q[2].x-q[3].x)*u, y:q[3].y+(q[2].y-q[3].y)*u };
  return { x:top.x+(bot.x-top.x)*v, y:top.y+(bot.y-top.y)*v };
}

/* warp a tileable texture into a quad with perspective-ish subdivision */
function warpTexture(ctx, tex, quad, rep){
  const repX=rep[0], repY=rep[1], tw=tex.width, th=tex.height;
  // build tiled source once (cache on the texture object)
  const key=repX+"x"+repY;
  if(!tex._tiled) tex._tiled={};
  let src=tex._tiled[key];
  if(!src){
    src=document.createElement("canvas"); src.width=tw*repX; src.height=th*repY;
    const s=src.getContext("2d");
    for(let i=0;i<repX;i++)for(let j=0;j<repY;j++) s.drawImage(tex,i*tw,j*th);
    tex._tiled[key]=src;
  }
  const SW=src.width, SH=src.height, N=14;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
    const u0=c/N,u1=(c+1)/N,v0=r/N,v1=(r+1)/N;
    const d00=bilerpQuad(quad,u0,v0), d10=bilerpQuad(quad,u1,v0), d11=bilerpQuad(quad,u1,v1), d01=bilerpQuad(quad,u0,v1);
    const s00={x:u0*SW,y:v0*SH}, s10={x:u1*SW,y:v0*SH}, s11={x:u1*SW,y:v1*SH}, s01={x:u0*SW,y:v1*SH};
    texTri(ctx,src,s00,s10,s11,d00,d10,d11);
    texTri(ctx,src,s00,s11,s01,d00,d11,d01);
  }
}

/* affine-mapped textured triangle with slight overdraw to hide seams */
function texTri(ctx,img,s0,s1,s2,d0,d1,d2){
  // expand dest triangle outward a hair
  const cx=(d0.x+d1.x+d2.x)/3, cy=(d0.y+d1.y+d2.y)/3, k=0.6;
  const e=p=>({x:p.x+(p.x-cx===0?0:Math.sign(p.x-cx)*k), y:p.y+(p.y-cy===0?0:Math.sign(p.y-cy)*k)});
  const E0=e(d0),E1=e(d1),E2=e(d2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(E0.x,E0.y); ctx.lineTo(E1.x,E1.y); ctx.lineTo(E2.x,E2.y); ctx.closePath(); ctx.clip();
  const denom = s0.x*(s2.y-s1.y) - s1.x*s2.y + s2.x*s1.y + (s1.x-s2.x)*s0.y;
  if(Math.abs(denom)<1e-6){ ctx.restore(); return; }
  const a = (d0.x*(s2.y-s1.y) - d1.x*s2.y + d2.x*s1.y + (d1.x-d2.x)*s0.y)/denom;
  const b = (d0.y*(s2.y-s1.y) - d1.y*s2.y + d2.y*s1.y + (d1.y-d2.y)*s0.y)/denom;
  const cc= (s0.x*(d2.x-d1.x) - s1.x*d2.x + s2.x*d1.x + (s1.x-s2.x)*d0.x)/denom;
  const dd= (s0.x*(d2.y-d1.y) - s1.x*d2.y + s2.x*d1.y + (s1.x-s2.x)*d0.y)/denom;
  const ex= (s0.x*(s2.y*d1.x - s1.y*d2.x) + s0.y*(s1.x*d2.x - s2.x*d1.x) + (s2.x*s1.y - s1.x*s2.y)*d0.x)/denom;
  const ey= (s0.x*(s2.y*d1.y - s1.y*d2.y) + s0.y*(s1.x*d2.y - s2.x*d1.y) + (s2.x*s1.y - s1.x*s2.y)*d0.y)/denom;
  ctx.transform(a,b,cc,dd,ex,ey);
  ctx.drawImage(img,0,0);
  ctx.restore();
}

function drawImageCover(ctx,img,W,H){
  const ir=img.width/img.height, br=W/H; let dw,dh,dx,dy;
  if(ir>br){ dh=H; dw=H*ir; dx=(W-dw)/2; dy=0; } else { dw=W; dh=W/ir; dx=0; dy=(H-dh)/2; }
  ctx.drawImage(img,dx,dy,dw,dh);
}

/* ============================================================
   Procedurally-drawn demo rooms (back layer + front layer)
   Each returns {back(ctx,W,H), front(ctx,W,H,quad)}.
   ============================================================ */
function roomShell(ctx,W,H,opt){
  // walls
  const wallH=opt.floorY*H;
  const g=ctx.createLinearGradient(0,0,0,wallH);
  g.addColorStop(0,opt.wallTop); g.addColorStop(1,opt.wallBot);
  ctx.fillStyle=g; ctx.fillRect(0,0,W,wallH);
  // floor base (will be covered by texture but fills gaps)
  ctx.fillStyle=opt.floorBase; ctx.fillRect(0,wallH,W,H-wallH);
  // baseboard
  ctx.fillStyle=opt.base; ctx.fillRect(0,wallH-H*0.025,W,H*0.025);
  ctx.fillStyle="rgba(0,0,0,.08)"; ctx.fillRect(0,wallH,W,2);
}
function softShadow(ctx,x,y,rx,ry,a){
  const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(rx,ry));
  g.addColorStop(0,`rgba(20,12,6,${a})`); g.addColorStop(1,"rgba(20,12,6,0)");
  ctx.save(); ctx.translate(x,y); ctx.scale(rx/Math.max(rx,ry),ry/Math.max(rx,ry));
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,Math.max(rx,ry),0,7); ctx.fill(); ctx.restore();
}
function windowLight(ctx,W,H,x,y,w,h){
  ctx.fillStyle="#E9F0F4"; ctx.fillRect(x,y,w,h);
  ctx.strokeStyle="#fff"; ctx.lineWidth=3; ctx.strokeRect(x,y,w,h);
  ctx.beginPath(); ctx.moveTo(x+w/2,y); ctx.lineTo(x+w/2,y+h); ctx.moveTo(x,y+h/2); ctx.lineTo(x+w,y+h/2); ctx.stroke();
  // light spill
  const g=ctx.createLinearGradient(x,y,x,H); g.addColorStop(0,"rgba(255,250,235,.30)"); g.addColorStop(1,"rgba(255,250,235,0)");
  ctx.fillStyle=g; ctx.fillRect(x-w*0.3,y,w*1.6,H-y);
}

const drawLiving = {
  back(ctx,W,H){
    roomShell(ctx,W,H,{floorY:.50,wallTop:"#EFE7DA",wallBot:"#E2D7C4",floorBase:"#9C8A6E",base:"#F4EFE6"});
    windowLight(ctx,W,H,W*0.60,H*0.10,W*0.28,H*0.30);
  },
  front(ctx,W,H,quad){
    // floor contact shadows from furniture
    softShadow(ctx,W*0.30,H*0.86,W*0.22,H*0.05,.30);
    softShadow(ctx,W*0.66,H*0.80,W*0.10,H*0.03,.25);
    // sofa (left)
    drawSofa(ctx,W*0.06,H*0.60,W*0.40,H*0.26);
    // coffee table
    drawTable(ctx,W*0.30,H*0.80,W*0.26,H*0.10);
    // plant (right)
    drawPlant(ctx,W*0.80,H*0.52,H*0.34);
    vignette(ctx,W,H);
  }
};
const drawKitchen = {
  back(ctx,W,H){
    roomShell(ctx,W,H,{floorY:.46,wallTop:"#EDEAE3",wallBot:"#DED9CC",floorBase:"#9C8A6E",base:"#EFEFEC"});
    // cabinets
    ctx.fillStyle="#33485A"; ctx.fillRect(0,H*0.30,W,H*0.16);
    ctx.fillStyle="#2B3E4E"; for(let x=0;x<W;x+=W*0.12){ ctx.fillRect(x+4,H*0.31,W*0.11,H*0.14); }
    ctx.fillStyle="#E8E4DC"; ctx.fillRect(0,H*0.26,W,H*0.05); // counter
    windowLight(ctx,W,H,W*0.36,H*0.05,W*0.26,H*0.18);
    // island
    ctx.fillStyle="#33485A"; ctx.fillRect(W*0.30,H*0.46,W*0.40,H*0.20);
    ctx.fillStyle="#E8E4DC"; ctx.fillRect(W*0.28,H*0.44,W*0.44,H*0.04);
  },
  front(ctx,W,H,quad){
    softShadow(ctx,W*0.50,H*0.70,W*0.26,H*0.05,.28);
    // stools
    drawStool(ctx,W*0.40,H*0.70,H*0.16); drawStool(ctx,W*0.58,H*0.70,H*0.16);
    vignette(ctx,W,H);
  }
};
const drawBedroom = {
  back(ctx,W,H){
    roomShell(ctx,W,H,{floorY:.52,wallTop:"#ECE6DD",wallBot:"#DFD6C8",floorBase:"#9C8A6E",base:"#F4EFE6"});
    windowLight(ctx,W,H,W*0.08,H*0.12,W*0.24,H*0.30);
    // headboard + bed back
    ctx.fillStyle="#C9B79B"; ctx.fillRect(W*0.34,H*0.30,W*0.50,H*0.22);
  },
  front(ctx,W,H,quad){
    softShadow(ctx,W*0.60,H*0.80,W*0.28,H*0.06,.30);
    // bed
    ctx.fillStyle="#F3EEE6"; ctx.fillRect(W*0.34,H*0.50,W*0.52,H*0.34);
    ctx.fillStyle="#E6DFD2"; ctx.fillRect(W*0.34,H*0.50,W*0.52,H*0.08);
    ctx.fillStyle="#fff"; ctx.fillRect(W*0.37,H*0.46,W*0.14,H*0.08); ctx.fillRect(W*0.53,H*0.46,W*0.14,H*0.08);
    // nightstand + lamp
    ctx.fillStyle="#8A6B4E"; ctx.fillRect(W*0.05,H*0.62,W*0.12,H*0.16);
    drawPlant(ctx,W*0.90,H*0.55,H*0.30);
    vignette(ctx,W,H);
  }
};

function drawSofa(ctx,x,y,w,h){
  ctx.fillStyle="#6E7A66"; roundRect(ctx,x,y,w,h,12); ctx.fill();
  ctx.fillStyle="#7C886F"; roundRect(ctx,x+w*0.06,y+h*0.18,w*0.88,h*0.5,10); ctx.fill();
  ctx.fillStyle="#869274"; roundRect(ctx,x+w*0.10,y+h*0.22,w*0.34,h*0.4,8); ctx.fill();
  roundRect(ctx,x+w*0.52,y+h*0.22,w*0.34,h*0.4,8); ctx.fill();
}
function drawTable(ctx,x,y,w,h){
  ctx.fillStyle="#5A4636"; roundRect(ctx,x,y,w,h,6); ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.10)"; roundRect(ctx,x,y,w,h*0.4,6); ctx.fill();
}
function drawStool(ctx,x,y,s){
  ctx.fillStyle="#B0793A"; ctx.beginPath(); ctx.ellipse(x,y-s,s*0.5,s*0.18,0,0,7); ctx.fill();
  ctx.strokeStyle="#7C5628"; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(x-s*0.4,y-s); ctx.lineTo(x-s*0.3,y); ctx.moveTo(x+s*0.4,y-s); ctx.lineTo(x+s*0.3,y); ctx.stroke();
}
function drawPlant(ctx,x,topY,h){
  ctx.fillStyle="#C9BBA2"; roundRect(ctx,x-h*0.10,topY+h*0.7,h*0.20,h*0.3,6); ctx.fill();
  ctx.fillStyle="#5C6E4E";
  for(let i=0;i<7;i++){ const a=-1.3+i*0.42; ctx.save(); ctx.translate(x,topY+h*0.7); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0,-h*0.28,h*0.05,h*0.30,0,0,7); ctx.fill(); ctx.restore(); }
}
function vignette(ctx,W,H){
  const g=ctx.createRadialGradient(W/2,H*0.45,H*0.3,W/2,H*0.5,H*0.95);
  g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(20,12,6,.28)");
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
}
function roundRect(ctx,x,y,w,h,r){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }

function anyOtherModal(){ return [...document.querySelectorAll(".modal,.drawer")].some(m=>m.classList.contains("show") && m.id!=="vizModal"); }
