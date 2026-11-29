"use strict";

/* ============================================================
   LINKSHOP ONLINE — GEOGRAPHICAL DISCOVERY ENGINE
   Distributed geographical previews and stable exploration
============================================================ */

/* 1. PAGE ELEMENTS AND GLOBAL STATE */

const globeContainer = document.getElementById("globeViz");
const viewLabel = document.getElementById("viewLabel");
const detailPanel = document.getElementById("businessDetail");

const closeDetailButton = document.getElementById("closeDetail");
const zoomInButton = document.getElementById("zoomIn");
const zoomOutButton = document.getElementById("zoomOut");
const resetButton = document.getElementById("resetGlobe");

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

/* 2. CITY LOCATIONS */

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

/* 3. DEMONSTRATION CONTENT */

const contentTypes = [
  {
    type:"SHOP",
    category:"Fashion",
    name:"Fashion Collection",
    image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700"
  },
  {
    type:"SHOP",
    category:"Footwear",
    name:"Footwear Collection",
    image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"
  },
  {
    type:"SHOP",
    category:"Technology",
    name:"Electronics Display",
    image:"https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700"
  },
  {
    type:"SHOP",
    category:"Furniture",
    name:"Furniture Collection",
    image:"https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700"
  },
  {
    type:"SHOP",
    category:"Food",
    name:"Food and Dining",
    image:"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=700"
  },
  {
    type:"SHOP",
    category:"Beauty",
    name:"Beauty Products",
    image:"https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700"
  },
  {
    type:"OFFICE",
    category:"Creative",
    name:"Creative Portfolio",
    image:"https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=700"
  },
  {
    type:"OFFICE",
    category:"Professional",
    name:"Professional Services",
    image:"https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=700"
  },
  {
    type:"OFFICE",
    category:"Construction",
    name:"Construction Projects",
    image:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=700"
  },
  {
    type:"SHOP",
    category:"Mobile",
    name:"Mobile Phone Collection",
    image:"https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700"
  },
  {
    type:"SHOP",
    category:"Jewellery",
    name:"Jewellery Collection",
    image:"https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=700"
  },
  {
    type:"OFFICE",
    category:"Travel",
    name:"Travel Services",
    image:"https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=700"
  }
];

/* 4. GENERATE 2,000 GEOGRAPHICAL POSTS */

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

      const lat = Math.max(
        -84,
        Math.min(84,centerLat + Math.cos(angle) * distance)
      );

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
        sponsored:i % 17 === 0,
        description:
          `${content.category} ${content.type.toLowerCase()} demonstration in ${cityName}, ${country}.`,
        demoAccount:
          `@${cityName.toLowerCase().replace(/\s/g,"")}_business_${i + 1}`,
        isDemo:true
      });

      index++;
    }
  });

  return posts;
}

allPosts = generatePosts();
postById = new Map(allPosts.map(post => [post.id,post]));

console.log("LinkShop posts generated:",allPosts.length);

/* 5. GEOGRAPHICAL CALCULATIONS */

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

function getDiscoveryLevel(altitude) {
  if (altitude > WORLD_ALTITUDE) return "world";
  if (altitude > 1.75) return "continent";
  if (altitude > 1.0) return "country";
  if (altitude > 0.48) return "region";
  return "neighbourhood";
}

function getDiscoveryRadius(altitude) {
  return Math.max(1.5,Math.min(45,altitude * 5.5));
}

function findNearbyPosts(pov,altitude) {
  const radius = getDiscoveryRadius(altitude);
  const results = [];

  for (const post of allPosts) {
    const distance = distanceBetween(
      pov.lat,pov.lng,post.lat,post.lng
    );

    if (distance > radius || distance > 90) continue;

    results.push({post,distance});
  }

  results.sort((a,b) =>
    a.distance !== b.distance
      ? a.distance - b.distance
      : a.post.id.localeCompare(b.post.id)
  );

  return results;
}

/* 6. SEVEN CONTINENTS */

const continents = [
  {
    name:"Africa",
    lat:0,lng:20,
    bounds:{minLat:-36,maxLat:38,minLng:-20,maxLng:52}
  },
  {
    name:"Antarctica",
    lat:-78,lng:20,

  bounds:{minLat:-90,maxLat:-60,minLng:-180,maxLng:180}
  },
  {
    name:"Asia",
    lat:35,lng:95,
    bounds:{minLat:-12,maxLat:82,minLng:45,maxLng:180}
  },
  {
    name:"Europe",
    lat:52,lng:15,
    bounds:{minLat:35,maxLat:72,minLng:-12,maxLng:45}
  },
  {
    name:"North America",
    lat:40,lng:-105,
    bounds:{minLat:7,maxLat:85,minLng:-170,maxLng:-50}
  },
  {
    name:"South America",
    lat:-20,lng:-60,
    bounds:{minLat:-57,maxLat:14,minLng:-82,maxLng:-33}
  },
  {
    name:"Oceania",
    lat:-25,lng:135,
    bounds:{minLat:-50,maxLat:0,minLng:110,maxLng:180}
  }
];

function isInsideContinent(post,continent) {
  const b = continent.bounds;

  return (
    post.lat >= b.minLat &&
    post.lat <= b.maxLat &&
    post.lng >= b.minLng &&
    post.lng <= b.maxLng
  );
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
    image:"https://images.unsplash.com/photo-1517783999520-f068d7431a60?w=700",
    description:"Explore the Antarctic region. No demonstration business accounts are currently available here.",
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

    const candidates = allPosts
      .filter(post =>
        isInsideContinent(post,continent) &&
        !usedIds.has(post.id)
      )
      .sort((a,b) => {
        const da = distanceBetween(continent.lat,continent.lng,a.lat,a.lng);
        const db = distanceBetween(continent.lat,continent.lng,b.lat,b.lng);
        return da - db;
      });

    if (candidates.length) {
      selected.push(candidates[0]);
      usedIds.add(candidates[0].id);
    }
  }

  return selected.slice(0,WORLD_FEATURED_LIMIT);
}

function selectLocalProminentPosts(candidates) {
  return candidates
    .slice(0,LOCAL_DISPLAY_LIMIT)
    .map(item => item.post);
}

/* 7. DISCOVERY OVERLAY */

function createOverlayLayer() {
  if (!globeContainer) return null;

  const existing = document.getElementById(
    "linkshop-discovery-layer"
  );

  if (existing && existing.parentElement === globeContainer) {
    overlayLayer = existing;
    return overlayLayer;
  }

  overlayLayer = document.createElement("div");
  overlayLayer.id = "linkshop-discovery-layer";

  overlayLayer.style.cssText = `
    position:absolute;
    inset:0;
    width:100%;
    height:100%;
    overflow:hidden;
    pointer-events:none;
    z-index:20;
    isolation:isolate;
  `;

  globeContainer.appendChild(overlayLayer);

  return overlayLayer;
}

/* 8. DISPLAY ELEMENT CREATION */

function createDisplayElement(post,kind) {
  const element = document.createElement("div");

  element.className = "globe-business";
  element.dataset.postId = post.id;
  element.dataset.kind = kind;

  element.dataset.lat = String(post.lat);
  element.dataset.lng = String(post.lng);

  if (kind === "world" || kind === "local") {
    element.classList.add("prominent-business");
    element.classList.add(
      kind === "local" ? "local-business" : "world-business"
    );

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

  const caption = document.createElement("div");
  caption.className = "display-caption";

  const name = document.createElement("strong");
  name.textContent = post.name;

  const location = document.createElement("small");
  location.textContent = [post.city,post.country].filter(Boolean).join(", ");

  caption.append(name,location);
  card.append(image,caption);

  if (kind !== "preview") {
    const tag = document.createElement("span");
    tag.className = "display-tag";

    if (post.isContinentPlaceholder) {
      tag.textContent = "EXPLORE";
    } else if (post.sponsored) {
      tag.textContent = "FEATURED";
      tag.classList.add("ad-tag");
    } else {
      tag.textContent = post.type;
    }

    card.appendChild(tag);

    attachDisplayInteraction(element,post);
  }

  element.appendChild(card);
  return element;
}

/* 9. PROMINENT DISPLAY INTERACTION */

function attachDisplayInteraction(element,post) {
  element.addEventListener("pointerdown",event => {
    event.stopPropagation();
  });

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

      if (prominentIds.has(post.id) && !isShowroomOpen) {
        openPost(post);
      }
    }
  });
}

/* 10. DISPLAY HELPERS */

function clearOverlay() {
  if (overlayLayer) overlayLayer.replaceChildren();
}

function getScreenPosition(lat,lng,altitude = 0.02) {
  if (!globeInstance) return null;

  try {
    const position = globeInstance.getScreenCoords(lat,lng,altitude);

    if (
      !position ||
      !Number.isFinite(position.x) ||
      !Number.isFinite(position.y)
    ) {
      return null;
    }

    return {x:position.x,y:position.y};
  } catch(error) {
    console.warn("Could not position geographical display:",error);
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

function getWorldSlots(width,height) {
  const mobile = width <= 650;

  const cardWidth = mobile ? 91 : 116;
  const cardHeight = mobile ? 77 : 94;

  const radiusX = Math.max(
    35,
    Math.min(width * 0.36,width / 2 - cardWidth / 2 - 10)
  );

  const radiusY = Math.max(
    30,
    Math.min(height * 0.34,height / 2 - cardHeight / 2 - 10)
  );

  const positions = [];

  for (let i = 0; i < WORLD_FEATURED_LIMIT; i++) {
    const angle = (-90 + i * (360 / WORLD_FEATURED_LIMIT)) *
      Math.PI / 180;

    positions.push({
      x:0.5 + Math.cos(angle) * radiusX / width,
      y:0.5 + Math.sin(angle) * radiusY / height
    });
  }

  return positions;
}

function getCardDimensions(kind) {
  const mobile = globeContainer.clientWidth <= 650;

  if (kind === "preview") return {width:30,height:21};

  if (kind === "local") {
    return mobile
      ? {width:83,height:70}
      : {width:102,height:84};
  }

  return mobile
    ? {width:91,height:77}
    : {width:116,height:94};
}

/* 11. COLLISION DETECTION */

function rectanglesOverlap(a,b,gap = 12) {
  return !(
    a.right + gap < b.left ||
    a.left - gap > b.right ||
    a.bottom + gap < b.top ||
    a.top - gap > b.bottom
  );
}

function overlapsProminentBillboard(x,y,width,height) {
  if (!overlayLayer || !globeContainer) return false;

  const hostRect = globeContainer.getBoundingClientRect();

  const previewRect = {
    left:x - width / 2 - 5,
    right:x + width / 2 + 5,
    top:y - height / 2 - 5,
    bottom:y + height / 2 + 5
  };

  const billboards = overlayLayer.querySelectorAll(
    ".prominent-business"
  );

  for (const element of billboards) {
    const rect = element.getBoundingClientRect();

    const billboardRect = {
      left:rect.left - hostRect.left,
      right:rect.right - hostRect.left,
      top:rect.top - hostRect.top,
      bottom:rect.bottom - hostRect.top
    };

    if (rectanglesOverlap(previewRect,billboardRect,2)) {
      return true;
    }
  }

  return false;
}

/* 12. WORLDWIDE BILLBOARDS */

function positionWorldBillboards(posts) {
  if (!overlayLayer) return;

  const width = globeContainer.clientWidth;
  const height = globeContainer.clientHeight;

  if (!width || !height) return;

  const slots = getWorldSlots(width,height);
  const dimensions = getCardDimensions("world");

  posts.forEach((post,index) => {
    const continent = continents[index];
    if (!continent) return;

    const element = createDisplayElement(post,"world");
    const slot = slots[index];

    const cardX = width * slot.x;
    const cardY = height * slot.y;

    element.style.width = `${dimensions.width}px`;
    element.style.height = `${dimensions.height}px`;

    setElementPosition(element,cardX,cardY);

    element.dataset.continent = continent.name;
    overlayLayer.appendChild(element);
  });
}

/* 13. LOCAL BILLBOARDS */

function getLocalCandidates(width,height) {
  const mobile = width <= 650;

  const rings = mobile
    ? [
        {radius:68,count:8},
        {radius:125,count:12},
        {radius:180,count:16},
        {radius:225,count:20}
      ]
    : [
        {radius:95,count:8},
        {radius:165,count:12},
        {radius:235,count:16},
        {radius:305,count:20}
      ];

  const candidates = [];
  candidates.push([0,0]);

  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      const angle = Math.PI * 2 * i / ring.count - Math.PI / 2;
      candidates.push([
        Math.cos(angle) * ring.radius,
        Math.sin(angle) * ring.radius
      ]);
    }
  }

  return candidates;
}

