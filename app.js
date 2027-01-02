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
const ERA_OPTIONS = [
  ["All", "All eras"],
  ["early", "Pre-1865"],
  ["rail", "1865–1919"],
  ["mid", "1920–1969"],
  ["late", "1970–1999"],
  ["modern", "2000–Today"]
];
const ERA_LABELS = Object.fromEntries(ERA_OPTIONS);
const SORT_VALUES = ["corridor", "oldest", "newest", "connected", "alpha"];
const TOPIC_COLLECTIONS = {
  "Food & Drink": new Set([
    "colonel-brooks", "glut-coop", "siss-tavern", "franklins", "streetcar-82",
    "whole-foods-lawsuit", "rossborough", "thirsty-turtle", "new-deal-cafe",
    "right-proper-monroe", "subbs-by-carl", "vigilante-meadworks", "manifest-bread",
    "town-hall-demolition", "rfm-marc", "pennyroyal-station", "potomac-fish-house",
    "bass-liquors-feud", "edmonston-taco-row", "taco-triangle-habanero",
    "gateway-farmers-market", "mixt-food-hall", "beltsville-barc", "hollywood-cp",
    "mess-hall-edgewood", "metrobar-bryant-st", "crossroads-farmers-market",
    "peruvian-pollo-corridor", "pupuseria-la-familiar", "tacos-a-la-madre"
  ]),
  "Gardens & Nature": new Set([
    "food-forests", "eco-city-farms", "monastery-garden-guild", "mr-food-forests",
    "cp-trolley-food-forest", "greenbelt-three-sisters", "green-street",
    "leaf-blower-chicken-wars", "mussel-power", "anacostia-trails", "trolley-trail",
    "trolley-trail-day", "mbt", "indian-creek-trail", "lakeland-lake",
    "driskell-park", "crossing", "silted-port", "bike-coop", "festival-del-rio",
    "national-arboretum", "kenilworth-gardens", "greenbelt-park-nps",
    "buddy-attick-lake", "beltsville-barc", "adelphi-mill", "mr-nature-center",
    "glenwood-cemetery", "crossroads-farmers-market"
  ]),
  "Arts & Culture": new Set([
    "chuck-brown", "driskell-park", "henson", "boondocks-dbk", "greenbelt-theatre",
    "dance-place", "joes-movement", "clay-and-glass", "pyramid-atlantic",
    "new-deal-cafe", "bunker-hill-murals", "windom-monument", "up-porchfest",
    "sterling-brown", "cameo-theater", "mother-and-child", "washington-glass-school",
    "district-clay", "backyard-wood-kiln", "greenbelt-pottery", "pgaamcc",
    "hispanic-festival", "lois-mailou-jones", "vanadu-house", "brentwood-arts-exchange",
    "rinaldis-riverdale-bowl", "college-park-duckpins", "morgan-wootten",
    "community-forklift", "tool-library", "testudo-fire", "exorcist-lore", "sergey-brin",
    "northwestern-hs", "glenwood-cemetery", "mess-hall-edgewood", "metrobar-bryant-st",
    "quique-aviles-gateway"
  ]),
  "Transit & Air": new Set([
    "mbt", "line-82", "terminal", "trolley-trail", "trolley-trail-day",
    "hyattsville-crossing", "west-hyattsville-metro", "riverdale-purple-line",
    "purple-line-walkout", "purple-line-campus", "rfm-marc",
    "north-central-freeway", "queens-chapel-barricade", "streetcar-82",
    "underpasses", "charlton-heights", "silted-port", "crossing", "anacostia-trails",
    "ercoupe", "airmail", "berliner", "van-deman", "carnes-balloon", "goddard-space",
    "postmaster", "fort-totten", "seabrook-schoolhouse", "hollywood-cp",
    "metrobar-bryant-st", "brentwood-postal-2001", "rhode-island-metro-brentwood"
  ]),
  "Historic Places": new Set([
    "bellair", "fort-bunker-hill", "catacombs", "bunche-house", "library",
    "fort-lincoln", "boundary-stone", "sears-houses", "dueling-grounds",
    "peace-cross", "bostwick", "bladensburg-1814", "battlefield-landmark",
    "armory", "lustine-glass", "missing-s", "rosalie-letters", "leland-hospital",
    "two-riverdales", "browning-baines", "matsudaira", "mount-rose", "bloomfield",
    "no-storefronts", "great-fire", "rossborough", "new-deal-town", "boys-reformatory",
    "cameo-theater", "rosenwald-school", "odea-tower", "charlton-heights",
    "fort-lincoln-spring-house", "evergreen-cemetery-1725", "calvert-family-cemetery",
    "greenbelt-hidden-cemeteries", "howard-divinity", "nb-historic-churches",
    "lakeland-high-school", "casa-mansion", "tornado-2001", "national-arboretum",
    "kenilworth-gardens", "cheverly-garden-suburb", "greenbelt-park-nps",
    "buddy-attick-lake", "beltsville-barc", "adelphi-mill", "fort-totten",
    "seabrook-schoolhouse", "edgewood-chase-mansion", "glenwood-cemetery",
    "brentwood-mansion-latrobe", "brentwood-village-1938",
    "langley-park-diaspora", "st-mark-st-bernard"
  ]),
  "Black History": new Set([
    "bunche-house", "chuck-brown", "randalls", "siss-tavern", "windom-barrier",
    "bartlett-usct", "driskell-park", "plummer-diary", "mount-rose", "lakeland-lake",
    "windom-monument", "lakeland-reparations", "greenbelt-reparations",
    "sterling-brown", "rosenwald-school", "pgaamcc", "lois-mailou-jones",
    "howard-divinity", "nb-historic-churches", "lakeland-high-school",
    "umd-pioneers-nyumburu", "greenbelt-integration", "boondocks-dbk",
    "brentwood-postal-2001"
  ]),
  "Latino Heritage": new Set([
    "edmonston-taco-row", "casa-mansion", "hispanic-festival",
    "festival-del-rio", "latina-mayors", "taco-triangle-habanero",
    "langley-park-diaspora", "crossroads-farmers-market", "deni-taveras-milestone",
    "la-clinica-del-pueblo", "quique-aviles-gateway", "st-mark-st-bernard",
    "peruvian-pollo-corridor", "pupuseria-la-familiar", "tacos-a-la-madre"
  ]),
  "Local Drama": new Set([
    "windom-barrier", "vote-16", "whole-foods-lawsuit", "purple-line-walkout",
    "queens-chapel-barricade", "thirsty-turtle", "route-1-beating", "fbi-hq-war",
    "town-hall-demolition", "lakeland-reparations", "greenbelt-reparations",
    "north-central-freeway", "single-tax", "may-1970-route1", "news-review-scotus",
    "hospital-hill-annexation", "calvo-swat-raid", "jimmys-place",
    "bass-liquors-feud", "mr-censure-drama", "leaf-blower-chicken-wars",
    "knox-boxes-riots", "chasanow-red-scare", "beltway-plaza-saga", "colonel-brooks",
    "hyattsville-crossing", "cheverly-garden-suburb", "edgewood-chase-mansion",
    "brentwood-village-1938", "brentwood-postal-2001", "deni-taveras-milestone"
  ])
};
const TOPIC_NAMES = Object.keys(TOPIC_COLLECTIONS);
const HUB_DEGREE_MIN = 7;

function parseEntryYear(yearStr) {
  const s = String(yearStr || "");
  if (/present day/i.test(s)) return 2026;
  const m = s.match(/\d{4}/);
  return m ? parseInt(m[0], 10) : 2026;
}

function getEntryEra(item) {
  const y = parseEntryYear(item.year);
  if (y < 1865) return "early";
  if (y < 1920) return "rail";
  if (y < 1970) return "mid";
  if (y < 2000) return "late";
  return "modern";
}

function getNodeDegree(id) {
  return adj.get(id)?.length || 0;
}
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
const MEDIA_CACHE_PREFIX = "atlas.media.v5.";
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

