/* ============================================================
   Procedural material textures — drawn on canvas, no images.
   makeTexture(type, palette, size) -> HTMLCanvasElement
   palette = [base, mid, dark, light]
   Deterministic (seeded) so the same product always looks
   the same and nothing flickers on re-render.
   ============================================================ */

function seeded(seed){
  let s = seed >>> 0;
  return () => { s = (s*1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function hashStr(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h,16777619);} return h>>>0; }
function lerpHex(a,b,t){
  const pa=[parseInt(a.slice(1,3),16),parseInt(a.slice(3,5),16),parseInt(a.slice(5,7),16)];
  const pb=[parseInt(b.slice(1,3),16),parseInt(b.slice(3,5),16),parseInt(b.slice(5,7),16)];
  const c=pa.map((v,i)=>Math.round(v+(pb[i]-v)*t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
function shade(hex, amt){ // amt -1..1
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  const f=v=> Math.max(0,Math.min(255, Math.round(v + 255*amt)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

function makeTexture(type, palette, size, seedKey){
  size = size || 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d");
  const rng = seeded(hashStr((seedKey||"") + type + palette.join("")));
  const [base, mid, dark, light] = palette;

  if (type === "wood" || type === "vinyl"){
    drawPlanks(ctx, size, palette, rng, type === "vinyl");
  } else if (type === "carpet"){
    drawCarpet(ctx, size, palette, rng);
  } else if (type === "tile"){
    drawTile(ctx, size, palette, rng);
  } else {
    ctx.fillStyle = base; ctx.fillRect(0,0,size,size);
  }
  return cv;
}

/* ---- WOOD / VINYL planks ---- */
function drawPlanks(ctx, S, pal, rng, clean){
  const [base, mid, dark, light] = pal;
  const planks = 3;                    // vertical planks across the tile
  const pw = S / planks;
  ctx.fillStyle = mid; ctx.fillRect(0,0,S,S);

  for (let p=0; p<planks; p++){
    const x0 = p*pw;
    // each plank a slightly different base tone
    const tone = 0.5 + rng()*0.5;
    const plankBase = lerpHex(dark, light, 0.35 + tone*0.4);
    ctx.fillStyle = plankBase; ctx.fillRect(x0,0,pw,S);

    // long grain streaks
    const streaks = clean ? 14 : 26;
    for (let i=0;i<streaks;i++){
      const gx = x0 + rng()*pw;
      const wob = (clean?2:6) + rng()*(clean?3:10);
      ctx.beginPath();
      ctx.moveTo(gx,0);
      for (let y=0;y<=S;y+=16){
        const off = Math.sin((y/ S)*Math.PI*(1+rng()*2) + i)*wob;
        ctx.lineTo(gx+off, y);
      }
      ctx.strokeStyle = lerpHex(dark, base, rng()*0.5);
      ctx.globalAlpha = clean ? 0.08 + rng()*0.10 : 0.10 + rng()*0.18;
      ctx.lineWidth = 0.6 + rng()*1.6;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // occasional knot (wood only)
    if (!clean && rng() > 0.6){
      const kx = x0 + pw*(0.3+rng()*0.4), ky = rng()*S, kr = 4+rng()*7;
      for (let r=kr;r>0;r-=1.4){
        ctx.beginPath(); ctx.ellipse(kx,ky,r,r*0.7,0,0,Math.PI*2);
        ctx.strokeStyle = shade(dark, -0.04*(r/kr));
        ctx.globalAlpha = 0.5; ctx.lineWidth=1; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // plank seam shadow + top bevel highlight
    ctx.fillStyle = shade(dark,-0.05); ctx.globalAlpha=0.5;
    ctx.fillRect(x0,0,1.5,S);
    ctx.fillStyle = light; ctx.globalAlpha=clean?0.12:0.06;
    ctx.fillRect(x0+1.5,0,1.2,S);
    ctx.globalAlpha=1;
  }
  // horizontal end-joint on middle plank for realism
  const jy = S*(0.45+rng()*0.2);
  ctx.fillStyle = shade(dark,-0.05); ctx.globalAlpha=0.45;
  ctx.fillRect(pw, jy, pw, 1.6); ctx.globalAlpha=1;

  if (clean){ // subtle sheen for vinyl
    const g = ctx.createLinearGradient(0,0,S,S);
    g.addColorStop(0,"rgba(255,255,255,.06)"); g.addColorStop(.5,"rgba(255,255,255,0)"); g.addColorStop(1,"rgba(0,0,0,.05)");
    ctx.fillStyle=g; ctx.fillRect(0,0,S,S);
  }
  grain(ctx,S,rng,clean?0.03:0.05);
}

/* ---- CARPET ---- */
function drawCarpet(ctx, S, pal, rng){
  const [base, mid, dark, light] = pal;
  ctx.fillStyle = base; ctx.fillRect(0,0,S,S);
  // dense fiber speckle
  const n = S*S*0.10;
  for (let i=0;i<n;i++){
    const x=rng()*S, y=rng()*S, r=rng();
    const c = r<0.33?dark : r<0.66?mid : light;
    ctx.fillStyle=c; ctx.globalAlpha=0.12+rng()*0.22;
    const len = 1+rng()*2.4;
    ctx.fillRect(x,y,len,len);
  }
  ctx.globalAlpha=1;
  // faint vertical pile striations
  for (let x=0;x<S;x+=3){
    ctx.fillStyle = rng()>0.5?light:dark;
    ctx.globalAlpha=0.04+rng()*0.05;
    ctx.fillRect(x,0,1.4,S);
  }
  ctx.globalAlpha=1;
  // soft top lighting
  const g=ctx.createLinearGradient(0,0,0,S);
  g.addColorStop(0,"rgba(255,255,255,.10)"); g.addColorStop(1,"rgba(0,0,0,.06)");
  ctx.fillStyle=g; ctx.fillRect(0,0,S,S);
  grain(ctx,S,rng,0.04);
}

/* ---- TILE / STONE ---- */
function drawTile(ctx, S, pal, rng){
  const [base, mid, dark, light] = pal;
  const cols=2, rows=2, tw=S/cols, th=S/rows, grout=Math.max(2,S*0.012);
  ctx.fillStyle = shade(dark,-0.02); ctx.fillRect(0,0,S,S); // grout bed
  for (let r=0;r<rows;r++) for (let c=0;c<cols;c++){
    const x=c*tw+grout/2, y=r*th+grout/2, w=tw-grout, h=th-grout;
    // base tile
    const tb = lerpHex(mid, base, 0.4+rng()*0.5);
    ctx.fillStyle = tb; ctx.fillRect(x,y,w,h);
    // marble / stone veining
    const veins = 5+Math.floor(rng()*5);
    for (let v=0; v<veins; v++){
      ctx.beginPath();
      let vx=x+rng()*w, vy=y+rng()*h;
      ctx.moveTo(vx,vy);
      const segs=4+Math.floor(rng()*4);
      for (let s=0;s<segs;s++){
        vx += (rng()-0.5)*w*0.5; vy += (rng()-0.4)*h*0.5;
        ctx.lineTo(Math.max(x,Math.min(x+w,vx)), Math.max(y,Math.min(y+h,vy)));
      }
      ctx.strokeStyle = rng()>0.5 ? shade(dark,-0.02) : light;
      ctx.globalAlpha = 0.10+rng()*0.22; ctx.lineWidth=0.6+rng()*2.2; ctx.stroke();
    }
    ctx.globalAlpha=1;
    // cloud mottling
    for (let m=0;m<10;m++){
      ctx.beginPath();
      ctx.ellipse(x+rng()*w, y+rng()*h, w*(.08+rng()*.22), h*(.06+rng()*.18), rng()*Math.PI,0,Math.PI*2);
      ctx.fillStyle = rng()>0.5?light:shade(dark,-0.01);
      ctx.globalAlpha=0.04+rng()*0.05; ctx.fill();
    }
    ctx.globalAlpha=1;
    // bevel
    ctx.strokeStyle="rgba(255,255,255,.18)"; ctx.lineWidth=1; ctx.strokeRect(x+0.5,y+0.5,w-1,h-1);
  }
  grain(ctx,S,rng,0.03);
}

/* fine noise overlay */
function grain(ctx,S,rng,amt){
  const img=ctx.getImageData(0,0,S,S), d=img.data;
  for (let i=0;i<d.length;i+=4){
    const n=(rng()-0.5)*255*amt;
    d[i]+=n; d[i+1]+=n; d[i+2]+=n;
  }
  ctx.putImageData(img,0,0);
}

/* paint a texture into an existing <canvas> sized to its display box */
function paintInto(canvasEl, type, palette, seedKey){
  const tex = makeTexture(type, palette, 256, seedKey);
  const rect = canvasEl.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio||1, 2);
  const w = Math.max(40,(rect.width||canvasEl.clientWidth||220)), h = Math.max(40,(rect.height||canvasEl.clientHeight||160));
  canvasEl.width = w*dpr; canvasEl.height = h*dpr;
  const ctx = canvasEl.getContext("2d");
  ctx.scale(dpr,dpr);
  const pat = ctx.createPattern(tex,"repeat");
  // scale pattern so the tile reads at a believable size on cards
  const scale = (type==="carpet") ? 0.7 : 0.85;
  ctx.save();
  ctx.scale(scale,scale);
  ctx.fillStyle = pat;
  ctx.fillRect(0,0,w/scale,h/scale);
  ctx.restore();
}

/* small flat color chip (for dots) */
function paletteAvg(palette){ return lerpHex(palette[1], palette[0], 0.5); }
