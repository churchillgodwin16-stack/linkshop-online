"use strict";

/* ============================================================
   WORLDVIEW — COMPLETE SCRIPT
   Globe Discovery + Creator Profiles + Media Viewer +
   Publish Flow + Messages + Settings + Screen Restoration
============================================================ */

const $ = id => document.getElementById(id);

const STORAGE_KEY = "worldview_state_v1";

const INITIAL_VIEW = { lat: 18, lng: 10, altitude: 3.35 };
const WORLD_ALTITUDE = 2.8;
const WORLD_FEATURED_LIMIT = 7;
const LOCAL_DISPLAY_LIMIT = 7;
const LOCAL_PREVIEW_LIMIT = 50;
const PREVIEW_GRID_SIZE = 42;
const PREVIEW_MIN_SPACING = 30;

const SAMPLE_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const cities = [
  ["Lagos", "Nigeria", 6.5244, 3.3792],
  ["Abuja", "Nigeria", 9.0765, 7.3986],
  ["Port Harcourt", "Nigeria", 4.8156, 7.0498],
  ["Kano", "Nigeria", 12.0022, 8.592],
  ["Accra", "Ghana", 5.6037, -0.187],
  ["Nairobi", "Kenya", -1.2921, 36.8219],
  ["Johannesburg", "South Africa", -26.2041, 28.0473],
  ["Cairo", "Egypt", 30.0444, 31.2357],
  ["London", "United Kingdom", 51.5072, -0.1276],
  ["Paris", "France", 48.8566, 2.3522],
  ["Berlin", "Germany", 52.52, 13.405],
  ["Madrid", "Spain", 40.4168, -3.7038],
  ["Dubai", "United Arab Emirates", 25.2048, 55.2708],
  ["Mumbai", "India", 19.076, 72.8777],
  ["Singapore", "Singapore", 1.3521, 103.8198],
  ["Tokyo", "Japan", 35.6762, 139.6503],
  ["Seoul", "South Korea", 37.5665, 126.978],
  ["Sydney", "Australia", -33.8688, 151.2093],
  ["New York", "United States", 40.7128, -74.006],
  ["Los Angeles", "United States", 34.0522, -118.2437],
  ["Toronto", "Canada", 43.6532, -79.3832],
  ["São Paulo", "Brazil", -23.5505, -46.6333],
  ["Buenos Aires", "Argentina", -34.6037, -58.3816]
];