async function fetchCommonsFileCandidates(fileTitle) {
  try {
    const normalized = /^File:/i.test(fileTitle) ? fileTitle : `File:${fileTitle}`;
    const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(normalized)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=500&format=json&origin=*`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = await res.json();
    return rankMediaPages(data.query?.pages).slice(0, 2);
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

    // Tier 0: Exact verified Wikimedia Commons file (literal local landmark or archival photo)
    if (!found && spec.commonsFile) {
      found = await pickFirstWorkingCandidate(await fetchCommonsFileCandidates(spec.commonsFile), seen);
    }
    // Tier 0.5: Preferred Wikimedia Commons category (when dedicated Commons gallery exists for the landmark)
    if (!found && spec.preferCommons && spec.commonsCategory) {
      found = await pickFirstWorkingCandidate(await fetchCommonsCategoryCandidates(spec.commonsCategory), seen);
    }
    // Tier 1: Primary Wikipedia article summary thumbnail (verbatim URL)
    if (!found && spec.wiki) {
      found = await pickFirstWorkingCandidate(await fetchWikiSummaryCandidates(spec.wiki), seen);
    }
    // Tier 2: Embedded photos inside the primary Wikipedia article (skips county maps/SVGs!)
    if (!found && spec.wiki) {
      found = await pickFirstWorkingCandidate(await fetchWikiEmbeddedCandidates(spec.wiki), seen);
    }
    // Tier 3: Wikimedia Commons category (landmark-specific before generic fallback)
    if (!found && !spec.preferCommons && spec.commonsCategory) {
      found = await pickFirstWorkingCandidate(await fetchCommonsCategoryCandidates(spec.commonsCategory), seen);
    }
    // Tier 4: Fallback Wikipedia article (summary + embedded)
    if (!found && spec.fallbackWiki) {
      found = await pickFirstWorkingCandidate(await fetchWikiSummaryCandidates(spec.fallbackWiki), seen);
      if (!found) {
        found = await pickFirstWorkingCandidate(await fetchWikiEmbeddedCandidates(spec.fallbackWiki), seen);
      }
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
let viewMode = "corridor";
let hubGroupFilter = "All";
let activeRings = { r1Inner: 245, r1Outer: 245, r2: 435, dualR1: false, activeCount: 0, totalDirect: 0 };
let category = "All";
let placeFilter = "All";
let eraFilter = "All";
let topicFilter = "All";
let sortOrder = "corridor";
let pinnedOnly = false;
let hubsOnly = false;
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
      const ap = $("archivePlace")?.value;
      const ae = $("archiveEra")?.value;
      const as = $("archiveSort")?.value;
      if (aq) params.set("q", aq);
      if (af && af !== "All") {
        if (af.startsWith("topic:")) params.set("topic", af.slice(6));
        else params.set("theme", af);
      }
      if (ap && ap !== "All") params.set("place", ap);
      if (ae && ae !== "All") params.set("era", ae);
      if (as && as !== "corridor") params.set("sort", as);
    }
  } else {
    if (focusId) params.set("node", focusId);
    if (category !== "All") params.set("theme", category);
    if (placeFilter !== "All") params.set("place", placeFilter);
    if (eraFilter !== "All") params.set("era", eraFilter);
    if (topicFilter !== "All") params.set("topic", topicFilter);
    if (sortOrder !== "corridor") params.set("sort", sortOrder);
    if (pinnedOnly) params.set("pinned", "1");
    if (hubsOnly) params.set("hubs", "1");
    const q = $("search").value.trim();
    if (q) params.set("q", q);
    if (initialized) {
      const targetScale = camAnim ? camAnim.ts : cam.scale;
      const baseOverview = getOverviewCamera().scale;
      const ratio = targetScale / baseOverview;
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
  const rawTheme = params.get("theme");
  const nextTheme = categories.includes(rawTheme) ? rawTheme : "All";
  const rawPlace = params.get("place");
  const validPlaces = corridorPlaces.map(p => p.name);
  const nextPlace = validPlaces.includes(rawPlace) ? rawPlace : "All";
  const rawEra = params.get("era");
  const nextEra = ERA_LABELS[rawEra] ? rawEra : "All";
  const rawTopic = params.get("topic");
  const nextTopic = TOPIC_COLLECTIONS[rawTopic] ? rawTopic : "All";
  const rawSort = params.get("sort");
  const nextSort = SORT_VALUES.includes(rawSort) ? rawSort : "corridor";
  const nextPinned = params.get("pinned") === "1";
  const nextHubs = params.get("hubs") === "1";
  const nextQuery = params.get("q") || "";
  const hasExplicitNode = Boolean(params.get("node"));
  const nextNode = resolveUrlNodeId(params.get("node")) || "terminal";
  const rawZ = params.get("z");
  const rawZoomWord = params.get("zoom");

  suppressUrlSync = true;
  if (nextPage === "archive") {
    $("archiveSearch").value = nextQuery;
    $("archiveFilter").value = nextTopic !== "All" ? `topic:${nextTopic}` : nextTheme;
    if ($("archivePlace")) $("archivePlace").value = nextPlace;
    if ($("archiveEra")) $("archiveEra").value = nextEra;
    if ($("archiveSort")) $("archiveSort").value = nextSort;
    renderArchive();
  } else {
    category = nextTopic !== "All" ? "All" : nextTheme;
    placeFilter = nextPlace;
    eraFilter = nextEra;
    topicFilter = nextTopic;
    sortOrder = nextSort;
    pinnedOnly = nextPinned;
    hubsOnly = nextHubs;
    $("search").value = nextQuery;
    updateFilterMatches();
    syncFilterControlsUI();
  }

  viewMode = "corridor";
  showPage(nextPage, { sync: false });
  pivotTo(nextNode, {
    recordHistory: !isInitial,
    focusCamera: hasExplicitNode && !rawZ && rawZoomWord !== "out",
    fitOverview: !hasExplicitNode || rawZoomWord === "out",
    instant: isInitial,
    sync: false
  });

  if (rawZ && Number.isFinite(Number(rawZ))) {
    const ratio = clamp(Number(rawZ), 0.5, 8.0);
    const ov = getOverviewCamera();
    const n = nodeMap.get(focusId);
    const scale = clamp(ov.scale * ratio, 0.04, 2.6);
    const w = viewport.clientWidth || 720;
    const h = viewport.clientHeight || 560;
    const target = hasExplicitNode && n
      ? { x: w / 2 - n.tx * scale, y: h * 0.5 - n.ty * scale, scale }
      : { x: w / 2 - ((w / 2 - ov.x) / ov.scale) * scale, y: h / 2 - ((h / 2 - ov.y) / ov.scale) * scale, scale };
    animateCameraTo(target, isInitial ? 0 : 480);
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
let corridorBlend = 1;
let localFactor = 0;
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
function searchLore(query, optsOrTheme = "All") {
  const opts = typeof optsOrTheme === "string"
    ? { theme: optsOrTheme }
    : (optsOrTheme || {});
  const theme = opts.theme || "All";
  const place = opts.place || "All";
  const era = opts.era || "All";
  const topic = opts.topic || "All";
  const onlyPinned = Boolean(opts.pinnedOnly);
  const onlyHubs = Boolean(opts.hubsOnly);
  const sort = opts.sort || "corridor";

  const term = String(query || "").trim().toLowerCase();
  const exactPlace = term && loreEntries.some(item => item.place.toLowerCase() === term);
  const topicSet = topic !== "All" ? TOPIC_COLLECTIONS[topic] : null;

  const filtered = loreEntries.filter(item =>
    (theme === "All" || theme === item.theme) &&
    (place === "All" || place === item.place) &&
    (era === "All" || getEntryEra(item) === era) &&
    (!topicSet || topicSet.has(item.id)) &&
    (!onlyPinned || pinned.has(item.id)) &&
    (!onlyHubs || getNodeDegree(item.id) >= HUB_DEGREE_MIN) &&
    (!term || (exactPlace ? item.place.toLowerCase() === term :
      [item.place, item.title, item.label, item.theme, item.year, item.intro, item.story]
        .join(" ").toLowerCase().includes(term)))
  );

  if (sort === "oldest") {
    return [...filtered].sort((a, b) => parseEntryYear(a.year) - parseEntryYear(b.year) || a.title.localeCompare(b.title));
  }
  if (sort === "newest") {
    return [...filtered].sort((a, b) => parseEntryYear(b.year) - parseEntryYear(a.year) || a.title.localeCompare(b.title));
  }
  if (sort === "connected") {
    return [...filtered].sort((a, b) => getNodeDegree(b.id) - getNodeDegree(a.id) || a.title.localeCompare(b.title));
  }
  if (sort === "alpha") {
    return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
  }
  return filtered;
}

function hasActiveSidebarFilters() {
  return Boolean(
    $("search").value.trim() ||
    category !== "All" ||
    placeFilter !== "All" ||
    eraFilter !== "All" ||
    topicFilter !== "All" ||
    pinnedOnly ||
    hubsOnly
  );
}

function resetSidebarFilters(opts = {}) {
  const { fit = true } = opts;
  $("search").value = "";
  category = "All";
  placeFilter = "All";
  eraFilter = "All";
  topicFilter = "All";
  sortOrder = "corridor";
  pinnedOnly = false;
  hubsOnly = false;
  handleFilterChange({ fit });
}

function updateFilterMatches() {
  const q = $("search").value;
  visibleLore = searchLore(q, {
    theme: category,
    place: placeFilter,
    era: eraFilter,
    topic: topicFilter,
    pinnedOnly,
    hubsOnly,
    sort: sortOrder
  });
  const filtering = hasActiveSidebarFilters();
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
  if (placeFilter !== "All") set.add(`place:${placeFilter}`);
  if (term && category === "All" && placeFilter === "All" && eraFilter === "All" && topicFilter === "All" && !pinnedOnly && !hubsOnly) {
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
      resetSidebarFilters();
      showPage("graph");
      pivotTo(items[i].id, { focusCamera: true });
    };
  });
  if (grid.closest(".show-page")) hydrateGridPhotos(grid);
}

function renderArchive() {
  const af = $("archiveFilter").value || "All";
  const isTopic = af.startsWith("topic:");
  const results = searchLore($("archiveSearch").value, {
    theme: isTopic ? "All" : af,
    topic: isTopic ? af.slice(6) : "All",
    place: $("archivePlace")?.value || "All",
    era: $("archiveEra")?.value || "All",
    sort: $("archiveSort")?.value || "corridor"
  });
  const countEl = $("archiveCount");
  if (countEl) countEl.textContent = `${results.length} / ${loreEntries.length}`;
  renderCards(
    $("archiveGrid"),
    results,
    "No matching lore. Try broadening your place, era, or filter."
  );
}

function renderNotebook() {
  $("savedCount").textContent = pinned.size ? `(${pinned.size})` : "";
  const pinnedPillCount = $("pinnedPillCount");
  if (pinnedPillCount) pinnedPillCount.textContent = String(pinned.size);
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
    const linkInfo = sortOrder === "connected" ? ` · ${getNodeDegree(item.id)} links` : "";
    return `
      <button class="case-item ${isSelected ? "selected" : ""} ${isPlaceMatch ? "place-match" : ""}">
        <span class="mini" style="--node:${themes[item.theme]}">${item.theme[0]}</span>
        <span><strong>${item.title}</strong><small>${item.place} · ${item.year}${linkInfo}</small></span>
        ${pinned.has(item.id) ? '<span class="saved-dot" aria-label="Pinned">★</span>' : ""}
      </button>`;
  }).join("") || `<p class="empty">No matching lore with these filters.${hasActiveSidebarFilters() ? '<br><button type="button" class="empty-reset" id="emptyResetBtn">Reset filters</button>' : ""}</p>`;
  const emptyReset = $("emptyResetBtn");
  if (emptyReset) emptyReset.onclick = () => resetSidebarFilters();
  $("caseList").querySelectorAll(".case-item").forEach((button, i) => {
    button.onclick = () => {
      if (isMobileView()) setMobileIndexOpen(false);
      pivotTo(visibleLore[i].id, { focusCamera: true });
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
          <span class="conn-arrow">Go →</span>
        </button>`).join("") || empty("No lore linked yet.")}
      <h3>Neighboring stops</h3>
      ${stopLinks.map(({ node: n, edge }) => `
        <button class="connection" data-pivot="${n.id}">
          <span><strong>${n.title}</strong><small>${edge.label}</small></span>
          <span class="conn-arrow">Go →</span>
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
          <span class="conn-arrow">Go →</span>
        </button>`).join("")}
      ${loreLinks.length ? `<h3>Connected lore</h3>
      ${loreLinks.map(({ node: n, edge }) => `
        <button class="connection" data-pivot="${n.id}">
          <span>
            <strong>${n.title}</strong>
            <small>${n.data.place} · ${relationSummary(focused, n, edge)}</small>
            ${edge.why ? `<span class="conn-why">${edge.why}</span>` : ""}
          </span>
          <span class="conn-arrow">Go →</span>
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
      if (pinnedOnly) {
        updateFilterMatches();
        syncFilterControlsUI();
        updateToolbarAndMetrics();
        requestFrame();
      }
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
      pivotTo(btn.dataset.pivot, { focusCamera: true });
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
      pivotTo(pivotHistory[idx], { recordHistory: false, focusCamera: true });
    };
  });
}

function stepBack() {
  if (trailIndex <= 0) return;
  trailIndex--;
  pivotTo(pivotHistory[trailIndex], { recordHistory: false, focusCamera: true });
}

// --- Geographic Corridor Layout (real WGS84 lat/lng projected North-up, 1:1 km aspect) ---
const GEO_LAT0 = 38.9640;
const GEO_LNG0 = -76.9350;
const GEO_LAT_SCALE = 88000;
const GEO_LNG_SCALE = GEO_LAT_SCALE * Math.cos(GEO_LAT0 * Math.PI / 180);

