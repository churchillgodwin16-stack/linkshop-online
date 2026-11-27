/* =========================================================
   LINKSHOP ONLINE — PROFILE, MESSAGING AND VIEW NAVIGATION
   Added without replacing the existing geographical engine.
   ========================================================= */

(function linkShopViews() {
  "use strict";

  const worldView = document.getElementById("worldView");
  const profileView = document.getElementById("profileView");
  const messagesView = document.getElementById("messages");

  if (!worldView || !profileView || !messagesView) {
    console.warn("LinkShop views: one or more view sections are missing.");
    return;
  }

  let currentProfilePost = null;
  let currentConversationId = null;

  /* -------------------------------------------------------
     VIEW NAVIGATION
     ------------------------------------------------------- */

  function showWorldView(scrollToTop = true) {
    worldView.hidden = false;
    profileView.hidden = true;
    messagesView.hidden = true;

    document.body.classList.remove("profile-active", "messages-active");

    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (typeof scheduleDisplayLayout === "function") {
      setTimeout(() => scheduleDisplayLayout(), 100);
    }
  }

  function showProfileView() {
    worldView.hidden = true;
    profileView.hidden = false;
    messagesView.hidden = true;

    document.body.classList.add("profile-active");
    document.body.classList.remove("messages-active");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showMessagesView() {
    worldView.hidden = true;
    profileView.hidden = true;
    messagesView.hidden = false;

    document.body.classList.remove("profile-active");
    document.body.classList.add("messages-active");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* -------------------------------------------------------
     PROFILE CONTENT
     ------------------------------------------------------- */

  function openProfile(post) {
    if (!post || post.isContinentPlaceholder) return;

    currentProfilePost = post;
    activePost = post;

    const profilePosts = allPosts
      .filter(item => item.city === post.city)
      .slice(0, 10);

    if (!profilePosts.some(item => item.id === post.id)) {
      profilePosts.unshift(post);
    }

    const avatar = document.getElementById("profileAvatar");
    const name = document.getElementById("profileName");
    const username = document.getElementById("profileUsername");
    const location = document.getElementById("profileLocation");
    const description = document.getElementById("profileDescription");
    const accountType = document.getElementById("profileAccountType");

    if (avatar) {
      avatar.src = post.image;
      avatar.alt = post.demoAccount;
    }

    if (name) name.textContent = post.demoAccount.replace("@", "");
    if (username) username.textContent = post.demoAccount;

    if (location) {
      location.textContent = [post.city, post.country]
        .filter(Boolean)
        .join(", ");
    }

    if (description) {
      description.textContent =
        `Welcome to ${post.demoAccount}'s LinkShop page. ` +
        `${post.description} Explore the content and discover more.`;
    }

    if (accountType) {
      accountType.textContent = `${post.type} · ${post.category}`;
    }

    const rack = document.getElementById("profileContentRack");
    const count = document.getElementById("profileContentCount");
    const mainImage = document.getElementById("profileMainImage");
    const mainVideo = document.getElementById("profileMainVideo");
    const placeholder = document.getElementById("profileMediaPlaceholder");
    const title = document.getElementById("profilePostTitle");
    const postDescription = document.getElementById("profilePostDescription");

    if (rack) {
      rack.replaceChildren();

      profilePosts.forEach((item, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "profile-rack-item";
        button.setAttribute("aria-label", `View ${item.name}`);

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;
        image.loading = "lazy";

        const label = document.createElement("span");
        label.textContent = index === 0 ? "Featured" : item.category;

        button.append(image, label);

        button.addEventListener("click", () => {
          selectProfilePost(item, button);
        });

        rack.appendChild(button);
      });
    }

    if (count) {
      count.textContent = `${profilePosts.length} content displays`;
    }

    function selectProfilePost(selectedPost, selectedButton) {
      currentProfilePost = selectedPost;

      if (mainImage) {
        mainImage.src = selectedPost.image;
        mainImage.alt = selectedPost.name;
        mainImage.hidden = false;
      }

      if (mainVideo) {
        mainVideo.pause();
        mainVideo.hidden = true;
      }

      if (placeholder) placeholder.hidden = true;

      if (title) title.textContent = selectedPost.name;

      if (postDescription) {
        postDescription.textContent = selectedPost.description;
      }

      rack?.querySelectorAll(".profile-rack-item").forEach(item => {
        item.classList.remove("active");
      });

      selectedButton?.classList.add("active");
    }

    const firstButton = rack?.querySelector(".profile-rack-item");

    if (firstButton) {
      selectProfilePost(profilePosts[0], firstButton);
    } else {
      if (mainImage) mainImage.hidden = true;
      if (mainVideo) mainVideo.hidden = true;
      if (placeholder) placeholder.hidden = false;
      if (title) title.textContent = "Welcome to this page";
      if (postDescription) {
        postDescription.textContent = "Content will appear here.";
      }
    }

    const callButton = document.getElementById("profileCallButton");
    const manageButton = document.getElementById("profileManageButton");

    // Demo profiles do not have verified phone numbers or owner access.
    if (callButton) callButton.hidden = true;
    if (manageButton) manageButton.hidden = true;

    showProfileView();
  }

  /* Replace the old full-screen showroom action with profile opening. */
  openPost = function(post) {
    if (!post || !prominentIds.has(post.id)) return;
    openProfile(post);
  };

  /* -------------------------------------------------------
     DEMONSTRATION CONVERSATIONS
     ------------------------------------------------------- */

  const conversations = [
    {
      id: "conversation-1",
      name: "LinkShop Support",
      username: "@linkshop_support",
      status: "Demo conversation",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      messages: [
        {
          text: "Welcome to LinkShop Online.",
          direction: "received",
          time: "10:20"
        },
        {
          text: "This is your messaging space.",
          direction: "received",
          time: "10:21"
        }
      ]
    },
    {
      id: "conversation-2",
      name: "Fashion Store",
      username: "@fashion_store",
      status: "Demo conversation",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150",
      messages: [
        {
          text: "Hello! Welcome to our shop.",
          direction: "received",
          time: "09:45"
        }
      ]
    },
    {
      id: "conversation-3",
      name: "Creative Studio",
      username: "@creative_studio",
      status: "Demo conversation",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      messages: [
        {
          text: "Thanks for visiting our page.",
          direction: "received",
          time: "Yesterday"
        }
      ]
    }
  ];

  /* -------------------------------------------------------
     BUILD MESSAGING LAYOUT
     ------------------------------------------------------- */

  const conversationSearch = document.getElementById("conversationSearch");
  const conversationList = document.getElementById("conversationList");
  const conversationCount = document.getElementById("conversationCount");
  const chatMessages = document.getElementById("chatMessages");
  const messageForm = document.getElementById("messageForm");
  const messageInput = document.getElementById("messageInput");

  const activeAvatar = document.getElementById("activeConversationAvatar");
  const activeName = document.getElementById("activeConversationName");
  const activeStatus = document.getElementById("activeConversationStatus");

  function arrangeMessagesLayout() {
    if (!conversationList || !chatMessages) return;

    const shell = document.createElement("div");
    shell.className = "messages-shell";

    const sidebar = document.createElement("aside");
    sidebar.className = "conversation-sidebar";

    const chatPanel = document.createElement("main");
    chatPanel.className = "chat-panel";

    const sidebarHeader = document.createElement("div");
    sidebarHeader.className = "messages-sidebar-header";

    const sidebarTitle = document.createElement("h2");
    sidebarTitle.textContent = "Messages";

    const backButton = document.getElementById("messagesBackButton");
    const settingsButton = document.getElementById("messagesSettingsButton");

    if (backButton) sidebarHeader.appendChild(backButton);
    sidebarHeader.appendChild(sidebarTitle);

    if (settingsButton) sidebarHeader.appendChild(settingsButton);

    const header = document.createElement("div");
    header.className = "chat-header";

    const mobileBack = document.getElementById("mobileConversationBack");
    const optionsButton = document.getElementById("chatOptionsButton");

    if (mobileBack) header.appendChild(mobileBack);
    if (activeAvatar) header.appendChild(activeAvatar);

    const person = document.createElement("div");
    person.className = "chat-person";

    if (activeName) person.appendChild(activeName);
    if (activeStatus) person.appendChild(activeStatus);

    header.appendChild(person);

    if (optionsButton) header.appendChild(optionsButton);

    sidebar.appendChild(sidebarHeader);

    if (conversationSearch) sidebar.appendChild(conversationSearch);
    sidebar.appendChild(conversationList);

    chatPanel.appendChild(header);
    chatPanel.appendChild(chatMessages);

    if (messageForm) chatPanel.appendChild(messageForm);

    shell.append(sidebar, chatPanel);

    messagesView.replaceChildren(shell);

    messagesView.dataset.layoutReady = "true";

    if (mobileBack) {
      mobileBack.addEventListener("click", () => {
        sidebar.hidden = false;
        chatPanel.hidden = true;
      });
    }

    if (window.innerWidth <= 600) {
      chatPanel.hidden = true;
    }
  }

  function renderConversationList(filter = "") {
    if (!conversationList) return;

    conversationList.replaceChildren();

    const matching = conversations.filter(conversation => {
      const searchText =
        `${conversation.name} ${conversation.username}`.toLowerCase();

      return searchText.includes(filter.toLowerCase());
    });

    if (conversationCount) {
      conversationCount.textContent = `${matching.length} conversations`;
    }

    matching.forEach(conversation => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "conversation-item";

      if (conversation.id === currentConversationId) {
        button.classList.add("active");
      }

      const avatar = document.createElement("img");
      avatar.src = conversation.avatar;
      avatar.alt = "";
      avatar.className = "conversation-avatar";

      const details = document.createElement("div");
      details.className = "conversation-details";

      const personName = document.createElement("strong");
      personName.textContent = conversation.name;

      const latest = document.createElement("span");
      const lastMessage =
        conversation.messages[conversation.messages.length - 1];

      latest.textContent = lastMessage
        ? lastMessage.text
        : "Start a conversation";

      details.append(personName, latest);
      button.append(avatar, details);

      button.addEventListener("click", () => {
        openConversation(conversation.id);

        if (window.innerWidth <= 600) {
          const sidebar = messagesView.querySelector(".conversation-sidebar");
          const panel = messagesView.querySelector(".chat-panel");

          if (sidebar) sidebar.hidden = true;
          if (panel) panel.hidden = false;
        }
      });

      conversationList.appendChild(button);
    });
  }

  function renderChatMessages(conversation) {
    if (!chatMessages) return;

    chatMessages.replaceChildren();

    conversation.messages.forEach(message => {
      const row = document.createElement("div");
      row.className = `message-row ${message.direction}`;

      const bubble = document.createElement("div");
      bubble.className = "message-bubble";
      bubble.textContent = message.text;

      const time = document.createElement("span");
      time.className = "message-time";
      time.textContent = message.time || "";

      bubble.appendChild(time);
      row.appendChild(bubble);
      chatMessages.appendChild(row);
    });

    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function openConversation(id) {
    const conversation = conversations.find(item => item.id === id);
    if (!conversation) return;

    currentConversationId = id;

    if (activeAvatar) {
      activeAvatar.src = conversation.avatar;
      activeAvatar.alt = conversation.name;
    }

    if (activeName) activeName.textContent = conversation.name;
    if (activeStatus) activeStatus.textContent = conversation.status;

    renderChatMessages(conversation);
    renderConversationList(conversationSearch?.value || "");
  }

  function openMessagesWithProfile(post) {
    showMessagesView();

    arrangeMessagesLayout();

    let conversation = conversations.find(item =>
      item.name === post.demoAccount.replace("@", "")
    );

    if (!conversation) {
      conversation = {
        id: `profile-${post.id}`,
        name: post.demoAccount.replace("@", ""),
        username: post.demoAccount,
        status: "Demo conversation",
        avatar: post.image,
        messages: [
          {
            text: `Hello! Welcome to ${post.demoAccount}.`,
            direction: "received",
            time: "Now"
          }
        ]
      };

      conversations.unshift(conversation);
    }

    renderConversationList();
    openConversation(conversation.id);

    const sidebar = messagesView.querySelector(".conversation-sidebar");
    const panel = messagesView.querySelector(".chat-panel");

    if (window.innerWidth <= 600) {
      if (sidebar) sidebar.hidden = true;
      if (panel) panel.hidden = false;
    }
  }

  /* -------------------------------------------------------
     MESSAGE SENDING — LOCAL DEMO ONLY
     ------------------------------------------------------- */

  if (messageForm && messageInput) {
    messageForm.addEventListener("submit", event => {
      event.preventDefault();

      const text = messageInput.value.trim();
      if (!text || !currentConversationId) return;

      const conversation = conversations.find(item =>
        item.id === currentConversationId
      );

      if (!conversation) return;

      conversation.messages.push({
        text,
        direction: "sent",
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        })
      });

      messageInput.value = "";

      renderChatMessages(conversation);
      renderConversationList(conversationSearch?.value || "");
    });
  }

  conversationSearch?.addEventListener("input", () => {
    renderConversationList(conversationSearch.value);
  });

  /* -------------------------------------------------------
     PROFILE BUTTONS AND BACK BUTTONS
     ------------------------------------------------------- */

  document.getElementById("profileBackButton")
    ?.addEventListener("click", () => showWorldView());

  document.getElementById("messagesBackButton")
    ?.addEventListener("click", () => showWorldView());

  document.getElementById("profileMessageButton")
    ?.addEventListener("click", () => {
      if (currentProfilePost) {
        openMessagesWithProfile(currentProfilePost);
      }
    });

  /* -------------------------------------------------------
     MAIN NAVIGATION
     ------------------------------------------------------- */

  document.querySelectorAll(
    '.main-nav a, .site-nav a, .site-header nav a'
  ).forEach(link => {
    link.addEventListener("click", event => {
      const target = link.getAttribute("href");
      if (!target || !target.startsWith("#")) return;

      if (target === "#messages") {
        event.preventDefault();
        showMessagesView();
        arrangeMessagesLayout();
        renderConversationList();

        if (!currentConversationId && conversations.length) {
          openConversation(conversations[0].id);
        }

        return;
      }

      if (target === "#profileView") {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      showWorldView(false);

      requestAnimationFrame(() => {
        const destination = document.querySelector(target);

        if (destination) {
          destination.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      });
    });
  });

  /* -------------------------------------------------------
     INITIALIZE MESSAGING
     ------------------------------------------------------- */

  arrangeMessagesLayout();
  renderConversationList();

  if (conversations.length) {
    openConversation(conversations[0].id);
  }

  console.log("LinkShop profile and messaging views initialized.");

})();
Integrate profile and messaging views with globe discovery