const contentTypes = [
  { type: "SHOP", category: "Fashion", name: "Fashion Collection", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900" },
  { type: "SHOP", category: "Footwear", name: "Footwear Collection", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900" },
  { type: "SHOP", category: "Technology", name: "Electronics Display", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900" },
  { type: "SHOP", category: "Food", name: "Food and Dining", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900" },
  { type: "OFFICE", category: "Creative", name: "Creative Portfolio", image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900" },
  { type: "OFFICE", category: "Travel", name: "Travel Services", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900" },
  { type: "VIDEO", category: "Nature", name: "Nature Video", image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900", video: SAMPLE_VIDEO, mediaType: "video" },
  { type: "VIDEO", category: "Lifestyle", name: "Lifestyle Video", image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900", video: SAMPLE_VIDEO, mediaType: "video" },
  { type: "VIDEO", category: "Ocean", name: "Ocean Video", image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900", video: SAMPLE_VIDEO, mediaType: "video" }
];

const continents = [
  { name: "Africa", lat: 0, lng: 20, bounds: { minLat: -36, maxLat: 38, minLng: -20, maxLng: 52 } },
  { name: "Antarctica", lat: -78, lng: 20, bounds: { minLat: -90, maxLat: -60, minLng: -180, maxLng: 180 } },
  { name: "Asia", lat: 35, lng: 95, bounds: { minLat: -12, maxLat: 82, minLng: 45, maxLng: 180 } },
  { name: "Europe", lat: 52, lng: 15, bounds: { minLat: 35, maxLat: 72, minLng: -12, maxLng: 45 } },
  { name: "North America", lat: 40, lng: -105, bounds: { minLat: 7, maxLat: 85, minLng: -170, maxLng: -50 } },
  { name: "South America", lat: -20, lng: -60, bounds: { minLat: -57, maxLat: 14, minLng: -82, maxLng: -33 } },
  { name: "Oceania", lat: -25, lng: 135, bounds: { minLat: -50, maxLat: 0, minLng: 110, maxLng: 180 } }
];

/* ============================================================
   STATE & PERSISTENCE
============================================================ */

function createDefaultState() {
  return {
    user: {
      name: "Your Space",
      username: "@username",
      bio: "Your identity. Your world. Your experiences.",
      avatar: "",
      followers: 128,
      following: 64
    },
    userPosts: [],
    savedIds: [],
    likedIds: [],
    commentsByPostId: {},
    conversations: [
      {
        id: "conv_demo_1",
        contactHandle: "@lagos_creator",
        contactName: "Lagos Studio",
        contactCity: "Lagos, Nigeria",
        messages: [
          { sender: "them", text: "Welcome to WORLDVIEW! Explore creators around the globe.", time: "Now" }
        ]
      }
    ],
    settings: {
      privacy: "Public",
      notifications: true,
      language: "English",
      theme: "Midnight Ocean",
      blocked: []
    }
  };
}

function loadState() {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      ...fallback,
      ...parsed,
      user: { ...fallback.user, ...(parsed.user || {}) },
      settings: { ...fallback.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return fallback;
  }
}

let appState = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (err) {
    console.warn("Could not persist state:", err);
  }
}

/* ============================================================
   POST GENERATION & GEO HELPERS
============================================================ */

function seededRandom(seed) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function normalizeLongitude(lng) {
  return (((lng + 180) % 360) + 360) % 360 - 180;
}

function distanceBetween(lat1, lng1, lat2, lng2) {
  const rad = v => (v * Math.PI) / 180;
  const a = rad(lat1);
  const b = rad(lat2);
  const d = rad(lng2 - lng1);
  const cosVal = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(d);
  return (Math.acos(Math.max(-1, Math.min(1, cosVal))) * 180) / Math.PI;
}

function generateDemoPosts() {
  const posts = [];
  let index = 0;
  const totalTarget = 2000;

  cities.forEach((city, cityIndex) => {
    const [cityName, country, centerLat, centerLng] = city;
    const rand = seededRandom(cityIndex + 721);
    const count = Math.floor(totalTarget / cities.length) + (cityIndex < totalTarget % cities.length ? 1 : 0);

    for (let i = 0; i < count && index < totalTarget; i++) {
      const content = contentTypes[Math.floor(rand() * contentTypes.length)];
      const angle = rand() * Math.PI * 2;
      const dist = 0.025 + Math.sqrt(rand()) * 0.32;

      const lat = Math.max(-84, Math.min(84, centerLat + Math.cos(angle) * dist));
      const lng = normalizeLongitude(
        centerLng + (Math.sin(angle) * dist) / Math.max(0.2, Math.cos((centerLat * Math.PI) / 180))
      );

      const handleSlug = cityName.toLowerCase().replace(/[^a-z0-9]+/g, "_");
      const creatorIndex = (i % 5) + 1;
      const handle = `@${handleSlug}_creator_${creatorIndex}`;

      posts.push({
        id: `WV-${String(index + 1).padStart(5, "0")}`,
        name: `${cityName} ${content.name} ${i + 1}`,
        type: content.type,
        category: content.category,
        city: cityName,
        country,
        lat,
        lng,
        image: content.image,
        video: content.video || "",
        mediaType: content.mediaType || "image",
        caption: `${content.name} captured in ${cityName}, ${country}. Tap through the creator gallery to explore more.`,
        creatorName: `${cityName} Studio ${creatorIndex}`,
        creatorHandle: handle,
        creatorBio: `Visual stories, ${content.category.toLowerCase()} & dispatches from ${cityName}, ${country}.`,
        isUserPost: false
      });

      index++;
    }
  });

  return posts;
}

let demoPosts = generateDemoPosts();
let allPosts = [];
let postById = new Map();

function rebuildPostIndex() {
  allPosts = [...appState.userPosts, ...demoPosts];
  postById = new Map(allPosts.map(p => [p.id, p]));
}
rebuildPostIndex();

/* ============================================================
   SCREEN NAVIGATION & GLOBE STATE RESTORATION
============================================================ */

const screens = {
  globe: $("globeScreen"),
  sky: $("skyViewScreen"),
  profile: $("profileScreen"),
  search: $("searchScreen"),
  messages: $("messagesScreen"),
  settings: $("settingsScreen")
};

let currentScreen = "globe";
let previousScreen = "globe";
let messageReturnTarget = { screen: "sky", creator: null };

let globeInstance = null;
let overlayLayer = null;
let prominentIds = new Set();
let savedGlobePov = { ...INITIAL_VIEW };
let layoutFrame = null;
let previewFrame = null;

function showScreen(name, options = {}) {
  if (!screens[name]) return;

  if (currentScreen !== name) {
    previousScreen = currentScreen;
  }

  // Save globe POV before leaving globe screen
  if (currentScreen === "globe" && globeInstance) {
    const pov = globeInstance.pointOfView();
    if (pov && Number.isFinite(pov.lat) && Number.isFinite(pov.lng) && Number.isFinite(pov.altitude)) {
      savedGlobePov = { lat: pov.lat, lng: pov.lng, altitude: pov.altitude };
    }
  }

  Object.entries(screens).forEach(([key, el]) => {
    if (el) el.hidden = key !== name;
  });

  currentScreen = name;

  $("navExplore")?.classList.toggle("active", name === "globe");
  $("navProfile")?.classList.toggle("active", name === "sky");

  if (name === "globe") {
    restoreGlobeView();
  } else if (name === "sky") {
    renderSkyView();
  } else if (name === "profile") {
    if (options.creator) {
      openCreatorProfile(options.creator, options.initialPostId || null);
    }
  } else if (name === "search") {
    renderSearchResults($("globalSearchInput")?.value || "");
  } else if (name === "messages") {
    renderConversations($("messagesSearchInput")?.value || "");
  } else if (name === "settings") {
    renderSettingsSummary();
  }
}

function restoreGlobeView() {
  const container = $("globeViz");
  if (!container) return;

  if (!globeInstance) {
    initGlobe();
  }

  requestAnimationFrame(() => {
    if (!globeInstance) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w && h) {
      globeInstance.width(w).height(h);
    }
    globeInstance.pointOfView(savedGlobePov, 0);
    updateDiscovery(true);
  });
}

/* ============================================================
   GLOBE INITIALIZATION & BILLBOARDS
============================================================ */

function initGlobe() {
  const container = $("globeViz");
  if (!container || typeof Globe !== "function") return;

  container.querySelector(".globe-loading")?.remove();

  globeInstance = Globe()(container)
    .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
    .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
    .backgroundImageUrl("https://unpkg.com/three-globe/example/img/night-sky.png")
    .showAtmosphere(true)
    .atmosphereColor("#38bdf8")
    .atmosphereAltitude(0.14);

  const controls = globeInstance.controls();
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.45;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;

  globeInstance.pointOfView(savedGlobePov, 0);
  createOverlayLayer();

  controls.addEventListener("change", () => {
    if (currentScreen !== "globe") return;
    if (!layoutFrame) {
      layoutFrame = requestAnimationFrame(() => {
        layoutFrame = null;
        updateDiscovery(false);
      });
    }
  });

  $("zoomIn")?.addEventListener("click", () => {
    if (!globeInstance) return;
    const pov = globeInstance.pointOfView();
    globeInstance.pointOfView({ ...pov, altitude: Math.max(0.35, pov.altitude * 0.72) }, 350);
  });

  $("zoomOut")?.addEventListener("click", () => {
    if (!globeInstance) return;
    const pov = globeInstance.pointOfView();
    globeInstance.pointOfView({ ...pov, altitude: Math.min(4.2, pov.altitude * 1.35) }, 350);
  });

  $("resetGlobe")?.addEventListener("click", () => {
    if (!globeInstance) return;
    savedGlobePov = { ...INITIAL_VIEW };
    globeInstance.pointOfView(savedGlobePov, 500);
  });

  updateDiscovery(true);
}

function createOverlayLayer() {
  const container = $("globeViz");
  if (!container) return null;
  let layer = $("worldview-discovery-layer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "worldview-discovery-layer";
    layer.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:20;";
    container.appendChild(layer);
  }
  overlayLayer = layer;
  return layer;
}

function selectWorldFeatured() {
  const selected = [];
  const used = new Set();

  for (const cont of continents) {
    const matches = allPosts.filter(
      p =>
        !used.has(p.id) &&
        p.lat >= cont.bounds.minLat &&
        p.lat <= cont.bounds.maxLat &&
        p.lng >= cont.bounds.minLng &&
        p.lng <= cont.bounds.maxLng
    );
    matches.sort(
      (a, b) =>
        distanceBetween(cont.lat, cont.lng, a.lat, a.lng) -
        distanceBetween(cont.lat, cont.lng, b.lat, b.lng)
    );
    const chosen = matches.find(p => p.video) || matches[0];
    if (chosen) {
      selected.push(chosen);
      used.add(chosen.id);
    }
  }
  return selected.slice(0, WORLD_FEATURED_LIMIT);
}

function getDiscoveryLevel(alt) {
  if (alt > WORLD_ALTITUDE) return "Worldwide view";
  if (alt > 1.75) return "Continental view";
  if (alt > 1.0) return "Regional view";
  return "Local discovery";
}

function updateDiscovery() {
  if (!globeInstance || !overlayLayer || currentScreen !== "globe") return;

  const pov = globeInstance.pointOfView();
  if (!pov) return;

  if ($("viewLabel")) {
    $("viewLabel").textContent = getDiscoveryLevel(pov.altitude);
  }

  overlayLayer.replaceChildren();
  prominentIds.clear();

  const isWorld = pov.altitude > WORLD_ALTITUDE;
  const featured = isWorld
    ? selectWorldFeatured()
    : allPosts
        .map(p => ({ post: p, d: distanceBetween(pov.lat, pov.lng, p.lat, p.lng) }))
        .filter(item => item.d <= Math.max(3, Math.min(45, pov.altitude * 6)))
        .sort((a, b) => a.d - b.d)
        .slice(0, LOCAL_DISPLAY_LIMIT)
        .map(item => item.post);

  featured.forEach(p => prominentIds.add(p.id));

  const w = $("globeViz").clientWidth || 600;
  const h = $("globeViz").clientHeight || 450;

  // Position prominent cards
  featured.forEach((post, idx) => {
    let x, y;
    if (isWorld) {
      const angle = (-90 + idx * (360 / Math.max(1, featured.length))) * (Math.PI / 180);
      const rx = Math.min(w * 0.35, w / 2 - 65);
      const ry = Math.min(h * 0.33, h / 2 - 55);
      x = w / 2 + Math.cos(angle) * rx;
      y = h / 2 + Math.sin(angle) * ry;
    } else {
      const coords = globeInstance.getScreenCoords(post.lat, post.lng, 0.02);
      if (!coords || !Number.isFinite(coords.x) || !Number.isFinite(coords.y)) return;
      x = coords.x;
      y = coords.y;
    }

    const card = buildGlobeCard(post, "prominent");
    card.style.width = "108px";
    card.style.height = "88px";
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    overlayLayer.appendChild(card);
  });

  // Position background previews
  if (!previewFrame) {
    previewFrame = requestAnimationFrame(() => {
      previewFrame = null;
      const placed = [];
      let count = 0;
      for (const post of allPosts) {
        if (count >= LOCAL_PREVIEW_LIMIT) break;
        if (prominentIds.has(post.id)) continue;
        if (distanceBetween(pov.lat, pov.lng, post.lat, post.lng) >= 89) continue;

        const coords = globeInstance.getScreenCoords(post.lat, post.lng, 0.012);
        if (!coords || !Number.isFinite(coords.x) || !Number.isFinite(coords.y)) continue;
        if (coords.x < 10 || coords.x > w - 10 || coords.y < 10 || coords.y > h - 10) continue;

        const cellKey = `${Math.floor(coords.x / PREVIEW_GRID_SIZE)}:${Math.floor(coords.y / PREVIEW_GRID_SIZE)}`;
        if (placed.some(pt => pt.key === cellKey || Math.hypot(pt.x - coords.x, pt.y - coords.y) < PREVIEW_MIN_SPACING)) {
          continue;
        }

        const prev = buildGlobeCard(post, "preview");
        prev.style.width = "32px";
        prev.style.height = "22px";
        prev.style.left = `${coords.x}px`;
        prev.style.top = `${coords.y}px`;
        overlayLayer.appendChild(prev);
        placed.push({ x: coords.x, y: coords.y, key: cellKey });
        count++;
      }
    });
  }
}

function buildGlobeCard(post, kind) {
  const el = document.createElement("div");
  el.className = "globe-business " + (kind === "preview" ? "background-preview" : "prominent-business");

  const card = document.createElement("div");
  card.className = "display-card";

  const img = document.createElement("img");
  img.src = post.image;
  img.alt = post.name;
  img.loading = "lazy";
  card.appendChild(img);

  if (kind !== "preview") {
    const cap = document.createElement("div");
    cap.className = "display-caption";
    const strong = document.createElement("strong");
    strong.textContent = post.name;
    const small = document.createElement("small");
    small.textContent = `${post.city}, ${post.country}`;
    cap.append(strong, small);
    card.appendChild(cap);

    const tag = document.createElement("span");
    tag.className = "display-tag";
    tag.textContent = post.video ? "VIDEO" : post.type;
    card.appendChild(tag);

    el.style.pointerEvents = "auto";
    el.addEventListener("click", e => {
      e.stopPropagation();
      // Open the creator's profile & gallery when tapping content on the globe
      const creator = getCreatorFromPost(post);
      showScreen("profile", { creator, initialPostId: post.id });
    });
  } else {
    el.style.pointerEvents = "none";
  }

  el.appendChild(card);
  return el;
}

/* ============================================================
   CREATOR PROFILE (OPENED FROM GLOBE OR SEARCH)
============================================================ */

let activeCreator = null;
let activeCreatorPosts = [];
let activeCreatorSelectedPost = null;

function getCreatorFromPost(post) {
  const handle = post.creatorHandle || `@${(post.city || "creator").toLowerCase().replace(/\W+/g, "_")}_studio`;
  const creatorPosts = allPosts.filter(p => p.creatorHandle === handle);
  return {
    name: post.creatorName || post.name,
    handle,
    bio: post.creatorBio || `Creator & storyteller in ${post.city}, ${post.country}.`,
    city: post.city,
    country: post.country,
    posts: creatorPosts.length ? creatorPosts : [post]
  };
}

function openCreatorProfile(creator, initialPostId = null) {
  activeCreator = creator;
  activeCreatorPosts = creator.posts || [];
  activeCreatorSelectedPost =
    activeCreatorPosts.find(p => p.id === initialPostId) || activeCreatorPosts[0] || null;

  if ($("profileTitle")) $("profileTitle").textContent = creator.name;
  if ($("profileName")) $("profileName").textContent = creator.name;
  if ($("profileHandle")) $("profileHandle").textContent = creator.handle;
  if ($("profileBio")) $("profileBio").textContent = creator.bio;
  if ($("profilePostCount")) $("profilePostCount").textContent = String(activeCreatorPosts.length);

  renderCreatorGallery();
}

function renderCreatorGallery() {
  const thumbBox = $("profileThumbnails");
  const viewerBox = $("profileMainViewer");
  if (!thumbBox || !viewerBox) return;

  thumbBox.replaceChildren();

  if (!activeCreatorPosts.length) {
    thumbBox.innerHTML = `<p class="profile-empty">No content to show.</p>`;
    return;
  }

  activeCreatorPosts.forEach((post, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "profile-thumb-item" + (activeCreatorSelectedPost?.id === post.id ? " active" : "");

    const img = document.createElement("img");
    img.src = post.image;
    img.alt = post.name;

    const textWrap = document.createElement("span");
    textWrap.innerHTML = `<strong>${escapeHtml(post.name)}</strong><br><small>${escapeHtml(post.city || "")}</small>`;

    btn.append(img, textWrap);
    btn.addEventListener("click", () => {
      activeCreatorSelectedPost = post;
      renderCreatorGallery();
      openMediaViewer(activeCreatorPosts, index, activeCreator);
    });
    thumbBox.appendChild(btn);
  });

  const selected = activeCreatorSelectedPost || activeCreatorPosts[0];
  const selectedIdx = Math.max(0, activeCreatorPosts.findIndex(p => p.id === selected.id));

  viewerBox.replaceChildren();
  const media = document.createElement(selected.video ? "video" : "img");
  media.className = "profile-main-media";
  media.src = selected.video || selected.image;
  if (selected.video) {
    media.poster = selected.image;
    media.controls = true;
  } else {
    media.alt = selected.name;
  }

  const title = document.createElement("h3");
  title.textContent = selected.name;

  const caption = document.createElement("p");
  caption.className = "wv-caption";
  caption.textContent = selected.caption || selected.description || "";

  const openFullBtn = document.createElement("button");
  openFullBtn.type = "button";
  openFullBtn.className = "wv-primary-btn";
  openFullBtn.textContent = "Open in Full Media Viewer";
  openFullBtn.addEventListener("click", () => openMediaViewer(activeCreatorPosts, selectedIdx, activeCreator));

  viewerBox.append(media, title, caption, openFullBtn);
}

$("profileBack")?.addEventListener("click", () => {
  showScreen(previousScreen === "profile" ? "globe" : previousScreen);
});

$("profileMessages")?.addEventListener("click", () => {
  if (!activeCreator) return;
  messageReturnTarget = { screen: "profile", creator: activeCreator };
  openConversationWithCreator(activeCreator);
});

$("profileSettings")?.addEventListener("click", () => {
  showScreen("settings");
});

/* ============================================================
   MEDIA VIEWER (PREV / NEXT, LIKE, COMMENT, SHARE, SAVE, CAPTION)
============================================================ */

let viewerList = [];
let viewerIndex = 0;
let viewerCreatorContext = null;

function openMediaViewer(posts, startIndex = 0, creator = null) {
  if (!Array.isArray(posts) || !posts.length) return;
  viewerList = posts;
  viewerIndex = Math.max(0, Math.min(startIndex, posts.length - 1));
  viewerCreatorContext = creator;

  const modal = $("mediaViewerModal");
  if (modal) modal.hidden = false;
  renderViewerPost();
}

function closeMediaViewer() {
  const modal = $("mediaViewerModal");
  const vid = modal?.querySelector("video");
  if (vid) vid.pause();
  if (modal) modal.hidden = true;
}

function renderViewerPost() {
  const post = viewerList[viewerIndex];
  if (!post) return;

  const creator = viewerCreatorContext || getCreatorFromPost(post);
  if ($("viewerCreatorName")) $("viewerCreatorName").textContent = creator.name;
  if ($("viewerCounter")) $("viewerCounter").textContent = `${viewerIndex + 1} / ${viewerList.length}`;
  if ($("viewerTitle")) $("viewerTitle").textContent = post.name;
  if ($("viewerLocation")) $("viewerLocation").textContent = [post.city, post.country].filter(Boolean).join(", ");
  if ($("viewerCaption")) $("viewerCaption").textContent = post.caption || post.description || "";
  if ($("viewerStatusToast")) $("viewerStatusToast").textContent = "";

  const stage = $("viewerStage");
  if (stage) {
    stage.replaceChildren();
    if (post.video) {
      const video = document.createElement("video");
      video.src = post.video;
      video.poster = post.image;
      video.controls = true;
      video.playsInline = true;
      stage.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = post.image;
      img.alt = post.name;
      stage.appendChild(img);
    }
  }

  const isLiked = appState.likedIds.includes(post.id);
  const baseLikes = post.baseLikes || 12;
  const totalLikes = baseLikes + (isLiked ? 1 : 0);
  if ($("viewerLikeCount")) $("viewerLikeCount").textContent = String(totalLikes);
  $("viewerLikeBtn")?.classList.toggle("active-action", isLiked);

  const isSaved = appState.savedIds.includes(post.id);
  $("viewerSaveBtn")?.classList.toggle("active-action", isSaved);
  if ($("viewerSaveBtn")) $("viewerSaveBtn").textContent = isSaved ? "✓ Saved" : "🔖 Save";

  renderViewerComments(post.id);
}

function renderViewerComments(postId) {
  const comments = appState.commentsByPostId[postId] || [];
  if ($("viewerCommentCount")) $("viewerCommentCount").textContent = String(comments.length);

  const list = $("viewerCommentsList");
  if (!list) return;
  list.replaceChildren();

  if (!comments.length) {
    list.innerHTML = `<p style="color:var(--muted);font-size:13px;">No comments yet. Start the conversation.</p>`;
    return;
  }

  comments.forEach(c => {
    const item = document.createElement("div");
    item.className = "wv-comment-item";
    item.innerHTML = `<strong>${escapeHtml(c.author)}</strong>: ${escapeHtml(c.text)}`;
    list.appendChild(item);
  });
}

$("viewerPrevBtn")?.addEventListener("click", () => {
  if (!viewerList.length) return;
  viewerIndex = (viewerIndex - 1 + viewerList.length) % viewerList.length;
  renderViewerPost();
});

$("viewerNextBtn")?.addEventListener("click", () => {
  if (!viewerList.length) return;
  viewerIndex = (viewerIndex + 1) % viewerList.length;
  renderViewerPost();
});

$("viewerCloseBtn")?.addEventListener("click", closeMediaViewer);

$("viewerCreatorBtn")?.addEventListener("click", () => {
  const post = viewerList[viewerIndex];
  if (!post) return;
  closeMediaViewer();
  const creator = viewerCreatorContext || getCreatorFromPost(post);
  showScreen("profile", { creator, initialPostId: post.id });
});

$("viewerLikeBtn")?.addEventListener("click", () => {
  const post = viewerList[viewerIndex];
  if (!post) return;
  const idx = appState.likedIds.indexOf(post.id);
  if (idx >= 0) appState.likedIds.splice(idx, 1);
  else appState.likedIds.push(post.id);
  saveState();
  renderViewerPost();
});

$("viewerSaveBtn")?.addEventListener("click", () => {
  const post = viewerList[viewerIndex];
  if (!post) return;
  const idx = appState.savedIds.indexOf(post.id);
  if (idx >= 0) appState.savedIds.splice(idx, 1);
  else appState.savedIds.push(post.id);
  saveState();
  renderViewerPost();
  if (currentScreen === "sky") renderSkyView();
});

$("viewerShareBtn")?.addEventListener("click", async () => {
  const post = viewerList[viewerIndex];
  if (!post) return;
  const shareText = `${post.name} (${post.city}, ${post.country}) on WORLDVIEW`;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareText);
    }
    if ($("viewerStatusToast")) $("viewerStatusToast").textContent = "Link & caption copied to clipboard.";
  } catch {
    if ($("viewerStatusToast")) $("viewerStatusToast").textContent = `Shared: ${shareText}`;
  }
});

$("viewerCommentForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const post = viewerList[viewerIndex];
  const input = $("viewerCommentInput");
  if (!post || !input) return;
  const text = input.value.trim();
  if (!text) return;

  if (!appState.commentsByPostId[post.id]) {
    appState.commentsByPostId[post.id] = [];
  }
  appState.commentsByPostId[post.id].push({
    author: appState.user.name || "You",
    text
  });
  input.value = "";
  saveState();
  renderViewerComments(post.id);
});

/* ============================================================
   SKY VIEW & REAL UPLOAD-AND-PUBLISH FLOW
============================================================ */

let skyActiveTab = "posts";
let pendingPublishFileUrl = "";
let pendingPublishIsVideo = false;

function renderSkyView() {
  if ($("skyViewName")) $("skyViewName").textContent = appState.user.name;
  if ($("skyViewUsername")) $("skyViewUsername").textContent = appState.user.username;
  if ($("skyViewBio")) $("skyViewBio").textContent = appState.user.bio;
  if ($("skyViewPosts")) $("skyViewPosts").textContent = String(appState.userPosts.length);
  if ($("skyViewFollowers")) $("skyViewFollowers").textContent = String(appState.user.followers);
  if ($("skyViewFollowing")) $("skyViewFollowing").textContent = String(appState.user.following);

  renderAvatarContainer($("skyViewAvatar"), appState.user.avatar, "👤");

  $("skyViewMyPosts")?.classList.toggle("active-tab", skyActiveTab === "posts");
  $("skyViewSaved")?.classList.toggle("active-tab", skyActiveTab === "saved");

  const gallery = $("skyViewGallery");
  if (!gallery) return;
  gallery.replaceChildren();

  const items =
    skyActiveTab === "saved"
      ? appState.savedIds.map(id => postById.get(id)).filter(Boolean)
      : appState.userPosts;

  if ($("skyViewGalleryTitle")) {
    $("skyViewGalleryTitle").textContent = skyActiveTab === "saved" ? "Saved Content" : "Your World";
  }

  if (!items.length) {
    gallery.innerHTML = `<p>${
      skyActiveTab === "saved"
        ? "No saved posts yet. Save any post from the Media Viewer."
        : "Your published posts and experiences will appear here."
    }</p>`;
    return;
  }

  const grid = document.createElement("div");
  grid.className = "gallery-grid";

  items.forEach((post, idx) => {
    const card = document.createElement("div");
    card.className = "gallery-card";

    const img = document.createElement("img");
    img.src = post.image;
    img.alt = post.name;

    const body = document.createElement("div");
    body.className = "gallery-card-body";
    body.innerHTML = `<strong>${escapeHtml(post.name)}</strong><small>${escapeHtml(post.city || "")}</small>`;

    card.append(img, body);
    card.addEventListener("click", () => openMediaViewer(items, idx));
    grid.appendChild(card);
  });

  gallery.appendChild(grid);
}

$("skyViewBack")?.addEventListener("click", () => showScreen("globe"));
$("skyViewSettings")?.addEventListener("click", () => showScreen("settings"));
$("skyViewSettingsLink")?.addEventListener("click", () => showScreen("settings"));
$("skyViewMessages")?.addEventListener("click", () => {
  messageReturnTarget = { screen: "sky", creator: null };
  showScreen("messages");
});
$("skyViewEdit")?.addEventListener("click", openEditProfileModal);
$("skyViewMyPosts")?.addEventListener("click", () => {
  skyActiveTab = "posts";
  renderSkyView();
});
$("skyViewSaved")?.addEventListener("click", () => {
  skyActiveTab = "saved";
  renderSkyView();
});

$("skyViewPublish")?.addEventListener("click", () => {
  pendingPublishFileUrl = "";
  pendingPublishIsVideo = false;
  $("publishForm")?.reset();
  if ($("publishPreviewBox")) {
    $("publishPreviewBox").hidden = true;
    $("publishPreviewBox").replaceChildren();
  }
  if ($("publishModal")) $("publishModal").hidden = false;
});

$("closePublishModal")?.addEventListener("click", () => {
  if ($("publishModal")) $("publishModal").hidden = true;
});

$("publishFileInput")?.addEventListener("change", e => {
  const file = e.target.files?.[0];
  const box = $("publishPreviewBox");
  if (!file || !box) return;

  const reader = new FileReader();
  reader.onload = () => {
    pendingPublishFileUrl = String(reader.result || "");
    pendingPublishIsVideo = file.type.startsWith("video/");
    box.hidden = false;
    box.replaceChildren();
    if (pendingPublishIsVideo) {
      const vid = document.createElement("video");
      vid.src = pendingPublishFileUrl;
      vid.controls = true;
      vid.style.maxHeight = "180px";
      vid.style.width = "100%";
      box.appendChild(vid);
    } else {
      const img = document.createElement("img");
      img.src = pendingPublishFileUrl;
      img.alt = "Upload preview";
      img.style.maxHeight = "180px";
      img.style.width = "100%";
      img.style.objectFit = "cover";
      box.appendChild(img);
    }
  };
  reader.readAsDataURL(file);
});

$("publishForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const title = $("publishTitle")?.value.trim() || "Untitled Moment";
  const city = $("publishCity")?.value.trim() || "Abuja";
  const country = $("publishCountry")?.value.trim() || "Nigeria";
  const category = $("publishCategory")?.value.trim() || "Lifestyle";
  const caption = $("publishCaption")?.value.trim() || "";

  const matchedCity = cities.find(c => c[0].toLowerCase() === city.toLowerCase()) || cities[1];
  const fallbackImage = contentTypes[0].image;

  const newPost = {
    id: `USER-${Date.now()}`,
    name: title,
    type: pendingPublishIsVideo ? "VIDEO" : "POST",
    category,
    city,
    country,
    lat: matchedCity[2] + (Math.random() - 0.5) * 0.08,
    lng: matchedCity[3] + (Math.random() - 0.5) * 0.08,
    image: pendingPublishIsVideo ? fallbackImage : pendingPublishFileUrl || fallbackImage,
    video: pendingPublishIsVideo ? pendingPublishFileUrl : "",
    mediaType: pendingPublishIsVideo ? "video" : "image",
    caption,
    description: caption,
    creatorName: appState.user.name,
    creatorHandle: appState.user.username,
    creatorBio: appState.user.bio,
    isUserPost: true
  };

  appState.userPosts.unshift(newPost);
  rebuildPostIndex();
  saveState();

  if ($("publishModal")) $("publishModal").hidden = true;
  skyActiveTab = "posts";
  renderSkyView();
  if (globeInstance) updateDiscovery(true);
});

/* ============================================================
   SEARCH
============================================================ */

function renderSearchResults(query) {
  const box = $("globalSearchResults");
  if (!box) return;
  box.replaceChildren();

  const q = query.trim().toLowerCase();
  if (!q) {
    box.innerHTML = `<p>Type a city, creator, or category to explore.</p>`;
    return;
  }

  const matches = allPosts
    .filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.creatorName || "").toLowerCase().includes(q)
    )
    .slice(0, 20);

  if (!matches.length) {
    box.innerHTML = `<p>No matching creators or places found for "${escapeHtml(q)}".</p>`;
    return;
  }

  matches.forEach(post => {
    const row = document.createElement("div");
    row.className = "search-result-card";
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(post.name)}</strong><br>
        <small>${escapeHtml(post.city)}, ${escapeHtml(post.country)} · ${escapeHtml(post.creatorName || "")}</small>
      </div>
      <span>›</span>
    `;
    row.addEventListener("click", () => {
      const creator = getCreatorFromPost(post);
      showScreen("profile", { creator, initialPostId: post.id });
    });
    box.appendChild(row);
  });
}

$("searchBack")?.addEventListener("click", () => showScreen("globe"));
$("globalSearchInput")?.addEventListener("input", e => renderSearchResults(e.target.value));
$("navSearchInput")?.addEventListener("focus", () => {
  showScreen("search");
  requestAnimationFrame(() => $("globalSearchInput")?.focus());
});
$("navSearchInput")?.addEventListener("input", e => {
  if (currentScreen !== "search") showScreen("search");
  if ($("globalSearchInput")) $("globalSearchInput").value = e.target.value;
  renderSearchResults(e.target.value);
});

/* ============================================================
   MESSAGES (DOUBLE-SEND GUARD & RETURN TO PROFILE/SCREEN)
============================================================ */

let activeConversationId = null;
let isSendingMessage = false;

function renderConversations(filterText = "") {
  const listEl = $("conversationsList");
  if (!listEl) return;
  listEl.replaceChildren();

  const q = filterText.trim().toLowerCase();
  const filtered = appState.conversations.filter(
    c => !q || c.contactName.toLowerCase().includes(q) || c.contactHandle.toLowerCase().includes(q)
  );

  if (!filtered.length) {
    listEl.innerHTML = `<div class="messages-empty"><h3>No conversations</h3><p>Start a new message from any creator profile or the ＋ button.</p></div>`;
    return;
  }

  filtered.forEach(conv => {
    const lastMsg = conv.messages[conv.messages.length - 1];
    const row = document.createElement("div");
    row.className = "conversation-row";
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(conv.contactName)}</strong> <small>${escapeHtml(conv.contactHandle)}</small><br>
        <small style="color:var(--muted)">${escapeHtml(lastMsg ? lastMsg.text : "No messages yet")}</small>
      </div>
      <span>›</span>
    `;
    row.addEventListener("click", () => openConversationById(conv.id));
    listEl.appendChild(row);
  });
}

