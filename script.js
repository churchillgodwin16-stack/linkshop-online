
/* ============================================================
   LINKSHOP ONLINE — GEOGRAPHICAL BUSINESS DISCOVERY

   WORLD:
   - Exactly seven featured continental billboard positions.
   - One position for each continent.
   - No separate advertising positions.

   LOCAL:
   - Maximum seven prominent business displays.
   - Only posts in the visitor's actual exploration area qualify.
   - One to seven positions are occupied according to availability.
   - More than seven candidates are ranked by geographical distance.
   - New nearby posts replace less relevant posts as exploration moves.
   - Small previews are never interactive.
   - Only prominent displays can open the showroom.

   GEOGRAPHY:
   - Posts retain their real latitude and longitude.
   - Display separation changes presentation only, never coordinates.
   - No manual dragging or saved offsets.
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
let postById = new Map();

let refreshTimer = null;
let layoutFrame = null;
let lastSelection = "";
let activePost = null;
let isShowroomOpen = false;

const LOCAL_DISPLAY_LIMIT = 7;
const WORLD_FEATURED_LIMIT = 7;

const DISPLAY_WIDTH = 108;
const DISPLAY_HEIGHT = 74;
const DISPLAY_GAP = 13;

const WORLD_ALTITUDE = 2.3;
const PREVIEW_LIMIT = 2000;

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

function normalizeLongitude(longitude) {
  return ((longitude + 180) % 360 + 360) % 360 - 180;
}

function generatePosts() {
  const posts = [];
  let index = 0;

  cities.forEach((city,cityIndex) => {
    const [cityName,country,centerLat,centerLng] = city;
    const random = seededRandom(cityIndex + 721);

    const count = Math.floor(2000 / cities.length) +
      (cityIndex < 2000 % cities.length ? 1 : 0);

    for (let i = 0; i < count && index < 2000; i++) {
      const content = contentTypes[
        Math.floor(random() * contentTypes.length)
      ];

      const angle = random() * Math.PI * 2;
      const distance = 0.025 + Math.sqrt(random()) * 0.32;

      const lat = Math.max(-84,Math.min(84,
        centerLat + Math.cos(angle) * distance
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
   4. GEOGRAPHICAL DISTANCE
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
  The search radius contracts as the visitor zooms in.
  It does not use a fixed number of businesses to fill
  the prominent positions.
*/

function getDiscoveryRadius(altitude) {
  return Math.max(
    0.08,
    Math.min(180,altitude * 12)
  );
}

function getDiscoveryLevel(altitude) {
  if (altitude > WORLD_ALTITUDE) return "world";
  if (altitude > 1.35) return "continent";
  if (altitude > 0.78) return "country";
  if (altitude > 0.38) return "region";
  return "neighbourhood";
}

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

  results.sort((a,b) => {
    if (a.distance !== b.distance) {
      return a.distance - b.distance;
    }

    return a.post.id.localeCompare(b.post.id);
  });

  return results;
}

/* ============================================================
   5. SEVEN CONTINENTAL WORLD POSITIONS
============================================================ */

/*
  Each opening-world position belongs to one continent.

  The content is selected from posts geographically inside
  that continent. Antarctica uses a clearly labelled
  exploration placeholder because the demonstration dataset
  contains no Antarctic businesses.
*/

const continents = [
  {
    name:"Africa",
    lat:0,
    lng:20,
    bounds:{minLat:-36,maxLat:38,minLng:-20,maxLng:52}
  },
  {
    name:"Antarctica",
    lat:-78,
    lng:20,
    bounds:{minLat:-90,maxLat:-60,minLng:-180,maxLng:180}
  },
  {
    name:"Asia",
    lat:35,
    lng:95,
    bounds:{minLat:-12,maxLat:82,minLng:45,maxLng:180}
  },
  {
    name:"Europe",
    lat:52,
    lng:15,
    bounds:{minLat:35,maxLat:72,minLng:-12,maxLng:45}
  },
  {
    name:"North America",
    lat:40,
    lng:-105,
    bounds:{minLat:7,maxLat:85,minLng:-170,maxLng:-50}
  },
  {
    name:"South America",
    lat:-20,
    lng:-60,
    bounds:{minLat:-57,maxLat:14,minLng:-82,maxLng:-33}
  },
  {
    name:"Oceania",
    lat:-25,
    lng:135,
    bounds:{minLat:-50,maxLat:0,minLng:110,maxLng:180}
  }
];

function isInsideContinent(post,continent) {
  const bounds = continent.bounds;

  return post.lat >= bounds.minLat &&
    post.lat <= bounds.maxLat &&
    post.lng >= bounds.minLng &&
    post.lng <= bounds.maxLng;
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
        const distanceA = distanceBetween(
          continent.lat,continent.lng,a.lat,a.lng
        );

        const distanceB = distanceBetween(
          continent.lat,continent.lng,b.lat,b.lng
        );

        return distanceA - distanceB;
      });

    if (candidates.length) {
      const selectedPost = candidates[0];
      selected.push(selectedPost);
      usedIds.add(selectedPost.id);
    }
  }

  return selected.slice(0,WORLD_FEATURED_LIMIT);
}