function geoToWorld(lat, lng) {
  return {
    x: (lng - GEO_LNG0) * GEO_LNG_SCALE,
    y: (GEO_LAT0 - lat) * GEO_LAT_SCALE
  };
}

const CORRIDOR_GEO = {
  // 16 Places (real town/neighborhood centers)
  "place:Edgewood":        [38.9265, -77.0012],
  "place:Brentwood, D.C.": [38.9182, -76.9885],
  "place:Brookland":       [38.9333, -76.9936],
  "place:Woodridge":       [38.9285, -76.9735],
  "place:Mount Rainier":   [38.9415, -76.9649],
  "place:Brentwood":       [38.9428, -76.9554],
  "place:North Brentwood": [38.9467, -76.9532],
  "place:Bladensburg":     [38.9393, -76.9338],
  "place:Hyattsville":     [38.9559, -76.9435],
  "place:Edmonston":       [38.9534, -76.9317],
  "place:University Park": [38.9690, -76.9415],
  "place:Riverdale Park":  [38.9636, -76.9310],
  "place:Riverdale":       [38.9640, -76.9155],
  "place:College Park":    [38.9845, -76.9378],
  "place:Berwyn Heights":  [38.9942, -76.9114],
  "place:Greenbelt":       [39.0046, -76.8755],

  // Edgewood & Brentwood, D.C. lore
  "edgewood-chase-mansion":       [38.9278, -77.0018], // 4th & Edgewood St NE
  "glenwood-cemetery":            [38.9212, -77.0062], // 2219 Lincoln Rd NE
  "mess-hall-edgewood":           [38.9265, -76.9962], // 703 Edgewood St NE
  "metrobar-bryant-st":           [38.9215, -76.9968], // 640 Rhode Island Ave NE
  "rhode-island-metro-brentwood": [38.9209, -76.9958], // Rhode Island Ave–Brentwood Metro
  "brentwood-mansion-latrobe":    [38.9108, -76.9965], // Near 6th & Florida Ave NE (1817 Brentwood site)
  "brentwood-postal-2001":        [38.9165, -76.9922], // 900 Brentwood Rd NE (Curseen–Morris)
  "brentwood-village-1938":       [38.9218, -76.9852], // 1300–1400 Rhode Island Ave NE (Brentwood Village)

  // Brookland lore (real street-level locations)
  "dance-place":           [38.9301, -76.9949], // 3225 8th St NE
  "mbt":                   [38.9316, -76.9956], // Metropolitan Branch Trail along 8th St NE
  "right-proper-monroe":   [38.9327, -76.9942], // 716 Monroe St NE
  "colonel-brooks":        [38.9327, -76.9926], // 901 Monroe St NE
  "bellair":               [38.9338, -76.9933], // 901 Newton St NE (Brooks Mansion)
  "north-central-freeway": [38.9362, -76.9960], // B&O / planned I-95 corridor west Brookland
  "sterling-brown":        [38.9355, -76.9895], // 1222 Kearny St NE
  "lois-mailou-jones":     [38.9378, -76.9897], // 1220 Quincy St NE
  "bunche-house":          [38.9347, -76.9841], // 1510 Jackson St NE
  "fort-bunker-hill":      [38.9366, -76.9854], // 14th & Otis St NE
  "catacombs":             [38.9369, -76.9849], // 1400 Quincy St NE (Franciscan Monastery)
  "monastery-garden-guild":[38.9378, -76.9835], // Franciscan Monastery back farm & greenhouse
  "howard-divinity":       [38.9403, -76.9856], // 1400 Shepherd St NE
  "fort-totten":           [38.9518, -76.9965], // Fort Totten Park (1861 Civil War earthworks)

  // Woodridge lore
  "national-arboretum":    [38.9122, -76.9668], // 3501 New York Ave NE (National Capitol Columns)
  "district-clay":         [38.9188, -76.9718], // 2414 Douglas St NE (Langdon)
  "chuck-brown":           [38.9255, -76.9756], // 2901 20th St NE (Langdon Park)
  "library":               [38.9265, -76.9794], // 1801 Hamlin St NE
  "subbs-by-carl":         [38.9284, -76.9739], // 2208 Rhode Island Ave NE
  "line-82":               [38.9324, -76.9698], // Rhode Island Ave NE streetcar run
  "boys-reformatory":          [38.9225, -76.9555], // Fort Lincoln New Town / South Dakota & Bladensburg
  "fort-lincoln":              [38.9284, -76.9518], // 3401 Bladensburg Rd (Fort Lincoln Cemetery)
  "fort-lincoln-spring-house": [38.9272, -76.9493], // 1683 Old Spring House inside Fort Lincoln Cemetery

  // Mount Rainier lore
  "boundary-stone":        [38.9390, -76.9665], // NE Boundary Stone #6 (34th & Eastern Ave)
  "bass-liquors-feud":     [38.9394, -76.9658], // 3101 Rhode Island Ave at D.C. line
  "potomac-fish-house":    [38.9405, -76.9655], // 3221 Rhode Island Ave
  "pennyroyal-station":    [38.9412, -76.9647], // 3310 Rhode Island Ave
  "terminal":              [38.9415, -76.9645], // 34th St & Rhode Island Ave circle
  "cameo-theater":         [38.9416, -76.9639], // 3820 34th St
  "joes-movement":         [38.9420, -76.9642], // 3309 Bunker Hill Rd
  "bunker-hill-murals":    [38.9422, -76.9646], // Bunker Hill Rd & 4000 34th St
  "mr-censure-drama":      [38.9418, -76.9652], // 1 Municipal Pl (Mount Rainier City Hall)
  "glut-coop":             [38.9436, -76.9639], // 4005 34th St
  "sears-houses":          [38.9438, -76.9672], // Mount Rainier residential bungalow streets
  "mr-food-forests":       [38.9428, -76.9686], // 31st & 37th St Food Forests & Community Garden
  "mr-nature-center":      [38.9482, -76.9688], // 4701 31st Pl (Mount Rainier Nature Center)
  "bike-coop":             [38.9442, -76.9628], // Mount Rainier Bike Co-op
  "quique-aviles-gateway": [38.9432, -76.9612], // Mount Rainier / Gateway Arts District stages
  "clay-and-glass":        [38.9454, -76.9603], // 4051 34th St & 3706 Otis St
  "washington-glass-school":[38.9459, -76.9598], // 3700 Otis St
  "backyard-wood-kiln":     [38.9445, -76.9585], // 3709 37th St
  "gateway-farmers-market":  [38.9438, -76.9567], // 3716 Rhode Island Ave (Bunker Hill Fire Station)
  "mixt-food-hall":          [38.9439, -76.9556], // 3809 Rhode Island Ave (Studio 3807)
  "brentwood-arts-exchange": [38.9445, -76.9547], // 3901 Rhode Island Ave (Gateway Arts Center)
  "latina-mayors":           [38.9425, -76.9559], // Town of Brentwood / Mount Rainier border
  "exorcist-lore":         [38.9372, -76.9498], // Town of Cottage City / Bunker Hill Rd

  // North Brentwood lore
  "windom-barrier":        [38.9454, -76.9535], // Windom Rd dividing line
  "windom-monument":       [38.9456, -76.9530], // Windom Rd Historic Barrier Park
  "siss-tavern":           [38.9462, -76.9511], // 4516 41st Ave
  "pgaamcc":               [38.9466, -76.9502], // 4519 Rhode Island Ave
  "nb-historic-churches":  [38.9472, -76.9518], // 4037 Webster St (AME Zion & First Baptist)
  "rosenwald-school":      [38.9476, -76.9536], // Former North Brentwood Colored School site
  "randalls":              [38.9481, -76.9522], // North Brentwood core
  "bartlett-usct":         [38.9487, -76.9542], // Capt. Bartlett’s 1887 subdivision

  // Bladensburg lore
  "kenilworth-gardens":       [38.9135, -76.9428], // 1550 Anacostia Ave NE (Kenilworth Aquatic Gardens)
  "jimmys-place":             [38.9277, -76.9537], // Eastern Ave & Bladensburg Rd
  "dueling-grounds":          [38.9333, -76.9477], // 38th Ave & Bladensburg Rd (Colmar Manor)
  "anacostia-trails":         [38.9344, -76.9408], // 4601 Annapolis Rd (Waterfront Park)
  "festival-del-rio":         [38.9340, -76.9400], // Bladensburg Waterfront Park
  "mussel-power":             [38.9351, -76.9416], // Anacostia River mussel beds at Waterfront Park
  "silted-port":              [38.9368, -76.9389], // Historic colonial harbor / confluence
  "peace-cross":              [38.9393, -76.9392], // Baltimore Ave & Bladensburg Rd fork
  "carnes-balloon":           [38.9396, -76.9362], // George Washington House / Indian Queen Tavern
  "bostwick":                 [38.9391, -76.9333], // 3901 48th St (Bostwick ridge)
  "bladensburg-1814":         [38.9408, -76.9346], // 1814 Battle of Bladensburg crossing
  "battlefield-landmark":     [38.9415, -76.9310], // Annapolis Rd battlefield district
  "evergreen-cemetery-1725":  [38.9418, -76.9278], // Newton & 52nd St (1725 Evergreen Cemetery)
  "hospital-hill-annexation": [38.9312, -76.9228], // 3001 Hospital Dr (Cheverly / Bladensburg border)
  "cheverly-garden-suburb":   [38.9282, -76.9145], // Town of Cheverly (1918 hillside garden suburb)

  // Hyattsville lore
  "crossing":                 [38.9462, -76.9422], // US 1 bridge over Northwest Branch
  "streetcar-82":             [38.9485, -76.9408], // 4824 Rhode Island Ave
  "franklins":                [38.9522, -76.9403], // 5123 Baltimore Ave
  "food-forests":             [38.9537, -76.9410], // 4515 Emerson St
  "vigilante-meadworks":      [38.9541, -76.9432], // 4327 Gallatin St
  "pyramid-atlantic":         [38.9545, -76.9437], // 4318 Gallatin St (Arcade Building)
  "armory":                   [38.9544, -76.9401], // 5340 Baltimore Ave
  "postmaster":               [38.9532, -76.9385], // Original B&O station & post office
  "trolley-trail-day":        [38.9527, -76.9422], // Hyattsville Arts District trail hub
  "single-tax":               [38.9554, -76.9445], // Historic downtown Hyattsville
  "vote-16":                  [38.9559, -76.9438], // 4310 Gallatin St (Hyattsville City Bldg)
  "lustine-glass":            [38.9566, -76.9403], // 5710 Baltimore Ave (former Lustine showroom)
  "morgan-wootten":           [38.9574, -76.9439], // 4313 Madison St (DeMatha)
  "driskell-park":            [38.9512, -76.9515], // 3911 Hamilton St
  "west-hyattsville-metro":   [38.9549, -76.9698], // 2700 Hamilton St (West Hyattsville Metro)
  "vanadu-house":             [38.9577, -76.9554], // 3810 Nicholson St
  "leaf-blower-chicken-wars": [38.9585, -76.9495], // Hyattsville residential blocks
  "hyattsville-crossing":     [38.9653, -76.9562], // 3575 East-West Hwy (Metro)
  "deni-taveras-milestone":   [38.9602, -76.9585], // District 2 (Hyattsville / Chillum corridor)
  "la-clinica-del-pueblo":    [38.9695, -76.9685], // Adelphi Rd / Hyattsville Latino health hub
  "northwestern-hs":          [38.9735, -76.9598], // 7000 Adelphi Rd (Northwestern High School)
  "hispanic-festival":        [38.9746, -76.9748], // Lane Manor Park
  "crossroads-farmers-market":[38.9874, -76.9862], // Takoma/Langley Crossroads Farmers Market
  "langley-park-diaspora":    [38.9885, -76.9815], // Langley Park / University Blvd Crossroads
  "casa-mansion":             [38.9907, -76.9826], // 8151 15th Ave (McCormick-Goodhart Mansion)
  "adelphi-mill":             [38.9990, -76.9708], // 8402 Riggs Rd (1796 Adelphi Mill)

  // Edmonston lore
  "community-forklift": [38.9482, -76.9293], // 4671 Tanglewood Dr
  "edmonston-taco-row": [38.9513, -76.9328], // 4911–5020 Edmonston Rd
  "green-street":       [38.9531, -76.9317], // Decatur St Green Street
  "matsudaira":         [38.9542, -76.9306], // Historic Edmonston Town Hall
  "eco-city-farms":     [38.9548, -76.9288], // Edmonston urban farm plots
  "mount-rose":         [38.9562, -76.9294], // Plummer’s Mount Rose homestead

  // University Park lore
  "queens-chapel-barricade": [38.9681, -76.9502], // Queens Chapel Rd cul-de-sac
  "bloomfield":              [38.9675, -76.9478], // 6404 Queens Chapel Rd (Bloomfield / Deakins House)
  "no-storefronts":          [38.9708, -76.9390], // 6724 Baltimore Ave (Town Hall)
  "up-porchfest":            [38.9722, -76.9445], // University Park residential streets

  // Riverdale Park lore
  "trolley-trail":       [38.9585, -76.9370], // Rhode Island Ave Trolley Trail
  "plummer-diary":       [38.9602, -76.9322], // Riversdale estate grounds
  "missing-s":           [38.9609, -76.9317], // 4811 Riverdale Rd (Riversdale House)
  "st-mark-st-bernard":  [38.9618, -76.9355], // 5700 St. Bernard Dr (Riverdale Park) & St. Mark (Hyattsville)
  "rosalie-letters":     [38.9610, -76.9312], // Riversdale House Museum
  "rfm-marc":                [38.9633, -76.9347], // 4650 Queensbury Rd (MARC station)
  "calvert-family-cemetery": [38.9642, -76.9348], // 6220 Rhode Island Ave (across from MARC lot)
  "manifest-bread":          [38.9636, -76.9344], // 6208 Rhode Island Ave
  "leland-hospital":     [38.9647, -76.9396], // 4408 Queensbury Rd (West Riverdale)
  "whole-foods-lawsuit":     [38.9687, -76.9378], // 6621 Baltimore Ave (Riverdale Park Station)
  "rinaldis-riverdale-bowl": [38.9670, -76.9212], // 6322 Kenilworth Ave (1962 bowling alley)
  "ercoupe":                 [38.9695, -76.9245], // ERCO plant near Kenilworth & Paint Branch

  // Riverdale (East Riverdale) lore
  "two-riverdales":        [38.9625, -76.9185], // East of Kenilworth Ave
  "riverdale-purple-line": [38.9648, -76.9165], // Riverdale Road Purple Line station
  "taco-triangle-habanero":[38.9632, -76.9125], // Riverdale Road / Kenilworth culinary strip
  "peruvian-pollo-corridor":[38.9692, -76.9265], // Kenilworth / Route 1 Peruvian pollo a la brasa belt
  "browning-baines":       [38.9668, -76.9192], // Historic East Riverdale
  "purple-line-walkout":   [38.9685, -76.9105], // East Riverdale / Beacon Heights Purple Line
  "seabrook-schoolhouse":  [38.9768, -76.8668], // Good Luck Rd & Seabrook (1896 Schoolhouse)

  // College Park lore
  "van-deman":             [38.9798, -76.9235], // College Park Airport (1909 Wright field)
  "airmail":               [38.9806, -76.9223], // 1909 Corporal Frank Scott Dr (Airport)
  "berliner":              [38.9815, -76.9212], // College Park Airport hangars
  "knox-boxes-riots":      [38.9810, -76.9385], // Knox Rd & Route 1
  "thirsty-turtle":        [38.9815, -76.9375], // 7416 Baltimore Ave
  "route-1-beating":       [38.9822, -76.9372], // Route 1 College Park strip
  "may-1970-route1":       [38.9840, -76.9368], // Baltimore Ave at UMD main gate
  "pupuseria-la-familiar": [38.9838, -76.9352], // Baltimore Ave, College Park (Pupuseria La Familiar)
  "tacos-a-la-madre":      [38.9942, -76.9318], // Berwyn Rd, College Park (Tacos a la Madre)
  "rossborough":           [38.9852, -76.9382], // Rossborough Inn
  "purple-line-campus":    [38.9866, -76.9428], // Campus Drive Purple Line alignment through UMD
  "great-fire":            [38.9858, -76.9408], // Morrill Quad / 1912 barracks site
  "testudo-fire":          [38.9860, -76.9445], // McKeldin Library Testudo statue
  "umd-pioneers-nyumburu": [38.9874, -76.9455], // Nyumburu Cultural Center & Johnson-Whittle Hall
  "henson":                [38.9881, -76.9444], // Stamp Student Union Henson statue
  "boondocks-dbk":         [38.9890, -76.9432], // South Campus / Diamondback newsroom
  "tornado-2001":          [38.9905, -76.9412], // North UMD campus tornado track
  "town-hall-demolition":  [38.9912, -76.9333], // 8135 Baltimore Ave
  "college-park-duckpins": [39.0029, -76.9315], // 9021 Baltimore Ave (College Park Lanes / Lucky Strike)
  "hollywood-cp":          [39.0148, -76.9292], // 9800 Rhode Island Ave / Hollywood Shopping Center
  "cp-trolley-food-forest":[38.9968, -76.9296], // Trolley Trail Food Forest (Greenbelt Rd to Tecumseh St)
  "lakeland-high-school":  [38.9888, -76.9292], // Historic Lakeland school site
  "lakeland-reparations":  [38.9902, -76.9278], // Historic Lakeland community
  "lakeland-lake":         [38.9896, -76.9219], // Lake Artemesia

  // Berwyn Heights lore
  "indian-creek-trail":    [38.9922, -76.9182], // Indian Creek Trail & Sports Park
  "odea-tower":            [38.9936, -76.9135], // 5804 Ruatan St
  "charlton-heights":      [38.9945, -76.9102], // Berwyn Heights ridge
  "calvo-swat-raid":       [38.9958, -76.9125], // Berwyn Heights residential streets

  // Greenbelt lore
  "fbi-hq-war":            [39.0110, -76.9111], // Greenbelt Metro Station site
  "beltsville-barc":       [39.0190, -76.8965], // USDA Beltsville Agricultural Research Center (BARC)
  "buddy-attick-lake":     [39.0052, -76.8902], // 555 Crescent Rd (Buddy Attick Lake Park)
  "greenbelt-park-nps":    [38.9832, -76.8935], // 6565 Greenbelt Rd (1,176-acre NPS Greenbelt Park)
  "beltway-plaza-saga":    [38.9985, -76.9045], // 6000 Greenbelt Rd
  "greenbelt-three-sisters":[38.9958, -76.9005], // Springhill Lake Food Forest & Three Sisters Gardens
  "sergey-brin":           [39.0002, -76.8920], // West Greenbelt / Eleanor Roosevelt HS area
  "greenbelt-integration": [38.9998, -76.8808], // 7-H Southway (Old Greenbelt)
  "new-deal-town":         [39.0014, -76.8772], // Old Greenbelt Historic District
  "underpasses":           [39.0028, -76.8792], // Crescent Rd pedestrian underpasses
  "greenbelt-pottery":     [39.0026, -76.8768], // 15 Crescent Rd (Community Center)
  "mother-and-child":      [39.0020, -76.8762], // North end of Roosevelt Center mall
  "greenbelt-theatre":     [39.0018, -76.8757], // 129 Centerway (Roosevelt Center)
  "new-deal-cafe":         [39.0014, -76.8753], // 113 Centerway (Roosevelt Center)
  "tool-library":          [39.0011, -76.8748], // Granite Building, Roosevelt Center
  "news-review-scotus":    [39.0032, -76.8756], // Greenbelt News Review office
  "chasanow-red-scare":    [39.0048, -76.8778], // Old Greenbelt co-op courts
  "greenbelt-reparations":       [39.0052, -76.8732], // 25 Crescent Rd (Greenbelt Municipal Bldg)
  "greenbelt-hidden-cemeteries": [39.0044, -76.8818], // 1 Hamilton Pl (Hamilton, Walker & Turner graves)
  "goddard-space":               [38.9958, -76.8527]  // 8800 Greenbelt Rd (NASA Goddard)
};