function positionLocalBillboards(posts) {
  if (!overlayLayer || !posts.length) return;

  const width = globeContainer.clientWidth;
  const height = globeContainer.clientHeight;

  const dimensions = getCardDimensions("local");
  const candidates = getLocalCandidates(width,height);
  const pov = globeInstance.pointOfView();
  const placed = [];

  const items = posts.map(post => {
    const anchor = getScreenPosition(post.lat,post.lng,0.02);
    return anchor ? {post,anchor} : null;
  }).filter(Boolean);

  items.sort((a,b) => {
    const da = distanceBetween(pov.lat,pov.lng,a.post.lat,a.post.lng);
    const db = distanceBetween(pov.lat,pov.lng,b.post.lat,b.post.lng);
    return da - db;
  });

  for (const item of items) {
    let best = null;
    let bestScore = Infinity;

    for (const [dx,dy] of candidates) {
      const cardX = item.anchor.x + dx;
      const cardY = item.anchor.y + dy;

      const rect = {
        left:cardX - dimensions.width / 2,
        right:cardX + dimensions.width / 2,
        top:cardY - dimensions.height / 2,
        bottom:cardY + dimensions.height / 2
      };

      let collision = false;

      for (const other of placed) {
        if (rectanglesOverlap(rect,other.rect)) {
          collision = true;
          break;
        }
      }

      if (collision) continue;

      const outside =
        Math.max(0,-rect.left) +
        Math.max(0,rect.right - width) +
        Math.max(0,-rect.top) +
        Math.max(0,rect.bottom - height);

      const score = Math.hypot(dx,dy) + outside * 5;

      if (score < bestScore) {
        bestScore = score;
        best = {x:cardX,y:cardY,rect};
      }
    }

    if (!best) continue;

    const element = createDisplayElement(item.post,"local");

    element.style.width = `${dimensions.width}px`;
    element.style.height = `${dimensions.height}px`;

    setElementPosition(element,best.x,best.y);

    overlayLayer.appendChild(element);
    placed.push({rect:best.rect});
  }
}

/* 14. SMALL GEOGRAPHICAL BACKGROUND PREVIEWS */

/*
  A stable hash gives the same post a consistent selection order.
  It does not use random values or change when the globe is still.
*/

function stablePostHash(id) {
  let hash = 2166136261;

  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash,16777619);
  }

  return hash >>> 0;
}

/*
  Select previews by screen-space cells.

  This prevents the first 55 geographically nearest posts from
  clustering in one small part of the globe. Each cell can contribute
  a post, so previews are distributed over the visible Earth.
*/

function positionBackgroundPreviews(candidates,pov) {
  if (!overlayLayer) return;

  const width = globeContainer.clientWidth;
  const height = globeContainer.clientHeight;
  const dimensions = getCardDimensions("preview");

  const cells = new Map();

  for (const item of candidates) {
    const post = item.post;

    if (prominentIds.has(post.id)) continue;
    if (!isOnVisibleHemisphere(post.lat,post.lng,pov)) continue;

    const screen = getScreenPosition(post.lat,post.lng,0.012);
    if (!screen) continue;

    if (
      screen.x < 4 ||
      screen.x > width - 4 ||
      screen.y < 4 ||
      screen.y > height - 4
    ) continue;

    if (
      overlapsProminentBillboard(
        screen.x,
        screen.y,
        dimensions.width,
        dimensions.height
      )
    ) continue;

    const cellX = Math.floor(screen.x / PREVIEW_GRID_SIZE);
    const cellY = Math.floor(screen.y / PREVIEW_GRID_SIZE);
    const cellKey = `${cellX}:${cellY}`;

    const centerX = (cellX + 0.5) * PREVIEW_GRID_SIZE;
    const centerY = (cellY + 0.5) * PREVIEW_GRID_SIZE;

    const centerDistance = Math.hypot(
      screen.x - centerX,
      screen.y - centerY
    );

    const existing = cells.get(cellKey);

    if (
      !existing ||
      centerDistance < existing.centerDistance ||
      (
        centerDistance === existing.centerDistance &&
        stablePostHash(post.id) < stablePostHash(existing.post.id)
      )
    ) {
      cells.set(cellKey,{
        post,
        screen,
        centerDistance
      });
    }
  }

  /*
    Sort the occupied cells in a stable, mixed order rather than
    creating visible rows of previews.
  */

  const selected = Array.from(cells.values());

  selected.sort((a,b) => {
    const hashDifference =
      stablePostHash(a.post.id) - stablePostHash(b.post.id);

    return hashDifference || a.post.id.localeCompare(b.post.id);
  });

  const placedPositions = [];
  let count = 0;

  for (const item of selected) {
    if (count >= LOCAL_PREVIEW_LIMIT) break;

    const screen = item.screen;

    const tooClose = placedPositions.some(position =>
      Math.hypot(
        position.x - screen.x,
        position.y - screen.y
      ) < PREVIEW_MIN_SPACING
    );

    if (tooClose) continue;

    if (
      overlapsProminentBillboard(
        screen.x,
        screen.y,
        dimensions.width,
        dimensions.height
      )
    ) continue;

    const element = createDisplayElement(item.post,"preview");

    element.style.width = `${dimensions.width}px`;
    element.style.height = `${dimensions.height}px`;

    setElementPosition(element,screen.x,screen.y);
    overlayLayer.appendChild(element);

    placedPositions.push(screen);
    count++;
  }
}

/*
  Reposition existing preview elements without replacing them.
  Each preview remains attached to its original post coordinates.
*/

function refreshBackgroundPreviewPositions() {
  if (!globeInstance || !overlayLayer || isShowroomOpen) return;
  if (previewFrame) return;

  previewFrame = requestAnimationFrame(() => {
    previewFrame = null;

    if (!globeInstance || !overlayLayer || isShowroomOpen) return;

    const pov = globeInstance.pointOfView();
    const width = globeContainer.clientWidth;
    const height = globeContainer.clientHeight;
    const dimensions = getCardDimensions("preview");

    const previews = overlayLayer.querySelectorAll(
      ".background-preview"
    );

    previews.forEach(element => {
      const lat = Number(element.dataset.lat);
      const lng = Number(element.dataset.lng);

      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        element.style.visibility = "hidden";
        return;
      }

      if (!isOnVisibleHemisphere(lat,lng,pov)) {
        element.style.visibility = "hidden";
        return;
      }

      const screen = getScreenPosition(lat,lng,0.012);

      if (!screen) {
        element.style.visibility = "hidden";
        return;
      }

      const visible =
        screen.x >= 4 &&
        screen.x <= width - 4 &&
        screen.y >= 4 &&
        screen.y <= height - 4;

      if (!visible) {
        element.style.visibility = "hidden";
        return;
      }

      /*
        Featured billboards always have priority.
        A small preview hides if it would cover one.
      */

      if (
        overlapsProminentBillboard(
          screen.x,
          screen.y,
          dimensions.width,
          dimensions.height
        )
      ) {
        element.style.visibility = "hidden";
        return;
      }

      setElementPosition(element,screen.x,screen.y);
      element.style.visibility = "visible";
    });
  });
}

/* 15. BACKGROUND CANDIDATES FOR ALL VIEWS */

/*
  Do not restrict background previews to the immediate local radius.
  Use posts from the entire visible hemisphere, even when zoomed in.
*/

function getWorldBackgroundCandidates(pov) {
  const results = [];

  for (const post of allPosts) {
    const distance = distanceBetween(
      pov.lat,
      pov.lng,
      post.lat,
      post.lng
    );

    if (distance >= 89.5) continue;

    results.push({post,distance});
  }

  return results;
}

/* 16. SHOWROOM STYLES */

