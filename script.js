/* ============================================================
   29. LINKSHOP VIEWS — WORLD, SKY AND SPACE
   Connects the profile and messaging interfaces to the
   existing geographical discovery engine.
============================================================ */

(function initializeLinkShopViews() {
  "use strict";

  const viewSections = document.querySelectorAll("[data-view]");
  const viewLinks = document.querySelectorAll("[data-view-link]");

  const profileContentList =
    document.getElementById("profileContentList");

  const profileFeaturedContent =
    document.getElementById("profileFeaturedContent");

  const profileAvatar =
    document.getElementById("profileAvatar");

  const profileName =
    document.getElementById("profileName");

  const profileDescription =
    document.getElementById("profileDescription");

  const profileMessageButton =
    document.getElementById("profileMessageButton");

  const profileCallButton =
    document.getElementById("profileCallButton");

  const profileManagement =
    document.getElementById("profileManagement");

  const profileUploadButton =
    document.getElementById("profileUploadButton");

  const profileSettingsButton =
    document.getElementById("profileSettingsButton");

  const conversationList =
    document.getElementById("conversationList");

  const conversationAvatar =
    document.getElementById("conversationAvatar");

  const conversationName =
    document.getElementById("conversationName");

  const conversationStatus =
    document.getElementById("conversationStatus");

  const messageHistory =
    document.getElementById("messageHistory");

  const messageForm =
    document.getElementById("messageForm");

  const messageInput =
    document.getElementById("messageInput");

  const sendMessageButton =
    document.getElementById("sendMessageButton");

  let activeConversationId = null;

  /*
    DEMONSTRATION PROFILE CONTENT

    These entries use the existing demonstration images.
    They are not real user uploads.
  */

  const profilePosts = contentTypes.map((content, index) => ({
    id: `profile-demo-${index + 1}`,
    name: content.name,
    category: content.category,
    type: content.type,
    image: content.image
  }));

  function showView(viewName) {
    viewSections.forEach(section => {
      const isActive = section.dataset.view === viewName;

      section.hidden = !isActive;
      section.style.display = isActive ? "block" : "none";
    });

    viewLinks.forEach(link => {
      const isActive = link.dataset.viewLink === viewName;

      link.classList.toggle("active", isActive);
      link.setAttribute("aria-current", isActive ? "page" : "false");
    });

    if (viewName === "sky") {
      renderProfile();
    }

    if (viewName === "space") {
      renderConversations();

      if (!activeConversationId && conversations.length) {
        openConversation(conversations[0].id);
      }
    }

    if (viewName === "world" && globeInstance) {
      scheduleDisplayLayout();
    }
  }

  function navigateToView(viewName) {
    const section = document.querySelector(
      `[data-view="${viewName}"]`
    );

    if (!section) return;

    showView(viewName);

    const sectionId = section.id;

    if (sectionId && window.location.hash !== `#${sectionId}`) {
      history.replaceState(null, "", `#${sectionId}`);
    }
  }

  /*
    HEADER NAVIGATION
  */

  viewLinks.forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      navigateToView(link.dataset.viewLink);
    });
  });

  window.addEventListener("hashchange", () => {
    const currentHash = window.location.hash;

    const matchingSection = Array.from(viewSections).find(
      section => `#${section.id}` === currentHash
    );

    if (matchingSection) {
      showView(matchingSection.dataset.view);
    }
  });

  /*
    SKY VIEW — PROFILE CONTENT
  */

  function renderFeaturedPost(post) {
    if (!profileFeaturedContent || !post) return;

    profileFeaturedContent.replaceChildren();

    const image = document.createElement("img");
    image.src = post.image;
    image.alt = post.name;
    image.loading = "eager";

    const details = document.createElement("div");
    details.className = "profile-featured-details";

    const title = document.createElement("h2");
    title.textContent = post.name;

    const category = document.createElement("p");
    category.textContent = `${post.type} · ${post.category}`;

    const note = document.createElement("p");
    note.textContent =
      "Demonstration content. Your actual profile posts will appear here when uploads are connected.";

    details.append(title, category, note);

    profileFeaturedContent.append(image, details);
  }

  function renderProfile() {
    if (!profileContentList || !profileFeaturedContent) return;

    if (profileName) {
      profileName.textContent = "Your LinkShop profile";
    }

    if (profileDescription) {
      profileDescription.textContent =
        "Your personal space for showcasing your products, work and content.";
    }

    if (profileManagement) {
      profileManagement.hidden = false;
    }

    /*
      A call button must remain hidden until a real phone
      number is available for the profile.
    */

    if (profileCallButton) {
      profileCallButton.hidden = true;
    }

    if (profileAvatar) {
      profileAvatar.textContent = "LS";
      profileAvatar.setAttribute(
        "aria-label",
        "LinkShop profile avatar"
      );
    }

    profileContentList.replaceChildren();

    profilePosts.forEach((post, index) => {
      const item = document.createElement("button");

      item.type = "button";
      item.className = "profile-content-item";
      item.setAttribute("aria-label", `View ${post.name}`);

      const image = document.createElement("img");
      image.src = post.image;
      image.alt = post.name;
      image.loading = "lazy";

      const title = document.createElement("span");
      title.textContent = post.name;

      item.append(image, title);

      item.addEventListener("click", () => {
        profileContentList
          .querySelectorAll(".profile-content-item")
          .forEach(existing => {
            existing.classList.remove("active");
          });

        item.classList.add("active");

        renderFeaturedPost(post);
      });

      profileContentList.appendChild(item);

      if (index === 0) {
        item.classList.add("active");
        renderFeaturedPost(post);
      }
    });
  }

  /*
    PROFILE ACTIONS
  */

  profileMessageButton?.addEventListener("click", () => {
    navigateToView("space");
    openConversation("linkshop-profile");
  });

  profileUploadButton?.addEventListener("click", () => {
    alert(
      "Profile uploading will be connected when the LinkShop upload system is implemented."
    );
  });

  profileSettingsButton?.addEventListener("click", () => {
    alert(
      "Profile settings will be connected when the account management system is implemented."
    );
  });

  /*
    SPACE VIEW — LOCAL DEMONSTRATION CONVERSATIONS

    These are temporary demonstration conversations.
    They are not connected to other users or a messaging server.
  */

  const conversations = [
    {
      id: "linkshop-profile",
      name: "LinkShop Member",
      avatar: "LS",
      status: "Your profile conversation",
      messages: [
        {
          id: 1,
          text: "Welcome to your LinkShop messaging space.",
          sender: "received"
        },
        {
          id: 2,
          text: "Your conversations will appear here.",
          sender: "sent"
        }
      ]
    },
    {
      id: "demo-fashion",
      name: "Fashion Collection",
      avatar: "FC",
      status: "Demonstration conversation",
      messages: [
        {
          id: 1,
          text: "Welcome. How can we help you?",
          sender: "received"
        }
      ]
    },
    {
      id: "demo-technology",
      name: "Electronics Display",
      avatar: "ED",
      status: "Demonstration conversation",
      messages: [
        {
          id: 1,
          text: "Thanks for visiting our display.",
          sender: "received"
        }
      ]
    }
  ];

  function getConversation(id) {
    return conversations.find(item => item.id === id);
  }

  function renderConversations() {
    if (!conversationList) return;

    conversationList.replaceChildren();

    conversations.forEach(conversation => {
      const item = document.createElement("button");

      item.type = "button";
      item.className = "conversation-item";

      if (conversation.id === activeConversationId) {
        item.classList.add("active");
      }

      const avatar = document.createElement("span");
      avatar.className = "conversation-avatar";
      avatar.textContent = conversation.avatar;

      const details = document.createElement("span");
      details.className = "conversation-details";

      const name = document.createElement("strong");
      name.textContent = conversation.name;

      const preview = document.createElement("span");
      preview.className = "conversation-preview";

      const lastMessage =
        conversation.messages[conversation.messages.length - 1];

      preview.textContent = lastMessage
        ? lastMessage.text
        : "No messages yet";

      details.append(name, preview);
      item.append(avatar, details);

      item.addEventListener("click", () => {
        openConversation(conversation.id);
      });

      conversationList.appendChild(item);
    });
  }

  function renderMessageHistory(conversation) {
    if (!messageHistory) return;

    messageHistory.replaceChildren();

    if (!conversation.messages.length) {
      const empty = document.createElement("p");
      empty.className = "message-empty";
      empty.textContent = "Start a conversation.";

      messageHistory.appendChild(empty);
      return;
    }

    conversation.messages.forEach(message => {
      const bubble = document.createElement("div");

      bubble.className =
        `message-bubble ${message.sender}`;

      bubble.textContent = message.text;

      messageHistory.appendChild(bubble);
    });

    messageHistory.scrollTop = messageHistory.scrollHeight;
  }

  function openConversation(conversationId) {
    const conversation = getConversation(conversationId);

    if (!conversation) return;

    activeConversationId = conversationId;

    if (conversationAvatar) {
      conversationAvatar.textContent = conversation.avatar;
    }

    if (conversationName) {
      conversationName.textContent = conversation.name;
    }

    if (conversationStatus) {
      conversationStatus.textContent = conversation.status;
    }

    if (messageInput) {
      messageInput.disabled = false;
    }

    if (sendMessageButton) {
      sendMessageButton.disabled = false;
    }

    renderMessageHistory(conversation);
    renderConversations();
  }

  /*
    SEND A LOCAL DEMONSTRATION MESSAGE
  */

  messageForm?.addEventListener("submit", event => {
    event.preventDefault();

    const conversation = getConversation(activeConversationId);

    if (!conversation || !messageInput) return;

    const text = messageInput.value.trim();

    if (!text) return;

    conversation.messages.push({
      id: Date.now(),
      text,
      sender: "sent"
    });

    messageInput.value = "";

    renderMessageHistory(conversation);
    renderConversations();
  });

  /*
    INITIAL VIEW

    The globe remains the starting environment.
  */

  const initialHash = window.location.hash;

  const initialSection = Array.from(viewSections).find(
    section => `#${section.id}` === initialHash
  );

  if (initialSection) {
    showView(initialSection.dataset.view);
  } else {
    showView("world");
  }

  console.log("LinkShop views initialized.");
})();