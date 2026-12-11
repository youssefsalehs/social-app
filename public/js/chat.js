const token = localStorage.getItem("token");
const me = JSON.parse(localStorage.getItem("user") || "null");
if (!token || !me) location.href = "/index.html";

// ---------- State ----------
const state = {
  friends: [],
  groups: [],
  active: null, // { type: 'private' | 'group', id, name }
  unread: {}, // key -> count
  online: new Set(),
};
const keyOf = (type, id) => `${type}:${id}`;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const friendsList = $("friendsList");
const groupsList = $("groupsList");
const messagesEl = $("messages");
const form = $("messageForm");
const input = $("messageInput");
const typingEl = $("typing");
$("meName").textContent = me.username;

function logout() {
  localStorage.clear();
  location.href = "/index.html";
}

$("logoutBtn").addEventListener("click", logout);

// ---------- HTTP helper ----------
async function api(path) {
  const res = await fetch("/api/v1" + path, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) return logout();
  return res.json();
}

// ---------- Render ----------
function renderLists() {
  friendsList.innerHTML = "";
  state.friends.forEach((f) => {
    const li = document.createElement("li");
    li.className =
      state.active?.type === "private" && state.active.id === f.friend._id
        ? "active"
        : "";
    li.innerHTML = `<span class="dot ${state.online.has(f.friend._id) ? "on" : ""}"></span><span class="name"></span><span class="badge"></span>`;
    li.querySelector(".name").textContent = f.friend.username;
    li.querySelector(".badge").textContent =
      state.unread[keyOf("private", f.friend._id)] || "";
    li.onclick = () => openChat("private", f.friend._id, f.friend.username);
    friendsList.appendChild(li);
  });

  groupsList.innerHTML = "";
  state.groups.forEach((g) => {
    const li = document.createElement("li");
    li.className =
      state.active?.type === "group" && state.active.id === g._id
        ? "active"
        : "";
    li.innerHTML = `<span class="group-icon">#</span><span class="name"></span><span class="badge"></span>`;
    li.querySelector(".name").textContent = `${g.name} (${g.members.length})`;
    li.querySelector(".badge").textContent =
      state.unread[keyOf("group", g._id)] || "";
    li.onclick = () => openChat("group", g._id, g.name);
    groupsList.appendChild(li);
  });
}

function appendMessage(msg) {
  const div = document.createElement("div");
  const mine = msg.from._id === me._id;
  div.className = `msg ${mine ? "mine" : ""}`;

  const meta = document.createElement("div");
  meta.className = "meta";
  const time = new Date(msg.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  meta.textContent = mine ? time : `${msg.from.username} · ${time}`;

  const text = document.createElement("div");
  text.textContent = msg.text; // textContent => safe from XSS

  div.append(meta, text);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function openChat(type, id, name) {
  state.active = { type, id, name };
  state.unread[keyOf(type, id)] = 0;
  $("chatTitle").textContent = type === "group" ? `# ${name}` : name;
  typingEl.textContent = "";
  form.hidden = false;
  renderLists();

  messagesEl.innerHTML = "";
  // /api/user/messages/private/userId
  // /api/user/messages/group/groupId
  const res = await api(`/chat/message/${type}/${id}`);
  const messages = res.data;
  ([...messages].reverse() || []).forEach(appendMessage);
  input.focus();
}

// ---------- Socket ----------
const socket = io("http://localhost:5000", { auth: { token } });

socket.on("connect", () => setStatus(true));
socket.on("disconnect", () => setStatus(false));
socket.on("connect_error", (err) => {
  console.log(err.message);
  if (err.message === "UNAUTHORIZED") logout();
});

function setStatus(online) {
  const el = $("connStatus");
  el.textContent = online ? "online" : "offline";
  el.className = `status ${online ? "online" : "offline"}`;
}

function handleIncoming(type, msg) {
  // For private chats, the "other side" is whoever isn't me
  const chatId =
    type === "group" ? msg.to : msg.from._id === me._id ? msg.to : msg.from._id;

  if (state.active?.type === type && state.active.id === chatId) {
    appendMessage(msg);
    typingEl.textContent = "";
  } else {
    const k = keyOf(type, chatId);
    state.unread[k] = (state.unread[k] || 0) + 1;
    renderLists();
  }
}

socket.on("private:message", (msg) => handleIncoming("private", msg));
socket.on("group:message", (msg) => handleIncoming("group", msg));

socket.on("presence:list", ({ online }) => {
  state.online = new Set(online);
  renderLists();
});
socket.on("presence:online", ({ userId }) => {
  state.online.add(userId);
  renderLists();
});
socket.on("presence:offline", ({ userId }) => {
  state.online.delete(userId);
  renderLists();
});
function setFriendOnline(userId, online) {
  const f = state.friends.find((x) => x.friend._id === userId);
  console.log("friend in setFrienOnline", f);
  if (f) {
    f.online = online;
    renderLists();
  }
}

let typingTimer;
socket.on("typing", ({ from, groupId }) => {
  const a = state.active;
  const relevant = groupId
    ? a?.type === "group" && a.id === groupId
    : a?.type === "private" && a.id === from.id;
  if (!relevant) return;
  const isMe = from.username === me.username;
  typingEl.textContent = isMe
    ? "You are typing..."
    : `${from.username} is typing...`;
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => (typingEl.textContent = ""), 1500);
});

// ---------- Send ----------
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || !state.active) return;

  const { type, id } = state.active;

  const event = type === "group" ? "group:send" : "private:send";
  const payload = type === "group" ? { groupId: id, text } : { to: id, text };

  // The ack callback = server confirmation
  socket.emit(event, payload, (res) => {
    if (!res.ok) return alert(res.error);
    // Group messages come back through the room broadcast; private ones too (sender room).
  });

  input.value = "";
});

let lastTyping = 0;
input.addEventListener("input", () => {
  if (!state.active || Date.now() - lastTyping < 800) return; // throttle
  lastTyping = Date.now();
  const { type, id } = state.active;
  socket.emit("typing", type === "group" ? { groupId: id } : { to: id });
});

// ---------- Init ----------
(async function init() {
  const [res1, res2] = await Promise.all([
    api(`/user/friend-list/${me._id}`),
    api("/chat/group"),
  ]);

  state.friends = res1.data || [];
  state.groups = res2.data || [];
  renderLists();
})();
