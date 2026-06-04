/* ============================================================
   App shell — routing, catalog, filters, product drawer, quote.
   Depends on data.js, textures.js, visualizer.js, measure.js,
   education.js.
   ============================================================ */

const App = (() => {
  let filters = { cats:new Set(), vendors:new Set(), looks:new Set(), colors:new Set(), waterproof:false, pet:false, maxPrice:14, q:"" };
  let sort = "featured";

  /* ---------- color families for filtering ---------- */
  const FAMILIES = [
    {id:"Cream",    hex:"#E7DDCA"}, {id:"Beige", hex:"#C9A878"},
    {id:"Greige",   hex:"#AEA493"}, {id:"Gray",  hex:"#928D84"},
    {id:"Brown",    hex:"#6F5037"}, {id:"Charcoal",hex:"#3E3A34"},
    {id:"White",    hex:"#ECE9E2"},
  ];
  function rgb(h){ return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]; }
  function family(hex){ const c=rgb(hex); let best=FAMILIES[0],bd=1e9; FAMILIES.forEach(f=>{const d=rgb(f.hex).reduce((s,v,i)=>s+(v-c[i])**2,0); if(d<bd){bd=d;best=f;}}); return best.id; }
  function prodFamilies(p){ return [...new Set(p.colors.map(c=>family(c.palette[0])))]; }

  /* ---------- routing ---------- */
  function go(view){
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active", v.id==="view-"+view));
    document.querySelectorAll(".nav-links a").forEach(a=>a.classList.toggle("active", a.dataset.view===view));
    window.scrollTo({top:0,behavior:"instant"});
    document.getElementById("mnav").classList.remove("open");
    if(view==="lab") Lab.start(); else Lab.stop();
    if(view==="shop") paintShop();
    if(view==="home") paintHome();
  }

  /* ---------- home ---------- */
  function paintHome(){
    // hero tiles
    const heroPicks=[ ["wood",PRODUCTS.find(p=>p.id==="mul-newtown-oak").colors[0].palette],
                      ["carpet",PRODUCTS.find(p=>p.id==="ka-luxe-velvet").colors[0].palette],
                      ["vinyl",PRODUCTS.find(p=>p.id==="mh-solidtech-oak").colors[0].palette],
                      ["tile",PRODUCTS.find(p=>p.id==="arm-carrara-tile").colors[0].palette] ];
    document.querySelectorAll("#heroTiles .tile canvas").forEach((c,i)=> paintInto(c,heroPicks[i][0],heroPicks[i][1],"hero"+i));
    // category rail
    const rail=document.getElementById("catRail");
    if(!rail.dataset.done){
      rail.innerHTML=CATEGORIES.map(c=>`<button class="cat-card" data-cat="${c.id}"><canvas></canvas><div class="ov"></div><div class="lbl"><b>${c.label}</b><span>${c.blurb}</span></div></button>`).join("");
      rail.querySelectorAll(".cat-card").forEach((el,i)=>{ paintInto(el.querySelector("canvas"),CATEGORIES[i].tex,CATEGORIES[i].palette,"cat"+i);
        el.onclick=()=>{ filters.cats=new Set([el.dataset.cat]); syncFilterUI(); go("shop"); }; });
      rail.dataset.done="1";
    }
    // featured
    const feat=document.getElementById("featGrid");
    if(!feat.dataset.done){ const items=PRODUCTS.filter(p=>p.featured).slice(0,6); feat.innerHTML=items.map(cardHTML).join(""); wireCards(feat); feat.dataset.done="1"; }
    // vendor strip
    const vs=document.getElementById("vendorStrip");
    if(!vs.dataset.done){
      vs.innerHTML=VENDORS.map(v=> v.logo
        ? `<button class="vchip logo-only" data-vendor="${v.id}" title="${v.name}"><img class="vlogo" src="${v.logo}" alt="${v.name}"></button>`
        : `<button class="vchip" data-vendor="${v.id}"><i style="background:${v.color}">${v.name[0]}</i>${v.name}</button>`).join("");
      vs.querySelectorAll("[data-vendor]").forEach(b=> b.onclick=()=>{ filters.vendors=new Set([b.dataset.vendor]); syncFilterUI(); go("shop"); });
      vs.dataset.done="1";
    }
    loadGallery();
  }

  /* Inspiration gallery — populated from the GALLERY list in data.js.
     Section stays hidden until GALLERY has entries; any image that fails
     to load drops itself out gracefully. */
  function loadGallery(){
    const wrap=document.getElementById("inspoWrap"), grid=document.getElementById("inspoGrid");
    if(!grid || grid.dataset.done) return; grid.dataset.done="1";
    if(typeof GALLERY==="undefined" || !GALLERY.length) return;
    GALLERY.forEach(g=>{
      const fig=document.createElement("figure"); if(g.span) fig.className=g.span;
      fig.innerHTML=`<img src="${g.src}" alt="" loading="lazy" onerror="this.closest('figure').remove()">${g.label?`<figcaption>${g.label}</figcaption>`:""}`;
      grid.appendChild(fig);
    });
    wrap.hidden=false;
  }

  /* ---------- product card ---------- */
  function cardHTML(p){
    const v=vendorById(p.vendor);
    const media = p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover">` : `<canvas></canvas>`;
    return `<article class="pcard" data-id="${p.id}">
      <div class="thumb">${media}
        ${p.featured?'<span class="flag feat">Featured</span>': (p.waterproof?'<span class="flag">Waterproof</span>':'')}
        <button class="room-btn" data-room>◳ See in room</button>
      </div>
      <div class="meta">
        <span class="vend">${v.name}</span>
        <div class="nm">${p.name}</div>
        <div class="colors">${p.colors.map(c=>`<i style="background:${c.palette[1]}"></i>`).join("")}</div>
        <div class="price"><b>$${p.price.toFixed(2)}</b> <span>/ sq ft</span></div>
      </div></article>`;
  }
  function wireCards(scope){
    scope.querySelectorAll(".pcard").forEach(el=>{
      const p=PRODUCTS.find(x=>x.id===el.dataset.id);
      const c=el.querySelector("canvas"); if(c) paintInto(c, p.tex, p.colors[0].palette, p.id+"|0");
      el.onclick=e=>{ if(e.target.closest("[data-room]")){ Visualizer.open(p,0); } else openProduct(p); };
    });
  }

  /* ---------- shop ---------- */
  function buildFilters(){
    const box=document.getElementById("shopFilters");
    const count=(key,val)=>PRODUCTS.filter(p=>key==="cat"?p.category===val:p.vendor===val).length;
    const looks=[...new Set(PRODUCTS.map(p=>p.look))].sort();
    box.innerHTML=`
      <div class="filter-block"><h4>Category</h4>${CATEGORIES.map(c=>chk("cat",c.id,c.label,count("cat",c.id))).join("")}</div>
      <div class="filter-block"><h4>Brand</h4>${VENDORS.filter(v=>PRODUCTS.some(p=>p.vendor===v.id)).map(v=>chk("vendor",v.id,v.name,count("vendor",v.id))).join("")}</div>
      <div class="filter-block"><h4>Color</h4><div class="swatch-row">${FAMILIES.map(f=>`<button class="col-dot" data-color="${f.id}" title="${f.id}" style="background:${f.hex}"></button>`).join("")}</div></div>
      <div class="filter-block"><h4>Look</h4>${looks.map(l=>chk("look",l,l)).join("")}</div>
      <div class="filter-block"><h4>Performance</h4>${chk("wp","1","Waterproof")}${chk("pet","1","Pet friendly")}</div>
      <div class="filter-block"><h4>Max price / sq ft</h4><div class="range-val"><span>Any</span><span id="maxPriceLbl">$14.00</span></div><input type="range" id="maxPrice" min="2" max="14" step="0.5" value="14"></div>
      <button class="btn btn-ghost btn-block btn-sm" id="clearFilters">Clear all filters</button>`;
    box.querySelectorAll(".chk input").forEach(inp=> inp.onchange=onFilterChange);
    box.querySelectorAll(".col-dot").forEach(d=> d.onclick=()=>{ d.classList.toggle("on"); toggle(filters.colors,d.dataset.color); renderShop(); });
    box.querySelector("#maxPrice").oninput=e=>{ filters.maxPrice=+e.target.value; document.getElementById("maxPriceLbl").textContent="$"+filters.maxPrice.toFixed(2); renderShop(); };
    box.querySelector("#clearFilters").onclick=()=>{ filters={cats:new Set(),vendors:new Set(),looks:new Set(),colors:new Set(),waterproof:false,pet:false,maxPrice:14,q:""}; syncFilterUI(); renderShop(); };
  }
  function chk(group,val,label,ct){ return `<label class="chk"><input type="checkbox" data-group="${group}" value="${val}"><span>${label}</span>${ct?`<span class="ct">${ct}</span>`:""}</label>`; }
  function toggle(set,v){ set.has(v)?set.delete(v):set.add(v); }
  function onFilterChange(e){
    const g=e.target.dataset.group, v=e.target.value, on=e.target.checked;
    if(g==="cat")    on?filters.cats.add(v):filters.cats.delete(v);
    if(g==="vendor") on?filters.vendors.add(v):filters.vendors.delete(v);
    if(g==="look")   on?filters.looks.add(v):filters.looks.delete(v);
    if(g==="wp") filters.waterproof=on;
    if(g==="pet") filters.pet=on;
    renderShop();
  }
  function syncFilterUI(){
    const box=document.getElementById("shopFilters"); if(!box.children.length) buildFilters();
    box.querySelectorAll(".chk input").forEach(inp=>{ const g=inp.dataset.group,v=inp.value;
      inp.checked = (g==="cat"&&filters.cats.has(v))||(g==="vendor"&&filters.vendors.has(v))||(g==="look"&&filters.looks.has(v))||(g==="wp"&&filters.waterproof)||(g==="pet"&&filters.pet); });
    box.querySelectorAll(".col-dot").forEach(d=> d.classList.toggle("on", filters.colors.has(d.dataset.color)));
    const mp=box.querySelector("#maxPrice"); if(mp){ mp.value=filters.maxPrice; document.getElementById("maxPriceLbl").textContent="$"+filters.maxPrice.toFixed(2); }
  }

  function applyFilters(){
    let list=PRODUCTS.filter(p=>{
      if(filters.cats.size && !filters.cats.has(p.category)) return false;
      if(filters.vendors.size && !filters.vendors.has(p.vendor)) return false;
      if(filters.looks.size && !filters.looks.has(p.look)) return false;
      if(filters.waterproof && !p.waterproof) return false;
      if(filters.pet && !p.petFriendly) return false;
      if(p.price>filters.maxPrice) return false;
      if(filters.colors.size){ const fams=prodFamilies(p); if(![...filters.colors].some(c=>fams.includes(c))) return false; }
      if(filters.q){ const s=(p.name+" "+vendorById(p.vendor).name+" "+p.look+" "+p.category).toLowerCase(); if(!s.includes(filters.q.toLowerCase())) return false; }
      return true;
    });
    if(sort==="featured") list.sort((a,b)=>(b.featured?1:0)-(a.featured?1:0));
    if(sort==="priceLow")  list.sort((a,b)=>a.price-b.price);
    if(sort==="priceHigh") list.sort((a,b)=>b.price-a.price);
    if(sort==="name")      list.sort((a,b)=>a.name.localeCompare(b.name));
    return list;
  }
  function renderShop(){
    const list=applyFilters();
    const grid=document.getElementById("shopGrid");
    document.getElementById("resultMeta").innerHTML=`<b>${list.length}</b> floor${list.length===1?'':'s'} ${activeFilterText()}`;
    grid.innerHTML = list.length? list.map(cardHTML).join("") : `<div class="empty"><h3>No floors match those filters</h3><p>Try widening your price or clearing a filter.</p></div>`;
    wireCards(grid);
  }
  function activeFilterText(){ const bits=[]; if(filters.cats.size) bits.push([...filters.cats].join(", ")); if(filters.vendors.size) bits.push([...filters.vendors].map(v=>vendorById(v).name).join(", ")); return bits.length?"· "+bits.join(" · "):""; }
  function paintShop(){ if(!document.getElementById("shopFilters").children.length){ buildFilters(); syncFilterUI(); } renderShop(); }

  /* ---------- product drawer ---------- */
  function openProduct(p){
    let ci=0;
    const v=vendorById(p.vendor);
    const body=document.getElementById("pdBody");
    const tags=[]; if(p.waterproof)tags.push("100% Waterproof"); if(p.petFriendly)tags.push("Pet Friendly"); tags.push(p.category);
    body.innerHTML=`
      <div class="pd-hero">${p.img?`<img src="${p.img}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover">`:`<canvas id="pdHero"></canvas>`}</div>
      <div style="padding-top:18px">
        <span class="pd-vend">${v.name}${v.logo?` · ${v.note}`:''}</span>
        <h2 class="pd-title">${p.name}</h2>
        <div class="pd-price"><b>$${p.price.toFixed(2)}</b> <span>/ sq ft · installed estimates in your quote</span></div>
        <div class="tag-pills">${tags.map(t=>`<i>${t}</i>`).join("")}</div>
        <p style="color:var(--ink-soft);margin:6px 0 4px">${p.desc}</p>

        <div class="divider-num"><b>01</b><span></span></div>
        <h4 style="font-family:var(--display);font-size:1.1rem;margin-bottom:8px">Colors</h4>
        <div class="pd-colors" id="pdColors">${p.colors.map((c,i)=>`<div class="c ${i===0?'on':''}" data-ci="${i}"><i style="background:${c.palette[1]}"></i><span>${c.name}</span></div>`).join("")}</div>

        <div class="divider-num"><b>02</b><span></span></div>
        <h4 style="font-family:var(--display);font-size:1.1rem;margin-bottom:8px">Specifications</h4>
        <div class="spec-grid">${Object.entries(p.specs).map(([k,val])=>`<div><span>${k}</span><b>${val}</b></div>`).join("")}</div>

        <div class="divider-num"><b>03</b><span></span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <button class="btn btn-ink" id="pdRoom">◳ See it in your room</button>
          <button class="btn btn-ghost" id="pdMeasure">⛶ Measure my room</button>
        </div>
        <button class="btn btn-primary btn-block" id="pdQuote" style="margin-top:10px">Request a quote</button>
        <p class="notice">Prototype preview — material shown is a procedural sample. Final photography & live pricing come from the CMS in the production build.</p>
      </div>`;
    const paintHero=()=>{ const h=document.getElementById("pdHero"); if(h) paintInto(h, p.tex, p.colors[ci].palette, p.id+"|"+ci); };
    document.querySelector("#view-overlay"); // noop
    document.getElementById("pdDrawer").classList.add("show");
    document.querySelector(".scrim").classList.add("show");
    requestAnimationFrame(paintHero);
    body.querySelectorAll("#pdColors .c").forEach(el=> el.onclick=()=>{ ci=+el.dataset.ci; body.querySelectorAll("#pdColors .c").forEach(x=>x.classList.remove("on")); el.classList.add("on"); paintHero(); });
    body.querySelector("#pdRoom").onclick=()=>{ closeDrawer(); Visualizer.open(p,ci); };
    body.querySelector("#pdMeasure").onclick=()=>{ closeDrawer(); Measure.open(p); };
    body.querySelector("#pdQuote").onclick=()=> openQuote(p,null);
  }
  function closeDrawer(){ document.getElementById("pdDrawer").classList.remove("show"); maybeHideScrim(); }

  /* ---------- quote ---------- */
  function openQuote(product, measure){
    const body=document.getElementById("quoteBody");
    const pf = product||measure;
    body.innerHTML=`
      ${pf?`<div class="prefill"><div class="ic">✓</div><div>
        <b>${product?product.name:"Your measured room"}</b>
        <span>${product?vendorById(product.vendor).name+" · $"+product.price.toFixed(2)+"/sq ft":""}${measure?` · ${measure.sqft} sq ft (${measure.withWaste} with waste)${measure.cost?` · ~$${measure.cost.toLocaleString()} material`:''}`:""}</span>
      </div></div>`:""}
      <form id="quoteForm">
        <div class="field two"><div><label>First name</label><input required></div><div><label>Last name</label><input required></div></div>
        <div class="field two"><div><label>Email</label><input type="email" required></div><div><label>Phone</label><input type="tel" required></div></div>
        <div class="field"><label>Property address</label><input placeholder="Street, City, NC"></div>
        <div class="field two">
          <div><label>Rooms / areas</label><select><option>1 room</option><option>2–3 rooms</option><option>Whole home</option><option>Multifamily / commercial</option></select></div>
          <div><label>Approx. square footage</label><input type="number" value="${measure?measure.withWaste:''}" placeholder="e.g. 850"></div>
        </div>
        <div class="field two">
          <div><label>Product interest</label><select id="qProd">${PRODUCTS.map(p=>`<option ${product&&product.id===p.id?'selected':''}>${vendorById(p.vendor).name} ${p.name}</option>`).join("")}<option ${!product?'selected':''}>Not sure yet — need guidance</option></select></div>
          <div><label>Timeline</label><select><option>As soon as possible</option><option>1–3 months</option><option>Just exploring</option></select></div>
        </div>
        <div class="field"><label>Anything else?</label><textarea rows="3" placeholder="Pets, stairs, subfloor, moisture concerns…"></textarea></div>
        <button class="btn btn-primary btn-block" type="submit">Send my quote request</button>
        <p class="notice">Prototype — submitting shows a confirmation only; no data is sent. In production this routes to the R.E.O. inbox &amp; CRM.</p>
      </form>`;
    body.querySelector("#quoteForm").onsubmit=e=>{ e.preventDefault(); closeQuote(); toast("Quote request received — R.E.O. will reach out shortly"); };
    document.getElementById("quoteModal").classList.add("show");
    document.querySelector(".scrim").classList.add("show");
  }
  function closeQuote(){ document.getElementById("quoteModal").classList.remove("show"); maybeHideScrim(); }

  /* ---------- misc ---------- */
  function maybeHideScrim(){ if(![...document.querySelectorAll(".modal,.drawer")].some(m=>m.classList.contains("show"))) document.querySelector(".scrim").classList.remove("show"); }
  function toast(msg){ const t=document.getElementById("toast"); t.querySelector(".msg").textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("show"),3400); }

  function init(){
    // nav
    document.querySelectorAll("[data-view]").forEach(a=> a.addEventListener("click",e=>{ e.preventDefault(); go(a.dataset.view); }));
    document.getElementById("burger").onclick=()=> document.getElementById("mnav").classList.toggle("open");
    // shop controls
    document.getElementById("searchInput").oninput=e=>{ filters.q=e.target.value; renderShop(); };
    document.getElementById("sortSelect").onchange=e=>{ sort=e.target.value; renderShop(); };
    document.getElementById("mfilterBtn").onclick=()=> document.getElementById("shopFilters").classList.toggle("open");
    // closers
    document.querySelectorAll("[data-close]").forEach(b=> b.onclick=()=>{ closeDrawer(); closeQuote(); Visualizer.close(); Measure.close(); });
    document.querySelector(".scrim").onclick=()=>{ closeDrawer(); closeQuote(); Visualizer.close(); Measure.close(); };
    document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ closeDrawer(); closeQuote(); Visualizer.close(); Measure.close(); } });
    // render Quality Lab once
    Lab.render(document.getElementById("labRoot"));
    paintHome();
    go("home");
  }

  return { init, go, openProduct, openQuote, toast };
})();

document.addEventListener("DOMContentLoaded", App.init);
