
"use strict";

/* WORLDVIEW — Globe, creators, My Space, media, messages and settings */

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const STORE = "worldview_demo_v1";

const photos = [
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=700",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=700",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=700",
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=700",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=700",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700",
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=700",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=700"
];
const videos = [
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  "https://www.w3schools.com/html/mov_bbb.mp4"
];

const cities = [
 ["Lagos",6.5244,3.3792,"Africa"],["Abuja",9.0765,7.3986,"Africa"],
 ["Accra",5.6037,-0.187,"Africa"],["Nairobi",-1.2921,36.8219,"Africa"],
 ["Cape Town",-33.9249,18.4241,"Africa"],["Cairo",30.0444,31.2357,"Africa"],
 ["London",51.5072,-0.1276,"Europe"],["Paris",48.8566,2.3522,"Europe"],
 ["Rome",41.9028,12.4964,"Europe"],["Berlin",52.52,13.405,"Europe"],
 ["Madrid",40.4168,-3.7038,"Europe"],["Amsterdam",52.3676,4.9041,"Europe"],
 ["New York",40.7128,-74.006,"North America"],["Toronto",43.6532,-79.3832,"North America"],
 ["Los Angeles",34.0522,-118.2437,"North America"],["Mexico City",19.4326,-99.1332,"North America"],
 ["Rio de Janeiro",-22.9068,-43.1729,"South America"],["São Paulo",-23.5505,-46.6333,"South America"],
 ["Buenos Aires",-34.6037,-58.3816,"South America"],["Lima",-12.0464,-77.0428,"South America"],
 ["Tokyo",35.6762,139.6503,"Asia"],["Dubai",25.2048,55.2708,"Asia"],
 ["Mumbai",19.076,72.8777,"Asia"],["Singapore",1.3521,103.8198,"Asia"],
 ["Seoul",37.5665,126.978,"Asia"],["Beijing",39.9042,116.4074,"Asia"],
 ["Sydney",-33.8688,151.2093,"Oceania"],["Melbourne",-37.8136,144.9631,"Oceania"],
 ["Auckland",-36.8509,174.7645,"Oceania"],["Suva",-18.1248,178.4501,"Oceania"]
];

const creatorNames = [
 "Amara James","Daniel Cole","Maya Williams","Tunde Bello","Zara Okafor",
 "David Mensah","Aisha Khan","Leo Martin","Nia Johnson","Kelechi Obi"
];

let saved = loadStore();
let posts = saved.posts || [];
let creators = saved.creators || [];
let conversations = saved.conversations || {};
let currentScreen = "home";
let previousScreen = "home";
let currentCreator = null;
let currentPostList = [];
let currentPostIndex = 0;
let currentChat = null;
let globe = null;
let globePOV = {lat:15,lng:10,altitude:2.2};
let globeReady = false;
let selectedContinent = "All";
let userProfile = saved.profile || {
  name:"Your Name",username:"yourworld",bio:"My world, my moments.",
  avatar:photos[1],followers:0,following:0
};

function loadStore(){
  try{return JSON.parse(localStorage.getItem(STORE)) || {};}
  catch(e){return {};}
}
function persist(){
  try{
    localStorage.setItem(STORE,JSON.stringify({
      posts,creators,conversations,profile:userProfile
    }));
  }catch(e){console.warn("Storage limit reached. Try a smaller media file.");}
}
function escapeHTML(value=""){
  return String(value).replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}
