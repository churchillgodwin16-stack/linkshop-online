"use strict";

/* ============================================================
   WORLDVIEW — COMPLETE SCRIPT
   Geographical discovery + profiles + video + messages + settings
============================================================ */

/* ============================================================
   1. GLOBE ELEMENTS AND GLOBAL STATE
============================================================ */

const $ = id => document.getElementById(id);

const globeContainer = $("globeViz");
const viewLabel = $("viewLabel");
const detailPanel = $("businessDetail");

const closeDetailButton = $("closeDetail");
const zoomInButton = $("zoomIn");
const zoomOutButton = $("zoomOut");
const resetButton = $("resetGlobe");

let globeInstance = null;
let overlayLayer = null;

let allPosts = [];
let postById = new Map();
let prominentIds = new Set();

let activePost = null;
let isShowroomOpen = false;

let layoutFrame = null;
let previewFrame = null;
let lastSelection = "";

let rotationLocked = false;
let isUserInteracting = false;
let interactionTimer = null;
let zoomTimer = null;
let programmaticZoomTimer = null;
let resetInProgress = false;

let currentGalleryPosts = [];
let currentGalleryIndex = 0;
let currentPersonalPost = null;
let currentCreator = null;

const WORLD_FEATURED_LIMIT = 7;
const LOCAL_DISPLAY_LIMIT = 7;
const LOCAL_PREVIEW_LIMIT = 65;

const PREVIEW_GRID_SIZE = 39;
const PREVIEW_MIN_SPACING = 27;

const INITIAL_VIEW = {
  lat: 18,
  lng: 10,
  altitude: 3.35
};

const WORLD_ALTITUDE = 2.8;

const SAMPLE_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

/* ============================================================
   2. CITY LOCATIONS
============================================================ */

