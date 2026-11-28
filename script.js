
/* ==========================================
   WORLDVIEW — SOCIAL NAVIGATION + SKY VIEW
   Keeps the existing geographical globe engine.
========================================== */

(function () {
  "use strict";

  const $ = id => document.getElementById(id);

  const profileScreen = $("profileScreen");
  const searchScreen = $("searchScreen");
  const globeScreen = $("globeScreen");
  const bottomNavigation = $("bottomNavigation");

  const navExplore = $("navExplore");
  const navProfile = $("navProfile");
  const navSearchInput = $("navSearchInput");

  const globalSearchInput = $("globalSearchInput");
  const globalSearchResults = $("globalSearchResults");

  let activeCreatorPosts = [];
  let noticeTimer = null;

  /* ---------- SMALL HELPERS ---------- */

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function showNotice(message) {
    let notice = $("worldviewNotice");

    if (!notice) {
      notice = document.createElement("div");
      notice.id = "worldviewNotice";
      notice.style.cssText = `
        position:fixed;
        left:50%;
        bottom:90px;
        transform:translateX(-50%);
        z-index:100000;
        max-width:calc(100% - 32px);
        padding:12px 18px;
        border:1px solid rgba(120,190,255,.3);
        border-radius:12px;
        background:#10243b;
        color:#fff;
        font:14px Arial,sans-serif;
        text-align:center;
        box-shadow:0 8px 28px rgba(0,0,0,.35);
      `;
      document.body.appendChild(notice);
    }

    notice.textContent = message;
    notice.style.display = "block";

    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => {
      notice.style.display = "none";
    }, 2400);
  }

  /* ---------- SCREEN NAVIGATION ---------- */

  function showScreen(screen) {
    if (globeScreen) globeScreen.hidden = screen !== "globe";
    if (profileScreen) profileScreen.hidden = screen !== "profile";
    if (searchScreen) searchScreen.hidden = screen !== "search";

    if (bottomNavigation) {
      bottomNavigation.style.display =
        screen === "profile" || screen === "search" ? "none" : "";
    }

    navExplore?.classList.toggle("active", screen === "globe");
    navProfile?.classList.toggle("active", screen === "profile");

    if (screen === "globe") {
      requestAnimationFrame(() => {
        if (typeof globeInstance !== "undefined" && globeInstance) {
          globeInstance.width(globeContainer.clientWidth);
          globeInstance.height(globeContainer.clientHeight);
          updateDiscovery(true);
        }
      });
    }
  }

  function returnToGlobe() {
    showScreen("globe");
  }

  /* ---------- SKY VIEW CLOUD LAYER ---------- */

  function createSkyViewClouds() {
    const stage = document.querySelector(".world-stage");
    const host = $("globeViz");

    if (!stage || !host || $("worldviewCloudLayer")) return;

    const style = document.createElement("style");
    style.id = "worldview-cloud-styles";
    style.textContent = `
      #globeViz {
        position:relative;
        isolation:isolate;
      }

      #globeViz canvas {
        position:relative;
        z-index:2;
      }

      #worldviewCloudLayer {
        position:absolute;
        inset:0;
        z-index:1;
        overflow:hidden;
        pointer-events:none;
        opacity:.48;
        background:
          radial-gradient(ellipse at 18% 35%,
            rgba(150,205,235,.20) 0%,
            transparent 34%),
          radial-gradient(ellipse at 78% 62%,
            rgba(105,175,220,.17) 0%,
            transparent 38%),
          radial-gradient(ellipse at 52% 12%,
            rgba(185,220,245,.13) 0%,
            transparent 32%);
        filter:blur(12px);
        animation:worldviewCloudDrift 38s ease-in-out infinite alternate;
      }

      #worldviewCloudLayer::before,
      #worldviewCloudLayer::after {
        content:"";
        position:absolute;
        inset:-25%;
        background:
          radial-gradient(ellipse at 25% 45%,
            rgba(205,230,245,.16) 0%,
            transparent 25%),
          radial-gradient(ellipse at 70% 35%,
            rgba(135,190,225,.13) 0%,
            transparent 29%),
          radial-gradient(ellipse at 58% 78%,
            rgba(190,220,240,.12) 0%,
            transparent 26%);
        filter:blur(22px);
        animation:worldviewCloudMove 55s linear infinite alternate;
      }

      #worldviewCloudLayer::after {
        opacity:.55;
        transform:scale(1.15);
        animation-duration:72s;
        animation-direction:alternate-reverse;
      }

      @keyframes worldviewCloudDrift {
        from { transform:translate3d(-2%,0,0) scale(1); }
        to { transform:translate3d(3%,2%,0) scale(1.08); }
      }

      @keyframes worldviewCloudMove {
        from { transform:translate3d(-3%,1%,0) rotate(-3deg); }
        to { transform:translate3d(4%,-2%,0) rotate(4deg); }
      }

      @media (prefers-reduced-motion:reduce) {
        #worldviewCloudLayer,
        #worldviewCloudLayer::before,
        #worldviewCloudLayer::after {
          animation:none;
        }
      }

      .worldview-search-result {
        display:block;
        width:100%;
        margin:8px 0;
        padding:13px 15px;
        border:1px solid rgba(120,180,230,.2);
        border-radius:10px;
        background:#10243b;
        color:#fff;
        text-align:left;
        font-size:14px;
        cursor:pointer;
      }

      .worldview-search-result:active {
        background:#1a3857;
      }

      .profile-thumbnail.selected {
        outline:2px solid #55c9ff;
        outline-offset:2px;
      }

      .profile-main-image {
        display:block;
        width:100%;
        max-height:70vh;
        object-fit:contain;
        border-radius:12px;
      }
    `;

    document.head.appendChild(style);

    const clouds = document.createElement("div");
    clouds.id = "worldviewCloudLayer";
    clouds.setAttribute("aria-hidden", "true");

    const canvas = host.querySelector("canvas");

    if (canvas) {
      host.insertBefore(clouds, canvas);
    } else {
      host.prepend(clouds);
    }
  }

  /* ---------- CREATOR IDENTITY ---------- */

  function creatorIdentity(post) {
    const account = post?.demoAccount;

    if (typeof account === "string" && account.trim()) {
      return account.trim().toLowerCase();
    }

    if (account && typeof account === "object") {
      return String(
        account.id ||
        account.username ||
        account.handle ||
        account.name ||
        post?.id ||
        "creator"
      ).toLowerCase();
    }

    return String(post?.id || "creator").toLowerCase();
  }

  function creatorName(post) {
    const account = post?.demoAccount;

    if (typeof account === "string" && account.trim()) {
      return account.trim().startsWith("@")
        ? account.trim()
        : "@" + account.trim();
    }

    if (account && typeof account === "object") {
      return (
        account.displayName ||
        account.fullName ||
        account.name ||
        account.username ||
        "Creator"
      );
    }

    return post?.name || "Creator";
  }

  /* ---------- PUBLIC CREATOR PROFILE ---------- */

  function openCreatorProfile(post) {
    if (!post || post.isContinentPlaceholder) return;

    const identity = creatorIdentity(post);

    activeCreatorPosts = allPosts.filter(
      item => creatorIdentity(item) === identity
    );

    if (!activeCreatorPosts.length) {
      activeCreatorPosts = [post];
    }

    $("profileTitle").textContent = "Public Profile";
    $("profileName").textContent = creatorName(post);
    $("profileBio").textContent =
      post.description || "Public posts and experiences on WORLDVIEW.";
    $("profilePostCount").textContent = activeCreatorPosts.length;

    $("profileAvatar").innerHTML = "<span>👤</span>";

    const thumbnails = $("profileThumbnails");
    const viewer = $("profileMainViewer");

    thumbnails.replaceChildren();
    viewer.innerHTML = `
      <div class="profile-viewer-placeholder">
        <span>▧</span>
        <h3>Creator gallery</h3>
        <p>Select a thumbnail to view it here.</p>
      </div>
    `;

    activeCreatorPosts.forEach((item, index) => {
      if (!item.image) return;

      const thumbnail = document.createElement("button");
      thumbnail.type = "button";
      thumbnail.className = "profile-thumbnail";
      thumbnail.setAttribute("aria-label", `View post ${index + 1}`);

      const image = document.createElement("img");
      image.src = item.image;
      image.alt = `Post ${index + 1}`;
      image.loading = "lazy";

      thumbnail.appendChild(image);

      thumbnail.addEventListener("click", () => {
        viewer.replaceChildren();

        const mainImage = document.createElement("img");
        mainImage.className = "profile-main-image";
        mainImage.src = item.image;
        mainImage.alt = item.description || "Creator post";

        const description = document.createElement("p");
        description.className = "profile-post-description";
        description.textContent = item.description || "";

        viewer.append(mainImage, description);

        thumbnails.querySelectorAll(".profile-thumbnail")
          .forEach(button => button.classList.remove("selected"));

        thumbnail.classList.add("selected");
      });

      thumbnails.appendChild(thumbnail);

      if (thumbnails.children.length === 1) {
        thumbnail.click();
      }
    });

    if (!thumbnails.children.length) {
      thumbnails.innerHTML =
        '<p class="profile-empty">No public media available.</p>';
    }

    showScreen("profile");
  }

  /* ---------- PERSONAL SKY VIEW / USER SPACE ---------- */

  function openMySkyView() {
    $("profileTitle").textContent = "Sky View";
    $("profileName").textContent = "Your WORLDVIEW Space";
    $("profileBio").textContent =
      "Your posts, photos, videos and activity will appear here.";
    $("profilePostCount").textContent = "0";
    $("profileAvatar").innerHTML = "<span>👤</span>";

    $("profileThumbnails").innerHTML = `
      <p class="profile-empty">
        Your posts will appear here when you start sharing.
      </p>
    `;

    $("profileMainViewer").innerHTML = `
      <div class="profile-viewer-placeholder">
        <span>🌤️</span>
        <h3>Your Sky View</h3>
        <p>Your personal space on WORLDVIEW.</p>
        <p>Your posts and activities will appear here.</p>
      </div>
    `;

    showScreen("profile");
  }

  /* ---------- SEARCH ---------- */

  function openSearch() {
    showScreen("search");

    if (globalSearchInput) {
      if (navSearchInput) {
        globalSearchInput.value = navSearchInput.value;
      }

      performSearch(globalSearchInput.value);
      globalSearchInput.focus();
    }
  }

  function findPlaces(query) {
    const term = query.toLowerCase();

    return cities.filter(city =>
      `${city[0]} ${city[1]}`.toLowerCase().includes(term)
    ).slice(0, 10);
  }

  function findPosts(query) {
    const term = query.toLowerCase();

    return allPosts.filter(post => {
      const searchable = [
        post.name,
        post.type,
        post.category,
        post.city,
        post.country,
        post.description,
        post.demoAccount
      ].join(" ").toLowerCase();

      return searchable.includes(term);
    }).slice(0, 15);
  }

  function performSearch(value) {
    if (!globalSearchResults) return;

    const query = value.trim();

    if (!query) {
      globalSearchResults.innerHTML =
        "<p>Search for people, posts, cities and countries.</p>";
      return;
    }

    const places = findPlaces(query);
    const posts = findPosts(query);

    globalSearchResults.replaceChildren();

    if (!places.length && !posts.length) {
      globalSearchResults.innerHTML =
        "<p>No matching places, people or public posts found.</p>";
      return;
    }

    if (places.length) {
      const heading = document.createElement("h3");
      heading.textContent = "Places";
      globalSearchResults.appendChild(heading);

      places.forEach(place => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "worldview-search-result";
        button.textContent = `📍 ${place[0]}, ${place[1]}`;

        button.addEventListener("click", () => {
          showScreen("globe");

          if (globeInstance) {
            globeInstance.pointOfView({
              lat: Number(place[2]),
              lng: Number(place[3]),
              altitude: 1.5
            }, 1200);

            setTimeout(() => {
              lastSelection = "";
              updateDiscovery(true);
            }, 1300);
          }
        });

        globalSearchResults.appendChild(button);
      });
    }

    if (posts.length) {
      const heading = document.createElement("h3");
      heading.textContent = "People and public posts";
      globalSearchResults.appendChild(heading);

      posts.forEach(post => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "worldview-search-result";
        button.textContent =
          `👤 ${creatorName(post)} · ${post.city}, ${post.country}`;

        button.addEventListener("click", () => {
          openCreatorProfile(post);
        });

        globalSearchResults.appendChild(button);
      });
    }
  }

  /* ---------- BUTTON CONNECTIONS ---------- */

  navExplore?.addEventListener("click", returnToGlobe);

  navProfile?.addEventListener("click", openMySkyView);

  navSearchInput?.addEventListener("focus", openSearch);

  navSearchInput?.addEventListener("input", event => {
    if (searchScreen && !searchScreen.hidden) {
      if (globalSearchInput) {
        globalSearchInput.value = event.target.value;
      }
      performSearch(event.target.value);
    }
  });

  navSearchInput?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      openSearch();
      performSearch(navSearchInput.value);
    }
  });

  globalSearchInput?.addEventListener("input", event => {
    if (navSearchInput) {
      navSearchInput.value = event.target.value;
    }

    performSearch(event.target.value);
  });

  $("profileBack")?.addEventListener("click", returnToGlobe);
  $("searchBack")?.addEventListener("click", returnToGlobe);

  $("profileMessages")?.addEventListener("click", () => {
    showNotice("Messages are coming soon.");
  });

  $("profileSettings")?.addEventListener("click", () => {
    showNotice("Settings are coming soon.");
  });

  /* ---------- OPEN CREATOR SPACE FROM GLOBE ---------- */

  if (typeof openPost === "function") {
    openPost = function (post) {
      openCreatorProfile(post);
    };
  }

  /* ---------- START ---------- */

  createSkyViewClouds();
  showScreen("globe");

})();