// Real WGS84 major roads projected onto the corridor map
const MAJOR_ROADS = [
  // Expressways & Interstates
  {
    tier: "highway",
    name: "I-495 · CAPITAL BELTWAY",
    labelAt: 0.48,
    pts: [[39.0205, -76.9960], [39.0175, -76.9600], [39.0165, -76.9330], [39.0145, -76.9120], [39.0075, -76.8900], [38.9990, -76.8720], [38.9850, -76.8540]]
  },
  {
    tier: "highway",
    name: "BW PKWY · MD 295",
    labelAt: 0.44,
    pts: [[38.9180, -76.9355], [38.9325, -76.9240], [38.9480, -76.9125], [38.9650, -76.9000], [38.9820, -76.8890], [38.9970, -76.8790], [39.0160, -76.8665]]
  },
  // Primary Spine — U.S. Route 1 (straight Rhode Island Ave NE diagonal -> smooth sweep at NW Branch -> straight Baltimore Ave NNE)
  {
    tier: "us1",
    name: "ROUTE 1 · RHODE ISLAND AVE",
    labelAt: 0.16,
    label2: "ROUTE 1 · BALTIMORE AVE",
    label2At: 0.63,
    label3: "ROUTE 1 (US 1)",
    label3At: 0.90,
    pts: [
      [38.9145, -77.0075], [38.9209, -76.9958], [38.9267, -76.9793],
      [38.9375, -76.9595], [38.9433, -76.9486], [38.9464, -76.9435],
      [38.9502, -76.9406], [38.9550, -76.9396], [38.9687, -76.9374],
      [38.9835, -76.9352], [39.0003, -76.9305], [39.0175, -76.9265],
      [39.0265, -76.9245]
    ]
  },
  // Major State Routes & Arterials
  {
    tier: "arterial",
    name: "US 50 · NEW YORK AVE NE",
    labelAt: 0.42,
    pts: [[38.9085, -77.0070], [38.9135, -76.9880], [38.9178, -76.9685], [38.9205, -76.9460]]
  },
  {
    tier: "arterial",
    name: "NORTH CAPITOL ST",
    labelAt: 0.52,
    pts: [[38.9070, -77.0090], [38.9265, -77.0090], [38.9480, -77.0090]]
  },
  {
    tier: "arterial",
    name: "US 1 ALT · BLADENSBURG RD",
    labelAt: 0.28,
    pts: [[38.9120, -76.9730], [38.9277, -76.9537], [38.9393, -76.9392], [38.9476, -76.9412]]
  },
  {
    tier: "arterial",
    name: "MD 450 · ANNAPOLIS RD",
    labelAt: 0.56,
    pts: [[38.9393, -76.9392], [38.9408, -76.9346], [38.9418, -76.9278], [38.9445, -76.9150], [38.9470, -76.8950]]
  },
  {
    tier: "arterial",
    name: "MD 201 · KENILWORTH AVE",
    labelAt: 0.62,
    pts: [[38.9220, -76.9390], [38.9340, -76.9370], [38.9410, -76.9350], [38.9530, -76.9280], [38.9640, -76.9210], [38.9780, -76.9180], [38.9950, -76.9150], [39.0145, -76.9120]]
  },
  {
    tier: "arterial",
    name: "MD 410 · EAST-WEST HWY",
    labelAt: 0.24,
    label2: "MD 410 · RIVERDALE RD",
    label2At: 0.78,
    pts: [[38.9650, -76.9860], [38.9653, -76.9562], [38.9660, -76.9440], [38.9658, -76.9385], [38.9625, -76.9330], [38.9638, -76.9210], [38.9648, -76.9165], [38.9635, -76.9000], [38.9610, -76.8850]]
  },
  {
    tier: "arterial",
    name: "MD 193 · UNIVERSITY BLVD",
    labelAt: 0.22,
    label2: "MD 193 · GREENBELT RD",
    label2At: 0.78,
    pts: [[38.9905, -76.9860], [38.9912, -76.9600], [38.9932, -76.9400], [38.9952, -76.9330], [38.9980, -76.9150], [38.9985, -76.9045], [38.9970, -76.8800], [38.9958, -76.8520]]
  },
  {
    tier: "arterial",
    name: "MD 500 · QUEENS CHAPEL RD",
    labelAt: 0.45,
    pts: [[38.9460, -76.9790], [38.9549, -76.9698], [38.9630, -76.9590], [38.9675, -76.9495], [38.9740, -76.9450], [38.9850, -76.9480]]
  },
  {
    tier: "arterial",
    name: "SOUTH DAKOTA AVE NE",
    labelAt: 0.48,
    pts: [[38.9530, -76.9960], [38.9400, -76.9810], [38.9284, -76.9700], [38.9210, -76.9570]]
  },
  {
    tier: "arterial",
    name: "MICHIGAN AVE NE",
    labelAt: 0.50,
    pts: [[38.9325, -77.0040], [38.9340, -76.9940], [38.9420, -76.9840], [38.9475, -76.9775]]
  },
  // Key Corridor Connectors (visible as you zoom in)
  {
    tier: "local",
    name: "BUNKER HILL RD",
    labelAt: 0.45,
    pts: [[38.9366, -76.9854], [38.9380, -76.9740], [38.9420, -76.9642], [38.9405, -76.9550], [38.9372, -76.9498]]
  },
  {
    tier: "local",
    name: "HAMILTON ST · MD 208",
    labelAt: 0.48,
    pts: [[38.9549, -76.9698], [38.9512, -76.9515], [38.9522, -76.9403]]
  },
  {
    tier: "local",
    name: "CAMPUS DR · PAINT BRANCH PKWY",
    labelAt: 0.55,
    pts: [[38.9866, -76.9475], [38.9866, -76.9370], [38.9820, -76.9270], [38.9800, -76.9180]]
  },
  {
    tier: "local",
    name: "CRESCENT RD",
    labelAt: 0.48,
    pts: [[38.9972, -76.8825], [39.0014, -76.8792], [39.0052, -76.8750], [39.0020, -76.8712], [38.9980, -76.8750]]
  }
];

