"use strict";

const $ = id => document.getElementById(id);
const STORAGE_KEY = "worldview_app_state_v2";

const INITIAL_VIEW = { lat: 18, lng: 10, altitude: 3.35 };
const WORLD_ALTITUDE = 2.8;
const WORLD_FEATURED_COUNT = 7;
const LOCAL_DISPLAY_COUNT = 7;
const LOCAL_PREVIEW_COUNT = 45;

const SAMPLE_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

const CONTINENTS = [
  { name: "Africa", lat: 2, lng: 20, bounds: { minLat: -36, maxLat: 38, minLng: -20, maxLng: 52 } },
  { name: "Antarctica", lat: -78, lng: 20, bounds: { minLat: -90, maxLat: -60, minLng: -180, maxLng: 180 } },
  { name: "Asia", lat: 34, lng: 95, bounds: { minLat: -12, maxLat: 82, minLng: 45, maxLng: 180 } },
  { name: "Europe", lat: 50, lng: 15, bounds: { minLat: 35, maxLat: 72, minLng: -12, maxLng: 45 } },
  { name: "North America", lat: 39, lng: -100, bounds: { minLat: 7, maxLat: 85, minLng: -170, maxLng: -50 } },
  { name: "South America", lat: -18, lng: -58, bounds: { minLat: -57, maxLat: 14, minLng: -82, maxLng: -33 } },
  { name: "Oceania", lat: -25, lng: 135, bounds: { minLat: -50, maxLat: 0, minLng: 110, maxLng: 180 } }
];

const CITIES = [
  ["Lagos", "Nigeria", "Africa", 6.5244, 3.3792],
  ["Abuja", "Nigeria", "Africa", 9.0765, 7.3986],
  ["Port Harcourt", "Nigeria", "Africa", 4.8156, 7.0498],
  ["Accra", "Ghana", "Africa", 5.6037, -0.187],
  ["Nairobi", "Kenya", "Africa", -1.2921, 36.8219],
  ["Cape Town", "South Africa", "Africa", -33.9249, 18.4241],
  ["Cairo", "Egypt", "Africa", 30.0444, 31.2357],
  ["London", "United Kingdom", "Europe", 51.5072, -0.1276],
  ["Paris", "France", "Europe", 48.8566, 2.3522],
  ["Berlin", "Germany", "Europe", 52.52, 13.405],
  ["Madrid", "Spain", "Europe", 40.4168, -3.7038],
  ["Dubai", "United Arab Emirates", "Asia", 25.2048, 55.2708],
  ["Mumbai", "India", "Asia", 19.076, 72.8777],
  ["Singapore", "Singapore", "Asia", 1.3521, 103.8198],
  ["Tokyo", "Japan", "Asia", 35.6762, 139.6503],
  ["Seoul", "South Korea", "Asia", 37.5665, 126.978],
  ["Sydney", "Australia", "Oceania", -33.8688, 151.2093],
  ["Auckland", "New Zealand", "Oceania", -36.8509, 174.7645],
  ["New York", "United States", "North America", 40.7128, -74.006],
  ["Los Angeles", "United States", "North America", 34.0522, -118.2437],
  ["Toronto", "Canada", "North America", 43.6532, -79.3832],
  ["São Paulo", "Brazil", "South America", -23.5505, -46.6333],
  ["Buenos Aires", "Argentina", "South America", -34.6037, -58.3816]
];

