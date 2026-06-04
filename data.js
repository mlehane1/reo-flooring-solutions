/* ============================================================
   Mock catalog — vendors, categories, products.
   Specs are realistic; "tex" + "palette" drive procedural
   texture generation (see textures.js). No backend needed.
   ============================================================ */

const VENDORS = [
  { id:"mohawk",     name:"Mohawk",      color:"#C8102E", note:"SmartStrand · RevWood · SolidTech", logo:"images/Mohawk_orig_t.webp" },
  { id:"karastan",   name:"Karastan",    color:"#1B1B1B", note:"Luxury carpet & rugs (Mohawk)",     logo:null },
  { id:"pergo",      name:"Pergo",       color:"#1F6FB0", note:"Waterproof laminate & LVP",          logo:null },
  { id:"mullican",   name:"Mullican",    color:"#6E4B33", note:"American hardwood",                  logo:"images/Mullican_orig_t.webp" },
  { id:"bruce",      name:"Bruce",       color:"#9C6E45", note:"Hardwood since 1884",                logo:"images/Bruce_orig_t.webp" },
  { id:"armstrong",  name:"Armstrong",   color:"#E4002B", note:"Vinyl · tile · laminate",            logo:"images/Armstrong_orig_t.webp" },
  { id:"dreamweaver", name:"Dream Weaver", color:"#B0793A", note:"PET stain-proof carpet",           logo:"images/Dreamweaver_orig_t.webp" },
  { id:"dixiehome",  name:"Dixie Home",  color:"#8A5A66", note:"Designer broadloom carpet",          logo:"images/DixieGroup_orig_t.webp" },
  { id:"ivc",        name:"IVC",         color:"#5E7355", note:"Sheet vinyl & LVT",                  logo:"images/icv_us_orig_t.webp" },
];

const CATEGORIES = [
  { id:"Carpet",        label:"Carpet",        tex:"carpet", blurb:"Soft, warm, quiet underfoot",       palette:["#D8CBB2","#C7B796","#9C8C6B","#E7DFCB"] },
  { id:"Luxury Vinyl",  label:"Luxury Vinyl",  tex:"vinyl",  blurb:"100% waterproof, pet-proof",         palette:["#C2A276","#AE8C5E","#7E6038","#D6BC93"] },
  { id:"Hardwood",      label:"Hardwood",      tex:"wood",   blurb:"Timeless, refinishable real wood",   palette:["#B98B5E","#9C6E45","#5E3F26","#D2AD80"] },
  { id:"Laminate",      label:"Laminate",      tex:"wood",   blurb:"Durable wood look, scratch-tough",   palette:["#C7A063","#B0894C","#7C5C2C","#DCBA82"] },
  { id:"Tile",          label:"Tile",          tex:"tile",   blurb:"Stone & ceramic, made for water",    palette:["#ECE9E2","#DAD6CC","#A9A399","#C9C4BA"] },
];