const cities = [
  ["Lagos","Nigeria",6.5244,3.3792],
  ["Abuja","Nigeria",9.0765,7.3986],
  ["Kano","Nigeria",12.0022,8.592],
  ["Port Harcourt","Nigeria",4.8156,7.0498],
  ["Ibadan","Nigeria",7.3775,3.947],
  ["Accra","Ghana",5.6037,-0.187],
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
   3. DEMONSTRATION CONTENT — PHOTOS AND VIDEOS
============================================================ */

const contentTypes = [
  {
    type:"SHOP",category:"Fashion",name:"Fashion Collection",
    image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900"
  },
  {
    type:"SHOP",category:"Footwear",name:"Footwear Collection",
    image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900"
  },
  {
    type:"SHOP",category:"Technology",name:"Electronics Display",
    image:"https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900"
  },
  {
    type:"SHOP",category:"Furniture",name:"Furniture Collection",
    image:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900"
  },
  {
    type:"SHOP",category:"Food",name:"Food and Dining",
    image:"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900"
  },
  {
    type:"SHOP",category:"Beauty",name:"Beauty Products",
    image:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900"
  },
  {
    type:"OFFICE",category:"Creative",name:"Creative Portfolio",
    image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900"
  },
  {
    type:"OFFICE",category:"Professional",name:"Professional Services",
    image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=900"
  },
  {
    type:"OFFICE",category:"Construction",name:"Construction Projects",
    image:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900"
  },
  {
    type:"SHOP",category:"Mobile",name:"Mobile Phone Collection",
    image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900"
  },
  {
    type:"SHOP",category:"Jewellery",name:"Jewellery Collection",
    image:"https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=900"
  },
  {
    type:"OFFICE",category:"Travel",name:"Travel Services",
    image:"https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900"
  },
  {
    type:"VIDEO",category:"Nature",name:"Nature Video",
    image:"https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900",
    video:SAMPLE_VIDEO,mediaType:"video"
  },
  {
    type:"VIDEO",category:"Lifestyle",name:"Lifestyle Video",
    image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
    video:SAMPLE_VIDEO,mediaType:"video"
  },
  {
    type:"VIDEO",category:"Travel",name:"Travel Video",
    image:"https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900",
    video:SAMPLE_VIDEO,mediaType:"video"
  },
  {
    type:"VIDEO",category:"Ocean",name:"Ocean Video",
    image:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900",
    video:SAMPLE_VIDEO,mediaType:"video"
  }
];

/* ============================================================
   4. GENERATE 2,000 GEOGRAPHICAL POSTS
============================================================ */

function seededRandom(seed) {
  let value = seed;
  return function() {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function normalizeLongitude(longitude) {
  return ((longitude + 180) % 360 + 360) % 360 - 180;
}

function generatePosts() {
  const posts = [];
  let index = 0;

  cities.forEach((city,cityIndex) => {
    const [cityName,country,centerLat,centerLng] = city;
    const random = seededRandom(cityIndex + 721);

    const count =
      Math.floor(2000 / cities.length) +
      (cityIndex < 2000 % cities.length ? 1 : 0);

    for (let i = 0; i < count && index < 2000; i++) {
      const content = contentTypes[
        Math.floor(random() * contentTypes.length)
      ];

      const angle = random() * Math.PI * 2;
      const distance = 0.025 + Math.sqrt(random()) * 0.32;

      const lat = Math.max(-84,Math.min(
        84,centerLat + Math.cos(angle) * distance
      ));

      const lng = normalizeLongitude(
        centerLng +
        (Math.sin(angle) * distance) /
        Math.max(0.2,Math.cos(centerLat * Math.PI / 180))
      );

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
        video:content.video || "",
        mediaType:content.mediaType || "image",
        sponsored:i % 17 === 0,
        description:`${content.category} demonstration in ${cityName}, ${country}.`,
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

console.log("WORLDVIEW geographical posts:",allPosts.length);

/* ============================================================
   5. GEOGRAPHICAL CALCULATIONS
============================================================ */

function distanceBetween(lat1,lng1,lat2,lng2) {
  const rad = value => value * Math.PI / 180;
  const a = rad(lat1);
  const b = rad(lat2);
  const delta = rad(lng2 - lng1);

  const cosine =
    Math.sin(a) * Math.sin(b) +
    Math.cos(a) * Math.cos(b) * Math.cos(delta);

  return Math.acos(Math.max(-1,Math.min(1,cosine))) * 180 / Math.PI;
}

function getDiscoveryLevel(altitude) {
  if (altitude > WORLD_ALTITUDE) return "world";
  if (altitude > 1.75) return "continent";
  if (altitude > 1) return "country";
  if (altitude > 0.48) return "region";
  return "neighbourhood";
}

function getDiscoveryRadius(altitude) {
  if (altitude <= 0.48) return 4;
  return Math.max(1.5,Math.min(45,altitude * 5.5));
}

function findNearbyPosts(pov,altitude) {
  const radius = getDiscoveryRadius(altitude);
  const results = [];

  for (const post of allPosts) {
    const distance = distanceBetween(
      pov.lat,pov.lng,post.lat,post.lng
    );

    if (distance <= radius && distance <= 90) {
      results.push({post,distance});
    }
  }

  results.sort((a,b) => a.distance - b.distance);
  return results;
}

/* ============================================================
   6. SEVEN CONTINENTS AND FEATURED DISPLAYS
============================================================ */

const continents = [
  {name:"Africa",lat:0,lng:20,bounds:{minLat:-36,maxLat:38,minLng:-20,maxLng:52}},
  {name:"Antarctica",lat:-78,lng:20,bounds:{minLat:-90,maxLat:-60,minLng:-180,maxLng:180}},
  {name:"Asia",lat:35,lng:95,bounds:{minLat:-12,maxLat:82,minLng:45,maxLng:180}},
  {name:"Europe",lat:52,lng:15,bounds:{minLat:35,maxLat:72,minLng:-12,maxLng:45}},
  {name:"North America",lat:40,lng:-105,bounds:{minLat:7,maxLat:85,minLng:-170,maxLng:-50}},
  {name:"South America",lat:-20,lng:-60,bounds:{minLat:-57,maxLat:14,minLng:-82,maxLng:-33}},
  {name:"Oceania",lat:-25,lng:135,bounds:{minLat:-50,maxLat:0,minLng:110,maxLng:180}}
];

function isInsideContinent(post,continent) {
  const b = continent.bounds;
  return post.lat >= b.minLat && post.lat <= b.maxLat &&
    post.lng >= b.minLng && post.lng <= b.maxLng;
}

function createAntarcticaPlaceholder() {
  return {
    id:"LINKSHOP-ANTARCTICA-EXPLORATION",
    name:"Explore Antarctica",
    type:"EXPLORE",
    category:"Antarctica",
    city:"Antarctica",
    country:"",
    lat:-78,
    lng:20,
    image:"https://images.unsplash.com/photo-1517783999520-f068d7431a60?w=900",
    description:"Explore the Antarctic region.",
    demoAccount:"Continental exploration",
    isContinentPlaceholder:true
  };
}

function selectWorldFeatured() {
  const selected = [];
  const usedIds = new Set();

  for (const continent of continents) {
    if (continent.name === "Antarctica") {
      selected.push(createAntarcticaPlaceholder());
      continue;
    }

    const candidates = allPosts.filter(post =>
      isInsideContinent(post,continent) && !usedIds.has(post.id)
    );

    candidates.sort((a,b) => {
      const da = distanceBetween(continent.lat,continent.lng,a.lat,a.lng);
      const db = distanceBetween(continent.lat,continent.lng,b.lat,b.lng);
      return da - db;
    });

    /* Prefer a video when choosing the featured continental display. */
    const featured = candidates.find(post => post.video) || candidates[0];

    if (featured) {
      selected.push(featured);
      usedIds.add(featured.id);
    }
  }

  return selected.slice(0,WORLD_FEATURED_LIMIT);
}

function selectLocalProminentPosts(candidates) {
  return candidates.slice(0,LOCAL_DISPLAY_LIMIT).map(item => item.post);
}

/* ============================================================
   7. DISCOVERY OVERLAY
============================================================ */

function createOverlayLayer() {
  if (!globeContainer) return null;

  const existing = $("linkshop-discovery-layer");

  if (existing && existing.parentElement === globeContainer) {
    overlayLayer = existing;
    return overlayLayer;
  }

  overlayLayer = document.createElement("div");
  overlayLayer.id = "linkshop-discovery-layer";

  overlayLayer.style.cssText = `
    position:absolute;inset:0;width:100%;height:100%;
    overflow:hidden;pointer-events:none;z-index:20;isolation:isolate;
  `;

  globeContainer.appendChild(overlayLayer);
  return overlayLayer;
}

function createDisplayElement(post,kind) {
  const element = document.createElement("div");

  element.className = "globe-business";
  element.dataset.postId = post.id;
  element.dataset.kind = kind;
  element.dataset.lat = String(post.lat);
  element.dataset.lng = String(post.lng);

  if (kind === "world" || kind === "local") {
    element.classList.add("prominent-business");
    element.classList.add(kind === "local" ? "local-business" : "world-business");
    element.setAttribute("role","button");
    element.setAttribute("tabindex","0");
    element.setAttribute("aria-label",`Open ${post.name}`);
    element.style.pointerEvents = "auto";
    element.style.zIndex = "3";
  } else {
    element.classList.add("background-preview","background-business");
    element.setAttribute("aria-hidden","true");
    element.style.pointerEvents = "none";
    element.style.zIndex = "1";
  }

  const card = document.createElement("div");
  card.className = "display-card";

  const image = document.createElement("img");
  image.src = post.image;
  image.alt = kind === "preview" ? "" : post.name;
  image.draggable = false;
  image.decoding = "async";
  image.loading = kind === "preview" ? "lazy" : "eager";

  card.appendChild(image);

  if (post.video && kind !== "preview") {
    const play = document.createElement("span");
    play.textContent = "▶";
    play.style.cssText =
      "position:absolute;top:7px;right:8px;background:#000a;color:white;border-radius:50%;padding:5px 8px;font-size:12px;";
    card.style.position = "relative";
    card.appendChild(play);
  }

  const caption = document.createElement("div");
  caption.className = "display-caption";

  const name = document.createElement("strong");
  name.textContent = post.name;

  const location = document.createElement("small");
  location.textContent = [post.city,post.country].filter(Boolean).join(", ");

  caption.append(name,location);
  card.appendChild(caption);

  if (kind !== "preview") {
    const tag = document.createElement("span");
    tag.className = "display-tag";
    tag.textContent = post.isContinentPlaceholder
      ? "EXPLORE"
      : post.video ? "VIDEO" : post.sponsored ? "FEATURED" : post.type;

    if (post.sponsored) tag.classList.add("ad-tag");

    card.appendChild(tag);
    attachDisplayInteraction(element,post);
  }

  element.appendChild(card);
  return element;
}

function attachDisplayInteraction(element,post) {
  element.addEventListener("pointerdown",event => event.stopPropagation());

  element.addEventListener("click",event => {
    event.preventDefault();
    event.stopPropagation();

    if (prominentIds.has(post.id) && !isShowroomOpen) {
      openPost(post);
    }
  });

  element.addEventListener("keydown",event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (prominentIds.has(post.id) && !isShowroomOpen) openPost(post);
    }
  });
}

function clearOverlay() {
  if (overlayLayer) overlayLayer.replaceChildren();
}

function getScreenPosition(lat,lng,altitude = 0.02) {
  if (!globeInstance) return null;

  try {
    const position = globeInstance.getScreenCoords(lat,lng,altitude);

    if (!position || !Number.isFinite(position.x) ||
        !Number.isFinite(position.y)) return null;

    return {x:position.x,y:position.y};
  } catch(error) {
    console.warn("Display positioning error:",error);
    return null;
  }
}

function isOnVisibleHemisphere(lat,lng,pov) {
  return distanceBetween(pov.lat,pov.lng,lat,lng) < 89.5;
}

function setElementPosition(element,x,y) {
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
}

function getCardDimensions(kind) {
  const mobile = globeContainer.clientWidth <= 650;

  if (kind === "preview") return {width:30,height:21};
  if (kind === "local") return mobile
    ? {width:83,height:70}
    : {width:102,height:84};

  return mobile
    ? {width:91,height:77}
    : {width:116,height:94};
}

function getWorldSlots(width,height) {
  const mobile = width <= 650;
  const cardWidth = mobile ? 91 : 116;
  const cardHeight = mobile ? 77 : 94;

  const radiusX = Math.max(35,Math.min(width * 0.36,width / 2 - cardWidth / 2 - 10));
  const radiusY = Math.max(30,Math.min(height * 0.34,height / 2 - cardHeight / 2 - 10));

  return Array.from({length:WORLD_FEATURED_LIMIT},(_,i) => {
    const angle = (-90 + i * (360 / WORLD_FEATURED_LIMIT)) * Math.PI / 180;
    return {
      x:0.5 + Math.cos(angle) * radiusX / width,
      y:0.5 + Math.sin(angle) * radiusY / height
    };
  });
}

function rectanglesOverlap(a,b,gap = 12) {
  return !(a.right + gap < b.left || a.left - gap > b.right ||
    a.bottom + gap < b.top || a.top - gap > b.bottom);
}

function overlapsProminentBillboard(x,y,width,height) {
  if (!overlayLayer || !globeContainer) return false;

  const host = globeContainer.getBoundingClientRect();

  const target = {
    left:x-width/2-5,right:x+width/2+5,
    top:y-height/2-5,bottom:y+height/2+5
  };

  for (const element of overlayLayer.querySelectorAll(".prominent-business")) {
    const r = element.getBoundingClientRect();
    const other = {
      left:r.left-host.left,right:r.right-host.left,
      top:r.top-host.top,bottom:r.bottom-host.top
    };

    if (rectanglesOverlap(target,other,2)) return true;
  }

  return false;
}

function positionWorldBillboards(posts) {
  if (!overlayLayer) return;

  const width = globeContainer.clientWidth;
  const height = globeContainer.clientHeight;
  if (!width || !height) return;

  const slots = getWorldSlots(width,height);
  const dimensions = getCardDimensions("world");

  posts.forEach((post,index) => {
    if (!continents[index]) return;

    const element = createDisplayElement(post,"world");
    element.style.width = `${dimensions.width}px`;
    element.style.height = `${dimensions.height}px`;

    setElementPosition(element,width * slots[index].x,height * slots[index].y);
    element.dataset.continent = continents[index].name;

    overlayLayer.appendChild(element);
  });
}

function getLocalCandidates(width,height) {
  const mobile = width <= 650;

  const rings = mobile
    ? [{radius:68,count:8},{radius:125,count:12},{radius:180,count:16},{radius:225,count:20}]
    : [{radius:95,count:8},{radius:165,count:12},{radius:235,count:16},{radius:305,count:20}];

  const candidates = [[0,0]];

  rings.forEach(ring => {
    for (let i=0;i<ring.count;i++) {
      const angle = Math.PI * 2 * i / ring.count - Math.PI / 2;
      candidates.push([Math.cos(angle)*ring.radius,Math.sin(angle)*ring.radius]);
    }
  });

  return candidates;
}

function positionLocalBillboards(posts) {
  if (!overlayLayer || !posts.length) return;

  const width = globeContainer.clientWidth;
  const height = globeContainer.clientHeight;
  if (!width || !height) return;

  const dimensions = getCardDimensions("local");
  const pov = globeInstance.pointOfView();
  const placed = [];

  const items = posts.map(post => {
    const anchor = getScreenPosition(post.lat,post.lng,0.02);
    return anchor ? {post,anchor} : null;
  }).filter(Boolean);

  items.sort((a,b) =>
    distanceBetween(pov.lat,pov.lng,a.post.lat,a.post.lng) -
    distanceBetween(pov.lat,pov.lng,b.post.lat,b.post.lng)
  );

  const candidates = getLocalCandidates(width,height);
  const fallback = [];

  for (let row=0;row<5;row++) {
    for (let column=0;column<(width<=650?4:6);column++) {
      const columns = width<=650?4:6;
      fallback.push({
        x:width*(column+0.5)/columns,
        y:height*(row+0.5)/5
      });
    }
  }

  for (const item of items) {
    let best = null;
    let bestScore = Infinity;

    const positions = candidates.map(([dx,dy]) => ({
      x:item.anchor.x+dx,y:item.anchor.y+dy,geo:true
    }));

    fallback.forEach(position => positions.push({...position,geo:false}));

    for (const position of positions) {
      const rect = {
        left:position.x-dimensions.width/2,
        right:position.x+dimensions.width/2,
        top:position.y-dimensions.height/2,
        bottom:position.y+dimensions.height/2
      };

      if (rect.left<0 || rect.right>width || rect.top<0 || rect.bottom>height) continue;
      if (placed.some(other => rectanglesOverlap(rect,other.rect,8))) continue;

      const distance = Math.hypot(position.x-item.anchor.x,position.y-item.anchor.y);
      const score = distance + (position.geo?0:180);

      if (score<bestScore) {
        bestScore=score;
        best={x:position.x,y:position.y,rect};
      }
    }

    if (!best) continue;

    const element = createDisplayElement(item.post,"local");
    element.style.width = `${dimensions.width}px`;
    element.style.height = `${dimensions.height}px`;
    setElementPosition(element,best.x,best.y);

    overlayLayer.appendChild(element);
    placed.push({rect:best.rect});

    if (placed.length>=LOCAL_DISPLAY_LIMIT) break;
  }
}

/* ============================================================
   8. BACKGROUND PREVIEWS
============================================================ */

function stablePostHash(id) {
  let hash=2166136261;

  for (let i=0;i<id.length;i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash,16777619);
  }

  return hash>>>0;
}

function getWorldBackgroundCandidates(pov) {
  const results=[];

  for (const post of allPosts) {
    const distance=distanceBetween(pov.lat,pov.lng,post.lat,post.lng);
    if (distance<89.5) results.push({post,distance});
  }

  return results;
}

function positionBackgroundPreviews(candidates,pov) {
  if (!overlayLayer) return;

  const width=globeContainer.clientWidth;
  const height=globeContainer.clientHeight;
  const dimensions=getCardDimensions("preview");
  const cells=new Map();

  for (const item of candidates) {
    const post=item.post;
    if (prominentIds.has(post.id)) continue;
    if (!isOnVisibleHemisphere(post.lat,post.lng,pov)) continue;

    const screen=getScreenPosition(post.lat,post.lng,0.012);
    if (!screen) continue;

    if (screen.x<4 || screen.x>width-4 || screen.y<4 || screen.y>height-4) continue;

    if (overlapsProminentBillboard(screen.x,screen.y,dimensions.width,dimensions.height)) continue;

    const cellX=Math.floor(screen.x/PREVIEW_GRID_SIZE);
    const cellY=Math.floor(screen.y/PREVIEW_GRID_SIZE);
    const key=`${cellX}:${cellY}`;

    const centerX=(cellX+0.5)*PREVIEW_GRID_SIZE;
    const centerY=(cellY+0.5)*PREVIEW_GRID_SIZE;
    const centerDistance=Math.hypot(screen.x-centerX,screen.y-centerY);

    const existing=cells.get(key);

    if (!existing || centerDistance<existing.centerDistance) {
      cells.set(key,{post,screen,centerDistance});
    }
  }

  const selected=Array.from(cells.values());

  selected.sort((a,b) =>
    stablePostHash(a.post.id)-stablePostHash(b.post.id)
  );

  const placed=[];
  let count=0;

  for (const item of selected) {
    if (count>=LOCAL_PREVIEW_LIMIT) break;

    const screen=item.screen;

    if (placed.some(p =>
      Math.hypot(p.x-screen.x,p.y-screen.y)<PREVIEW_MIN_SPACING
    )) continue;

    if (overlapsProminentBillboard(screen.x,screen.y,dimensions.width,dimensions.height)) continue;

    const element=createDisplayElement(item.post,"preview");
    element.style.width=`${dimensions.width}px`;
    element.style.height=`${dimensions.height}px`;

    setElementPosition(element,screen.x,screen.y);
    overlayLayer.appendChild(element);

    placed.push(screen);
    count++;
  }
}

function refreshBackgroundPreviewPositions() {
  if (!globeInstance || !overlayLayer || isShowroomOpen || previewFrame) return;

  previewFrame=requestAnimationFrame(() => {
    previewFrame=null;

    if (!globeInstance || !overlayLayer || isShowroomOpen) return;

    const pov=globeInstance.pointOfView();
    const width=globeContainer.clientWidth;
    const height=globeContainer.clientHeight;
    const dimensions=getCardDimensions("preview");

    overlayLayer.querySelectorAll(".background-preview").forEach(element => {
      const lat=Number(element.dataset.lat);
      const lng=Number(element.dataset.lng);

      if (!Number.isFinite(lat) || !Number.isFinite(lng) ||
          !isOnVisibleHemisphere(lat,lng,pov)) {
        element.style.visibility="hidden";
        return;
      }

      const screen=getScreenPosition(lat,lng,0.012);

      if (!screen || screen.x<4 || screen.x>width-4 ||
          screen.y<4 || screen.y>height-4 ||
          overlapsProminentBillboard(screen.x,screen.y,dimensions.width,dimensions.height)) {
        element.style.visibility="hidden";
        return;
      }

      setElementPosition(element,screen.x,screen.y);
      element.style.visibility="visible";
    });
  });
}

/* ============================================================
   9. SHOWROOM — IMAGE AND VIDEO PLAYBACK
============================================================ */

function addShowroomStyles() {
  if ($("linkshop-showroom-styles")) return;

  const style=document.createElement("style");
  style.id="linkshop-showroom-styles";

  style.textContent=`
    #linkshop-showroom{
      position:fixed;inset:0;z-index:99999;display:none;
      flex-direction:column;background:#06101e;color:#fff;
      font-family:Arial,sans-serif;
    }
    #linkshop-showroom.open{display:flex}
    #linkshop-showroom.minimized{
      inset:auto 12px 12px auto;width:min(320px,calc(100vw - 24px));
      height:64px;border:1px solid #64d2ff;border-radius:12px;
      overflow:hidden;box-shadow:0 8px 30px #0008;
    }
    .ls-showroom-top{
      display:flex;align-items:center;justify-content:space-between;
      gap:10px;padding:12px 14px;min-height:56px;background:#0b1b30;
    }
    .ls-showroom-title{font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ls-showroom-actions{display:flex;gap:7px}
    .ls-showroom-actions button{
      border:1px solid #ffffff40;background:#142b45;color:white;
      border-radius:8px;padding:8px 10px;cursor:pointer;
    }
    .ls-showroom-body{flex:1;min-height:0;overflow:auto;padding:16px}
    .ls-showroom-body img,.ls-showroom-body video{
      width:100%;max-height:65vh;object-fit:contain;border-radius:12px;background:#000;
    }
    .ls-showroom-info{padding:12px 2px;line-height:1.5}
    .ls-showroom-info p{color:#b9c9dc;margin:7px 0}
    .ls-showroom-save{
      border:1px solid #54c9ff;background:#123d5b;color:white;
      border-radius:9px;padding:10px 16px;margin:8px 0 18px;cursor:pointer;
    }
    .ls-showroom-save.saved{background:#155c45}
    #linkshop-showroom.minimized .ls-showroom-body{display:none}
  `;

  document.head.appendChild(style);
}

function createShowroom() {
  let showroom=$("linkshop-showroom");
  if (showroom) return showroom;

  showroom=document.createElement("section");
  showroom.id="linkshop-showroom";

  const top=document.createElement("div");
  top.className="ls-showroom-top";

  const title=document.createElement("div");
  title.className="ls-showroom-title";
  title.id="ls-showroom-title";

  const actions=document.createElement("div");
  actions.className="ls-showroom-actions";

  const minimize=document.createElement("button");
  minimize.id="ls-minimize";
  minimize.textContent="Minimize";

  const close=document.createElement("button");
  close.id="ls-close";
  close.textContent="Cancel";

  actions.append(minimize,close);
  top.append(title,actions);

  const body=document.createElement("div");
  body.className="ls-showroom-body";
  body.id="ls-showroom-body";

  showroom.append(top,body);
  document.body.appendChild(showroom);

  close.addEventListener("click",closeShowroom);

  minimize.addEventListener("click",() => {
    const minimized=showroom.classList.toggle("minimized");
    minimize.textContent=minimized?"Expand":"Minimize";
  });

  return showroom;
}

function openPost(post) {
  if (!post || !prominentIds.has(post.id) || post.isContinentPlaceholder) return;

  activePost=post;
  isShowroomOpen=true;

  if (globeInstance) globeInstance.controls().autoRotate=false;

  const showroom=createShowroom();
  showroom.classList.add("open");
  showroom.classList.remove("minimized");

  $("ls-minimize").textContent="Minimize";
  $("ls-showroom-title").textContent=post.name;

  const body=$("ls-showroom-body");
  body.replaceChildren();

  const info=document.createElement("div");
  info.className="ls-showroom-info";

  const type=document.createElement("p");
  type.textContent=`${post.type} · ${post.category}`;

  const heading=document.createElement("h2");
  heading.textContent=post.name;

  const location=document.createElement("p");
  location.textContent=[post.city,post.country].filter(Boolean).join(", ");

  const description=document.createElement("p");
  description.textContent=post.description;

  const account=document.createElement("p");
  account.textContent=`Profile: ${post.demoAccount}`;

  const save=document.createElement("button");
  save.className="ls-showroom-save";
  save.textContent="Save";

  const savedKey=`linkshop-saved-${post.id}`;

  try {
    if (localStorage.getItem(savedKey)==="yes") {
      save.textContent="Saved";
      save.classList.add("saved");
    }
  } catch {}

  save.addEventListener("click",() => {
    try {
      localStorage.setItem(savedKey,"yes");
      save.textContent="Saved";
      save.classList.add("saved");
    } catch {
      save.textContent="Unable to save";
    }
  });

  info.append(type,heading,location,description,account,save);

  let media;

  if (post.video) {
    media=document.createElement("video");
    media.src=post.video;
    media.poster=post.image;
    media.controls=true;
    media.playsInline=true;
    media.preload="metadata";
  } else {
    media=document.createElement("img");
    media.src=post.image;
    media.alt=post.name;
  }

  body.append(info,media);
}

function closeShowroom() {
  const showroom=$("linkshop-showroom");

  if (showroom) {
    const video=showroom.querySelector("video");
    if (video) video.pause();
    showroom.classList.remove("open","minimized");
  }

  activePost=null;
  isShowroomOpen=false;
  lastSelection="";

  updateDiscovery(true);

  if (globeInstance && !rotationLocked &&
      globeInstance.pointOfView().altitude>WORLD_ALTITUDE) {
    globeInstance.controls().autoRotate=true;
  }
}

/* ============================================================
   10. DISCOVERY UPDATE
============================================================ */

function updateDiscovery(force=false) {
  if (!globeInstance || !overlayLayer || isShowroomOpen) return;

  const pov=globeInstance.pointOfView();
  const altitude=pov.altitude;
  const level=getDiscoveryLevel(altitude);

  const key=[
    level,
    Math.round(pov.lat*100)/100,
    Math.round(pov.lng*100)/100,
    Math.round(altitude*100)/100
  ].join(":");

  if (!force && key===lastSelection) return;

  lastSelection=key;
  clearOverlay();

  let prominent=[];

  if (level==="world") {
    prominent=selectWorldFeatured();
    prominentIds=new Set(prominent.map(post=>post.id));
    positionWorldBillboards(prominent);
  } else {
    const candidates=findNearbyPosts(pov,altitude);
    prominent=selectLocalProminentPosts(candidates);
    prominentIds=new Set(prominent.map(post=>post.id));
    positionLocalBillboards(prominent);
  }

  positionBackgroundPreviews(getWorldBackgroundCandidates(pov),pov);

  if (viewLabel) {
    viewLabel.textContent={
      world:"Worldwide discovery",
      continent:"Continental discovery",
      country:"Country discovery",
      region:"Regional discovery",
      neighbourhood:"Neighbourhood discovery"
    }[level];
  }
}

function scheduleDisplayLayout() {
  if (layoutFrame) cancelAnimationFrame(layoutFrame);

  layoutFrame=requestAnimationFrame(() => {
    layoutFrame=null;
    if (!globeInstance || !overlayLayer || isShowroomOpen) return;
    lastSelection="";
    updateDiscovery(true);
  });
}

/* ============================================================
   11. GLOBE MOVEMENT AND ROTATION
============================================================ */

function pauseAutomaticRotation() {
  if (!globeInstance) return;

  globeInstance.controls().autoRotate=false;
  clearTimeout(interactionTimer);
  clearTimeout(zoomTimer);
  clearTimeout(programmaticZoomTimer);
}

function enforceRotationLock() {
  if (!globeInstance) return;

  if (globeInstance.pointOfView().altitude<=WORLD_ALTITUDE) {
    rotationLocked=true;
    globeInstance.controls().autoRotate=false;
  }
}

function finishGlobeInteraction() {
  if (!globeInstance || isShowroomOpen || resetInProgress) return;

  clearTimeout(interactionTimer);

  interactionTimer=setTimeout(() => {
    if (!globeInstance || isShowroomOpen || resetInProgress) return;

    isUserInteracting=false;
    enforceRotationLock();

    const pov=globeInstance.pointOfView();
    globeInstance.controls().autoRotate=
      !rotationLocked && pov.altitude>WORLD_ALTITUDE;

    lastSelection="";
    updateDiscovery(true);
  },500);
}

function handleGlobeInteractionStart() {
  if (!globeInstance || resetInProgress) return;
  isUserInteracting=true;
  pauseAutomaticRotation();
}

function handleGlobeInteractionEnd() {
  if (!globeInstance || resetInProgress) return;
  finishGlobeInteraction();
}

function handleZoomActivity() {
  if (!globeInstance || isShowroomOpen || resetInProgress) return;

  isUserInteracting=true;
  pauseAutomaticRotation();
  enforceRotationLock();

  clearTimeout(zoomTimer);

  zoomTimer=setTimeout(() => {
    if (!globeInstance || isShowroomOpen || resetInProgress) return;

    isUserInteracting=false;
    enforceRotationLock();

    const pov=globeInstance.pointOfView();
    globeInstance.controls().autoRotate=
      !rotationLocked && pov.altitude>WORLD_ALTITUDE;

    lastSelection="";
    updateDiscovery(true);
  },500);
}

/* ============================================================
   12. POPULATION LIGHTS
============================================================ */

const populationLights=cities.map((city,index) => ({
  id:`POP-${index}`,
  city:city[0],
  country:city[1],
  lat:city[2],
  lng:city[3],
  activity:index%4===0?1.5:1
}));

/* ============================================================
   13. CREATE THE GLOBE
============================================================ */

function createGlobe() {
  if (!globeContainer || typeof Globe!=="function") {
    console.error("Globe library or globe container is missing.");
    return;
  }

  addShowroomStyles();

  globeInstance=Globe()(globeContainer)
    .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
    .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true)
    .atmosphereColor("#38bdf8")
    .atmosphereAltitude(0.18)
    .pointsData(allPosts)
    .pointLat(post=>post.lat)
    .pointLng(post=>post.lng)
    .pointAltitude(0.006)
    .pointRadius(0.012)
    .pointColor(() => "#5ce5ff")
    .pointsMerge(true)
    .ringsData(populationLights)
    .ringLat(city=>city.lat)
    .ringLng(city=>city.lng)
    .ringColor(() => t=>`rgba(55,215,255,${1-t})`)
    .ringMaxRadius(city=>city.activity*2.5)
    .ringPropagationSpeed(()=>0.65)
    .ringRepeatPeriod(()=>1700)
    .labelsData(cities.map(city=>({
      city:city[0],lat:city[2],lng:city[3]
    })))
    .labelLat(city=>city.lat)
    .labelLng(city=>city.lng)
    .labelText(city=>city.city)
    .labelSize(0.42)
    .labelDotRadius(0.1)
    .labelColor(()=>"rgba(190,235,255,.9)")
    .labelResolution(2);

  const loading=globeContainer.querySelector(".globe-loading");
  if (loading) loading.remove();

  globeInstance.pointOfView(INITIAL_VIEW,0);

  const controls=globeInstance.controls();

  controls.enableDamping=false;
  controls.rotateSpeed=0.075;
  controls.zoomSpeed=0.075;
  controls.enablePan=false;
  controls.minDistance=101;
  controls.maxDistance=550;
  controls.autoRotate=true;
  controls.autoRotateSpeed=0.15;

  controls.addEventListener("start",handleGlobeInteractionStart);
  controls.addEventListener("end",handleGlobeInteractionEnd);

  controls.addEventListener("change",() => {
    if (rotationLocked) controls.autoRotate=false;
    refreshBackgroundPreviewPositions();
  });

  globeInstance.onZoom(handleZoomActivity);

  requestAnimationFrame(() => {
    createOverlayLayer();

    requestAnimationFrame(() => {
      lastSelection="";
      updateDiscovery(true);
    });
  });

  window.addEventListener("resize",() => {
    if (!globeInstance) return;

    globeInstance.width(globeContainer.clientWidth)
      .height(globeContainer.clientHeight);

    scheduleDisplayLayout();
  });
}

/* ============================================================
   14. ZOOM AND RESET CONTROLS
============================================================ */

function changeZoom(multiplier) {
  if (!globeInstance || isShowroomOpen) return;

  const controls=globeInstance.controls();
  const pov=globeInstance.pointOfView();

  pauseAutomaticRotation();
  isUserInteracting=true;

  const nextAltitude=Math.max(0.08,Math.min(5.5,pov.altitude*multiplier));

  if (nextAltitude<=WORLD_ALTITUDE) {
    rotationLocked=true;
    controls.autoRotate=false;
  }

  globeInstance.pointOfView({
    lat:pov.lat,lng:pov.lng,altitude:nextAltitude
  },650);

  clearTimeout(programmaticZoomTimer);

  programmaticZoomTimer=setTimeout(() => {
    if (!globeInstance || isShowroomOpen || resetInProgress) return;

    isUserInteracting=false;
    enforceRotationLock();

    const finalPOV=globeInstance.pointOfView();
    controls.autoRotate=!rotationLocked && finalPOV.altitude>WORLD_ALTITUDE;

    lastSelection="";
    updateDiscovery(true);
  },750);
}

zoomInButton?.addEventListener("click",()=>changeZoom(0.82));
zoomOutButton?.addEventListener("click",()=>changeZoom(1.22));

resetButton?.addEventListener("click",() => {
  if (!globeInstance) return;
  if (isShowroomOpen) closeShowroom();

  const controls=globeInstance.controls();

  resetInProgress=true;
  isUserInteracting=false;

  clearTimeout(interactionTimer);
  clearTimeout(zoomTimer);
  clearTimeout(programmaticZoomTimer);

  rotationLocked=false;
  controls.autoRotate=false;

  globeInstance.pointOfView(INITIAL_VIEW,850);

  setTimeout(() => {
    if (!globeInstance) return;

    resetInProgress=false;
    rotationLocked=false;
    isUserInteracting=false;
    lastSelection="";

    updateDiscovery(true);
    controls.autoRotate=true;
  },900);
});

closeDetailButton?.addEventListener("click",() => {
  if (detailPanel) detailPanel.hidden=true;
});

/* ============================================================
   15. WORLDVIEW SAMPLE PERSONAL POSTS
============================================================ */

const samplePersonalPosts=[
  {
    image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
    caption:"Discovering beautiful places and new experiences.",
    type:"Photo"
  },
  {
    image:"https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200",
    caption:"Every place has a story worth exploring.",
    type:"Photo"
  },
  {
    image:"https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200",
    caption:"A moment from the world around us.",
    type:"Photo"
  },
  {
    image:"https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200",
    caption:"New views. New places. New memories.",
    type:"Photo"
  },
  {
    image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
    video:SAMPLE_VIDEO,
    caption:"A short video from the world around us.",
    type:"Video"
  }
];

/* ============================================================
   16. ARTIFICIAL CREATOR ACCOUNTS
============================================================ */

function photo(id) {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;
}

const accountData=[
  ["Amara Johnson","@amarajohnson","Lagos, Nigeria",
   "Exploring beautiful places, fashion, food and everyday life.",
   "photo-1534528741775-53994a69daeb",
   ["photo-1534528741775-53994a69daeb","photo-1524504388940-b1c1722653e1","photo-1529139574466-a303027c1d8b"]],
  ["David Williams","@davidwilliams","Abuja, Nigeria",
   "Technology, travel, photography and new discoveries.",
   "photo-1500648767791-00dcc994a43e",
   ["photo-1500648767791-00dcc994a43e","photo-1519389950473-47ba0277781c","photo-1497366754035-f200968a6e72"]],
  ["Sophia Martinez","@sophiamartinez","Madrid, Spain",
   "Travel lover. Sharing places, people and memorable experiences.",
   "photo-1531123897727-8f129e1688ce",
   ["photo-1531123897727-8f129e1688ce","photo-1500530855697-b586d89ba3ee","photo-1470770841072-f978cf4d019e"]],
  ["Michael Chen","@michaelchen","Singapore",
   "Architecture, design, city life and creative inspiration.",
   "photo-1506794778202-cad84cf45f1d",
   ["photo-1506794778202-cad84cf45f1d","photo-1486406146926-c627a92ad1ab","photo-1511818966892-d7d671e672a2"]],
  ["Grace Okafor","@graceokafor","Enugu, Nigeria",
   "Food, culture, lifestyle and beautiful everyday moments.",
   "photo-1544005313-94ddf0286df2",
   ["photo-1544005313-94ddf0286df2","photo-1547592180-85f173990554","photo-1512621776951-a57141f2eefd"]],
  ["Daniel Brown","@danielbrown","London, United Kingdom",
   "Sports, fitness, travel and outdoor adventures.",
   "photo-1507003211169-0a1dd7228f2d",
   ["photo-1507003211169-0a1dd7228f2d","photo-1530549387789-4c1017266635","photo-1552674605-db6ffd4facb5"]],
  ["Fatima Bello","@fatimabello","Kano, Nigeria",
   "Culture, beautiful places, fashion and community.",
   "photo-1534528741775-53994a69daeb",
   ["photo-1534528741775-53994a69daeb","photo-1515886657613-9f3515b0c78f","photo-1490481651871-ab68de25d43d"]],
  ["Oliver Smith","@oliversmith","Sydney, Australia",
   "Ocean views, travel, photography and outdoor living.",
   "photo-1506794778202-cad84cf45f1d",
   ["photo-1506794778202-cad84cf45f1d","photo-1500375592092-40eb2168fd21","photo-1473116763249-2faaef81ccda"]],
  ["Isabella Rossi","@isabellarossi","Rome, Italy",
   "Art, photography, fashion and everyday life.",
   "photo-1524250502761-1ac6f2e30d43",
   ["photo-1524250502761-1ac6f2e30d43","photo-1490750967868-88aa4486c946","photo-1515886657613-9f3515b0c78f"]],
  ["Samuel Adeyemi","@samueladeyemi","Ibadan, Nigeria",
   "Business, creativity, local discoveries and entrepreneurship.",
   "photo-1500648767791-00dcc994a43e",
   ["photo-1500648767791-00dcc994a43e","photo-1497366216548-37526070297c","photo-1497366811353-6870744d04b2"]]
];

const testAccounts=accountData.map((data,index) => {
  const [name,username,location,bio,avatar,images]=data;

  const posts=images.map((image,i) => ({
    id:`wv-test-post-${index}-${i}`,
    demoAccount:username,
    image:photo(image),
    caption:[
      "A beautiful moment worth sharing.",
      "Discovering something new.",
      "Enjoying the world around us."
    ][i],
    type:"Photo",
    city:location.split(",")[0],
    country:location.split(",").slice(1).join(",").trim(),
    mediaType:"image"
  }));

  posts.push({
    id:`wv-test-video-${index}`,
    demoAccount:username,
    image:photo(images[0]),
    video:SAMPLE_VIDEO,
    caption:"A video shared with the WORLDVIEW community.",
    type:"Video",
    city:location.split(",")[0],
    country:location.split(",").slice(1).join(",").trim(),
    mediaType:"video"
  });

  return {
    id:`wv-test-account-${index}`,
    name,username,location,bio,
    avatar:photo(avatar),
    posts,
    followers:1250+index*173,
    following:320+index*21,
    isArtificial:true
  };
});

window.WORLDVIEW_TEST_ACCOUNTS=testAccounts;

/* ============================================================
   17. GENERAL SCREEN NAVIGATION
============================================================ */

function showOnlyScreen(screenId) {
  const screenIds=[
    "globeScreen",
    "skyViewScreen",
    "profileScreen",
    "searchScreen",
    "messagesScreen",
    "settingsScreen"
  ];

  screenIds.forEach(id => {
    const element=$(id);
    if (!element) return;

    element.hidden=id!==screenId;
    element.style.display=id===screenId?"block":"none";
  });

  const navigation=$("bottomNavigation");
  if (navigation) {
    navigation.style.display=
      ["searchScreen","messagesScreen","settingsScreen"].includes(screenId)
        ? "none":"";
  }

  if (screenId==="globeScreen" && globeInstance) {
    requestAnimationFrame(() => updateDiscovery(true));
  }
}

function returnToGlobe() {
  showOnlyScreen("globeScreen");
}

function showNotice(message) {
  let notice=$("worldviewNotice");

  if (!notice) {
    notice=document.createElement("div");
    notice.id="worldviewNotice";
    document.body.appendChild(notice);
  }

  notice.textContent=message;

  Object.assign(notice.style,{
    position:"fixed",
    left:"50%",
    bottom:"90px",
    transform:"translateX(-50%)",
    zIndex:"999999",
    background:"#18243c",
    color:"#fff",
    padding:"12px 18px",
    borderRadius:"12px",
    fontSize:"14px",
    boxShadow:"0 5px 25px #0006",
    maxWidth:"85%",
    textAlign:"center"
  });

  clearTimeout(notice._timer);
  notice._timer=setTimeout(() => notice.remove(),2600);
}

function escapeHTML(value) {
  return String(value??"").replace(/[&<>"']/g,char => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
  })[char]);
}

/* ============================================================
   18. UNIFIED GALLERY — PHOTOS AND VIDEOS
============================================================ */

function renderGallery(posts,ownerName,ownerBio,personal=false) {
  currentGalleryPosts=posts||[];
  currentGalleryIndex=0;

  const screen=$(personal?"skyViewScreen":"profileScreen");

  if (!screen) {
    showNotice("The profile screen is missing from index.html.");
    return;
  }

  showOnlyScreen(personal?"skyViewScreen":"profileScreen");

  const contentId=personal?"worldviewPersonalGallery":"worldviewProfileContent";

  let content=$(contentId);
  if (!content) {
    content=document.createElement("div");
    content.id=contentId;
    screen.appendChild(content);
  }

  const avatar=personal
    ? "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300"
    : (currentCreator?.avatar||"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300");

  content.innerHTML=`
    <div style="padding:18px 14px 100px;color:inherit">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:20px">
        <button type="button" id="galleryBack">← Back</button>
        <strong>${personal?"MY SPACE":"PUBLIC PROFILE"}</strong>
        ${personal?'<button type="button" id="gallerySettings">Settings</button>':"<span></span>"}
      </div>

      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px">
        <img src="${escapeHTML(avatar)}" alt="Profile"
          style="width:66px;height:66px;border-radius:50%;object-fit:cover">
        <div>
          <h2 style="margin:0 0 5px">${escapeHTML(ownerName)}</h2>
          <div>${escapeHTML(personal?"@myworldview":currentCreator?.username||"@worldview")}</div>
        </div>
      </div>

      <p>${escapeHTML(ownerBio)}</p>

      <div style="display:flex;gap:18px;margin:16px 0">
        <span><strong>${posts.length}</strong> Posts</span>
        <span><strong>${personal?0:currentCreator?.followers||1250}</strong> Followers</span>
        <span><strong>${personal?0:currentCreator?.following||320}</strong> Following</span>
      </div>

      <div style="display:flex;gap:8px;margin-bottom:18px">
        ${personal?'<button type="button" id="galleryAddPost">Create Post</button>':'<button type="button" id="galleryMessage">Message</button>'}
      </div>

      <div style="display:flex;align-items:stretch;gap:10px;height:min(65vh,600px);min-height:300px">
        <div id="galleryThumbnails"
          style="width:76px;flex:0 0 76px;display:flex;flex-direction:column;gap:8px;overflow-y:auto"></div>
        <div id="galleryViewer"
          style="flex:1;min-width:0;min-height:0;background:#050b16;border-radius:12px;overflow:hidden;display:flex;flex-direction:column"></div>
      </div>
    </div>
  `;

  const thumbnails=$("galleryThumbnails");
  const viewer=$("galleryViewer");

  function selectGalleryPost(index) {
    currentGalleryIndex=index;
    const post=currentGalleryPosts[index];
    if (!post) return;

    thumbnails.querySelectorAll("button").forEach((button,i) => {
      button.style.border=i===index?"2px solid #9bbcff":"2px solid transparent";
    });

    viewer.replaceChildren();

    let media;

    if (post.video) {
      media=document.createElement("video");
      media.src=post.video;
      media.poster=post.image||"";
      media.controls=true;
      media.playsInline=true;
      media.preload="metadata";
      media.style.cssText="width:100%;height:100%;min-height:0;object-fit:contain;background:#000";
    } else {
      media=document.createElement("img");
      media.src=post.image||"";
      media.alt=post.caption||"WORLDVIEW post";
      media.style.cssText="width:100%;height:100%;min-height:0;object-fit:contain;background:#000";
    }

    const caption=document.createElement("div");
    caption.textContent=post.caption||post.description||post.city||"WORLDVIEW post";
    caption.style.cssText="padding:12px;color:#e0e8f7;background:#0b1629;font-size:13px";

    viewer.append(media,caption);
  }

  currentGalleryPosts.forEach((post,index) => {
    const button=document.createElement("button");
    button.type="button";
    button.setAttribute("aria-label",`Open post ${index+1}`);
    button.style.cssText="width:68px;height:68px;flex:0 0 68px;padding:0;border:2px solid transparent;border-radius:9px;overflow:hidden;background:#111;position:relative";

    const img=document.createElement("img");
    img.src=post.image||"";
    img.alt="Post thumbnail";
    img.style.cssText="width:100%;height:100%;object-fit:cover";
    button.appendChild(img);

    if (post.video) {
      const play=document.createElement("span");
      play.textContent="▶";
      play.style.cssText="position:absolute;right:4px;bottom:3px;color:white;background:#0009;border-radius:20px;padding:2px 5px;font-size:10px";
      button.appendChild(play);
    }

    button.addEventListener("click",() => selectGalleryPost(index));
    thumbnails.appendChild(button);
  });

  if (currentGalleryPosts.length) {
    selectGalleryPost(0);
  } else {
    viewer.innerHTML='<div style="padding:25px;color:#dce6f8">No posts to display yet.</div>';
  }

  $("galleryBack")?.addEventListener("click",returnToGlobe);

  $("gallerySettings")?.addEventListener("click",openSettings);

  $("galleryMessage")?.addEventListener("click",() => {
    openMessages(currentCreator?.username||"");
  });

  $("galleryAddPost")?.addEventListener("click",() => {
    showNotice("Post creation can be connected to your upload service.");
  });
}

/* ============================================================
   19. PERSONAL PROFILE
============================================================ */

function openMyProfile() {
  currentCreator=null;

  const posts=samplePersonalPosts.map((post,index) => ({
    ...post,
    id:`personal-post-${index}`
  }));

  renderGallery(
    posts,
    "My WORLDVIEW",
    "Your personal space to share photos, videos, experiences and moments from around the world.",
    true
  );
}

/* ============================================================
   20. CREATOR PROFILES
============================================================ */

function openCreatorProfile(postOrAccount) {
  if (!postOrAccount) return;

  let account=null;

  if (postOrAccount.posts && postOrAccount.username) {
    account=postOrAccount;
  } else {
    const username=postOrAccount.demoAccount||"@worldview";

    account=testAccounts.find(item => item.username===username) || null;

    if (!account) {
      const creatorPosts=allPosts.filter(item =>
        item.demoAccount===username
      );

      account={
        name:username.replace(/^@/,""),
        username,
        location:[postOrAccount.city,postOrAccount.country].filter(Boolean).join(", "),
        bio:"Public posts shared on WORLDVIEW.",
        avatar:postOrAccount.image,
        posts:creatorPosts,
        followers:1250,
        following:320
      };
    }
  }

  currentCreator=account;

  renderGallery(
    account.posts||[],
    account.name,
    account.bio,
    false
  );
}

/* ============================================================
   21. SEARCH
============================================================ */

function getCityParts(city) {
  return {
    name:city[0]||"",
    country:city[1]||"",
    lat:Number(city[2]),
    lng:Number(city[3])
  };
}

function findPlaces(query) {
  if (!query) return [];

  const term=query.toLowerCase();

  return cities.map(getCityParts).filter(place =>
    `${place.name} ${place.country}`.toLowerCase().includes(term)
  ).slice(0,12);
}

function findPosts(query) {
  if (!query) return [];

  const term=query.toLowerCase();

  return allPosts.filter(post => [
    post.city,post.country,post.category,post.demoAccount,
    post.caption,post.description
  ].filter(Boolean).join(" ").toLowerCase().includes(term)).slice(0,12);
}

function goToPlace(place) {
  if (!place) return;

  returnToGlobe();

  if (globeInstance && Number.isFinite(place.lat) && Number.isFinite(place.lng)) {
    globeInstance.pointOfView({
      lat:place.lat,lng:place.lng,altitude:1.6
    },1400);

    setTimeout(() => updateDiscovery(true),1500);
  }
}

function renderSearchResults(query) {
  const results=$("globalSearchResults");
  if (!results) return;

  results.replaceChildren();

  if (!query.trim()) {
    results.textContent="Search for a country, city, person or public post.";
    return;
  }

  const places=findPlaces(query);
  const posts=findPosts(query);

  function section(title) {
    const heading=document.createElement("div");
    heading.textContent=title;
    heading.style.cssText="font-size:12px;font-weight:bold;text-transform:uppercase;margin:18px 0 8px";
    results.appendChild(heading);
  }

  function result(title,subtitle,action) {
    const button=document.createElement("button");
    button.type="button";
    button.textContent=title+" — "+subtitle;
    button.style.cssText="display:block;width:100%;text-align:left;padding:13px;margin-bottom:7px;border:1px solid #ffffff25;border-radius:12px;background:#ffffff0d;color:inherit";
    button.addEventListener("click",action);
    results.appendChild(button);
  }

  if (places.length) {
    section("Places");

    places.forEach(place => result(
      place.name,
      place.country,
      () => goToPlace(place)
    ));
  }

  if (posts.length) {
    section("People and public posts");

    const seen=new Set();

    posts.forEach(post => {
      const creator=post.demoAccount||"WORLDVIEW Member";
      if (seen.has(creator)) return;
      seen.add(creator);

      result(
        creator,
        [post.city,post.country,post.category].filter(Boolean).join(" · "),
        () => openCreatorProfile(post)
      );
    });
  }

  if (!places.length && !posts.length) {
    results.textContent="No matching results found.";
  }
}

function openSearch(initialValue="") {
  showOnlyScreen("searchScreen");

  const input=$("globalSearchInput");

  if (input) {
    input.value=initialValue;
    renderSearchResults(input.value);
    setTimeout(() => input.focus(),80);
  }
}

function submitSearch() {
  const input=$("globalSearchInput");
  if (!input || !input.value.trim()) return;

  const query=input.value.trim();
  const places=findPlaces(query);
  const posts=findPosts(query);

  if (places.length) goToPlace(places[0]);
  else if (posts.length) openCreatorProfile(posts[0]);
  else showNotice("No matching results found.");
}

function setupSearch() {
  const input=$("globalSearchInput");
  const navInput=$("navSearchInput");

  if (input) {
    input.addEventListener("input",() => renderSearchResults(input.value));

    input.addEventListener("keydown",event => {
      if (event.key==="Enter") {
        event.preventDefault();
        submitSearch();
      }
    });

    if (!$("worldviewSearchSubmit")) {
      const button=document.createElement("button");
      button.id="worldviewSearchSubmit";
      button.type="button";
      button.textContent="Search";
      button.addEventListener("click",submitSearch);
      input.insertAdjacentElement("afterend",button);
    }
  }

  if (navInput) {
    navInput.addEventListener("focus",() => openSearch(navInput.value));
    navInput.addEventListener("input",() => openSearch(navInput.value));
    navInput.addEventListener("keydown",event => {
      if (event.key==="Enter") {
        event.preventDefault();
        openSearch(navInput.value);
        submitSearch();
      }
    });
  }
}

/* ============================================================
   22. MESSAGES
============================================================ */

let conversations=[
  {
    name:"Amara Johnson",
    username:"@amarajohnson",
    avatar:photo("photo-1534528741775-53994a69daeb"),
    messages:[
      {from:"them",text:"Hello! Welcome to WORLDVIEW."},
      {from:"me",text:"Thank you. Nice to connect."}
    ]
  },
  {
    name:"David Williams",
    username:"@davidwilliams",
    avatar:photo("photo-1500648767791-00dcc994a43e"),
    messages:[
      {from:"them",text:"I enjoyed seeing your posts."}
    ]
  },
  {
    name:"Sophia Martinez",
    username:"@sophiamartinez",
    avatar:photo("photo-1531123897727-8f129e1688ce"),
    messages:[
      {from:"them",text:"Hello from Madrid!"}
    ]
  }
];

let activeConversationIndex=-1;

function openMessages(username="") {
  showOnlyScreen("messagesScreen");
  activeConversationIndex=-1;

  if (username) {
    let index=conversations.findIndex(c => c.username===username);

    if (index<0) {
      const account=testAccounts.find(a => a.username===username);

      if (account) {
        conversations.unshift({
          name:account.name,
          username:account.username,
          avatar:account.avatar,
          messages:[]
        });
        index=0;
      }
    }

    if (index>=0) openConversation(index);
    else renderConversations();
  } else {
    renderConversations();
  }
}

function renderConversations() {
  const list=$("conversationsList");
  const listView=$("messagesListView");
  const chat=$("activeChatView");
  const newView=$("newMessageView");

  if (!list) return;

  if (listView) listView.hidden=false;
  if (chat) chat.hidden=true;
  if (newView) newView.hidden=true;

  list.replaceChildren();

  conversations.forEach((conversation,index) => {
    const button=document.createElement("button");
    button.type="button";
    button.style.cssText="display:flex;align-items:center;gap:12px;width:100%;padding:12px;text-align:left;border:0;border-bottom:1px solid #ffffff20;background:transparent;color:inherit";

    const avatar=document.createElement("img");
    avatar.src=conversation.avatar;
    avatar.alt="";
    avatar.style.cssText="width:46px;height:46px;border-radius:50%;object-fit:cover";

    const details=document.createElement("span");
    details.innerHTML=`<strong>${escapeHTML(conversation.name)}</strong><br><small>${escapeHTML(conversation.messages.at(-1)?.text||"Start a conversation")}</small>`;

    button.append(avatar,details);
    button.addEventListener("click",() => openConversation(index));
    list.appendChild(button);
  });
}

function openConversation(index) {
  const conversation=conversations[index];
  if (!conversation) return;

  activeConversationIndex=index;

  const listView=$("messagesListView");
  const chat=$("activeChatView");
  const newView=$("newMessageView");

  if (listView) listView.hidden=true;
  if (chat) chat.hidden=false;
  if (newView) newView.hidden=true;

  const avatar=$("chatContactAvatar");
  const name=$("chatContactName");
  const status=$("chatContactStatus");

  if (avatar) avatar.src=conversation.avatar;
  if (name) name.textContent=conversation.name;
  if (status) status.textContent="WORLDVIEW member";

  renderChatMessages();
}

function renderChatMessages() {
  const container=$("chatMessages");
  if (!container || activeConversationIndex<0) return;

  container.replaceChildren();

  const conversation=conversations[activeConversationIndex];

  conversation.messages.forEach(message => {
    const bubble=document.createElement("div");
    bubble.textContent=message.text;
    bubble.style.cssText=`
      max-width:78%;width:fit-content;margin:8px 0;padding:11px 14px;
      border-radius:14px;background:${message.from==="me"?"#244c78":"#263449"};
      color:white;${message.from==="me"?"margin-left:auto;":""}
    `;
    container.appendChild(bubble);
  });

  container.scrollTop=container.scrollHeight;
}

function sendMessage(event) {
  event?.preventDefault();

  const input=$("messageInput");
  if (!input || !input.value.trim() || activeConversationIndex<0) return;

  conversations[activeConversationIndex].messages.push({
    from:"me",
    text:input.value.trim()
  });

  input.value="";
  renderChatMessages();
}

function openNewMessage() {
  const list=$("messagesListView");
  const chat=$("activeChatView");
  const view=$("newMessageView");

  if (list) list.hidden=true;
  if (chat) chat.hidden=true;
  if (view) view.hidden=false;

  renderNewMessageResults("");
}

function renderNewMessageResults(query) {
  const results=$("newMessageResults");
  if (!results) return;

  results.replaceChildren();

  const matches=testAccounts.filter(account =>
    `${account.name} ${account.username} ${account.location}`
      .toLowerCase().includes(query.toLowerCase())
  );

  matches.forEach(account => {
    const button=document.createElement("button");
    button.type="button";
    button.textContent=`${account.name} — ${account.location}`;
    button.style.cssText="display:block;width:100%;padding:12px;text-align:left;background:transparent;color:inherit;border-bottom:1px solid #ffffff20";

    button.addEventListener("click",() => {
      let index=conversations.findIndex(c => c.username===account.username);

      if (index<0) {
        conversations.unshift({
          name:account.name,
          username:account.username,
          avatar:account.avatar,
          messages:[]
        });
        index=0;
      }

      openConversation(index);
    });

    results.appendChild(button);
  });
}

function setupMessages() {
  $("messagesBack")?.addEventListener("click",returnToGlobe);
  $("newMessageButton")?.addEventListener("click",openNewMessage);
  $("chatBackToList")?.addEventListener("click",renderConversations);
  $("newMessageBack")?.addEventListener("click",renderConversations);

  $("messageForm")?.addEventListener("submit",sendMessage);

  $("sendMessageButton")?.addEventListener("click",sendMessage);

  $("newMessageSearch")?.addEventListener("input",event => {
    renderNewMessageResults(event.target.value);
  });

  $("messagesSearchInput")?.addEventListener("input",event => {
    const query=event.target.value.toLowerCase();

    document.querySelectorAll("#conversationsList button").forEach(button => {
      button.hidden=!button.textContent.toLowerCase().includes(query);
    });
  });

  $("messageAttachmentButton")?.addEventListener("click",() => {
    showNotice("Attachments can be connected to the media upload service.");
  });

  $("chatMoreButton")?.addEventListener("click",() => {
    showNotice("Conversation options.");
  });
}

/* ============================================================
   23. SETTINGS
============================================================ */

const settingDescriptions={
  account:"Manage your account information and account preferences.",
  "edit-profile":"Update your name, username, profile photo and biography.",
  password:"Manage your password and account security.",
  privacy:"Choose who can view your profile and interact with you.",
  blocked:"View and manage accounts you have blocked.",
  notifications:"Control notifications for messages, posts and activity.",
  language:"Choose the language used throughout WORLDVIEW.",
  appearance:"Manage how WORLDVIEW looks on your device.",
  help:"Find help and support for using WORLDVIEW.",
  about:"WORLDVIEW — Explore the world, discover people and share experiences."
};

function openSettings() {
  showOnlyScreen("settingsScreen");
}

function openSettingDetail(key) {
  const detail=$("settingsDetailView");
  const main=$("settingsMainView");

  if (main) main.hidden=true;
  if (detail) detail.hidden=false;

  if ($("settingsDetailTitle")) {
    $("settingsDetailTitle").textContent=
      key.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  }

  if ($("settingsDetailContent")) {
    $("settingsDetailContent").textContent=
      settingDescriptions[key]||"Settings";
  }
}

function setupSettings() {
  $("settingsBack")?.addEventListener("click",returnToGlobe);
  $("settingsDetailBack")?.addEventListener("click",() => {
    if ($("settingsDetailView")) $("settingsDetailView").hidden=true;
    if ($("settingsMainView")) $("settingsMainView").hidden=false;
  });

  document.querySelectorAll("[data-setting]").forEach(button => {
    button.addEventListener("click",() => {
      openSettingDetail(button.dataset.setting);
    });
  });

  $("skyViewSettings")?.addEventListener("click",openSettings);
  $("skyViewSettingsLink")?.addEventListener("click",openSettings);

  $("logoutButton")?.addEventListener("click",() => {
    showNotice("You have reached the account logout option.");
  });
}

/* ============================================================
   24. CONNECT PERSONAL PROFILE AND BOTTOM NAVIGATION
============================================================ */

function setupNavigation() {
  $("navExplore")?.addEventListener("click",returnToGlobe);
  $("navProfile")?.addEventListener("click",openMyProfile);

  $("profileBack")?.addEventListener("click",returnToGlobe);
  $("searchBack")?.addEventListener("click",returnToGlobe);

  $("skyViewBack")?.addEventListener("click",returnToGlobe);
  $("skyViewMessages")?.addEventListener("click",() => openMessages());
  $("skyViewEdit")?.addEventListener("click",openSettings);

  $("skyViewMyPosts")?.addEventListener("click",openMyProfile);
  $("skyViewSaved")?.addEventListener("click",() => {
    showNotice("Your saved posts will appear here.");
  });

  $("skyViewGallery")?.addEventListener("click",openMyProfile);
}

/* ============================================================
   25. START WORLDVIEW
============================================================ */

function startWorldview() {
  if (window.WORLDVIEW_COMPLETE_LOADED) return;
  window.WORLDVIEW_COMPLETE_LOADED=true;

  setupNavigation();
  setupSearch();
  setupMessages();
  setupSettings();

  if (globeContainer) {
    createGlobe();
  }

  showOnlyScreen("globeScreen");

  console.log("WORLDVIEW complete script loaded.");
  console.log("Geographical posts:",allPosts.length);
  console.log("Artificial creator accounts:",testAccounts.length);
}

if (document.readyState==="loading") {
  document.addEventListener("DOMContentLoaded",startWorldview,{once:true});
} else {
  startWorldview();
}
"use strict";

/* WORLDVIEW — Globe, creators, My Space, media, messages and settings */

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const STORE = "worldview_demo_v1";

const photos = [
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=700",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=700",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=700",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700"
];
const videos = [
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  "https://www.w3schools.com/html/mov_bbb.mp4"
];

const cities = [
 ["Lagos",6.5244,3.3792,"Africa"],["Abuja",9.0765,7.3986,"Africa"],
 ["Accra",5.6037,-0.187,"Africa"],["Nairobi",-1.2921,36.8219,"Africa"],
 ["Cape Town",-33.9249,18.4241,"Africa"],["Cairo",30.0444,31.2357,"Africa"],
 ["London",51.5072,-0.1276,"Europe"],["Paris",48.8566,2.3522,"Europe"],
 ["Rome",41.9028,12.4964,"Europe"],["Berlin",52.52,13.405,"Europe"],
 ["Madrid",40.4168,-3.7038,"Europe"],["Amsterdam",52.3676,4.9041,"Europe"],
 ["New York",40.7128,-74.006,"North America"],["Toronto",43.6532,-79.3832,"North America"],
 ["Los Angeles",34.0522,-118.2437,"North America"],["Mexico City",19.4326,-99.1332,"North America"],
 ["Rio de Janeiro",-22.9068,-43.1729,"South America"],["São Paulo",-23.5505,-46.6333,"South America"],
 ["Buenos Aires",-34.6037,-58.3816,"South America"],["Lima",-12.0464,-77.0428,"South America"],
 ["Tokyo",35.6762,139.6503,"Asia"],["Dubai",25.2048,55.2708,"Asia"],
 ["Mumbai",19.076,72.8777,"Asia"],["Singapore",1.3521,103.8198,"Asia"],
 ["Seoul",37.5665,126.978,"Asia"],["Beijing",39.9042,116.4074,"Asia"],
 ["Sydney",-33.8688,151.2093,"Oceania"],["Melbourne",-37.8136,144.9631,"Oceania"],
 ["Auckland",-36.8509,174.7645,"Oceania"],["Suva",-18.1248,178.4501,"Oceania"]
];

const creatorNames = [
 "Amara James","Daniel Cole","Maya Williams","Tunde Bello","Zara Okafor",
 "David Mensah","Aisha Khan","Leo Martin","Nia Johnson","Kelechi Obi"
];

let saved = loadStore();
let posts = saved.posts || [];
let creators = saved.creators || [];
let conversations = saved.conversations || {};
let currentScreen = "home";
let previousScreen = "home";
let currentCreator = null;
let currentPostList = [];
let currentPostIndex = 0;
let currentChat = null;
let globe = null;
let globePOV = {lat:15,lng:10,altitude:2.2};
let globeReady = false;
let selectedContinent = "All";
let userProfile = saved.profile || {
  name:"Your Name",username:"yourworld",bio:"My world, my moments.",
  avatar:photos[1],followers:0,following:0
};

function loadStore(){
  try{return JSON.parse(localStorage.getItem(STORE)) || {};}
  catch(e){return {};}
}
function persist(){
  try{
    localStorage.setItem(STORE,JSON.stringify({
      posts,creators,conversations,profile:userProfile
    }));
  }catch(e){console.warn("Storage limit reached. Try a smaller media file.");}
}
function escapeHTML(value=""){
  return String(value).replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}
function showScreen(id){
  const target = document.getElementById(id);
  if(!target)return;
  $$(".screen").forEach(s=>s.classList.remove("active"));
  target.classList.add("active");
  currentScreen=id;
  $("#bottomNavigation").style.display =
    ["profileScreen","mediaViewerScreen","settingsScreen","businessDetail"].includes(id) ? "none":"flex";
  $$(".bottom-nav button").forEach(b=>b.classList.remove("selected"));
  if(id==="home")$("#navExplore").classList.add("selected");
  if(id==="searchScreen")$("#navSearch").classList.add("selected");
  if(id==="skyViewScreen")$("#navProfile").classList.add("selected");
  if(id==="messagesScreen")$("#navMessages").classList.add("selected");
  if(id==="home")restoreGlobe();
}
function saveGlobePosition(){
  if(!globeReady)return;
  try{globePOV=globe.pointOfView();}catch(e){}
}
function restoreGlobe(){
  if(!globeReady)return;
  requestAnimationFrame(()=>{
    const stage=$(".world-stage");
    if(stage && globe){
      globe.width(stage.clientWidth).height(stage.clientHeight);
      globe.pointOfView(globePOV,500);
    }
  });
}
function openPrevious(){
  showScreen(previousScreen || "home");
}
function setPrevious(){
  previousScreen=currentScreen;
}

/* ---------- Demo creators and geographical posts ---------- */

if(!creators.length){
  creators=creatorNames.map((name,i)=>({
    id:"creator-"+i,name,username:name.toLowerCase().replace(/\s/g,""),
    bio:[
      "Sharing everyday moments from around the world.",
      "Travel, culture, people and new experiences.",
      "Discovering beautiful places and real stories."
    ][i%3],
    avatar:photos[i%photos.length],
    posts:[]
  }));
}
if(!posts.length){
  let id=0;
  for(let i=0;i<2000;i++){
    const city=cities[i%cities.length];
    const creator=creators[i%creators.length];
    const isVideo=i%5===0;
    posts.push({
      id:"world-"+id++,creatorId:creator.id,creator:creator.name,
      username:creator.username,avatar:creator.avatar,
      title:`A moment from ${city[0]}`,
      caption:`Discovering ${city[0]} and sharing a moment with the WORLDVIEW community.`,
      city:city[0],lat:city[1]+((i%9)-4)*.035,
      lng:city[2]+((i%11)-5)*.035,continent:city[3],
      type:isVideo?"video":"image",
      media:isVideo?videos[i%videos.length]:photos[i%photos.length],
      likes:0,comments:[],createdAt:Date.now()-i*1000
    });
  }
}
creators.forEach(c=>{
  if(!Array.isArray(c.posts))c.posts=[];
});
persist();

/* ---------- Globe ---------- */

function initGlobe(){
  const host=$("#globeViz");
  if(!host || typeof Globe!=="function")return;

  const points=posts.slice(0,2000).map(p=>({
    lat:p.lat,lng:p.lng,size:.12,color:p.type==="video"?"#36d6c2":"#5d9eff",
    post:p
  }));

  globe=Globe()(host)
    .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
    .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true)
    .atmosphereColor("#3a9bdb")
    .atmosphereAltitude(.18)
    .pointsData(points)
    .pointLat(d=>d.lat)
    .pointLng(d=>d.lng)
    .pointAltitude(.012)
    .pointRadius(d=>d.size)
    .pointColor(d=>d.color)
    .onPointClick(d=>openCreator(d.post.creatorId,d.post));

  globe.width(host.clientWidth).height(host.clientHeight);
  globe.pointOfView(globePOV);
  globe.controls().autoRotate=true;
  globe.controls().autoRotateSpeed=.32;
  globe.controls().enableDamping=true;
  globeReady=true;
  addGlobeBillboards();
  window.addEventListener("resize",restoreGlobe);
}

function addGlobeBillboards(){
  const layer=$("#linkshop-discovery-layer");
  if(!layer)return;
  layer.innerHTML="";
  const featured=posts.filter((p,i)=>i%90===0).slice(0,18);
  featured.forEach(post=>{
    const card=document.createElement("button");
    card.className="globe-business";
    card.innerHTML=post.type==="video"
      ? `<video muted playsinline preload="metadata" src="${post.media}"></video><strong>${escapeHTML(post.city)}</strong><small>${escapeHTML(post.creator)}</small>`
      : `<img src="${post.media}" alt=""><strong>${escapeHTML(post.city)}</strong><small>${escapeHTML(post.creator)}</small>`;
    card.addEventListener("click",()=>openCreator(post.creatorId,post));
    layer.appendChild(card);
  });
  const videosOnGlobe=$$("video",layer);
  videosOnGlobe.forEach(v=>{
    v.muted=true;v.playsInline=true;
    const play=v.play();
    if(play && play.catch)play.catch(()=>{});
  });
  positionBillboards();
}
function positionBillboards(){
  const layer=$("#linkshop-discovery-layer");
  if(!globeReady||!layer||!globe)return;
  const cards=$$(".globe-business",layer);
  cards.forEach((card,i)=>{
    const p=posts.filter((x,n)=>n%90===0)[i];
    if(!p)return;
    const point=globe.getScreenCoords(p.lat,p.lng,.04);
    if(point && Number.isFinite(point.x) && Number.isFinite(point.y)){
      card.style.left=point.x+"px";
      card.style.top=point.y+"px";
      card.style.display="block";
    }else card.style.display="none";
  });
  requestAnimationFrame(positionBillboards);
}

function setupJoystick(){
  const pad=$(".joy-ring"),knob=$("#joyKnob");
  if(!pad||!knob)return;
  let active=false,origin=null;
  function move(e){
    if(!active)return;
    const r=pad.getBoundingClientRect();
    const x=e.clientX-(r.left+r.width/2);
    const y=e.clientY-(r.top+r.height/2);
    const max=25,dist=Math.hypot(x,y)||1;
    const dx=x/dist*Math.min(max,dist),dy=y/dist*Math.min(max,dist);
    knob.style.transform=`translate(${dx}px,${dy}px)`;
    if(globeReady){
      const pov=globe.pointOfView();
      globe.pointOfView({
        lat:Math.max(-80,Math.min(80,pov.lat-dy*.16)),
        lng:pov.lng+dx*.16,
        altitude:pov.altitude
      },0);
    }
  }
  function stop(){
    active=false;knob.style.transform="";
    window.removeEventListener("pointermove",move);
    window.removeEventListener("pointerup",stop);
  }
  pad.addEventListener("pointerdown",e=>{
    active=true;pad.setPointerCapture?.(e.pointerId);
    window.addEventListener("pointermove",move);
    window.addEventListener("pointerup",stop);
  });
}
function setupGlobeButtons(){
  $("#zoomIn").onclick=()=>zoomGlobe(-.5);
  $("#zoomOut").onclick=()=>zoomGlobe(.5);
  $("#resetGlobe").onclick=()=>{
    globePOV={lat:15,lng:10,altitude:2.2};
    if(globeReady)globe.pointOfView(globePOV,700);
  };
}
function zoomGlobe(change){
  if(!globeReady)return;
  const p=globe.pointOfView();
  globe.pointOfView({...p,altitude:Math.max(.7,Math.min(5,p.altitude+change))},350);
}

/* ---------- Continents and discovery feed ---------- */

const continents=["All","Africa","Europe","Asia","North America","South America","Oceania"];
function renderContinents(){
  $("#continentStrip").innerHTML=continents.map(c=>
    `<button class="${selectedContinent===c?"active":""}" data-continent="${c}">${c}</button>`
  ).join("");
  $$("[data-continent]").forEach(b=>b.onclick=()=>{
    selectedContinent=b.dataset.continent;
    $("#viewLabel").textContent=selectedContinent==="All"?"Global View":selectedContinent;
    renderContinents();renderFeed();
    if(globeReady && selectedContinent!=="All"){
      const city=cities.find(c=>c[3]===selectedContinent);
      if(city)globe.pointOfView({lat:city[1],lng:city[2],altitude:1.8},700);
    }
  });
}
function renderFeed(){
  const list=posts.filter(p=>selectedContinent==="All"||p.continent===selectedContinent).slice(0,60);
  $("#discoverFeed").innerHTML=list.map(p=>`
    <article class="feed-card" data-post="${p.id}">
      ${p.type==="video"?`<video muted playsinline preload="metadata" src="${p.media}"></video>`:`<img loading="lazy" src="${p.media}" alt="">`}
      <div><strong>${escapeHTML(p.title)}</strong><p>${escapeHTML(p.creator)} · ${escapeHTML(p.city)}</p></div>
    </article>`).join("");
  $$(".feed-card").forEach(card=>card.onclick=()=>{
    const p=posts.find(x=>x.id===card.dataset.post);
    if(p)openCreator(p.creatorId,p);
  });
}

/* ---------- Profiles ---------- */

function getCreator(id){
  if(id==="owner")return {
    id:"owner",name:userProfile.name,username:userProfile.username,
    bio:userProfile.bio,avatar:userProfile.avatar,
    posts:posts.filter(p=>p.owner)
  };
  return creators.find(c=>c.id===id)||creators[0];
}
function creatorPosts(id){
  if(id==="owner")return posts.filter(p=>p.owner);
  const c=getCreator(id);
  const own=posts.filter(p=>p.creatorId===id && !p.owner);
  return own.length?own:posts.filter(p=>p.creatorId===id).slice(0,12);
}
function openCreator(id,selectedPost){
  saveGlobePosition();setPrevious();
  currentCreator=id;
  const c=getCreator(id);
  const list=creatorPosts(id);
  if(selectedPost && !list.some(p=>p.id===selectedPost.id))list.unshift(selectedPost);
  currentPostList=list.length?list:[{
    id:"empty",creatorId:id,creator:c.name,title:"Welcome",
    caption:"This creator has not shared any posts yet.",
    type:"image",media:c.avatar,comments:[]
  }];
  $("#profileTitle").textContent=c.name;
  $("#profileName").textContent=c.name;
  $("#profileBio").textContent=c.bio||"";
  $("#profileAvatar").src=c.avatar;
  $("#profilePostCount").textContent=list.length+" posts";
  renderProfileThumbnails();
  showScreen("profileScreen");
}
function renderProfileThumbnails(){
  $("#profileThumbnails").innerHTML=currentPostList.map((p,i)=>`
    <button class="${i===0?"active":""}" data-index="${i}">
      <img src="${p.type==="image"?p.media:(p.thumbnail||photos[i%photos.length])}" alt="">
    </button>`).join("");
  $$("[data-index]",$("#profileThumbnails")).forEach(b=>b.onclick=()=>{
    currentPostIndex=Number(b.dataset.index);
    openViewer(currentPostIndex,"profileScreen");
  });
  if(currentPostList.length){
    const p=currentPostList[0];
    $("#profileMainViewer").innerHTML=mediaMarkup(p);
    $("#profileMainViewer").onclick=()=>openViewer(0,"profileScreen");
  }
}
function mediaMarkup(p){
  return p.type==="video"
    ? `<video controls playsinline preload="metadata" src="${p.media}"></video>`
    : `<img src="${p.media}" alt="${escapeHTML(p.title||"Post")}">`;
}

/* ---------- Full media viewer ---------- */

let viewerReturnScreen="profileScreen";
function openViewer(index,returnTo){
  viewerReturnScreen=returnTo||currentScreen;
  currentPostIndex=Math.max(0,Math.min(index,currentPostList.length-1));
  renderViewer();
  showScreen("mediaViewerScreen");
}
function renderViewer(){
  const p=currentPostList[currentPostIndex];
  if(!p)return;
  $("#viewerCreator").textContent=p.creator||userProfile.name;
  $("#viewerMedia").innerHTML=mediaMarkup(p);
  $("#viewerCaptionTitle").textContent=p.title||"";
  $("#viewerCaption").textContent=p.caption||"";
  $("#viewerCounter").textContent=`${currentPostIndex+1} / ${currentPostList.length}`;
  $("#viewerLike").textContent=p.liked?"♥ Liked":"♡ Like";
  $("#viewerSave").textContent=p.saved?"★ Saved":"☆ Save";
  $("#viewerComments").innerHTML=(p.comments||[]).map(c=>
    `<p><strong>${escapeHTML(c.name||"Member")}:</strong> ${escapeHTML(c.text)}</p>`
  ).join("");
}
function viewerMove(step){
  currentPostIndex=(currentPostIndex+step+currentPostList.length)%currentPostList.length;
  renderViewer();
}
$("#viewerBack").onclick=()=>showScreen(viewerReturnScreen);
$("#viewerPrevious").onclick=()=>viewerMove(-1);
$("#viewerNext").onclick=()=>viewerMove(1);
$("#viewerLike").onclick=()=>{
  const p=currentPostList[currentPostIndex];p.liked=!p.liked;
  p.likes=(p.likes||0)+(p.liked?1:-1);persist();renderViewer();
};
$("#viewerSave").onclick=()=>{
  const p=currentPostList[currentPostIndex];p.saved=!p.saved;persist();renderViewer();
};
$("#viewerShare").onclick=async()=>{
  const p=currentPostList[currentPostIndex];
  const share={title:p.title||"WORLDVIEW post",text:p.caption||"",url:location.href};
  if(navigator.share){try{await navigator.share(share);}catch(e){}}
  else if(navigator.clipboard){navigator.clipboard.writeText(share.text+" "+share.url).then(()=>alert("Link copied."));}
  else alert("Sharing is not supported on this browser.");
};
$("#viewerComment").onclick=()=>$("#commentInput").focus();
$("#commentForm").onsubmit=e=>{
  e.preventDefault();
  const input=$("#commentInput"),value=input.value.trim();
  if(!value)return;
  const p=currentPostList[currentPostIndex];
  p.comments=p.comments||[];
  p.comments.push({name:userProfile.name,text:value});
  input.value="";persist();renderViewer();
};

/* ---------- My Space and local post upload ---------- */

function renderMySpace(){
  $("#skyViewName").textContent=userProfile.name;
  $("#skyViewUsername").textContent="@"+userProfile.username;
  $("#skyViewBio").textContent=userProfile.bio;
  $("#skyViewAvatar").src=userProfile.avatar;
  $("#settingsAvatar").src=userProfile.avatar;
  $("#settingsProfileName").textContent=userProfile.name;
  $("#settingsProfileUsername").textContent="@"+userProfile.username;
  const mine=posts.filter(p=>p.owner);
  $("#skyViewPosts").textContent=mine.length+" posts";
  $("#skyViewFollowers").textContent=userProfile.followers+" followers";
  $("#skyViewFollowing").textContent=userProfile.following+" following";
  $("#skyViewGallery").innerHTML=mine.map(p=>`
    <button data-mypost="${p.id}">${p.type==="video"
      ?`<video muted playsinline src="${p.media}"></video>`
      :`<img src="${p.media}" alt="">`}</button>`).join("")||'<div class="empty-state">Your posts will appear here.</div>';
  $$("[data-mypost]").forEach(b=>b.onclick=()=>{
    currentPostList=mine;openViewer(mine.findIndex(p=>p.id===b.dataset.mypost),"skyViewScreen");
  });
  const savedPosts=posts.filter(p=>p.saved);
  $("#skyViewSaved").innerHTML=savedPosts.map(p=>
    `<button data-saved="${p.id}"><img src="${p.type==="image"?p.media:(p.thumbnail||photos[0])}" alt=""></button>`
  ).join("")||'<div class="empty-state">Your saved posts will appear here.</div>';
  $$("[data-saved]").forEach(b=>b.onclick=()=>{
    currentPostList=savedPosts;openViewer(savedPosts.findIndex(p=>p.id===b.dataset.saved),"skyViewScreen");
  });
}
function openMySpace(){saveGlobePosition();renderMySpace();showScreen("skyViewScreen");}
$("#navProfile").onclick=openMySpace;
$("#mySpaceShortcut").onclick=openMySpace;
$("#skyViewBack").onclick=()=>showScreen("home");
$("#createPostButton").onclick=()=>$("#postFileInput").click();
$("#postFileInput").onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>4*1024*1024){
    alert("Please choose a file smaller than 4 MB for this device demo.");
    e.target.value="";return;
  }
  const reader=new FileReader();
  reader.onload=()=>{
    const media=reader.result;
    const post={
      id:"my-"+Date.now(),owner:true,creatorId:"owner",
      creator:userProfile.name,username:userProfile.username,
      title:file.name,caption:"",type:file.type.startsWith("video")?"video":"image",
      media,city:"My Space",continent:"Personal",lat:0,lng:0,
      likes:0,comments:[],createdAt:Date.now()
    };
    posts.unshift(post);persist();renderMySpace();
    alert("Your post has been added to My Space on this device.");
  };
  reader.readAsDataURL(file);
  e.target.value="";
};

