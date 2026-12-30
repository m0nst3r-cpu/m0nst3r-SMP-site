// Реальные данные сервера через публичный Minecraft Server Status API.
const SERVER_IP = "substrate-dt.tun.ply.gg";
const STATUS_API = "https://api.mcsrvstat.us/3/" + encodeURIComponent(SERVER_IP);
const PERFORMANCE_API = "/api/server-status";
const toast = document.getElementById("toast");
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
async function copyIp() {
  try { await navigator.clipboard.writeText(SERVER_IP); showToast("IP-адрес скопирован"); }
  catch { showToast("Скопируй IP вручную: " + SERVER_IP); }
}
document.getElementById("copyIp").addEventListener("click", copyIp);

const connectModal = document.getElementById("connectModal");
const openConnect = document.getElementById("openConnect");
const closeConnect = document.getElementById("closeConnect");
function setConnectModal(open) {
  connectModal.classList.toggle("is-open", open);
  connectModal.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("modal-open", open);
  if (open) closeConnect.focus();
  else openConnect.focus();
}
openConnect.addEventListener("click", () => setConnectModal(true));
closeConnect.addEventListener("click", () => setConnectModal(false));
connectModal.querySelectorAll("[data-close-connect]").forEach(el => el.addEventListener("click", () => setConnectModal(false)));

const socialModal = document.getElementById("socialModal");
const newsFollow = document.getElementById("newsFollow");
const closeSocial = document.getElementById("closeSocial");
function setSocialModal(open) {
  socialModal.classList.toggle("is-open", open);
  socialModal.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("modal-open", open);
  if (open) closeSocial.focus();
}
newsFollow.addEventListener("click", event => { event.preventDefault(); setSocialModal(true); });
closeSocial.addEventListener("click", () => setSocialModal(false));
socialModal.querySelectorAll("[data-close-social]").forEach(el => el.addEventListener("click", () => setSocialModal(false)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (connectModal.classList.contains("is-open")) setConnectModal(false);
    if (socialModal.classList.contains("is-open")) setSocialModal(false);
  }
});

const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

const sections = [...document.querySelectorAll("main section[id]")];
const navLinks = [...document.querySelectorAll(".nav-link")];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id));
  }), { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach(section => observer.observe(section));
}
const revealItems = document.querySelectorAll(".section-heading, .stat-card, .about-visual, .about-copy, .info-card, .rank-card, .players-panel, .news-card, .support-box");
revealItems.forEach(item => item.classList.add("reveal"));
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, obs) => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
} else revealItems.forEach(item => item.classList.add("is-visible"));

function setServerState(online, message) {
  const status = document.getElementById("serverStatus");
  const statusText = document.getElementById("serverStatusText");
  const liveLabel = document.getElementById("liveLabel");
  status.textContent = online ? "ONLINE" : "OFFLINE";
  status.classList.toggle("online-text", online);
  statusText.textContent = message;
  liveLabel.innerHTML = '<span class="pulse"></span> ' + (online ? "LIVE STATUS" : "СТАТУС СЕРВЕРА");
}
function renderPlayers(names) {
  const container = document.getElementById("playersList");
  container.innerHTML = '<div class="players-head"><span>ИГРОК</span><span>ГРУППА</span><span>СТАТУС</span></div>';
  if (!names || names.length === 0) {
    const empty = document.createElement("div");
    empty.className = "players-empty";
    empty.textContent = "Список игроков не предоставляется сервером.";
    container.appendChild(empty);
    return;
  }
  names.forEach(name => {
    const row = document.createElement("div");
    row.className = "player-row-live";
    const identity = document.createElement("div");
    identity.className = "player-identity";
    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = (name || "?").charAt(0).toUpperCase();
    const playerName = document.createElement("b");
    playerName.textContent = name;
    identity.append(avatar, playerName);
    const role = document.createElement("span");
    role.className = "role role-default";
    role.textContent = "ИГРОК";
    const state = document.createElement("span");
    state.className = "player-online";
    state.textContent = "● В сети";
    row.append(identity, role, state);
    container.appendChild(row);
  });
}
// Update TPS only. MSPT remains disabled.
async function updatePerformanceStatus() {
  const tpsElement = document.getElementById("serverTps");
  if (!tpsElement) return;
  try {
    const response = await fetch(PERFORMANCE_API, { cache: "no-store" });
    if (!response.ok) throw new Error("Performance API unavailable");
    const data = await response.json();
    if (data.status !== "online") throw new Error("Server is offline");
    const tps = Number(data.tps?.["1m"]);
    tpsElement.textContent = Number.isFinite(tps) ? tps.toFixed(2) : "—";
  } catch {
    tpsElement.textContent = "—";
  }
}
async function updateServerStatus() {
  try {
    const response = await fetch(STATUS_API, { cache: "no-store" });
    if (!response.ok) throw new Error("Status API error");
    const data = await response.json();
    const online = data.online === true;
    const count = online ? (data.players?.online ?? 0) : 0;
    document.getElementById("onlineCount").textContent = count;
    document.getElementById("playersCounter").textContent = count;
    setServerState(online, online ? "Сервер доступен" : "Сервер сейчас выключен");
    renderPlayers(online ? data.players?.list : []);
  } catch {
    setServerState(false, "Не удалось получить статус");
    document.getElementById("onlineCount").textContent = "—";
    document.getElementById("playersCounter").textContent = "—";
    renderPlayers([]);
  }
}
updateServerStatus();
setInterval(updateServerStatus, 60000);
updatePerformanceStatus();
setInterval(updatePerformanceStatus, 5000);

