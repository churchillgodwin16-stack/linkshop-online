
// LinkShop Online — Main Navigation

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

// Open and close the mobile navigation menu
if (menuToggle && navigation) {

  menuToggle.addEventListener("click", function () {

    const isOpen = navigation.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", isOpen);

    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );

  });

  // Close the menu after selecting a navigation link
  navigation.querySelectorAll("a").forEach(function (link) {

    link.addEventListener("click", function () {

      navigation.classList.remove("open");

      menuToggle.setAttribute("aria-expanded", "false");

      menuToggle.setAttribute("aria-label", "Open navigation");

    });

  });

}

// Confirm that the website JavaScript has loaded
console.log("LinkShop Online is running successfully.");