/* ============================================================
   6. PROMINENT AND SMALL PREVIEW SELECTION
============================================================ */

/*
  The seven positions are not seven permanent businesses.

  They are filled only by qualifying posts in the current
  exploration area.

  Nearest qualifying posts receive priority. If there are
  fewer than seven qualifying posts, unused positions remain
  empty. No distant posts are imported to fill them.
*/

function selectLocalProminentPosts(candidates) {
  return candidates
    .slice(0,LOCAL_DISPLAY_LIMIT)
    .map(item => item.post);
}

function selectLocalBackgroundPosts(
  candidates,
  prominentSet,
  limit = PREVIEW_LIMIT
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
   7. CREATE LANDSCAPE BILLBOARD ELEMENTS
============================================================ */

function createPostElement(post) {
  const isProminent = prominentIds.has(post.id);

  const element = document.createElement("div");

  element.className = "globe-business";
  element.classList.add(
    isProminent ? "prominent-business" : "background-business"
  );

  element.dataset.postId = post.id;

  if (isProminent) {
    element.setAttribute("role","button");
    element.setAttribute("tabindex","0");
    element.setAttribute(
      "aria-label",`Open ${post.name}`
    );
  } else {
    element.setAttribute("aria-hidden","true");
  }

  const shell = document.createElement("div");
  shell.className = "display-shell";

  const image = document.createElement("img");
  image.src = post.image;
  image.alt = isProminent ? post.name : "";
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

    tag.textContent = post.isContinentPlaceholder
      ? "EXPLORE"
      : post.type === "PROFILE"
        ? "YOUR SPACE"
        : post.type;

    shell.appendChild(tag);

    const anchor = document.createElement("span");
    anchor.className = "display-anchor";

    const connector = document.createElement("span");
    connector.className = "display-connector";

    element.append(anchor,connector);

    enableProminentInteraction(element,post);
  }

  element.appendChild(shell);

  return element;
}

/* ============================================================
   8. PROMINENT DISPLAY INTERACTION
============================================================ */

/*
  Only prominent displays respond to taps.

  Small previews have no click listener and cannot open
  the showroom.

  Tapping a prominent display opens its business showroom.
  There is no manual dragging of the billboard away from
  its geographical anchor.
*/

function enableProminentInteraction(element,post) {
  const shell = element.querySelector(".display-shell");

  if (!shell) return;

  shell.addEventListener("pointerdown",event => {
    event.stopPropagation();
  });

  shell.addEventListener("click",event => {
    event.preventDefault();
    event.stopPropagation();

    if (!isShowroomOpen) {
      openPost(post);
    }
  });

  element.addEventListener("keydown",event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (!isShowroomOpen) {
        openPost(post);
      }
    }
  });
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
      cursor:pointer;
    }

    .background-business {
      width:30px;
      height:21px;
      opacity:.82;
      pointer-events:none !important;
      cursor:default;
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
      box-shadow:
        0 0 12px rgba(0,180,255,.5),
        0 0 5px rgba(54,214,194,.2);
      backface-visibility:hidden;
      touch-action:manipulation;
      cursor:pointer;
      transition:
        border-color .2s ease,
        box-shadow .2s ease;
    }

    .prominent-business:hover .display-shell,
    .prominent-business:focus-visible .display-shell {
      border-color:#36d6c2;
      box-shadow:
        0 0 12px rgba(54,214,194,.9),
        0 0 25px rgba(54,214,194,.45);
    }

    .background-business .display-shell {
      width:30px;
      height:21px;
      border:1px solid rgba(120,205,255,.75);
      border-radius:4px;
      box-shadow:0 0 5px rgba(0,160,255,.3);
      cursor:default;
      pointer-events:none;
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
      white-space:nowrap;
      overflow:hidden;
      text-overflow:ellipsis;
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
   10. SEVEN NON-OVERLAPPING DISPLAY POSITIONS
============================================================ */

/*
  The billboard's geographical anchor remains fixed.

  The connector visually links the billboard to its actual
  location. The billboard itself may move on screen to a
  clear presentation position, but its post coordinates
  are never changed.

  Seven displays maximum means the layout can always search
  for separate screen positions without changing geography.
*/

function rectanglesOverlap(a,b,gap) {
  return !(
    a.right + gap < b.left ||
    a.left - gap > b.right ||
    a.bottom + gap < b.top ||
    a.top - gap > b.bottom
  );
}

function getDisplayCandidates() {
  const candidates = [[0,0]];

  const rings = [
    {radius:105,count:8},
    {radius:190,count:12},
    {radius:275,count:16},
    {radius:360,count:20},
    {radius:445,count:24}
  ];

  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      const angle =
        (Math.PI * 2 * i / ring.count) - Math.PI / 2;

      candidates.push([
        Math.cos(angle) * ring.radius,
        Math.sin(angle) * ring.radius
      ]);
    }
  }

  return candidates;
}