function showScreen(id){
  const target = document.getElementById(id);
  if(!target)return;
  $$(".screen").forEach(s=>s.classList.remove("active"));
  target.classList.add("active");
  currentScreen=id;
  $("#bottomNavigation").style.display =
    ["profileScreen","mediaViewerScreen","settingsScreen","businessDetail"].includes(id) ? "none":"flex";
  $$(".bottom-nav button").forEach(b=>b.classList.remove("selected"));
  if(id==="home")$("#navExplore").classList.add("selected");
  if(id==="searchScreen")$("#navSearch").classList.add("selected");
  if(id==="skyViewScreen")$("#navProfile").classList.add("selected");
  if(id==="messagesScreen")$("#navMessages").classList.add("selected");
  if(id==="home")restoreGlobe();
}
function saveGlobePosition(){
  if(!globeReady)return;
  try{globePOV=globe.pointOfView();}catch(e){}
}
function restoreGlobe(){
  if(!globeReady)return;
  requestAnimationFrame(()=>{
    const stage=$(".world-stage");
    if(stage && globe){
      globe.width(stage.clientWidth).height(stage.clientHeight);
      globe.pointOfView(globePOV,500);
    }
  });
}
function openPrevious(){
  showScreen(previousScreen || "home");
}
function setPrevious(){
  previousScreen=currentScreen;
}

/* ---------- Demo creators and geographical posts ---------- */

if(!creators.length){
  creators=creatorNames.map((name,i)=>({
    id:"creator-"+i,name,username:name.toLowerCase().replace(/\s/g,""),
    bio:[
      "Sharing everyday moments from around the world.",
      "Travel, culture, people and new experiences.",
      "Discovering beautiful places and real stories."
    ][i%3],
    avatar:photos[i%photos.length],
    posts:[]
  }));
}
if(!posts.length){
  let id=0;
  for(let i=0;i<2000;i++){
    const city=cities[i%cities.length];
    const creator=creators[i%creators.length];
    const isVideo=i%5===0;
    posts.push({
      id:"world-"+id++,creatorId:creator.id,creator:creator.name,
      username:creator.username,avatar:creator.avatar,
      title:`A moment from ${city[0]}`,
      caption:`Discovering ${city[0]} and sharing a moment with the WORLDVIEW community.`,
      city:city[0],lat:city[1]+((i%9)-4)*.035,
      lng:city[2]+((i%11)-5)*.035,continent:city[3],
      type:isVideo?"video":"image",
      media:isVideo?videos[i%videos.length]:photos[i%photos.length],
      likes:0,comments:[],createdAt:Date.now()-i*1000
    });
  }
}
creators.forEach(c=>{
  if(!Array.isArray(c.posts))c.posts=[];
});
persist();

/* ---------- Globe ---------- */

function initGlobe(){
  const host=$("#globeViz");
  if(!host || typeof Globe!=="function")return;

  const points=posts.slice(0,2000).map(p=>({
    lat:p.lat,lng:p.lng,size:.12,color:p.type==="video"?"#36d6c2":"#5d9eff",
    post:p
  }));

  globe=Globe()(host)
    .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
    .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
    .backgroundColor("rgba(0,0,0,0)")
    .showAtmosphere(true)
    .atmosphereColor("#3a9bdb")
    .atmosphereAltitude(.18)
    .pointsData(points)
    .pointLat(d=>d.lat)
    .pointLng(d=>d.lng)
    .pointAltitude(.012)
    .pointRadius(d=>d.size)
    .pointColor(d=>d.color)
    .onPointClick(d=>openCreator(d.post.creatorId,d.post));

  globe.width(host.clientWidth).height(host.clientHeight);
  globe.pointOfView(globePOV);
  globe.controls().autoRotate=true;
  globe.controls().autoRotateSpeed=.32;
  globe.controls().enableDamping=true;
  globeReady=true;
  addGlobeBillboards();
  window.addEventListener("resize",restoreGlobe);
}