function openConversationWithCreator(creator) {
  let conv = appState.conversations.find(c => c.contactHandle === creator.handle);
  if (!conv) {
    conv = {
      id: `conv_${Date.now()}`,
      contactHandle: creator.handle,
      contactName: creator.name,
      contactCity: [creator.city, creator.country].filter(Boolean).join(", "),
      messages: []
    };
    appState.conversations.unshift(conv);
    saveState();
  }
  showScreen("messages");
  openConversationById(conv.id);
}

function openConversationById(id) {
  const conv = appState.conversations.find(c => c.id === id);
  if (!conv) return;
  activeConversationId = conv.id;

  if ($("messagesListView")) $("messagesListView").hidden = true;
  if ($("newMessageView")) $("newMessageView").hidden = true;
  if ($("activeChatView")) $("activeChatView").hidden = false;

  if ($("chatContactName")) $("chatContactName").textContent = conv.contactName;
  if ($("chatContactStatus")) $("chatContactStatus").textContent = conv.contactCity || "WORLDVIEW";

  renderChatThread(conv);
}

function renderChatThread(conv) {
  const box = $("chatMessages");
  if (!box) return;
  box.replaceChildren();

  if (!conv.messages.length) {
    box.innerHTML = `<p class="chat-start-note">Your conversation starts here.</p>`;
    return;
  }

  conv.messages.forEach(m => {
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble" + (m.sender === "me" ? " me" : "");
    bubble.textContent = m.text;
    box.appendChild(bubble);
  });
  box.scrollTop = box.scrollHeight;
}