const CORRIDOR_POS = Object.fromEntries(
  Object.entries(CORRIDOR_GEO).map(([id, [lat, lng]]) => [id, geoToWorld(lat, lng)])
);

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

  // High-fidelity anti-overlap relaxation tightly anchored to true projected lat/lng coordinates
  const pos = nodes.map(n => {
    const p = CORRIDOR_POS[n.id] || { x: 0, y: 0 };
    return { id: n.id, isPlace: n.type === "place", x: p.x, y: p.y, ax: p.x, ay: p.y };
  });

  // Eastern Avenue 1791 border line normal (points NE into Maryland) so D.C. & MD nodes stay on their true side
  const bp1 = geoToWorld(38.9665, -76.9999);
  const bp2 = geoToWorld(38.9120, -76.9325);
  const bdx = bp2.x - bp1.x;
  const bdy = bp2.y - bp1.y;
  const blen = Math.hypot(bdx, bdy) || 1;
  const bnx = bdy / blen;
  const bny = -bdx / blen;
  const sideOfBorder = (x, y) => (x - bp1.x) * bnx + (y - bp1.y) * bny;
  for (const p of pos) {
    const s = sideOfBorder(p.ax, p.ay);
    p.borderSign = s >= 0 ? 1 : -1;
    p.awayFromBorder = Math.abs(s) > 28;
  }

  for (let iter = 0; iter < 85; iter++) {
    const settling = iter >= 62;
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        const a = pos[i], b = pos[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = (a.isPlace || b.isPlace) ? 148 : 124;
        if (dist < minDist) {
          const overlap = (minDist - dist) * 0.50;
          const ux = dx / dist, uy = dy / dist;
          const wa = a.isPlace ? 0.30 : 0.52;
          const wb = b.isPlace ? 0.30 : 0.52;
          a.x -= ux * overlap * wa;
          a.y -= uy * overlap * wa;
          b.x += ux * overlap * wb;
          b.y += uy * overlap * wb;
        }
      }
    }
    for (const p of pos) {
      const pull = p.isPlace ? (settling ? 0.056 : 0.16) : (settling ? 0.018 : 0.07);
      p.x += (p.ax - p.x) * pull;
      p.y += (p.ay - p.y) * pull;
      const ox = p.x - p.ax, oy = p.y - p.ay;
      const od = Math.hypot(ox, oy);
      if (od > 320) {
        p.x = p.ax + (ox / od) * 320;
        p.y = p.ay + (oy / od) * 320;
      }
      if (p.awayFromBorder) {
        const s = sideOfBorder(p.x, p.y);
        if (s * p.borderSign < 18) {
          const push = (18 - s * p.borderSign) * p.borderSign;
          p.x += bnx * push;
          p.y += bny * push;
        }
      }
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
  const padX = w < 560 ? 220 : 180;
  const padY = w < 560 ? 200 : 150;
  const bottomInset = w < 560 ? 52 : 36;
  const bw = (maxX - minX) + padX * 2;
  const bh = (maxY - minY) + padY * 2;
  const s = Math.max(0.04, Math.min(0.92, Math.min(w / bw, (h - bottomInset) / bh)));
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return { x: w / 2 - cx * s, y: (h - bottomInset * 0.4) / 2 - cy * s, scale: s };
}

function getFilteredFitCamera(targetPositions) {
  if (!hasActiveSidebarFilters() || !matchingNodeIds.size) {
    return getOverviewCamera(targetPositions);
  }
  const w = viewport.clientWidth || 720;
  const h = viewport.clientHeight || 560;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, count = 0;
  for (const n of nodes) {
    if (!matchingNodeIds.has(n.id)) continue;
    const p = targetPositions ? targetPositions.get(n.id) : { x: n.tx, y: n.ty };
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
    count++;
  }
  if (!count) return getOverviewCamera(targetPositions);
  if (count === 1) return getNodeFocusCamera([...matchingNodeIds][0], targetPositions);
  const padX = w < 560 ? 180 : 160;
  const padY = w < 560 ? 170 : 140;
  const bottomInset = w < 560 ? 52 : 36;
  const bw = Math.max(260, (maxX - minX) + padX * 2);
  const bh = Math.max(220, (maxY - minY) + padY * 2);
  const s = clamp(Math.min(w / bw, (h - bottomInset) / bh), 0.04, 1.15);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return { x: w / 2 - cx * s, y: (h - bottomInset * 0.4) / 2 - cy * s, scale: s };
}

function getNodeFocusCamera(id, targetPositions) {
  const w = viewport.clientWidth || 720;
  const h = viewport.clientHeight || 560;
  const p = targetPositions ? targetPositions.get(id) : { x: nodeMap.get(id)?.tx || 0, y: nodeMap.get(id)?.ty || 0 };
  const minReadable = w < 560 ? 0.52 : 0.68;
  const scale = clamp(Math.max(cam.scale, minReadable), minReadable, 1.35);
  return { x: w / 2 - p.x * scale, y: h * 0.5 - p.y * scale, scale };
}

function animateCameraTo(target, duration = 640) {
  if (reducedMotion.matches || duration <= 0 || !initialized) {
    cam.x = target.x;
    cam.y = target.y;
    cam.scale = target.scale;
    camAnim = null;
    requestFrame();
    return;
  }
  const w = viewport.clientWidth || 720;
  const h = viewport.clientHeight || 560;
  camAnim = {
    swx: (w / 2 - cam.x) / cam.scale,
    swy: (h / 2 - cam.y) / cam.scale,
    ss: cam.scale,
    twx: (w / 2 - target.x) / target.scale,
    twy: (h / 2 - target.y) / target.scale,
    ts: target.scale,
    tx: target.x,
    ty: target.y,
    start: performance.now(),
    duration
  };
  requestFrame();
}