function addGlobeBillboards(){
  const layer=$("#linkshop-discovery-layer");
  if(!layer)return;
  layer.innerHTML="";
  const featured=posts.filter((p,i)=>i%90===0).slice(0,18);
  featured.forEach(post=>{
    const card=document.createElement("button");
    card.className="globe-business";
    card.innerHTML=post.type==="video"
      ? `<video muted playsinline preload="metadata" src="${post.media}"></video><strong>${escapeHTML(post.city)}</strong><small>${escapeHTML(post.creator)}</small>`
      : `<img src="${post.media}" alt=""><strong>${escapeHTML(post.city)}</strong><small>${escapeHTML(post.creator)}</small>`;
    card.addEventListener("click",()=>openCreator(post.creatorId,post));
    layer.appendChild(card);
  });
  const videosOnGlobe=$$("video",layer);
  videosOnGlobe.forEach(v=>{
    v.muted=true;v.playsInline=true;
    const play=v.play();
    if(play && play.catch)play.catch(()=>{});
  });
  positionBillboards();
}
function positionBillboards(){
  const layer=$("#linkshop-discovery-layer");
  if(!globeReady||!layer||!globe)return;
  const cards=$$(".globe-business",layer);
  cards.forEach((card,i)=>{
    const p=posts.filter((x,n)=>n%90===0)[i];
    if(!p)return;
    const point=globe.getScreenCoords(p.lat,p.lng,.04);
    if(point && Number.isFinite(point.x) && Number.isFinite(point.y)){
      card.style.left=point.x+"px";
      card.style.top=point.y+"px";
      card.style.display="block";
    }else card.style.display="none";
  });
  requestAnimationFrame(positionBillboards);
}

function setupJoystick(){
  const pad=$(".joy-ring"),knob=$("#joyKnob");
  if(!pad||!knob)return;
  let active=false,origin=null;
  function move(e){
    if(!active)return;
    const r=pad.getBoundingClientRect();
    const x=e.clientX-(r.left+r.width/2);
    const y=e.clientY-(r.top+r.height/2);
    const max=25,dist=Math.hypot(x,y)||1;
    const dx=x/dist*Math.min(max,dist),dy=y/dist*Math.min(max,dist);
    knob.style.transform=`translate(${dx}px,${dy}px)`;
    if(globeReady){
      const pov=globe.pointOfView();
      globe.pointOfView({
        lat:Math.max(-80,Math.min(80,pov.lat-dy*.16)),
        lng:pov.lng+dx*.16,
        altitude:pov.altitude
      },0);
    }
  }
  function stop(){
    active=false;knob.style.transform="";
    window.removeEventListener("pointermove",move);
    window.removeEventListener("pointerup",stop);
  }
  pad.addEventListener("pointerdown",e=>{
    active=true;pad.setPointerCapture?.(e.pointerId);
    window.addEventListener("pointermove",move);
    window.addEventListener("pointerup",stop);
  });
}
function setupGlobeButtons(){
  $("#zoomIn").onclick=()=>zoomGlobe(-.5);
  $("#zoomOut").onclick=()=>zoomGlobe(.5);
  $("#resetGlobe").onclick=()=>{
    globePOV={lat:15,lng:10,altitude:2.2};
    if(globeReady)globe.pointOfView(globePOV,700);
  };
}
function zoomGlobe(change){
  if(!globeReady)return;
  const p=globe.pointOfView();
  globe.pointOfView({...p,altitude:Math.max(.7,Math.min(5,p.altitude+change))},350);
}

/* ---------- Continents and discovery feed ---------- */