/* ---------- Edit profile ---------- */

function editProfileForm(){
  $("#settingsDetailTitle").textContent="Edit profile";
  $("#settingsDetailContent").innerHTML=`
    <label>Name</label><input id="editName" value="${escapeHTML(userProfile.name)}">
    <label>Username</label><input id="editUsername" value="${escapeHTML(userProfile.username)}">
    <label>Bio</label><textarea id="editBio" rows="4">${escapeHTML(userProfile.bio)}</textarea>
    <button id="saveProfile">Save profile</button>
    <button id="changeAvatar">Change profile photo</button>`;
  $("#saveProfile").onclick=()=>{
    userProfile.name=$("#editName").value.trim()||userProfile.name;
    userProfile.username=$("#editUsername").value.trim().replace(/^@/,"")||userProfile.username;
    userProfile.bio=$("#editBio").value.trim();
    persist();renderMySpace();$("#settingsProfileName").textContent=userProfile.name;
    alert("Profile saved on this device.");
    showScreen("skyViewScreen");
  };
  $("#changeAvatar").onclick=()=>$("#avatarFileInput").click();
}
$("#avatarFileInput").onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>2*1024*1024){alert("Choose an image smaller than 2 MB.");return;}
  const reader=new FileReader();
  reader.onload=()=>{userProfile.avatar=reader.result;persist();renderMySpace();};
  reader.readAsDataURL(file);e.target.value="";
};