// --- Core Selection & Map Navigation ---
function pivotTo(nextId, options = {}) {
  const { recordHistory = true, focusCamera = false, fitOverview = false, instant = false, sync = true } = options;
  if (!nodeMap.has(nextId)) return;

  // If pivoting from a dossier link to a node currently hidden by active filters, reveal all nodes cleanly
  if (hasActiveSidebarFilters() && !matchingNodeIds.has(nextId)) {
    resetSidebarFilters({ fit: false });
  }

  const changed = nextId !== focusId;
  prevFocusId = changed ? focusId : prevFocusId;
  focusId = nextId;

  if (changed && recordHistory) {
    pivotHistory = pivotHistory.slice(0, trailIndex + 1);
    if (pivotHistory[pivotHistory.length - 1] !== focusId) {
      pivotHistory.push(focusId);
      trailIndex = pivotHistory.length - 1;
    }
  }

  const targetPositions = computeCorridorLayout();
  const dur = (instant || reducedMotion.matches || !initialized) ? 0 : 540;
  const now = performance.now();

  for (const n of nodes) {
    const t = targetPositions.get(n.id);
    n.sx = initialized ? n.x : t.x;
    n.sy = initialized ? n.y : t.y;
    n.tx = t.x;
    n.ty = t.y;
    n.x = t.x;
    n.y = t.y;
  }
  layoutAnim = null;

  if (changed && prevFocusId && dur > 0) {
    pulseAnim = { fromId: prevFocusId, toId: focusId, start: now, duration: 760 };
  }

  if (fitOverview) {
    const camTarget = hasActiveSidebarFilters() && matchingNodeIds.size
      ? getFilteredFitCamera(targetPositions)
      : getOverviewCamera(targetPositions);
    animateCameraTo(camTarget, dur);
  } else if (focusCamera) {
    animateCameraTo(getNodeFocusCamera(focusId, targetPositions), dur);
  } else if (!initialized) {
    animateCameraTo(getOverviewCamera(targetPositions), 0);
  }

  initialized = true;
  syncNodeContent();
  updateToolbarAndMetrics();
  renderIndex();
  renderDossier();
  renderTrail();
  if (sync) syncUrl(changed);
  requestFrame();
}