/* palette = [base, mid, dark, light/grout-or-secondary] */
const PRODUCTS = [
  /* ---------------- MOHAWK — carpet ---------------- */
  { id:"mh-smartstrand-silk", name:"SmartStrand Silk Reserve", vendor:"mohawk", category:"Carpet", look:"Plush", tex:"carpet",
    price:4.79, featured:true, waterproof:false, petFriendly:true,
    desc:"Mohawk's softest triexta fiber — luxuriously soft with built-in, never-wash-out stain & soil protection. Ideal for bedrooms and family rooms.",
    specs:{ "Fiber":"SmartStrand Triexta", "Face weight":"60 oz/yd²", "Pile height":'0.65"', "Texture":"Plush twist", "Stain warranty":"Lifetime", "Made in":"USA" },
    metrics:{ faceWeight:60, durability:8, softness:10, stain:10 },
    colors:[ {name:"Alabaster", palette:["#E7DDCA","#D9CCB2","#BCAC8C","#F1EADB"]},
             {name:"Driftwood", palette:["#C9BBA2","#B6A687","#8E7E63","#DCD1BB"]},
             {name:"Pewter",    palette:["#A9A49A","#938E83","#6C6760","#BFBAB1"]} ] },

  { id:"mh-everstrand", name:"EverStrand Comfort", vendor:"mohawk", category:"Carpet", look:"Textured", tex:"carpet",
    price:2.99, featured:false, waterproof:false, petFriendly:true,
    desc:"Made from up to 100% recycled plastic bottles. Earth-friendly, durable PET fiber with all-day comfort and easy clean-up.",
    specs:{ "Fiber":"EverStrand PET", "Face weight":"45 oz/yd²", "Pile height":'0.55"', "Texture":"Textured loop", "Stain warranty":"15 yr", "Made in":"USA" },
    metrics:{ faceWeight:45, durability:7, softness:7, stain:8 },
    colors:[ {name:"Stonewash", palette:["#BDB5A6","#A79E8C","#7E7665","#D0C9BB"]},
             {name:"Mocha",     palette:["#8C6F57","#74583F","#4D3826","#A2876C"]} ] },

  { id:"mh-airo", name:"Air.o Unified Soft", vendor:"mohawk", category:"Carpet", look:"Plush", tex:"carpet",
    price:3.89, featured:false, waterproof:false, petFriendly:true,
    desc:"Hypoallergenic carpet with the pad built right in — no harsh latex odors, lighter to install, naturally low VOC.",
    specs:{ "Fiber":"Unified soft polyester", "Face weight":"50 oz/yd²", "Pile height":'0.60"', "Pad":"Built-in cushion", "Stain warranty":"Lifetime", "Made in":"USA" },
    metrics:{ faceWeight:50, durability:7, softness:9, stain:9 },
    colors:[ {name:"Cloud",  palette:["#E4DECF","#D4CCB8","#B2A88F","#EFE9DB"]},
             {name:"Greige", palette:["#C4BBA9","#AEA48F","#857B66","#D6CEBE"]},
             {name:"Slate",  palette:["#9A968D","#827E74","#5C5851","#B0ACA3"]} ] },

  /* ---------------- KARASTAN — carpet ---------------- */
  { id:"ka-luxe-velvet", name:"Luxe Velvet", vendor:"karastan", category:"Carpet", look:"Plush", tex:"carpet",
    price:6.49, featured:true, waterproof:false, petFriendly:false,
    desc:"Dense, dramatically soft SmartStrand velvet with a saxony finish — the look of a designer showroom underfoot.",
    specs:{ "Fiber":"SmartStrand Triexta", "Face weight":"68 oz/yd²", "Pile height":'0.70"', "Texture":"Velvet saxony", "Stain warranty":"Lifetime", "Made in":"USA" },
    metrics:{ faceWeight:68, durability:9, softness:10, stain:10 },
    colors:[ {name:"Champagne", palette:["#E5D8BE","#D6C5A4","#B39E78","#F0E7D3"]},
             {name:"Charcoal",  palette:["#6E6A63","#565249","#37342E","#827E76"]} ] },

  { id:"ka-natural-loop", name:"Natural Boucle", vendor:"karastan", category:"Carpet", look:"Berber", tex:"carpet",
    price:5.29, featured:false, waterproof:false, petFriendly:true,
    desc:"A refined wool-look berber loop with subtle flecks — tailored, durable, and quietly luxurious.",
    specs:{ "Fiber":"Wool blend", "Face weight":"42 oz/yd²", "Pile height":'0.40"', "Texture":"Level loop berber", "Stain warranty":"10 yr", "Made in":"USA" },
    metrics:{ faceWeight:42, durability:8, softness:6, stain:7 },
    colors:[ {name:"Oat",   palette:["#D7C9AC","#C3B292","#998966","#E4D9C1"]},
             {name:"Heath", palette:["#A99B86","#8F8169","#655A47","#BFB29D"]} ] },

  /* ---------------- DREAM WEAVER — carpet ---------------- */
  { id:"dw-petprotect", name:"PureColor Pet Protect", vendor:"dreamweaver", category:"Carpet", look:"Textured", tex:"carpet",
    price:3.49, featured:false, waterproof:true, petFriendly:true,
    desc:"Solution-dyed PET with a waterproof backing — spills, accidents and muddy paws wipe clean without staining the fiber.",
    specs:{ "Fiber":"PureColor PET", "Face weight":"52 oz/yd²", "Pile height":'0.58"', "Backing":"Waterproof", "Stain warranty":"Lifetime", "Made in":"USA" },
    metrics:{ faceWeight:52, durability:8, softness:8, stain:10 },
    colors:[ {name:"Sandbar", palette:["#D2C4A8","#BFAE8C","#94835F","#E1D6BE"]},
             {name:"Granite", palette:["#9D988E","#847F74","#5E5950","#B2ADA3"]},
             {name:"Walnut",  palette:["#8A6B4E","#6F5037","#492F1C","#A2856A"]} ] },

  { id:"dw-cobblestone", name:"Cobblestone Frieze", vendor:"dreamweaver", category:"Carpet", look:"Frieze", tex:"carpet",
    price:2.79, featured:false, waterproof:false, petFriendly:true,
    desc:"A casual, twisty frieze that hides footprints and vacuum marks — the workhorse for stairs and busy hallways.",
    specs:{ "Fiber":"PET", "Face weight":"40 oz/yd²", "Pile height":'0.62"', "Texture":"Frieze shag", "Stain warranty":"15 yr", "Made in":"USA" },
    metrics:{ faceWeight:40, durability:7, softness:8, stain:7 },
    colors:[ {name:"Toffee", palette:["#B59873","#9C7E58","#6E5538","#CBB290"]},
             {name:"Ash",    palette:["#A8A296","#908A7D","#665F53","#BEB8AC"]} ] },

  /* ---------------- DIXIE HOME — carpet ---------------- */
  { id:"dx-belle-epoque", name:"Belle Époque Pattern", vendor:"dixiehome", category:"Carpet", look:"Pattern", tex:"carpet",
    price:4.19, featured:true, waterproof:false, petFriendly:false,
    desc:"A cut-and-loop patterned carpet with quiet geometry — adds architecture to formal rooms and stairs.",
    specs:{ "Fiber":"Nylon", "Face weight":"48 oz/yd²", "Pile height":'0.52"', "Texture":"Cut & loop pattern", "Stain warranty":"Lifetime", "Made in":"USA" },
    metrics:{ faceWeight:48, durability:9, softness:7, stain:8 },
    colors:[ {name:"Linen", palette:["#DBD0B9","#C8BA9C","#9F8F6E","#E8DFCB"]},
             {name:"Storm", palette:["#999488","#7F7A6E","#585348","#AEA99D"]} ] },

  /* ---------------- MOHAWK / PERGO — luxury vinyl ---------------- */
  { id:"mh-solidtech-oak", name:"SolidTech Coastal Oak", vendor:"mohawk", category:"Luxury Vinyl", look:"Oak", tex:"vinyl",
    price:3.99, featured:true, waterproof:true, petFriendly:true,
    desc:"Rigid SPC core, 100% waterproof, with a realistic embossed oak grain. Installs over almost any subfloor — kitchens, baths, basements.",
    specs:{ "Core":"SPC rigid", "Wear layer":"20 mil", "Thickness":"6.5 mm", "Plank":'7\" × 48\"', "Install":"Click-lock floating", "Warranty":"Lifetime residential" },
    metrics:{ wearLayer:20, waterproof:10, scratch:9, comfort:6 },
    colors:[ {name:"Coastal Oak",  palette:["#C8A878","#B5915E","#856236","#DCC197"]},
             {name:"Driftwood",    palette:["#AFA899","#988F7F","#6F6757","#C5BEB0"]},
             {name:"Smoked Walnut",palette:["#7C6347","#634A30","#3E2C1B","#94795B"]} ] },

  { id:"mh-solidtech-plus", name:"SolidTech Plus Hickory", vendor:"mohawk", category:"Luxury Vinyl", look:"Hickory", tex:"vinyl",
    price:4.89, featured:false, waterproof:true, petFriendly:true,
    desc:"Thicker SolidTech Plus with an attached acoustic pad — quieter and warmer underfoot, with a 28 mil commercial-grade wear layer.",
    specs:{ "Core":"SPC + IXPE pad", "Wear layer":"28 mil", "Thickness":"8 mm", "Plank":'9\" × 60\"', "Install":"Click-lock floating", "Warranty":"Lifetime residential" },
    metrics:{ wearLayer:28, waterproof:10, scratch:10, comfort:8 },
    colors:[ {name:"Wheat Hickory", palette:["#C4A06A","#A9854F","#79572E","#D8BB8A"]},
             {name:"Char Hickory",  palette:["#6F5945","#52402F","#322619","#876F58"]} ] },

  { id:"pergo-extreme", name:"Pergo Extreme Wood", vendor:"pergo", category:"Luxury Vinyl", look:"Oak", tex:"vinyl",
    price:4.49, featured:true, waterproof:true, petFriendly:true,
    desc:"Pergo Extreme rigid vinyl — fully waterproof, dent-resistant, with extra-wide planks and a deep wire-brushed texture.",
    specs:{ "Core":"Rigid SPC", "Wear layer":"22 mil", "Thickness":"7 mm", "Plank":'8\" × 60\"', "Install":"Click-lock floating", "Warranty":"Lifetime + waterproof" },
    metrics:{ wearLayer:22, waterproof:10, scratch:9, comfort:7 },
    colors:[ {name:"Buckwheat",  palette:["#CBAE85","#B5965F","#866536","#E0C99E"]},
             {name:"Lakeshore",  palette:["#B3A892","#9A8E76","#6E6450","#C7BCA6"]},
             {name:"Espresso",   palette:["#5A4636","#43332585","#2A1F16","#6E594787"].slice(0,4).map(x=>x.slice(0,7))} ] },

  { id:"ivc-balance", name:"Balance Click LVT", vendor:"ivc", category:"Luxury Vinyl", look:"Oak", tex:"vinyl",
    price:3.29, featured:false, waterproof:true, petFriendly:true,
    desc:"Value-priced waterproof LVT with a comfortable flexible core — a smart pick for rentals and multifamily turns.",
    specs:{ "Core":"Flexible WPC", "Wear layer":"12 mil", "Thickness":"5 mm", "Plank":'6\" × 48\"', "Install":"Click-lock floating", "Warranty":"10 yr residential" },
    metrics:{ wearLayer:12, waterproof:10, scratch:7, comfort:7 },
    colors:[ {name:"Honey Oak", palette:["#CBA972","#B38F54","#83602F","#DEC195"]},
             {name:"Grey Wash", palette:["#ADA697","#948C7C","#6A6253","#C2BAAB"]} ] },

  { id:"arm-luxe-stone", name:"Armstrong Luxe Stone", vendor:"armstrong", category:"Luxury Vinyl", look:"Stone", tex:"tile",
    price:3.79, featured:false, waterproof:true, petFriendly:true,
    desc:"Vinyl tile with a honed-stone visual and grout-look bevels — the warmth of vinyl with the look of natural stone.",
    specs:{ "Core":"Rigid SPC", "Wear layer":"20 mil", "Thickness":"5 mm", "Tile":'12\" × 24\"', "Install":"Click-lock / glue", "Warranty":"Lifetime residential" },
    metrics:{ wearLayer:20, waterproof:10, scratch:8, comfort:6 },
    colors:[ {name:"Carrara",   palette:["#E8E4DC","#D6D1C6","#AAA499","#C7C2B8"]},
             {name:"Slate Grey",palette:["#5C605F","#474B4A","#2F3231","#6E7271"]} ] },

  /* ---------------- MULLICAN / BRUCE — hardwood ---------------- */
  { id:"mul-newtown-oak", name:"Newtown White Oak", vendor:"mullican", category:"Hardwood", look:"Oak", tex:"wood",
    price:7.95, featured:true, waterproof:false, petFriendly:false,
    desc:"Engineered white oak with a low-sheen matte finish and micro-bevel edges. Refined, durable, and ready for radiant heat.",
    specs:{ "Species":"White Oak", "Construction":"Engineered", "Width":'5\"', "Thickness":"1/2\"", "Finish":"Matte UV urethane", "Warranty":"50 yr finish" },
    metrics:{ hardness:9, refinish:7, waterproof:3, comfort:5 },
    colors:[ {name:"Natural",  palette:["#C9A878","#B8966A","#8A6A42","#DABF95"]},
             {name:"Wheat",    palette:["#BB9560","#A37C46","#73552B","#D0AE7C"]},
             {name:"Cinder",   palette:["#7A6650","#5E4C39","#3A2D20","#94806A"]} ] },

  { id:"mul-hillshire-hick", name:"Hillshire Hickory", vendor:"mullican", category:"Hardwood", look:"Hickory", tex:"wood",
    price:8.75, featured:false, waterproof:false, petFriendly:true,
    desc:"Rustic hand-scraped hickory — dramatic grain, knots and color movement that hides the wear of a busy household.",
    specs:{ "Species":"Hickory", "Construction":"Engineered", "Width":'6.5\"', "Thickness":"5/8\"", "Finish":"Hand-scraped", "Warranty":"50 yr finish" },
    metrics:{ hardness:10, refinish:7, waterproof:3, comfort:5 },
    colors:[ {name:"Saddle",  palette:["#B98B5E","#9C6E45","#5E3F26","#D2AD80"]},
             {name:"Pewter",  palette:["#8C7E6E","#6E6052","#453A2D","#A89A88"]} ] },

  { id:"bruce-natural-maple", name:"Bruce Natural Maple", vendor:"bruce", category:"Hardwood", look:"Maple", tex:"wood",
    price:6.49, featured:false, waterproof:false, petFriendly:false,
    desc:"Classic solid maple with a clean, light grain — brightens rooms and takes a refinish beautifully for decades.",
    specs:{ "Species":"Maple", "Construction":"Solid 3/4\"", "Width":'3.25\"', "Thickness":"3/4\"", "Finish":"Satin urethane", "Warranty":"Lifetime structural" },
    metrics:{ hardness:7, refinish:10, waterproof:2, comfort:5 },
    colors:[ {name:"Natural", palette:["#D8BC92","#C5A674","#977B4E","#E6D2AE"]},
             {name:"Gunstock",palette:["#9A6E45","#7C5532","#50341C","#B2885E"]} ] },

  { id:"bruce-hydropel", name:"Bruce Hydropel Oak", vendor:"bruce", category:"Hardwood", look:"Oak", tex:"wood",
    price:7.29, featured:true, waterproof:true, petFriendly:true,
    desc:"Real engineered oak engineered to resist water — top, bottom and edges are sealed so it stands up to spills and humidity.",
    specs:{ "Species":"White Oak", "Construction":"Engineered + Hydropel", "Width":'5\"', "Thickness":"1/2\"", "Finish":"Water-resistant matte", "Warranty":"50 yr finish" },
    metrics:{ hardness:9, refinish:6, waterproof:7, comfort:5 },
    colors:[ {name:"Sand Dune",  palette:["#C7AE85","#AF9362","#806038","#DCC59C"]},
             {name:"Stone Grey", palette:["#A59C8C","#8B8170","#615749","#BBB2A2"]} ] },

  /* ---------------- ARMSTRONG / PERGO — laminate ---------------- */
  { id:"mh-revwood", name:"RevWood Plus Oak", vendor:"mohawk", category:"Laminate", look:"Oak", tex:"wood",
    price:3.19, featured:true, waterproof:true, petFriendly:true,
    desc:"Mohawk RevWood — the real-wood look of laminate, now waterproof. GenuEdge wraps the plank edges so water can't get in.",
    specs:{ "Core":"HDF + waterproof seal", "AC rating":"AC4", "Thickness":"8 mm", "Plank":'7.5\" × 54\"', "Install":"UniClic floating", "Warranty":"Lifetime waterproof" },
    metrics:{ wearLayer:0, waterproof:9, scratch:9, comfort:6 },
    colors:[ {name:"Tawny Oak",  palette:["#C7A063","#B0894C","#7C5C2C","#DCBA82"]},
             {name:"Coffee Oak", palette:["#7C6044","#5E462E","#3A2A1A","#947A5C"]} ] },

  { id:"pergo-outlast", name:"Pergo Outlast+ Hickory", vendor:"pergo", category:"Laminate", look:"Hickory", tex:"wood",
    price:2.99, featured:false, waterproof:true, petFriendly:true,
    desc:"SpillProtect24 keeps spills on the surface for up to 24 hours. A tough AC4 laminate with deep, realistic hickory texture.",
    specs:{ "Core":"HDF SpillProtect", "AC rating":"AC4", "Thickness":"10 mm", "Plank":'7.5\" × 47\"', "Install":"Click floating", "Warranty":"Lifetime residential" },
    metrics:{ wearLayer:0, waterproof:8, scratch:8, comfort:6 },
    colors:[ {name:"Molasses", palette:["#A07A4E","#825D35","#553820","#B8945F"]},
             {name:"Amber",    palette:["#C49A5E","#AC8146","#7C5828","#D8B883"]} ] },

  { id:"arm-rigid-laminate", name:"Armstrong Rustics Premium", vendor:"armstrong", category:"Laminate", look:"Oak", tex:"wood",
    price:2.69, featured:false, waterproof:false, petFriendly:false,
    desc:"Budget-smart laminate with a high-definition oak print and beveled edges — a clean, bright wood look for any room.",
    specs:{ "Core":"HDF", "AC rating":"AC3", "Thickness":"8 mm", "Plank":'7.6\" × 47\"', "Install":"Click floating", "Warranty":"30 yr residential" },
    metrics:{ wearLayer:0, waterproof:5, scratch:7, comfort:5 },
    colors:[ {name:"Pale Oak",   palette:["#D2B888","#BD9F68","#8E6F3E","#E4CFA2"]},
             {name:"Gris",       palette:["#AEA493","#948A78","#6A6051","#C2B8A6"]} ] },

  /* ---------------- ARMSTRONG / IVC — tile & sheet ---------------- */
  { id:"arm-carrara-tile", name:"Armstrong Carrara Porcelain", vendor:"armstrong", category:"Tile", look:"Marble", tex:"tile",
    price:5.49, featured:true, waterproof:true, petFriendly:true,
    desc:"Through-body porcelain with a polished Carrara marble visual — the elegance of marble with none of the sealing or staining.",
    specs:{ "Material":"Porcelain", "PEI rating":"PEI 4", "Thickness":"10 mm", "Tile":'12\" × 24\"', "Finish":"Polished", "Warranty":"Lifetime" },
    metrics:{ hardness:10, waterproof:10, scratch:10, comfort:3 },
    colors:[ {name:"Bianco",  palette:["#EDEAE3","#DBD7CD","#ABA59A","#C9C4BA"]},
             {name:"Calacatta",palette:["#EAE7E0","#D7D2C7","#9C968B","#BFB9AE"]} ] },

  { id:"arm-slate-tile", name:"Armstrong Slate Ledger", vendor:"armstrong", category:"Tile", look:"Slate", tex:"tile",
    price:4.79, featured:false, waterproof:true, petFriendly:true,
    desc:"A textured slate-look porcelain with natural cleft shading — grippy underfoot and built for entryways and mudrooms.",
    specs:{ "Material":"Porcelain", "PEI rating":"PEI 5", "Thickness":"9 mm", "Tile":'12\" × 24\"', "Finish":"Matte textured", "Warranty":"Lifetime" },
    metrics:{ hardness:10, waterproof:10, scratch:10, comfort:3 },
    colors:[ {name:"Midnight", palette:["#52565595","#3E4241","#272A29","#63676695"].map(x=>x.slice(0,7))},
             {name:"Autumn",   palette:["#8C7359","#6E5740","#48372695","#A88C6E"].map(x=>x.slice(0,7))} ] },

  { id:"ivc-sheet-stone", name:"IVC Sheet Vinyl Stone", vendor:"ivc", category:"Tile", look:"Stone", tex:"tile",
    price:1.89, featured:false, waterproof:true, petFriendly:true,
    desc:"Continuous sheet vinyl in a travertine-stone look — seamless, 100% waterproof and the most budget-friendly water-safe floor.",
    specs:{ "Material":"Sheet vinyl", "Wear layer":"10 mil", "Thickness":"4 mm", "Width":'12 ft roll', "Install":"Glue / loose-lay", "Warranty":"10 yr residential" },
    metrics:{ wearLayer:10, waterproof:10, scratch:6, comfort:7 },
    colors:[ {name:"Travertine", palette:["#D9C5A3","#C7AF87","#9C8460","#E8DAC0"]},
             {name:"Greystone",  palette:["#B0A998","#968E7C","#6B6354","#C4BBA9"]} ] },
];

