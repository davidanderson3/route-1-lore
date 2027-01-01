"use strict";

const $ = id => document.getElementById(id);

const themes = {
  Transit: "#98602f",
  "Air & Mail": "#436b91",
  Names: "#a24e43",
  Buildings: "#527659",
  People: "#7d5379",
  "Civic & Arts": "#2f7a72"
};
const categories = ["All", ...Object.keys(themes)];
const pages = {
  graph: "Route 1 Lore Atlas",
  archive: "All lore — Route 1 Lore Atlas",
  notebook: "Saved — Route 1 Lore Atlas",
  about: "About — Route 1 Lore Atlas"
};

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// --- Build unified graph of Places & Lore ---
const nodes = [];
const nodeMap = new Map();
const edges = [];
const edgePairSet = new Set();
const adj = new Map();

function addNode(n) {
  nodes.push(n);
  nodeMap.set(n.id, n);
  adj.set(n.id, []);
}

function addEdge(a, b, kind, label, color = null, why = "") {
  if (!nodeMap.has(a) || !nodeMap.has(b) || a === b) return;
  const key = a < b ? `${a}|${b}` : `${b}|${a}`;
  if (edgePairSet.has(key)) return;
  edgePairSet.add(key);
  const edge = { id: key, a, b, kind, label, color, why };
  edges.push(edge);
  adj.get(a).push({ neighborId: b, edge });
  adj.get(b).push({ neighborId: a, edge });
}

for (const item of loreEntries) {
  addNode({
    id: item.id,
    type: "lore",
    label: item.label,
    title: item.title,
    symbol: item.theme[0],
    color: themes[item.theme],
    data: item,
    x: 0, y: 0, sx: 0, sy: 0, tx: 0, ty: 0,
    hop: 0, el: null
  });
}

for (const place of corridorPlaces) {
  addNode({
    id: `place:${place.name}`,
    type: "place",
    label: place.name,
    title: place.name,
    symbol: place.code,
    color: "#b8ab79",
    data: place,
    x: 0, y: 0, sx: 0, sy: 0, tx: 0, ty: 0,
    hop: 0, el: null
  });
}

// Primary place membership edges
for (const item of loreEntries) {
  addEdge(item.id, `place:${item.place}`, "place", "Located in");
}

// Route 1 corridor & Brookland / Bladensburg detour edges
for (const link of corridorLinks) {
  addEdge(link.from, link.to, link.kind, link.label);
}

// Explicit curated historical threads between places and lore
for (const conn of loreConnections) {
  addEdge(conn.from, conn.to, conn.kind, conn.label, null, conn.why || "");
}

// --- Live Wikimedia / Wikipedia Archival Photo Resolver ---
const MEDIA_CACHE_PREFIX = "atlas.media.v3.";
const mediaCache = new Map();
const mediaInFlight = new Map();
const mediaQueue = [];
let mediaActive = 0;
const MAX_CONCURRENT_MEDIA = 3;

function runMediaQueue() {
  while (mediaActive < MAX_CONCURRENT_MEDIA && mediaQueue.length) {
    const job = mediaQueue.shift();
    mediaActive++;
    job().finally(() => {
      mediaActive--;
      runMediaQueue();
    });
  }
}

function enqueueMedia(fn) {
  return new Promise((resolve, reject) => {
    mediaQueue.push(() => fn().then(resolve, reject));
    runMediaQueue();
  });
}

function isGoodPhotoUrl(url, title = "") {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  const hay = `${url} ${title}`.toLowerCase();
  if (/(\.svg(\/|$|\?)|\.ogg|\.ogv|\.webm|\.pdf|\.djvu|\.tif(\?|$))/i.test(hay)) return false;
  if (/(flag_of|seal_of|coat_of_arms|locator|location_map|map_of|blank_map|_highlighted|emblem|logo|icon|commons-logo|wiki-letter|ambox|padlock|question_book|stub|disambig|portrait_placeholder)/i.test(hay)) {
    return false;
  }
  return true;
}

function verifyImageUrl(url, timeoutMs = 8000) {
  return new Promise(resolve => {
    if (!url) { resolve(false); return; }
    let settled = false;
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    const done = ok => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      img.onload = img.onerror = null;
      resolve(ok);
    };
    const timer = setTimeout(() => done(false), timeoutMs);
    img.onload = () => done(img.naturalWidth > 40 && img.naturalHeight > 40);
    img.onerror = () => done(false);
    img.src = url;
  });
}