const continents=["All","Africa","Europe","Asia","North America","South America","Oceania"];
function renderContinents(){
  $("#continentStrip").innerHTML=continents.map(c=>
    `<button class="${selectedContinent===c?"active":""}" data-continent="${c}">${c}</button>`
  ).join("");
  $$("[data-continent]").forEach(b=>b.onclick=()=>{
    selectedContinent=b.dataset.continent;
    $("#viewLabel").textContent=selectedContinent==="All"?"Global View":selectedContinent;
    renderContinents();renderFeed();
    if(globeReady && selectedContinent!=="All"){
      const city=cities.find(c=>c[3]===selectedContinent);
      if(city)globe.pointOfView({lat:city[1],lng:city[2],altitude:1.8},700);
    }
  });
}
function renderFeed(){
  const list=posts.filter(p=>selectedContinent==="All"||p.continent===selectedContinent).slice(0,60);
  $("#discoverFeed").innerHTML=list.map(p=>`
    <article class="feed-card" data-post="${p.id}">
      ${p.type==="video"?`<video muted playsinline preload="metadata" src="${p.media}"></video>`:`<img loading="lazy" src="${p.media}" alt="">`}
      <div><strong>${escapeHTML(p.title)}</strong><p>${escapeHTML(p.creator)} · ${escapeHTML(p.city)}</p></div>
    </article>`).join("");
  $$(".feed-card").forEach(card=>card.onclick=()=>{
    const p=posts.find(x=>x.id===card.dataset.post);
    if(p)openCreator(p.creatorId,p);
  });
}

/* ---------- Profiles ---------- */

function getCreator(id){
  if(id==="owner")return {
    id:"owner",name:userProfile.name,username:userProfile.username,
    bio:userProfile.bio,avatar:userProfile.avatar,
    posts:posts.filter(p=>p.owner)
  };
  return creators.find(c=>c.id===id)||creators[0];
}
function creatorPosts(id){
  if(id==="owner")return posts.filter(p=>p.owner);
  const c=getCreator(id);
  const own=posts.filter(p=>p.creatorId===id && !p.owner);
  return own.length?own:posts.filter(p=>p.creatorId===id).slice(0,12);
}
function openCreator(id,selectedPost){
  saveGlobePosition();setPrevious();
  currentCreator=id;
  const c=getCreator(id);
  const list=creatorPosts(id);
  if(selectedPost && !list.some(p=>p.id===selectedPost.id))list.unshift(selectedPost);
  currentPostList=list.length?list:[{
    id:"empty",creatorId:id,creator:c.name,title:"Welcome",
    caption:"This creator has not shared any posts yet.",
    type:"image",media:c.avatar,comments:[]
  }];
  $("#profileTitle").textContent=c.name;
  $("#profileName").textContent=c.name;
  $("#profileBio").textContent=c.bio||"";
  $("#profileAvatar").src=c.avatar;
  $("#profilePostCount").textContent=list.length+" posts";
  renderProfileThumbnails();
  showScreen("profileScreen");
}
function renderProfileThumbnails(){
  $("#profileThumbnails").innerHTML=currentPostList.map((p,i)=>`
    <button class="${i===0?"active":""}" data-index="${i}">
      <img src="${p.type==="image"?p.media:(p.thumbnail||photos[i%photos.length])}" alt="">
    </button>`).join("");
  $$("[data-index]",$("#profileThumbnails")).forEach(b=>b.onclick=()=>{
    currentPostIndex=Number(b.dataset.index);
    openViewer(currentPostIndex,"profileScreen");
  });
  if(currentPostList.length){
    const p=currentPostList[0];
    $("#profileMainViewer").innerHTML=mediaMarkup(p);
    $("#profileMainViewer").onclick=()=>openViewer(0,"profileScreen");
  }
}
function mediaMarkup(p){
  return p.type==="video"
    ? `<video controls playsinline preload="metadata" src="${p.media}"></video>`
    : `<img src="${p.media}" alt="${escapeHTML(p.title||"Post")}">`;
}

/* ---------- Full media viewer ---------- */