function updateToolbarAndMetrics() {
  const touch = coarsePointer.matches;
  if (hasActiveSidebarFilters()) {
    const placeSet = new Set();
    for (const id of matchingNodeIds) {
      if (id.startsWith("place:")) placeSet.add(id);
    }
    $("networkMetrics").textContent = `${visibleLore.length} matching · ${placeSet.size} ${placeSet.size === 1 ? "place" : "places"}`;
  } else {
    $("networkMetrics").textContent = `${loreEntries.length} stories · ${corridorPlaces.length} places`;
  }
  $("graphHint").textContent = touch
    ? "Tap to inspect · Tap again to zoom in · Pinch to zoom"
    : "Click any node to inspect · Double-click to zoom in · Drag to pan";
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
      if (n.id === focusId) {
        animateCameraTo(getNodeFocusCamera(n.id), 480);
        scheduleZoomUrlSync();
      } else {
        pivotTo(n.id, { focusCamera: false });
      }
    });

    btn.addEventListener("dblclick", event => {
      event.stopPropagation();
      pivotTo(n.id, { focusCamera: true });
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
    el.setAttribute("aria-pressed", String(isFocal));

    const relEl = el.querySelector(".node-rel");
    if (isHop1 && directEdgeMap.has(n.id)) {
      const edge = directEdgeMap.get(n.id);
      const isGenericPlaceLink = edge.kind === "place";
      relEl.textContent = isGenericPlaceLink ? "" : edge.label;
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

  const mapFiltering = hasActiveSidebarFilters();
  const focusNode = nodeMap.get(focusId);
  const focusScreen = worldToScreen(focusNode.x, focusNode.y);

  // 1. Subtle spotlight behind focused node (only when visible)
  if (!mapFiltering || matchingNodeIds.has(focusId)) {
    const spotR = Math.max(160, 300 * cam.scale);
    const grad = ctx.createRadialGradient(focusScreen.x, focusScreen.y, 10, focusScreen.x, focusScreen.y, spotR);
    grad.addColorStop(0, `rgba(219,195,147,${0.12 * localFactor + 0.04})`);
    grad.addColorStop(1, "rgba(219,195,147,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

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

    // Real-geography Anacostia River + NW & NE Branches + Indian Creek projected via geoToWorld
    const drawGeoWater = latLngs => {
      const sp = latLngs.map(([lat, lng]) => {
        const wpt = geoToWorld(lat, lng);
        return worldToScreen(wpt.x, wpt.y);
      });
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
    ctx.strokeStyle = "rgba(102,175,172,0.24)";
    ctx.lineWidth = Math.max(4, 18 * cam.scale);
    // Northwest Branch (Adelphi/Lane Manor -> West Hyattsville -> Driskell Park -> US 1 Bridge -> Bladensburg)
    drawGeoWater([
      [38.982, -76.976], [38.972, -76.968], [38.955, -76.956],
      [38.950, -76.947], [38.946, -76.942], [38.939, -76.938]
    ]);
    // Northeast Branch (Paint Branch/Lake Artemesia -> College Park Airport -> Riverdale -> Edmonston -> Bladensburg)
    drawGeoWater([
      [39.000, -76.929], [38.989, -76.924], [38.977, -76.922],
      [38.964, -76.925], [38.953, -76.930], [38.939, -76.938]
    ]);
    // Indian Creek (Berwyn Heights western valley -> Lake Artemesia)
    ctx.lineWidth = Math.max(3, 12 * cam.scale);
    drawGeoWater([
      [39.012, -76.915], [39.000, -76.918], [38.992, -76.921], [38.989, -76.924]
    ]);
    // Main Anacostia River flowing southwest out of Bladensburg
    ctx.lineWidth = Math.max(6, 24 * cam.scale);
    drawGeoWater([
      [38.939, -76.938], [38.934, -76.941], [38.926, -76.946], [38.916, -76.954]
    ]);

    // River labels at true geographic midpoints
    ctx.font = "600 10px 'Courier New', monospace";
    ctx.fillStyle = "rgba(136,204,198,0.55)";
    ctx.textAlign = "center";
    const placeGeoLbl = (lat, lng, text) => {
      const wpt = geoToWorld(lat, lng);
      const spt = worldToScreen(wpt.x, wpt.y);
      ctx.fillText(text, spt.x, spt.y);
    };
    placeGeoLbl(38.963, -76.963, "NW BRANCH");
    placeGeoLbl(38.971, -76.922, "NE BRANCH");
    placeGeoLbl(39.004, -76.917, "INDIAN CREEK");
    placeGeoLbl(38.923, -76.948, "ANACOSTIA RIVER");

    // Real-geography Major Roads (US 1, I-495, BW Pkwy, state routes & neighborhood arterials)
    const samplePolyline = (sp, t) => {
      let total = 0;
      const segs = [];
      for (let i = 0; i < sp.length - 1; i++) {
        const len = Math.hypot(sp[i + 1].x - sp[i].x, sp[i + 1].y - sp[i].y);
        segs.push(len);
        total += len;
      }
      let target = total * clamp(t, 0.05, 0.95);
      for (let i = 0; i < segs.length; i++) {
        if (target <= segs[i] || i === segs.length - 1) {
          const r = segs[i] ? target / segs[i] : 0;
          const a = sp[i], b = sp[i + 1];
          let ang = Math.atan2(b.y - a.y, b.x - a.x);
          if (ang > Math.PI / 2) ang -= Math.PI;
          if (ang < -Math.PI / 2) ang += Math.PI;
          return { x: a.x + (b.x - a.x) * r, y: a.y + (b.y - a.y) * r, ang };
        }
        target -= segs[i];
      }
      return { x: sp[0].x, y: sp[0].y, ang: 0 };
    };

    const drawRoadLabel = (sp, t, text, isUs1 = false, isHighway = false) => {
      const pt = samplePolyline(sp, t);
      if (pt.x < -80 || pt.x > w + 80 || pt.y < -40 || pt.y > h + 40) return;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.ang);
      ctx.font = isUs1
        ? "700 10.5px 'Courier New', monospace"
        : (isHighway ? "700 9.5px 'Courier New', monospace" : "600 8.5px 'Courier New', monospace");
      const tw = ctx.measureText(text).width + (isUs1 ? 14 : 10);
      const bh = isUs1 ? 17 : 15;
      ctx.fillStyle = isUs1 ? "rgba(26,42,35,0.95)" : "rgba(21,36,31,0.84)";
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -bh / 2, tw, bh, isUs1 ? 4 : 3);
      ctx.fill();
      ctx.strokeStyle = isUs1
        ? "rgba(241,208,128,0.82)"
        : (isHighway ? "rgba(182,196,184,0.38)" : "rgba(155,176,162,0.26)");
      ctx.lineWidth = isUs1 ? 1.25 : 0.85;
      ctx.stroke();
      ctx.fillStyle = isUs1
        ? "#fbe4a6"
        : (isHighway ? "rgba(220,231,219,0.86)" : "rgba(188,205,193,0.78)");
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0.5);
      ctx.restore();
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([]);
    const showLocalRoads = cam.scale >= 0.22;
    const showArterialLabels = cam.scale >= 0.14;
    const showLocalLabels = cam.scale >= 0.36;
    const deferredRoadLabels = [];

    // Draw non-US1 roads first so U.S. Route 1 always rides cleanly on top as the primary spine
    const orderedRoads = [
      ...MAJOR_ROADS.filter(r => r.tier !== "us1"),
      ...MAJOR_ROADS.filter(r => r.tier === "us1")
    ];

    for (const road of orderedRoads) {
      if (road.tier === "local" && !showLocalRoads) continue;
      const sp = road.pts.map(([lat, lng]) => {
        const wpt = geoToWorld(lat, lng);
        return worldToScreen(wpt.x, wpt.y);
      });
      const drawPath = () => {
        ctx.beginPath();
        ctx.moveTo(sp[0].x, sp[0].y);
        if (sp.length <= 2) {
          ctx.lineTo(sp[sp.length - 1].x, sp[sp.length - 1].y);
        } else {
          for (let i = 1; i < sp.length - 1; i++) {
            const mx = (sp[i].x + sp[i + 1].x) / 2;
            const my = (sp[i].y + sp[i + 1].y) / 2;
            ctx.quadraticCurveTo(sp[i].x, sp[i].y, mx, my);
          }
          ctx.lineTo(sp[sp.length - 1].x, sp[sp.length - 1].y);
        }
        ctx.stroke();
      };

      const baseWidth = road.tier === "us1"
        ? Math.max(3.6, 11.2 * cam.scale)
        : road.tier === "highway"
          ? Math.max(2.6, 10.0 * cam.scale)
          : road.tier === "arterial"
            ? Math.max(1.5, 5.8 * cam.scale)
            : Math.max(1.1, 3.6 * cam.scale);

      // Subtle dark road casing for crisp legibility over rivers & grid
      ctx.setLineDash([]);
      ctx.strokeStyle = road.tier === "us1" ? "rgba(10,20,17,0.82)" : "rgba(12,24,20,0.58)";
      ctx.lineWidth = baseWidth + (road.tier === "us1" ? 3.4 : 2.2);
      drawPath();

      // Road fill stroke
      if (road.tier === "us1") {
        ctx.strokeStyle = "rgba(235,196,112,0.78)";
      } else if (road.tier === "highway") {
        ctx.strokeStyle = "rgba(168,186,174,0.34)";
      } else if (road.tier === "arterial") {
        ctx.strokeStyle = "rgba(154,174,163,0.28)";
      } else {
        ctx.strokeStyle = "rgba(148,168,158,0.22)";
      }
      ctx.lineWidth = baseWidth;
      drawPath();

      // Subtle center highway stripe on Route 1 so it reads unmistakably as the primary road
      if (road.tier === "us1") {
        ctx.strokeStyle = "rgba(24,40,34,0.55)";
        ctx.lineWidth = Math.max(0.9, 1.8 * cam.scale);
        ctx.setLineDash([7, 6]);
        drawPath();
        ctx.setLineDash([]);
      }

      // Queue road labels scaled cleanly by zoom tier
      const shouldLabel =
        road.tier === "us1" ||
        road.tier === "highway" ||
        (road.tier === "arterial" && showArterialLabels) ||
        (road.tier === "local" && showLocalLabels);
      if (shouldLabel) {
        deferredRoadLabels.push({ sp, t: road.labelAt, text: road.name, isUs1: road.tier === "us1", isHighway: road.tier === "highway" });
        if (road.label2 && (road.tier === "us1" || cam.scale >= 0.16)) {
          deferredRoadLabels.push({ sp, t: road.label2At, text: road.label2, isUs1: road.tier === "us1", isHighway: road.tier === "highway" });
        }
        if (road.label3 && (road.tier === "us1" || cam.scale >= 0.18)) {
          deferredRoadLabels.push({ sp, t: road.label3At, text: road.label3, isUs1: road.tier === "us1", isHighway: road.tier === "highway" });
        }
      }
    }
    for (const rl of deferredRoadLabels) {
      drawRoadLabel(rl.sp, rl.t, rl.text, rl.isUs1, rl.isHighway);
    }
    ctx.restore();

    // Subtle true-coordinate street pin tethers when zoomed in on tightly clustered blocks
    if (cam.scale >= 0.45) {
      ctx.save();
      ctx.setLineDash([2, 3]);
      ctx.lineWidth = 1;
      for (const n of nodes) {
        if (mapFiltering && !matchingNodeIds.has(n.id)) continue;
        const anchor = CORRIDOR_POS[n.id];
        if (!anchor) continue;
        const dWorld = Math.hypot(n.x - anchor.x, n.y - anchor.y);
        if (dWorld < 55) continue;
        const sn = worldToScreen(n.x, n.y);
        const sa = worldToScreen(anchor.x, anchor.y);
        if (sa.x < -40 || sa.x > w + 40 || sa.y < -40 || sa.y > h + 40) continue;
        ctx.strokeStyle = "rgba(222,202,152,0.30)";
        ctx.beginPath();
        ctx.moveTo(sn.x, sn.y);
        ctx.lineTo(sa.x, sa.y);
        ctx.stroke();
        ctx.fillStyle = "rgba(222,202,152,0.58)";
        ctx.beginPath();
        ctx.arc(sa.x, sa.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Real-geography Washington Metro Green Line (Petworth -> Fort Totten -> West Hyattsville -> Hyattsville Crossing -> College Park-UMD -> Greenbelt)
    ctx.save();
    const greenLinePts = [
      [38.9400, -77.0115], [38.9518, -77.0022], [38.9536, -76.9855],
      [38.9550, -76.9695], [38.9605, -76.9625], [38.9653, -76.9561],
      [38.9708, -76.9435], [38.9784, -76.9282], [38.9935, -76.9202],
      [39.0111, -76.9112]
    ];
    const greenStations = [
      { lat: 38.9518, lng: -77.0022, name: "FORT TOTTEN" },
      { lat: 38.9550, lng: -76.9695, name: "WEST HYATTSVILLE" },
      { lat: 38.9653, lng: -76.9561, name: "HYATTSVILLE CROSSING" },
      { lat: 38.9784, lng: -76.9282, name: "COLLEGE PARK–UMD" },
      { lat: 39.0111, lng: -76.9112, name: "GREENBELT" }
    ];
    const greenSp = greenLinePts.map(([lat, lng]) => {
      const wpt = geoToWorld(lat, lng);
      return worldToScreen(wpt.x, wpt.y);
    });
    const glWidth = Math.max(2.6, 6.2 * cam.scale);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(10,22,18,0.78)";
    ctx.lineWidth = glWidth + 2.8;
    drawGeoWater(greenLinePts);
    ctx.strokeStyle = "rgba(62,206,128,0.78)";
    ctx.lineWidth = glWidth;
    drawGeoWater(greenLinePts);

    // Metro station markers along the Green Line
    const stR = clamp(3.4 + cam.scale * 4.2, 3.6, 7.2);
    for (const st of greenStations) {
      const wpt = geoToWorld(st.lat, st.lng);
      const spt = worldToScreen(wpt.x, wpt.y);
      if (spt.x < -60 || spt.x > w + 60 || spt.y < -40 || spt.y > h + 40) continue;
      ctx.beginPath();
      ctx.arc(spt.x, spt.y, stR + 1.4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(12,24,20,0.92)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(spt.x, spt.y, stR, 0, Math.PI * 2);
      ctx.fillStyle = "#173128";
      ctx.fill();
      ctx.strokeStyle = "#4be090";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      if (cam.scale >= 0.28) {
        ctx.font = "700 8.5px 'Courier New', monospace";
        const tw = ctx.measureText(`M ${st.name}`).width + 8;
        ctx.fillStyle = "rgba(16,32,26,0.88)";
        ctx.beginPath();
        ctx.roundRect(spt.x - tw / 2, spt.y - stR - 18, tw, 14, 3);
        ctx.fill();
        ctx.strokeStyle = "rgba(75,224,144,0.45)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.fillStyle = "#9ef5c5";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`M ${st.name}`, spt.x, spt.y - stR - 11);
      }
    }

    // Crisp Green Line badges on open stretches
    const drawGreenBadge = t => {
      const pt = samplePolyline(greenSp, t);
      if (pt.x < -80 || pt.x > w + 80 || pt.y < -40 || pt.y > h + 40) return;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.ang);
      ctx.font = "700 9.5px 'Courier New', monospace";
      const text = "GREEN LINE";
      const tw = ctx.measureText(text).width + 12;
      ctx.fillStyle = "rgba(16,34,27,0.92)";
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -8, tw, 16, 3.5);
      ctx.fill();
      ctx.strokeStyle = "rgba(75,224,144,0.72)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = "#8ef2bc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, 0, 0.5);
      ctx.restore();
    };
    drawGreenBadge(0.24);
    drawGreenBadge(0.84);
    ctx.restore();

    // Real-geography Purple Line light-rail route (Adelphi -> UMD Campus Drive -> College Park Metro -> Riverdale Rd -> East Riverdale)
    ctx.save();
    ctx.strokeStyle = "rgba(176,136,214,0.48)";
    ctx.lineWidth = Math.max(2.2, 5.5 * cam.scale);
    ctx.setLineDash([10, 6]);
    drawGeoWater([
      [38.989, -76.976], [38.987, -76.956], [38.9866, -76.9428],
      [38.9852, -76.9372], [38.9785, -76.9285], [38.9708, -76.9250],
      [38.9655, -76.9185], [38.9638, -76.9060], [38.9585, -76.8900]
    ]);
    ctx.setLineDash([]);
    ctx.font = "700 9.5px 'Courier New', monospace";
    ctx.fillStyle = "rgba(198,164,232,0.72)";
    ctx.textAlign = "center";
    placeGeoLbl(38.9615, -76.8980, "PURPLE LINE");
    ctx.restore();

    // True 1791 D.C. – Maryland diagonal border (Eastern Avenue, NE #1 -> NE #6 -> NE #7 -> Eastern Corner)
    const bp1 = geoToWorld(38.9665, -76.9999);
    const bp2 = geoToWorld(38.9120, -76.9325);
    const b1 = worldToScreen(bp1.x, bp1.y);
    const b2 = worldToScreen(bp2.x, bp2.y);
    ctx.strokeStyle = "rgba(222,199,148,0.42)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(b1.x, b1.y);
    ctx.lineTo(b2.x, b2.y);
    ctx.stroke();

    // Angled D.C. / Maryland border labels along Eastern Ave
    const bmp = geoToWorld(38.9430, -76.9706);
    const bm = worldToScreen(bmp.x, bmp.y);
    const angle = Math.atan2(b2.y - b1.y, b2.x - b1.x);
    ctx.save();
    ctx.translate(bm.x, bm.y);
    ctx.rotate(angle);
    ctx.setLineDash([]);
    ctx.font = "700 10px 'Courier New', monospace";
    ctx.fillStyle = "rgba(224,205,158,0.56)";
    ctx.textAlign = "center";
    ctx.fillText("MARYLAND", 0, -9);
    ctx.fillText("EASTERN AVE · D.C. LINE", 0, 16);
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
    if (mapFiltering && (!matchingNodeIds.has(edge.a) || !matchingNodeIds.has(edge.b))) continue;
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
      if (edge.kind === "corridor" || edge.kind === "detour") alpha = 0.36;
      else if (edge.kind === "place") alpha = 0.42;
      else alpha = 0.20;
    } else {
      const maxHop = Math.max(na.hop, nb.hop);
      const localAlpha = maxHop <= 2 ? 0.14 : 0.06;
      const wideAlpha = edge.kind === "corridor" || edge.kind === "detour" ? 0.36 : (edge.kind === "place" ? 0.40 : 0.22);
      alpha = wideAlpha * (1 - localFactor) + localAlpha * localFactor;
    }

    const { cx, cy } = edgeControlPoint(sa.x, sa.y, sb.x, sb.y, edge);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";

    if (edge.kind === "corridor") {
      ctx.strokeStyle = touchesFocus || touchesHover ? "#f0d79c" : "#b8a373";
      ctx.lineWidth = touchesFocus || touchesHover ? 2.4 : 1.4;
      ctx.setLineDash([4, 5]);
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
  if (pulseAnim && (!mapFiltering || (matchingNodeIds.has(pulseAnim.fromId) && matchingNodeIds.has(pulseAnim.toId)))) {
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
  const baseOverview = getOverviewCamera().scale;
  const mapFiltering = hasActiveSidebarFilters();
  const isCompactCorridor = cam.scale < 0.24;
  const zoomVisualScale = clamp(
    Math.pow(cam.scale / 0.56, 0.40),
    isCompactCorridor ? 0.52 : 0.66,
    1.12
  );
  const showRelBadges = cam.scale >= 0.34;
  const revealFilteredLabels = mapFiltering && visibleLore.length <= 36;

  for (const n of nodes) {
    const el = n.el;
    if (!el) continue;
    const hiddenByFilter = mapFiltering && !matchingNodeIds.has(n.id);
    el.classList.toggle("is-filtered-out", hiddenByFilter);
    if (hiddenByFilter) continue;

    const s = worldToScreen(n.x, n.y);

    const isHighlight = n.id === focusId || n.id === hoverId || n.hop === 1;
    const compact = isCompactCorridor && n.type === "lore" && !isHighlight && !revealFilteredLabels;
    let depthScale = 0.88;
    if (n.id === focusId) depthScale = 1.08;
    else if (n.type === "place") depthScale = isCompactCorridor ? 0.96 : 1.02;
    else if (n.hop === 1) depthScale = isCompactCorridor ? 0.82 : 0.94;
    else depthScale = compact ? 0.64 : 0.86;
    const opacity = compact ? 0.86 : 1;

    const finalScale = zoomVisualScale * depthScale;
    el.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) scale(${finalScale.toFixed(3)})`;
    el.style.opacity = opacity.toFixed(3);

    el.classList.toggle("is-compact", compact);
    const hasRelText = Boolean(el.querySelector(".node-rel")?.textContent);
    el.classList.toggle("show-rel", n.hop === 1 && hasRelText && showRelBadges);
  }

  $("zoomLabel").textContent = `${Math.round((cam.scale / baseOverview) * 100)}%`;
  $("fit").textContent = mapFiltering && matchingNodeIds.size ? "Fit results" : "Fit map";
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
    const w = viewport.clientWidth || 720;
    const h = viewport.clientHeight || 560;
    const wx = camAnim.swx + (camAnim.twx - camAnim.swx) * e;
    const wy = camAnim.swy + (camAnim.twy - camAnim.swy) * e;
    cam.scale = camAnim.ss + (camAnim.ts - camAnim.ss) * e;
    cam.x = w / 2 - wx * cam.scale;
    cam.y = h / 2 - wy * cam.scale;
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
  const next = clamp(cam.scale * factor, 0.04, 2.6);
  cam.x = cx - (cx - cam.x) * (next / cam.scale);
  cam.y = cy - (cy - cam.y) * (next / cam.scale);
  cam.scale = next;
  scheduleZoomUrlSync();
  requestFrame();
}

function smoothZoom(factor) {
  const cx = viewport.clientWidth / 2;
  const cy = viewport.clientHeight / 2;
  const next = clamp(cam.scale * factor, 0.04, 2.6);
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
    const nextScale = clamp(pinchState.scale * (dist / pinchState.dist), 0.04, 2.6);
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
  const target = hasActiveSidebarFilters() && matchingNodeIds.size
    ? getFilteredFitCamera()
    : getOverviewCamera();
  animateCameraTo(target, 520);
  setTimeout(() => syncUrl(false), 540);
};
$("centerFocus").onclick = () => {
  animateCameraTo(getNodeFocusCamera(focusId), 520);
  setTimeout(() => syncUrl(false), 540);
};
$("surprise").onclick = () => {
  const pool = (visibleLore.length ? visibleLore : loreEntries).filter(item => item.id !== focusId);
  const pick = pool[Math.floor(Math.random() * pool.length)] ?? loreEntries[0];
  pivotTo(pick.id, { focusCamera: true });
  const selectedItem = $("caseList")?.querySelector(".case-item.selected");
  if (selectedItem) selectedItem.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "auto" : "smooth" });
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

function renderActiveFilterChips() {
  const host = $("activeFilters");
  if (!host) return;
  const chips = [];
  if (placeFilter !== "All") chips.push({ label: placeFilter, clear: () => { placeFilter = "All"; } });
  if (eraFilter !== "All") chips.push({ label: ERA_LABELS[eraFilter], clear: () => { eraFilter = "All"; } });
  if (category !== "All") chips.push({ label: category, clear: () => { category = "All"; } });
  if (topicFilter !== "All") chips.push({ label: topicFilter, clear: () => { topicFilter = "All"; } });
  if (pinnedOnly) chips.push({ label: "★ Pinned", clear: () => { pinnedOnly = false; } });
  if (hubsOnly) chips.push({ label: "◎ Major hubs", clear: () => { hubsOnly = false; } });
  const q = $("search").value.trim();
  if (q) chips.push({ label: `“${q}”`, clear: () => { $("search").value = ""; } });

  if (!chips.length) {
    host.classList.add("hidden");
    host.innerHTML = "";
    return;
  }
  host.classList.remove("hidden");
  host.innerHTML = "";
  for (const c of chips) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "active-chip";
    btn.innerHTML = `<span>${c.label}</span><span class="x" aria-hidden="true">×</span>`;
    btn.title = `Remove ${c.label} filter`;
    btn.onclick = () => {
      c.clear();
      handleFilterChange({ fit: true });
    };
    host.append(btn);
  }
  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "clear-filters";
  clearBtn.textContent = "Clear all";
  clearBtn.onclick = () => resetSidebarFilters();
  host.append(clearBtn);
}

function syncFilterControlsUI() {
  for (const button of $("filters").children) {
    const kind = button.dataset.kind;
    if (kind === "all") {
      button.classList.toggle("active", category === "All" && topicFilter === "All" && !pinnedOnly && !hubsOnly);
    } else if (kind === "theme") {
      button.classList.toggle("active", category === button.dataset.value);
    } else if (kind === "topic") {
      button.classList.toggle("active", topicFilter === button.dataset.value);
    } else if (kind === "pinned") {
      button.classList.toggle("active", pinnedOnly);
      button.setAttribute("aria-pressed", String(pinnedOnly));
    } else if (kind === "hubs") {
      button.classList.toggle("active", hubsOnly);
      button.setAttribute("aria-pressed", String(hubsOnly));
    }
  }
  const pf = $("placeFilter");
  if (pf) {
    pf.value = placeFilter;
    pf.classList.toggle("is-active", placeFilter !== "All");
  }
  const ef = $("eraFilter");
  if (ef) {
    ef.value = eraFilter;
    ef.classList.toggle("is-active", eraFilter !== "All");
  }
  const sf = $("sortFilter");
  if (sf) {
    sf.value = sortOrder;
    sf.classList.toggle("is-active", sortOrder !== "corridor");
  }
  renderActiveFilterChips();
}

function handleFilterChange(opts = {}) {
  const { fit = false } = opts;
  updateFilterMatches();
  syncFilterControlsUI();
  renderIndex();
  updateToolbarAndMetrics();
  if (fit && initialized && activePage === "graph") {
    const camTarget = hasActiveSidebarFilters() && matchingNodeIds.size
      ? getFilteredFitCamera()
      : getOverviewCamera();
    animateCameraTo(camTarget, 460);
  }
  requestFrame();
  syncUrl(false);
}

// Populate Place & Era dropdowns (sidebar + All lore archive)
const placeCounts = new Map();
for (const item of loreEntries) {
  placeCounts.set(item.place, (placeCounts.get(item.place) || 0) + 1);
}
if ($("placeFilter")) {
  $("placeFilter").add(new Option("All places", "All"));
  if ($("archivePlace")) $("archivePlace").add(new Option("All places", "All"));
  for (const p of corridorPlaces) {
    const n = placeCounts.get(p.name) || 0;
    $("placeFilter").add(new Option(`${p.name} (${n})`, p.name));
    if ($("archivePlace")) $("archivePlace").add(new Option(`${p.name} (${n})`, p.name));
  }
  $("placeFilter").onchange = () => {
    placeFilter = $("placeFilter").value;
    handleFilterChange({ fit: true });
  };
}
if ($("eraFilter")) {
  for (const [val, label] of ERA_OPTIONS) {
    $("eraFilter").add(new Option(label, val));
    if ($("archiveEra")) $("archiveEra").add(new Option(label, val));
  }
  $("eraFilter").onchange = () => {
    eraFilter = $("eraFilter").value;
    handleFilterChange({ fit: true });
  };
}
if ($("sortFilter")) {
  $("sortFilter").onchange = () => {
    sortOrder = $("sortFilter").value;
    handleFilterChange({ fit: false });
  };
}

// Populate ONE clean, non-scrolling filter bar (All + 8 non-overlapping categories + Pinned)
$("archiveFilter").add(new Option("All categories", "All"));
const addFilterPill = (kind, value, innerHtml, onclick) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "filter";
  button.dataset.kind = kind;
  button.dataset.value = value;
  button.innerHTML = innerHtml;
  button.onclick = onclick;
  $("filters").append(button);
};

addFilterPill("all", "All", `<span>All</span><span class="pill-n">${loreEntries.length}</span>`, () => {
  category = "All";
  topicFilter = "All";
  pinnedOnly = false;
  hubsOnly = false;
  handleFilterChange({ fit: true });
});

for (const tName of TOPIC_NAMES) {
  const count = TOPIC_COLLECTIONS[tName].size;
  addFilterPill(
    "topic",
    tName,
    `<span>${tName}</span><span class="pill-n">${count}</span>`,
    () => {
      topicFilter = topicFilter === tName ? "All" : tName;
      if (topicFilter !== "All") category = "All";
      handleFilterChange({ fit: true });
    }
  );
  $("archiveFilter").add(new Option(`${tName} (${count})`, `topic:${tName}`));
}

addFilterPill("pinned", "pinned", `<span>★ Pinned</span><span class="pill-n" id="pinnedPillCount">${pinned.size}</span>`, () => {
  pinnedOnly = !pinnedOnly;
  handleFilterChange({ fit: true });
});

$("legend").innerHTML =
  Object.entries(themes).map(([theme, color]) =>
    `<span><i style="--node:${color}"></i>${theme}</span>`).join("") +
  '<span><i class="place-icon"></i>Place</span>' +
  '<span><i class="corridor-line"></i>US Route 1</span>' +
  '<span><i class="green-line"></i>Green Line</span>' +
  '<span><i class="road-line"></i>Major roads</span>' +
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
    pivotTo(visibleLore[0].id, { focusCamera: true });
  }
});
$("archiveSearch").oninput = () => { renderArchive(); syncUrl(false); };
$("archiveFilter").onchange = () => { renderArchive(); syncUrl(false); };
if ($("archivePlace")) $("archivePlace").onchange = () => { renderArchive(); syncUrl(false); };
if ($("archiveEra")) $("archiveEra").onchange = () => { renderArchive(); syncUrl(false); };
if ($("archiveSort")) $("archiveSort").onchange = () => { renderArchive(); syncUrl(false); };

document.addEventListener("keydown", event => {
  if (event.target.matches("input,textarea,select")) return;
  if (event.key === "[") {
    stepBack();
  } else if (event.key === "0") {
    $("fit").click();
  } else if (event.key === "Escape") {
    if ($("sidePanel")?.classList.contains("is-open")) setMobileIndexOpen(false);
    if (hasActiveSidebarFilters() || sortOrder !== "corridor") {
      resetSidebarFilters();
    }
  }
});

let lastVpWidth = viewport.clientWidth;
new ResizeObserver(() => {
  const prevW = lastVpWidth;
  const nextW = viewport.clientWidth;
  lastVpWidth = nextW;
  resizeCanvas();
  if (initialized && nextW > 0 && Math.abs(nextW - prevW) > 60) {
    const ov = getOverviewCamera();
    cam.x = ov.x;
    cam.y = ov.y;
    cam.scale = ov.scale;
    requestFrame();
  }
}).observe(viewport);

// --- Initialize ---
createNodeElements();
updateFilterMatches();
resizeCanvas();
syncFilterControlsUI();
renderArchive();
renderNotebook();
applyUrlState(true);