/* ---------- Messages: one submit handler, no double-send ---------- */

function openMessages(){
  setPrevious();renderConversations();
  $("#messagesListView").hidden=false;
  $("#activeChatView").hidden=true;
  $("#newMessageView").hidden=true;
  showScreen("messagesScreen");
}
function renderConversations(){
  const entries=Object.entries(conversations);
  $("#conversationsList").innerHTML=entries.map(([id,items])=>{
    const c=getCreator(id);
    const last=items[items.length-1];
    return `<div class="conversation-row" data-chat="${id}">
      <img src="${c.avatar}" alt=""><div><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(last?.text||"Start a conversation")}</small></div>
    </div>`;
  }).join("")||'<div class="empty-state">Your conversations will appear here.</div>';
  $$("[data-chat]").forEach(b=>b.onclick=()=>openChat(b.dataset.chat));
}
function openChat(id){
  currentChat=id;
  conversations[id]=conversations[id]||[];
  const c=getCreator(id);
  $("#chatContactName").textContent=c.name;
  $("#chatContactStatus").textContent="WORLDVIEW member";
  $("#messagesListView").hidden=true;
  $("#newMessageView").hidden=true;
  $("#activeChatView").hidden=false;
  renderChat();
}
function renderChat(){
  const items=conversations[currentChat]||[];
  $("#chatMessages").innerHTML=items.map(m=>
    `<div class="chat-bubble ${m.mine?"mine":""}">${escapeHTML(m.text)}</div>`
  ).join("");
  $("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;
}
$("#messageForm").onsubmit=e=>{
  e.preventDefault();
  const input=$("#messageInput"),value=input.value.trim();
  if(!value||!currentChat)return;
  conversations[currentChat]=conversations[currentChat]||[];
  conversations[currentChat].push({text:value,mine:true,time:Date.now()});
  input.value="";persist();renderChat();
};
$("#messagesBack").onclick=()=>openPrevious();
$("#chatBackToList").onclick=()=>{
  $("#activeChatView").hidden=true;$("#messagesListView").hidden=false;renderConversations();
};
$("#newMessageButton").onclick=()=>{
  $("#messagesListView").hidden=true;$("#activeChatView").hidden=true;$("#newMessageView").hidden=false;
};
$("#newMessageBack").onclick=()=>{
  $("#newMessageView").hidden=true;$("#messagesListView").hidden=false;
};
function renderNewMessageResults(q=""){
  const matches=creators.filter(c=>(c.name+" "+c.username).toLowerCase().includes(q.toLowerCase()));
  $("#newMessageResults").innerHTML=matches.map(c=>
    `<div class="search-result" data-newchat="${c.id}"><img src="${c.avatar}" alt=""><div><strong>${escapeHTML(c.name)}</strong><small>@${escapeHTML(c.username)}</small></div></div>`
  ).join("");
  $$("[data-newchat]").forEach(b=>b.onclick=()=>{
    conversations[b.dataset.newchat]=conversations[b.dataset.newchat]||[];
    persist();openChat(b.dataset.newchat);
  });
}
$("#newMessageSearch").oninput=e=>renderNewMessageResults(e.target.value);
$("#messagesSearchInput").oninput=e=>{
  const q=e.target.value.toLowerCase();
  $$(".conversation-row").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q));
};
$("#skyViewMessages").onclick=openMessages;
$("#profileMessages").onclick=()=>{
  const id=currentCreator;
  if(id==="owner"){openMessages();return;}
  conversations[id]=conversations[id]||[];persist();openMessages();openChat(id);
};