function addShowroomStyles() {
  if (document.getElementById("linkshop-showroom-styles")) return;

  const style = document.createElement("style");
  style.id = "linkshop-showroom-styles";

  style.textContent = `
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
      cursor:pointer;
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

    .ls-showroom-info p {
      color:#b9c9dc;
      margin:7px 0;
    }

    .ls-showroom-info h2 {
      margin:8px 0;
    }

    .ls-showroom-save {
      border:1px solid #54c9ff;
      background:#123d5b;
      color:white;
      border-radius:9px;
      padding:10px 16px;
      margin:8px 0 18px;
      font-weight:700;
      cursor:pointer;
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

/* 17. SHOWROOM CREATION */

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
    const minimized = showroom.classList.toggle("minimized");
    minimize.textContent = minimized ? "Expand" : "Minimize";
  });

  return showroom;
}

/* 18. OPEN A BUSINESS SHOWROOM */

function openPost(post) {
  if (!post || !prominentIds.has(post.id)) return;
  if (post.isContinentPlaceholder) return;

  activePost = post;
  isShowroomOpen = true;

  if (globeInstance) {
    globeInstance.controls().autoRotate = false;
  }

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
  location.textContent = [post.city,post.country].filter(Boolean).join(", ");

  const description = document.createElement("p");
  description.textContent = post.description;

  const account = document.createElement("p");
  account.textContent = `Business profile: ${post.demoAccount}`;

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "ls-showroom-save";
  saveButton.textContent = "Save";

  const savedKey = `linkshop-saved-${post.id}`;

  try {
    if (localStorage.getItem(savedKey) === "yes") {
      saveButton.textContent = "Saved";
      saveButton.classList.add("saved");
    }
  } catch {}

  saveButton.addEventListener("click",() => {
    try {
      localStorage.setItem(savedKey,"yes");
      saveButton.textContent = "Saved";
      saveButton.classList.add("saved");
    } catch(error) {
      console.warn("Could not save this display.",error);
    }
  });

  info.append(type,heading,location,description,account,saveButton);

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
  body.append(info,image,extra);
}

/* 19. CLOSE THE SHOWROOM */

function closeShowroom() {
  const showroom = document.getElementById("linkshop-showroom");

  if (showroom) {
    showroom.classList.remove("open","minimized");
  }

  activePost = null;
  isShowroomOpen = false;
  lastSelection = "";

  updateDiscovery(true);

  if (
    globeInstance &&
    !rotationLocked &&
    globeInstance.pointOfView().altitude > WORLD_ALTITUDE
  ) {
    globeInstance.controls().autoRotate = true;
  }
}

/* 20. WORLD AND LOCAL DISCOVERY */

function updateDiscovery(force = false) {
  if (!globeInstance || !overlayLayer || isShowroomOpen) return;

  const pov = globeInstance.pointOfView();
  const altitude = pov.altitude;
  const level = getDiscoveryLevel(altitude);

  const selectionKey = [
    level,
    Math.round(pov.lat * 100) / 100,
    Math.round(pov.lng * 100) / 100,
    Math.round(altitude * 100) / 100
  ].join(":");

  if (!force && selectionKey === lastSelection) return;

  lastSelection = selectionKey;
  clearOverlay();

  let prominent = [];

  if (level === "world") {
    prominent = selectWorldFeatured();
    prominentIds = new Set(prominent.map(post => post.id));

    positionWorldBillboards(prominent);

  } else {
    const candidates = findNearbyPosts(pov,altitude);
    prominent = selectLocalProminentPosts(candidates);

    prominentIds = new Set(prominent.map(post => post.id));
    positionLocalBillboards(prominent);
  }

  /*
    IMPORTANT:
    Both worldwide and local views now receive small previews.
    The local view no longer displays only its seven billboards.
  */

  const backgroundCandidates = getWorldBackgroundCandidates(pov);
  positionBackgroundPreviews(backgroundCandidates,pov);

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

  console.log(
    "LinkShop discovery:",
    level,
    "| Featured displays:",
    prominent.length,
    "| Background previews:",
    overlayLayer.querySelectorAll(".background-preview").length
  );
}

/* 21. RESPONSIVE DISPLAY REFRESH */

function scheduleDisplayLayout() {
  if (layoutFrame) cancelAnimationFrame(layoutFrame);

  layoutFrame = requestAnimationFrame(() => {
    layoutFrame = null;

    if (!globeInstance || !overlayLayer || isShowroomOpen) return;

    lastSelection = "";
    updateDiscovery(true);
  });
}

/* 22. GLOBE MOVEMENT AND ROTATION CONTROL */

function pauseAutomaticRotation() {
  if (!globeInstance) return;

  globeInstance.controls().autoRotate = false;

  clearTimeout(interactionTimer);
  clearTimeout(zoomTimer);
  clearTimeout(programmaticZoomTimer);
}

/*
  Lock rotation immediately when the user crosses into
  geographical exploration. It cannot restart until Reset.
*/

function enforceRotationLock() {
  if (!globeInstance) return;

  const pov = globeInstance.pointOfView();

  if (pov.altitude <= WORLD_ALTITUDE) {
    rotationLocked = true;
    globeInstance.controls().autoRotate = false;
  }
}

function finishGlobeInteraction() {
  if (!globeInstance || isShowroomOpen || resetInProgress) return;

  clearTimeout(interactionTimer);

  interactionTimer = setTimeout(() => {
    if (!globeInstance || isShowroomOpen || resetInProgress) return;

    isUserInteracting = false;

    const pov = globeInstance.pointOfView();
    const controls = globeInstance.controls();

    enforceRotationLock();

    if (rotationLocked || pov.altitude <= WORLD_ALTITUDE) {
      controls.autoRotate = false;
    } else {
      controls.autoRotate = true;
    }

    lastSelection = "";
    updateDiscovery(true);
  },500);
}

function handleGlobeInteractionStart() {
  if (!globeInstance || resetInProgress) return;

  isUserInteracting = true;
  pauseAutomaticRotation();
}

function handleGlobeInteractionEnd() {
  if (!globeInstance || resetInProgress) return;

  finishGlobeInteraction();
}

function handleZoomActivity() {
  if (!globeInstance || isShowroomOpen || resetInProgress) return;

  isUserInteracting = true;
  pauseAutomaticRotation();

  /*
    Do not wait for the interaction timer to lock rotation.
    Lock it as soon as the exploration threshold is crossed.
  */

  enforceRotationLock();

  clearTimeout(zoomTimer);

  zoomTimer = setTimeout(() => {
    if (!globeInstance || isShowroomOpen || resetInProgress) return;

    isUserInteracting = false;

    const pov = globeInstance.pointOfView();
    const controls = globeInstance.controls();

    enforceRotationLock();

    if (rotationLocked || pov.altitude <= WORLD_ALTITUDE) {
      controls.autoRotate = false;
    } else {
      controls.autoRotate = true;
    }

    lastSelection = "";
    updateDiscovery(true);
  },500);
}

/* 23. POPULATION LIGHTS */

const populationLights = cities.map((city,index) => ({
  id:`POP-${index}`,
  city:city[0],
  country:city[1],
  lat:city[2],
  lng:city[3],
  activity:index % 4 === 0 ? 1.5 : 1
}));

/* 24. INITIALIZE THE GLOBE */

function createGlobe() {
  if (!globeContainer || typeof Globe !== "function") {
    console.error("Globe library or globe container is missing.");
    return;
  }

  addShowroomStyles();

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

    .labelsData(
      cities.map(city => ({
        city:city[0],
        lat:city[2],
        lng:city[3]
      }))
    )
    .labelLat(city => city.lat)
    .labelLng(city => city.lng)
    .labelText(city => city.city)
    .labelSize(0.42)
    .labelDotRadius(0.1)
    .labelColor(() => "rgba(190,235,255,.9)")
    .labelResolution(2);

  const loading = globeContainer.querySelector(".globe-loading");
  if (loading) loading.remove();

  globeInstance.pointOfView(INITIAL_VIEW,0);

  const controls = globeInstance.controls();

  controls.enableDamping = false;
  controls.rotateSpeed = 0.075;
  controls.zoomSpeed = 0.075;
  controls.enablePan = false;
  controls.minDistance = 101;
  controls.maxDistance = 550;

  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.15;

  controls.addEventListener("start",handleGlobeInteractionStart);
  controls.addEventListener("end",handleGlobeInteractionEnd);

  /*
    This listener only moves the existing preview elements.
    It does not create new posts or replace their content.
  */

  controls.addEventListener("change",() => {
    if (rotationLocked) {
      controls.autoRotate = false;
    }

    refreshBackgroundPreviewPositions();
  });

  globeInstance.onZoom(handleZoomActivity);

  requestAnimationFrame(() => {
    createOverlayLayer();

    requestAnimationFrame(() => {
      lastSelection = "";
      updateDiscovery(true);
    });
  });

  window.addEventListener("resize",() => {
    if (!globeInstance) return;

    globeInstance
      .width(globeContainer.clientWidth)
      .height(globeContainer.clientHeight);

    scheduleDisplayLayout();
  });
}

/* 25. CONTROLLED ZOOM */

function changeZoom(multiplier) {
  if (!globeInstance || isShowroomOpen) return;

  const controls = globeInstance.controls();
  const pov = globeInstance.pointOfView();

  pauseAutomaticRotation();
  isUserInteracting = true;

  const nextAltitude = Math.max(
    0.08,
    Math.min(5.5,pov.altitude * multiplier)
  );

  /*
    Crossing the threshold locks rotation immediately,
    even while the zoom animation is still running.
  */

  if (nextAltitude <= WORLD_ALTITUDE) {
    rotationLocked = true;
    controls.autoRotate = false;
  }

  globeInstance.pointOfView(
    {
      lat:pov.lat,
      lng:pov.lng,
      altitude:nextAltitude
    },
    650
  );

  clearTimeout(programmaticZoomTimer);

  programmaticZoomTimer = setTimeout(() => {
    if (!globeInstance || isShowroomOpen || resetInProgress) return;

    isUserInteracting = false;

    const finalPOV = globeInstance.pointOfView();

    enforceRotationLock();

    if (rotationLocked || finalPOV.altitude <= WORLD_ALTITUDE) {
      controls.autoRotate = false;
    } else {
      controls.autoRotate = true;
    }

    lastSelection = "";
    updateDiscovery(true);
  },750);
}

zoomInButton?.addEventListener("click",() => changeZoom(0.82));
zoomOutButton?.addEventListener("click",() => changeZoom(1.22));

/* 26. RESET THE GLOBE */

resetButton?.addEventListener("click",() => {
  if (!globeInstance) return;

  if (isShowroomOpen) closeShowroom();

  const controls = globeInstance.controls();

  resetInProgress = true;
  isUserInteracting = false;

  clearTimeout(interactionTimer);
  clearTimeout(zoomTimer);
  clearTimeout(programmaticZoomTimer);

  rotationLocked = false;
  controls.autoRotate = false;

  globeInstance.pointOfView(INITIAL_VIEW,850);

  setTimeout(() => {
    if (!globeInstance) return;

    resetInProgress = false;
    rotationLocked = false;
    isUserInteracting = false;

    lastSelection = "";
    updateDiscovery(true);

    controls.autoRotate = true;
  },900);
});

/* 27. EXISTING DETAIL PANEL CONTROL */

closeDetailButton?.addEventListener("click",() => {
  if (detailPanel) detailPanel.hidden = true;
});

/* 28. START */

function startLinkShop() {
  createGlobe();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded",startLinkShop,{once:true});
} else {
  startLinkShop();
}

/* =========================================================
   WORLDVIEW SOCIAL INTEGRATION
   Add this below the original WORLDVIEW globe engine.
   The original globe, posts, rotation and zoom are preserved.
========================================================= */

(function () {
  "use strict";

  const $ = id => document.getElementById(id);

  let activeCreatorPosts = [];
  let activePersonalPosts = [];
  let searchActions = [];
  let noticeTimer = null;

  const samplePersonalPosts = [
    {
      image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",
      caption: "Discovering beautiful places and new experiences.",
      type: "Photo"
    },
    {
      image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200",
      caption: "Every place has a story worth exploring.",
      type: "Photo"
    },
    {
      image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200",
      caption: "A moment from the world around us.",
      type: "Photo"
    },
    {
      image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200",
      caption: "New views. New places. New memories.",
      type: "Photo"
    }
  ];

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function showNotice(message) {
    let notice = $("worldviewNotice");

    if (!notice) {
      notice = document.createElement("div");
      notice.id = "worldviewNotice";
      document.body.appendChild(notice);
    }

    notice.textContent = message;
    Object.assign(notice.style, {
      position: "fixed",
      left: "50%",
      bottom: "90px",
      transform: "translateX(-50%)",
      zIndex: "99999",
      background: "#18243c",
      color: "#fff",
      padding: "12px 18px",
      borderRadius: "12px",
      fontSize: "14px",
      boxShadow: "0 5px 25px #0006",
      maxWidth: "85%",
      textAlign: "center"
    });

    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.remove(), 2600);
  }

  /* ---------- SCREEN NAVIGATION ---------- */

  function showScreen(screen) {
    const globeScreen = $("globeScreen");
    const profileScreen = $("profileScreen");
    const searchScreen = $("searchScreen");

    [globeScreen, profileScreen, searchScreen].forEach(element => {
      if (element) {
        element.hidden = true;
        element.style.display = "none";
      }
    });

    const selected = screen === "profile"
      ? profileScreen
      : screen === "search"
        ? searchScreen
        : globeScreen;

    if (selected) {
      selected.hidden = false;
      selected.style.display = "block";
    }

    const bottomNavigation = $("bottomNavigation");
    if (bottomNavigation) {
      bottomNavigation.style.display =
        screen === "search" ? "none" : "";
    }

    if (screen === "globe") {
      if (typeof updateDiscovery === "function") {
        try { updateDiscovery(true); } catch (error) {
          console.warn("WORLDVIEW discovery update:", error);
        }
      }
    }
  }

  function returnToGlobe() {
    showScreen("globe");
  }

  /* ---------- CLOUD / SKY ATMOSPHERE ---------- */

  function addWorldviewStyles() {
    if ($("worldviewSocialStyles")) return;

    const style = document.createElement("style");
    style.id = "worldviewSocialStyles";

    style.textContent = `
      #globeViz {
        position: relative;
        isolation: isolate;
      }

      #worldviewCloudLayer {
        position: absolute;
        inset: -12%;
        z-index: 0;
        pointer-events: none;
        overflow: hidden;
        opacity: .32;
        background:
          radial-gradient(ellipse at 18% 30%,
            rgba(180,205,255,.20), transparent 30%),
          radial-gradient(ellipse at 78% 25%,
            rgba(210,225,255,.16), transparent 28%),
          radial-gradient(ellipse at 55% 80%,
            rgba(120,160,220,.14), transparent 35%);
        animation: worldviewCloudDrift 45s ease-in-out infinite alternate;
      }

      #globeViz canvas {
        position: relative;
        z-index: 1;
      }

      @keyframes worldviewCloudDrift {
        from { transform: translate3d(-2%,0,0) scale(1); }
        to { transform: translate3d(3%,2%,0) scale(1.08); }
      }

      #profileScreen {
        position: relative;
        min-height: 100%;
        overflow-y: auto;
        isolation: isolate;
        color: #fff;
        background:
          radial-gradient(ellipse at 15% 10%, #263d68 0%, transparent 42%),
          radial-gradient(ellipse at 85% 65%, #26304f 0%, transparent 45%),
          linear-gradient(145deg, #071326, #101d35 55%, #080f20);
      }

      #profileScreen::before {
        content: "";
        position: fixed;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        opacity: .35;
        background:
          radial-gradient(ellipse at 30% 30%, #829dc9 0%, transparent 28%),
          radial-gradient(ellipse at 75% 75%, #536e9e 0%, transparent 30%);
        animation: worldviewProfileSky 30s ease-in-out infinite alternate;
      }

      @keyframes worldviewProfileSky {
        from { transform: translateX(-3%) translateY(0); }
        to { transform: translateX(3%) translateY(2%); }
      }

      #worldviewProfileContent {
        position: relative;
        z-index: 2;
        box-sizing: border-box;
        width: 100%;
        max-width: 1050px;
        margin: 0 auto;
        padding: 22px 16px 110px;
        color: #fff;
      }

      .wv-profile-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 24px;
      }

      .wv-profile-top button,
      .wv-profile-action {
        border: 1px solid #ffffff35;
        color: #fff;
        background: #ffffff12;
        border-radius: 12px;
        padding: 10px 14px;
        cursor: pointer;
      }

      .wv-profile-heading {
        display: flex;
        align-items: center;
        gap: 15px;
        margin-bottom: 20px;
      }

      .wv-profile-avatar {
        width: 66px;
        height: 66px;
        flex: 0 0 66px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        background: linear-gradient(135deg,#718dca,#a6bce8);
        color: #09162c;
        font-size: 25px;
        font-weight: 800;
        border: 2px solid #ffffff80;
      }

      .wv-profile-heading h2 {
        margin: 0 0 5px;
        font-size: 21px;
      }

      .wv-profile-heading p {
        margin: 0;
        color: #c5d0e4;
        font-size: 13px;
      }

      .wv-profile-bio {
        color: #d9e2f2;
        line-height: 1.5;
        margin: 12px 0 18px;
      }

      .wv-profile-actions {
        display: flex;
        gap: 9px;
        flex-wrap: wrap;
        margin-bottom: 25px;
      }

      .wv-profile-count {
        color: #cbd7eb;
        font-size: 13px;
        margin: 15px 0;
      }

      .wv-gallery {
        display: flex;
        align-items: stretch;
        gap: 12px;
        min-height: 340px;
        max-height: 70vh;
      }

      .wv-thumbnails {
        width: 82px;
        flex: 0 0 82px;
        display: flex;
        flex-direction: column;
        gap: 9px;
        overflow-y: auto;
        padding-right: 3px;
      }

      .wv-thumbnail {
        width: 76px;
        height: 76px;
        flex: 0 0 76px;
        padding: 0;
        overflow: hidden;
        border-radius: 10px;
        border: 2px solid transparent;
        background: #ffffff15;
        cursor: pointer;
      }

      .wv-thumbnail.active {
        border-color: #a9c4ff;
      }

      .wv-thumbnail img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .wv-main-viewer {
        flex: 1;
        min-width: 0;
        min-height: 260px;
        overflow: hidden;
        border-radius: 15px;
        background: #050b16;
        border: 1px solid #ffffff25;
        display: flex;
        flex-direction: column;
      }

      .wv-main-viewer img {
        width: 100%;
        flex: 1;
        min-height: 0;
        object-fit: contain;
        background: #050b16;
      }

      .wv-main-caption {
        padding: 12px;
        color: #e0e8f7;
        font-size: 13px;
        background: #0b1629;
      }

      #globalSearchResults {
        padding: 10px 0 100px;
      }

      .wv-search-section {
        color: #91a9d1;
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        margin: 18px 0 8px;
      }

      .wv-search-result {
        width: 100%;
        display: block;
        text-align: left;
        padding: 13px 12px;
        margin-bottom: 7px;
        border: 1px solid #ffffff20;
        border-radius: 12px;
        background: #ffffff0d;
        color: inherit;
        cursor: pointer;
      }

      .wv-search-result small {
        display: block;
        opacity: .7;
        margin-top: 4px;
      }

      #worldviewSearchSubmit {
        display: block;
        width: 100%;
        margin-top: 10px;
        padding: 12px;
        border: 0;
        border-radius: 12px;
        background: #829fd5;
        color: #071326;
        font-weight: 700;
        cursor: pointer;
      }

      @media (max-width: 520px) {
        .wv-gallery { min-height: 300px; }
        .wv-thumbnails { width: 68px; flex-basis: 68px; }
        .wv-thumbnail { width: 62px; height: 62px; flex-basis: 62px; }
      }
    `;

    document.head.appendChild(style);

    const globe = $("globeViz");
    if (globe && !$("worldviewCloudLayer")) {
      const clouds = document.createElement("div");
      clouds.id = "worldviewCloudLayer";
      globe.prepend(clouds);
    }
  }

  /* ---------- PROFILE GALLERY ---------- */

  function buildGallery(posts, ownerName, bio, personal) {
    const screen = $("profileScreen");
    if (!screen) {
      showNotice("The profile screen is missing from index.html.");
      return;
    }

    const content = document.createElement("div");
    content.id = "worldviewProfileContent";

    const safeName = escapeHTML(ownerName);
    const safeBio = escapeHTML(bio);
    const firstLetter = escapeHTML((ownerName || "W").charAt(0).toUpperCase());

    content.innerHTML = `
      <div class="wv-profile-top">
        <button type="button" id="wvProfileBack">← Back to Explore</button>
        <strong>${personal ? "My Space" : "Public Profile"}</strong>
        <button type="button" id="wvProfileSettings">Settings</button>
      </div>

      <div class="wv-profile-heading">
        <div class="wv-profile-avatar">${firstLetter}</div>
        <div>
          <h2>${safeName}</h2>
          <p>${personal ? "Your WORLDVIEW space" : "WORLDVIEW public profile"}</p>
        </div>
      </div>

      <div class="wv-profile-bio">${safeBio}</div>

      <div class="wv-profile-actions">
        <button class="wv-profile-action" type="button" id="wvProfileMessages">
          Messages
        </button>
      </div>

      <div class="wv-profile-count">${posts.length} ${posts.length === 1 ? "post" : "posts"}</div>

      <div class="wv-gallery">
        <div class="wv-thumbnails" id="wvThumbnails"></div>
        <div class="wv-main-viewer" id="wvMainViewer"></div>
      </div>
    `;

    const oldContent = $("worldviewProfileContent");
    if (oldContent) oldContent.remove();

    screen.appendChild(content);

    const thumbnails = $("wvThumbnails");
    const viewer = $("wvMainViewer");

    function selectPost(index) {
      const post = posts[index];
      if (!post) return;

      thumbnails.querySelectorAll(".wv-thumbnail").forEach((button, i) => {
        button.classList.toggle("active", i === index);
      });

      viewer.innerHTML = `
        <img src="${escapeHTML(post.image || "")}" alt="WORLDVIEW post"
          onerror="this.style.display='none';">
        <div class="wv-main-caption">${escapeHTML(post.caption || post.city || "WORLDVIEW post")}</div>
      `;
    }

    posts.forEach((post, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "wv-thumbnail";
      button.setAttribute("aria-label", "Open post " + (index + 1));

      const img = document.createElement("img");
      img.src = post.image || "";
      img.alt = "Post thumbnail";
      button.appendChild(img);

      button.addEventListener("click", () => selectPost(index));
      thumbnails.appendChild(button);
    });

    if (posts.length) {
      selectPost(0);
    } else {
      viewer.innerHTML = `
        <div style="padding:25px;color:#dce6f8">
          No posts to display yet.
        </div>
      `;
    }

    $("wvProfileBack").addEventListener("click", returnToGlobe);
    $("wvProfileSettings").addEventListener("click", () => {
      showNotice("Settings are coming soon.");
    });
    $("wvProfileMessages").addEventListener("click", () => {
      showNotice("Messages are coming soon.");
    });

    showScreen("profile");
  }

  function openMySpace() {
    activePersonalPosts = samplePersonalPosts.map(post => ({ ...post }));

    buildGallery(
      activePersonalPosts,
      "My WORLDVIEW",
      "Your personal space to share photos, videos, experiences and moments from around the world. These are sample posts for preview.",
      true
    );
  }

  function getCreatorName(post) {
    const account = post && post.demoAccount
      ? String(post.demoAccount)
      : "WORLDVIEW Member";

    return account.charAt(0) === "@"
      ? account
      : "@" + account;
  }

  function openCreatorProfile(post) {
    if (!post) return;

    const creator = post.demoAccount || "WORLDVIEW Member";
    const posts = Array.isArray(allPosts)
      ? allPosts.filter(item => item.demoAccount === creator && item.image)
      : [];

    activeCreatorPosts = posts.length ? posts : [post];

    buildGallery(
      activeCreatorPosts.map(item => ({
        image: item.image,
        caption: [item.city, item.country, item.category].filter(Boolean).join(" · ")
      })),
      getCreatorName(post),
      "Public posts shared on WORLDVIEW.",
      false
    );
  }

  /* Globe post clicks now open public creator profiles.
     Original showroom functions remain in the original engine. */
  if (typeof openPost === "function") {
    openPost = function (post) {
      openCreatorProfile(post);
    };
  }

  /* ---------- SEARCH ---------- */

  function getCityParts(city) {
    if (Array.isArray(city)) {
      return {
        name: city[0] || "",
        country: city[1] || "",
        lat: Number(city[2]),
        lng: Number(city[3])
      };
    }

    return {
      name: city.name || city.city || "",
      country: city.country || "",
      lat: Number(city.lat),
      lng: Number(city.lng)
    };
  }

  function findPlaces(query) {
    if (!query || !Array.isArray(cities)) return [];

    const term = query.toLowerCase();

    return cities
      .map(getCityParts)
      .filter(place =>
        (place.name + " " + place.country).toLowerCase().includes(term)
      )
      .slice(0, 12);
  }

  function findPosts(query) {
    if (!query || !Array.isArray(allPosts)) return [];

    const term = query.toLowerCase();

    return allPosts.filter(post => {
      const searchable = [
        post.city,
        post.country,
        post.category,
        post.demoAccount,
        post.caption,
        post.description
      ].filter(Boolean).join(" ").toLowerCase();

      return searchable.includes(term);
    }).slice(0, 12);
  }

  function goToPlace(place) {
    if (!place) return;

    showScreen("globe");

    if (typeof globeInstance !== "undefined" &&
        globeInstance &&
        Number.isFinite(place.lat) &&
        Number.isFinite(place.lng)) {
      globeInstance.pointOfView({
        lat: place.lat,
        lng: place.lng,
        altitude: 1.6
      }, 1400);
    }

    if (typeof updateDiscovery === "function") {
      setTimeout(() => {
        try { updateDiscovery(true); } catch (error) {
          console.warn(error);
        }
      }, 1500);
    }
  }

  function renderSearchResults(query) {
    const results = $("globalSearchResults");
    if (!results) return;

    results.innerHTML = "";
    searchActions = [];

    if (!query.trim()) {
      results.innerHTML = `<p style="opacity:.7">Search for a country, city, person or public post.</p>`;
      return;
    }

    const places = findPlaces(query);
    const posts = findPosts(query);

    function addSection(title) {
      const heading = document.createElement("div");
      heading.className = "wv-search-section";
      heading.textContent = title;
      results.appendChild(heading);
    }

    function addResult(title, subtitle, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "wv-search-result";
      button.innerHTML = `<strong>${escapeHTML(title)}</strong><small>${escapeHTML(subtitle)}</small>`;
      button.addEventListener("click", action);
      results.appendChild(button);
      searchActions.push(action);
    }

    if (places.length) {
      addSection("Places");

      places.forEach(place => {
        addResult(
          place.name,
          place.country,
          () => goToPlace(place)
        );
      });
    }

    if (posts.length) {
      addSection("People and public posts");

      const seenCreators = new Set();

      posts.forEach(post => {
        const creator = String(post.demoAccount || "WORLDVIEW Member");

        if (seenCreators.has(creator)) return;
        seenCreators.add(creator);

        addResult(
          getCreatorName(post),
          [post.city, post.country, post.category].filter(Boolean).join(" · "),
          () => openCreatorProfile(post)
        );
      });
    }

    if (!places.length && !posts.length) {
      results.innerHTML = `<p style="opacity:.7">No matching places or public posts found.</p>`;
    }
  }

  function openSearch(initialValue) {
    showScreen("search");

    const input = $("globalSearchInput");
    if (input) {
      input.value = initialValue || "";
      renderSearchResults(input.value);
      setTimeout(() => input.focus(), 80);
    }
  }

  function submitSearch() {
    const input = $("globalSearchInput");
    if (!input) return;

    const query = input.value.trim();
    if (!query) return;

    const places = findPlaces(query);
    const posts = findPosts(query);

    if (places.length) {
      goToPlace(places[0]);
    } else if (posts.length) {
      openCreatorProfile(posts[0]);
    } else {
      showNotice("No matching results found.");
    }
  }

  function setupSearch() {
    const globalInput = $("globalSearchInput");
    const navInput = $("navSearchInput");
    const results = $("globalSearchResults");

    if (globalInput) {
      globalInput.addEventListener("input", () => {
        renderSearchResults(globalInput.value);
      });

      globalInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          submitSearch();
        }
      });

      if (! $("worldviewSearchSubmit")) {
        const button = document.createElement("button");
        button.id = "worldviewSearchSubmit";
        button.type = "button";
        button.textContent = "Search";
        button.addEventListener("click", submitSearch);
        globalInput.insertAdjacentElement("afterend", button);
      }
    }

    if (navInput) {
      navInput.addEventListener("focus", () => {
        openSearch(navInput.value);
      });

      navInput.addEventListener("input", () => {
        openSearch(navInput.value);
      });

      navInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
          openSearch(navInput.value);
          submitSearch();
        }
      });
    }

    if (!globalInput || !results) {
      console.warn("WORLDVIEW: Search elements were not found. Check index.html IDs.");
    }
  }

  /* ---------- BOTTOM NAVIGATION ---------- */

  function setupNavigation() {
    const explore = $("navExplore");
    const profile = $("navProfile");

    if (explore) {
      explore.addEventListener("click", returnToGlobe);
    }

    if (profile) {
      profile.addEventListener("click", openMySpace);
    }

    const profileBack = $("profileBack");
    if (profileBack) profileBack.addEventListener("click", returnToGlobe);

    const searchBack = $("searchBack");
    if (searchBack) searchBack.addEventListener("click", returnToGlobe);
  }

  /* ---------- START ---------- */

  function startSocialIntegration() {
    addWorldviewStyles();
    setupNavigation();
    setupSearch();

    const globe = $("globeViz");
    if (globe && !$("worldviewCloudLayer")) {
      const clouds = document.createElement("div");
      clouds.id = "worldviewCloudLayer";
      globe.prepend(clouds);
    }

    showScreen("globe");

    console.log("WORLDVIEW social integration loaded.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startSocialIntegration);
  } else {
    startSocialIntegration();
  }

})();

/* ============================================================
   WORLDVIEW — FINAL DISCOVERY DISPLAY CORRECTIONS
   Paste this entire block at the VERY END of script.js.
   Preserves the existing globe and social integration.
============================================================ */

(function () {
  "use strict";

  /* 1. IMPROVE NEIGHBOURHOOD DISCOVERY RADIUS */

  getDiscoveryRadius = function (altitude) {
    if (altitude <= 0.48) return 4;

    return Math.max(1.5, Math.min(45, altitude * 5.5));
  };

  /* 2. IMPROVE LOCAL BILLBOARD PLACEMENT */

  positionLocalBillboards = function (posts) {
    if (!overlayLayer || !posts.length) return;

    const width = globeContainer.clientWidth;
    const height = globeContainer.clientHeight;

    if (!width || !height) return;

    const dimensions = getCardDimensions("local");
    const mobile = width <= 650;
    const pov = globeInstance.pointOfView();

    const placed = [];

    const items = posts.map(post => {
      const anchor = getScreenPosition(post.lat, post.lng, 0.02);

      return anchor ? { post, anchor } : null;
    }).filter(Boolean);

    items.sort((a, b) => {
      const da = distanceBetween(
        pov.lat, pov.lng, a.post.lat, a.post.lng
      );

      const db = distanceBetween(
        pov.lat, pov.lng, b.post.lat, b.post.lng
      );

      return da - db;
    });

    const candidates = getLocalCandidates(width, height);

    /* Add more fallback positions across the screen. */

    const fallbackCandidates = [];

    const columns = mobile ? 4 : 6;
    const rows = mobile ? 5 : 5;

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        fallbackCandidates.push({
          x: width * (column + 0.5) / columns,
          y: height * (row + 0.5) / rows
        });
      }
    }

    for (const item of items) {
      let best = null;
      let bestScore = Infinity;

      const positions = candidates.map(([dx, dy]) => ({
        x: item.anchor.x + dx,
        y: item.anchor.y + dy,
        geographical: true
      }));

      fallbackCandidates.forEach(position => {
        positions.push({
          x: position.x,
          y: position.y,
          geographical: false
        });
      });

      for (const position of positions) {
        const cardX = position.x;
        const cardY = position.y;

        const rect = {
          left: cardX - dimensions.width / 2,
          right: cardX + dimensions.width / 2,
          top: cardY - dimensions.height / 2,
          bottom: cardY + dimensions.height / 2
        };

        const outside =
          Math.max(0, -rect.left) +
          Math.max(0, rect.right - width) +
          Math.max(0, -rect.top) +
          Math.max(0, rect.bottom - height);

        if (outside > 0) continue;

        let collision = false;

        for (const other of placed) {
          if (rectanglesOverlap(rect, other.rect, 8)) {
            collision = true;
            break;
          }
        }

        if (collision) continue;

        const distance = Math.hypot(
          cardX - item.anchor.x,
          cardY - item.anchor.y
        );

        const score = distance +
          (position.geographical ? 0 : 180);

        if (score < bestScore) {
          bestScore = score;
          best = { x: cardX, y: cardY, rect };
        }
      }

      if (!best) continue;

      const element = createDisplayElement(item.post, "local");

      element.style.width = `${dimensions.width}px`;
      element.style.height = `${dimensions.height}px`;

      setElementPosition(element, best.x, best.y);

      overlayLayer.appendChild(element);
      placed.push({ rect: best.rect });

      if (placed.length >= LOCAL_DISPLAY_LIMIT) break;
    }
  };

  /* 3. IMPROVE BACKGROUND PREVIEW DISTRIBUTION */

  positionBackgroundPreviews = function (candidates, pov) {
    if (!overlayLayer) return;

    const width = globeContainer.clientWidth;
    const height = globeContainer.clientHeight;

    const dimensions = getCardDimensions("preview");
    const gridSize = 35;

    const cells = new Map();

    for (const item of candidates) {
      const post = item.post;

      if (prominentIds.has(post.id)) continue;

      if (!isOnVisibleHemisphere(post.lat, post.lng, pov)) {
        continue;
      }

      const screen = getScreenPosition(
        post.lat,
        post.lng,
        0.012
      );

      if (!screen) continue;

      if (
        screen.x < 4 ||
        screen.x > width - 4 ||
        screen.y < 4 ||
        screen.y > height - 4
      ) {
        continue;
      }

      if (
        overlapsProminentBillboard(
          screen.x,
          screen.y,
          dimensions.width,
          dimensions.height
        )
      ) {
        continue;
      }

      const cellX = Math.floor(screen.x / gridSize);
      const cellY = Math.floor(screen.y / gridSize);
      const cellKey = `${cellX}:${cellY}`;

      const centerX = (cellX + 0.5) * gridSize;
      const centerY = (cellY + 0.5) * gridSize;

      const centerDistance = Math.hypot(
        screen.x - centerX,
        screen.y - centerY
      );

      const existing = cells.get(cellKey);

      if (
        !existing ||
        centerDistance < existing.centerDistance ||
        (
          centerDistance === existing.centerDistance &&
          stablePostHash(post.id) <
            stablePostHash(existing.post.id)
        )
      ) {
        cells.set(cellKey, {
          post,
          screen,
          centerDistance
        });
      }
    }

    const selected = Array.from(cells.values());

    selected.sort((a, b) => {
      const difference =
        stablePostHash(a.post.id) -
        stablePostHash(b.post.id);

      return difference ||
        a.post.id.localeCompare(b.post.id);
    });

    let count = 0;

    for (const item of selected) {
      if (count >= LOCAL_PREVIEW_LIMIT) break;

      const screen = item.screen;

      /* Keep previews away from prominent billboards. */

      if (
        overlapsProminentBillboard(
          screen.x,
          screen.y,
          dimensions.width,
          dimensions.height
        )
      ) {
        continue;
      }

      const element = createDisplayElement(
        item.post,
        "preview"
      );

      element.style.width = `${dimensions.width}px`;
      element.style.height = `${dimensions.height}px`;

      setElementPosition(element, screen.x, screen.y);

      overlayLayer.appendChild(element);

      count++;
    }
  };

  /* 4. REFRESH THE DISCOVERY VIEW */

  if (typeof updateDiscovery === "function") {
    lastSelection = "";

    requestAnimationFrame(() => {
      try {
        updateDiscovery(true);

        console.log(
          "WORLDVIEW: Final discovery corrections applied."
        );
      } catch (error) {
        console.error(
          "WORLDVIEW discovery correction error:",
          error
        );
      }
    });
  }

})();

/* =====================================================
   WORLDVIEW STAGE 1
   ACTIVE PROFILES + ARTIFICIAL TEST ACCOUNTS

   Additive extension.
   Does not replace the globe or discovery engine.
===================================================== */

(function () {
  "use strict";

  if (window.WORLDVIEW_STAGE1_LOADED) return;
  window.WORLDVIEW_STAGE1_LOADED = true;

  const $ = id => document.getElementById(id);

  const photo = id =>
    "https://images.unsplash.com/" + id +
    "?auto=format&fit=crop&w=1000&q=85";

  /* ---------- ARTIFICIAL TEST ACCOUNTS ---------- */

  const accounts = [
    {
      name: "Amara Johnson",
      username: "@amarajohnson",
      location: "Lagos, Nigeria",
      bio: "Exploring beautiful places, fashion, food and everyday life.",
      avatar: photo("photo-1534528741775-53994a69daeb"),
      images: [
        "photo-1534528741775-53994a69daeb",
        "photo-1524504388940-b1c1722653e1",
        "photo-1529139574466-a303027c1d8b"
      ],
      captions: [
        "A beautiful day and a fresh perspective.",
        "Enjoying the little moments.",
        "Fashion is a way of expressing yourself."
      ]
    },
    {
      name: "David Williams",
      username: "@davidwilliams",
      location: "Abuja, Nigeria",
      bio: "Technology, travel, photography and new discoveries.",
      avatar: photo("photo-1500648767791-00dcc994a43e"),
      images: [
        "photo-1500648767791-00dcc994a43e",
        "photo-1519389950473-47ba0277781c",
        "photo-1497366754035-f200968a6e72"
      ],
      captions: [
        "Building ideas and exploring possibilities.",
        "Technology connects the world.",
        "A productive day at work."
      ]
    },
    {
      name: "Sophia Martinez",
      username: "@sophiamartinez",
      location: "Madrid, Spain",
      bio: "Travel lover. Sharing places, people and memorable experiences.",
      avatar: photo("photo-1531123897727-8f129e1688ce"),
      images: [
        "photo-1531123897727-8f129e1688ce",
        "photo-1500530855697-b586d89ba3ee",
        "photo-1470770841072-f978cf4d019e"
      ],
      captions: [
        "A little adventure makes every day better.",
        "Discovering beautiful destinations.",
        "Nature always has something to teach us."
      ]
    },
    {
      name: "Michael Chen",
      username: "@michaelchen",
      location: "Singapore",
      bio: "Architecture, design, city life and creative inspiration.",
      avatar: photo("photo-1506794778202-cad84cf45f1d"),
      images: [
        "photo-1506794778202-cad84cf45f1d",
        "photo-1486406146926-c627a92ad1ab",
        "photo-1511818966892-d7d671e672a2"
      ],
      captions: [
        "Looking at the city from a different angle.",
        "Great architecture inspires great ideas.",
        "Design is everywhere."
      ]
    },
    {
      name: "Grace Okafor",
      username: "@graceokafor",
      location: "Enugu, Nigeria",
      bio: "Food, culture, lifestyle and beautiful everyday moments.",
      avatar: photo("photo-1544005313-94ddf0286df2"),
      images: [
        "photo-1544005313-94ddf0286df2",
        "photo-1547592180-85f173990554",
        "photo-1512621776951-a57141f2eefd"
      ],
      captions: [
        "Good food brings people together.",
        "A taste of something wonderful.",
        "Fresh food and a happy afternoon."
      ]
    },
    {
      name: "Daniel Brown",
      username: "@danielbrown",
      location: "London, United Kingdom",
      bio: "Sports, fitness, travel and outdoor adventures.",
      avatar: photo("photo-1507003211169-0a1dd7228f2d"),
      images: [
        "photo-1507003211169-0a1dd7228f2d",
        "photo-1530549387789-4c1017266635",
        "photo-1552674605-db6ffd4facb5"
      ],
      captions: [
        "Keep moving and keep improving.",
        "Fitness is a lifestyle.",
        "Another day, another challenge."
      ]
    },
    {
      name: "Fatima Bello",
      username: "@fatimabello",
      location: "Kano, Nigeria",
      bio: "Culture, beautiful places, fashion and community.",
      avatar: photo("photo-1534528741775-53994a69daeb"),
      images: [
        "photo-1534528741775-53994a69daeb",
        "photo-1515886657613-9f3515b0c78f",
        "photo-1490481651871-ab68de25d43d"
      ],
      captions: [
        "Celebrating beauty and culture.",
        "Every place has its own story.",
        "Simple style, beautiful moments."
      ]
    },
    {
      name: "Oliver Smith",
      username: "@oliversmith",
      location: "Sydney, Australia",
      bio: "Ocean views, travel, photography and outdoor living.",
      avatar: photo("photo-1506794778202-cad84cf45f1d"),
      images: [
        "photo-1506794778202-cad84cf45f1d",
        "photo-1500375592092-40eb2168fd21",
        "photo-1473116763249-2faaef81ccda"
      ],
      captions: [
        "The ocean always feels like home.",
        "A beautiful view worth remembering.",
        "Exploring somewhere new."
      ]
    },
    {
      name: "Isabella Rossi",
      username: "@isabellarossi",
      location: "Rome, Italy",
      bio: "Art, photography, fashion and the beauty of everyday life.",
      avatar: photo("photo-1524250502761-1ac6f2e30d43"),
      images: [
        "photo-1524250502761-1ac6f2e30d43",
        "photo-1490750967868-88aa4486c946",
        "photo-1515886657613-9f3515b0c78f"
      ],
      captions: [
        "Finding inspiration in everyday life.",
        "A little colour makes a difference.",
        "Art is all around us."
      ]
    },
    {
      name: "Samuel Adeyemi",
      username: "@samueladeyemi",
      location: "Ibadan, Nigeria",
      bio: "Business, creativity, local discoveries and entrepreneurship.",
      avatar: photo("photo-1500648767791-00dcc994a43e"),
      images: [
        "photo-1500648767791-00dcc994a43e",
        "photo-1497366216548-37526070297c",
        "photo-1497366811353-6870744d04b2"
      ],
      captions: [
        "Every big idea begins somewhere.",
        "Building something meaningful.",
        "Work hard and keep learning."
      ]
    }
  ];

  const testAccounts = accounts.map((account, accountIndex) => ({
    ...account,
    id: "wv-test-account-" + accountIndex,
    isArtificial: true,
    posts: account.images.map((image, index) => ({
      id: "wv-test-post-" + accountIndex + "-" + index,
      demoAccount: account.username,
      image: photo(image),
      caption: account.captions[index],
      city: account.location.split(",")[0],
      country: account.location.split(",").slice(1).join(",").trim(),
      category: "Community",
      description: account.captions[index],
      type: "Photo",
      isDemo: true
    }))
  }));

  window.WORLDVIEW_TEST_ACCOUNTS = testAccounts;

  /* ---------- PROFILE NAVIGATION ---------- */

  function showProfileScreen() {
    const globe = $("globeScreen");
    const profile = $("profileScreen");
    const search = $("searchScreen");

    [globe, profile, search].forEach(screen => {
      if (!screen) return;
      screen.hidden = true;
      screen.style.display = "none";
    });

    if (profile) {
      profile.hidden = false;
      profile.style.display = "block";
    }

    const navigation = $("bottomNavigation");
    if (navigation) navigation.style.display = "";
  }

  function showExploreScreen() {
    const globe = $("globeScreen");
    const profile = $("profileScreen");
    const search = $("searchScreen");

    [profile, search].forEach(screen => {
      if (!screen) return;
      screen.hidden = true;
      screen.style.display = "none";
    });

    if (globe) {
      globe.hidden = false;
      globe.style.display = "block";
    }

    if (typeof updateDiscovery === "function") {
      try {
        updateDiscovery(true);
      } catch (error) {
        console.warn("WORLDVIEW:", error);
      }
    }
  }

  /* ---------- PROFILE CONTENT ---------- */

  function renderProfile(account) {
    const screen = $("profileScreen");
    if (!screen) {
      console.error("WORLDVIEW: profileScreen was not found.");
      return;
    }

    showProfileScreen();

    let content = $("worldviewProfileContent");

    if (!content) {
      content = document.createElement("div");
      content.id = "worldviewProfileContent";
      screen.appendChild(content);
    }

    const posts = account.posts || [];

    content.innerHTML = `
      <div class="wv1-top">
        <button class="wv1-button" id="wv1Back">← Explore</button>
        <strong>WORLDVIEW PROFILE</strong>
        <span></span>
      </div>

      <div class="wv1-heading">
        <img class="wv1-avatar" src="${account.avatar}" alt="Profile photo">
        <div>
          <h2>${escapeText(account.name)}</h2>
          <p>${escapeText(account.username)}</p>
          <p>${escapeText(account.location)}</p>
        </div>
      </div>

      <div class="wv1-bio">${escapeText(account.bio)}</div>

      <div class="wv1-stats">
        <div class="wv1-stat">
          <strong>${posts.length}</strong>
          <span>Posts</span>
        </div>
        <div class="wv1-stat">
          <strong>${account.followers || 1250}</strong>
          <span>Followers</span>
        </div>
        <div class="wv1-stat">
          <strong>${account.following || 320}</strong>
          <span>Following</span>
        </div>
      </div>

      <div class="wv1-section-title">Posts</div>

      <div class="wv1-post-grid" id="wv1PostGrid"></div>

      <div class="wv1-viewer" id="wv1Viewer">
        <div class="wv1-empty">Select a post to view it.</div>
      </div>

      ${account.isPersonal ? `
        <div class="wv1-section-title">Artificial accounts — testing</div>
        <div class="wv1-account-list" id="wv1AccountList"></div>
      ` : ""}
    `;

    const grid = $("wv1PostGrid");
    const viewer = $("wv1Viewer");

    function selectPost(index) {
      const post = posts[index];
      if (!post) return;

      viewer.innerHTML = `
        <img src="${post.image}" alt="Selected WORLDVIEW post">
        <div class="wv1-caption">
          ${escapeText(post.caption || post.description || "")}
          <div style="margin-top:7px;color:#9fb2d0">
            ${escapeText(post.city || "")}
            ${post.country ? " · " + escapeText(post.country) : ""}
          </div>
        </div>
      `;

      grid.querySelectorAll(".wv1-post").forEach((item, i) => {
        item.style.outline = i === index
          ? "2px solid #9bbcff"
          : "none";
      });
    }

    posts.forEach((post, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "wv1-post";
      button.setAttribute("aria-label", "View post " + (index + 1));

      const img = document.createElement("img");
      img.src = post.image;
      img.alt = post.caption || "WORLDVIEW post";

      button.appendChild(img);
      button.addEventListener("click", () => selectPost(index));
      grid.appendChild(button);
    });

    if (posts.length) {
      selectPost(0);
    } else {
      viewer.innerHTML = `<div class="wv1-empty">No posts yet.</div>`;
    }

    $("wv1Back").addEventListener("click", showExploreScreen);

    /* Show the artificial account directory on My Profile. */

    if (account.isPersonal) {
      const list = $("wv1AccountList");

      testAccounts.forEach(testAccount => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "wv1-account";

        button.innerHTML = `
          <img src="${testAccount.avatar}" alt="">
          <span>
            <strong>${escapeText(testAccount.name)}</strong>
            <small>${escapeText(testAccount.location)}</small>
          </span>
        `;

        button.addEventListener("click", () => {
          renderProfile(testAccount);
        });

        list.appendChild(button);
      });
    }

    screen.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  /* ---------- MY PERSONAL PROFILE ---------- */

  function openMyProfile() {
    renderProfile({
      name: "My WORLDVIEW",
      username: "@myworldview",
      location: "Your location",
      bio: "Your personal space to share photographs, videos, experiences and moments from around the world.",
      avatar: photo("photo-1534528741775-53994a69daeb"),
      posts: [],
      followers: 0,
      following: 0,
      isPersonal: true
    });
  }

  /* ---------- OPEN A CREATOR'S PROFILE ---------- */

  function openCreator(post) {
    if (!post) return;

    const creator = String(post.demoAccount || "");

    const artificial = testAccounts.find(account =>
      account.username === creator ||
      account.username === "@" + creator.replace(/^@/, "")
    );

    if (artificial) {
      renderProfile(artificial);
      return;
    }

    const creatorPosts = Array.isArray(allPosts)
      ? allPosts.filter(item =>
          item.demoAccount === post.demoAccount && item.image
        )
      : [post];

    renderProfile({
      name: creator.replace(/^@/, "") || "WORLDVIEW Member",
      username: creator.startsWith("@") ? creator : "@" + creator,
      location: [post.city, post.country].filter(Boolean).join(", "),
      bio: "Public posts shared on WORLDVIEW.",
      avatar: post.image || photo("photo-1500648767791-00dcc994a43e"),
      posts: creatorPosts.map(item => ({
        image: item.image,
        caption: item.caption || item.description || item.category,
        city: item.city,
        country: item.country
      }))
    });
  }

  /* ---------- CONNECT TO EXISTING NAVIGATION ---------- */

  function connectNavigation() {
    const profileButton = $("navProfile");

    if (profileButton && !profileButton.dataset.wv1Connected) {
      profileButton.dataset.wv1Connected = "true";
      profileButton.addEventListener("click", openMyProfile);
    }
  }

  /* Override the existing creator-profile opening function.
     The original globe and post-generation functions remain untouched. */

  if (typeof openPost === "function") {
    openPost = function (post) {
      openCreator(post);
    };
  }

  /* ---------- START ---------- */

  function startStage1() {
    connectNavigation();

    console.log(
      "WORLDVIEW Stage 1 ready:",
      testAccounts.length,
      "artificial accounts created."
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startStage1, {
      once: true
    });
  } else {
    startStage1();
  }

})();
/* ============================================================
   WORLDVIEW — STAGE 2: MY SPACE, CREATOR PROFILES & VIDEO PREVIEWS
============================================================ */
(function initWorldviewProfilesAndSky() {
  const getEl = id => document.getElementById(id);

  const screens = {
    globe: getEl("globeScreen"),
    sky: getEl("skyViewScreen"),
    profile: getEl("profileScreen"),
    search: getEl("searchScreen"),
    messages: getEl("messagesScreen"),
    settings: getEl("settingsScreen")
  };

  let currentScreen = "globe";
  let screenHistory = ["globe"];
  let mySpaceTab = "posts"; // "posts" | "saved"
  const likedPosts = new Set();

  // Rename top heading of personal space to "My Space"
  const skyHeading = document.querySelector("#skyViewScreen .sky-view-topbar h2");
  if (skyHeading) skyHeading.textContent = "My Space";

  function navigateTo(targetKey, pushHistory = true) {
    if (!screens[targetKey]) return;

    if (pushHistory && targetKey !== currentScreen) {
      screenHistory.push(targetKey);
    }
    currentScreen = targetKey;

    Object.entries(screens).forEach(([key, el]) => {
      if (el) el.hidden = key !== targetKey;
    });

    // Pause globe billboard videos when leaving the globe
    if (targetKey !== "globe") {
      document.querySelectorAll("#linkshop-discovery-layer video").forEach(v => v.pause());
    }

    const navExplore = getEl("navExplore");
    const navProfile = getEl("navProfile");
    if (navExplore) navExplore.classList.toggle("active", targetKey === "globe");
    if (navProfile) navProfile.classList.toggle("active", targetKey === "sky" || targetKey === "profile");

    if (targetKey === "globe") {
      if (typeof scheduleDiscoveryUpdate === "function") scheduleDiscoveryUpdate(true);
      if (typeof updateDiscovery === "function") updateDiscovery(true);
    }

    if (targetKey === "sky") {
      renderMySpace();
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function goBack() {
    if (screenHistory.length > 1) {
      screenHistory.pop();
      const prev = screenHistory[screenHistory.length - 1] || "globe";
      navigateTo(prev, false);
    } else {
      navigateTo("globe", false);
    }
  }

  // Expose navigation globally for later modules (Search, Messages, Settings)
  window.wvNavigateTo = navigateTo;
  window.wvGoBack = goBack;

  /* ------------------------------------------------------------
     1. Muted auto-play video previews on globe billboards (no front play badge)
  ------------------------------------------------------------ */
  function upgradeBillboardVideos() {
    const layer = getEl("linkshop-discovery-layer");
    if (!layer || typeof postById === "undefined") return;

    layer.querySelectorAll(".prominent-business").forEach(el => {
      if (el.dataset.wvVideoReady === "1") return;
      el.dataset.wvVideoReady = "1";

      const post = postById.get(el.dataset.postId);
      if (!post || !post.video) return;

      const card = el.querySelector(".display-card");
      if (!card) return;

      // Remove any front play icon overlay so preview plays cleanly
      card.querySelectorAll("span").forEach(sp => {
        if (sp.textContent.trim() === "▶") sp.remove();
      });

      const img = card.querySelector("img");
      const vid = document.createElement("video");
      vid.src = post.video;
      vid.poster = post.image;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      vid.preload = "metadata";
      vid.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:5px;pointer-events:none;display:none;";

      card.insertBefore(vid, img ? img.nextSibling : null);

      vid.addEventListener("loadedmetadata", () => {
        vid.style.display = "block";
        if (img) img.style.display = "none";
        vid.play().catch(() => {
          vid.style.display = "none";
          if (img) img.style.display = "block";
        });
      });

      vid.addEventListener("timeupdate", () => {
        if (vid.currentTime >= 4) vid.pause();
      });

      vid.addEventListener("ended", () => {
        vid.pause();
        vid.currentTime = 0;
      });
    });
  }

  const layerObserver = new MutationObserver(() => upgradeBillboardVideos());
  const attachObserver = () => {
    const layer = getEl("linkshop-discovery-layer");
    if (layer) {
      layerObserver.observe(layer, { childList: true });
      upgradeBillboardVideos();
    } else {
      setTimeout(attachObserver, 400);
    }
  };
  attachObserver();

  /* ------------------------------------------------------------
     2. Shared Live Media Stage (Left Rail + Right Preview + Like/Comment/Share/Save)
  ------------------------------------------------------------ */
  function renderMediaStage(stageEl, item, autoPreviewMuted = false) {
    if (!stageEl || !item) return;
    stageEl.innerHTML = "";

    if (item.video) {
      const vid = document.createElement("video");
      vid.src = item.video;
      vid.poster = item.image;
      vid.controls = true;
      vid.playsInline = true;
      vid.muted = autoPreviewMuted;
      stageEl.appendChild(vid);

      if (autoPreviewMuted) {
        vid.play().then(() => {
          setTimeout(() => {
            if (!vid.paused && vid.muted) vid.pause();
          }, 3500);
        }).catch(() => {});
      }
    } else {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;
      stageEl.appendChild(img);
    }

    const title = document.createElement("strong");
    title.textContent = item.name;
    title.style.fontSize = "16px";

    const desc = document.createElement("p");
    desc.textContent = `${item.description || ""} · ${[item.city, item.country].filter(Boolean).join(", ")}`;
    desc.style.fontSize = "13px";

    const actions = document.createElement("div");
    actions.className = "wv-media-actions";

    const savedKey = `linkshop-saved-${item.id}`;
    const isSaved = localStorage.getItem(savedKey) === "yes";
    const isLiked = likedPosts.has(item.id);

    const likeBtn = document.createElement("button");
    likeBtn.type = "button";
    likeBtn.textContent = isLiked ? "♥ Liked" : "♡ Like";
    likeBtn.addEventListener("click", () => {
      if (likedPosts.has(item.id)) {
        likedPosts.delete(item.id);
        likeBtn.textContent = "♡ Like";
      } else {
        likedPosts.add(item.id);
        likeBtn.textContent = "♥ Liked";
      }
    });

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.textContent = isSaved ? "★ Saved" : "☆ Save";
    saveBtn.addEventListener("click", () => {
      const nowSaved = localStorage.getItem(savedKey) === "yes";
      if (nowSaved) {
        localStorage.removeItem(savedKey);
        saveBtn.textContent = "☆ Save";
      } else {
        localStorage.setItem(savedKey, "yes");
        saveBtn.textContent = "★ Saved";
      }
      if (currentScreen === "sky" && mySpaceTab === "saved") renderMySpace();
    });

    const shareBtn = document.createElement("button");
    shareBtn.type = "button";
    shareBtn.textContent = "↗ Share";
    shareBtn.addEventListener("click", () => {
      const shareText = `${item.name} (${item.city}) on WORLDVIEW`;
      if (navigator.share) {
        navigator.share({ title: item.name, text: shareText }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText).catch(() => {});
        shareBtn.textContent = "✓ Copied";
        setTimeout(() => { shareBtn.textContent = "↗ Share"; }, 1500);
      }
    });

    actions.append(likeBtn, saveBtn, shareBtn);
    stageEl.append(title, desc, actions);
  }

  /* ------------------------------------------------------------
     3. Creator Profile (Opens when tapping a Globe Post)
  ------------------------------------------------------------ */
  function openCreatorProfile(post) {
    if (!post || post.isContinentPlaceholder) return;

    const handle = post.demoAccount || "@creator";
    const name = handle
      .replace(/^@/, "")
      .replace(/_business_\d+$/, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, c => c.toUpperCase()) || "Creator";

    const creatorPosts = (typeof allPosts !== "undefined" ? allPosts : [])
      .filter(p => p.id === post.id || p.demoAccount === post.demoAccount || (p.city === post.city && p.category === post.category))
      .slice(0, 12);

    if (!creatorPosts.some(p => p.id === post.id)) creatorPosts.unshift(post);

    window.wvActiveCreator = { name, username: handle, avatar: post.image, posts: creatorPosts };

    if (getEl("profileName")) getEl("profileName").textContent = name;
    if (getEl("profileTitle")) getEl("profileTitle").textContent = handle;
    if (getEl("profileBio")) {
      getEl("profileBio").textContent = `${post.category} · ${[post.city, post.country].filter(Boolean).join(", ")}`;
    }
    if (getEl("profilePostCount")) getEl("profilePostCount").textContent = String(creatorPosts.length);
    if (getEl("profileAvatar")) {
      getEl("profileAvatar").innerHTML = `<img src="${post.image}" alt="${name}">`;
    }

    const rack = getEl("profileThumbnails");
    const viewer = getEl("profileMainViewer");
    if (rack && viewer) {
      rack.innerHTML = "";
      rack.className = "wv-thumb-column";
      viewer.className = "profile-main-viewer wv-live-stage";

      creatorPosts.forEach((item, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "wv-thumb-btn" + (item.id === post.id ? " active" : "");
        btn.innerHTML = `<img src="${item.image}" alt="${item.name}">`;
        btn.addEventListener("click", () => {
          rack.querySelectorAll(".wv-thumb-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          renderMediaStage(viewer, item, index === 0 && Boolean(item.video));
        });
        rack.appendChild(btn);
      });

      renderMediaStage(viewer, post, Boolean(post.video));
    }

    navigateTo("profile", true);
  }

  window.wvOpenCreatorProfile = openCreatorProfile;

  // Intercept globe billboard clicks so tapping a post opens the creator's profile
  document.addEventListener("click", event => {
    const billboard = event.target.closest("#linkshop-discovery-layer .prominent-business");
    if (!billboard || typeof postById === "undefined") return;

    const post = postById.get(billboard.dataset.postId);
    if (post && !post.isContinentPlaceholder) {
      event.preventDefault();
      event.stopImmediatePropagation();
      openCreatorProfile(post);
    }
  }, true);

  /* ------------------------------------------------------------
     4. My Space (Daytime Sky View, Left Scrollable Rail + Right Live Preview)
  ------------------------------------------------------------ */
  function renderMySpace() {
    const gallery = getEl("skyViewGallery");
    if (!gallery || typeof allPosts === "undefined") return;

    const savedPosts = allPosts.filter(p => localStorage.getItem(`linkshop-saved-${p.id}`) === "yes");
    const personalPosts = allPosts.slice(0, 10);
    const list = mySpaceTab === "saved" ? savedPosts : personalPosts;

    if (getEl("skyViewPosts")) getEl("skyViewPosts").textContent = String(personalPosts.length);

    gallery.innerHTML = "";

    if (!list.length) {
      gallery.innerHTML = `<p>No saved posts yet. Tap Save on any post to keep it here.</p>`;
      return;
    }

    const split = document.createElement("div");
    split.className = "wv-split-gallery";

    const leftRail = document.createElement("div");
    leftRail.className = "wv-thumb-column";

    const rightStage = document.createElement("div");
    rightStage.className = "wv-live-stage";

    list.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wv-thumb-btn" + (idx === 0 ? " active" : "");
      btn.innerHTML = `<img src="${item.image}" alt="${item.name}">`;
      btn.addEventListener("click", () => {
        leftRail.querySelectorAll(".wv-thumb-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderMediaStage(rightStage, item, false);
      });
      leftRail.appendChild(btn);
    });

    renderMediaStage(rightStage, list[0], Boolean(list[0].video));

    split.append(leftRail, rightStage);
    gallery.appendChild(split);
  }

  /* ------------------------------------------------------------
     5. Bind Bottom Navigation & Profile/My Space Buttons
  ------------------------------------------------------------ */
  function bindProfileAndNavEvents() {
    if (getEl("navExplore")) {
      getEl("navExplore").addEventListener("click", () => navigateTo("globe", true));
    }
    if (getEl("navProfile")) {
      getEl("navProfile").addEventListener("click", () => navigateTo("sky", true));
    }
    if (getEl("navSearchInput")) {
      getEl("navSearchInput").addEventListener("focus", () => {
        navigateTo("search", true);
        if (getEl("globalSearchInput")) setTimeout(() => getEl("globalSearchInput").focus(), 40);
      });
    }

    if (getEl("skyViewBack")) getEl("skyViewBack").addEventListener("click", goBack);
    if (getEl("profileBack")) getEl("profileBack").addEventListener("click", goBack);
    if (getEl("searchBack")) getEl("searchBack").addEventListener("click", goBack);

    if (getEl("skyViewMyPosts")) {
      getEl("skyViewMyPosts").addEventListener("click", () => {
        mySpaceTab = "posts";
        renderMySpace();
      });
    }
    if (getEl("skyViewSaved")) {
      getEl("skyViewSaved").addEventListener("click", () => {
        mySpaceTab = "saved";
        renderMySpace();
      });
    }

    if (getEl("skyViewMessages")) {
      getEl("skyViewMessages").addEventListener("click", () => navigateTo("messages", true));
    }
    if (getEl("profileMessages")) {
      getEl("profileMessages").addEventListener("click", () => navigateTo("messages", true));
    }
    if (getEl("skyViewSettings")) {
      getEl("skyViewSettings").addEventListener("click", () => navigateTo("settings", true));
    }
    if (getEl("skyViewSettingsLink")) {
      getEl("skyViewSettingsLink").addEventListener("click", () => navigateTo("settings", true));
    }
    if (getEl("profileSettings")) {
      getEl("profileSettings").addEventListener("click", () => navigateTo("settings", true));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindProfileAndNavEvents);
  } else {
    bindProfileAndNavEvents();
  }
})();
/* ============================================================
   WORLDVIEW PART 1 — JOYSTICK, AUTO-SPIN & VIDEO PREVIEWS
============================================================ */
(function initGlobeJoystickAndPreviews() {
  let joyX = 0;
  let joyY = 0;
  let joyActive = false;
  let joyPointerId = null;
  let lastManualInput = Date.now();
  const MAX_RADIUS = 28;

  function createJoystick() {
    if (document.getElementById("wvJoystickPad")) return;

    const pad = document.createElement("div");
    pad.id = "wvJoystickPad";
    pad.className = "wv-joystick-pad";
    pad.setAttribute("role", "slider");
    pad.setAttribute("aria-label", "Globe movement joystick");

    const knob = document.createElement("div");
    knob.id = "wvJoystickKnob";
    knob.className = "wv-joystick-knob";
    pad.appendChild(knob);

    document.body.appendChild(pad);

    const setKnob = (dx, dy) => {
      const dist = Math.hypot(dx, dy);
      const clamped = dist > MAX_RADIUS ? MAX_RADIUS / dist : 1;
      const sx = dx * clamped;
      const sy = dy * clamped;
      joyX = sx / MAX_RADIUS;
      joyY = sy / MAX_RADIUS;
      knob.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
    };

    const resetKnob = () => {
      joyActive = false;
      joyPointerId = null;
      joyX = 0;
      joyY = 0;
      knob.style.transform = "translate(0px, 0px)";
      lastManualInput = Date.now();
    };

    pad.addEventListener("pointerdown", e => {
      e.preventDefault();
      e.stopPropagation();
      joyActive = true;
      joyPointerId = e.pointerId;
      lastManualInput = Date.now();
      pad.setPointerCapture(e.pointerId);
      const rect = pad.getBoundingClientRect();
      setKnob(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
    });

    pad.addEventListener("pointermove", e => {
      if (!joyActive || e.pointerId !== joyPointerId) return;
      e.preventDefault();
      e.stopPropagation();
      lastManualInput = Date.now();
      const rect = pad.getBoundingClientRect();
      setKnob(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2));
    });

    pad.addEventListener("pointerup", e => {
      if (e.pointerId === joyPointerId) resetKnob();
    });

    pad.addEventListener("pointercancel", e => {
      if (e.pointerId === joyPointerId) resetKnob();
    });
  }

  function applyJoystickAndSpin() {
    if (typeof globeInstance !== "undefined" && globeInstance) {
      const pov = globeInstance.pointOfView();
      const controls = globeInstance.controls && globeInstance.controls();
      const globeVisible = !document.getElementById("globeScreen")?.hidden;

      if (globeVisible && pov) {
        if (joyActive && (Math.abs(joyX) > 0.04 || Math.abs(joyY) > 0.04)) {
          if (controls) controls.autoRotate = false;
          // Left/Right rotates longitude; Up zooms out (+alt), Down zooms in (-alt)
          const nextLng = pov.lng + joyX * 1.45;
          const nextLat = Math.max(-75, Math.min(75, pov.lat - joyY * 0.45));
          const nextAlt = Math.max(0.22, Math.min(4.2, pov.altitude + joyY * 0.025));
          globeInstance.pointOfView({ lat: nextLat, lng: nextLng, altitude: nextAlt }, 0);
          if (typeof scheduleDiscoveryUpdate === "function") scheduleDiscoveryUpdate(false);
        } else if (!joyActive && controls) {
          // Keep Earth rotating smoothly when untouched
          const idleLongEnough = Date.now() - lastManualInput > 1200;
          if (!rotationLocked && !isShowroomOpen && idleLongEnough) {
            controls.autoRotate = true;
            controls.autoRotateSpeed = 0.45;
          }
        }
      }
    }
    requestAnimationFrame(applyJoystickAndSpin);
  }

  function runBillboardVideoPreviews() {
    const layer = document.getElementById("linkshop-discovery-layer");
    if (!layer || typeof postById === "undefined") return;

    layer.querySelectorAll(".prominent-business").forEach(el => {
      const post = postById.get(el.dataset.postId);
      if (!post || !post.video) return;

      const card = el.querySelector(".display-card");
      if (!card) return;

      // Remove any front play icon overlay
      card.querySelectorAll("span").forEach(sp => {
        if (sp.textContent.trim() === "▶") sp.remove();
      });

      if (el.dataset.wvPreviewBound === "1") return;
      el.dataset.wvPreviewBound = "1";

      const img = card.querySelector("img");
      const vid = document.createElement("video");
      vid.src = post.video;
      vid.poster = post.image;
      vid.muted = true;
      vid.defaultMuted = true;
      vid.playsInline = true;
      vid.setAttribute("playsinline", "");
      vid.preload = "metadata";
      vid.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:5px;pointer-events:none;display:none;";

      card.insertBefore(vid, img ? img.nextSibling : null);

      const startPreview = () => {
        vid.currentTime = 0;
        vid.style.display = "block";
        if (img) img.style.display = "none";
        vid.play().catch(() => {
          vid.style.display = "none";
          if (img) img.style.display = "block";
        });
      };

      vid.addEventListener("loadedmetadata", startPreview);
      vid.addEventListener("timeupdate", () => {
        if (vid.currentTime >= 3.5) {
          vid.pause();
        }
      });
      vid.addEventListener("ended", () => {
        vid.pause();
        vid.currentTime = 0;
      });
    });
  }

  const observer = new MutationObserver(() => runBillboardVideoPreviews());

  function bootPart1() {
    createJoystick();
    const layer = document.getElementById("linkshop-discovery-layer");
    if (layer) {
      observer.observe(layer, { childList: true });
      runBillboardVideoPreviews();
    } else {
      setTimeout(bootPart1, 350);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bootPart1();
      requestAnimationFrame(applyJoystickAndSpin);
    });
  } else {
    bootPart1();
    requestAnimationFrame(applyJoystickAndSpin);
  }
})();
/* ============================================================
   WORLDVIEW PART 1 FIX — GLOBE INIT & BILLBOARD PREVIEWS
============================================================ */
(function fixPart1GlobeAndPreviews() {
  function ensureGlobeBooted() {
    if (typeof initGlobe === "function" && typeof globeInstance !== "undefined" && !globeInstance) {
      try {
        initGlobe();
      } catch (err) {
        console.warn("Globe init retry:", err);
      }
    }
    const loading = document.querySelector("#globeViz .globe-loading");
    if (loading && typeof globeInstance !== "undefined" && globeInstance) {
      loading.style.display = "none";
    }
  }

  function syncBillboardMedia() {
    const layer = document.getElementById("linkshop-discovery-layer");
    if (!layer || typeof postById === "undefined") return;

    layer.querySelectorAll(".globe-business").forEach(el => {
      const post = postById.get(el.dataset.postId);
      if (!post) return;

      const card = el.querySelector(".display-card");
      if (!card) return;

      let img = card.querySelector("img");
      if (!img && post.image) {
        img = document.createElement("img");
        img.src = post.image;
        img.alt = post.name || "";
        img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;border-radius:5px;";
        card.prepend(img);
      }

      // Remove any front play button overlay on previews
      card.querySelectorAll("span").forEach(sp => {
        if (sp.textContent.trim() === "▶") sp.remove();
      });

      if (post.video && !el.classList.contains("background-preview")) {
        let vid = card.querySelector("video.wv-billboard-vid");
        if (!vid) {
          vid = document.createElement("video");
          vid.className = "wv-billboard-vid";
          vid.src = post.video;
          vid.poster = post.image || "";
          vid.muted = true;
          vid.defaultMuted = true;
          vid.playsInline = true;
          vid.setAttribute("playsinline", "");
          vid.preload = "auto";
          vid.style.cssText =
            "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:5px;pointer-events:none;z-index:1;";
          card.appendChild(vid);

          vid.addEventListener("loadeddata", () => {
            vid.play().catch(() => {});
          });

          vid.addEventListener("timeupdate", () => {
            if (vid.currentTime >= 4) {
              vid.pause();
            }
          });

          vid.addEventListener("ended", () => {
            vid.pause();
            vid.currentTime = 0;
          });
        }
      }
    });
  }

  ensureGlobeBooted();
  syncBillboardMedia();

  const obs = new MutationObserver(() => {
    ensureGlobeBooted();
    syncBillboardMedia();
  });

  const startWatch = () => {
    const target = document.getElementById("globeViz") || document.body;
    obs.observe(target, { childList: true, subtree: true });
    setInterval(() => {
      ensureGlobeBooted();
      syncBillboardMedia();
    }, 1500);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      ensureGlobeBooted();
      startWatch();
    });
  } else {
    startWatch();
  }
})();
/* ============================================================
   WORLDVIEW PART 1 FIX — RELIABLE VIDEO PREVIEWS & FRAME LOCK
============================================================ */
(function fixVideoPreviewsAndLockFrame() {
  const FALLBACK_VIDEO =
    (typeof SAMPLE_VIDEO === "string" && SAMPLE_VIDEO) ||
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

  // Ensure posts marked as VIDEO always have a playable video URL, while image posts stay image-only
  function ensurePostVideos() {
    if (typeof allPosts === "undefined" || !Array.isArray(allPosts)) return;
    allPosts.forEach((post, idx) => {
      if (!post) return;
      const isVideoPost = post.mediaType === "video" || post.type === "VIDEO" || Boolean(post.video);
      if (isVideoPost) {
        post.mediaType = "video";
        if (!post.video) {
          post.video = FALLBACK_VIDEO;
        }
      } else {
        post.video = "";
        post.mediaType = post.mediaType || "image";
        if (!post.image && idx % 6 === 0) {
          post.type = "VIDEO";
          post.mediaType = "video";
          post.video = FALLBACK_VIDEO;
        }
      }
    });
  }

  function attachCleanVideoPreview(card, post) {
    if (!card || !post || !post.video) return;

    // Remove any front play icon overlay
    card.querySelectorAll("span").forEach(sp => {
      if (sp.textContent.trim() === "▶" || sp.textContent.trim() === "►") {
        sp.remove();
      }
    });

    if (card.dataset.wvPreviewAttached === "1") return;
    card.dataset.wvPreviewAttached = "1";

    const vid = document.createElement("video");
    vid.className = "wv-billboard-vid";
    vid.src = post.video;
    if (post.image) vid.poster = post.image;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    vid.setAttribute("playsinline", "");
    vid.setAttribute("muted", "");
    vid.loop = false;
    vid.preload = "auto";

    card.appendChild(vid);

    let stopTimer = null;

    const playPreviewOnce = () => {
      if (stopTimer) clearTimeout(stopTimer);
      vid.currentTime = 0;
      const p = vid.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      stopTimer = setTimeout(() => {
        vid.pause();
      }, 3500);
    };

    vid.addEventListener("loadedmetadata", playPreviewOnce, { once: true });
    vid.addEventListener("canplay", () => {
      if (vid.paused && vid.currentTime < 3.5) {
        playPreviewOnce();
      }
    }, { once: true });

    vid.addEventListener("timeupdate", () => {
      if (vid.currentTime >= 3.5) {
        vid.pause();
      }
    });

    vid.addEventListener("ended", () => {
      if (stopTimer) clearTimeout(stopTimer);
      vid.pause();
    });
  }

  function refreshGlobePreviews() {
    ensurePostVideos();
    const layer = document.getElementById("linkshop-discovery-layer");
    if (!layer || typeof postById === "undefined") return;

    layer.querySelectorAll(".globe-business").forEach(el => {
      if (el.classList.contains("background-preview")) return;
      const post = postById.get(el.dataset.postId);
      if (!post) return;
      const card = el.querySelector(".display-card");
      if (!card) return;

      if (post.video) {
        attachCleanVideoPreview(card, post);
      } else {
        // Picture posts stay strictly as pictures
        const existingVid = card.querySelector("video");
        if (existingVid) existingVid.remove();
      }
    });
  }

  // Keep page scroll/zoom locked at (0, 0)
  function lockPageViewport() {
    if (window.scrollX !== 0 || window.scrollY !== 0) {
      window.scrollTo(0, 0);
    }
    if (document.documentElement.scrollTop !== 0) {
      document.documentElement.scrollTop = 0;
    }
    if (document.body.scrollTop !== 0) {
      document.body.scrollTop = 0;
    }
  }

  document.addEventListener("gesturestart", e => e.preventDefault(), { passive: false });
  document.addEventListener("gesturechange", e => e.preventDefault(), { passive: false });
  window.addEventListener("scroll", lockPageViewport, { passive: true });

  ensurePostVideos();
  refreshGlobePreviews();

  const observer = new MutationObserver(() => {
    refreshGlobePreviews();
  });

  const startWatch = () => {
    const target = document.getElementById("globeViz") || document.body;
    observer.observe(target, { childList: true, subtree: true });
    setInterval(() => {
      refreshGlobePreviews();
      lockPageViewport();
    }, 1200);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      ensurePostVideos();
      refreshGlobePreviews();
      startWatch();
    });
  } else {
    startWatch();
  }
})();