$("messagesBack")?.addEventListener("click", () => {
  if (messageReturnTarget.screen === "profile" && messageReturnTarget.creator) {
    showScreen("profile", { creator: messageReturnTarget.creator });
  } else {
    showScreen("globe");
  }
});

$("chatBackToList")?.addEventListener("click", () => {
  activeConversationId = null;
  if ($("activeChatView")) $("activeChatView").hidden = true;
  if ($("messagesListView")) $("messagesListView").hidden = false;
  renderConversations($("messagesSearchInput")?.value || "");
});

$("messagesSearchInput")?.addEventListener("input", e => renderConversations(e.target.value));

$("newMessageButton")?.addEventListener("click", () => {
  if ($("messagesListView")) $("messagesListView").hidden = true;
  if ($("activeChatView")) $("activeChatView").hidden = true;
  if ($("newMessageView")) $("newMessageView").hidden = false;
  renderNewMessageCandidates("");
});

$("newMessageBack")?.addEventListener("click", () => {
  if ($("newMessageView")) $("newMessageView").hidden = true;
  if ($("messagesListView")) $("messagesListView").hidden = false;
});

$("newMessageSearch")?.addEventListener("input", e => renderNewMessageCandidates(e.target.value));

function renderNewMessageCandidates(query) {
  const box = $("newMessageResults");
  if (!box) return;
  box.replaceChildren();

  const q = query.trim().toLowerCase();
  const seen = new Set();
  const creators = [];

  for (const post of allPosts) {
    if (seen.has(post.creatorHandle)) continue;
    seen.add(post.creatorHandle);
    const c = getCreatorFromPost(post);
    if (!q || c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q)) {
      creators.push(c);
    }
    if (creators.length >= 12) break;
  }

  creators.forEach(c => {
    const row = document.createElement("div");
    row.className = "search-result-card";
    row.innerHTML = `<div><strong>${escapeHtml(c.name)}</strong><br><small>${escapeHtml(c.handle)}</small></div><span>Message</span>`;
    row.addEventListener("click", () => {
      if ($("newMessageView")) $("newMessageView").hidden = true;
      openConversationWithCreator(c);
    });
    box.appendChild(row);
  });
}

