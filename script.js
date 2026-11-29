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

function stablePostHash(id) {
  let hash = 2166136261;

  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash,16777619);
  }

  return hash >>> 0;
}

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
  account.textContent = `Account: ${post.demoAccount}`;

  const save = document.createElement("button");
  save.type = "button";
  save.className = "ls-showroom-save";
  save.textContent = "Save";

  const savedKey = `linkshop-saved-${post.id}`;

  try {
    if (localStorage.getItem(savedKey) === "yes") {
      save.textContent = "Saved";
      save.classList.add("saved");
    }
  } catch (error) {
    console.warn("Storage check skipped:",error);
  }

  save.addEventListener("click",() => {
    try {
      localStorage.setItem(savedKey,"yes");
      save.textContent = "Saved";
      save.classList.add("saved");
    } catch (error) {
      console.warn("Could not save item:",error);
      save.textContent = "Unable to save";
    }
  });

  info.append(type,heading,location,description,account,save);

  const image = document.createElement("img");
  image.src = post.image;
  image.alt = post.name;

  body.append(info,image);
}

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

/* 19. DISCOVERY UPDATE */

function updateDiscovery(force = false) {
  if (!globeInstance || !overlayLayer) return;
  if (isShowroomOpen) return;

  const pov = globeInstance.pointOfView();
  if (!pov) return;

  const level = getDiscoveryLevel(pov.altitude);

  if (level === "world") {
    const featured = selectWorldFeatured();
    const signature = `world:${featured.map(p => p.id).join(",")}`;

    if (!force && signature === lastSelection) {
      refreshBackgroundPreviewPositions();
      return;
    }

    lastSelection = signature;
    prominentIds = new Set(featured.map(p => p.id));

    clearOverlay();
    positionWorldBillboards(featured);

    const bgCandidates = getWorldBackgroundCandidates(pov);
    positionBackgroundPreviews(bgCandidates,pov);

    if (viewLabel) viewLabel.textContent = "World";
    return;
  }

  const nearby = findNearbyPosts(pov,pov.altitude);
  const localPosts = selectLocalProminentPosts(nearby);
  const signature = `${level}:${localPosts.map(p => p.id).join(",")}`;

  if (!force && signature === lastSelection) {
    refreshBackgroundPreviewPositions();
    return;
  }

  lastSelection = signature;
  prominentIds = new Set(localPosts.map(p => p.id));

  clearOverlay();
  positionLocalBillboards(localPosts);

  const bgCandidates = getWorldBackgroundCandidates(pov);
  positionBackgroundPreviews(bgCandidates,pov);

  if (viewLabel) {
    viewLabel.textContent = level.charAt(0).toUpperCase() + level.slice(1);
  }
}

function scheduleDiscoveryUpdate(force = false) {
  if (layoutFrame) cancelAnimationFrame(layoutFrame);
  layoutFrame = requestAnimationFrame(() => {
    layoutFrame = null;
    updateDiscovery(force);
  });
}

/* 20. GLOBE INITIALIZATION */

function initGlobe() {
  if (!globeContainer || typeof Globe !== "function") return;

  addShowroomStyles();
  createOverlayLayer();

  globeInstance = Globe()(globeContainer)
    .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
    .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true)
    .atmosphereColor("#36d6c2")
    .atmosphereAltitude(0.14);

  const controls = globeInstance.controls();
  if (controls) {
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.8;
    controls.minDistance = 125;
    controls.maxDistance = 520;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;

    controls.addEventListener("start",() => {
      isUserInteracting = true;
      controls.autoRotate = false;
      clearTimeout(interactionTimer);
    });

    controls.addEventListener("end",() => {
      isUserInteracting = false;
      clearTimeout(interactionTimer);
      interactionTimer = setTimeout(() => {
        if (!rotationLocked && !isShowroomOpen) {
          const currentPov = globeInstance.pointOfView();
          if (currentPov && currentPov.altitude > WORLD_ALTITUDE) {
            controls.autoRotate = true;
          }
        }
        scheduleDiscoveryUpdate(true);
      },1200);
    });
  }

  globeInstance.pointOfView(INITIAL_VIEW,0);

  const loading = globeContainer.querySelector(".globe-loading");
  if (loading) loading.style.display = "none";

  updateDiscovery(true);

  window.addEventListener("resize",() => {
    if (!globeInstance || !globeContainer) return;
    globeInstance.width(globeContainer.clientWidth);
    globeInstance.height(globeContainer.clientHeight);
    scheduleDiscoveryUpdate(true);
  });
}

