
// ======================================
// LINKSHOP ONLINE
// GLOBAL BUSINESS DISCOVERY
// ======================================



// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {

  menuToggle.addEventListener("click", function () {

    const isOpen = navigation.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );

  });

  navigation.querySelectorAll("a").forEach(function (link) {

    link.addEventListener("click", function () {

      navigation.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");

    });

  });

}


// GLOBE DISCOVERY

const globeElement = document.getElementById("globeViz");
const selectedBusiness = document.getElementById("selectedBusiness");


// Temporary demonstration businesses.
// These are sample locations, not registered businesses.

const sampleBusinesses = [

  {
    name: "Fashion House",
    type: "SHOP",
    category: "Fashion and clothing",
    location: "London, United Kingdom",
    lat: 51.5072,
    lng: -0.1276,
    description: "A sample fashion business location."
  },

  {
    name: "Creative Workspace",
    type: "OFFICE",
    category: "Professional services",
    location: "New York, USA",
    lat: 40.7128,
    lng: -74.0060,
    description: "A sample professional business location."
  },

  {
    name: "Interior Studio",
    type: "OFFICE",
    category: "Interior design",
    location: "Dubai, UAE",
    lat: 25.2048,
    lng: 55.2708,
    description: "A sample interior design business location."
  },

  {
    name: "Modern Collections",
    type: "SHOP",
    category: "Products and accessories",
    location: "Lagos, Nigeria",
    lat: 6.5244,
    lng: 3.3792,
    description: "A sample retail business location."
  }

];


let globeInstance = null;


function showBusiness(business) {

  selectedBusiness.innerHTML = `
    <span>${business.type} · SAMPLE BUSINESS</span>
    <h3>${business.name}</h3>
    <p>${business.category}</p>
    <p>${business.location}</p>
    <p>${business.description}</p>
  `;

}


function createGlobe() {

  if (!globeElement) return;

  if (typeof Globe === "undefined") {

    globeElement.innerHTML = `
      <div class="globe-loading">
        <span>🌍</span>
        <p>The globe library could not load. Check your internet connection and refresh.</p>
      </div>
    `;

    return;

  }


  // Create the 3D globe

  globeElement.innerHTML = "";

  globeInstance = Globe()(globeElement)

    .globeImageUrl(
      "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
    )

    .bumpImageUrl(
      "https://unpkg.com/three-globe/example/img/earth-topology.png"
    )

    .backgroundColor("rgba(0,0,0,0)")

    .showAtmosphere(true)

    .atmosphereColor("#36c9a0")

    .atmosphereAltitude(0.16)

    .pointsData(sampleBusinesses)

    .pointLat("lat")

    .pointLng("lng")

    .pointColor(() => "#36c9a0")

    .pointAltitude(0.025)

    .pointRadius(0.65)

    .pointLabel(function (business) {
      return `
        <div style="
          background:#0c2038;
          color:white;
          padding:10px;
          border:1px solid #36c9a0;
          border-radius:8px;
          font-family:Arial;
        ">
          <strong>${business.name}</strong><br>
          ${business.type}<br>
          ${business.location}
        </div>
      `;
    })

    .onPointClick(function (business) {

      showBusiness(business);

      globeInstance.pointOfView(
        {
          lat: business.lat,
          lng: business.lng,
          altitude: 1.8
        },
        1200
      );

    });


  // Globe movement settings

  globeInstance.controls().autoRotate = true;

  globeInstance.controls().autoRotateSpeed = 0.35;

  globeInstance.controls().enableDamping = true;

  globeInstance.controls().dampingFactor = 0.08;

  globeInstance.pointOfView(
    {
      lat: 15,
      lng: 5,
      altitude: 2.4
    },
    1000
  );


  // Zoom buttons

  const zoomIn = document.getElementById("zoomIn");
  const zoomOut = document.getElementById("zoomOut");
  const resetGlobe = document.getElementById("resetGlobe");


  if (zoomIn) {

    zoomIn.addEventListener("click", function () {

      const current = globeInstance.pointOfView();

      globeInstance.pointOfView(
        {
          lat: current.lat,
          lng: current.lng,
          altitude: Math.max(0.8, current.altitude * 0.7)
        },
        700
      );

    });

  }


  if (zoomOut) {

    zoomOut.addEventListener("click", function () {

      const current = globeInstance.pointOfView();

      globeInstance.pointOfView(
        {
          lat: current.lat,
          lng: current.lng,
          altitude: Math.min(4, current.altitude * 1.35)
        },
        700
      );

    });

  }


  if (resetGlobe) {

    resetGlobe.addEventListener("click", function () {

      globeInstance.pointOfView(
        {
          lat: 15,
          lng: 5,
          altitude: 2.4
        },
        1000
      );

    });

  }


  // Keep the globe fitted to the screen

  const resizeObserver = new ResizeObserver(function () {

    if (globeInstance) {

      globeInstance.width(globeElement.clientWidth);

    }

  });

  resizeObserver.observe(globeElement);

  console.log("LinkShop Online globe is ready.");

}


// Start after the page has loaded

window.addEventListener("load", createGlobe);