function applyDisplayPosition(element,dx,dy) {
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

function layoutProminentDisplays() {
  if (!globeInstance || !globeContainer) return;

  const elements = Array.from(
    globeContainer.querySelectorAll(
      ".globe-business.prominent-business"
    )
  );

  if (!elements.length) return;

  const bounds = {
    width:globeContainer.clientWidth,
    height:globeContainer.clientHeight
  };

  const candidates = getDisplayCandidates();
  const placed = [];

  const items = elements.map(element => {
    const post = postById.get(element.dataset.postId) ||
      visiblePosts.find(item => item.id === element.dataset.postId);

    if (!post) return null;

    const screen = globeInstance.getScreenCoords(
      post.lat,post.lng,0.018
    );

    if (!screen ||
        !Number.isFinite(screen.x) ||
        !Number.isFinite(screen.y)) {
      return null;
    }

    return {element,post,x:screen.x,y:screen.y};
  }).filter(Boolean);

  /*
    Place the closest posts first so the highest-priority
    displays receive the best available screen positions.
  */

  const pov = globeInstance.pointOfView();

  items.sort((a,b) => {
    const da = distanceBetween(
      pov.lat,pov.lng,a.post.lat,a.post.lng
    );

    const db = distanceBetween(
      pov.lat,pov.lng,b.post.lat,b.post.lng
    );

    return da - db;
  });

  for (const item of items) {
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
        Math.max(0,-rect.left) +
        Math.max(0,rect.right - bounds.width) +
        Math.max(0,-rect.top) +
        Math.max(0,rect.bottom - bounds.height);

      const score =
        Math.hypot(dx,dy) + outside * 5;

      if (score < bestScore) {
        bestScore = score;
        best = {dx,dy,rect};
      }
    }

    if (!best) continue;

    applyDisplayPosition(
      item.element,best.dx,best.dy
    );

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
    const minimized = showroom.classList.toggle("minimized");

    minimize.textContent = minimized ? "Expand" : "Minimize";
  });

  return showroom;
}

function openPost(post) {
  if (!post || !prominentIds.has(post.id)) return;

  activePost = post;
  isShowroomOpen = true;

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

  body.append(info,image,extra);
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
    A small movement is enough to refresh the nearby ranking.
    The positions are reassigned from the visitor's current
    geographical view, not from a permanent business list.
  */

  const selectionKey = [
    level,
    Math.round(pov.lat * 100) / 100,
    Math.round(pov.lng * 100) / 100,
    Math.round(altitude * 100) / 100
  ].join(":");

  if (!force && selectionKey === lastSelection) {
    requestAnimationFrame(layoutProminentDisplays);
    return;
  }

  lastSelection = selectionKey;

  let prominent = [];
  let backgrounds = [];

  if (level === "world") {
    prominent = selectWorldFeatured();

    prominentIds = new Set(
      prominent.map(post => post.id)
    );

    backgrounds = allPosts
      .filter(post => !prominentIds.has(post.id))
      .slice(0,PREVIEW_LIMIT);

    visiblePosts = [
      ...prominent,
      ...backgrounds
    ];
  } else {
    const candidates = findNearbyPosts(pov,altitude);

    prominent = selectLocalProminentPosts(candidates);

    prominentIds = new Set(
      prominent.map(post => post.id)
    );

    backgrounds = selectLocalBackgroundPosts(
      candidates,
      prominentIds,
      PREVIEW_LIMIT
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

  if (layoutFrame) {
    cancelAnimationFrame(layoutFrame);
  }

  layoutFrame = requestAnimationFrame(() => {
    layoutProminentDisplays();
    layoutFrame = null;
  });

  console.log(
    "LinkShop discovery:",
    level,
    "| Prominent positions occupied:",
    prominent.length,
    "| Small previews:",
    backgrounds.length
  );
}

/* ============================================================
   13. GENTLE DISCOVERY REFRESH
============================================================ */

function scheduleDiscoveryUpdate() {
  if (isShowroomOpen) return;

  clearTimeout(refreshTimer);

  refreshTimer = setTimeout(() => {
    updateDiscovery(false);
  },100);
}

/* ============================================================
   14. CITY POPULATION LIGHTS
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
   15. GLOBE INITIALIZATION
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

    .htmlTransitionDuration(350);

  if (loading) loading.remove();

  globeInstance.pointOfView(
    {lat:18,lng:10,altitude:2.65},
    0
  );

  const controls = globeInstance.controls();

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
   16. CONTROLLED ZOOM BUTTONS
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
   17. START
============================================================ */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    createGlobe
  );
} else {
  createGlobe();
}