if (closeDetailButton && detailPanel) {
  closeDetailButton.addEventListener("click",() => {
    detailPanel.hidden = true;
  });
}

if (zoomInButton) {
  zoomInButton.addEventListener("click",() => {
    if (!globeInstance) return;
    const pov = globeInstance.pointOfView();
    globeInstance.pointOfView({
      lat:pov.lat,
      lng:pov.lng,
      altitude:Math.max(0.25,pov.altitude * 0.72)
    },500);
    clearTimeout(zoomTimer);
    zoomTimer = setTimeout(() => scheduleDiscoveryUpdate(true),550);
  });
}

if (zoomOutButton) {
  zoomOutButton.addEventListener("click",() => {
    if (!globeInstance) return;
    const pov = globeInstance.pointOfView();
    globeInstance.pointOfView({
      lat:pov.lat,
      lng:pov.lng,
      altitude:Math.min(4.0,pov.altitude * 1.35)
    },500);
    clearTimeout(zoomTimer);
    zoomTimer = setTimeout(() => scheduleDiscoveryUpdate(true),550);
  });
}

if (resetButton) {
  resetButton.addEventListener("click",() => {
    if (!globeInstance || resetInProgress) return;
    resetInProgress = true;
    globeInstance.pointOfView(INITIAL_VIEW,900);
    clearTimeout(programmaticZoomTimer);
    programmaticZoomTimer = setTimeout(() => {
      resetInProgress = false;
      scheduleDiscoveryUpdate(true);
    },950);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded",initGlobe);
} else {
  initGlobe();
}
/* ============================================================
   WORLDVIEW PART 1 — JOYSTICK, VIDEO PREVIEWS & FRAME LOCK
============================================================ */
(function worldviewPart1Engine() {
  "use strict";

  const PREVIEW_VIDEO_URL =
    "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

  // Tag selected generated posts as video posts so both globe billboards and gallery viewers have real video previews
  function seedVideoPosts() {
    if (typeof allPosts === "undefined" || !Array.isArray(allPosts)) return;

    allPosts.forEach((post, index) => {
      if (!post) return;
      const shouldBeVideo =
        post.type === "VIDEO" ||
        post.mediaType === "video" ||
        Boolean(post.video) ||
        index % 5 === 0;

      if (shouldBeVideo) {
        post.type = "VIDEO";
        post.mediaType = "video";
        if (!post.video) {
          post.video = PREVIEW_VIDEO_URL;
        }
      } else {
        post.mediaType = "image";
        post.video = "";
      }
    });
  }

  function startMutedPreview(videoEl, maxSeconds = 4) {
    if (!videoEl) return;

    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.loop = false;
    videoEl.setAttribute("muted", "");
    videoEl.setAttribute("playsinline", "");

    let stopTimer = null;

    const playClip = () => {
      if (stopTimer) clearTimeout(stopTimer);
      try {
        videoEl.currentTime = 0;
      } catch (_) {}

      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }

      stopTimer = setTimeout(() => {
        videoEl.pause();
      }, maxSeconds * 1000);
    };

    if (videoEl.readyState >= 2) {
      playClip();
    } else {
      videoEl.addEventListener("canplay", playClip, { once: true });
      videoEl.load();
    }

    videoEl.addEventListener("timeupdate", () => {
      if (videoEl.currentTime >= maxSeconds) {
        videoEl.pause();
      }
    });

    videoEl.addEventListener("ended", () => {
      if (stopTimer) clearTimeout(stopTimer);
      videoEl.pause();
    });
  }

  function syncBillboardMediaPreviews() {
    seedVideoPosts();
    if (typeof overlayLayer === "undefined" || !overlayLayer || typeof postById === "undefined") {
      return;
    }

    overlayLayer.querySelectorAll(".globe-business").forEach(el => {
      if (el.classList.contains("background-preview")) return;

      const post = postById.get(el.dataset.postId);
      const card = el.querySelector(".display-card");
      if (!post || !card) return;

      // Remove any front play icon overlay
      card.querySelectorAll("span").forEach(sp => {
        if (sp.textContent.trim() === "▶" || sp.textContent.trim() === "►") {
          sp.remove();
        }
      });

      if (post.video) {
        let vid = card.querySelector("video.wv-card-video-preview");
        if (!vid) {
          vid = document.createElement("video");
          vid.className = "wv-card-video-preview";
          vid.src = post.video;
          if (post.image) vid.poster = post.image;
          card.appendChild(vid);
          startMutedPreview(vid, 4);
        }
      } else {
        const oldVid = card.querySelector("video");
        if (oldVid) oldVid.remove();
      }
    });
  }

  // Ensure any video elements rendered in gallery or viewer stages also play a clean preview
  function syncGalleryVideoPreviews() {
    document.querySelectorAll("video").forEach(vid => {
      if (vid.dataset.wvPreviewBound === "1") return;
      vid.dataset.wvPreviewBound = "1";
      startMutedPreview(vid, 5);
    });
  }

  // Create glowing exotic blue joystick if not already present
  function ensureJoystick() {
    if (document.getElementById("wvJoystickPad")) return;

    const pad = document.createElement("div");
    pad.id = "wvJoystickPad";
    pad.className = "wv-joystick-pad";
    pad.setAttribute("aria-label", "Globe joystick");

    const knob = document.createElement("div");
    knob.id = "wvJoystickKnob";
    knob.className = "wv-joystick-knob";

    pad.appendChild(knob);
    document.body.appendChild(pad);

    const maxRadius = 26;
    let activePointerId = null;
    let vx = 0;
    let vy = 0;
    let rafId = null;

    function applyJoystickMotion() {
      if (
        typeof globeInstance !== "undefined" &&
        globeInstance &&
        (Math.abs(vx) > 0.01 || Math.abs(vy) > 0.01)
      ) {
        const pov = globeInstance.pointOfView();
        if (pov) {
          const nextLng = normalizeLongitude(pov.lng + vx * 1.45);
          const nextLat = Math.max(-80, Math.min(80, pov.lat - vy * 1.05));
          globeInstance.pointOfView(
            { lat: nextLat, lng: nextLng, altitude: pov.altitude },
            0
          );
          if (typeof refreshBackgroundPreviewPositions === "function") {
            refreshBackgroundPreviewPositions();
          }
        }
      }

      if (activePointerId !== null) {
        rafId = requestAnimationFrame(applyJoystickMotion);
      } else {
        rafId = null;
      }
    }

    function updateKnobFromPoint(clientX, clientY) {
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }

      knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      vx = dx / maxRadius;
      vy = dy / maxRadius;

      if (typeof globeInstance !== "undefined" && globeInstance) {
        globeInstance.controls().autoRotate = false;
      }
    }

    pad.addEventListener("pointerdown", e => {
      e.preventDefault();
      e.stopPropagation();
      activePointerId = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      updateKnobFromPoint(e.clientX, e.clientY);
      if (!rafId) rafId = requestAnimationFrame(applyJoystickMotion);
    });

    pad.addEventListener("pointermove", e => {
      if (e.pointerId !== activePointerId) return;
      e.preventDefault();
      e.stopPropagation();
      updateKnobFromPoint(e.clientX, e.clientY);
    });

    function releaseJoystick(e) {
      if (activePointerId !== null && (!e || e.pointerId === activePointerId)) {
        activePointerId = null;
        vx = 0;
        vy = 0;
        knob.style.transform = "translate(0px, 0px)";
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (typeof scheduleDiscoveryUpdate === "function") {
          scheduleDiscoveryUpdate(true);
        }
      }
    }

    pad.addEventListener("pointerup", releaseJoystick);
    pad.addEventListener("pointercancel", releaseJoystick);
  }

  // Keep page scroll anchored at (0, 0) so the app frame never drifts or zooms
  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollX !== 0 || window.scrollY !== 0) {
        window.scrollTo(0, 0);
      }
    },
    { passive: true }
  );

  function bootPart1() {
    seedVideoPosts();
    ensureJoystick();
    syncBillboardMediaPreviews();
    syncGalleryVideoPreviews();

    const observer = new MutationObserver(() => {
      syncBillboardMediaPreviews();
      syncGalleryVideoPreviews();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootPart1);
  } else {
    bootPart1();
  }
})();