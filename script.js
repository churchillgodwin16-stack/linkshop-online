
/* ============================================================
   LINKSHOP ONLINE — GEOGRAPHICAL BUSINESS DISCOVERY
   WORLD: 8 FEATURED + 3 ADS + 1 PERSONAL DISPLAY
   LOCAL: 12 GEOGRAPHICAL BUSINESS DISPLAYS

   IMPORTANT:
   - Local discovery contains no advertisements.
   - Local discovery has no fixed business-count limit.
   - The 12 large displays refresh as the visitor explores.
   - Smaller geographical previews remain discoverable.
   - Dragging a display never changes its real coordinates.
   - Demo businesses are demonstration data, not real accounts.
============================================================ */

const globeContainer = document.getElementById("globeViz");
const viewLabel = document.getElementById("viewLabel");
const detailPanel = document.getElementById("businessDetail");

const closeDetailButton = document.getElementById("closeDetail");
const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const resetButton = document.getElementById("resetGlobe");

let globeInstance = null;
let allPosts = [];
let visiblePosts = [];
let prominentIds = new Set();
let adIds = new Set();
let postById = new Map();

let refreshTimer = null;
let lastSelection = "";
let activePost = null;
let isShowroomOpen = false;
let isShowroomMinimized = false;
let isDraggingDisplay = false;

const LOCAL_DISPLAY_LIMIT = 12;
const WORLD_FEATURED_LIMIT = 8;
const WORLD_AD_LIMIT = 3;

const DISPLAY_WIDTH = 108;
const DISPLAY_HEIGHT = 74;
const DISPLAY_GAP = 13;

const OFFSET_STORAGE_KEY = "linkshop-display-offsets-v2";

let displayOffsets = {};

try {
  displayOffsets = JSON.parse(
    localStorage.getItem(OFFSET_STORAGE_KEY) || "{}"
  );
} catch {
  displayOffsets = {};
}

/* ============================================================
   1. POPULATED CITY LOCATIONS
============================================================ */

const cities = [
  ["Lagos","Nigeria",6.5244,3.3792],
  ["Abuja","Nigeria",9.0765,7.3986],
  ["Kano","Nigeria",12.0022,8.5920],
  ["Port Harcourt","Nigeria",4.8156,7.0498],
  ["Ibadan","Nigeria",7.3775,3.9470],
  ["Accra","Ghana",5.6037,-0.1870],
  ["Kumasi","Ghana",6.6885,-1.6244],
  ["Dakar","Senegal",14.7167,-17.4677],
  ["Abidjan","Ivory Coast",5.36,-4.0083],
  ["Nairobi","Kenya",-1.2921,36.8219],
  ["Mombasa","Kenya",-4.0435,39.6682],
  ["Addis Ababa","Ethiopia",8.9806,38.7578],
  ["Kampala","Uganda",0.3476,32.5825],
  ["Dar es Salaam","Tanzania",-6.7924,39.2083],
  ["Johannesburg","South Africa",-26.2041,28.0473],
  ["Cape Town","South Africa",-33.9249,18.4241],
  ["Cairo","Egypt",30.0444,31.2357],
  ["Casablanca","Morocco",33.5731,-7.5898],
  ["London","United Kingdom",51.5072,-0.1276],
  ["Manchester","United Kingdom",53.4808,-2.2426],
  ["Paris","France",48.8566,2.3522],
  ["Marseille","France",43.2965,5.3698],
  ["Berlin","Germany",52.52,13.405],
  ["Munich","Germany",48.1351,11.582],
  ["Madrid","Spain",40.4168,-3.7038],
  ["Barcelona","Spain",41.3874,2.1686],
  ["Rome","Italy",41.9028,12.4964],
  ["Amsterdam","Netherlands",52.3676,4.9041],
  ["Istanbul","Turkey",41.0082,28.9784],
  ["Dubai","United Arab Emirates",25.2048,55.2708],
  ["Riyadh","Saudi Arabia",24.7136,46.6753],
  ["Doha","Qatar",25.2854,51.531],
  ["Mumbai","India",19.076,72.8777],
  ["Delhi","India",28.6139,77.209],
  ["Bengaluru","India",12.9716,77.5946],
  ["Karachi","Pakistan",24.8607,67.0011],
  ["Dhaka","Bangladesh",23.8103,90.4125],
  ["Singapore","Singapore",1.3521,103.8198],
  ["Bangkok","Thailand",13.7563,100.5018],
  ["Jakarta","Indonesia",-6.2088,106.8456],
  ["Manila","Philippines",14.5995,120.9842],
  ["Tokyo","Japan",35.6762,139.6503],
  ["Osaka","Japan",34.6937,135.5023],
  ["Seoul","South Korea",37.5665,126.978],
  ["Beijing","China",39.9042,116.4074],
  ["Shanghai","China",31.2304,121.4737],
  ["Hong Kong","China",22.3193,114.1694],
  ["Sydney","Australia",-33.8688,151.2093],
  ["Melbourne","Australia",-37.8136,144.9631],
  ["Auckland","New Zealand",-36.8509,174.7645],
  ["New York","United States",40.7128,-74.006],
  ["Los Angeles","United States",34.0522,-118.2437],
  ["Chicago","United States",41.8781,-87.6298],
  ["Miami","United States",25.7617,-80.1918],
  ["Houston","United States",29.7604,-95.3698],
  ["Toronto","Canada",43.6532,-79.3832],
  ["Vancouver","Canada",49.2827,-123.1207],
  ["Mexico City","Mexico",19.4326,-99.1332],
  ["São Paulo","Brazil",-23.5505,-46.6333],
  ["Rio de Janeiro","Brazil",-22.9068,-43.1729],
  ["Buenos Aires","Argentina",-34.6037,-58.3816],
  ["Santiago","Chile",-33.4489,-70.6693]
];