const MEDIA_ITEMS = [
  { type: "SHOP", category: "Fashion", name: "Fashion Showcase", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900" },
  { type: "SHOP", category: "Footwear", name: "Footwear Drop", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900" },
  { type: "SHOP", category: "Technology", name: "Tech Showcase", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900" },
  { type: "SHOP", category: "Food", name: "Local Dining", image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900" },
  { type: "OFFICE", category: "Creative", name: "Creative Studio", image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900" },
  { type: "OFFICE", category: "Travel", name: "Travel Dispatch", image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900" },
  { type: "VIDEO", category: "Nature", name: "Nature Reel", image: "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900", video: SAMPLE_VIDEO },
  { type: "VIDEO", category: "Ocean", name: "Coast Reel", image: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900", video: SAMPLE_VIDEO }
];

function createDefaultState() {
  return {
    user: {
      name: "Your Space",
      username: "@username",
      bio: "Your identity. Your world. Your experiences.",
      avatar: "",
      followers: 120,
      following: 54
    },
    userPosts: [],
    savedIds: [],
    likedIds: [],
    commentsByPostId: {},
    conversations: [
      {
        id: "conv_welcome",
        handle: "@lagos_creator_1",
        name: "Lagos Studio 1",
        city: "Lagos, Nigeria",
        messages: [
          { sender: "them", text: "Welcome to WORLDVIEW!", time: "Now" }
        ]
      }
    ],
    settings: {
      privacy: "Public",
      notifications: true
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

let state = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("State save error:", err);
  }
}

function seededRandom(seed) {
  let n = seed;
  return () => {
    n = (n * 9301 + 49297) % 233280;
    return n / 233280;
  };
}

function normalizeLng(lng) {
  return (((lng + 180) % 360) + 360) % 360 - 180;
}

function distanceDeg(lat1, lng1, lat2, lng2) {
  const r = d => (d * Math.PI) / 180;
  const a = r(lat1);
  const b = r(lat2);
  const delta = r(lng2 - lng1);
  const c = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(delta);
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
}

function generateDemoPosts() {
  const list = [];
  let idNum = 1;

  CITIES.forEach((cityRow, cIdx) => {
    const [cityName, country, continent, centerLat, centerLng] = cityRow;
    const rand = seededRandom(cIdx + 901);
    for (let i = 0; i < 12; i++) {
      const m = MEDIA_ITEMS[Math.floor(rand() * MEDIA_ITEMS.length)];
      const angle = rand() * Math.PI * 2;
      const dist = 0.03 + Math.sqrt(rand()) * 0.25;
      const lat = Math.max(-82, Math.min(82, centerLat + Math.cos(angle) * dist));
      const lng = normalizeLng(centerLng + (Math.sin(angle) * dist) / Math.max(0.25, Math.cos((centerLat * Math.PI) / 180)));
      const creatorSlot = (i % 3) + 1;
      const handle = `@${cityName.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_creator_${creatorSlot}`;

      list.push({
        id: `WV-${String(idNum++).padStart(4, "0")}`,
        name: `${cityName} ${m.name} ${i + 1}`,
        type: m.type,
        category: m.category,
        continent,
        city: cityName,
        country,
        lat,
        lng,
        image: m.image,
        video: m.video || "",
        caption: `${m.name} in ${cityName}, ${country} (${continent}).`,
        creatorName: `${cityName} Studio ${creatorSlot}`,
        creatorHandle: handle,
        creatorBio: `Creator sharing visual moments from ${cityName}, ${country}.`
      });
    }
  });

  // Add an Antarctica featured post so all 7 continents have real posts
  list.push({
    id: "WV-ANTARCTICA-01",
    name: "Polar Research Station 1",
    type: "OFFICE",
    category: "Expedition",
    continent: "Antarctica",
    city: "McMurdo",
    country: "Antarctica",
    lat: -77.8419,
    lng: 166.6863,
    image: "https://images.unsplash.com/photo-1517783999520-f068d7431a60?w=900",
    video: "",
    caption: "Expedition dispatch from Antarctica.",
    creatorName: "Antarctica Dispatch",
    creatorHandle: "@antarctica_creator_1",
    creatorBio: "Field notes and photography from Antarctica."
  });

  return list;
}

const demoPosts = generateDemoPosts();
let allPosts = [];
let postMap = new Map();

function syncPosts() {
  allPosts = [...state.userPosts, ...demoPosts];
  postMap = new Map(allPosts.map(p => [p.id, p]));
}
syncPosts();

/* ============================================================
   SCREEN NAVIGATION
============================================================ */

const screenEls = {
  globe: $("globeScreen"),
  sky: $("skyViewScreen"),
  profile: $("profileScreen"),
  search: $("searchScreen"),
  messages: $("messagesScreen"),
  settings: $("settingsScreen")
};

let activeScreen = "globe";
let lastScreen = "globe";
let messageBackTarget = { screen: "sky", creator: null };

let globe = null;
let globeOverlay = null;
let savedPov = { ...INITIAL_VIEW };
let rafId = null;

function openScreen(target, payload = {}) {
  if (!screenEls[target]) return;

  if (activeScreen === "globe" && globe) {
    const pov = globe.pointOfView();
    if (pov && Number.isFinite(pov.lat) && Number.isFinite(pov.lng) && Number.isFinite(pov.altitude)) {
      savedPov = { lat: pov.lat, lng: pov.lng, altitude: pov.altitude };
    }
  }

  if (activeScreen !== target) {
    lastScreen = activeScreen;
  }

  Object.entries(screenEls).forEach(([name, el]) => {
    el.hidden = name !== target;
  });

  activeScreen = target;
  $("navExplore")?.classList.toggle("active", target === "globe");
  $("navProfile")?.classList.toggle("active", target === "sky");

  if (target === "globe") {
    ensureGlobe();
    requestAnimationFrame(() => {
      if (!globe) return;
      const box = $("globeViz");
      if (box && box.clientWidth && box.clientHeight) {
        globe.width(box.clientWidth).height(box.clientHeight);
      }
      globe.pointOfView(savedPov, 0);
      renderGlobeCards();
    });
  } else if (target === "sky") {
    renderSkyView();
  } else if (target === "profile") {
    if (payload.creator) {
      loadCreatorProfile(payload.creator, payload.postId || null);
    }
  } else if (target === "search") {
    renderSearch($("globalSearchInput")?.value || "");
  } else if (target === "messages") {
    renderConversations($("messagesSearchInput")?.value || "");
  } else if (target === "settings") {
    renderSettings();
  }
}

/* ============================================================
   GLOBE + 7 CONTINENT LABELED CARDS
============================================================ */

function ensureGlobe() {
  const container = $("globeViz");
  if (!container || typeof Globe !== "function") return;

  if (!globe) {
    container.querySelector(".globe-loading")?.remove();
    globe = Globe()(container)
      .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
      .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
      .backgroundImageUrl("https://unpkg.com/three-globe/example/img/night-sky.png")
      .showAtmosphere(true)
      .atmosphereColor("#38bdf8")
      .atmosphereAltitude(0.14);

    const ctrl = globe.controls();
    ctrl.autoRotate = true;
    ctrl.autoRotateSpeed = 0.4;
    ctrl.enableDamping = true;
    ctrl.dampingFactor = 0.08;
    globe.pointOfView(savedPov, 0);

    globeOverlay = document.createElement("div");
    globeOverlay.id = "wv-globe-overlay";
    globeOverlay.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:20;";
    container.appendChild(globeOverlay);

    ctrl.addEventListener("change", () => {
      if (activeScreen !== "globe" || rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        renderGlobeCards();
      });
    });

    $("zoomIn")?.addEventListener("click", () => {
      if (!globe) return;
      const p = globe.pointOfView();
      globe.pointOfView({ ...p, altitude: Math.max(0.35, p.altitude * 0.72) }, 350);
    });

    $("zoomOut")?.addEventListener("click", () => {
      if (!globe) return;
      const p = globe.pointOfView();
      globe.pointOfView({ ...p, altitude: Math.min(4.2, p.altitude * 1.35) }, 350);
    });

    $("resetGlobe")?.addEventListener("click", () => {
      if (!globe) return;
      savedPov = { ...INITIAL_VIEW };
      globe.pointOfView(savedPov, 500);
    });
  }

  renderGlobeCards();
}

function getSevenContinentCards() {
  const picks = [];
  const used = new Set();

  CONTINENTS.forEach(cont => {
    const matches = allPosts.filter(
      p =>
        !used.has(p.id) &&
        (p.continent === cont.name ||
          (p.lat >= cont.bounds.minLat &&
            p.lat <= cont.bounds.maxLat &&
            p.lng >= cont.bounds.minLng &&
            p.lng <= cont.bounds.maxLng))
    );

    matches.sort(
      (a, b) => distanceDeg(cont.lat, cont.lng, a.lat, a.lng) - distanceDeg(cont.lat, cont.lng, b.lat, b.lng)
    );

    const chosen = matches[0];
    if (chosen) {
      used.add(chosen.id);
      picks.push({ ...chosen, continentLabel: cont.name });
    }
  });

  return picks.slice(0, WORLD_FEATURED_COUNT);
}

function renderGlobeCards() {
  if (!globe || !globeOverlay || activeScreen !== "globe") return;
  const pov = globe.pointOfView();
  if (!pov) return;

  const isWorld = pov.altitude > WORLD_ALTITUDE;
  if ($("viewLabel")) {
    $("viewLabel").textContent = isWorld ? "Worldwide view (7 Continents)" : "Local discovery";
  }

  globeOverlay.replaceChildren();
  const box = $("globeViz");
  const w = box.clientWidth || 600;
  const h = box.clientHeight || 450;

  const prominent = isWorld
    ? getSevenContinentCards()
    : allPosts
        .map(p => ({ p, d: distanceDeg(pov.lat, pov.lng, p.lat, p.lng) }))
        .filter(item => item.d <= Math.max(3, Math.min(45, pov.altitude * 6)))
        .sort((a, b) => a.d - b.d)
        .slice(0, LOCAL_DISPLAY_COUNT)
        .map(item => ({ ...item.p, continentLabel: item.p.continent || "World" }));

  const prominentIds = new Set(prominent.map(p => p.id));

  prominent.forEach((post, index) => {
    let x;
    let y;
    if (isWorld) {
      const angle = (-90 + index * (360 / Math.max(1, prominent.length))) * (Math.PI / 180);
      const rx = Math.min(w * 0.35, w / 2 - 64);
      const ry = Math.min(h * 0.33, h / 2 - 58);
      x = w / 2 + Math.cos(angle) * rx;
      y = h / 2 + Math.sin(angle) * ry;
    } else {
      const coords = globe.getScreenCoords(post.lat, post.lng, 0.02);
      if (!coords || !Number.isFinite(coords.x) || !Number.isFinite(coords.y)) return;
      x = coords.x;
      y = coords.y;
    }

    const el = createCardNode(post, "prominent");
    el.style.width = "112px";
    el.style.height = "96px";
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    globeOverlay.appendChild(el);
  });

  // Background previews
  const placed = [];
  let previewCount = 0;
  for (const post of allPosts) {
    if (previewCount >= LOCAL_PREVIEW_COUNT) break;
    if (prominentIds.has(post.id)) continue;
    if (distanceDeg(pov.lat, pov.lng, post.lat, post.lng) >= 89) continue;

    const coords = globe.getScreenCoords(post.lat, post.lng, 0.012);
    if (!coords || !Number.isFinite(coords.x) || !Number.isFinite(coords.y)) continue;
    if (coords.x < 10 || coords.x > w - 10 || coords.y < 10 || coords.y > h - 10) continue;
    if (placed.some(pt => Math.hypot(pt.x - coords.x, pt.y - coords.y) < 30)) continue;

    const prev = createCardNode(post, "preview");
    prev.style.width = "30px";
    prev.style.height = "20px";
    prev.style.left = `${coords.x}px`;
    prev.style.top = `${coords.y}px`;
    globeOverlay.appendChild(prev);
    placed.push({ x: coords.x, y: coords.y });
    previewCount++;
  }
}

function createCardNode(post, kind) {
  const wrap = document.createElement("div");
  wrap.className = "globe-card-wrap " + (kind === "preview" ? "preview-card" : "prominent-card");

  const card = document.createElement("div");
  card.className = "globe-card";

  if (kind !== "preview") {
    const badge = document.createElement("div");
    badge.className = "globe-continent-badge";
    badge.textContent = post.continentLabel || post.continent || "World";
    card.appendChild(badge);
  }

  const img = document.createElement("img");
  img.src = post.image;
  img.alt = post.name;
  img.loading = "lazy";
  card.appendChild(img);

  if (kind !== "preview") {
    const meta = document.createElement("div");
    meta.className = "globe-card-meta";
    const strong = document.createElement("strong");
    strong.textContent = post.name;
    const small = document.createElement("small");
    small.textContent = `${post.city}, ${post.country}`;
    meta.append(strong, small);
    card.appendChild(meta);

    wrap.style.pointerEvents = "auto";
    wrap.addEventListener("click", e => {
      e.stopPropagation();
      const creator = buildCreatorFromPost(post);
      openScreen("profile", { creator, postId: post.id });
    });
  } else {
    wrap.style.pointerEvents = "none";
  }

  wrap.appendChild(card);
  return wrap;
}

/* ============================================================
   CREATOR PROFILE
============================================================ */

let currentCreator = null;
let currentCreatorPosts = [];
let currentCreatorSelected = null;

function buildCreatorFromPost(post) {
  const handle = post.creatorHandle || "@creator_1";
  const posts = allPosts.filter(p => p.creatorHandle === handle);
  return {
    name: post.creatorName || "Creator",
    handle,
    bio: post.creatorBio || `Creator from ${post.city}, ${post.country}.`,
    city: post.city,
    country: post.country,
    posts: posts.length ? posts : [post]
  };
}

function loadCreatorProfile(creator, selectedPostId = null) {
  currentCreator = creator;
  currentCreatorPosts = creator.posts || [];
  currentCreatorSelected =
    currentCreatorPosts.find(p => p.id === selectedPostId) || currentCreatorPosts[0] || null;

  if ($("profileTitle")) $("profileTitle").textContent = creator.name;
  if ($("profileName")) $("profileName").textContent = creator.name;
  if ($("profileHandle")) $("profileHandle").textContent = creator.handle;
  if ($("profileBio")) $("profileBio").textContent = creator.bio;
  if ($("profilePostCount")) $("profilePostCount").textContent = String(currentCreatorPosts.length);

  renderCreatorProfileGallery();
}

function renderCreatorProfileGallery() {
  const rack = $("profileThumbnails");
  const main = $("profileMainViewer");
  if (!rack || !main) return;

  rack.replaceChildren();
  main.replaceChildren();

  if (!currentCreatorPosts.length) {
    rack.innerHTML = `<p class="small-meta">No posts available.</p>`;
    main.innerHTML = `<p class="small-meta">Select a post to view.</p>`;
    return;
  }

  currentCreatorPosts.forEach((post, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "thumb-btn" + (currentCreatorSelected?.id === post.id ? " active" : "");

    const img = document.createElement("img");
    img.src = post.image;
    img.alt = post.name;

    const info = document.createElement("span");
    info.className = "thumb-text";
    info.innerHTML = `<strong>${escapeHtml(post.name)}</strong><small>${escapeHtml(post.continent || "")}</small>`;

    btn.append(img, info);
    btn.addEventListener("click", () => {
      currentCreatorSelected = post;
      renderCreatorProfileGallery();
      openViewer(currentCreatorPosts, idx, currentCreator);
    });
    rack.appendChild(btn);
  });

  const active = currentCreatorSelected || currentCreatorPosts[0];
  const activeIdx = Math.max(0, currentCreatorPosts.findIndex(p => p.id === active.id));

  const media = document.createElement(active.video ? "video" : "img");
  media.className = "profile-main-media";
  media.src = active.video || active.image;
  if (active.video) {
    media.poster = active.image;
    media.controls = true;
  } else {
    media.alt = active.name;
  }

  const heading = document.createElement("h3");
  heading.textContent = active.name;

  const cap = document.createElement("p");
  cap.className = "viewer-caption";
  cap.textContent = active.caption || "";

  const openBtn = document.createElement("button");
  openBtn.type = "button";
  openBtn.className = "primary-btn";
  openBtn.textContent = "Open Full Media Viewer";
  openBtn.addEventListener("click", () => openViewer(currentCreatorPosts, activeIdx, currentCreator));

  main.append(media, heading, cap, openBtn);
}

$("profileBack")?.addEventListener("click", () => {
  openScreen(lastScreen === "profile" ? "globe" : lastScreen);
});

$("profileMessages")?.addEventListener("click", () => {
  if (!currentCreator) return;
  messageBackTarget = { screen: "profile", creator: currentCreator };
  openChatWithCreator(currentCreator);
});

$("profileSettings")?.addEventListener("click", () => {
  openScreen("settings");
});

/* ============================================================
   MEDIA VIEWER
============================================================ */

let viewerItems = [];
let viewerPos = 0;
let viewerCreator = null;

function openViewer(posts, index = 0, creator = null) {
  if (!Array.isArray(posts) || !posts.length) return;
  viewerItems = posts;
  viewerPos = Math.max(0, Math.min(index, posts.length - 1));
  viewerCreator = creator;
  if ($("mediaViewerModal")) $("mediaViewerModal").hidden = false;
  drawViewer();
}

function closeViewer() {
  const modal = $("mediaViewerModal");
  const vid = modal?.querySelector("video");
  if (vid) vid.pause();
  if (modal) modal.hidden = true;
}

function drawViewer() {
  const post = viewerItems[viewerPos];
  if (!post) return;

  const creator = viewerCreator || buildCreatorFromPost(post);
  if ($("viewerCreatorName")) $("viewerCreatorName").textContent = `${creator.name} (${post.continent || "World"})`;
  if ($("viewerCounter")) $("viewerCounter").textContent = `${viewerPos + 1} / ${viewerItems.length}`;
  if ($("viewerTitle")) $("viewerTitle").textContent = post.name;
  if ($("viewerLocation")) $("viewerLocation").textContent = `${post.city}, ${post.country} · ${post.continent || ""}`;
  if ($("viewerCaption")) $("viewerCaption").textContent = post.caption || "";
  if ($("viewerToast")) $("viewerToast").textContent = "";

  const stage = $("viewerStage");
  if (stage) {
    stage.replaceChildren();
    if (post.video) {
      const vid = document.createElement("video");
      vid.src = post.video;
      vid.poster = post.image;
      vid.controls = true;
      vid.playsInline = true;
      stage.appendChild(vid);
    } else {
      const img = document.createElement("img");
      img.src = post.image;
      img.alt = post.name;
      stage.appendChild(img);
    }
  }

  const liked = state.likedIds.includes(post.id);
  if ($("viewerLikeCount")) $("viewerLikeCount").textContent = String(10 + (liked ? 1 : 0));
  $("viewerLikeBtn")?.classList.toggle("active-action", liked);

  const saved = state.savedIds.includes(post.id);
  if ($("viewerSaveBtn")) $("viewerSaveBtn").textContent = saved ? "✓ Saved" : "🔖 Save";
  $("viewerSaveBtn")?.classList.toggle("active-action", saved);

  drawComments(post.id);
}

function drawComments(postId) {
  const list = $("viewerCommentsList");
  const comments = state.commentsByPostId[postId] || [];
  if ($("viewerCommentCount")) $("viewerCommentCount").textContent = String(comments.length);
  if (!list) return;

  list.replaceChildren();
  if (!comments.length) {
    list.innerHTML = `<p class="small-meta">No comments yet.</p>`;
    return;
  }

  comments.forEach(c => {
    const div = document.createElement("div");
    div.className = "comment-row";
    div.innerHTML = `<strong>${escapeHtml(c.author)}</strong>: ${escapeHtml(c.text)}`;
    list.appendChild(div);
  });
}

$("viewerPrevBtn")?.addEventListener("click", () => {
  if (!viewerItems.length) return;
  viewerPos = (viewerPos - 1 + viewerItems.length) % viewerItems.length;
  drawViewer();
});

$("viewerNextBtn")?.addEventListener("click", () => {
  if (!viewerItems.length) return;
  viewerPos = (viewerPos + 1) % viewerItems.length;
  drawViewer();
});

$("viewerCloseBtn")?.addEventListener("click", closeViewer);

$("viewerCreatorBtn")?.addEventListener("click", () => {
  const post = viewerItems[viewerPos];
  if (!post) return;
  closeViewer();
  openScreen("profile", { creator: viewerCreator || buildCreatorFromPost(post), postId: post.id });
});

$("viewerLikeBtn")?.addEventListener("click", () => {
  const post = viewerItems[viewerPos];
  if (!post) return;
  const idx = state.likedIds.indexOf(post.id);
  if (idx >= 0) state.likedIds.splice(idx, 1);
  else state.likedIds.push(post.id);
  saveState();
  drawViewer();
});

$("viewerSaveBtn")?.addEventListener("click", () => {
  const post = viewerItems[viewerPos];
  if (!post) return;
  const idx = state.savedIds.indexOf(post.id);
  if (idx >= 0) state.savedIds.splice(idx, 1);
  else state.savedIds.push(post.id);
  saveState();
  drawViewer();
  if (activeScreen === "sky") renderSkyView();
});

$("viewerShareBtn")?.addEventListener("click", async () => {
  const post = viewerItems[viewerPos];
  if (!post) return;
  const msg = `${post.name} — ${post.city}, ${post.country} (${post.continent || "World"})`;
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(msg);
    if ($("viewerToast")) $("viewerToast").textContent = "Copied post details to clipboard.";
  } catch {
    if ($("viewerToast")) $("viewerToast").textContent = msg;
  }
});

$("viewerCommentForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const post = viewerItems[viewerPos];
  const input = $("viewerCommentInput");
  if (!post || !input) return;
  const text = input.value.trim();
  if (!text) return;

  if (!state.commentsByPostId[post.id]) state.commentsByPostId[post.id] = [];
  state.commentsByPostId[post.id].push({ author: state.user.name || "You", text });
  input.value = "";
  saveState();
  drawComments(post.id);
});

/* ============================================================
   SKY VIEW & PUBLISH
============================================================ */

let skyTab = "posts";
let uploadUrl = "";
let uploadIsVideo = false;

function renderSkyView() {
  if ($("skyViewName")) $("skyViewName").textContent = state.user.name;
  if ($("skyViewUsername")) $("skyViewUsername").textContent = state.user.username;
  if ($("skyViewBio")) $("skyViewBio").textContent = state.user.bio;
  if ($("skyViewPosts")) $("skyViewPosts").textContent = String(state.userPosts.length);
  if ($("skyViewFollowers")) $("skyViewFollowers").textContent = String(state.user.followers);
  if ($("skyViewFollowing")) $("skyViewFollowing").textContent = String(state.user.following);

  setAvatar($("skyViewAvatar"), state.user.avatar, "👤");

  $("skyViewMyPosts")?.classList.toggle("active-tab", skyTab === "posts");
  $("skyViewSaved")?.classList.toggle("active-tab", skyTab === "saved");
  if ($("skyViewGalleryTitle")) {
    $("skyViewGalleryTitle").textContent = skyTab === "saved" ? "Saved Posts" : "Your World";
  }

  const gallery = $("skyViewGallery");
  if (!gallery) return;
  gallery.replaceChildren();

  const items =
    skyTab === "saved"
      ? state.savedIds.map(id => postMap.get(id)).filter(Boolean)
      : state.userPosts;

  if (!items.length) {
    gallery.innerHTML = `<p class="small-meta">${
      skyTab === "saved" ? "No saved posts yet." : "No published posts yet. Tap + Publish to add one."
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
    body.innerHTML = `<strong>${escapeHtml(post.name)}</strong><small>${escapeHtml(post.continent || "")} · ${escapeHtml(post.city || "")}</small>`;

    card.append(img, body);
    card.addEventListener("click", () => openViewer(items, idx));
    grid.appendChild(card);
  });

  gallery.appendChild(grid);
}

$("skyViewBack")?.addEventListener("click", () => openScreen("globe"));
$("skyViewSettings")?.addEventListener("click", () => openScreen("settings"));
$("skyViewSettingsLink")?.addEventListener("click", () => openScreen("settings"));
$("skyViewMessages")?.addEventListener("click", () => {
  messageBackTarget = { screen: "sky", creator: null };
  openScreen("messages");
});
$("skyViewEdit")?.addEventListener("click", openProfileEditor);
$("skyViewMyPosts")?.addEventListener("click", () => {
  skyTab = "posts";
  renderSkyView();
});
$("skyViewSaved")?.addEventListener("click", () => {
  skyTab = "saved";
  renderSkyView();
});

$("skyViewPublish")?.addEventListener("click", () => {
  uploadUrl = "";
  uploadIsVideo = false;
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
  const preview = $("publishPreviewBox");
  if (!file || !preview) return;

  const reader = new FileReader();
  reader.onload = () => {
    uploadUrl = String(reader.result || "");
    uploadIsVideo = file.type.startsWith("video/");
    preview.hidden = false;
    preview.replaceChildren();
    const el = document.createElement(uploadIsVideo ? "video" : "img");
    el.src = uploadUrl;
    if (uploadIsVideo) el.controls = true;
    else el.alt = "Preview";
    preview.appendChild(el);
  };
  reader.readAsDataURL(file);
});

$("publishForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const title = $("publishTitle")?.value.trim() || "Untitled Post";
  const continent = $("publishContinent")?.value || "Africa";
  const city = $("publishCity")?.value.trim() || "Abuja";
  const country = $("publishCountry")?.value.trim() || "Nigeria";
  const caption = $("publishCaption")?.value.trim() || "";

  const contObj = CONTINENTS.find(c => c.name === continent) || CONTINENTS[0];
  const fallbackImg = MEDIA_ITEMS[0].image;

  const created = {
    id: `USER-${Date.now()}`,
    name: title,
    type: uploadIsVideo ? "VIDEO" : "POST",
    category: "Community",
    continent,
    city,
    country,
    lat: contObj.lat + (Math.random() - 0.5) * 4,
    lng: normalizeLng(contObj.lng + (Math.random() - 0.5) * 4),
    image: uploadIsVideo ? fallbackImg : uploadUrl || fallbackImg,
    video: uploadIsVideo ? uploadUrl : "",
    caption,
    creatorName: state.user.name,
    creatorHandle: state.user.username,
    creatorBio: state.user.bio
  };

  state.userPosts.unshift(created);
  syncPosts();
  saveState();

  if ($("publishModal")) $("publishModal").hidden = true;
  skyTab = "posts";
  renderSkyView();
  if (activeScreen === "globe") renderGlobeCards();
});

/* ============================================================
   SEARCH
============================================================ */

function renderSearch(query) {
  const box = $("globalSearchResults");
  if (!box) return;
  box.replaceChildren();

  const q = query.trim().toLowerCase();
  if (!q) {
    box.innerHTML = `<p class="small-meta">Search by continent, city, creator, or post title.</p>`;
    return;
  }

  const hits = allPosts
    .filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        (p.continent || "").toLowerCase().includes(q) ||
        (p.creatorName || "").toLowerCase().includes(q)
    )
    .slice(0, 20);

  if (!hits.length) {
    box.innerHTML = `<p class="small-meta">No results for "${escapeHtml(q)}".</p>`;
    return;
  }

  hits.forEach(post => {
    const card = document.createElement("div");
    card.className = "list-card";
    card.innerHTML = `
      <div>
        <strong>${escapeHtml(post.name)}</strong><br>
        <small class="small-meta">${escapeHtml(post.continent || "")} · ${escapeHtml(post.city)}, ${escapeHtml(post.country)} · ${escapeHtml(post.creatorName || "")}</small>
      </div>
      <span>›</span>
    `;
    card.addEventListener("click", () => {
      openScreen("profile", { creator: buildCreatorFromPost(post), postId: post.id });
    });
    box.appendChild(card);
  });
}

$("searchBack")?.addEventListener("click", () => openScreen("globe"));
$("globalSearchInput")?.addEventListener("input", e => renderSearch(e.target.value));
$("navSearchInput")?.addEventListener("focus", () => {
  openScreen("search");
  requestAnimationFrame(() => $("globalSearchInput")?.focus());
});
$("navSearchInput")?.addEventListener("input", e => {
  if (activeScreen !== "search") openScreen("search");
  if ($("globalSearchInput")) $("globalSearchInput").value = e.target.value;
  renderSearch(e.target.value);
});

/* ============================================================
   MESSAGES
============================================================ */

let activeConvId = null;
let sendingLock = false;

function renderConversations(filter = "") {
  const list = $("conversationsList");
  if (!list) return;
  list.replaceChildren();

  const q = filter.trim().toLowerCase();
  const rows = state.conversations.filter(
    c => !q || c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q)
  );

  if (!rows.length) {
    list.innerHTML = `<p class="small-meta">No conversations found.</p>`;
    return;
  }

  rows.forEach(conv => {
    const last = conv.messages[conv.messages.length - 1];
    const row = document.createElement("div");
    row.className = "list-card";
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(conv.name)}</strong> <small class="small-meta">${escapeHtml(conv.handle)}</small><br>
        <small class="small-meta">${escapeHtml(last ? last.text : "No messages yet")}</small>
      </div>
      <span>›</span>
    `;
    row.addEventListener("click", () => showThread(conv.id));
    list.appendChild(row);
  });
}

function openChatWithCreator(creator) {
  let conv = state.conversations.find(c => c.handle === creator.handle);
  if (!conv) {
    conv = {
      id: `conv_${Date.now()}`,
      handle: creator.handle,
      name: creator.name,
      city: [creator.city, creator.country].filter(Boolean).join(", "),
      messages: []
    };
    state.conversations.unshift(conv);
    saveState();
  }
  openScreen("messages");
  showThread(conv.id);
}

function showThread(id) {
  const conv = state.conversations.find(c => c.id === id);
  if (!conv) return;
  activeConvId = conv.id;

  if ($("messagesListView")) $("messagesListView").hidden = true;
  if ($("newMessageView")) $("newMessageView").hidden = true;
  if ($("activeChatView")) $("activeChatView").hidden = false;

  if ($("chatContactName")) $("chatContactName").textContent = conv.name;
  if ($("chatContactStatus")) $("chatContactStatus").textContent = conv.city || "WORLDVIEW";

  drawThread(conv);
}

function drawThread(conv) {
  const box = $("chatMessages");
  if (!box) return;
  box.replaceChildren();

  if (!conv.messages.length) {
    box.innerHTML = `<p class="small-meta">Start your conversation with ${escapeHtml(conv.name)}.</p>`;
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
  if (messageBackTarget.screen === "profile" && messageBackTarget.creator) {
    openScreen("profile", { creator: messageBackTarget.creator });
  } else {
    openScreen("sky");
  }
});

$("chatBackToList")?.addEventListener("click", () => {
  activeConvId = null;
  if ($("activeChatView")) $("activeChatView").hidden = true;
  if ($("messagesListView")) $("messagesListView").hidden = false;
  renderConversations($("messagesSearchInput")?.value || "");
});

$("messagesSearchInput")?.addEventListener("input", e => renderConversations(e.target.value));

$("newMessageButton")?.addEventListener("click", () => {
  if ($("messagesListView")) $("messagesListView").hidden = true;
  if ($("activeChatView")) $("activeChatView").hidden = true;
  if ($("newMessageView")) $("newMessageView").hidden = false;
  renderCreatorPickList("");
});

$("newMessageBack")?.addEventListener("click", () => {
  if ($("newMessageView")) $("newMessageView").hidden = true;
  if ($("messagesListView")) $("messagesListView").hidden = false;
});

$("newMessageSearch")?.addEventListener("input", e => renderCreatorPickList(e.target.value));

function renderCreatorPickList(query) {
  const box = $("newMessageResults");
  if (!box) return;
  box.replaceChildren();

  const q = query.trim().toLowerCase();
  const seen = new Set();
  const creators = [];

  for (const post of allPosts) {
    if (seen.has(post.creatorHandle)) continue;
    seen.add(post.creatorHandle);
    const c = buildCreatorFromPost(post);
    if (!q || c.name.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q)) {
      creators.push(c);
    }
    if (creators.length >= 12) break;
  }

  creators.forEach(c => {
    const row = document.createElement("div");
    row.className = "list-card";
    row.innerHTML = `<div><strong>${escapeHtml(c.name)}</strong><br><small class="small-meta">${escapeHtml(c.handle)}</small></div><span>Message</span>`;
    row.addEventListener("click", () => {
      messageBackTarget = { screen: "profile", creator: c };
      openChatWithCreator(c);
    });
    box.appendChild(row);
  });
}

$("messageForm")?.addEventListener("submit", e => {
  e.preventDefault();
  if (sendingLock) return;

  const input = $("messageInput");
  const btn = $("sendMessageButton");
  if (!input || !activeConvId) return;

  const text = input.value.trim();
  if (!text) return;

  const conv = state.conversations.find(c => c.id === activeConvId);
  if (!conv) return;

  sendingLock = true;
  if (btn) btn.disabled = true;

  conv.messages.push({ sender: "me", text, time: "Just now" });
  input.value = "";
  saveState();
  drawThread(conv);

  setTimeout(() => {
    sendingLock = false;
    if (btn) btn.disabled = false;
  }, 250);
});

/* ============================================================
   SETTINGS & PROFILE EDITOR
============================================================ */

let pendingAvatar = "";

function renderSettings() {
  if ($("settingsProfileName")) $("settingsProfileName").textContent = state.user.name;
  if ($("settingsProfileUsername")) $("settingsProfileUsername").textContent = state.user.username;
  setAvatar($("settingsAvatar"), state.user.avatar, "👤");
  if ($("settingsDetailBox")) $("settingsDetailBox").hidden = true;
}

function openProfileEditor() {
  pendingAvatar = state.user.avatar || "";
  if ($("editNameInput")) $("editNameInput").value = state.user.name;
  if ($("editUsernameInput")) $("editUsernameInput").value = state.user.username;
  if ($("editBioInput")) $("editBioInput").value = state.user.bio;
  setAvatar($("editAvatarPreview"), pendingAvatar, "👤");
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
    pendingAvatar = String(reader.result || "");
    setAvatar($("editAvatarPreview"), pendingAvatar, "👤");
  };
  reader.readAsDataURL(file);
});

$("editProfileForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const name = $("editNameInput")?.value.trim();
  let handle = $("editUsernameInput")?.value.trim();
  const bio = $("editBioInput")?.value.trim() || "";
  if (!name) return;
  if (!handle) handle = "@username";
  if (!handle.startsWith("@")) handle = "@" + handle;

  state.user.name = name;
  state.user.username = handle;
  state.user.bio = bio;
  state.user.avatar = pendingAvatar;
  saveState();

  if ($("editProfileModal")) $("editProfileModal").hidden = true;
  renderSkyView();
  renderSettings();
});