/* ---- carpet pad options for the Quality Lab ---- */
const PADS = [
  { id:"basic",   name:"Builder 6 lb",      thickness:0.31, density:6,  rebond:false, noise:4,  comfort:4,  life:6,  label:'5/16" · 6 lb rebond' },
  { id:"standard",name:"Standard 7/16 8 lb",thickness:0.44, density:8,  rebond:true,  noise:6,  comfort:7,  life:10, label:'7/16" · 8 lb rebond' },
  { id:"premium", name:"Premium 1/2 8 lb",  thickness:0.50, density:8,  rebond:true,  noise:8,  comfort:9,  life:12, label:'1/2" · 8 lb memory' },
  { id:"luxury",  name:"Luxury 1/2 10 lb",  thickness:0.50, density:10, rebond:true,  noise:10, comfort:10, life:15, label:'1/2" · 10 lb visco' },
];

/* ---- Inspiration gallery ----
   Drop room photos in images/gallery/ and list them here. The
   "Real rooms, real floors" section on the home page appears
   automatically once this has entries. span: "tall" | "wide" | "".
   e.g. { src:"images/gallery/living.jpg", label:"Living room", span:"tall" } */
const GALLERY = [];

/* convenience lookups */
const vendorById = id => VENDORS.find(v => v.id === id) || {name:id, color:"#888"};
const categoryById = id => CATEGORIES.find(c => c.id === id);