/* ---------- Settings ---------- */

function openSettings(){
  setPrevious();
  $("#settingsMenu").hidden=false;
  $("#settingsDetailView").hidden=true;
  showScreen("settingsScreen");
}
$("#skyViewSettings").onclick=openSettings;
$("#profileSettings").onclick=openSettings;
$("#settingsBack").onclick=()=>openPrevious();
$("#settingsDetailBack").onclick=()=>{
  $("#settingsDetailView").hidden=true;$("#settingsMenu").hidden=false;
};
function showSetting(key){
  $("#settingsMenu").hidden=true;$("#settingsDetailView").hidden=false;
  const title=key.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  $("#settingsDetailTitle").textContent=title;
  if(key==="edit-profile"){editProfileForm();return;}
  const descriptions={
    account:"Manage your WORLDVIEW account information on this device.",
    privacy:"Choose how your public profile is presented.",
    notifications:"Notification preferences for this device demo.",
    appearance:"WORLDVIEW currently uses its dark globe theme.",
    help:"For help, contact the WORLDVIEW support team when support is connected.",
    about:"WORLDVIEW — Don't scroll through the world. Explore it."
  };
  $("#settingsDetailContent").innerHTML=`<p>${escapeHTML(descriptions[key]||"Settings")}</p>`;
  if(key==="privacy"){
    $("#settingsDetailContent").innerHTML+=`
      <label><input type="checkbox" checked> Public profile</label>
      <label><input type="checkbox" checked> Allow messages</label>
      <label><input type="checkbox"> Show activity status</label>`;
  }
  if(key==="notifications"){
    $("#settingsDetailContent").innerHTML+=`
      <label><input type="checkbox" checked> Messages</label>
      <label><input type="checkbox" checked> Likes and comments</label>
      <label><input type="checkbox" checked> New followers</label>`;
  }
}
$$("[data-setting]").forEach(b=>b.onclick=()=>showSetting(b.dataset.setting));
$("#skyViewEdit").onclick=()=>{
  openSettings();showSetting("edit-profile");
};