let viewerReturnScreen="profileScreen";
function openViewer(index,returnTo){
  viewerReturnScreen=returnTo||currentScreen;
  currentPostIndex=Math.max(0,Math.min(index,currentPostList.length-1));
  renderViewer();
  showScreen("mediaViewerScreen");
}
function renderViewer(){
  const p=currentPostList[currentPostIndex];
  if(!p)return;
  $("#viewerCreator").textContent=p.creator||userProfile.name;
  $("#viewerMedia").innerHTML=mediaMarkup(p);
  $("#viewerCaptionTitle").textContent=p.title||"";
  $("#viewerCaption").textContent=p.caption||"";
  $("#viewerCounter").textContent=`${currentPostIndex+1} / ${currentPostList.length}`;
  $("#viewerLike").textContent=p.liked?"♥ Liked":"♡ Like";
  $("#viewerSave").textContent=p.saved?"★ Saved":"☆ Save";
  $("#viewerComments").innerHTML=(p.comments||[]).map(c=>
    `<p><strong>${escapeHTML(c.name||"Member")}:</strong> ${escapeHTML(c.text)}</p>`
  ).join("");
}
function viewerMove(step){
  currentPostIndex=(currentPostIndex+step+currentPostList.length)%currentPostList.length;
  renderViewer();
}
$("#viewerBack").onclick=()=>showScreen(viewerReturnScreen);
$("#viewerPrevious").onclick=()=>viewerMove(-1);
$("#viewerNext").onclick=()=>viewerMove(1);
$("#viewerLike").onclick=()=>{
  const p=currentPostList[currentPostIndex];p.liked=!p.liked;
  p.likes=(p.likes||0)+(p.liked?1:-1);persist();renderViewer();
};
$("#viewerSave").onclick=()=>{
  const p=currentPostList[currentPostIndex];p.saved=!p.saved;persist();renderViewer();
};
$("#viewerShare").onclick=async()=>{
  const p=currentPostList[currentPostIndex];
  const share={title:p.title||"WORLDVIEW post",text:p.caption||"",url:location.href};
  if(navigator.share){try{await navigator.share(share);}catch(e){}}
  else if(navigator.clipboard){navigator.clipboard.writeText(share.text+" "+share.url).then(()=>alert("Link copied."));}
  else alert("Sharing is not supported on this browser.");
};
$("#viewerComment").onclick=()=>$("#commentInput").focus();
$("#commentForm").onsubmit=e=>{
  e.preventDefault();
  const input=$("#commentInput"),value=input.value.trim();
  if(!value)return;
  const p=currentPostList[currentPostIndex];
  p.comments=p.comments||[];
  p.comments.push({name:userProfile.name,text:value});
  input.value="";persist();renderViewer();
};

/* ---------- My Space and local post upload ---------- */

function renderMySpace(){
  $("#skyViewName").textContent=userProfile.name;
  $("#skyViewUsername").textContent="@"+userProfile.username;
  $("#skyViewBio").textContent=userProfile.bio;
  $("#skyViewAvatar").src=userProfile.avatar;
  $("#settingsAvatar").src=userProfile.avatar;
  $("#settingsProfileName").textContent=userProfile.name;
  $("#settingsProfileUsername").textContent="@"+userProfile.username;
  const mine=posts.filter(p=>p.owner);
  $("#skyViewPosts").textContent=mine.length+" posts";
  $("#skyViewFollowers").textContent=userProfile.followers+" followers";
  $("#skyViewFollowing").textContent=userProfile.following+" following";
  $("#skyViewGallery").innerHTML=mine.map(p=>`
    <button data-mypost="${p.id}">${p.type==="video"
      ?`<video muted playsinline src="${p.media}"></video>`
      :`<img src="${p.media}" alt="">`}</button>`).join("")||'<div class="empty-state">Your posts will appear here.</div>';
  $$("[data-mypost]").forEach(b=>b.onclick=()=>{
    currentPostList=mine;openViewer(mine.findIndex(p=>p.id===b.dataset.mypost),"skyViewScreen");
  });
  const savedPosts=posts.filter(p=>p.saved);
  $("#skyViewSaved").innerHTML=savedPosts.map(p=>
    `<button data-saved="${p.id}"><img src="${p.type==="image"?p.media:(p.thumbnail||photos[0])}" alt=""></button>`
  ).join("")||'<div class="empty-state">Your saved posts will appear here.</div>';
  $$("[data-saved]").forEach(b=>b.onclick=()=>{
    currentPostList=savedPosts;openViewer(savedPosts.findIndex(p=>p.id===b.dataset.saved),"skyViewScreen");
  });
}
function openMySpace(){saveGlobePosition();renderMySpace();showScreen("skyViewScreen");}
$("#navProfile").onclick=openMySpace;
$("#mySpaceShortcut").onclick=openMySpace;
$("#skyViewBack").onclick=()=>showScreen("home");
$("#createPostButton").onclick=()=>$("#postFileInput").click();
$("#postFileInput").onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>4*1024*1024){
    alert("Please choose a file smaller than 4 MB for this device demo.");
    e.target.value="";return;
  }
  const reader=new FileReader();
  reader.onload=()=>{
    const media=reader.result;
    const post={
      id:"my-"+Date.now(),owner:true,creatorId:"owner",
      creator:userProfile.name,username:userProfile.username,
      title:file.name,caption:"",type:file.type.startsWith("video")?"video":"image",
      media,city:"My Space",continent:"Personal",lat:0,lng:0,
      likes:0,comments:[],createdAt:Date.now()
    };
    posts.unshift(post);persist();renderMySpace();
    alert("Your post has been added to My Space on this device.");
  };
  reader.readAsDataURL(file);
  e.target.value="";
};

