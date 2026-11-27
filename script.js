
/* =========================================================
   LINKSHOP ONLINE
   WORLDWIDE FEATURED DISCOVERY + LOCAL BUSINESS DISCOVERY

   Opening view:
   8 worldwide featured business displays
   3 dedicated advertisement displays
   1 visitor profile display
   TOTAL: 12 landscape billboards

   Zoomed view:
   10 local organic business displays
   Smaller nearby business markers
   No global advertisements in local discovery
   ========================================================= */

(() => {
  "use strict";

  // ---------- PAGE ELEMENTS ----------

  const globeElement = document.getElementById("globeViz");
  const zoomInButton = document.getElementById("zoomIn");
  const zoomOutButton = document.getElementById("zoomOut");
  const resetButton = document.getElementById("resetGlobe");
  const viewLabel = document.getElementById("viewLabel");

  if (!globeElement || typeof Globe !== "function") {
    console.error("LinkShop: Globe element or Globe.gl library not found.");
    return;
  }

  // ---------- SETTINGS ----------

  const START_VIEW = {
    lat: 18,
    lng: 10,
    altitude: 2.65
  };

  const LOCAL_VIEW_ALTITUDE = 1.8;
  const TOTAL_DEMO_POSTS = 2000;
  const LOCAL_DISPLAY_COUNT = 10;
  const BACKGROUND_DISPLAY_COUNT = 35;

  const CARD_WIDTH = 108;
  const CARD_HEIGHT = 74;

  let currentMode = "world";
  let currentPOV = { ...START_VIEW };
  let visiblePosts = [];
  let showroomOpen = false;
  let showroomMinimized = false;
  let discoveryTimer = null;
  let lastDiscoveryKey = "";

  // ---------- DEMO CITY LOCATIONS ----------

  const cities = [
    { city: "Lagos", country: "Nigeria", lat: 6.5244, lng: 3.3792 },
    { city: "Abuja", country: "Nigeria", lat: 9.0765, lng: 7.3986 },
    { city: "Kano", country: "Nigeria", lat: 12.0022, lng: 8.5920 },
    { city: "Accra", country: "Ghana", lat: 5.6037, lng: -0.1870 },
    { city: "Nairobi", country: "Kenya", lat: -1.2921, lng: 36.8219 },
    { city: "Johannesburg", country: "South Africa", lat: -26.2041, lng: 28.0473 },
    { city: "Cape Town", country: "South Africa", lat: -33.9249, lng: 18.4241 },
    { city: "Cairo", country: "Egypt", lat: 30.0444, lng: 31.2357 },
    { city: "Casablanca", country: "Morocco", lat: 33.5731, lng: -7.5898 },
    { city: "London", country: "United Kingdom", lat: 51.5072, lng: -0.1276 },
    { city: "Paris", country: "France", lat: 48.8566, lng: 2.3522 },
    { city: "Berlin", country: "Germany", lat: 52.5200, lng: 13.4050 },
    { city: "Madrid", country: "Spain", lat: 40.4168, lng: -3.7038 },
    { city: "Rome", country: "Italy", lat: 41.9028, lng: 12.4964 },
    { city: "Istanbul", country: "Turkey", lat: 41.0082, lng: 28.9784 },
    { city: "Dubai", country: "United Arab Emirates", lat: 25.2048, lng: 55.2708 },
    { city: "Mumbai", country: "India", lat: 19.0760, lng: 72.8777 },
    { city: "Delhi", country: "India", lat: 28.6139, lng: 77.2090 },
    { city: "Singapore", country: "Singapore", lat: 1.3521, lng: 103.8198 },
    { city: "Bangkok", country: "Thailand", lat: 13.7563, lng: 100.5018 },
    { city: "Jakarta", country: "Indonesia", lat: -6.2088, lng: 106.8456 },
    { city: "Tokyo", country: "Japan", lat: 35.6762, lng: 139.6503 },
    { city: "Seoul", country: "South Korea", lat: 37.5665, lng: 126.9780 },
    { city: "Sydney", country: "Australia", lat: -33.8688, lng: 151.2093 },
    { city: "Melbourne", country: "Australia", lat: -37.8136, lng: 144.9631 },
    { city: "New York", country: "United States", lat: 40.7128, lng: -74.0060 },
    { city: "Los Angeles", country: "United States", lat: 34.0522, lng: -118.2437 },
    { city: "Chicago", country: "United States", lat: 41.8781, lng: -87.6298 },
    { city: "Toronto", country: "Canada", lat: 43.6532, lng: -79.3832 },
    { city: "Mexico City", country: "Mexico", lat: 19.4326, lng: -99.1332 },
    { city: "São Paulo", country: "Brazil", lat: -23.5505, lng: -46.6333 },
    { city: "Rio de Janeiro", country: "Brazil", lat: -22.9068, lng: -43.1729 },
    { city: "Buenos Aires", country: "Argentina", lat: -34.6037, lng: -58.3816 },
    { city: "Santiago", country: "Chile", lat: -33.4489, lng: -70.6693 }
  ];

  // ---------- DEMO BUSINESS CONTENT ----------

  const contentTypes = [
    {
      category: "Fashion",
      title: "Modern Fashion Collection",
      image: "photo-1490481651871-ab68de25d43d"
    },
    {
      category: "Footwear",
      title: "Premium Footwear",
      image: "photo-1542291026-7eec264c27ff"
    },
    {
      category: "Technology",
      title: "Latest Technology",
      image: "photo-1498049794561-7780e7231661"
    },
    {
      category: "Furniture",
      title: "Contemporary Furniture",
      image: "photo-1555041469-a586c61ea9bc"
    },
    {
      category: "Food",
      title: "Fresh Food and Dining",
      image: "photo-1504674900247-0877df9cc836"
    },
    {
      category: "Beauty",
      title: "Beauty and Skincare",
      image: "photo-1596462502278-27bfdc403348"
    },
    {
      category: "Creative",
      title: "Creative Studio",
      image: "photo-1497366754035-f200968a6e72"
    },
    {
      category: "Professional",
      title: "Professional Services",
      image: "photo-1497366811353-6870744d04b2"
    },
    {
      category: "Construction",
      title: "Construction Projects",
      image: "photo-1504307651254-35680f356dfd"
    },
    {
      category: "Jewellery",
      title: "Jewellery Collection",
      image: "photo-1611652022419-a9419f74343d"
    },
    {
      category: "Travel",
      title: "Travel Experiences",
      image: "photo-1464822759023-fed622ff2c3b"
    },
    {
      category: "Home",
      title: "Home and Lifestyle",
      image: "photo-1600210492486-724fe5c67fb0"
    }
  ];

  function imageURL(imageId) {
    return `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=600&q=80`;
  }

  function seededRandom(seed) {
    const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  }

  // ---------- GENERATE GEOGRAPHICALLY ANCHORED DEMO POSTS ----------

  const allPosts = [];

  for (let i = 0; i < TOTAL_DEMO_POSTS; i++) {
    const cityIndex = i % cities.length;
    const city = cities[cityIndex];
    const content = contentTypes[i % contentTypes.length];

    const latitudeOffset = (seededRandom(i + 10) - 0.5) * 0.62;
    const longitudeOffset = (seededRandom(i + 80) - 0.5) * 0.82;

    allPosts.push({
      id: `demo-${i + 1}`,
      title: content.title,
      category: content.category,
      city: city.city,
      country: city.country,
      lat: city.lat + latitudeOffset,
      lng: city.lng + longitudeOffset,
      image: imageURL(content.image),
      type: "organic",
      description: `${content.title} from ${city.city}, ${city.country}.`,
      businessName: `${content.category} Business ${i + 1}`
    });
  }

  const postById = new Map(allPosts.map(post => [post.id, post]));

  // ---------- THE 12 WORLDWIDE OPENING DISPLAYS ----------

  // These eight featured displays are deliberately spread across
  // different countries and continents.

  const featuredPosts = [
    { city: "Lagos", country: "Nigeria", lat: 6.5244, lng: 3.3792, type: 0 },
    { city: "London", country: "United Kingdom", lat: 51.5072, lng: -0.1276, type: 1 },
    { city: "Dubai", country: "United Arab Emirates", lat: 25.2048, lng: 55.2708, type: 2 },
    { city: "Tokyo", country: "Japan", lat: 35.6762, lng: 139.6503, type: 3 },
    { city: "New York", country: "United States", lat: 40.7128, lng: -74.0060, type: 4 },
    { city: "São Paulo", country: "Brazil", lat: -23.5505, lng: -46.6333, type: 5 },
    { city: "Nairobi", country: "Kenya", lat: -1.2921, lng: 36.8219, type: 6 },
    { city: "Sydney", country: "Australia", lat: -33.8688, lng: 151.2093, type: 7 }
  ].map((place, index) => {
    const content = contentTypes[place.type];
    return {
      id: `world-feature-${index + 1}`,
      title: content.title,
      category: content.category,
      city: place.city,
      country: place.country,
      lat: place.lat,
      lng: place.lng,
      image: imageURL(content.image),
      type: "featured",
      businessName: `${content.category} Featured Business`,
      description: `Featured business display from ${place.city}, ${place.country}.`
    };
  });

  // Three dedicated worldwide advertising positions.
  // They only appear on the opening worldwide view.

  const advertisementPosts = [
    {
      id: "world-ad-1",
      title: "Promote Your Business Worldwide",
      category: "Advertisement",
      city: "Paris",
      country: "France",
      lat: 48.8566,
      lng: 2.3522,
      image: imageURL("photo-1460925895917-afdab827c52f"),
      type: "advertisement",
      businessName: "LinkShop Advertising",
      description: "A dedicated worldwide advertising placement."
    },
    {
      id: "world-ad-2",
      title: "Reach More Customers",
      category: "Advertisement",
      city: "Singapore",
      country: "Singapore",
      lat: 1.3521,
      lng: 103.8198,
      image: imageURL("photo-1552664730-d307ca884978"),
      type: "advertisement",
      businessName: "LinkShop Advertising",
      description: "A dedicated worldwide advertising placement."
    },
    {
      id: "world-ad-3",
      title: "Showcase Your Products",
      category: "Advertisement",
      city: "Toronto",
      country: "Canada",
      lat: 43.6532,
      lng: -79.3832,
      image: imageURL("photo-1556742049-0cfed4f6a45d"),
      type: "advertisement",
      businessName: "LinkShop Advertising",
      description: "A dedicated worldwide advertising placement."
    }
  ];

  // A clearly labelled preview until the visitor has a real profile post.
  const personalProfilePost = {
    id: "visitor-profile-preview",
    title: "Your Profile Display",
    category: "Your profile",
    city: "Your space",
    country: "Preview",
    lat: -1.2921,
    lng: 36.8219,
    image: imageURL("photo-1521737711867-e3b97375f902"),
    type: "profile",
    businessName: "Your LinkShop profile",
    description: "Your own business or profile display will appear here."
  };

  const worldwideDisplays = [
    ...featuredPosts,
    ...advertisementPosts,
    personalProfilePost
  ];

  // ---------- GEOGRAPHIC DISTANCE ----------

  function distanceBetween(a, b) {
    const toRadians = value => value * Math.PI / 180;

    const lat1 = toRadians(a.lat);
    const lat2 = toRadians(b.lat);
    const deltaLat = toRadians(b.lat - a.lat);
    const deltaLng = toRadians(b.lng - a.lng);

    const h =
      Math.sin(deltaLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) *
      Math.sin(deltaLng / 2) ** 2;

    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  // ---------- LOCAL DISCOVERY ----------

  function getLocalRadius(altitude) {
    if (altitude > 1.35) return 2200;
    if (altitude > 0.9) return 900;
    if (altitude > 0.55) return 300;
    if (altitude > 0.3) return 90;
    return 35;
  }

  function findNearbyPosts(pov, altitude) {
    const radius = getLocalRadius(altitude);

    return allPosts
      .map(post => ({
        post,
        distance: distanceBetween(pov, post)
      }))
      .filter(item => item.distance <= radius)
      .sort((a, b) => a.distance - b.distance)
      .map(item => item.post);
  }

  // Keep selected displays geographically separated.
  function selectSeparatedPosts(posts, maximum, minimumDistance) {
    const selected = [];

    for (const post of posts) {
      const separated = selected.every(
        existing => distanceBetween(existing, post) >= minimumDistance
      );

      if (separated) {
        selected.push(post);
      }

      if (selected.length >= maximum) break;
    }

    return selected;
  }

  function selectLocalDisplays(pov, altitude) {
    const nearby = findNearbyPosts(pov, altitude);

    const local = selectSeparatedPosts(
      nearby,
      LOCAL_DISPLAY_COUNT,
      altitude < 0.45 ? 0.8 : 2.5
    );

    // If the area is dense, use a smaller separation distance to
    // find enough businesses without putting cards on top of each other.
    if (local.length < LOCAL_DISPLAY_COUNT) {
      const used = new Set(local.map(post => post.id));

      for (const post of nearby) {
        if (used.has(post.id)) continue;
        local.push(post);
        used.add(post.id);
        if (local.length >= LOCAL_DISPLAY_COUNT) break;
      }
    }

    const localIds = new Set(local.map(post => post.id));

    const background = nearby
      .filter(post => !localIds.has(post.id))
      .slice(0, BACKGROUND_DISPLAY_COUNT);

    return { local, background };
  }

  // ---------- CARD STYLES ----------

  function addDisplayStyles() {
    if (document.getElementById("linkshop-display-styles")) return;

    const style = document.createElement("style");
    style.id = "linkshop-display-styles";

    style.textContent = `
      .linkshop-billboard {
        position: relative;
        width: ${CARD_WIDTH}px;
        height: ${CARD_HEIGHT}px;
        overflow: hidden;
        border-radius: 8px;
        border: 1px solid rgba(160,225,255,.85);
        background: #10202c;
        box-shadow: 0 0 12px rgba(0,190,255,.35),
                    0 4px 18px rgba(0,0,0,.45);
        cursor: pointer;
        pointer-events: auto;
        transform: translate(-50%, -50%);
        transition: box-shadow .2s ease, border-color .2s ease;
        user-select: none;
        -webkit-user-select: none;
      }

      .linkshop-billboard:active {
        border-color: #ffffff;
        box-shadow: 0 0 20px rgba(0,220,255,.85);
      }

      .linkshop-billboard img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .linkshop-billboard::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          0deg,
          rgba(0,0,0,.88) 0%,
          rgba(0,0,0,.12) 72%,
          rgba(0,0,0,.04) 100%
        );
        pointer-events: none;
      }

      .linkshop-billboard-info {
        position: absolute;
        z-index: 2;
        left: 6px;
        right: 6px;
        bottom: 5px;
        color: #fff;
        font: 600 9px/1.2 Arial, sans-serif;
        text-shadow: 0 1px 4px #000;
        pointer-events: none;
      }

      .linkshop-billboard-title {
        display: block;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 10px;
      }

      .linkshop-billboard-location {
        display: block;
        margin-top: 3px;
        font-size: 8px;
        opacity: .9;
      }

      .linkshop-billboard-tag {
        position: absolute;
        z-index: 3;
        top: 4px;
        left: 4px;
        padding: 2px 4px;
        border-radius: 3px;
        color: #fff;
        background: rgba(0,0,0,.68);
        font: 700 7px Arial, sans-serif;
        letter-spacing: .3px;
        pointer-events: none;
      }

      .linkshop-billboard.local {
        width: ${CARD_WIDTH}px;
        height: ${CARD_HEIGHT}px;
      }

      .linkshop-billboard.background {
        width: 30px;
        height: 21px;
        border-radius: 4px;
        opacity: .78;
        border-color: rgba(110,210,255,.65);
      }

      .linkshop-billboard.background .linkshop-billboard-info,
      .linkshop-billboard.background .linkshop-billboard-tag {
        display: none;
      }

      .linkshop-billboard.background::after {
        background: rgba(0,0,0,.05);
      }

      .linkshop-fullscreen-showroom {
        position: fixed;
        z-index: 99999;
        inset: 0;
        display: flex;
        flex-direction: column;
        background: rgba(3,10,18,.97);
        color: white;
        font-family: Arial, sans-serif;
      }

      .linkshop-showroom-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 12px;
        background: rgba(15,35,50,.96);
        border-bottom: 1px solid rgba(120,210,255,.25);
      }

      .linkshop-showroom-actions {
        display: flex;
        gap: 7px;
        flex-wrap: wrap;
      }

      .linkshop-showroom-button {
        border: 1px solid rgba(130,210,255,.55);
        border-radius: 7px;
        padding: 8px 11px;
        color: white;
        background: rgba(30,90,120,.55);
        font-size: 12px;
        cursor: pointer;
      }

      .linkshop-showroom-image {
        display: block;
        width: 100%;
        max-height: 48vh;
        object-fit: cover;
        background: #142432;
      }

      .linkshop-showroom-content {
        overflow-y: auto;
        padding: 18px;
      }

      .linkshop-showroom-content h2 {
        margin: 0 0 8px;
        font-size: 22px;
      }

      .linkshop-showroom-content p {
        color: #c8d9e4;
        line-height: 1.5;
      }

      .linkshop-saved-panel {
        position: fixed;
        z-index: 99998;
        inset: 0;
        padding: 20px;
        overflow-y: auto;
        color: white;
        background: rgba(3,10,18,.97);
        font-family: Arial, sans-serif;
      }

      .linkshop-saved-item {
        display: flex;
        gap: 12px;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid rgba(150,210,255,.2);
      }

      .linkshop-saved-item img {
        width: 82px;
        height: 58px;
        border-radius: 6px;
        object-fit: cover;
      }

      .linkshop-saved-item button {
        margin-left: auto;
      }

      .linkshop-hidden {
        display: none !important;
      }
    `;

    document.head.appendChild(style);
  }

  // ---------- SAVED CONTENT ----------

  function readSavedPosts() {
    try {
      return JSON.parse(localStorage.getItem("linkshopSavedPosts") || "[]");
    } catch (error) {
      return [];
    }
  }

  function savePost(post) {
    const saved = readSavedPosts();

    if (!saved.some(item => item.id === post.id)) {
      saved.unshift({
        id: post.id,
        title: post.title,
        category: post.category,
        city: post.city,
        country: post.country,
        image: post.image,
        description: post.description,
        businessName: post.businessName,
        type: post.type
      });

      try {
        localStorage.setItem("linkshopSavedPosts", JSON.stringify(saved));
      } catch (error) {
        console.warn("LinkShop could not save this item.", error);
      }
    }

    return readSavedPosts();
  }

  // ---------- FULL-SCREEN SHOWROOM ----------

  function closeShowroom() {
    const showroom = document.getElementById("linkshopShowroom");
    if (showroom) showroom.remove();

    showroomOpen = false;
    showroomMinimized = false;
    globeElement.style.pointerEvents = "auto";
    scheduleDiscovery();
  }

  function openPost(post) {
    if (!post) return;

    closeExistingShowroom();

    showroomOpen = true;
    showroomMinimized = false;
    globeElement.style.pointerEvents = "none";

    const showroom = document.createElement("section");
    showroom.id = "linkshopShowroom";
    showroom.className = "linkshop-fullscreen-showroom";

    const top = document.createElement("div");
    top.className = "linkshop-showroom-top";

    const heading = document.createElement("strong");
    heading.textContent = "LinkShop Showroom";

    const actions = document.createElement("div");
    actions.className = "linkshop-showroom-actions";

    function makeButton(label, action) {
      const button = document.createElement("button");
      button.className = "linkshop-showroom-button";
      button.textContent = label;
      button.addEventListener("click", action);
      return button;
    }

    actions.appendChild(makeButton("Save", () => {
      savePost(post);
      const button = actions.querySelector("[data-save]");
      if (button) button.textContent = "Saved";
    }));

    actions.appendChild(makeButton("Minimize", () => {
      showroomMinimized = true;
      showroom.classList.add("linkshop-hidden");
      globeElement.style.pointerEvents = "auto";
      showMinimizedBar(post);
    }));

    actions.appendChild(makeButton("Expand", () => {
      showroom.classList.remove("linkshop-hidden");
      showroomMinimized = false;
      globeElement.style.pointerEvents = "none";
      removeMinimizedBar();
    }));

    actions.appendChild(makeButton("Close", closeShowroom));

    top.appendChild(heading);
    top.appendChild(actions);

    const image = document.createElement("img");
    image.className = "linkshop-showroom-image";
    image.src = post.image;
    image.alt = post.title;

    const content = document.createElement("div");
    content.className = "linkshop-showroom-content";

    const title = document.createElement("h2");
    title.textContent = post.title;

    const business = document.createElement("p");
    business.textContent = post.businessName || "LinkShop business";

    const location = document.createElement("p");
    location.textContent = `${post.city}, ${post.country}`;

    const description = document.createElement("p");
    description.textContent = post.description || "";

    content.append(title, business, location, description);
    showroom.append(top, image, content);
    document.body.appendChild(showroom);

    const saveButton = actions.querySelector("button");
    if (saveButton) {
      saveButton.setAttribute("data-save", "true");
    }
  }

  function closeExistingShowroom() {
    const existing = document.getElementById("linkshopShowroom");
    if (existing) existing.remove();
    removeMinimizedBar();
  }

  function showMinimizedBar(post) {
    removeMinimizedBar();

    const bar = document.createElement("button");
    bar.id = "linkshopMinimizedBar";
    bar.className = "linkshop-showroom-button";
    bar.style.cssText =
      "position:fixed;z-index:100000;bottom:18px;left:50%;transform:translateX(-50%);";
    bar.textContent = `Return to ${post.title}`;

    bar.addEventListener("click", () => {
      const showroom = document.getElementById("linkshopShowroom");
      if (showroom) showroom.classList.remove("linkshop-hidden");
      showroomMinimized = false;
      globeElement.style.pointerEvents = "none";
      removeMinimizedBar();
    });

    document.body.appendChild(bar);
  }

  function removeMinimizedBar() {
    const bar = document.getElementById("linkshopMinimizedBar");
    if (bar) bar.remove();
  }

  // ---------- SAVED HISTORY WINDOW ----------

  function openSavedHistory() {
    const existing = document.getElementById("linkshopSavedPanel");
    if (existing) {
      existing.remove();
      return;
    }

    const panel = document.createElement("section");
    panel.id = "linkshopSavedPanel";
    panel.className = "linkshop-saved-panel";

    const heading = document.createElement("h2");
    heading.textContent = "Saved content";

    const close = document.createElement("button");
    close.className = "linkshop-showroom-button";
    close.textContent = "Close";
    close.addEventListener("click", () => panel.remove());

    panel.append(heading, close);

    const saved = readSavedPosts();

    if (!saved.length) {
      const empty = document.createElement("p");
      empty.textContent = "Your saved business displays will appear here.";
      panel.appendChild(empty);
    }

    saved.forEach(post => {
      const item = document.createElement("div");
      item.className = "linkshop-saved-item";

      const image = document.createElement("img");
      image.src = post.image;
      image.alt = "";

      const details = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = post.title;

      const place = document.createElement("p");
      place.textContent = `${post.city}, ${post.country}`;

      details.append(title, place);
      item.append(image, details);
      panel.appendChild(item);
    });

    document.body.appendChild(panel);
  }

  // ---------- CREATE BILLBOARD ELEMENTS ----------

  function createBillboard(post, size = "prominent") {
    const element = document.createElement("div");

    element.className = `linkshop-billboard ${size}`;
    element.setAttribute("role", "button");
    element.setAttribute("aria-label", `Open ${post.title}`);
    element.dataset.postId = post.id;

    const image = document.createElement("img");
    image.src = post.image;
    image.alt = "";
    image.loading = "eager";
    image.onerror = () => {
      image.style.display = "none";
      element.style.background =
        "linear-gradient(135deg,#123b56,#071522)";
    };

    element.appendChild(image);

    if (size !== "background") {
      const tag = document.createElement("span");
      tag.className = "linkshop-billboard-tag";

      if (post.type === "advertisement") {
        tag.textContent = "ADVERTISEMENT";
      } else if (post.type === "profile") {
        tag.textContent = "YOUR PROFILE";
      } else if (post.type === "featured") {
        tag.textContent = "FEATURED";
      } else {
        tag.textContent = "BUSINESS";
      }

      const info = document.createElement("span");
      info.className = "linkshop-billboard-info";

      const title = document.createElement("span");
      title.className = "linkshop-billboard-title";
      title.textContent = post.title;

      const location = document.createElement("span");
      location.className = "linkshop-billboard-location";
      location.textContent = `${post.city}, ${post.country}`;

      info.append(title, location);
      element.append(tag, info);

      element.addEventListener("pointerdown", event => {
        event.stopPropagation();
      });

      element.addEventListener("click", event => {
        event.stopPropagation();
        openPost(post);
      });
    }

    return element;
  }

  // ---------- GLOBE DISPLAY DATA ----------

  function makeGlobeDisplay(post, size) {
    return {
      ...post,
      displaySize: size
    };
  }

  function setGlobeDisplays(posts) {
    visiblePosts = posts;

    globe
      .htmlElementsData(posts)
      .htmlLat(post => post.lat)
      .htmlLng(post => post.lng)
      .htmlAltitude(post => {
        if (post.displaySize === "background") return 0.018;
        return 0.035;
      })
      .htmlElement(post => createBillboard(
        post,
        post.displaySize || "prominent"
      ));
  }

  // ---------- DISCOVERY VIEW SWITCHING ----------

  function updateDiscovery(force = false) {
    if (showroomOpen) return;

    const pov = globe.pointOfView();
    currentPOV = {
      lat: pov.lat,
      lng: pov.lng,
      altitude: pov.altitude
    };

    const worldMode = pov.altitude >= LOCAL_VIEW_ALTITUDE;
    const newMode = worldMode ? "world" : "local";

    const discoveryKey = [
      newMode,
      Math.round(pov.lat * 2) / 2,
      Math.round(pov.lng * 2) / 2,
      Math.round(pov.altitude * 10) / 10
    ].join("|");

    if (!force && discoveryKey === lastDiscoveryKey) return;
    lastDiscoveryKey = discoveryKey;

    if (newMode === "world") {
      currentMode = "world";

      const displays = worldwideDisplays.map(post =>
        makeGlobeDisplay(post, "prominent")
      );

      setGlobeDisplays(displays);

      if (viewLabel) {
        viewLabel.textContent = "Worldwide featured businesses";
      }
    } else {
      currentMode = "local";

      const selected = selectLocalDisplays(pov, pov.altitude);

      const prominent = selected.local.map(post =>
        makeGlobeDisplay(post, "local")
      );

      const background = selected.background.map(post =>
        makeGlobeDisplay(post, "background")
      );

      setGlobeDisplays([...prominent, ...background]);

      if (viewLabel) {
        viewLabel.textContent =
          `Local business discovery · ${selected.local.length} displays`;
      }
    }
  }

  function scheduleDiscovery() {
    if (showroomOpen) return;

    clearTimeout(discoveryTimer);

    discoveryTimer = setTimeout(() => {
      updateDiscovery();
    }, 280);
  }

  // ---------- BUILD THE GLOBE ----------

  addDisplayStyles();

  const globe = Globe()(globeElement)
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
    .pointRadius(0.018)
    .pointColor(() => "#42d9ff")
    .pointsMerge(true)
    .labelsData(cities)
    .labelLat(city => city.lat)
    .labelLng(city => city.lng)
    .labelText(city => city.city)
    .labelSize(0.42)
    .labelDotRadius(0.1)
    .labelColor(() => "rgba(190,235,255,.9)")
    .htmlTransitionDuration(180);

  globe.pointOfView(START_VIEW, 0);

  // ---------- GLOBE CONTROLS ----------

  const controls = globe.controls();

  controls.enableDamping = true;
  controls.dampingFactor = 0.045;
  controls.rotateSpeed = 0.22;
  controls.zoomSpeed = 0.32;
  controls.enablePan = false;
  controls.minDistance = 101;
  controls.maxDistance = 500;
  controls.zoomToCursor = false;

  // Keep touch and mouse control gentle.
  controls.screenSpacePanning = false;

  globe.onZoom(() => {
    scheduleDiscovery();
  });

  globeElement.addEventListener("pointerup", () => {
    scheduleDiscovery();
  });

  // ---------- ZOOM BUTTONS ----------

  function changeZoom(multiplier) {
    const pov = globe.pointOfView();

    const nextAltitude = Math.max(
      0.12,
      Math.min(4.5, pov.altitude * multiplier)
    );

    globe.pointOfView({
      lat: pov.lat,
      lng: pov.lng,
      altitude: nextAltitude
    }, 650);

    setTimeout(() => updateDiscovery(true), 700);
  }

  if (zoomInButton) {
    zoomInButton.addEventListener("click", () => changeZoom(0.82));
  }

  if (zoomOutButton) {
    zoomOutButton.addEventListener("click", () => changeZoom(1.22));
  }

  if (resetButton) {
    resetButton.addEventListener("click", () => {
      globe.pointOfView(START_VIEW, 900);
      setTimeout(() => updateDiscovery(true), 950);
    });
  }

  // ---------- SAVED HISTORY BUTTON ----------

  const savedButton = document.createElement("button");
  savedButton.id = "linkshopSavedButton";
  savedButton.className = "linkshop-showroom-button";
  savedButton.textContent = "Saved";
  savedButton.style.cssText =
    "position:absolute;z-index:20;top:12px;right:12px;";
  savedButton.addEventListener("click", openSavedHistory);

  if (getComputedStyle(globeElement).position === "static") {
    globeElement.style.position = "relative";
  }

  globeElement.appendChild(savedButton);

  // ---------- RESPONSIVE GLOBE SIZE ----------

  function resizeGlobe() {
    const width = globeElement.clientWidth;
    const height = globeElement.clientHeight;

    if (width && height) {
      globe.width(width);
      globe.height(height);
    }
  }

  window.addEventListener("resize", resizeGlobe);

  // ---------- START ----------

  updateDiscovery(true);
  resizeGlobe();

  console.log("LinkShop Online discovery system loaded.");
  console.log("Worldwide displays:", worldwideDisplays.length);
  console.log("Demo business locations:", allPosts.length);

})();