// Double-send protection on message submission
$("messageForm")?.addEventListener("submit", e => {
  e.preventDefault();
  if (isSendingMessage) return;

  const input = $("messageInput");
  const sendBtn = $("sendMessageButton");
  if (!input || !activeConversationId) return;

  const text = input.value.trim();
  if (!text) return;

  const conv = appState.conversations.find(c => c.id === activeConversationId);
  if (!conv) return;

  isSendingMessage = true;
  if (sendBtn) sendBtn.disabled = true;

  conv.messages.push({ sender: "me", text, time: "Just now" });
  input.value = "";
  saveState();
  renderChatThread(conv);

  setTimeout(() => {
    isSendingMessage = false;
    if (sendBtn) sendBtn.disabled = false;
  }, 250);
});

/* ============================================================
   SETTINGS, PROFILE EDITING & AVATAR SELECTION
============================================================ */

let pendingAvatarDataUrl = "";

function renderSettingsSummary() {
  if ($("settingsProfileName")) $("settingsProfileName").textContent = appState.user.name;
  if ($("settingsProfileUsername")) $("settingsProfileUsername").textContent = appState.user.username;
  renderAvatarContainer($("settingsAvatar"), appState.user.avatar, "👤");
  if ($("settingsDetailView")) $("settingsDetailView").hidden = true;
}