/* ---------- Edit profile ---------- */

function editProfileForm(){
  $("#settingsDetailTitle").textContent="Edit profile";
  $("#settingsDetailContent").innerHTML=`
    <label>Name</label><input id="editName" value="${escapeHTML(userProfile.name)}">
    <label>Username</label><input id="editUsername" value="${escapeHTML(userProfile.username)}">
    <label>Bio</label><textarea id="editBio" rows="4">${escapeHTML(userProfile.bio)}</textarea>
    <button id="saveProfile">Save profile</button>
    <button id="changeAvatar">Change profile photo</button>`;
  $("#saveProfile").onclick=()=>{
    userProfile.name=$("#editName").value.trim()||userProfile.name;
    userProfile.username=$("#editUsername").value.trim().replace(/^@/,"")||userProfile.username;
    userProfile.bio=$("#editBio").value.trim();
    persist();renderMySpace();$("#settingsProfileName").textContent=userProfile.name;
    alert("Profile saved on this device.");
    showScreen("skyViewScreen");
  };
  $("#changeAvatar").onclick=()=>$("#avatarFileInput").click();
}
$("#avatarFileInput").onchange=e=>{
  const file=e.target.files[0];if(!file)return;
  if(file.size>2*1024*1024){alert("Choose an image smaller than 2 MB.");return;}
  const reader=new FileReader();
  reader.onload=()=>{userProfile.avatar=reader.result;persist();renderMySpace();};
  reader.readAsDataURL(file);e.target.value="";
};

/* ---------- Messages: one submit handler, no double-send ---------- */