/* ============================================================
   2. BUSINESS DISPLAY CONTENT
============================================================ */

const contentTypes = [
  {type:"SHOP",category:"Fashion",name:"Fashion Collection",image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700"},
  {type:"SHOP",category:"Footwear",name:"Footwear Collection",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"},
  {type:"SHOP",category:"Technology",name:"Electronics Display",image:"https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700"},
  {type:"SHOP",category:"Furniture",name:"Furniture Collection",image:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700"},
  {type:"SHOP",category:"Food",name:"Food and Dining",image:"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700"},
  {type:"SHOP",category:"Beauty",name:"Beauty Products",image:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700"},
  {type:"OFFICE",category:"Creative",name:"Creative Portfolio",image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=700"},
  {type:"OFFICE",category:"Professional",name:"Professional Services",image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=700"},
  {type:"OFFICE",category:"Construction",name:"Construction Projects",image:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=700"},
  {type:"SHOP",category:"Mobile",name:"Mobile Phone Collection",image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700"},
  {type:"SHOP",category:"Jewellery",name:"Jewellery Collection",image:"https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=700"},
  {type:"OFFICE",category:"Travel",name:"Travel Services",image:"https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=700"}
];

/* ============================================================
   3. GENERATE 2,000 DEMONSTRATION BUSINESSES
============================================================ */

function seededRandom(seed) {
  let value = seed;

  return function() {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function generatePosts() {
  const posts = [];
  let index = 0;

  cities.forEach((city, cityIndex) => {
    const [cityName,country,centerLat,centerLng] = city;
    const random = seededRandom(cityIndex + 721);
    const count = cityIndex < 14 ? 33 : 32;

    for (let i = 0; i < count && index < 2000; i++) {
      const content = contentTypes[
        Math.floor(random() * contentTypes.length)
      ];

      const angle = random() * Math.PI * 2;
      const distance = 0.025 + Math.sqrt(random()) * 0.32;

      const lat = Math.max(-84,Math.min(84,
        centerLat + Math.cos(angle) * distance
      ));

      const lng = centerLng +
        (Math.sin(angle) * distance) /
        Math.max(0.2,Math.cos(centerLat * Math.PI / 180));

      posts.push({
        id:`LS-${String(index + 1).padStart(5,"0")}`,
        name:`${cityName} ${content.name} ${i + 1}`,
        type:content.type,
        category:content.category,
        city:cityName,
        country,
        lat,
        lng,
        image:content.image,
        sponsored:i % 17 === 0,
        description:`${content.category} ${content.type.toLowerCase()} demonstration in ${cityName}, ${country}.`,
        demoAccount:`@${cityName.toLowerCase().replace(/\s/g,"")}_business_${i + 1}`,
        isDemo:true
      });

      index++;
    }
  });

  return posts;
}

allPosts = generatePosts();
postById = new Map(allPosts.map(post => [post.id,post]));

console.log("LinkShop demonstration businesses:",allPosts.length);

/* ============================================================
   4. GEOGRAPHICAL DISTANCE AND DISCOVERY RANGE
============================================================ */

function distanceBetween(lat1,lng1,lat2,lng2) {
  const rad = value => value * Math.PI / 180;

  const a = rad(lat1);
  const b = rad(lat2);
  const delta = rad(lng2 - lng1);

  const cosine =
    Math.sin(a) * Math.sin(b) +
    Math.cos(a) * Math.cos(b) * Math.cos(delta);

  return Math.acos(
    Math.max(-1,Math.min(1,cosine))
  ) * 180 / Math.PI;
}

/*
  The discovery radius changes continuously with zoom.
  There is no ten-business geographical limit.
  At close zoom, the system searches a smaller area.
  At wider zoom, it searches a wider area.
*/

function getDiscoveryRadius(altitude) {
  return Math.max(
    0.08,
    Math.min(180, altitude * 32)
  );
}

function getDiscoveryLevel(altitude) {
  if (altitude > 2.3) return "world";
  if (altitude > 1.35) return "continent";
  if (altitude > 0.78) return "country";
  if (altitude > 0.38) return "region";
  return "neighbourhood";
}

/*
  Only businesses in the viewed geographical area are
  eligible for local discovery. The visible hemisphere
  check prevents businesses on the opposite side of Earth
  from appearing as if they were in front of the visitor.
*/

function findNearbyPosts(pov,altitude) {
  const radius = getDiscoveryRadius(altitude);
  const results = [];

  for (const post of allPosts) {
    const distance = distanceBetween(
      pov.lat,pov.lng,post.lat,post.lng
    );

    if (distance > radius) continue;
    if (distance > 90) continue;

    results.push({post,distance});
  }

  results.sort((a,b) => a.distance - b.distance);

  return results;
}

/* ============================================================
   5. WORLDWIDE OPENING DISPLAYS
============================================================ */

/*
  These are temporary front-page displays.
  They are not permanent stories.
  The local discovery system replaces them when the
  visitor moves into a geographical area.
*/

function selectWorldFeatured() {
  const selected = [];
  const usedCountries = new Set();

  const candidates = allPosts.filter(post => !post.sponsored);

  for (const post of candidates) {
    if (usedCountries.has(post.country)) continue;

    selected.push(post);
    usedCountries.add(post.country);

    if (selected.length >= WORLD_FEATURED_LIMIT) break;
  }

  return selected;
}

function selectWorldAdvertisements() {
  return allPosts
    .filter(post => post.sponsored)
    .slice(0,WORLD_AD_LIMIT)
    .map((post,index) => ({
      ...post,
      id:`WORLD-ADVERTISEMENT-${index + 1}`,
      isGlobalAd:true,
      sponsored:true
    }));
}

function createPersonalDisplay() {
  return {
    id:"LINKSHOP-PERSONAL-PLACEHOLDER",
    name:"Your business display",
    type:"PROFILE",
    category:"Your space",
    city:"Your location",
    country:"",
    lat:0,
    lng:0,
    image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=700",
    description:"Your personal LinkShop business display will appear here.",
    demoAccount:"Your profile",
    isPersonalPlaceholder:true
  };
}

/* ============================================================
   6. SELECT THE 12 LOCAL LARGE DISPLAYS
============================================================ */

/*
  IMPORTANT:
  - Twelve is the number of LARGE DISPLAY POSITIONS.
  - It is NOT the total number of local businesses.
  - All other nearby posts remain available as small previews.
  - No local advertisements are inserted.
  - The 12 positions refresh as the visitor explores.
*/

function selectLocalProminentPosts(candidates) {
  return candidates
    .filter(item => !item.post.sponsored)
    .slice(0,LOCAL_DISPLAY_LIMIT)
    .map(item => item.post);
}

function selectLocalBackgroundPosts(
  candidates,
  prominentSet,
  limit = 100
) {
  const result = [];

  for (const item of candidates) {
    if (prominentSet.has(item.post.id)) continue;

    result.push(item.post);

    if (result.length >= limit) break;
  }

  return result;
}

/* ============================================================
   7. LANDSCAPE DISPLAY ELEMENTS
============================================================ */

function createPostElement(post) {
  const isProminent = prominentIds.has(post.id);
  const isAd = adIds.has(post.id);

  const element = document.createElement("div");

  element.className = "globe-business";
  element.classList.add(
    isProminent ? "prominent-business" : "background-business"
  );

  if (isAd) element.classList.add("advertisement-business");

  element.dataset.postId = post.id;

  const shell = document.createElement("div");
  shell.className = "display-shell";

  const image = document.createElement("img");
  image.src = post.image;
  image.alt = post.name;
  image.draggable = false;
  image.decoding = "async";
  image.loading = isProminent ? "eager" : "lazy";

  const caption = document.createElement("div");
  caption.className = "display-caption";

  const name = document.createElement("span");
  name.className = "display-name";
  name.textContent = post.name;

  const location = document.createElement("span");
  location.className = "display-location";
  location.textContent = [post.city,post.country]
    .filter(Boolean).join(", ");

  caption.append(name,location);
  shell.append(image,caption);

  if (isProminent) {
    const tag = document.createElement("span");
    tag.className = "display-tag";
    tag.textContent = isAd
      ? "ADVERTISEMENT"
      : post.type === "PROFILE"
        ? "YOUR SPACE"
        : post.type;

    shell.appendChild(tag);

    const anchor = document.createElement("span");
    anchor.className = "display-anchor";
    element.appendChild(anchor);

    const connector = document.createElement("span");
    connector.className = "display-connector";
    element.appendChild(connector);
  }

  element.appendChild(shell);

  if (isProminent && !post.isPersonalPlaceholder) {
    enableDisplayDragging(element,post);
  }

  return element;
}

/* ============================================================
   8. DISPLAY DRAGGING
============================================================ */

/*
  Dragging changes only the visual screen offset.
  It never changes post.lat or post.lng.
  The position is remembered on this device.
*/

function saveDisplayOffsets() {
  try {
    localStorage.setItem(
      OFFSET_STORAGE_KEY,
      JSON.stringify(displayOffsets)
    );
  } catch(error) {
    console.warn("Could not save display positions.",error);
  }
}

function enableDisplayDragging(element,post) {
  const shell = element.querySelector(".display-shell");
  if (!shell) return;

  let startX = 0;
  let startY = 0;
  let originalX = 0;
  let originalY = 0;
  let didMove = false;

  const saved = displayOffsets[post.id] || {x:0,y:0};

  shell.dataset.offsetX = saved.x;
  shell.dataset.offsetY = saved.y;

  shell.addEventListener("pointerdown",event => {
    if (event.button !== undefined && event.button !== 0) return;

    event.stopPropagation();

    startX = event.clientX;
    startY = event.clientY;

    originalX = Number(shell.dataset.offsetX || 0);
    originalY = Number(shell.dataset.offsetY || 0);

    didMove = false;
    isDraggingDisplay = false;

    shell.setPointerCapture?.(event.pointerId);
  });

  shell.addEventListener("pointermove",event => {
    if (!shell.hasPointerCapture?.(event.pointerId)) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (Math.hypot(dx,dy) > 5) {
      didMove = true;
      isDraggingDisplay = true;
    }

    if (!didMove) return;

    const nextX = originalX + dx;
    const nextY = originalY + dy;

    shell.dataset.offsetX = nextX;
    shell.dataset.offsetY = nextY;

    applyDisplayOffset(element,nextX,nextY);
  });

  const finishDrag = event => {
    if (!shell.hasPointerCapture?.(event.pointerId)) return;

    if (didMove) {
      const x = Number(shell.dataset.offsetX || 0);
      const y = Number(shell.dataset.offsetY || 0);

      displayOffsets[post.id] = {x,y};
      saveDisplayOffsets();
    }

    try {
      shell.releasePointerCapture(event.pointerId);
    } catch {}

    setTimeout(() => {
      isDraggingDisplay = false;
    },80);
  };

  shell.addEventListener("pointerup",finishDrag);
  shell.addEventListener("pointercancel",finishDrag);

  shell.addEventListener("click",event => {
    event.stopPropagation();

    if (isDraggingDisplay) return;

    openPost(post);
  });
}

function applyDisplayOffset(element,dx,dy) {
  const shell = element.querySelector(".display-shell");
  const connector = element.querySelector(".display-connector");

  if (!shell) return;

  shell.style.transform =
    `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;

  if (connector) {
    const length = Math.hypot(dx,dy);
    const angle = Math.atan2(dy,dx) * 180 / Math.PI;

    connector.style.width = `${length}px`;
    connector.style.transform = `rotate(${angle}deg)`;
  }
}

/* ============================================================
   9. DISPLAY AND SHOWROOM STYLES
============================================================ */

function addDisplayStyles() {
  if (document.getElementById("linkshop-control-styles")) return;

  const style = document.createElement("style");
  style.id = "linkshop-control-styles";

  style.textContent = `
    #globeViz {
      overflow:hidden;
      touch-action:none;
      user-select:none;
      -webkit-user-select:none;
    }

    .globe-business {
      position:relative;
      display:block;
      overflow:visible;
      pointer-events:none;
      transform-origin:center;
      color:white;
      font-family:Arial,sans-serif;
      backface-visibility:hidden;
      contain:layout style;
    }

    .prominent-business {
      width:${DISPLAY_WIDTH}px;
      height:${DISPLAY_HEIGHT}px;
      opacity:1;
      z-index:10;
      pointer-events:auto;
    }

    .background-business {
      width:30px;
      height:21px;
      opacity:.82;
    }

    .display-shell {
      position:absolute;
      left:50%;
      top:50%;
      width:${DISPLAY_WIDTH}px;
      height:${DISPLAY_HEIGHT}px;
      overflow:hidden;
      transform:translate(-50%,-50%);
      background:#071426;
      color:white;
      border:1px solid rgba(100,225,255,.95);
      border-radius:8px;
      box-shadow:0 0 12px rgba(0,180,255,.5);
      backface-visibility:hidden;
      touch-action:pan-y;
      cursor:grab;
      will-change:transform;
    }

    .display-shell:active {
      cursor:grabbing;
    }

    .background-business .display-shell {
      width:30px;
      height:21px;
      border:1px solid rgba(120,205,255,.75);
      border-radius:4px;
      box-shadow:0 0 5px rgba(0,160,255,.3);
      cursor:pointer;
    }

    .advertisement-business .display-shell {
      border:2px solid #f2c76c;
      box-shadow:0 0 13px rgba(255,190,70,.5);
    }

    .globe-business img {
      width:100%;
      height:100%;
      display:block;
      object-fit:cover;
      pointer-events:none;
    }

    .display-caption {
      position:absolute;
      left:0;
      right:0;
      bottom:0;
      display:flex;
      flex-direction:column;
      gap:1px;
      padding:12px 5px 4px;
      background:linear-gradient(transparent,rgba(0,0,0,.92));
      pointer-events:none;
    }

    .display-name {
      font-size:8px;
      line-height:1.2;
      font-weight:700;
      white-space:nowrap;
      overflow:hidden;
      text-overflow:ellipsis;
    }

    .display-location {
      font-size:7px;
      opacity:.85;
    }

    .background-business .display-caption {
      padding:4px 2px 2px;
    }

    .background-business .display-name {
      font-size:5px;
    }

    .background-business .display-location {
      display:none;
    }

    .display-tag {
      position:absolute;
      top:3px;
      left:3px;
      padding:2px 4px;
      border-radius:3px;
      background:rgba(0,100,160,.94);
      font-size:6px;
      font-weight:800;
      pointer-events:none;
    }

    .advertisement-business .display-tag {
      background:#94600d;
      color:#fff4d2;
    }

    .display-anchor {
      position:absolute;
      left:50%;
      top:50%;
      width:7px;
      height:7px;
      margin:-3.5px 0 0 -3.5px;
      border-radius:50%;
      background:#71e5ff;
      border:1px solid white;
      box-shadow:0 0 9px 3px rgba(50,210,255,.85);
      z-index:2;
      pointer-events:none;
    }

    .display-connector {
      position:absolute;
      left:50%;
      top:50%;
      height:1.5px;
      width:0;
      background:rgba(100,220,255,.9);
      transform-origin:0 50%;
      z-index:1;
      box-shadow:0 0 5px rgba(50,210,255,.7);
      pointer-events:none;
    }

    #linkshop-showroom {
      position:fixed;
      inset:0;
      z-index:99999;
      display:none;
      flex-direction:column;
      background:#06101e;
      color:#fff;
      font-family:Arial,sans-serif;
    }

    #linkshop-showroom.open {
      display:flex;
    }

    #linkshop-showroom.minimized {
      inset:auto 12px 12px auto;
      width:min(320px,calc(100vw - 24px));
      height:64px;
      border:1px solid rgba(100,210,255,.65);
      border-radius:12px;
      overflow:hidden;
      box-shadow:0 8px 30px rgba(0,0,0,.5);
    }

    .ls-showroom-top {
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:10px;
      padding:12px 14px;
      min-height:56px;
      background:#0b1b30;
      border-bottom:1px solid rgba(130,200,255,.18);
    }

    .ls-showroom-title {
      min-width:0;
      font-size:14px;
      font-weight:700;
      overflow:hidden;
      text-overflow:ellipsis;
      white-space:nowrap;
    }

    .ls-showroom-actions {
      display:flex;
      align-items:center;
      gap:7px;
      flex-shrink:0;
    }

    .ls-showroom-actions button {
      border:1px solid rgba(150,210,255,.35);
      background:#142b45;
      color:white;
      border-radius:8px;
      padding:8px 10px;
      font-size:12px;
    }

    .ls-showroom-body {
      flex:1;
      min-height:0;
      overflow:auto;
      padding:16px;
    }

    .ls-showroom-body img {
      width:100%;
      max-height:65vh;
      object-fit:contain;
      border-radius:12px;
      background:#000;
    }

    .ls-showroom-info {
      padding:12px 2px;
      line-height:1.5;
    }

    .ls-showroom-save {
      border:1px solid #54c9ff;
      background:#123d5b;
      color:white;
      border-radius:9px;
      padding:10px 16px;
      margin:8px 0 18px;
      font-weight:700;
    }

    .ls-showroom-save.saved {
      background:#155c45;
      border-color:#49d49c;
    }

    #linkshop-showroom.minimized .ls-showroom-body {
      display:none;
    }

    #linkshop-showroom.minimized .ls-showroom-top {
      min-height:64px;
      border:0;
    }
  `;

  document.head.appendChild(style);
}

/* ============================================================
   10. AUTOMATIC DISPLAY SEPARATION
============================================================ */

function rectanglesOverlap(a,b,gap) {
  return !(
    a.right + gap < b.left ||
    a.left - gap > b.right ||
    a.bottom + gap < b.top ||
    a.top - gap > b.bottom
  );
}

function getDisplayCandidates() {
  return [
    [0,0],
    [0,-95],
    [0,95],
    [-125,0],
    [125,0],
    [-125,-95],
    [125,-95],
    [-125,95],
    [125,95],
    [0,-190],
    [0,190],
    [-250,0],
    [250,0],
    [-250,-95],
    [250,-95],
    [-250,95],
    [250,95],
    [-125,-190],
    [125,-190],
    [-125,190],
    [125,190]
  ];
}

function layoutProminentDisplays() {
  if (!globeInstance || !globeContainer) return;

  const elements = Array.from(
    globeContainer.querySelectorAll(
      ".globe-business.prominent-business"
    )
  );

  if (!elements.length) return;

  const candidates = getDisplayCandidates();
  const placed = [];
  const bounds = globeContainer.getBoundingClientRect();

  const items = elements.map(element => {
    const id = element.dataset.postId;
    const post = visiblePosts.find(item => item.id === id);

    if (!post) return null;

    const screen = globeInstance.getScreenCoords(
      post.lat,post.lng,0.018
    );

    if (!screen || !Number.isFinite(screen.x) ||
        !Number.isFinite(screen.y)) {
      return null;
    }

    return {element,post,x:screen.x,y:screen.y};
  }).filter(Boolean);

  for (const item of items) {
    const shell = item.element.querySelector(".display-shell");
    if (!shell) continue;

    const saved = displayOffsets[item.post.id] || {x:0,y:0};

    /*
      User-arranged positions take priority.
      Automatic layout is used for displays not manually moved.
    */

    if (saved.x || saved.y) {
      applyDisplayOffset(item.element,saved.x,saved.y);

      placed.push({
        left:item.x + saved.x - DISPLAY_WIDTH / 2,
        right:item.x + saved.x + DISPLAY_WIDTH / 2,
        top:item.y + saved.y - DISPLAY_HEIGHT / 2,
        bottom:item.y + saved.y + DISPLAY_HEIGHT / 2
      });

      continue;
    }

    let best = null;
    let bestScore = Infinity;

    for (const [dx,dy] of candidates) {
      const rect = {
        left:item.x + dx - DISPLAY_WIDTH / 2,
        right:item.x + dx + DISPLAY_WIDTH / 2,
        top:item.y + dy - DISPLAY_HEIGHT / 2,
        bottom:item.y + dy + DISPLAY_HEIGHT / 2
      };

      let collision = false;

      for (const other of placed) {
        if (rectanglesOverlap(rect,other,DISPLAY_GAP)) {
          collision = true;
          break;
        }
      }

      if (collision) continue;

      const outside =
        Math.max(0,bounds.left - rect.left) +
        Math.max(0,rect.right - bounds.right) +
        Math.max(0,bounds.top - rect.top) +
        Math.max(0,rect.bottom - bounds.bottom);

      const score = Math.hypot(dx,dy) + outside * 4;

      if (score < bestScore) {
        bestScore = score;
        best = {dx,dy,rect};
      }
    }

    if (!best) {
      best = {
        dx:0,
        dy:0,
        rect:{
          left:item.x - DISPLAY_WIDTH / 2,
          right:item.x + DISPLAY_WIDTH / 2,
          top:item.y - DISPLAY_HEIGHT / 2,
          bottom:item.y + DISPLAY_HEIGHT / 2
        }
      };
    }

    applyDisplayOffset(item.element,best.dx,best.dy);
    placed.push(best.rect);
  }
}

/* ============================================================
   11. FULL-SCREEN BUSINESS SHOWROOM
============================================================ */

function createShowroom() {
  let showroom = document.getElementById("linkshop-showroom");

  if (showroom) return showroom;

  showroom = document.createElement("section");
  showroom.id = "linkshop-showroom";

  const top = document.createElement("div");
  top.className = "ls-showroom-top";

  const title = document.createElement("div");
  title.className = "ls-showroom-title";
  title.id = "ls-showroom-title";
  title.textContent = "Business display";

  const actions = document.createElement("div");
  actions.className = "ls-showroom-actions";

  const minimize = document.createElement("button");
  minimize.type = "button";
  minimize.id = "ls-minimize";
  minimize.textContent = "Minimize";

  const close = document.createElement("button");
  close.type = "button";
  close.id = "ls-close";
  close.textContent = "Cancel";

  actions.append(minimize,close);
  top.append(title,actions);

  const body = document.createElement("div");
  body.className = "ls-showroom-body";
  body.id = "ls-showroom-body";

  showroom.append(top,body);
  document.body.appendChild(showroom);

  close.addEventListener("click",closeShowroom);

  minimize.addEventListener("click",() => {
    isShowroomMinimized = !isShowroomMinimized;

    showroom.classList.toggle(
      "minimized",isShowroomMinimized
    );

    minimize.textContent =
      isShowroomMinimized ? "Expand" : "Minimize";
  });

  return showroom;
}

function openPost(post) {
  if (!post) return;

  activePost = post;
  isShowroomOpen = true;
  isShowroomMinimized = false;

  const showroom = createShowroom();

  showroom.classList.add("open");
  showroom.classList.remove("minimized");

  showroom.querySelector("#ls-minimize").textContent = "Minimize";
  showroom.querySelector("#ls-showroom-title").textContent = post.name;

  const body = showroom.querySelector("#ls-showroom-body");
  body.replaceChildren();

  const info = document.createElement("div");
  info.className = "ls-showroom-info";

  const type = document.createElement("p");
  type.textContent = `${post.type} · ${post.category}`;

  const heading = document.createElement("h2");
  heading.textContent = post.name;

  const location = document.createElement("p");
  location.textContent = [post.city,post.country]
    .filter(Boolean).join(", ");

  const description = document.createElement("p");
  description.textContent = post.description;

  const account = document.createElement("p");
  account.textContent = `Business profile: ${post.demoAccount}`;

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "ls-showroom-save";
  saveButton.textContent = "Save";

  const savedKey = `linkshop-saved-${post.id}`;

  if (localStorage.getItem(savedKey) === "yes") {
    saveButton.textContent = "Saved";
    saveButton.classList.add("saved");
  }

  saveButton.addEventListener("click",() => {
    localStorage.setItem(savedKey,"yes");
    saveButton.textContent = "Saved";
    saveButton.classList.add("saved");
  });

  info.append(
    type,heading,location,description,account,saveButton
  );

  const image = document.createElement("img");
  image.src = post.image;
  image.alt = post.name;

  const extra = document.createElement("div");
  extra.className = "ls-showroom-info";

  const coordinates = document.createElement("p");
  coordinates.textContent =
    `Business location: ${post.lat.toFixed(5)}, ${post.lng.toFixed(5)}`;

  const demoNote = document.createElement("p");
  demoNote.textContent = post.isDemo
    ? "Demonstration business display."
    : "Business display.";

  extra.append(coordinates,demoNote);

  if (post.sponsored) {
    const sponsored = document.createElement("p");
    sponsored.textContent = "Sponsored advertisement";
    info.insertBefore(sponsored,saveButton);
  }

  body.append(info,image,extra);
}

function closeShowroom() {
  const showroom = document.getElementById("linkshop-showroom");

  if (showroom) {
    showroom.classList.remove("open","minimized");
  }

  activePost = null;
  isShowroomOpen = false;
  isShowroomMinimized = false;

  lastSelection = "";
  updateDiscovery(true);
}

/* ============================================================
   12. DISCOVERY UPDATE
============================================================ */

function updateDiscovery(force = false) {
  if (!globeInstance || isShowroomOpen) return;

  const pov = globeInstance.pointOfView();
  const altitude = pov.altitude;
  const level = getDiscoveryLevel(altitude);

  /*
    Refresh based on both viewing position and zoom.
    Smaller movement is also allowed to update the local
    selection, so nearby displays can move into the 12 slots.
  */

  const selectionKey = [
    level,
    Math.round(pov.lat * 10) / 10,
    Math.round(pov.lng * 10) / 10,
    Math.round(altitude * 20) / 20
  ].join(":");

  if (!force && selectionKey === lastSelection) {
    layoutProminentDisplays();
    return;
  }

  lastSelection = selectionKey;

  let prominent = [];
  let backgrounds = [];
  let advertisements = [];

  if (level === "world") {
    prominent = selectWorldFeatured();
    advertisements = selectWorldAdvertisements();

    prominentIds = new Set([
      ...prominent.map(post => post.id),
      ...advertisements.map(post => post.id),
      "LINKSHOP-PERSONAL-PLACEHOLDER"
    ]);

    adIds = new Set(
      advertisements.map(post => post.id)
    );

    const personal = createPersonalDisplay();

    visiblePosts = [
      ...prominent,
      ...advertisements,
      personal
    ];
  } else {
    const candidates = findNearbyPosts(pov,altitude);

    prominent = selectLocalProminentPosts(candidates);

    prominentIds = new Set(
      prominent.map(post => post.id)
    );

    /* No advertisements are added in local discovery. */
    adIds = new Set();

    backgrounds = selectLocalBackgroundPosts(
      candidates,
      prominentIds,
      100
    );

    visiblePosts = [
      ...prominent,
      ...backgrounds
    ];
  }

  globeInstance
    .htmlElementsData(visiblePosts)
    .htmlLat(post => post.lat)
    .htmlLng(post => post.lng)
    .htmlAltitude(() => 0.018)
    .htmlElement(createPostElement);

  if (viewLabel) {
    const labels = {
      world:"Worldwide discovery",
      continent:"Continental discovery",
      country:"Country discovery",
      region:"Regional discovery",
      neighbourhood:"Neighbourhood discovery"
    };

    viewLabel.textContent = labels[level];
  }

  requestAnimationFrame(() => {
    layoutProminentDisplays();
  });

  console.log(
    "LinkShop discovery:",
    level,
    "| Large displays:",
    prominent.length,
    "| Local previews:",
    backgrounds.length,
    "| Local ads: 0"
  );
}

/* ============================================================
   13. GENTLE DISCOVERY REFRESH
============================================================ */

function scheduleDiscoveryUpdate() {
  if (isShowroomOpen || isDraggingDisplay) return;

  clearTimeout(refreshTimer);

  refreshTimer = setTimeout(() => {
    updateDiscovery(false);
  },120);
}

/* ============================================================
   14. TAP DETECTION FOR BACKGROUND PREVIEWS
============================================================ */

function setupBackgroundTapDetection() {
  let start = null;
  let moved = false;

  globeContainer.addEventListener("pointerdown",event => {
    if (event.target.closest(".prominent-business")) return;

    start = {
      x:event.clientX,
      y:event.clientY,
      pointerId:event.pointerId
    };

    moved = false;
  },{passive:true});

  globeContainer.addEventListener("pointermove",event => {
    if (!start) return;

    if (
      Math.hypot(
        event.clientX - start.x,
        event.clientY - start.y
      ) > 8
    ) {
      moved = true;
    }
  },{passive:true});

  globeContainer.addEventListener("pointerup",event => {
    if (!start) return;

    if (!moved) {
      const element = event.target.closest(
        ".globe-business.background-business"
      );

      if (element) {
        const post = postById.get(element.dataset.postId);
        if (post) openPost(post);
      }
    }

    start = null;
  },{passive:true});

  globeContainer.addEventListener("pointercancel",() => {
    start = null;
    moved = true;
  },{passive:true});
}

/* ============================================================
   15. CITY POPULATION LIGHTS
============================================================ */

const populationLights = cities.map((city,index) => ({
  id:`POP-${index}`,
  city:city[0],
  country:city[1],
  lat:city[2],
  lng:city[3],
  activity:index % 4 === 0 ? 1.5 : 1
}));

/* ============================================================
   16. GLOBE INITIALIZATION
============================================================ */

function createGlobe() {
  if (!globeContainer || typeof Globe !== "function") {
    console.error("Globe library or globe container is missing.");
    return;
  }

  addDisplayStyles();

  const loading = globeContainer.querySelector(".globe-loading");

  globeInstance = Globe()(globeContainer)
    .globeImageUrl(
      "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
    )
    .bumpImageUrl(
      "https://unpkg.com/three-globe/example/img/earth-topology.png"
    )
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true)
    .atmosphereColor("#38bdf8")
    .atmosphereAltitude(0.18)

    .pointsData(allPosts)
    .pointLat(post => post.lat)
    .pointLng(post => post.lng)
    .pointAltitude(0.006)
    .pointRadius(0.012)
    .pointColor(() => "#5ce5ff")
    .pointsMerge(true)

    .ringsData(populationLights)
    .ringLat(city => city.lat)
    .ringLng(city => city.lng)
    .ringColor(() => t => `rgba(55,215,255,${1 - t})`)
    .ringMaxRadius(city => city.activity * 2.5)
    .ringPropagationSpeed(() => 0.65)
    .ringRepeatPeriod(() => 1700)

    .labelsData(cities.map(city => ({
      city:city[0],
      lat:city[2],
      lng:city[3]
    })))
    .labelLat(city => city.lat)
    .labelLng(city => city.lng)
    .labelText(city => city.city)
    .labelSize(0.42)
    .labelDotRadius(0.1)
    .labelColor(() => "rgba(190,235,255,.9)")
    .labelResolution(2)

    .htmlTransitionDuration(120);

  if (loading) loading.remove();

  globeInstance.pointOfView(
    {lat:18,lng:10,altitude:2.65},
    0
  );

  const controls = globeInstance.controls();

  /* Gentle globe movement. */
  controls.enableDamping = true;
  controls.dampingFactor = 0.025;
  controls.rotateSpeed = 0.075;
  controls.zoomSpeed = 0.075;

  controls.enablePan = false;
  controls.minDistance = 101;
  controls.maxDistance = 500;

  controls.addEventListener(
    "change",
    scheduleDiscoveryUpdate
  );

  globeInstance.onZoom(scheduleDiscoveryUpdate);

  setupBackgroundTapDetection();

  updateDiscovery(true);

  window.addEventListener("resize",() => {
    if (!globeInstance) return;

    globeInstance
      .width(globeContainer.clientWidth)
      .height(globeContainer.clientHeight);

    requestAnimationFrame(layoutProminentDisplays);
  });
}

/* ============================================================
   17. CONTROLLED ZOOM BUTTONS
============================================================ */

function changeZoom(multiplier) {
  if (!globeInstance || isShowroomOpen) return;

  const pov = globeInstance.pointOfView();

  const nextAltitude = Math.max(
    0.08,
    Math.min(3.5,pov.altitude * multiplier)
  );

  globeInstance.pointOfView({
    lat:pov.lat,
    lng:pov.lng,
    altitude:nextAltitude
  },700);
}

zoomInButton?.addEventListener("click",() => {
  changeZoom(0.96);
});

zoomOutButton?.addEventListener("click",() => {
  changeZoom(1.04);
});

resetButton?.addEventListener("click",() => {
  if (!globeInstance) return;

  closeShowroom();

  globeInstance.pointOfView(
    {lat:18,lng:10,altitude:2.65},
    1000
  );

  setTimeout(() => {
    lastSelection = "";
    updateDiscovery(true);
  },1050);
});

closeDetailButton?.addEventListener("click",() => {
  if (detailPanel) detailPanel.hidden = true;
});

/* ============================================================
   18. START
============================================================ */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    createGlobe
  );
} else {
  createGlobe();
}