function openEditProfileModal() {
  pendingAvatarDataUrl = appState.user.avatar || "";
  if ($("editNameInput")) $("editNameInput").value = appState.user.name;
  if ($("editUsernameInput")) $("editUsernameInput").value = appState.user.username;
  if ($("editBioInput")) $("editBioInput").value = appState.user.bio;
  renderAvatarContainer($("editAvatarPreview"), pendingAvatarDataUrl, "👤");
  if ($("editProfileModal")) $("editProfileModal").hidden = false;
}

$("closeEditProfileModal")?.addEventListener("click", () => {
  if ($("editProfileModal")) $("editProfileModal").hidden = true;
});

$("editAvatarFileInput")?.addEventListener("change", e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    pendingAvatarDataUrl = String(reader.result || "");
    renderAvatarContainer($("editAvatarPreview"), pendingAvatarDataUrl, "👤");
  };
  reader.readAsDataURL(file);
});

$("editProfileForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const name = $("editNameInput")?.value.trim();
  let username = $("editUsernameInput")?.value.trim();
  const bio = $("editBioInput")?.value.trim() || "";

  if (!name) return;
  if (!username) username = "@username";
  if (!username.startsWith("@")) username = "@" + username;

  appState.user.name = name;
  appState.user.username = username;
  appState.user.bio = bio;
  appState.user.avatar = pendingAvatarDataUrl;

  saveState();
  if ($("editProfileModal")) $("editProfileModal").hidden = true;
  renderSkyView();
  renderSettingsSummary();
});