document.querySelectorAll(".settings-item[data-setting]").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.getAttribute("data-setting");
    if (key === "edit-profile") {
      openProfileEditor();
      return;
    }
    showSettingDetail(key, btn.querySelector("strong")?.textContent || "Setting");
  });
});

function showSettingDetail(key, title) {
  const box = $("settingsDetailBox");
  const body = $("settingsDetailContent");
  if (!box || !body) return;

  box.hidden = false;
  if ($("settingsDetailTitle")) $("settingsDetailTitle").textContent = title;
  body.replaceChildren();

  if (key === "privacy") {
    const sel = document.createElement("select");
    sel.className = "wv-select";
    ["Public", "Followers Only", "Private"].forEach(val => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      opt.selected = state.settings.privacy === val;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", () => {
      state.settings.privacy = sel.value;
      saveState();
    });
    body.appendChild(sel);
  } else if (key === "notifications") {
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = state.settings.notifications ? "Notifications: ON (Tap to turn OFF)" : "Notifications: OFF (Tap to turn ON)";
    toggle.addEventListener("click", () => {
      state.settings.notifications = !state.settings.notifications;
      saveState();
      showSettingDetail(key, title);
    });
    body.appendChild(toggle);
  } else {
    const p = document.createElement("p");
    p.className = "small-meta";
    p.textContent = `${state.user.name} (${state.user.username}) · Privacy: ${state.settings.privacy}`;
    body.appendChild(p);
  }
}

$("settingsDetailBack")?.addEventListener("click", () => {
  if ($("settingsDetailBox")) $("settingsDetailBox").hidden = true;
});

$("settingsBack")?.addEventListener("click", () => {
  openScreen(lastScreen === "settings" ? "sky" : lastScreen);
});

$("logoutButton")?.addEventListener("click", () => {
  state = createDefaultState();
  saveState();
  syncPosts();
  renderSkyView();
  renderSettings();
  openScreen("globe");
});

/* ============================================================
   BOTTOM NAV & HELPERS
============================================================ */

$("navExplore")?.addEventListener("click", () => openScreen("globe"));
$("navProfile")?.addEventListener("click", () => openScreen("sky"));

function setAvatar(container, src, fallback) {
  if (!container) return;
  container.replaceChildren();
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Avatar";
    container.appendChild(img);
  } else {
    container.textContent = fallback;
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
  if (activeScreen === "globe" && globe) {
    const box = $("globeViz");
    if (box && box.clientWidth && box.clientHeight) {
      globe.width(box.clientWidth).height(box.clientHeight);
      renderGlobeCards();
    }
  }
});

window.addEventListener("DOMContentLoaded", () => {
  openScreen("globe");
});