/* ---------- Search ---------- */

function runSearch(query){
  const q=(query||"").trim().toLowerCase();
  if(!q)return;
  const foundCreators=creators.filter(c=>(c.name+" "+c.username).toLowerCase().includes(q));
  const foundCities=cities.filter(c=>c[0].toLowerCase().includes(q));
  const foundPosts=posts.filter(p=>(p.title+" "+p.city+" "+p.caption).toLowerCase().includes(q)).slice(0,12);
  $("#globalSearchResults").innerHTML=[
    ...foundCreators.map(c=>`<div class="search-result" data-result-creator="${c.id}"><img src="${c.avatar}" alt=""><div><strong>${escapeHTML(c.name)}</strong><small>Creator · @${escapeHTML(c.username)}</small></div></div>`),
    ...foundCities.map(c=>`<div class="search-result" data-city="${c[0]}"><div>🌍</div><div><strong>${escapeHTML(c[0])}</strong><small>${c[3]}</small></div></div>`),
    ...foundPosts.map(p=>`<div class="search-result" data-result-post="${p.id}"><img src="${p.type==="image"?p.media:(p.thumbnail||photos[0])}" alt=""><div><strong>${escapeHTML(p.title)}</strong><small>${escapeHTML(p.city)} · ${escapeHTML(p.creator)}</small></div></div>`)
  ].join("")||'<div class="empty-state">No results found.</div>';
  $$("[data-result-creator]").forEach(b=>b.onclick=()=>openCreator(b.dataset.resultCreator));
  $$("[data-city]").forEach(b=>b.onclick=()=>{
    const c=cities.find(x=>x[0]===b.dataset.city);
    showScreen("home");
    if(c&&globeReady)globe.pointOfView({lat:c[1],lng:c[2],altitude:1.5},800);
  });
  $$("[data-result-post]").forEach(b=>b.onclick=()=>{
    const p=posts.find(x=>x.id===b.dataset.resultPost);
    if(p)openCreator(p.creatorId,p);
  });
}
$("#searchGo").onclick=()=>{
  $("#searchPageInput").value=$("#globalSearchInput").value;
  showScreen("searchScreen");runSearch($("#searchPageInput").value);
};
$("#globalSearchInput").addEventListener("keydown",e=>{
  if(e.key==="Enter")$("#searchGo").click();
});
$("#searchPageInput").oninput=e=>runSearch(e.target.value);
$("#navSearch").onclick=()=>showScreen("searchScreen");

/* ---------- Navigation and screen restoration ---------- */

$("#navExplore").onclick=()=>showScreen("home");
$("#brandHome").onclick=()=>showScreen("home");
$("#profileBack").onclick=()=>showScreen("home");
$("#closeDetail").onclick=()=>showScreen("home");
$$("[data-back]").forEach(b=>b.onclick=()=>showScreen("home"));

function startWorldview(){
  renderContinents();
  renderFeed();
  renderMySpace();
  renderNewMessageResults();
  setupGlobeButtons();
  setupJoystick();
  initGlobe();

  // Keep the globe correctly sized after returning from another screen.
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden && currentScreen==="home")restoreGlobe();
  });
  window.addEventListener("orientationchange",()=>setTimeout(restoreGlobe,250));
}

if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",startWorldview,{once:true});
}else{
  startWorldview();
}