document.querySelectorAll(".settings-item[data-setting]").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-setting");
    if (key === "edit-profile") {
      openEditProfileModal();
      return;
    }
    openSettingDetail(key, btn.querySelector("strong")?.textContent || "Setting");
  });
});

function openSettingDetail(key, label) {
  const detailView = $("settingsDetailView");
  const contentEl = $("settingsDetailContent");
  if (!detailView || !contentEl) return;

  detailView.hidden = false;
  if ($("settingsDetailTitle")) $("settingsDetailTitle").textContent = label;
  contentEl.replaceChildren();

  if (key === "privacy") {
    const select = document.createElement("select");
    select.style.cssText = "width:100%;padding:10px;border-radius:10px;background:#08172c;color:#fff;";
    ["Public", "Followers Only", "Private"].forEach(optVal => {
      const opt = document.createElement("option");
      opt.value = optVal;
      opt.textContent = optVal;
      opt.selected = appState.settings.privacy === optVal;
      select.appendChild(opt);
    });
    select.addEventListener("change", () => {
      appState.settings.privacy = select.value;
      saveState();
    });
    contentEl.appendChild(select);
  } else if (key === "notifications") {
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = `Alerts: ${appState.settings.notifications ? "Enabled (Tap to mute)" : "Muted (Tap to enable)"}`;
    toggleBtn.addEventListener("click", () => {
      appState.settings.notifications = !appState.settings.notifications;
      saveState();
      openSettingDetail(key, label);
    });
    contentEl.appendChild(toggleBtn);
  } else {
    const info = document.createElement("p");
    info.textContent = `${label} is configured for ${appState.user.username} (${appState.settings.privacy} visibility).`;
    contentEl.appendChild(info);
  }
}