function openMessages(){
  setPrevious();renderConversations();
  $("#messagesListView").hidden=false;
  $("#activeChatView").hidden=true;
  $("#newMessageView").hidden=true;
  showScreen("messagesScreen");
}
function renderConversations(){
  const entries=Object.entries(conversations);
  $("#conversationsList").innerHTML=entries.map(([id,items])=>{
    const c=getCreator(id);
    const last=items[items.length-1];
    return `<div class="conversation-row" data-chat="${id}">
      <img src="${c.avatar}" alt=""><div><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(last?.text||"Start a conversation")}</small></div>
    </div>`;
  }).join("")||'<div class="empty-state">Your conversations will appear here.</div>';
  $$("[data-chat]").forEach(b=>b.onclick=()=>openChat(b.dataset.chat));
}
function openChat(id){
  currentChat=id;
  conversations[id]=conversations[id]||[];
  const c=getCreator(id);
  $("#chatContactName").textContent=c.name;
  $("#chatContactStatus").textContent="WORLDVIEW member";
  $("#messagesListView").hidden=true;
  $("#newMessageView").hidden=true;
  $("#activeChatView").hidden=false;
  renderChat();
}
function renderChat(){
  const items=conversations[currentChat]||[];
  $("#chatMessages").innerHTML=items.map(m=>
    `<div class="chat-bubble ${m.mine?"mine":""}">${escapeHTML(m.text)}</div>`
  ).join("");
  $("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;
}
$("#messageForm").onsubmit=e=>{
  e.preventDefault();
  const input=$("#messageInput"),value=input.value.trim();
  if(!value||!currentChat)return;
  conversations[currentChat]=conversations[currentChat]||[];
  conversations[currentChat].push({text:value,mine:true,time:Date.now()});
  input.value="";persist();renderChat();
};
$("#messagesBack").onclick=()=>openPrevious();
$("#chatBackToList").onclick=()=>{
  $("#activeChatView").hidden=true;$("#messagesListView").hidden=false;renderConversations();
};
$("#newMessageButton").onclick=()=>{
  $("#messagesListView").hidden=true;$("#activeChatView").hidden=true;$("#newMessageView").hidden=false;
};
$("#newMessageBack").onclick=()=>{
  $("#newMessageView").hidden=true;$("#messagesListView").hidden=false;
};
function renderNewMessageResults(q=""){
  const matches=creators.filter(c=>(c.name+" "+c.username).toLowerCase().includes(q.toLowerCase()));
  $("#newMessageResults").innerHTML=matches.map(c=>
    `<div class="search-result" data-newchat="${c.id}"><img src="${c.avatar}" alt=""><div><strong>${escapeHTML(c.name)}</strong><small>@${escapeHTML(c.username)}</small></div></div>`
  ).join("");
  $$("[data-newchat]").forEach(b=>b.onclick=()=>{
    conversations[b.dataset.newchat]=conversations[b.dataset.newchat]||[];
    persist();openChat(b.dataset.newchat);
  });
}
$("#newMessageSearch").oninput=e=>renderNewMessageResults(e.target.value);
$("#messagesSearchInput").oninput=e=>{
  const q=e.target.value.toLowerCase();
  $$(".conversation-row").forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q));
};
$("#skyViewMessages").onclick=openMessages;
$("#profileMessages").onclick=()=>{
  const id=currentCreator;
  if(id==="owner"){openMessages();return;}
  conversations[id]=conversations[id]||[];persist();openMessages();openChat(id);
};

/* ---------- Settings ---------- */

function openSettings(){
  setPrevious();
  $("#settingsMenu").hidden=false;
  $("#settingsDetailView").hidden=true;
  showScreen("settingsScreen");
}
$("#skyViewSettings").onclick=openSettings;
$("#profileSettings").onclick=openSettings;
$("#settingsBack").onclick=()=>openPrevious();
$("#settingsDetailBack").onclick=()=>{
  $("#settingsDetailView").hidden=true;$("#settingsMenu").hidden=false;
};
function showSetting(key){
  $("#settingsMenu").hidden=true;$("#settingsDetailView").hidden=false;
  const title=key.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  $("#settingsDetailTitle").textContent=title;
  if(key==="edit-profile"){editProfileForm();return;}
  const descriptions={
    account:"Manage your WORLDVIEW account information on this device.",
    privacy:"Choose how your public profile is presented.",
    notifications:"Notification preferences for this device demo.",
    appearance:"WORLDVIEW currently uses its dark globe theme.",
    help:"For help, contact the WORLDVIEW support team when support is connected.",
    about:"WORLDVIEW — Don't scroll through the world. Explore it."
  };
  $("#settingsDetailContent").innerHTML=`<p>${escapeHTML(descriptions[key]||"Settings")}</p>`;
  if(key==="privacy"){
    $("#settingsDetailContent").innerHTML+=`
      <label><input type="checkbox" checked> Public profile</label>
      <label><input type="checkbox" checked> Allow messages</label>
      <label><input type="checkbox"> Show activity status</label>`;
  }
  if(key==="notifications"){
    $("#settingsDetailContent").innerHTML+=`
      <label><input type="checkbox" checked> Messages</label>
      <label><input type="checkbox" checked> Likes and comments</label>
      <label><input type="checkbox" checked> New followers</label>`;
  }
}
$$("[data-setting]").forEach(b=>b.onclick=()=>showSetting(b.dataset.setting));
$("#skyViewEdit").onclick=()=>{
  openSettings();showSetting("edit-profile");
};