function buildArchivalPlate(node) {
  const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));
  const accent = node.type === "lore" ? node.color : "#b8ab79";
  const topLabel = node.type === "lore"
    ? `${node.data.theme.toUpperCase()} · ${node.data.year}`
    : (node.data.detour ? "DETOUR · PLACE" : "US ROUTE 1 · PLACE");
  const placeLabel = node.type === "lore" ? node.data.place : node.data.region;
  const titleText = node.label;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
    <defs>
      <radialGradient id="g" cx="50%" cy="45%" r="70%">
        <stop offset="0%" stop-color="#2c473e"/>
        <stop offset="100%" stop-color="#152622"/>
      </radialGradient>
      <pattern id="d" width="20" height="20" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="0.9" fill="#d9cca0" fill-opacity="0.16"/>
      </pattern>
    </defs>
    <rect width="640" height="400" fill="url(#g)"/>
    <rect width="640" height="400" fill="url(#d)"/>
    <rect x="18" y="18" width="604" height="364" rx="4" fill="none" stroke="#c8b37e" stroke-opacity="0.4" stroke-width="1.2"/>
    <rect x="25" y="25" width="590" height="350" rx="2" fill="none" stroke="#c8b37e" stroke-opacity="0.18" stroke-dasharray="4 5"/>
    <circle cx="320" cy="176" r="88" fill="none" stroke="${accent}" stroke-opacity="0.32" stroke-width="1.5" stroke-dasharray="5 6"/>
    <circle cx="320" cy="176" r="36" fill="${accent}" stroke="#f2dfb1" stroke-width="2"/>
    <text x="320" y="186" text-anchor="middle" fill="#fff7e2" font-family="Georgia,serif" font-size="28" font-weight="600">${esc(node.symbol)}</text>
    <text x="320" y="72" text-anchor="middle" fill="#d9c088" font-family="'Courier New',monospace" font-size="14" letter-spacing="2">${esc(topLabel)}</text>
    <text x="320" y="266" text-anchor="middle" fill="#f7eed6" font-family="Georgia,serif" font-size="28">${esc(titleText)}</text>
    <text x="320" y="302" text-anchor="middle" fill="#b7c8b6" font-family="'Courier New',monospace" font-size="14">${esc(placeLabel)}</text>
  </svg>`;
  return {
    url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    pageUrl: null,
    credit: "Archival map plate",
    isPlate: true
  };
}

function loadCachedMedia(nodeId) {
  if (mediaCache.has(nodeId)) return mediaCache.get(nodeId);
  try {
    const raw = localStorage.getItem(MEDIA_CACHE_PREFIX + nodeId);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.url && !parsed.isPlate) {
        mediaCache.set(nodeId, parsed);
        return parsed;
      }
    }
  } catch { /* ignore storage errors */ }
  return null;
}

function saveCachedMedia(nodeId, entry) {
  mediaCache.set(nodeId, entry);
  if (entry && entry.url && !entry.isPlate) {
    try {
      localStorage.setItem(MEDIA_CACHE_PREFIX + nodeId, JSON.stringify(entry));
    } catch { /* ignore quota errors */ }
  }
}

async function fetchWikiSummaryCandidates(title) {
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}?redirect=true`);
    if (!res.ok) return [];
    const data = await res.json();
    const out = [];
    const pageUrl = data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`;
    // Use Wikipedia's exact thumbnail URL verbatim (never mutate width)
    const thumb = data.thumbnail?.source;
    if (isGoodPhotoUrl(thumb)) {
      out.push({ url: thumb, pageUrl, credit: "Wikipedia / Wikimedia Commons" });
    }
    const orig = data.originalimage?.source;
    if (orig && orig !== thumb && isGoodPhotoUrl(orig) && (data.originalimage.width || 0) <= 1800) {
      out.push({ url: orig, pageUrl, credit: "Wikipedia / Wikimedia Commons" });
    }
    return out;
  } catch {
    return [];
  }
}

function rankMediaPages(pagesObj) {
  if (!pagesObj) return [];
  return Object.values(pagesObj)
    .map(p => {
      const info = p.imageinfo?.[0];
      if (!info) return null;
      const url = info.thumburl || info.url;
      if (!isGoodPhotoUrl(url, p.title)) return null;
      const w = info.thumbwidth || info.width || 0;
      const h = info.thumbheight || info.height || 0;
      if (w < 180 || h < 120) return null;
      const aspect = w / Math.max(h, 1);
      const score = (aspect >= 0.75 && aspect <= 2.4 ? 10 : 0) + (/\.(jpe?g)$/i.test(p.title) ? 6 : 0);
      const rawArtist = info.extmetadata?.Artist?.value || "";
      const cleanArtist = rawArtist.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 56);
      return {
        url,
        pageUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
        credit: cleanArtist ? `Wikimedia Commons · ${cleanArtist}` : "Wikimedia Commons",
        score
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score);
}

async function fetchWikiEmbeddedCandidates(title) {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&generator=images&gimlimit=15&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=500&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return rankMediaPages(data.query?.pages).slice(0, 4);
  } catch {
    return [];
  }
}

async function fetchCommonsCategoryCandidates(categoryTitle) {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(categoryTitle)}&gcmtype=file&gcmlimit=15&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=500&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return rankMediaPages(data.query?.pages).slice(0, 4);
  } catch {
    return [];
  }
}

async function fetchCommonsSearchCandidates(query) {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=10&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=500&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return rankMediaPages(data.query?.pages).slice(0, 4);
  } catch {
    return [];
  }
}

async function pickFirstWorkingCandidate(candidates, seenUrls) {
  for (const c of candidates) {
    if (!c?.url || seenUrls.has(c.url)) continue;
    seenUrls.add(c.url);
    if (await verifyImageUrl(c.url)) return c;
  }
  return null;
}

function resolveNodeMedia(nodeId, allowPlaceFallback = true) {
  const cached = loadCachedMedia(nodeId);
  if (cached) return Promise.resolve(cached);
  if (mediaInFlight.has(nodeId)) return mediaInFlight.get(nodeId);

  const n = nodeMap.get(nodeId);
  if (!n) return Promise.resolve(null);
  const spec = n.data?.media || {};

  const promise = enqueueMedia(async () => {
    const seen = new Set();
    let found = null;

    // Tier 1: Primary Wikipedia article summary thumbnail (verbatim URL)
    if (!found && spec.wiki) {
      found = await pickFirstWorkingCandidate(await fetchWikiSummaryCandidates(spec.wiki), seen);
    }
    // Tier 2: Embedded photos inside the primary Wikipedia article (skips county maps/SVGs!)
    if (!found && spec.wiki) {
      found = await pickFirstWorkingCandidate(await fetchWikiEmbeddedCandidates(spec.wiki), seen);
    }
    // Tier 3: Fallback Wikipedia article (summary + embedded)
    if (!found && spec.fallbackWiki) {
      found = await pickFirstWorkingCandidate(await fetchWikiSummaryCandidates(spec.fallbackWiki), seen);
      if (!found) {
        found = await pickFirstWorkingCandidate(await fetchWikiEmbeddedCandidates(spec.fallbackWiki), seen);
      }
    }
    // Tier 4: Wikimedia Commons category
    if (!found && spec.commonsCategory) {
      found = await pickFirstWorkingCandidate(await fetchCommonsCategoryCandidates(spec.commonsCategory), seen);
    }
    // Tier 5: Wikimedia Commons search
    if (!found && spec.commonsQuery) {
      found = await pickFirstWorkingCandidate(await fetchCommonsSearchCandidates(spec.commonsQuery), seen);
    }
    // Tier 6: Parent place (for lore) or child lore (for place) so no node is left empty
    if (!found && allowPlaceFallback) {
      if (n.type === "lore") {
        const placePhoto = await resolveNodeMedia(`place:${n.data.place}`, false);
        if (placePhoto && !placePhoto.isPlate) found = placePhoto;
      } else {
        const childLore = loreEntries.find(item => item.place === n.data.name);
        if (childLore) {
          const childPhoto = await resolveNodeMedia(childLore.id, false);
          if (childPhoto && !childPhoto.isPlate) found = childPhoto;
        }
      }
    }

    if (found) {
      saveCachedMedia(nodeId, found);
      mediaInFlight.delete(nodeId);
      return found;
    }

    // Offline or unreachable fallback: bespoke archival SVG plate (never blank!)
    mediaInFlight.delete(nodeId);
    return buildArchivalPlate(n);
  });

  mediaInFlight.set(nodeId, promise);
  return promise;
}

function hydrateDossierPhoto(nodeId) {
  const fig = $("dossierFigure");
  if (!fig) return;
  const n = nodeMap.get(nodeId);
  const caption = n?.data?.media?.caption || n?.title || "";

  const renderPhoto = photo => {
    if (focusId !== nodeId) return;
    const currentFig = $("dossierFigure");
    if (!currentFig) return;
    currentFig.classList.remove("is-loading", "is-empty");
    const finalPhoto = photo && photo.url ? photo : buildArchivalPlate(n);
    currentFig.classList.toggle("is-plate", Boolean(finalPhoto.isPlate));
    const creditHtml = finalPhoto.pageUrl
      ? `Photo: <a href="${finalPhoto.pageUrl}" target="_blank" rel="noopener">${finalPhoto.credit} ↗</a>`
      : finalPhoto.credit;
    currentFig.innerHTML = `
      <img src="${finalPhoto.url}" alt="${caption.replace(/"/g, "&quot;")}" referrerpolicy="no-referrer" loading="eager">
      <figcaption>${caption}<span class="photo-credit">${creditHtml}</span></figcaption>`;
    const imgEl = currentFig.querySelector("img");
    imgEl.onerror = () => {
      const plate = buildArchivalPlate(n);
      currentFig.classList.add("is-plate");
      imgEl.onerror = null;
      imgEl.src = plate.url;
      const creditEl = currentFig.querySelector(".photo-credit");
      if (creditEl) creditEl.textContent = plate.credit;
    };
  };

  const cached = loadCachedMedia(nodeId);
  if (cached) {
    renderPhoto(cached);
    return;
  }
  resolveNodeMedia(nodeId).then(renderPhoto);
}

function prefetchNeighbors(rootId) {
  const neighbors = (adj.get(rootId) || []).slice(0, 4);
  neighbors.forEach(({ neighborId }, idx) => {
    if (!loadCachedMedia(neighborId)) {
      setTimeout(() => resolveNodeMedia(neighborId), 350 + idx * 240);
    }
  });
}

// --- Persistent Pins & Notes ---
const pinned = new Set();
try {
  for (const item of loreEntries) {
    if (localStorage.getItem(`bureau.pin.${item.id}`)) pinned.add(item.id);
  }
  $("notes").value = localStorage.getItem("bureau.notes") ?? "";
} catch (error) {
  $("noteStatus").textContent = `Cannot read saved notes: ${error.message}`;
}

$("notes").oninput = () => {
  try {
    localStorage.setItem("bureau.notes", $("notes").value);
    $("noteStatus").textContent = "Saved in this browser.";
  } catch (error) {
    $("noteStatus").textContent = `Not saved: ${error.message}`;
  }
};

// --- Application State ---
let activePage = "graph";
let focusId = "terminal";
let prevFocusId = null;
let viewMode = "local"; // "local" | "corridor"
let hubGroupFilter = "All"; // "All" | "Places" | <theme name> (active on busy hubs in Local mode)
let activeRings = { r1Inner: 245, r1Outer: 245, r2: 435, dualR1: false, activeCount: 0, totalDirect: 0 };
let category = "All";
let visibleLore = loreEntries;
let matchingNodeIds = new Set(nodes.map(n => n.id));
let hoverId = null;
let pivotHistory = [focusId];
let trailIndex = 0;
let suppressUrlSync = false;
let urlZoomTimer = null;

// --- URL State Encoding / Decoding ---
function resolveUrlNodeId(raw) {
  if (!raw) return null;
  if (nodeMap.has(raw)) return raw;
  if (nodeMap.has(`place:${raw}`)) return `place:${raw}`;
  const lower = raw.toLowerCase();
  for (const n of nodes) {
    if (n.id.toLowerCase() === lower || n.label.toLowerCase() === lower) return n.id;
  }
  return null;
}

function buildStateUrl() {
  const params = new URLSearchParams();
  if (activePage !== "graph") {
    params.set("page", activePage);
    if (activePage === "archive") {
      const aq = $("archiveSearch").value.trim();
      const af = $("archiveFilter").value;
      if (aq) params.set("q", aq);
      if (af && af !== "All") params.set("theme", af);
    }
  } else {
    if (focusId) params.set("node", focusId);
    if (viewMode !== "local") params.set("view", viewMode);
    if (category !== "All") params.set("theme", category);
    const q = $("search").value.trim();
    if (q) params.set("q", q);
    if (initialized && viewMode === "local") {
      const targetScale = camAnim ? camAnim.ts : cam.scale;
      const ratio = targetScale / getLocalZoom();
      if (Math.abs(ratio - 1) > 0.14) {
        params.set("z", ratio.toFixed(2));
      }
    }
  }
  const qs = params.toString();
  const base = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
  return base;
}

function syncUrl(push = false) {
  if (suppressUrlSync) return;
  try {
    const nextUrl = buildStateUrl();
    const curUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl === curUrl) return;
    const state = { activePage, focusId, viewMode, category };
    if (push) history.pushState(state, "", nextUrl);
    else history.replaceState(state, "", nextUrl);
  } catch { /* file:// origins may restrict history API */ }
}

function scheduleZoomUrlSync() {
  clearTimeout(urlZoomTimer);
  urlZoomTimer = setTimeout(() => syncUrl(false), 260);
}

function applyUrlState(isInitial = false) {
  const params = new URLSearchParams(window.location.search);
  const nextPage = pages[params.get("page")] ? params.get("page") : "graph";
  const nextView = params.get("view") === "corridor" ? "corridor" : "local";
  const rawTheme = params.get("theme");
  const nextTheme = categories.includes(rawTheme) ? rawTheme : "All";
  const nextQuery = params.get("q") || "";
  const nextNode = resolveUrlNodeId(params.get("node")) || "terminal";
  const rawZ = params.get("z");
  const rawZoomWord = params.get("zoom");

  suppressUrlSync = true;
  if (nextPage === "archive") {
    $("archiveSearch").value = nextQuery;
    $("archiveFilter").value = nextTheme;
    renderArchive();
  } else {
    category = nextTheme;
    $("search").value = nextQuery;
    updateFilterMatches();
    for (const button of $("filters").children) {
      button.classList.toggle("active", button.textContent === category);
    }
  }

  viewMode = nextView;
  showPage(nextPage, { sync: false });
  pivotTo(nextNode, {
    recordHistory: !isInitial,
    forceFocusZoom: !rawZ && rawZoomWord !== "out",
    instant: isInitial,
    sync: false
  });

  if (viewMode === "local") {
    if (rawZoomWord === "out") {
      animateCameraTo(getOverviewCamera(), isInitial ? 0 : 480);
    } else if (rawZ && Number.isFinite(Number(rawZ))) {
      const ratio = clamp(Number(rawZ), 0.25, 2.0);
      animateCameraTo(getLocalFocusCamera(getLocalZoom() * ratio), isInitial ? 0 : 480);
    }
  }
  suppressUrlSync = false;
  if (isInitial) syncUrl(false);
}

window.addEventListener("popstate", () => applyUrlState(false));

// Camera & Animation State
const viewport = $("graphWindow");
const canvas = $("edges");
const ctx = canvas.getContext("2d");

const cam = { x: 0, y: 0, scale: 1 };
let camAnim = null;
let layoutAnim = null;
let pulseAnim = null;
let corridorBlend = 0;
let localFactor = 1;
let initialized = false;
let rafId = null;

const mobileQuery = matchMedia("(max-width: 680px)");
const coarsePointer = matchMedia("(pointer: coarse)");

function isMobileView() {
  return mobileQuery.matches;
}

function setMobileIndexOpen(open) {
  const side = $("sidePanel");
  const toggle = $("indexToggle");
  if (!side || !toggle) return;
  side.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
}

// --- Page Navigation ---
function showPage(name, options = {}) {
  const { sync = true } = options;
  activePage = name;
  document.body.classList.toggle("page-graph", name === "graph");
  if (name !== "graph") setMobileIndexOpen(false);
  for (const key of Object.keys(pages)) {
    $(key + "Page").classList.toggle("hidden", key !== name);
    $(key + "Page").classList.toggle("show-page", key === name && key !== "graph");
  }
  for (const button of document.querySelectorAll("[data-page]")) {
    button.classList.toggle("active", button.dataset.page === name);
  }
  document.title = pages[name];
  if (name === "graph") {
    resizeCanvas();
    requestFrame();
  } else if (name === "archive") {
    hydrateGridPhotos($("archiveGrid"));
  } else if (name === "notebook") {
    hydrateGridPhotos($("savedGrid"));
  }
  if (sync) syncUrl(true);
  window.scrollTo(0, 0);
}

for (const button of document.querySelectorAll("[data-page]")) {
  button.onclick = () => showPage(button.dataset.page);
}

// --- Search & Filtering ---
function searchLore(query, theme) {
  const term = query.trim().toLowerCase();
  const exactPlace = loreEntries.some(item => item.place.toLowerCase() === term);
  return loreEntries.filter(item =>
    (theme === "All" || theme === item.theme) &&
    (!term || (exactPlace ? item.place.toLowerCase() === term :
      [item.place, item.title, item.label, item.theme, item.year, item.intro, item.story]
        .join(" ").toLowerCase().includes(term)))
  );
}

function updateFilterMatches() {
  const q = $("search").value;
  visibleLore = searchLore(q, category);
  const filtering = q.trim() !== "" || category !== "All";
  if (!filtering) {
    matchingNodeIds = new Set(nodes.map(n => n.id));
    return;
  }
  const set = new Set();
  const term = q.trim().toLowerCase();
  for (const item of visibleLore) {
    set.add(item.id);
    set.add(`place:${item.place}`);
  }
  if (term && category === "All") {
    for (const p of corridorPlaces) {
      if (p.name.toLowerCase().includes(term) || p.summary.toLowerCase().includes(term)) {
        set.add(`place:${p.name}`);
      }
    }
  }
  matchingNodeIds = set;
}

function empty(message) {
  return `<p class="empty">${message}</p>`;
}

// --- Archive & Saved Pages ---
const cardPhotoObserver = typeof IntersectionObserver !== "undefined"
  ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const card = entry.target;
        cardPhotoObserver.unobserve(card);
        loadCardThumb(card);
      }
    }, { rootMargin: "220px" })
  : null;

function loadCardThumb(card) {
  const id = card.dataset.loreId;
  const thumb = card.querySelector(".archive-thumb");
  if (!thumb || thumb.dataset.hydrated) return;
  thumb.dataset.hydrated = "1";
  const node = nodeMap.get(id);
  const apply = photo => {
    const chosen = photo && photo.url ? photo : (node ? buildArchivalPlate(node) : null);
    if (!chosen) return;
    thumb.innerHTML = `<img src="${chosen.url}" alt="" referrerpolicy="no-referrer" loading="lazy">`;
    const imgEl = thumb.querySelector("img");
    imgEl.onerror = () => {
      if (node && !chosen.isPlate) {
        imgEl.onerror = null;
        imgEl.src = buildArchivalPlate(node).url;
      } else {
        thumb.classList.remove("has-img");
      }
    };
    thumb.classList.add("has-img");
  };
  const cached = loadCachedMedia(id);
  if (cached) apply(cached);
  else resolveNodeMedia(id).then(apply);
}

function hydrateGridPhotos(grid) {
  const cards = [...grid.querySelectorAll("[data-lore-id]")];
  cards.forEach(card => {
    if (cardPhotoObserver) cardPhotoObserver.observe(card);
    else loadCardThumb(card);
  });
}

function renderCards(grid, items, message) {
  grid.innerHTML = items.map(item => `
    <button class="archive-card" data-lore-id="${item.id}" style="--node:${themes[item.theme]}">
      <span class="archive-thumb"></span>
      <span class="archive-body">
        <span class="case-tag">${item.theme} · ${item.year}</span>
        <h3>${item.title}</h3><p>${item.intro}</p>
        <span class="case-meta">${item.place} →</span>
      </span>
    </button>`).join("") || empty(message);
  grid.querySelectorAll("button").forEach((button, i) => {
    button.onclick = () => {
      category = "All";
      $("search").value = "";
      showPage("graph");
      viewMode = "local";
      pivotTo(items[i].id, { forceFocusZoom: true });
    };
  });
  if (grid.closest(".show-page")) hydrateGridPhotos(grid);
}

function renderArchive() {
  renderCards(
    $("archiveGrid"),
    searchLore($("archiveSearch").value, $("archiveFilter").value),
    "No matching lore. Try another place or theme."
  );
}

function renderNotebook() {
  $("savedCount").textContent = pinned.size ? `(${pinned.size})` : "";
  renderCards(
    $("savedGrid"),
    loreEntries.filter(item => pinned.has(item.id)),
    "Open any lore entry and pin it here to revisit it."
  );
}

// --- Sidebar Index ---
function renderIndex() {
  const focusNode = nodeMap.get(focusId);
  const focusedPlace = focusNode?.type === "place" ? focusNode.data.name : null;
  $("caseCount").textContent = `${visibleLore.length} / ${loreEntries.length}`;
  const mobileCount = $("caseCountMobile");
  if (mobileCount) mobileCount.textContent = `(${visibleLore.length})`;
  $("caseList").innerHTML = visibleLore.map(item => {
    const isSelected = item.id === focusId;
    const isPlaceMatch = focusedPlace && item.place === focusedPlace;
    return `
      <button class="case-item ${isSelected ? "selected" : ""} ${isPlaceMatch ? "place-match" : ""}">
        <span class="mini" style="--node:${themes[item.theme]}">${item.theme[0]}</span>
        <span><strong>${item.title}</strong><small>${item.place} · ${item.year}</small></span>
        ${pinned.has(item.id) ? '<span class="saved-dot" aria-label="Pinned">★</span>' : ""}
      </button>`;
  }).join("") || empty("No matching lore.");
  $("caseList").querySelectorAll("button").forEach((button, i) => {
    button.onclick = () => {
      if (isMobileView()) setMobileIndexOpen(false);
      pivotTo(visibleLore[i].id, { forceFocusZoom: viewMode === "local" });
    };
  });
}

// --- Dossier Panel (Lore OR Place) ---
function relationSummary(fromNode, neighborNode, edge) {
  if (edge.kind === "place") {
    return fromNode.type === "lore" ? "Place" : `${neighborNode.data.theme} · ${neighborNode.data.year}`;
  }
  return edge.label;
}

let lastCueNodeId = null;
function updateMobileStoryCue(focused) {
  const cue = $("mobileStoryCue");
  if (!cue || !focused) return;
  const dot = $("cueDot");
  const kicker = $("cueKicker");
  const title = $("cueTitle");
  if (focused.type === "place") {
    const place = focused.data;
    dot.className = "cue-dot is-place";
    dot.style.removeProperty("--cue-accent");
    kicker.textContent = `${place.detour ? "Detour" : "Route 1 stop"} · Place`;
    title.textContent = place.name;
  } else {
    const item = focused.data;
    dot.className = "cue-dot";
    dot.style.setProperty("--cue-accent", focused.color);
    kicker.textContent = `${item.theme} · ${item.place} · ${item.year}`;
    title.textContent = item.title;
  }
  cue.setAttribute("aria-label", `Read more about ${focused.title}`);
  if (lastCueNodeId && lastCueNodeId !== focused.id && !reducedMotion.matches) {
    cue.classList.remove("is-updated");
    void cue.offsetWidth;
    cue.classList.add("is-updated");
  }
  lastCueNodeId = focused.id;
}

function renderDossier() {
  const panel = $("dossier");
  const focused = nodeMap.get(focusId);
  if (!focused) {
    panel.innerHTML = empty("Select any place or lore node on the graph.");
    return;
  }

  updateMobileStoryCue(focused);

  const neighbors = (adj.get(focusId) || []).map(({ neighborId, edge }) => ({
    node: nodeMap.get(neighborId),
    edge
  }));

  if (focused.type === "place") {
    const place = focused.data;
    const loreLinks = neighbors.filter(n => n.node.type === "lore");
    const stopLinks = neighbors.filter(n => n.node.type === "place");
    panel.innerHTML = `
      <div class="case-tag">
        <span>${place.detour ? "Detour" : "Route 1 stop"}</span>
        <span class="case-tag-right">
          <button type="button" class="back-to-graph">↑ Graph</button>
          <span class="status place-badge">Place</span>
        </span>
      </div>
      <h2>${place.name}</h2>
      <div class="case-meta">${place.region}</div>
      <figure class="dossier-figure is-loading" id="dossierFigure"></figure>
      <p class="synopsis">${place.summary}</p>
      <h3>Lore connected here (${loreLinks.length})</h3>
      ${loreLinks.map(({ node: n, edge }) => `
        <button class="connection" data-pivot="${n.id}">
          <span>
            <strong>${n.title}</strong>
            <small>${edge.kind === "place" ? `${n.data.theme} · ${n.data.year}` : `${n.data.place} · ${edge.label}`}</small>
            ${edge.why ? `<span class="conn-why">${edge.why}</span>` : ""}
          </span>
          <span class="conn-arrow">Pivot →</span>
        </button>`).join("") || empty("No lore linked yet.")}
      <h3>Neighboring stops</h3>
      ${stopLinks.map(({ node: n, edge }) => `
        <button class="connection" data-pivot="${n.id}">
          <span><strong>${n.title}</strong><small>${edge.label}</small></span>
          <span class="conn-arrow">Pivot →</span>
        </button>`).join("")}`;
  } else {
    const item = focused.data;
    const saved = pinned.has(item.id);
    const placeLinks = neighbors.filter(n => n.node.type === "place");
    const loreLinks = neighbors.filter(n => n.node.type === "lore");
    panel.innerHTML = `
      <div class="case-tag">
        <span>${item.theme}</span>
        <span class="case-tag-right">
          <button type="button" class="back-to-graph">↑ Graph</button>
          <span class="status doc">Documented</span>
        </span>
      </div>
      <h2>${item.title}</h2>
      <div class="case-meta">${item.place} · ${item.year}</div>
      <figure class="dossier-figure is-loading" id="dossierFigure"></figure>
      <p class="synopsis">${item.intro}</p>
      <p>${item.story}</p>
      <h3>Places</h3>
      ${placeLinks.map(({ node: n, edge }) => `
        <button class="connection" data-pivot="${n.id}">
          <span>
            <strong>${n.title}</strong>
            <small>${edge.kind === "place" ? n.data.region : edge.label}</small>
            ${edge.why ? `<span class="conn-why">${edge.why}</span>` : ""}
          </span>
          <span class="conn-arrow">Pivot →</span>
        </button>`).join("")}
      ${loreLinks.length ? `<h3>Connected lore</h3>
      ${loreLinks.map(({ node: n, edge }) => `
        <button class="connection" data-pivot="${n.id}">
          <span>
            <strong>${n.title}</strong>
            <small>${n.data.place} · ${relationSummary(focused, n, edge)}</small>
            ${edge.why ? `<span class="conn-why">${edge.why}</span>` : ""}
          </span>
          <span class="conn-arrow">Pivot →</span>
        </button>`).join("")}` : ""}
      <h3>Sources</h3>
      <div class="evidence">${item.sources.map(([name, url]) =>
        `<a href="${url}" target="_blank" rel="noopener">${name} ↗</a>`).join("")}</div>
      <button class="save ${saved ? "is-saved" : ""}" aria-pressed="${saved}">
        ${saved ? "Unpin from saved" : "Pin to saved"}</button>`;

    panel.querySelector(".save").onclick = event => {
      const key = `bureau.pin.${item.id}`;
      const isSaved = pinned.has(item.id);
      try {
        if (isSaved) localStorage.removeItem(key);
        else localStorage.setItem(key, "1");
      } catch (error) {
        event.currentTarget.textContent = `Pin unchanged: ${error.message}`;
        return;
      }
      if (isSaved) pinned.delete(item.id);
      else pinned.add(item.id);
      renderNotebook();
      renderIndex();
      event.currentTarget.classList.toggle("is-saved", !isSaved);
      event.currentTarget.setAttribute("aria-pressed", String(!isSaved));
      event.currentTarget.textContent = !isSaved ? "Unpin from saved" : "Pin to saved";
    };
  }

  panel.scrollTop = 0;
  hydrateDossierPhoto(focusId);
  prefetchNeighbors(focusId);

  const backGraphBtn = panel.querySelector(".back-to-graph");
  if (backGraphBtn) {
    backGraphBtn.onclick = () => {
      $("mapColumn").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
    };
  }

  panel.querySelectorAll("[data-pivot]").forEach(btn => {
    btn.onclick = () => {
      if (viewMode === "corridor") viewMode = "local";
      pivotTo(btn.dataset.pivot, { forceFocusZoom: true });
      if (isMobileView()) {
        panel.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
      }
    };
  });
}

// --- Pivot Trail Breadcrumbs ---
function renderTrail() {
  const container = $("pivotTrail");
  if (pivotHistory.length <= 1) {
    container.classList.add("empty");
    container.innerHTML = "";
    return;
  }
  container.classList.remove("empty");
  const start = Math.max(0, pivotHistory.length - 5);
  const slice = pivotHistory.slice(start);
  let html = "";
  if (trailIndex > 0) {
    html += `<button class="trail-back" id="trailBack" title="Step back ([)">← Back</button>`;
  }
  slice.forEach((id, idx) => {
    const absIdx = start + idx;
    const n = nodeMap.get(id);
    if (!n) return;
    if (idx > 0) html += `<span class="trail-sep">›</span>`;
    html += `<button class="trail-crumb ${absIdx === trailIndex ? "current" : ""}" data-trail-idx="${absIdx}">${n.label}</button>`;
  });
  container.innerHTML = html;

  const backBtn = $("trailBack");
  if (backBtn) backBtn.onclick = () => stepBack();
  container.querySelectorAll("[data-trail-idx]").forEach(btn => {
    btn.onclick = () => {
      const idx = Number(btn.dataset.trailIdx);
      if (idx === trailIndex) return;
      trailIndex = idx;
      pivotTo(pivotHistory[idx], { recordHistory: false, forceFocusZoom: viewMode === "local" });
    };
  });
}

function stepBack() {
  if (trailIndex <= 0) return;
  trailIndex--;
  pivotTo(pivotHistory[trailIndex], { recordHistory: false, forceFocusZoom: viewMode === "local" });
}

// --- Graph Layouts (79 nodes: 12 Places + 67 Lore Entries) ---
// Stylized real-world geography (North = up, East = right) with generous spacing
const CORRIDOR_POS = {
  // 12 Places
  "place:Brookland":       { x: -860, y:  330 },
  "place:Woodridge":       { x: -450, y:  380 },
  "place:Mount Rainier":   { x: -180, y:  155 },
  "place:North Brentwood": { x:   95, y:    5 },
  "place:Bladensburg":     { x:  520, y:  280 },
  "place:Hyattsville":     { x:  255, y: -260 },
  "place:Edmonston":       { x:  670, y:   15 },
  "place:University Park": { x:  135, y: -615 },
  "place:Riverdale Park":  { x:  565, y: -395 },
  "place:Riverdale":       { x: 1085, y: -425 },
  "place:College Park":    { x:  525, y: -770 },
  "place:Berwyn Heights":  { x:  920, y: -795 },
  "place:Greenbelt":       { x: 1060, y: -1025 },

  // Brookland lore
  "mbt":              { x: -1130, y:  205 },
  "bellair":          { x: -1120, y:  440 },
  "bunche-house":     { x:  -930, y:  575 },
  "catacombs":        { x:  -895, y:   70 },
  "fort-bunker-hill": { x:  -650, y:   85 },
  "colonel-brooks":        { x:  -715, y:  250 },
  "dance-place":           { x: -1150, y:   10 },
  "right-proper-monroe":   { x:  -945, y:  345 },
  "north-central-freeway": { x: -1135, y:  210 },
  "sterling-brown":        { x: -1125, y:  445 },

  // Woodridge lore
  "chuck-brown":           { x:  -715, y:  570 },
  "library":               { x:  -480, y:  615 },
  "line-82":               { x:  -255, y:  605 },
  "fort-lincoln":          { x:   -45, y:  535 },
  "subbs-by-carl":         { x:  -475, y:  785 },
  "boys-reformatory":      { x:  -185, y:  775 },
  "district-clay":         { x:  -700, y:  745 },

  // Mount Rainier lore
  "boundary-stone":        { x:  -415, y:  -65 },
  "sears-houses":          { x:  -415, y:  165 },
  "terminal":              { x:  -195, y:  385 },
  "exorcist-lore":         { x:    85, y:  315 },
  "glut-coop":             { x:   -45, y:  205 },
  "joes-movement":         { x:  -590, y: -155 },
  "clay-and-glass":        { x:  -615, y: -335 },
  "bike-coop":             { x:  -385, y: -460 },
  "bunker-hill-murals":      { x:  -760, y: -235 },
  "cameo-theater":           { x:  -605, y:  390 },
  "pennyroyal-station":      { x:  -275, y:  255 },
  "washington-glass-school": { x:  -785, y: -405 },
  "potomac-fish-house":      { x:  -425, y:  340 },
  "bass-liquors-feud":       { x:  -285, y:   70 },
  "mr-censure-drama":        { x:  -595, y:  -10 },
  "backyard-wood-kiln":      { x:  -770, y:  -65 },

  // North Brentwood lore
  "windom-barrier":        { x:  -165, y: -110 },
  "windom-monument":       { x:  -295, y: -175 },
  "randalls":              { x:  -190, y: -325 },
  "bartlett-usct":         { x:  -390, y: -285 },
  "siss-tavern":           { x:    25, y: -225 },
  "rosenwald-school":      { x:  -150, y:   45 },

  // Bladensburg lore
  "peace-cross":           { x:   245, y:  485 },
  "dueling-grounds":       { x:   455, y:  545 },
  "bostwick":              { x:   735, y:  215 },
  "bladensburg-1814":      { x:   790, y:  385 },
  "battlefield-landmark":  { x:   970, y:  445 },
  "silted-port":           { x:   685, y:  555 },
  "anacostia-trails":      { x:   920, y:  525 },
  "mussel-power":             { x:   970, y:  315 },
  "carnes-balloon":           { x:   565, y:  710 },
  "hospital-hill-annexation": { x:   835, y:  695 },
  "jimmys-place":             { x:   315, y:  675 },

  // Hyattsville lore
  "crossing":              { x:   340, y:   25 },
  "armory":                { x:    55, y: -385 },
  "franklins":             { x:   245, y: -425 },
  "postmaster":            { x:   405, y: -365 },
  "lustine-glass":         { x:  -125, y: -440 },
  "driskell-park":         { x:  -240, y: -565 },
  "streetcar-82":          { x:   185, y: -115 },
  "hyattsville-crossing":  { x:   -10, y: -540 },
  "vote-16":               { x:  -355, y: -445 },
  "food-forests":          { x:  -420, y: -625 },
  "pyramid-atlantic":      { x:   160, y: -285 },
  "vigilante-meadworks":   { x:   310, y: -255 },
  "trolley-trail-day":     { x:   495, y: -290 },
  "single-tax":               { x:  -545, y: -510 },
  "morgan-wootten":           { x:   185, y: -560 },
  "leaf-blower-chicken-wars": { x:  -455, y: -775 },
  "west-hyattsville-metro":   { x:  -315, y: -620 },

  // Edmonston lore
  "matsudaira":         { x:   875, y:   80 },
  "green-street":       { x:   880, y:  -80 },
  "mount-rose":         { x:  1050, y:   15 },
  "community-forklift": { x:  1100, y:  195 },
  "eco-city-farms":     { x:  1245, y:   30 },

  // University Park lore
  "bloomfield":              { x:   -85, y: -670 },
  "no-storefronts":          { x:   -10, y: -810 },
  "queens-chapel-barricade": { x:  -245, y: -745 },
  "up-porchfest":            { x:  -225, y: -905 },

  // Riverdale Park lore
  "trolley-trail":       { x:   450, y: -165 },
  "leland-hospital":     { x:   375, y: -505 },
  "missing-s":           { x:   765, y: -350 },
  "plummer-diary":       { x:   775, y: -200 },
  "rosalie-letters":     { x:   965, y: -235 },
  "ercoupe":             { x:   735, y: -545 },
  "whole-foods-lawsuit": { x:   545, y: -575 },
  "manifest-bread":      { x:   610, y: -445 },
  "rfm-marc":            { x:   625, y: -275 },

  // Riverdale (East Riverdale) lore
  "two-riverdales":        { x: 1125, y: -265 },
  "riverdale-purple-line": { x: 1275, y: -385 },
  "browning-baines":       { x: 1255, y: -555 },
  "purple-line-walkout":   { x: 1455, y: -445 },

  // College Park lore
  "rossborough":      { x:   335, y: -695 },
  "henson":           { x:   205, y: -865 },
  "great-fire":       { x:   345, y: -965 },
  "lakeland-lake":    { x:   555, y: -1005 },
  "van-deman":        { x:   730, y: -860 },
  "airmail":          { x:   750, y: -705 },
  "berliner":         { x:   955, y: -695 },
  "boondocks-dbk":    { x:   155, y: -1025 },
  "testudo-fire":     { x:   350, y: -1135 },
  "route-1-beating":       { x:   565, y: -1175 },
  "thirsty-turtle":        { x:   755, y: -1010 },
  "town-hall-demolition":  { x:   745, y: -1195 },
  "lakeland-reparations":  { x:   535, y: -1330 },
  "may-1970-route1":       { x:   160, y: -1205 },
  "tornado-2001":          { x:   340, y: -1325 },
  "knox-boxes-riots":      { x:   725, y: -1355 },

  // Greenbelt lore
  "new-deal-town":         { x:  855, y: -1135 },
  "greenbelt-theatre":     { x: 1085, y: -1150 },
  "goddard-space":         { x: 1235, y:  -945 },
  "fbi-hq-war":            { x: 1125, y:  -805 },
  "sergey-brin":           { x: 1295, y: -1125 },
  "new-deal-cafe":         { x:  975, y: -1330 },
  "underpasses":           { x: 1195, y: -1335 },
  "tool-library":          { x: 1445, y:  -975 },
  "greenbelt-reparations": { x: 1385, y: -1295 },
  "news-review-scotus":    { x: 1090, y: -1495 },
  "mother-and-child":      { x: 1315, y: -1480 },
  "chasanow-red-scare":    { x:  925, y: -1495 },
  "beltway-plaza-saga":    { x: 1485, y: -1145 },
  "greenbelt-pottery":     { x: 1525, y: -1355 },

  // Berwyn Heights lore
  "charlton-heights":      { x: 1045, y: -670 },
  "odea-tower":            { x: 1215, y: -715 },
  "calvo-swat-raid":       { x:  915, y: -945 },
  "indian-creek-trail":    { x:  745, y: -885 }
};

function nodeGroupName(n) {
  return n.type === "place" ? "Places" : n.data.theme;
}

const HUB_GROUP_ORDER = ["Places", ...Object.keys(themes)];
const HUB_FILTER_THRESHOLD = 8;

function getDirectNeighbors(rootId) {
  return (adj.get(rootId) || []).map(({ neighborId, edge }) => ({
    node: nodeMap.get(neighborId),
    edge
  }));
}

function renderHubFilters() {
  const bar = $("hubFilters");
  if (!bar) return;
  const direct = getDirectNeighbors(focusId);
  if (viewMode !== "local" || direct.length < HUB_FILTER_THRESHOLD) {
    bar.classList.add("empty");
    bar.innerHTML = "";
    return;
  }

  const counts = new Map();
  for (const { node: n } of direct) {
    const g = nodeGroupName(n);
    counts.set(g, (counts.get(g) || 0) + 1);
  }
  const presentGroups = HUB_GROUP_ORDER.filter(g => counts.has(g));
  if (presentGroups.length <= 1) {
    bar.classList.add("empty");
    bar.innerHTML = "";
    return;
  }
  if (hubGroupFilter !== "All" && !counts.has(hubGroupFilter)) {
    hubGroupFilter = "All";
  }

  bar.classList.remove("empty");
  const pills = [
    `<button type="button" class="hub-pill ${hubGroupFilter === "All" ? "active" : ""}" data-hub-group="All">All <span class="pill-count">${direct.length}</span></button>`,
    ...presentGroups.map(g => {
      const dot = g === "Places"
        ? `<i class="is-place" aria-hidden="true"></i>`
        : `<i style="--dot:${themes[g]}" aria-hidden="true"></i>`;
      return `<button type="button" class="hub-pill ${hubGroupFilter === g ? "active" : ""}" data-hub-group="${g}">${dot}${g} <span class="pill-count">${counts.get(g)}</span></button>`;
    })
  ];
  bar.innerHTML = pills.join("");
  bar.querySelectorAll("[data-hub-group]").forEach(btn => {
    btn.onclick = () => {
      const nextGroup = btn.dataset.hubGroup;
      if (nextGroup === hubGroupFilter) return;
      hubGroupFilter = nextGroup;
      relayoutCurrentPivot(true);
    };
  });
}

function relayoutCurrentPivot(animateCam = true) {
  const targetPositions = viewMode === "local"
    ? computeLocalLayout(focusId, null)
    : computeCorridorLayout();

  const dur = reducedMotion.matches ? 0 : 540;
  const now = performance.now();
  for (const n of nodes) {
    const t = targetPositions.get(n.id);
    n.sx = n.x;
    n.sy = n.y;
    n.tx = t.x;
    n.ty = t.y;
    if (dur === 0) { n.x = t.x; n.y = t.y; }
  }
  layoutAnim = dur > 0 ? { start: now, duration: dur } : null;
  if (animateCam && viewMode === "local") {
    animateCameraTo(getLocalFocusCamera(getLocalZoom()), dur);
  }
  syncNodeContent();
  renderHubFilters();
  updateToolbarAndMetrics();
  requestFrame();
}

function computeHops(rootId) {
  const hops = new Map();
  const queue = [rootId];
  hops.set(rootId, 0);
  while (queue.length) {
    const cur = queue.shift();
    const d = hops.get(cur);
    for (const { neighborId } of adj.get(cur)) {
      if (!hops.has(neighborId)) {
        hops.set(neighborId, d + 1);
        queue.push(neighborId);
      }
    }
  }
  for (const n of nodes) {
    n.hop = hops.has(n.id) ? hops.get(n.id) : 4;
    n.isActiveDirect = false;
    n.isParkedDirect = false;
  }
  return hops;
}

function normalizeAngle(a) {
  return ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
}

function computeLocalLayout(rootId, prevId) {
  const hops = computeHops(rootId);
  const targets = new Map();
  const rootNode = nodeMap.get(rootId);
  targets.set(rootId, { x: 0, y: 0, angle: 0, radius: 0, rx: 0, ry: 0, tier: 0 });

  const allRing1 = nodes.filter(n => hops.get(n.id) === 1);
  const filteringHub = allRing1.length >= HUB_FILTER_THRESHOLD && hubGroupFilter !== "All";
  const ring1 = filteringHub
    ? allRing1.filter(n => nodeGroupName(n) === hubGroupFilter)
    : allRing1.slice();
  const parkedRing1 = filteringHub
    ? allRing1.filter(n => nodeGroupName(n) !== hubGroupFilter)
    : [];

  for (const n of ring1) n.isActiveDirect = true;
  for (const n of parkedRing1) n.isParkedDirect = true;

  // Order Ring 1: preserve spatial continuity on single-step pivots, and group semantically on large hubs
  let orderedRing1 = ring1.slice();
  let anchorAngle;
  const prevNode = prevId ? nodeMap.get(prevId) : null;
  const canContinue = initialized && prevNode && rootNode &&
    Math.hypot(prevNode.x - rootNode.x, prevNode.y - rootNode.y) > 8;

  const groupRank = n => HUB_GROUP_ORDER.indexOf(nodeGroupName(n));

  if (ring1.length >= 10) {
    // Group large hubs cleanly by Places -> Theme so visual clusters emerge naturally
    const inRing1Prev = canContinue && ring1.some(n => n.id === prevId);
    anchorAngle = inRing1Prev
      ? Math.atan2(prevNode.y - rootNode.y, prevNode.x - rootNode.x)
      : -Math.PI / 2;
    const sorted = ring1
      .filter(n => !inRing1Prev || n.id !== prevId)
      .sort((a, b) => groupRank(a) - groupRank(b) || a.label.localeCompare(b.label));
    orderedRing1 = inRing1Prev ? [prevNode, ...sorted] : sorted;
  } else if (canContinue && ring1.some(n => n.id === prevId)) {
    anchorAngle = Math.atan2(prevNode.y - rootNode.y, prevNode.x - rootNode.x);
    const others = ring1
      .filter(n => n.id !== prevId)
      .sort((a, b) => {
        const da = normalizeAngle(Math.atan2(a.y - rootNode.y, a.x - rootNode.x) - anchorAngle);
        const db = normalizeAngle(Math.atan2(b.y - rootNode.y, b.x - rootNode.x) - anchorAngle);
        return da - db;
      });
    orderedRing1 = [prevNode, ...others];
  } else if (canContinue && ring1.length) {
    orderedRing1.sort((a, b) =>
      Math.atan2(a.y - rootNode.y, a.x - rootNode.x) -
      Math.atan2(b.y - rootNode.y, b.x - rootNode.x)
    );
    anchorAngle = Math.atan2(orderedRing1[0].y - rootNode.y, orderedRing1[0].x - rootNode.x);
  } else {
    if (ring1.length === 2) anchorAngle = -Math.PI;
    else if (ring1.length === 3) anchorAngle = -Math.PI / 2;
    else if (ring1.length === 4) anchorAngle = -3 * Math.PI / 4;
    else if (ring1.length === 5) anchorAngle = -Math.PI / 2;
    else anchorAngle = -Math.PI / 2 - Math.PI / Math.max(ring1.length, 1);
  }

  // Adaptive Ring-1 geometry: single airy orbit for <=7, staggered dual-orbit (inner + outer) for >=8!
  const k = orderedRing1.length;
  const dualR1 = k >= 8;
  let r1Inner, r1Outer;
  if (!dualR1) {
    r1Inner = Math.max(245, Math.round(k * 40));
    r1Outer = r1Inner;
  } else {
    const innerCount = Math.floor(k / 2);
    r1Inner = Math.max(260, Math.round((innerCount * 185) / (Math.PI * 2)));
    r1Outer = r1Inner + 175;
  }

  // Gentle horizontal ellipse on busy hubs gives wide labels extra separation at top & bottom
  const aspectX = dualR1 ? 1.15 : (k >= 6 ? 1.08 : 1.0);
  const aspectY = dualR1 ? 0.94 : 1.0;

  if (!dualR1) {
    orderedRing1.forEach((n, i) => {
      const angle = anchorAngle + (Math.PI * 2 * i) / Math.max(k, 1);
      const rx = r1Inner * aspectX;
      const ry = r1Inner * aspectY;
      targets.set(n.id, {
        x: Math.cos(angle) * rx,
        y: Math.sin(angle) * ry,
        angle,
        radius: r1Inner,
        rx,
        ry,
        tier: 1
      });
    });
  } else {
    // Split evenly into separate inner & outer rings (eliminates odd-k wraparound seam collisions)
    const innerNodes = [];
    const outerNodes = [];
    orderedRing1.forEach((n, i) => {
      if (i % 2 === 0 && innerNodes.length < Math.floor(k / 2)) innerNodes.push(n);
      else outerNodes.push(n);
    });
    const innerStep = (Math.PI * 2) / Math.max(innerNodes.length, 1);
    const outerStep = (Math.PI * 2) / Math.max(outerNodes.length, 1);
    innerNodes.forEach((n, j) => {
      const angle = anchorAngle + innerStep * j;
      const rx = r1Inner * aspectX;
      const ry = r1Inner * aspectY;
      targets.set(n.id, {
        x: Math.cos(angle) * rx,
        y: Math.sin(angle) * ry,
        angle,
        radius: r1Inner,
        rx,
        ry,
        tier: 1
      });
    });
    outerNodes.forEach((n, j) => {
      const angle = anchorAngle + innerStep * 0.5 + outerStep * j;
      const rx = r1Outer * aspectX;
      const ry = r1Outer * aspectY;
      targets.set(n.id, {
        x: Math.cos(angle) * rx,
        y: Math.sin(angle) * ry,
        angle,
        radius: r1Outer,
        rx,
        ry,
        tier: 1
      });
    });
  }

  // If user filtered a busy hub, park the other direct neighbors cleanly on a soft outer ring
  let prevOuter = r1Outer * Math.max(aspectX, aspectY);
  if (parkedRing1.length) {
    const parkedR = prevOuter + 185;
    parkedRing1.sort((a, b) => groupRank(a) - groupRank(b) || a.label.localeCompare(b.label));
    parkedRing1.forEach((n, i) => {
      const angle = -Math.PI / 2 + (Math.PI * 2 * i) / parkedRing1.length;
      targets.set(n.id, {
        x: Math.cos(angle) * parkedR,
        y: Math.sin(angle) * parkedR,
        angle,
        radius: parkedR,
        rx: parkedR,
        ry: parkedR,
        tier: 1.5
      });
    });
    prevOuter = parkedR;
  }

  // Ring 2+ dynamically sized & staggered when dense so zoomed-out rings stay clean too
  const maxHop = Math.max(...nodes.map(n => n.hop));
  let r2Display = prevOuter + 210;
  for (let d = 2; d <= maxHop; d++) {
    const layer = nodes.filter(n => n.hop === d);
    if (!layer.length) continue;
    const dualLayer = layer.length >= 16;
    const perSub = dualLayer ? Math.ceil(layer.length / 2) : layer.length;
    const baseR = Math.max(prevOuter + 205, Math.round((perSub * 145) / (Math.PI * 2)));
    const outerR = dualLayer ? baseR + 145 : baseR;
    if (d === 2) r2Display = baseR;

    const proposals = layer.map(n => {
      let vx = 0, vy = 0, count = 0;
      for (const { neighborId } of adj.get(n.id)) {
        const nb = nodeMap.get(neighborId);
        if (nb.hop < d && targets.has(neighborId)) {
          const t = targets.get(neighborId);
          const len = Math.hypot(t.x, t.y) || 1;
          vx += t.x / len;
          vy += t.y / len;
          count++;
        }
      }
      let angle;
      if (count > 0 && Math.hypot(vx, vy) > 0.05) {
        angle = Math.atan2(vy, vx);
      } else if (initialized) {
        angle = Math.atan2(n.y - rootNode.y, n.x - rootNode.x);
      } else {
        angle = (nodes.indexOf(n) / nodes.length) * Math.PI * 2;
      }
      return { n, angle };
    });

    proposals.sort((a, b) => a.angle - b.angle);
    const minAngularGap = (Math.PI * 1.92) / Math.max(proposals.length, 1);
    for (let pass = 0; pass < 8; pass++) {
      for (let i = 0; i < proposals.length; i++) {
        const a = proposals[i];
        const b = proposals[(i + 1) % proposals.length];
        const diff = normalizeAngle(b.angle - a.angle);
        if (proposals.length > 1 && diff < minAngularGap) {
          const push = (minAngularGap - diff) * 0.5;
          a.angle -= push;
          b.angle += push;
        }
      }
    }

    proposals.forEach(({ n, angle }, idx) => {
      const r = dualLayer ? (idx % 2 === 0 ? baseR : outerR) : baseR;
      targets.set(n.id, {
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        angle,
        radius: r,
        rx: r,
        ry: r,
        tier: d
      });
    });
    prevOuter = outerR;
  }

  activeRings = {
    r1Inner,
    r1Outer,
    aspectX,
    aspectY,
    r2: r2Display,
    dualR1,
    activeCount: k,
    totalDirect: allRing1.length
  };

  // Deterministic anti-overlap relaxation with elliptical horizontal clearance for wide labels
  const pos = nodes.map(n => {
    const t = targets.get(n.id);
    return {
      id: n.id, hop: n.hop, tier: t.tier,
      x: t.x, y: t.y, rx: t.rx, ry: t.ry, ax: t.x, ay: t.y
    };
  });

  for (let iter = 0; iter < 36; iter++) {
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const a = pos[i], b = pos[j];
        // Penalize horizontal proximity slightly more since labels are wider than tall
        const dx = b.x - a.x;
        const dy = (b.y - a.y) * 1.25;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = (a.tier <= 1 || b.tier <= 1) ? 168 : 138;
        if (dist < minDist) {
          const overlap = (minDist - dist) * 0.42;
          const ux = dx / dist, uy = (dy / dist) / 1.25;
          if (a.hop > 0) {
            const w = a.tier === 1 ? 0.28 : 0.65;
            a.x -= ux * overlap * w;
            a.y -= uy * overlap * w;
          }
          if (b.hop > 0) {
            const w = b.tier === 1 ? 0.28 : 0.65;
            b.x += ux * overlap * w;
            b.y += uy * overlap * w;
          }
        }
      }
    }
    for (const p of pos) {
      if (p.hop === 0) { p.x = 0; p.y = 0; continue; }
      const ex = p.rx || 1, ey = p.ry || 1;
      const norm = Math.hypot(p.x / ex, p.y / ey) || 1;
      const pull = p.tier === 1 ? 0.52 : 0.36;
      const targetScale = 1 + (1 / norm - 1) * pull;
      p.x *= targetScale;
      p.y *= targetScale;
      if (p.tier === 1) {
        p.x = p.x * 0.84 + p.ax * 0.16;
        p.y = p.y * 0.84 + p.ay * 0.16;
      }
    }
  }

  const out = new Map();
  for (const p of pos) out.set(p.id, { x: p.x, y: p.y });
  return out;
}

let cachedCorridorPositions = null;
function computeCorridorLayout() {
  computeHops(focusId);
  if (cachedCorridorPositions) return cachedCorridorPositions;

  // Deterministic anti-overlap relaxation on the 79-node stylized map, keeping places firmly anchored
  const pos = nodes.map(n => {
    const p = CORRIDOR_POS[n.id] || { x: 0, y: 0 };
    return { id: n.id, isPlace: n.type === "place", x: p.x, y: p.y, ax: p.x, ay: p.y };
  });

  for (let iter = 0; iter < 30; iter++) {
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const a = pos[i], b = pos[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = 178;
        if (dist < minDist) {
          const overlap = (minDist - dist) * 0.45;
          const ux = dx / dist, uy = dy / dist;
          const wa = a.isPlace ? 0.12 : 0.58;
          const wb = b.isPlace ? 0.12 : 0.58;
          a.x -= ux * overlap * wa;
          a.y -= uy * overlap * wa;
          b.x += ux * overlap * wb;
          b.y += uy * overlap * wb;
        }
      }
    }
    for (const p of pos) {
      const pull = p.isPlace ? 0.45 : 0.06;
      p.x += (p.ax - p.x) * pull;
      p.y += (p.ay - p.y) * pull;
    }
  }

  cachedCorridorPositions = new Map();
  for (const p of pos) cachedCorridorPositions.set(p.id, { x: p.x, y: p.y });
  return cachedCorridorPositions;
}

// --- Camera Helpers ---
function getLocalZoom() {
  const w = viewport.clientWidth || 720;
  const h = viewport.clientHeight || 560;
  const rx = (activeRings.r1Outer || 245) * (activeRings.aspectX || 1);
  const ry = (activeRings.r1Outer || 245) * (activeRings.aspectY || 1);
  const padX = w < 560 ? 64 : 112;
  const padY = w < 560 ? 64 : 92;
  const fitX = Math.max(80, w / 2 - padX) / Math.max(rx, 180);
  const fitY = Math.max(80, h / 2 - padY) / Math.max(ry, 180);
  const maxScale = w < 560 ? 0.72 : 0.98;
  const minScale = w < 560 ? 0.28 : 0.44;
  return clamp(Math.min(fitX, fitY), minScale, maxScale);
}

function getOverviewCamera(targetPositions) {
  const w = viewport.clientWidth || 720;
  const h = viewport.clientHeight || 560;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const n of nodes) {
    const p = targetPositions ? targetPositions.get(n.id) : { x: n.tx, y: n.ty };
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  const padX = w < 560 ? 200 : 140;
  const padY = w < 560 ? 180 : 110;
  const bottomInset = w < 560 ? 52 : 36;
  const bw = (maxX - minX) + padX * 2;
  const bh = (maxY - minY) + padY * 2;
  const s = Math.max(0.11, Math.min(0.92, Math.min(w / bw, (h - bottomInset) / bh)));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return { x: w / 2 - cx * s, y: (h - bottomInset * 0.4) / 2 - cy * s, scale: s };
}

function getLocalFocusCamera(scale = getLocalZoom()) {
  const w = viewport.clientWidth || 720;
  const h = viewport.clientHeight || 560;
  return { x: w / 2, y: h * 0.5, scale };
}

function animateCameraTo(target, duration = 600) {
  if (reducedMotion.matches || duration <= 0 || !initialized) {
    cam.x = target.x;
    cam.y = target.y;
    cam.scale = target.scale;
    camAnim = null;
    requestFrame();
    return;
  }
  camAnim = {
    sx: cam.x, sy: cam.y, ss: cam.scale,
    tx: target.x, ty: target.y, ts: target.scale,
    start: performance.now(),
    duration
  };
  requestFrame();
}

// --- Core Pivot & Mode Transitions ---
function pivotTo(nextId, options = {}) {
  const { recordHistory = true, forceFocusZoom = false, instant = false, sync = true } = options;
  if (!nodeMap.has(nextId)) return;

  const changed = nextId !== focusId;
  prevFocusId = changed ? focusId : prevFocusId;
  focusId = nextId;
  if (changed) hubGroupFilter = "All";

  if (changed && recordHistory) {
    pivotHistory = pivotHistory.slice(0, trailIndex + 1);
    if (pivotHistory[pivotHistory.length - 1] !== focusId) {
      pivotHistory.push(focusId);
      trailIndex = pivotHistory.length - 1;
    }
  }

  const targetPositions = viewMode === "local"
    ? computeLocalLayout(focusId, prevFocusId)
    : computeCorridorLayout();

  const dur = (instant || reducedMotion.matches || !initialized) ? 0 : 620;
  const now = performance.now();

  for (const n of nodes) {
    const t = targetPositions.get(n.id);
    n.sx = initialized ? n.x : t.x;
    n.sy = initialized ? n.y : t.y;
    n.tx = t.x;
    n.ty = t.y;
    if (dur === 0) {
      n.x = t.x;
      n.y = t.y;
    }
  }
  layoutAnim = dur > 0 ? { start: now, duration: dur } : null;

  if (changed && prevFocusId && dur > 0) {
    pulseAnim = { fromId: prevFocusId, toId: focusId, start: now, duration: 760 };
  }

  if (viewMode === "local") {
    const baseZoom = getLocalZoom();
    // Always breathe cleanly to frame the new node's ring size (unless user zoomed closer manually)
    const desiredScale = (!initialized || forceFocusZoom || changed || cam.scale < baseZoom * 0.72)
      ? baseZoom
      : Math.min(1.45, cam.scale);
    animateCameraTo(getLocalFocusCamera(desiredScale), dur);
  } else if (!initialized || forceFocusZoom) {
    animateCameraTo(getOverviewCamera(targetPositions), dur);
  }

  initialized = true;
  syncNodeContent();
  renderHubFilters();
  updateToolbarAndMetrics();
  renderIndex();
  renderDossier();
  renderTrail();
  if (sync) syncUrl(changed);
  requestFrame();
}

function setViewMode(mode) {
  if (viewMode === mode && initialized) {
    if (mode === "local") animateCameraTo(getLocalFocusCamera(getLocalZoom()), 520);
    else animateCameraTo(getOverviewCamera(), 520);
    scheduleZoomUrlSync();
    return;
  }
  viewMode = mode;
  const targetPositions = mode === "local"
    ? computeLocalLayout(focusId, null)
    : computeCorridorLayout();

  const dur = reducedMotion.matches ? 0 : 680;
  const now = performance.now();
  for (const n of nodes) {
    const t = targetPositions.get(n.id);
    n.sx = n.x;
    n.sy = n.y;
    n.tx = t.x;
    n.ty = t.y;
    if (dur === 0) { n.x = t.x; n.y = t.y; }
  }
  layoutAnim = dur > 0 ? { start: now, duration: dur } : null;

  if (mode === "local") {
    animateCameraTo(getLocalFocusCamera(getLocalZoom()), dur);
  } else {
    animateCameraTo(getOverviewCamera(targetPositions), dur);
  }

  syncNodeContent();
  renderHubFilters();
  updateToolbarAndMetrics();
  syncUrl(true);
  requestFrame();
}

function updateToolbarAndMetrics() {
  $("localMode").classList.toggle("active", viewMode === "local");
  $("corridorMode").classList.toggle("active", viewMode === "corridor");
  const focusNode = nodeMap.get(focusId);
  const directCount = (adj.get(focusId) || []).length;
  const touch = coarsePointer.matches;
  if (viewMode === "local") {
    $("networkMetrics").textContent = `${focusNode.label} · ${directCount} direct links`;
    $("graphHint").textContent = touch
      ? "Tap any node to pivot · Pinch to zoom · Drag to pan"
      : "Click any node to pivot · Scroll to zoom out · Drag to pan";
  } else {
    $("networkMetrics").textContent = `${loreEntries.length} stories · ${corridorPlaces.length} places`;
    $("graphHint").textContent = touch
      ? "Tap to inspect · Tap again to pivot · Pinch to zoom"
      : "Click to inspect · Double-click to pivot · Scroll to zoom";
  }
}

let suppressClickUntil = 0;

// --- Persistent DOM Nodes ---
function createNodeElements() {
  const layer = $("nodes");
  layer.replaceChildren();

  for (const n of nodes) {
    const btn = document.createElement("button");
    btn.className = `node ${n.type}`;
    btn.dataset.id = n.id;
    if (n.type === "lore") btn.style.setProperty("--node", n.color);

    btn.setAttribute("aria-label", n.type === "lore"
      ? `${n.title} — ${n.data.place} (${n.data.theme})`
      : `${n.title} — Place`);

    btn.innerHTML = `
      <span class="symbol" aria-hidden="true">${n.symbol}</span>
      <span class="node-meta">
        <span class="node-label">${n.label}</span>
        <span class="node-rel"></span>
        <span class="pivot-pill" role="button" tabindex="-1">Pivot here ↻</span>
      </span>`;

    btn.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      hoverId = n.id;
      syncHoverClasses();
      requestFrame();
    });
    btn.addEventListener("pointerleave", event => {
      if (event.pointerType === "touch") return;
      if (hoverId === n.id) {
        hoverId = null;
        syncHoverClasses();
        requestFrame();
      }
    });

    btn.addEventListener("click", event => {
      if (performance.now() < suppressClickUntil) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event.target.closest(".pivot-pill")) {
        event.stopPropagation();
        viewMode = "local";
        pivotTo(n.id, { forceFocusZoom: true });
        return;
      }

      if (viewMode === "local") {
        if (n.id === focusId) {
          animateCameraTo(getLocalFocusCamera(getLocalZoom()), 460);
        } else {
          pivotTo(n.id);
        }
      } else {
        if (n.id === focusId) {
          viewMode = "local";
          pivotTo(n.id, { forceFocusZoom: true });
        } else {
          pivotTo(n.id, { forceFocusZoom: false });
        }
      }
    });

    btn.addEventListener("dblclick", event => {
      event.stopPropagation();
      viewMode = "local";
      pivotTo(n.id, { forceFocusZoom: true });
    });

    n.el = btn;
    layer.append(btn);
  }
}

function syncNodeContent() {
  const focusNode = nodeMap.get(focusId);
  const directEdgeMap = new Map();
  for (const { neighborId, edge } of (adj.get(focusId) || [])) {
    directEdgeMap.set(neighborId, edge);
  }

  for (const n of nodes) {
    const el = n.el;
    if (!el) continue;
    const isFocal = n.id === focusId;
    const isHop1 = n.hop === 1;
    el.classList.toggle("is-focal", isFocal);
    el.classList.toggle("is-hop-1", isHop1);
    el.classList.toggle("show-pivot-pill", viewMode === "corridor" && isFocal);
    el.setAttribute("aria-pressed", String(isFocal));

    const relEl = el.querySelector(".node-rel");
    if (isHop1 && directEdgeMap.has(n.id)) {
      const edge = directEdgeMap.get(n.id);
      const isGenericPlaceLink = edge.kind === "place";
      // On crowded hubs (>=10 links), omit repetitive "Lore here" / "Place" pills so distinct cross-links stand out
      if (activeRings.activeCount >= 10 && isGenericPlaceLink) {
        relEl.textContent = "";
      } else {
        relEl.textContent = isGenericPlaceLink
          ? (focusNode.type === "lore" ? "Place" : "Lore here")
          : edge.label;
      }
      el.title = edge.why ? `${n.title}: ${edge.why}` : `${n.title} — ${edge.label}`;
    } else {
      relEl.textContent = "";
      el.title = n.title;
    }
  }
  syncHoverClasses();
}

function syncHoverClasses() {
  const hoverNeighbors = new Set();
  if (hoverId) {
    for (const { neighborId } of (adj.get(hoverId) || [])) {
      hoverNeighbors.add(neighborId);
    }
  }
  for (const n of nodes) {
    if (!n.el) continue;
    n.el.classList.toggle("is-hover", n.id === hoverId);
    n.el.classList.toggle("is-hover-neighbor", hoverNeighbors.has(n.id));
  }
}

// --- Canvas & Frame Loop ---
function resizeCanvas() {
  const w = viewport.clientWidth;
  const h = viewport.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function worldToScreen(wx, wy) {
  return { x: cam.x + wx * cam.scale, y: cam.y + wy * cam.scale };
}

function edgeControlPoint(ax, ay, bx, by, edge) {
  const mx = (ax + bx) / 2;
  const my = (ay + by) / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  let bend = 0;
  if (edge.kind === "thread") bend = -Math.min(54, dist * 0.14);
  else if (edge.kind === "place-link") bend = Math.min(44, dist * 0.12);
  else if (edge.kind === "corridor") bend = Math.min(12, dist * 0.03);
  else bend = Math.min(16, dist * 0.05);

  return { cx: mx + nx * bend, cy: my + ny * bend };
}

function drawPill(x, y, text, alpha, accent = false) {
  if (alpha < 0.05) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = "600 10.5px 'Courier New', monospace";
  const padX = 7;
  const tw = ctx.measureText(text).width;
  const w = tw + padX * 2;
  const h = 19;
  const rx = x - w / 2;
  const ry = y - h / 2;

  ctx.fillStyle = accent ? "rgba(38,59,49,0.96)" : "rgba(21,36,31,0.9)";
  ctx.strokeStyle = accent ? "rgba(232,202,135,0.75)" : "rgba(195,184,144,0.38)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(rx, ry, w, h, 9);
  else ctx.rect(rx, ry, w, h);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent ? "#f7e5b7" : "#d8d1b5";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

function drawCanvas(now) {
  const w = viewport.clientWidth;
  const h = viewport.clientHeight;
  if (!w || !h) return;
  ctx.clearRect(0, 0, w, h);

  const focusNode = nodeMap.get(focusId);
  const focusScreen = worldToScreen(focusNode.x, focusNode.y);

  // 1. Subtle spotlight behind focused node
  const spotR = Math.max(160, 300 * cam.scale);
  const grad = ctx.createRadialGradient(focusScreen.x, focusScreen.y, 10, focusScreen.x, focusScreen.y, spotR);
  grad.addColorStop(0, `rgba(219,195,147,${0.12 * localFactor + 0.04})`);
  grad.addColorStop(1, "rgba(219,195,147,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 2. Concentric local rings (matching live adaptive ring radii & elliptical aspect)
  const ringAlpha = localFactor * (1 - corridorBlend);
  if (ringAlpha > 0.02) {
    const origin = worldToScreen(0, 0);
    const ax = activeRings.aspectX || 1;
    const ay = activeRings.aspectY || 1;
    const guides = activeRings.dualR1
      ? [
          [activeRings.r1Inner * ax, activeRings.r1Inner * ay, ""],
          [activeRings.r1Outer * ax, activeRings.r1Outer * ay, "DIRECT LINKS"],
          [activeRings.r2, activeRings.r2, "2 HOPS"]
        ]
      : [
          [activeRings.r1Outer * ax, activeRings.r1Outer * ay, "DIRECT LINKS"],
          [activeRings.r2, activeRings.r2, "2 HOPS"]
        ];
    ctx.save();
    for (const [rx, ry, tag] of guides) {
      const srx = rx * cam.scale;
      const sry = ry * cam.scale;
      ctx.strokeStyle = `rgba(214,193,144,${0.16 * ringAlpha})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 7]);
      ctx.beginPath();
      ctx.ellipse(origin.x, origin.y, srx, sry, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (tag && sry > 105) {
        ctx.setLineDash([]);
        ctx.font = "600 10px 'Courier New', monospace";
        ctx.fillStyle = `rgba(205,192,150,${0.44 * ringAlpha})`;
        ctx.textAlign = "center";
        ctx.fillText(tag, origin.x, origin.y - sry - 8);
      }
    }
    ctx.restore();
  }

  // 3. Stylized cartographic geography in Corridor Map mode (D.C.–MD line, Anacostia branches, compass)
  if (corridorBlend > 0.04) {
    ctx.save();
    ctx.globalAlpha = corridorBlend;

    // Stylized Anacostia River + NW & NE Branches meeting at Bladensburg
    const drawWater = pts => {
      const sp = pts.map(([wx, wy]) => worldToScreen(wx, wy));
      ctx.beginPath();
      ctx.moveTo(sp[0].x, sp[0].y);
      for (let i = 1; i < sp.length - 1; i++) {
        const mx = (sp[i].x + sp[i + 1].x) / 2;
        const my = (sp[i].y + sp[i + 1].y) / 2;
        ctx.quadraticCurveTo(sp[i].x, sp[i].y, mx, my);
      }
      ctx.lineTo(sp[sp.length - 1].x, sp[sp.length - 1].y);
      ctx.stroke();
    };

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(102,175,172,0.22)";
    ctx.lineWidth = Math.max(5, 18 * cam.scale);
    // Northwest Branch (NW -> between North Brentwood & Hyattsville -> Bladensburg)
    drawWater([[-420, -730], [-160, -455], [110, -165], [270, -55], [385, 115], [490, 305]]);
    // Northeast Branch (NNE -> east of College Park & Riverdale Park -> Bladensburg)
    drawWater([[745, -1010], [720, -660], [735, -280], [675, 35], [490, 305]]);
    // Main Anacostia River flowing southwest out of Bladensburg
    ctx.lineWidth = Math.max(7, 24 * cam.scale);
    drawWater([[490, 305], [310, 495], [85, 725]]);

    // River labels
    ctx.font = "600 10px 'Courier New', monospace";
    ctx.fillStyle = "rgba(136,204,198,0.52)";
    ctx.textAlign = "center";
    const nwLbl = worldToScreen(190, -90);
    const neLbl = worldToScreen(745, -430);
    const anaLbl = worldToScreen(205, 620);
    ctx.fillText("NW BRANCH", nwLbl.x, nwLbl.y);
    ctx.fillText("NE BRANCH", neLbl.x, neLbl.y);
    ctx.fillText("ANACOSTIA RIVER", anaLbl.x, anaLbl.y);

    // D.C. – Maryland diagonal border (Eastern Avenue, 1791)
    const b1 = worldToScreen(-720, -180);
    const b2 = worldToScreen(-10, 680);
    ctx.strokeStyle = "rgba(222,199,148,0.38)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.stroke();

    // Angled D.C. / Maryland border labels
    const bm = worldToScreen(-365, 245);
    const angle = Math.atan2(b2.y - b1.y, b2.x - b1.x);
    ctx.save();
    ctx.translate(bm.x, bm.y);
    ctx.rotate(angle);
    ctx.setLineDash([]);
    ctx.font = "700 10px 'Courier New', monospace";
    ctx.fillStyle = "rgba(224,205,158,0.52)";
    ctx.textAlign = "center";
    ctx.fillText("MARYLAND", 0, -9);
    ctx.fillText("WASHINGTON, D.C.", 0, 16);
    ctx.restore();

    // Crisp North compass indicator (top-right of viewport)
    const cx = w - 34, cy = 34;
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(219,195,147,0.45)";
    ctx.fillStyle = "rgba(219,195,147,0.75)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.lineTo(cx - 4, cy + 3);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 4, cy + 3);
    ctx.closePath();
    ctx.fill();
    ctx.font = "700 9.5px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("N", cx, cy + 12);

    ctx.restore();
  }

  // 4. Edges
  const pendingLabels = [];
  for (const edge of edges) {
    const na = nodeMap.get(edge.a);
    const nb = nodeMap.get(edge.b);
    const sa = worldToScreen(na.x, na.y);
    const sb = worldToScreen(nb.x, nb.y);

    const touchesFocus = edge.a === focusId || edge.b === focusId;
    const touchesHover = hoverId && (edge.a === hoverId || edge.b === hoverId);
    const touchesParked = na.isParkedDirect || nb.isParkedDirect;

    let alpha;
    if (touchesHover) {
      alpha = 0.96;
    } else if (touchesFocus) {
      alpha = touchesParked ? 0.22 : (activeRings.activeCount >= 12 ? 0.68 : 0.88);
    } else if (viewMode === "corridor") {
      if (edge.kind === "corridor") alpha = 0.78;
      else if (edge.kind === "place" || edge.kind === "detour") alpha = 0.45;
      else alpha = 0.20;
    } else {
      const maxHop = Math.max(na.hop, nb.hop);
      const localAlpha = maxHop <= 2 ? 0.14 : 0.06;
      const wideAlpha = edge.kind === "corridor" ? 0.70 : (edge.kind === "place" ? 0.40 : 0.22);
      alpha = wideAlpha * (1 - localFactor) + localAlpha * localFactor;
    }

    const { cx, cy } = edgeControlPoint(sa.x, sa.y, sb.x, sb.y, edge);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";

    if (edge.kind === "corridor") {
      ctx.strokeStyle = touchesFocus || touchesHover ? "#f0d79c" : "#bfa872";
      ctx.lineWidth = touchesFocus || touchesHover ? 4.2 : 3.2;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(sa.x, sa.y);
      ctx.quadraticCurveTo(cx, cy, sb.x, sb.y);
      ctx.stroke();

      ctx.strokeStyle = "#1d312b";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sa.x, sa.y);
      ctx.quadraticCurveTo(cx, cy, sb.x, sb.y);
      ctx.stroke();
    } else {
      let color = "#9fb39c";
      let dash = [];
      let width = touchesFocus || touchesHover ? 2.4 : 1.45;

      if (edge.kind === "thread") {
        color = touchesFocus || touchesHover ? "#f3cb85" : "#d8a871";
        dash = [7, 4, 2, 4];
      } else if (edge.kind === "detour") {
        color = touchesFocus || touchesHover ? "#f0d79c" : "#b8a373";
        dash = [3, 5];
      } else if (edge.kind === "place-link") {
        color = touchesFocus || touchesHover ? "#d6ebd2" : "#8fb59f";
        dash = [7, 4];
      } else if (touchesFocus || touchesHover) {
        color = "#e6d8ad";
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(sa.x, sa.y);
      ctx.quadraticCurveTo(cx, cy, sb.x, sb.y);
      ctx.stroke();
    }
    ctx.restore();

    // Show midpoint pills on hover (avoiding a cluttered inner pile of duplicate pills on busy hubs)
    if (touchesHover) {
      const t = 0.52;
      const mt = 1 - t;
      const px = mt * mt * sa.x + 2 * mt * t * cx + t * t * sb.x;
      const py = mt * mt * sa.y + 2 * mt * t * cy + t * t * sb.y;
      const pillText = edge.kind === "place" ? "Place" : edge.label;
      pendingLabels.push({
        x: px, y: py,
        text: pillText,
        alpha: 0.96,
        accent: true
      });
    }
  }

  // 5. Golden traversal spark along the pivot path
  if (pulseAnim) {
    const t = (now - pulseAnim.start) / pulseAnim.duration;
    if (t >= 1) {
      pulseAnim = null;
    } else {
      const na = nodeMap.get(pulseAnim.fromId);
      const nb = nodeMap.get(pulseAnim.toId);
      const sa = worldToScreen(na.x, na.y);
      const sb = worldToScreen(nb.x, nb.y);
      const key = na.id < nb.id ? `${na.id}|${nb.id}` : `${nb.id}|${na.id}`;
      const matchEdge = edges.find(e => e.id === key);
      const e = easeOutQuint(t);
      let px, py;
      if (matchEdge) {
        const { cx, cy } = edgeControlPoint(sa.x, sa.y, sb.x, sb.y, matchEdge);
        const mt = 1 - e;
        px = mt * mt * sa.x + 2 * mt * e * cx + e * e * sb.x;
        py = mt * mt * sa.y + 2 * mt * e * cy + e * e * sb.y;
      } else {
        px = sa.x + (sb.x - sa.x) * e;
        py = sa.y + (sb.y - sa.y) * e;
      }
      ctx.save();
      ctx.globalAlpha = 1 - t;
      const r = 10 + t * 18;
      const g = ctx.createRadialGradient(px, py, 1, px, py, r);
      g.addColorStop(0, "rgba(255,244,205,0.95)");
      g.addColorStop(0.45, "rgba(232,199,122,0.55)");
      g.addColorStop(1, "rgba(232,199,122,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (const lbl of pendingLabels) {
    drawPill(lbl.x, lbl.y, lbl.text, lbl.alpha, lbl.accent);
  }
}

function updateNodeDOM() {
  const baseZoom = getLocalZoom();
  const zoomRatio = cam.scale / baseZoom;
  localFactor = viewMode === "local"
    ? clamp((zoomRatio - 0.54) / (0.86 - 0.54), 0, 1)
    : 0;

  const isCompactCorridor = viewMode === "corridor" && cam.scale < 0.36;
  const zoomVisualScale = clamp(
    Math.pow(cam.scale / baseZoom, 0.46),
    isCompactCorridor ? 0.52 : 0.62,
    1.12
  );
  const showRelBadges = viewMode === "local" && localFactor > 0.48;

  for (const n of nodes) {
    const el = n.el;
    if (!el) continue;
    const s = worldToScreen(n.x, n.y);

    let depthScale = 1;
    let opacity = 1;
    let compact = false;
    if (viewMode === "local") {
      if (n.hop === 0) {
        depthScale = 1.04;
        opacity = 1;
      } else if (n.hop === 1) {
        if (n.isParkedDirect) {
          depthScale = 0.84;
          opacity = 0.94 - 0.62 * localFactor;
        } else {
          depthScale = activeRings.activeCount >= 12 ? 0.90 : 0.98;
          opacity = 1;
        }
      } else if (n.hop === 2) {
        depthScale = 0.92 - 0.14 * localFactor;
        opacity = 0.95 - 0.42 * localFactor;
      } else {
        depthScale = 0.86 - 0.22 * localFactor;
        opacity = 0.90 - 0.70 * localFactor;
      }
      if (n.id === hoverId) {
        opacity = 1;
        depthScale = Math.max(depthScale, 1);
      }
    } else {
      const isHighlight = n.id === focusId || n.id === hoverId;
      compact = isCompactCorridor && n.type === "lore" && !isHighlight;
      if (n.id === focusId) depthScale = 1.08;
      else if (n.type === "place") depthScale = isCompactCorridor ? 0.96 : 1.02;
      else depthScale = compact ? 0.64 : 0.86;
      opacity = compact ? 0.86 : 1;
    }

    const finalScale = zoomVisualScale * depthScale;
    el.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) scale(${finalScale.toFixed(3)})`;
    el.style.opacity = opacity.toFixed(3);

    el.classList.toggle("is-compact", compact);
    const hasRelText = Boolean(el.querySelector(".node-rel")?.textContent);
    el.classList.toggle("show-rel", n.hop === 1 && !n.isParkedDirect && hasRelText && showRelBadges);
  }

  $("zoomLabel").textContent = `${Math.round((cam.scale / baseZoom) * 100)}%`;
  const fitBtn = $("fit");
  if (viewMode === "local") {
    fitBtn.textContent = localFactor > 0.45 ? "Zoom out" : "Focus in";
  } else {
    fitBtn.textContent = "Fit map";
  }
}

function tick(now) {
  rafId = null;
  let needsMore = false;

  if (layoutAnim) {
    const t = clamp((now - layoutAnim.start) / layoutAnim.duration, 0, 1);
    const e = easeOutQuint(t);
    for (const n of nodes) {
      n.x = n.sx + (n.tx - n.sx) * e;
      n.y = n.sy + (n.ty - n.sy) * e;
    }
    if (t < 1) needsMore = true;
    else layoutAnim = null;
  }

  if (camAnim) {
    const t = clamp((now - camAnim.start) / camAnim.duration, 0, 1);
    const e = easeOutQuint(t);
    cam.x = camAnim.sx + (camAnim.tx - camAnim.sx) * e;
    cam.y = camAnim.sy + (camAnim.ty - camAnim.sy) * e;
    cam.scale = camAnim.ss + (camAnim.ts - camAnim.ss) * e;
    if (t < 1) needsMore = true;
    else camAnim = null;
  }

  const targetCorridor = viewMode === "corridor" ? 1 : 0;
  if (Math.abs(corridorBlend - targetCorridor) > 0.005) {
    corridorBlend += (targetCorridor - corridorBlend) * (reducedMotion.matches ? 1 : 0.16);
    needsMore = true;
  } else {
    corridorBlend = targetCorridor;
  }

  if (pulseAnim) needsMore = true;

  updateNodeDOM();
  drawCanvas(now);

  if (needsMore) requestFrame();
}

function requestFrame() {
  if (!rafId) rafId = requestAnimationFrame(tick);
}

// --- Pan, Wheel Zoom, & Touch Pinch ---
function zoomAt(factor, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2) {
  camAnim = null;
  const next = clamp(cam.scale * factor, 0.11, 2.2);
  cam.x = cx - (cx - cam.x) * (next / cam.scale);
  cam.y = cy - (cy - cam.y) * (next / cam.scale);
  cam.scale = next;
  scheduleZoomUrlSync();
  requestFrame();
}

function smoothZoom(factor) {
  const cx = viewport.clientWidth / 2;
  const cy = viewport.clientHeight / 2;
  const next = clamp(cam.scale * factor, 0.11, 2.2);
  animateCameraTo({
    x: cx - (cx - cam.x) * (next / cam.scale),
    y: cy - (cy - cam.y) * (next / cam.scale),
    scale: next
  }, 240);
  setTimeout(() => syncUrl(false), 260);
}

viewport.addEventListener("wheel", event => {
  event.preventDefault();
  const rect = viewport.getBoundingClientRect();
  const factor = event.deltaY < 0 ? 1.11 : 1 / 1.11;
  zoomAt(factor, event.clientX - rect.left, event.clientY - rect.top);
}, { passive: false });

const activePointers = new Map();
let dragState = null;
let pinchState = null;
const DRAG_THRESHOLD = 8;

function beginPinch() {
  const [p1, p2] = [...activePointers.values()];
  const rect = viewport.getBoundingClientRect();
  camAnim = null;
  pinchState = {
    dist: Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1,
    scale: cam.scale,
    cx: (p1.x + p2.x) / 2 - rect.left,
    cy: (p1.y + p2.y) / 2 - rect.top,
    camX: cam.x,
    camY: cam.y
  };
  dragState = null;
}

viewport.addEventListener("pointerdown", event => {
  if (event.target.closest(".zoom-controls,.pivot-trail-inner,.hub-filters,.dossier-jump")) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

  if (activePointers.size === 1) {
    dragState = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: event.clientX - cam.x,
      dy: event.clientY - cam.y,
      dragging: false
    };
    pinchState = null;
  } else if (activePointers.size === 2) {
    suppressClickUntil = performance.now() + 450;
    try { viewport.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    beginPinch();
  }
});

viewport.addEventListener("pointermove", event => {
  if (!activePointers.has(event.pointerId)) return;
  activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

  if (activePointers.size === 2 && pinchState) {
    const [p1, p2] = [...activePointers.values()];
    const rect = viewport.getBoundingClientRect();
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
    const curCx = (p1.x + p2.x) / 2 - rect.left;
    const curCy = (p1.y + p2.y) / 2 - rect.top;
    const nextScale = clamp(pinchState.scale * (dist / pinchState.dist), 0.11, 2.2);
    cam.scale = nextScale;
    cam.x = curCx - (pinchState.cx - pinchState.camX) * (nextScale / pinchState.scale);
    cam.y = curCy - (pinchState.cy - pinchState.camY) * (nextScale / pinchState.scale);
    suppressClickUntil = performance.now() + 350;
    requestFrame();
  } else if (activePointers.size === 1 && dragState && dragState.id === event.pointerId) {
    if (!dragState.dragging) {
      if (Math.hypot(event.clientX - dragState.startX, event.clientY - dragState.startY) < DRAG_THRESHOLD) {
        return;
      }
      dragState.dragging = true;
      camAnim = null;
      dragState.dx = event.clientX - cam.x;
      dragState.dy = event.clientY - cam.y;
      try { viewport.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    }
    cam.x = event.clientX - dragState.dx;
    cam.y = event.clientY - dragState.dy;
    suppressClickUntil = performance.now() + 260;
    requestFrame();
  }
});

function clearPointer(event) {
  const wasDragging = Boolean(dragState && dragState.dragging);
  const wasPinching = Boolean(pinchState);
  activePointers.delete(event.pointerId);
  if (wasDragging || wasPinching) {
    suppressClickUntil = performance.now() + 260;
    scheduleZoomUrlSync();
  }
  if (activePointers.size < 2) pinchState = null;
  if (activePointers.size === 1) {
    const [[remId, pt]] = [...activePointers.entries()];
    dragState = {
      id: remId,
      startX: pt.x,
      startY: pt.y,
      dx: pt.x - cam.x,
      dy: pt.y - cam.y,
      dragging: wasPinching
    };
  } else if (activePointers.size === 0) {
    dragState = null;
  }
}
viewport.addEventListener("pointerup", clearPointer);
viewport.addEventListener("pointercancel", clearPointer);
viewport.addEventListener("lostpointercapture", clearPointer);

// --- Controls & Keyboard Shortcuts ---
$("plus").onclick = () => smoothZoom(1.28);
$("minus").onclick = () => smoothZoom(0.76);
$("fit").onclick = () => {
  if (viewMode === "local") {
    if (localFactor > 0.45) animateCameraTo(getOverviewCamera(), 540);
    else animateCameraTo(getLocalFocusCamera(getLocalZoom()), 540);
    setTimeout(() => syncUrl(false), 560);
  } else {
    animateCameraTo(getOverviewCamera(), 540);
  }
};

$("localMode").onclick = () => setViewMode("local");
$("corridorMode").onclick = () => setViewMode("corridor");
$("surprise").onclick = () => {
  const pool = (visibleLore.length ? visibleLore : loreEntries).filter(item => item.id !== focusId);
  const pick = pool[Math.floor(Math.random() * pool.length)] ?? loreEntries[0];
  pivotTo(pick.id, { forceFocusZoom: viewMode === "local" });
};

const indexToggleBtn = $("indexToggle");
if (indexToggleBtn) {
  indexToggleBtn.onclick = () => {
    const open = !$("sidePanel").classList.contains("is-open");
    setMobileIndexOpen(open);
  };
}

const mobileStoryCue = $("mobileStoryCue");
if (mobileStoryCue) {
  mobileStoryCue.onclick = () => {
    $("dossier").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
  };
}

let shareResetTimer = null;
$("shareLink").onclick = () => {
  syncUrl(false);
  const fullUrl = window.location.href;
  const btn = $("shareLink");
  const longSpan = btn.querySelector(".btn-long");
  const shortSpan = btn.querySelector(".btn-short");
  const setLabel = (longText, shortText) => {
    if (longSpan) longSpan.textContent = longText;
    if (shortSpan) shortSpan.textContent = shortText;
    if (!longSpan && !shortSpan) btn.textContent = longText;
  };
  const done = label => {
    clearTimeout(shareResetTimer);
    setLabel(label, label);
    shareResetTimer = setTimeout(() => setLabel("Copy link", "Share"), 1800);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(fullUrl).then(() => done("Copied!")).catch(() => done("Link ready"));
  } else {
    done("Link ready");
  }
};

function handleFilterChange() {
  updateFilterMatches();
  for (const button of $("filters").children) {
    button.classList.toggle("active", button.textContent === category);
  }
  renderIndex();
  syncUrl(false);
}

for (const name of categories) {
  const button = document.createElement("button");
  button.className = "filter";
  button.textContent = name;
  button.onclick = () => {
    category = name;
    handleFilterChange();
  };
  $("filters").append(button);
  $("archiveFilter").add(new Option(name, name));
}

$("legend").innerHTML =
  Object.entries(themes).map(([theme, color]) =>
    `<span><i style="--node:${color}"></i>${theme}</span>`).join("") +
  '<span><i class="place-icon"></i>Place</span>' +
  '<span><i class="corridor-line"></i>Route 1</span>' +
  '<span><i class="dashed"></i>Historical thread</span>';

$("search").oninput = () => {
  handleFilterChange();
  if (isMobileView() && $("search").value.trim() !== "") {
    setMobileIndexOpen(true);
  }
};
$("search").addEventListener("keydown", event => {
  if (event.key === "Enter" && visibleLore.length) {
    if (isMobileView()) setMobileIndexOpen(false);
    pivotTo(visibleLore[0].id, { forceFocusZoom: viewMode === "local" });
  }
});
$("archiveSearch").oninput = () => { renderArchive(); syncUrl(false); };
$("archiveFilter").onchange = () => { renderArchive(); syncUrl(false); };

document.addEventListener("keydown", event => {
  if (event.target.matches("input,textarea,select")) return;
  if (event.key === "[") {
    stepBack();
  } else if (event.key === "0") {
    $("fit").click();
  } else if (event.key === "Escape") {
    if ($("sidePanel")?.classList.contains("is-open")) setMobileIndexOpen(false);
    if ($("search").value || category !== "All") {
      $("search").value = "";
      category = "All";
      handleFilterChange();
    }
  }
});

let lastVpWidth = viewport.clientWidth;
new ResizeObserver(() => {
  const prevW = lastVpWidth;
  const nextW = viewport.clientWidth;
  lastVpWidth = nextW;
  resizeCanvas();
  if (initialized && nextW > 0) {
    if (viewMode === "local" && localFactor > 0.5) {
      cam.x = nextW / 2;
      cam.y = viewport.clientHeight * 0.5;
      if (Math.abs(nextW - prevW) > 60) cam.scale = getLocalZoom();
    } else if (viewMode === "corridor" && Math.abs(nextW - prevW) > 60) {
      const ov = getOverviewCamera();
      cam.x = ov.x;
      cam.y = ov.y;
      cam.scale = ov.scale;
    }
    requestFrame();
  }
}).observe(viewport);

// --- Initialize ---
createNodeElements();
updateFilterMatches();
resizeCanvas();
for (const button of $("filters").children) {
  button.classList.toggle("active", button.textContent === category);
}
renderArchive();
renderNotebook();
applyUrlState(true);