$("settingsDetailBack")?.addEventListener("click", () => {
  if ($("settingsDetailView")) $("settingsDetailView").hidden = true;
});

$("settingsBack")?.addEventListener("click", () => {
  showScreen(previousScreen === "settings" ? "sky" : previousScreen);
});

$("logoutButton")?.addEventListener("click", () => {
  appState = createDefaultState();
  saveState();
  rebuildPostIndex();
  renderSkyView();
  renderSettingsSummary();
  showScreen("globe");
});

/* ============================================================
   BOTTOM NAV & UTILITIES
============================================================ */

$("navExplore")?.addEventListener("click", () => showScreen("globe"));
$("navProfile")?.addEventListener("click", () => showScreen("sky"));

function renderAvatarContainer(el, src, fallbackEmoji) {
  if (!el) return;
  el.replaceChildren();
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Avatar";
    el.appendChild(img);
  } else {
    el.textContent = fallbackEmoji;
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

window.addEventListener("resize", () => {
  if (currentScreen === "globe" && globeInstance) {
    const c = $("globeViz");
    if (c && c.clientWidth && c.clientHeight) {
      globeInstance.width(c.clientWidth).height(c.clientHeight);
      updateDiscovery(true);
    }
  }
});

window.addEventListener("DOMContentLoaded", () => {
  showScreen("globe");
  initGlobe();
});