/* ---------- Search ---------- */

function runSearch(query){
  const q=(query||"").trim().toLowerCase();
  if(!q)return;
  const foundCreators=creators.filter(c=>(c.name+" "+c.username).toLowerCase().includes(q));
  const foundCities=cities.filter(c=>c[0].toLowerCase().includes(q));
  const foundPosts=posts.filter(p=>(p.title+" "+p.city+" "+p.caption).toLowerCase().includes(q)).slice(0,12);
  $("#globalSearchResults").innerHTML=[
    ...foundCreators.map(c=>`<div class="search-result" data-result-creator="${c.id}"><img src="${c.avatar}" alt=""><div><strong>${escapeHTML(c.name)}</strong><small>Creator · @${escapeHTML(c.username)}</small></div></div>`),
    ...foundCities.map(c=>`<div class="search-result" data-city="${c[0]}"><div>🌍</div><div><strong>${escapeHTML(c[0])}</strong><small>${c[3]}</small></div></div>`),
    ...foundPosts.map(p=>`<div class="search-result" data-result-post="${p.id}"><img src="${p.type==="image"?p.media:(p.thumbnail||photos[0])}" alt=""><div><strong>${escapeHTML(p.title)}</strong><small>${escapeHTML(p.city)} · ${escapeHTML(p.creator)}</small></div></div>`)
  ].join("")||'<div class="empty-state">No results found.</div>';
  $$("[data-result-creator]").forEach(b=>b.onclick=()=>openCreator(b.dataset.resultCreator));
  $$("[data-city]").forEach(b=>b.onclick=()=>{
    const c=cities.find(x=>x[0]===b.dataset.city);
    showScreen("home");
    if(c&&globeReady)globe.pointOfView({lat:c[1],lng:c[2],altitude:1.5},800);
  });
  $$("[data-result-post]").forEach(b=>b.onclick=()=>{
    const p=posts.find(x=>x.id===b.dataset.resultPost);
    if(p)openCreator(p.creatorId,p);
  });
}
$("#searchGo").onclick=()=>{
  $("#searchPageInput").value=$("#globalSearchInput").value;
  showScreen("searchScreen");runSearch($("#searchPageInput").value);
};
$("#globalSearchInput").addEventListener("keydown",e=>{
  if(e.key==="Enter")$("#searchGo").click();
});
$("#searchPageInput").oninput=e=>runSearch(e.target.value);
$("#navSearch").onclick=()=>showScreen("searchScreen");

/* ---------- Navigation and screen restoration ---------- */

$("#navExplore").onclick=()=>showScreen("home");
$("#brandHome").onclick=()=>showScreen("home");
$("#profileBack").onclick=()=>showScreen("home");
$("#closeDetail").onclick=()=>showScreen("home");
$$("[data-back]").forEach(b=>b.onclick=()=>showScreen("home"));

function startWorldview(){
  renderContinents();
  renderFeed();
  renderMySpace();
  renderNewMessageResults();
  setupGlobeButtons();
  setupJoystick();
  initGlobe();

  // Keep the globe correctly sized after returning from another screen.
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden && currentScreen==="home")restoreGlobe();
  });
  window.addEventListener("orientationchange",()=>setTimeout(restoreGlobe,250));
}

if(document.readyState==="loading"){
  document.addEventListener("DOMContentLoaded",startWorldview,{once:true});
}else{
  startWorldview();
}
