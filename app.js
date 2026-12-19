(() => {
  "use strict";
  document.documentElement.classList.remove("no-js");
  const bootParams = new URLSearchParams(location.search);
  if (bootParams.has("still")) document.documentElement.classList.add("still");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  const esc = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------------------------------------------------------
     Constants & defaults
     --------------------------------------------------------------- */
  const KEY_STATE = "atvtab.state.v1";
  const KEY_CUSTOM = "atvtab.customWallpaper.v1";
  const KEY_WEATHER = "atvtab.weather.v1";
  const KEY_AUTH = "qingtab.auth.v1";
  const KEY_CID = "qingtab.cid.v1";
  const KEY_IGNORE_ANALYTICS = "qingtab.ignore_analytics";

  // Online web mode uses same-origin (""); browser extensions (Chrome/Edge/Firefox) default to production server.
  const DEFAULT_API_BASE = "";
  const EXTENSION_DEFAULT_API_BASE = "https://qingtab.com";

  function isExtensionEnv() {
    return location.protocol === "chrome-extension:"
      || location.protocol === "moz-extension:"
      || location.protocol === "safari-web-extension:";
  }

  let WALLPAPERS = [
    { id: "macaque", name: "林间猕猴", en: "WILDLIFE", file: "assets/wallpapers/macaque.jpg", thumb: "assets/wallpapers/thumbs/macaque.jpg" },
    { id: "snow-night", name: "星夜雪山", en: "NIGHT PEAKS", file: "assets/wallpapers/snow-night.jpg", thumb: "assets/wallpapers/thumbs/snow-night.jpg" },
    { id: "sunset-lake", name: "落日湖畔", en: "GOLDEN HOUR", file: "assets/wallpapers/sunset-lake.jpg", thumb: "assets/wallpapers/thumbs/sunset-lake.jpg" },
    { id: "ocean", name: "蓝调海浪", en: "OPEN WATER", file: "assets/wallpapers/ocean.jpg", thumb: "assets/wallpapers/thumbs/ocean.jpg" },
    { id: "alpine-lake", name: "山谷晨雾", en: "ALPINE", file: "assets/wallpapers/alpine-lake.jpg", thumb: "assets/wallpapers/thumbs/alpine-lake.jpg" },
    { id: "forest", name: "林间微光", en: "FOREST", file: "assets/wallpapers/forest.jpg", thumb: "assets/wallpapers/thumbs/forest.jpg" },
    { id: "coast", name: "金色海岸", en: "COASTLINE", file: "assets/wallpapers/coast.jpg", thumb: "assets/wallpapers/thumbs/coast.jpg" }
  ];

  const ENGINES = {
    bing: { name: "Bing", short: "Bing", url: "https://www.bing.com/search?q=" },
    google: { name: "Google", short: "Google", url: "https://www.google.com/search?q=" },
    baidu: { name: "百度", short: "百度", url: "https://www.baidu.com/s?wd=" },
    duckduckgo: { name: "DuckDuckGo", short: "Duck", url: "https://duckduckgo.com/?q=" }
  };
  const ENGINE_ORDER = ["bing", "google", "baidu", "duckduckgo"];

  const CITIES = [
    { id: "shanghai", name: "上海", lat: 31.2304, lon: 121.4737, tz: "Asia/Shanghai" },
    { id: "beijing", name: "北京", lat: 39.9042, lon: 116.4074, tz: "Asia/Shanghai" },
    { id: "guangzhou", name: "广州", lat: 23.1291, lon: 113.2644, tz: "Asia/Shanghai" },
    { id: "shenzhen", name: "深圳", lat: 22.5431, lon: 114.0579, tz: "Asia/Shanghai" },
    { id: "hangzhou", name: "杭州", lat: 30.2741, lon: 120.1551, tz: "Asia/Shanghai" },
    { id: "chengdu", name: "成都", lat: 30.5728, lon: 104.0668, tz: "Asia/Shanghai" },
    { id: "chongqing", name: "重庆", lat: 29.5630, lon: 106.5516, tz: "Asia/Shanghai" },
    { id: "wuhan", name: "武汉", lat: 30.5928, lon: 114.3055, tz: "Asia/Shanghai" },
    { id: "nanjing", name: "南京", lat: 32.0603, lon: 118.7969, tz: "Asia/Shanghai" },
    { id: "xian", name: "西安", lat: 34.3416, lon: 108.9398, tz: "Asia/Shanghai" },
    { id: "hongkong", name: "香港", lat: 22.3193, lon: 114.1694, tz: "Asia/Hong_Kong" },
    { id: "tokyo", name: "东京", lat: 35.6762, lon: 139.6503, tz: "Asia/Tokyo" },
    { id: "newyork", name: "纽约", lat: 40.7128, lon: -74.006, tz: "America/New_York" },
    { id: "london", name: "伦敦", lat: 51.5072, lon: -0.1276, tz: "Europe/London" }
  ];

  const GRADIENTS = [
    ["#ff5f6d", "#8e0026"], ["#5ac8fa", "#0050a8"], ["#30d158", "#00662d"],
    ["#ff9f0a", "#9c3b00"], ["#bf5af2", "#4b197f"], ["#64d2ff", "#004b82"],
    ["#ffd60a", "#996800"], ["#ff375f", "#62001a"], ["#7d7aff", "#2f2a9e"],
    ["#ff8a3d", "#a02f00"]
  ];

  const DEFAULT_SITES = [
    { id: "appletv", name: "Apple TV", url: "https://tv.apple.com", icon: "apple", g1: "#44444c", g2: "#050506" },
    { id: "netflix", name: "Netflix", url: "https://www.netflix.com", icon: "netflix", g1: "#6b0715", g2: "#070708" },
    { id: "youtube", name: "YouTube", url: "https://www.youtube.com", icon: "youtube", g1: "#ff4d5d", g2: "#8d0019" },
    { id: "bilibili", name: "哔哩哔哩", url: "https://www.bilibili.com", icon: "bilibili", g1: "#ff94b7", g2: "#328cce" },
    { id: "spotify", name: "Spotify", url: "https://open.spotify.com", icon: "spotify", g1: "#46e77f", g2: "#087033" },
    { id: "github", name: "GitHub", url: "https://github.com", icon: "github", g1: "#3c3c44", g2: "#08080a" },
    { id: "figma", name: "Figma", url: "https://www.figma.com", icon: "figma", g1: "#ff7066", g2: "#8f4bff" },
    { id: "notion", name: "Notion", url: "https://www.notion.so", icon: "notion", g1: "#303036", g2: "#0b0b0d" },
    { id: "gmail", name: "Gmail", url: "https://mail.google.com", icon: "gmail", g1: "#ff5a5f", g2: "#a80012" },
    { id: "google", name: "Google", url: "https://www.google.com", icon: "google", g1: "#4285f4", g2: "#0b2a6b" },
    { id: "x", name: "X", url: "https://x.com", icon: "x", g1: "#2f2f33", g2: "#050506" },
    { id: "instagram", name: "Instagram", url: "https://www.instagram.com", icon: "instagram", g1: "#ff5a8a", g2: "#7a1fa0" },
    { id: "chatgpt", name: "ChatGPT", url: "https://chatgpt.com", icon: "chatgpt", g1: "#10a37f", g2: "#074c3a" },
    { id: "amazon", name: "Amazon", url: "https://www.amazon.com", icon: "amazon", g1: "#ff9900", g2: "#5c3a00" },
    { id: "wikipedia", name: "Wikipedia", url: "https://www.wikipedia.org", icon: "wikipedia", g1: "#3c3c42", g2: "#0a0a0c" },
    { id: "reddit", name: "Reddit", url: "https://www.reddit.com", icon: "reddit", g1: "#ff4500", g2: "#6b1d00" },
    { id: "discord", name: "Discord", url: "https://discord.com", icon: "discord", g1: "#5865f2", g2: "#20275c" },
    { id: "wechat", name: "微信", url: "https://weixin.qq.com", icon: "wechat", g1: "#2aae67", g2: "#07502e" },
    { id: "weibo", name: "微博", url: "https://weibo.com", icon: "weibo", g1: "#ffc400", g2: "#a8002a" },
    { id: "zhihu", name: "知乎", url: "https://www.zhihu.com", icon: "zhihu", g1: "#1772f6", g2: "#043a85" },
    { id: "taobao", name: "淘宝", url: "https://www.taobao.com", icon: "taobao", g1: "#ff5000", g2: "#8a2b00" },
    { id: "douyin", name: "抖音", url: "https://www.douyin.com", icon: "douyin", g1: "#1f1f26", g2: "#050506" },
    { id: "baidu", name: "百度", url: "https://www.baidu.com", icon: "baidu", g1: "#2932e1", g2: "#08105a" },
    { id: "netease", name: "网易云音乐", url: "https://music.163.com", icon: "netease", g1: "#e60026", g2: "#6b0013" },
    { id: "xiaohongshu", name: "小红书", url: "https://www.xiaohongshu.com", icon: "xiaohongshu", g1: "#ff2442", g2: "#7a0018" }
  ];

  const NEW_SITES = DEFAULT_SITES.filter((site) => !["appletv", "netflix", "youtube", "bilibili", "spotify", "github", "figma", "notion", "gmail"].includes(site.id));

  const DEFAULT_STATE = {
    name: "",
    engine: "bing",
    clock24: true,
    showSeconds: true,
    city: "shanghai",
    customCity: null,
    unit: "c",
    dim: 0.12,
    brightness: 1,
    dockGlassAlpha: 0,
    dockGlassTone: 0,
    textTone: 0,
    autoContrast: true,
    blur: 0,
    autoWallpaper: false,
    wallpaperId: "macaque",
    customWallpaper: "",
    bingUrl: "",
    bingCopyright: "",
    bingFetchedOn: "",
    onlineWallpaperUrl: "",
    onlineWallpaperThumb: "",
    onlineWallpaperName: "",
    onlineWallpaperCredit: "",
    openInNewTab: true,
    apiBase: DEFAULT_API_BASE,
    dismissedNoticeId: "",
    seenOfficialIds: [],
    sites: DEFAULT_SITES.map((site) => ({ ...site })),
    homeSites: [],
    history: []
  };

  /* ---------------------------------------------------------------
     Storage
     --------------------------------------------------------------- */
  function readJSON(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  }

  function getClientId() {
    try {
      let cid = localStorage.getItem(KEY_CID);
      if (!cid) {
        cid = (crypto.randomUUID && crypto.randomUUID()) || `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(KEY_CID, cid);
      }
      return cid;
    } catch {
      return "";
    }
  }

  function loadState() {
    const saved = readJSON(KEY_STATE, {});
    const hadSaved = Boolean(saved && typeof saved === "object" && Object.keys(saved).length);
    const legacy = hadSaved && !saved.layoutV2;
    const state = { ...DEFAULT_STATE, ...(saved && typeof saved === "object" ? saved : {}) };
    state._isFreshVisitor = !hadSaved;
    // Clear legacy demo default name "Charlene" once so public users see neutral greeting
    if (!saved.__qingtabV1__ && state.name === "Charlene") {
      state.name = "";
    }
    state.__qingtabV1__ = true;
    state.sites = Array.isArray(state.sites) && state.sites.length ? state.sites : DEFAULT_SITES.map((site) => ({ ...site }));
    // Migrate legacy google s2 favicon URLs that fail in domestic networks
    state.sites = state.sites.map((s) => {
      if (s && typeof s.favicon === "string" && s.favicon.includes("google.com/s2/favicons")) {
        const h = hostOf(s.url);
        return { ...s, favicon: h ? `https://icons.duckduckgo.com/ip3/${encodeURIComponent(h)}.ico` : "" };
      }
      return s;
    });
    state.history = Array.isArray(state.history) ? state.history.slice(0, 8) : [];
    state.seenOfficialIds = Array.isArray(state.seenOfficialIds) ? state.seenOfficialIds : state.sites.map((s) => s.id);
    state.homeSites = (hadSaved && Array.isArray(saved.homeSites))
      ? saved.homeSites.filter((id) => state.sites.some((site) => site.id === id))
      : state.sites.slice(0, 8).map((site) => site.id);
    // One-time addition of new popular presets for existing users.
    if (!saved.__v3sites__) {
      for (const site of NEW_SITES) {
        if (!state.sites.some((s) => s.id === site.id)) state.sites.push({ ...site });
      }
      state.__v3sites__ = true;
    }
    if (legacy) {
      if (state.wallpaperId === "snow-night") state.wallpaperId = "macaque";
      if (Number(state.dim) === .28) state.dim = .12;
    }
    state.layoutV2 = true;
    let storedCustom = "";
    try { storedCustom = localStorage.getItem(KEY_CUSTOM) || ""; } catch { storedCustom = ""; }
    state._customWallInIdb = storedCustom === "__idb__";
    state.customWallpaper = state._customWallInIdb ? "" : storedCustom;
    if (state.wallpaperId === "custom" && !state.customWallpaper && !state._customWallInIdb) state.wallpaperId = "macaque";
    if (!ENGINES[state.engine]) state.engine = "bing";
    const hasCustomCity = state.customCity && typeof state.customCity === "object" && state.customCity.id === state.city;
    if (!hasCustomCity && !CITIES.some((city) => city.id === state.city)) state.city = "shanghai";
    if (state.wallpaperId === "bing" && !state.bingUrl) state.wallpaperId = "macaque";
    if (state.wallpaperId === "online" && !state.onlineWallpaperUrl) state.wallpaperId = "macaque";
    state.bingFetchedOn = typeof state.bingFetchedOn === "string" ? state.bingFetchedOn : "";
    state.dim = Math.min(.75, Math.max(0, Number(state.dim) || 0));
    state.brightness = Math.min(1.8, Math.max(0.4, Number(state.brightness) || 1));
    state.dockGlassAlpha = Math.min(50, Math.max(0, Number(state.dockGlassAlpha) || 0));
    state.dockGlassTone = Math.min(100, Math.max(0, Number(state.dockGlassTone) || 0));
    state.textTone = Math.min(100, Math.max(0, Number(state.textTone) || 0));
    state.autoContrast = state.autoContrast !== false;
    state.blur = Math.min(22, Math.max(0, Number(state.blur) || 0));
    return state;
  }

  let state = loadState();
  let authSession = readJSON(KEY_AUTH, { token: "", user: null, lastSyncAt: 0 });
  let cloudSyncTimer = null;
  let activeAnnouncement = null;
  let siteDefaultWallpaper = null;
  let editingSiteId = null;
  let activeTab = "home";
  let editing = false;
  let weatherData = null;
  let weatherLoading = false;
  let weatherAbort = null;
  let weatherTimer = null;
  let toastTimer = null;
  let wallActive = 0;
  let currentWallUrl = "";

  function apiBase() {
    const custom = String(state.apiBase || "").trim().replace(/\/+$/, "");
    if (custom) return custom;
    if (location.protocol === "http:" || location.protocol === "https:") return "";
    if (isExtensionEnv()) return EXTENSION_DEFAULT_API_BASE;
    return "";
  }

  function apiAvailable() {
    return Boolean(apiBase() || location.protocol === "http:" || location.protocol === "https:");
  }

  function apiUrl(p) {
    return `${apiBase()}${p}`;
  }

  function resolveMediaUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    if (/^(?:https?:|blob:|data:|local-video:|chrome-extension:|moz-extension:)/i.test(raw)) return raw;
    const base = apiBase();
    if (base && (raw.startsWith("assets/wallpapers/live/") || raw.startsWith("/api/"))) {
      return `${base}/${raw.replace(/^\/+/, "")}`;
    }
    return raw;
  }

  function detectAnalyticsSource() {
    if (location.protocol === "moz-extension:") return "ext-firefox";
    if (location.protocol === "chrome-extension:") return "ext-chrome";
    if (location.protocol === "safari-web-extension:") return "ext-safari";
    if (window.matchMedia?.("(display-mode: standalone)")?.matches || navigator.standalone) return "pwa";
    return "web";
  }

  function sendEvent(type, meta = "") {
    if (!apiAvailable()) return;
    try {
      if (localStorage.getItem(KEY_IGNORE_ANALYTICS) === "1") return;
    } catch {}
    const cid = getClientId();
    if (!cid) return;
    fetch(apiUrl("/api/public/event"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, clientId: cid, meta: String(meta || "").slice(0, 80) }),
      keepalive: true
    }).catch(() => {});
  }

  function saveState(opts = {}) {
    const payload = { ...state, customWallpaper: undefined, _customWallInIdb: undefined, _isFreshVisitor: undefined };
    const ok = writeJSON(KEY_STATE, payload);
    if (!ok) showToast("保存失败：浏览器存储空间不足", "error");
    if (!opts.skipCloud && authSession?.token && apiAvailable()) {
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = setTimeout(() => pushCloudSync(true), 1200);
    }
    return ok;
  }

  /* ---------------------------------------------------------------
     Date / clock
     --------------------------------------------------------------- */
  const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  const WEEKDAYS_SHORT = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

  function greetingFor(hour) {
    if (hour < 5) return "夜深了";
    if (hour < 9) return "早上好";
    if (hour < 12) return "上午好";
    if (hour < 14) return "中午好";
    if (hour < 18) return "下午好";
    if (hour < 23) return "晚上好";
    return "夜深了";
  }

  function greetingText(hour) {
    const base = greetingFor(hour);
    const nick = String(state.name || "").trim();
    return nick ? `${base}，${nick}` : base;
  }

  function updateClock() {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    const s = now.getSeconds();
    const displayHour = state.clock24 ? String(h).padStart(2, "0") : String(h % 12 || 12);
    $("#clock").textContent = `${displayHour}:${String(m).padStart(2, "0")}`;
    $("#clockSeconds").textContent = String(s).padStart(2, "0");
    $("#clockSeconds").hidden = !state.showSeconds;
    const meridiem = $("#meridiem");
    meridiem.hidden = state.clock24;
    meridiem.textContent = h < 12 ? "AM" : "PM";
    $("#todayDate").textContent = `${now.getMonth() + 1}月${now.getDate()}日 · ${WEEKDAYS[now.getDay()]}`;
    $("#greeting").textContent = greetingText(h);
    document.title = `${displayHour}:${String(m).padStart(2, "0")} · 轻标签页`;
  }

  function updateProfile() {
    const profileName = $("#profileName");
    if (profileName) profileName.textContent = state.name || "访客";
    $("#greeting").textContent = greetingText(new Date().getHours());
  }

  /* ---------------------------------------------------------------
     Wallpaper
     --------------------------------------------------------------- */
  /* ---------------------------------------------------------------
     Lossless IndexedDB Wallpaper Storage (keeps original 4K/5K quality)
     --------------------------------------------------------------- */
  const WALL_DB_NAME = "qingtab.media.v1";
  const WALL_STORE = "wallpapers";
  const LIVE_VIDEO_STORE = "live_videos";
  let customWallObjectUrl = "";
  let wallVideoObjectUrl = "";
  let wallPosterObjectUrl = "";
  let wallVideoSeq = 0;

  const liveCacheIndex = new Map();
  const liveLocalThumbUrls = new Map();
  const liveDownloading = new Map();

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
    if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
    return `${(n / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }

  function liveVideoCacheKey(url) {
    const raw = String(url || "").trim();
    if (!raw) return "";
    if (raw.startsWith("local-video:")) return raw;
    const m = raw.match(/\/assets\/wallpapers\/live\/([^?#]+)$/i) || raw.match(/^assets\/wallpapers\/live\/([^?#]+)$/i);
    if (m) return `live:${m[1]}`;
    return raw;
  }

  function openWallDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB unavailable"));
      const req = indexedDB.open(WALL_DB_NAME, 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(WALL_STORE)) {
          db.createObjectStore(WALL_STORE);
        }
        if (!db.objectStoreNames.contains(LIVE_VIDEO_STORE)) {
          db.createObjectStore(LIVE_VIDEO_STORE, { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPutLiveVideo(record) {
    const db = await openWallDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(LIVE_VIDEO_STORE, "readwrite");
      tx.objectStore(LIVE_VIDEO_STORE).put(record);
      tx.oncomplete = () => { db.close(); resolve(true); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }

  async function idbGetLiveVideo(key) {
    if (!key) return null;
    try {
      const db = await openWallDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(LIVE_VIDEO_STORE, "readonly");
        const req = tx.objectStore(LIVE_VIDEO_STORE).get(key);
        req.onsuccess = () => { db.close(); resolve(req.result || null); };
        req.onerror = () => { db.close(); reject(req.error); };
      });
    } catch {
      return null;
    }
  }

  async function idbDeleteLiveVideo(key) {
    if (!key) return;
    try {
      const db = await openWallDb();
      await new Promise((resolve) => {
        const tx = db.transaction(LIVE_VIDEO_STORE, "readwrite");
        tx.objectStore(LIVE_VIDEO_STORE).delete(key);
        tx.oncomplete = tx.onerror = () => { db.close(); resolve(); };
      });
    } catch {}
    liveCacheIndex.delete(key);
    if (liveLocalThumbUrls.has(key)) {
      try { URL.revokeObjectURL(liveLocalThumbUrls.get(key)); } catch {}
      liveLocalThumbUrls.delete(key);
    }
  }

  async function idbClearAllLiveVideos() {
    try {
      const db = await openWallDb();
      await new Promise((resolve) => {
        const tx = db.transaction(LIVE_VIDEO_STORE, "readwrite");
        tx.objectStore(LIVE_VIDEO_STORE).clear();
        tx.oncomplete = tx.onerror = () => { db.close(); resolve(); };
      });
    } catch {}
    liveCacheIndex.clear();
    for (const u of liveLocalThumbUrls.values()) {
      try { URL.revokeObjectURL(u); } catch {}
    }
    liveLocalThumbUrls.clear();
  }

  async function refreshLiveCacheIndex() {
    try {
      const db = await openWallDb();
      const rows = await new Promise((resolve, reject) => {
        const list = [];
        const tx = db.transaction(LIVE_VIDEO_STORE, "readonly");
        const req = tx.objectStore(LIVE_VIDEO_STORE).openCursor();
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) { db.close(); return resolve(list); }
          const v = cursor.value || {};
          list.push({
            key: v.key,
            id: v.id || v.key,
            name: v.name || "动态壁纸",
            url: v.url || v.key,
            thumbUrl: v.thumbUrl || "",
            thumbBlob: v.thumbBlob || null,
            size: Number(v.size || v.videoBlob?.size || 0),
            savedAt: Number(v.savedAt || 0),
            isLocalUpload: Boolean(v.isLocalUpload)
          });
          cursor.continue();
        };
        req.onerror = () => { db.close(); reject(req.error); };
      });
      liveCacheIndex.clear();
      const activeKeys = new Set();
      for (const row of rows) {
        activeKeys.add(row.key);
        let thumbPreview = row.thumbUrl || "";
        if (row.thumbBlob instanceof Blob) {
          if (!liveLocalThumbUrls.has(row.key)) {
            liveLocalThumbUrls.set(row.key, URL.createObjectURL(row.thumbBlob));
          }
          thumbPreview = liveLocalThumbUrls.get(row.key);
        }
        liveCacheIndex.set(row.key, {
          key: row.key,
          id: row.id,
          name: row.name,
          url: row.url,
          thumb: thumbPreview,
          size: row.size,
          savedAt: row.savedAt,
          isLocalUpload: row.isLocalUpload
        });
      }
      for (const [k, u] of liveLocalThumbUrls.entries()) {
        if (!activeKeys.has(k)) {
          try { URL.revokeObjectURL(u); } catch {}
          liveLocalThumbUrls.delete(k);
        }
      }
    } catch {}
    return liveCacheIndex;
  }

  async function idbPutWallpaper(blob) {
    const db = await openWallDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(WALL_STORE, "readwrite");
      tx.objectStore(WALL_STORE).put(blob, "custom");
      tx.oncomplete = () => { db.close(); resolve(true); };
      tx.onerror = () => { db.close(); reject(tx.error); };
    });
  }

  async function idbGetWallpaper() {
    const db = await openWallDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(WALL_STORE, "readonly");
      const req = tx.objectStore(WALL_STORE).get("custom");
      req.onsuccess = () => { db.close(); resolve(req.result || null); };
      req.onerror = () => { db.close(); reject(req.error); };
    });
  }

  async function idbDeleteWallpaper() {
    try {
      const db = await openWallDb();
      await new Promise((resolve) => {
        const tx = db.transaction(WALL_STORE, "readwrite");
        tx.objectStore(WALL_STORE).delete("custom");
        tx.oncomplete = tx.onerror = () => { db.close(); resolve(); };
      });
    } catch {}
  }

  function setCustomObjectUrl(blob) {
    if (customWallObjectUrl) {
      try { URL.revokeObjectURL(customWallObjectUrl); } catch {}
      customWallObjectUrl = "";
    }
    if (!blob) return "";
    customWallObjectUrl = URL.createObjectURL(blob);
    return customWallObjectUrl;
  }

  function wallpaperUrl() {
    if (state.wallpaperId === "custom" && state.customWallpaper) return state.customWallpaper;
    if (state.wallpaperId === "bing" && state.bingUrl) return state.bingUrl;
    if (state.wallpaperId === "online" && state.onlineWallpaperUrl) return state.onlineWallpaperUrl;
    const wall = WALLPAPERS.find((item) => item.id === state.wallpaperId) || WALLPAPERS[0];
    return wall.file;
  }

  function applyWallpaperFilters() {
    const root = document.documentElement;
    root.style.setProperty("--wall-dim", String(state.dim));
    root.style.setProperty("--wall-bright", String(state.brightness));
    root.style.setProperty("--wall-blur", `${state.blur}px`);
    const stack = $("#wallpaperStack");
    if (stack) {
      const hasBlur = Number(state.blur) > 0;
      const hasBright = Math.abs(Number(state.brightness) - 1) > 0.005;
      stack.classList.toggle("has-blur", hasBlur);
      stack.classList.toggle("has-bright", !hasBlur && hasBright);
    }
    applyAdaptiveContrast();
  }

  function applyGlass() {
    const root = document.documentElement;
    root.style.setProperty("--glass-alpha", String(state.dockGlassAlpha / 100));
    root.style.setProperty("--glass-tone", String(Math.round((100 - state.dockGlassTone) / 100 * 255)));
    root.style.setProperty("--fg-tone", String(Math.round((100 - state.textTone) / 100 * 255)));
    root.classList.toggle("theme-dark-text", state.textTone >= 50);
    applyAdaptiveContrast();
  }

  /* ---------------------------------------------------------------
     Auto-Adaptive Topbar Contrast (Transplanted theme-dark-text style)
     Only applies to homepage topbar zones (.top-clock, #topCenter, .top-actions)
     --------------------------------------------------------------- */
  const ADAPT_SELECTORS = [".top-clock", "#topCenter", ".top-actions"];
  // Exact precomputed top-zone luminance fallback for built-in wallpapers (ensures file:// works 100%)
  const WALLPAPER_LUMA_PRESETS = {
    "alpine-lake": {
      clock: { mean: 0.580, p25: 0.443, p75: 0.767 },
      center: { mean: 0.741, p25: 0.718, p75: 0.769 },
      actions: { mean: 0.423, p25: 0.188, p75: 0.695 }
    },
    "coast": {
      clock: { mean: 0.761, p25: 0.750, p75: 0.782 },
      center: { mean: 0.755, p25: 0.742, p75: 0.769 },
      actions: { mean: 0.703, p25: 0.691, p75: 0.722 }
    },
    "forest": {
      clock: { mean: 0.220, p25: 0.042, p75: 0.354 },
      center: { mean: 0.384, p25: 0.271, p75: 0.445 },
      actions: { mean: 0.155, p25: 0.091, p75: 0.215 }
    },
    "macaque": {
      clock: { mean: 0.408, p25: 0.369, p75: 0.445 },
      center: { mean: 0.634, p25: 0.535, p75: 0.747 },
      actions: { mean: 0.495, p25: 0.439, p75: 0.553 }
    },
    "ocean": {
      clock: { mean: 0.826, p25: 0.823, p75: 0.831 },
      center: { mean: 0.847, p25: 0.840, p75: 0.854 },
      actions: { mean: 0.872, p25: 0.868, p75: 0.874 }
    },
    "snow-night": {
      clock: { mean: 0.205, p25: 0.187, p75: 0.219 },
      center: { mean: 0.199, p25: 0.176, p75: 0.214 },
      actions: { mean: 0.140, p25: 0.125, p75: 0.152 }
    },
    "sunset-lake": {
      clock: { mean: 0.248, p25: 0.110, p75: 0.193 },
      center: { mean: 0.744, p25: 0.754, p75: 0.772 },
      actions: { mean: 0.626, p25: 0.589, p75: 0.673 }
    }
  };
  let lastWallSample = null; // { url, zones: { clock, center, actions }, failed }
  let lastWallImg = null;    // cached CORS-safe HTMLImageElement for resize re-sampling
  let wallSampleSeq = 0;

  function presetZonesForUrl(url) {
    const m = String(url || "").match(/assets\/wallpapers\/([a-z0-9-]+)\.(?:jpg|jpeg|png|webp)/i);
    if (m && WALLPAPER_LUMA_PRESETS[m[1]]) return WALLPAPER_LUMA_PRESETS[m[1]];
    if (WALLPAPER_LUMA_PRESETS[state.wallpaperId]) return WALLPAPER_LUMA_PRESETS[state.wallpaperId];
    return null;
  }

  function setZoneTone(el, tone) {
    if (!el) return;
    if (tone) el.setAttribute("data-tone", tone);
    else el.removeAttribute("data-tone");
  }

  function clearAdaptiveContrast() {
    for (const sel of ADAPT_SELECTORS) setZoneTone($(sel), "");
  }

  function applyAdaptiveContrast() {
    if (!state.autoContrast || state.textTone >= 50) {
      clearAdaptiveContrast();
      return;
    }

    const glassAlpha = Math.max(0, Math.min(1, state.dockGlassAlpha / 100));
    const glassLum = (100 - state.dockGlassTone) / 100;

    if (!lastWallSample || lastWallSample.failed || !lastWallSample.zones) {
      // Even if a remote wallpaper cannot be pixel-sampled, still flip top glass pills
      // to dark ink when the user dials in a very bright white frosted glass background.
      const glassLight = glassAlpha >= 0.35 && glassLum >= 0.78;
      setZoneTone($(".top-clock"), "");
      setZoneTone($("#topCenter"), glassLight ? "light" : "");
      setZoneTone($(".top-actions"), glassLight ? "light" : "");
      return;
    }

    const factor = (1 - state.dim * 0.72) * state.brightness;
    const z = lastWallSample.zones;

    const clockEff = Math.min(1, z.clock.mean * factor);
    const clockP25 = Math.min(1, z.clock.p25 * factor);
    const clockLight = (clockEff >= 0.68 && clockP25 >= 0.56) || clockEff >= 0.74;

    const centerWall = Math.min(1, (z.center.mean * 0.85 + z.center.p75 * 0.15) * factor);
    const actionsWall = Math.min(1, (z.actions.mean * 0.85 + z.actions.p75 * 0.15) * factor);
    const centerEff = centerWall * (1 - glassAlpha) + glassLum * glassAlpha;
    const actionsEff = actionsWall * (1 - glassAlpha) + glassLum * glassAlpha;

    let centerLight = centerEff >= 0.68;
    let actionsLight = actionsEff >= 0.68;

    // Keep Search and Weather/Control Center consistent when sky brightness is nearly identical
    if (centerLight !== actionsLight && Math.abs(centerEff - actionsEff) <= 0.06) {
      if (centerLight && actionsEff >= 0.63) actionsLight = true;
      else if (actionsLight && centerEff >= 0.63) centerLight = true;
    }

    setZoneTone($(".top-clock"), clockLight ? "light" : "");
    setZoneTone($("#topCenter"), centerLight ? "light" : "");
    setZoneTone($(".top-actions"), actionsLight ? "light" : "");
  }

  function normRectFor(el, fallback) {
    const vw = Math.max(1, innerWidth || 1440);
    const vh = Math.max(1, innerHeight || 900);
    if (!el) return fallback;
    const r = el.getBoundingClientRect();
    if (!r || r.width < 8 || r.height < 8 || r.bottom <= 0 || r.top >= vh) return fallback;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    return {
      x0: clamp(r.left / vw),
      y0: clamp(r.top / vh),
      x1: clamp(r.right / vw),
      y1: clamp(r.bottom / vh)
    };
  }

  function sampleRegionStats(lumGrid, cw, ch, rect) {
    const xStart = Math.max(0, Math.min(cw - 1, Math.floor(rect.x0 * cw)));
    const xEnd = Math.max(xStart + 1, Math.min(cw, Math.ceil(rect.x1 * cw)));
    const yStart = Math.max(0, Math.min(ch - 1, Math.floor(rect.y0 * ch)));
    const yEnd = Math.max(yStart + 1, Math.min(ch, Math.ceil(rect.y1 * ch)));
    const vals = [];
    let sum = 0;
    for (let y = yStart; y < yEnd; y++) {
      const row = y * cw;
      for (let x = xStart; x < xEnd; x++) {
        const v = lumGrid[row + x];
        vals.push(v);
        sum += v;
      }
    }
    if (!vals.length) return { mean: 0.3, p25: 0.2, p75: 0.4 };
    vals.sort((a, b) => a - b);
    return {
      mean: sum / vals.length,
      p25: vals[Math.floor(vals.length * 0.25)] ?? 0,
      p75: vals[Math.floor(vals.length * 0.75)] ?? 0
    };
  }

  function computeZoneMetrics(img) {
    const cw = 96;
    const ch = 54;
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    // Replicate CSS background-size: cover; background-position: center
    const vw = Math.max(1, innerWidth || 1440);
    const vh = Math.max(1, innerHeight || 900);
    const viewRatio = vw / vh;
    const imgRatio = (img.naturalWidth || cw) / Math.max(1, img.naturalHeight || ch);
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (imgRatio > viewRatio) {
      sw = Math.round(img.naturalHeight * viewRatio);
      sx = Math.round((img.naturalWidth - sw) / 2);
    } else {
      sh = Math.round(img.naturalWidth / viewRatio);
      sy = Math.round((img.naturalHeight - sh) / 2);
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    const data = ctx.getImageData(0, 0, cw, ch).data;

    const lumGrid = new Float32Array(cw * ch);
    for (let p = 0, i = 0; p < lumGrid.length; p++, i += 4) {
      lumGrid[p] = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    }

    const clockRect = normRectFor($(".top-clock"), { x0: 0.02, y0: 0.02, x1: 0.24, y1: 0.16 });
    const centerRect = normRectFor($("#searchForm"), { x0: 0.30, y0: 0.02, x1: 0.70, y1: 0.14 });
    const actionsRect = normRectFor($(".top-actions"), { x0: 0.74, y0: 0.02, x1: 0.98, y1: 0.14 });

    return {
      clock: sampleRegionStats(lumGrid, cw, ch, clockRect),
      center: sampleRegionStats(lumGrid, cw, ch, centerRect),
      actions: sampleRegionStats(lumGrid, cw, ch, actionsRect)
    };
  }

  function loadSampleImage(src, useCors, timeout = 5500) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      let settled = false;
      const done = (ok, err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        img.onload = null;
        img.onerror = null;
        if (ok) resolve(img);
        else reject(err || new Error("image load failed"));
      };
      const timer = setTimeout(() => done(false, new Error("timeout")), timeout);
      if (useCors) img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
      img.onload = () => done(true);
      img.onerror = (e) => done(false, e);
      img.src = src;
    });
  }

  async function analyzeWallpaperContrast(url) {
    if (!url) return;
    if (lastWallSample && lastWallSample.url === url && !lastWallSample.failed) {
      if (lastWallImg) {
        lastWallSample.zones = computeZoneMetrics(lastWallImg) || lastWallSample.zones;
      }
      applyAdaptiveContrast();
      return;
    }
    const seq = ++wallSampleSeq;
    const isHttp = /^https?:\/\//i.test(url);
    const isBlobOrData = /^(?:blob|data):/i.test(url);
    const isFileProto = location.protocol === "file:";
    const isRemote = isHttp && (isFileProto || !url.startsWith(location.origin));

    // Apply built-in preset immediately on file:// (canvas getImageData is always tainted on file://)
    const preset = !isHttp && !isBlobOrData ? presetZonesForUrl(url) : null;
    if (isFileProto && preset) {
      lastWallImg = null;
      lastWallSample = { url, zones: preset, failed: false };
      applyAdaptiveContrast();
      return;
    }

    const attempts = [];
    // 1. Direct load (no crossOrigin needed for blob:/data:/same-origin relative URLs)
    attempts.push({ src: url, cors: isHttp });
    // 2. Self-hosted Node backend proxy (when running behind server/index.js)
    if (isRemote && apiAvailable()) {
      attempts.push({
        src: `${apiUrl("/api/proxy/image-sample")}?url=${encodeURIComponent(url)}`,
        cors: true
      });
    }
    // 3. CORS-enabled tiny 96x54 sampling fallback for remote wallpapers in extension / file:// / static mode
    if (isRemote) {
      attempts.push({
        src: `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=96&h=54&fit=cover&output=jpg`,
        cors: true
      });
    }

    for (const item of attempts) {
      try {
        const img = await loadSampleImage(item.src, item.cors);
        if (seq !== wallSampleSeq) return;
        const zones = computeZoneMetrics(img);
        if (zones) {
          lastWallImg = img;
          lastWallSample = { url, zones, failed: false };
          applyAdaptiveContrast();
          return;
        }
      } catch {}
    }

    if (seq !== wallSampleSeq) return;
    if (preset) {
      lastWallImg = null;
      lastWallSample = { url, zones: preset, failed: false };
      applyAdaptiveContrast();
      return;
    }
    lastWallImg = null;
    lastWallSample = { url, zones: null, failed: true };
    applyAdaptiveContrast();
  }

  let wallResizeTimer = 0;
  window.addEventListener("resize", () => {
    if (!lastWallImg || !lastWallSample || lastWallSample.failed) return;
    clearTimeout(wallResizeTimer);
    wallResizeTimer = setTimeout(() => {
      if (!lastWallImg || !lastWallSample) return;
      const zones = computeZoneMetrics(lastWallImg);
      if (zones) {
        lastWallSample.zones = zones;
        applyAdaptiveContrast();
      }
    }, 180);
  }, { passive: true });

  function cssUrl(url) {
    return `url("${String(url).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}")`;
  }

  function isVideoUrl(url) {
    const s = String(url || "");
    return s.startsWith("local-video:") || /\.(?:mp4|webm|mov)(?:[?#].*)?$/i.test(s);
  }

  function revokeWallVideoUrls() {
    if (wallVideoObjectUrl) {
      try { URL.revokeObjectURL(wallVideoObjectUrl); } catch {}
      wallVideoObjectUrl = "";
    }
    if (wallPosterObjectUrl) {
      try { URL.revokeObjectURL(wallPosterObjectUrl); } catch {}
      wallPosterObjectUrl = "";
    }
  }

  function stopWallVideo() {
    wallVideoSeq += 1;
    const vid = $("#wallVideo");
    if (!vid) { revokeWallVideoUrls(); return; }
    vid.classList.remove("is-active");
    try { vid.pause(); } catch {}
    if (vid.getAttribute("src")) {
      vid.removeAttribute("src");
      vid.removeAttribute("poster");
      try { vid.load(); } catch {}
    }
    revokeWallVideoUrls();
  }

  function transitionWallpaper(url, animate = true, poster = "") {
    if (!url) return;
    if (url === currentWallUrl && !animate) return;
    const layers = [$("#wallA"), $("#wallB")];
    const incoming = layers[1 - wallActive];
    const outgoing = layers[wallActive];

    if (isVideoUrl(url)) {
      if (url === currentWallUrl && $("#wallVideo")?.getAttribute("src")) return;
      const vid = $("#wallVideo");
      const seq = ++wallVideoSeq;
      const rawPoster = poster || (state.wallpaperId === "online" ? state.onlineWallpaperThumb : "") || "";
      const resolvedPoster = resolveMediaUrl(rawPoster);
      if (resolvedPoster && !resolvedPoster.startsWith("local-video:")) {
        layers[wallActive].style.backgroundImage = cssUrl(resolvedPoster);
        layers[wallActive].classList.add("is-active");
        layers[1 - wallActive].classList.remove("is-active");
        analyzeWallpaperContrast(resolvedPoster);
      }
      currentWallUrl = url;
      if (!vid) return;
      vid.classList.remove("is-active");
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      if (resolvedPoster && !resolvedPoster.startsWith("local-video:")) vid.poster = resolvedPoster;
      else vid.removeAttribute("poster");

      const cacheKey = liveVideoCacheKey(url);
      idbGetLiveVideo(cacheKey).then((cached) => {
        if (seq !== wallVideoSeq || currentWallUrl !== url) return;
        let playSrc = "";
        let localPoster = "";
        revokeWallVideoUrls();
        if (cached?.videoBlob instanceof Blob) {
          wallVideoObjectUrl = URL.createObjectURL(cached.videoBlob);
          playSrc = wallVideoObjectUrl;
          if (cached.thumbBlob instanceof Blob) {
            wallPosterObjectUrl = URL.createObjectURL(cached.thumbBlob);
            localPoster = wallPosterObjectUrl;
            layers[wallActive].style.backgroundImage = cssUrl(localPoster);
            layers[wallActive].classList.add("is-active");
            layers[1 - wallActive].classList.remove("is-active");
            vid.poster = localPoster;
            analyzeWallpaperContrast(localPoster);
          }
        } else if (!url.startsWith("local-video:")) {
          playSrc = resolveMediaUrl(url);
        } else {
          // Local imported video was cleared from IndexedDB — fall back cleanly to default wallpaper
          state.wallpaperId = "macaque";
          state.onlineWallpaperUrl = "";
          state.onlineWallpaperThumb = "";
          saveState({ skipCloud: true });
          transitionWallpaper(wallpaperUrl(), false);
          return;
        }
        const reveal = () => {
          if (seq !== wallVideoSeq || currentWallUrl !== url) return;
          vid.classList.add("is-active");
        };
        vid.oncanplay = reveal;
        vid.onplaying = reveal;
        vid.src = playSrc;
        try { vid.load(); } catch {}
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      });
      return;
    }

    if (url === currentWallUrl) return;
    stopWallVideo();
    const commit = () => {
      incoming.style.backgroundImage = cssUrl(url);
      incoming.classList.add("is-active");
      outgoing.classList.remove("is-active");
      wallActive = 1 - wallActive;
      currentWallUrl = url;
      analyzeWallpaperContrast(url);
    };
    if (!animate) {
      layers[0].style.backgroundImage = cssUrl(url);
      layers[0].classList.add("is-active");
      layers[1].classList.remove("is-active");
      wallActive = 0;
      currentWallUrl = url;
      analyzeWallpaperContrast(url);
      return;
    }
    const probe = new Image();
    probe.referrerPolicy = "no-referrer";
    probe.onload = commit;
    probe.onerror = () => { commit(); };
    probe.src = url;
  }

  function initWallpaper() {
    if (state.autoWallpaper && !["custom", "bing", "online"].includes(state.wallpaperId)) {
      const start = new Date(new Date().getFullYear(), 0, 0);
      const day = Math.floor((Date.now() - start.getTime()) / 86400000);
      state.wallpaperId = WALLPAPERS[day % WALLPAPERS.length].id;
    }
    applyWallpaperFilters();
    if (state._customWallInIdb) {
      idbGetWallpaper()
        .then((blob) => {
          if (blob) {
            state.customWallpaper = setCustomObjectUrl(blob);
            if (state.wallpaperId === "custom") {
              transitionWallpaper(state.customWallpaper, false);
            }
            if (activeTab === "wallpaper") renderWallpaperPanel();
          } else if (state.wallpaperId === "custom") {
            state.wallpaperId = "macaque";
            transitionWallpaper(wallpaperUrl(), false);
          }
        })
        .catch(() => {
          if (state.wallpaperId === "custom") {
            state.wallpaperId = "macaque";
            transitionWallpaper(wallpaperUrl(), false);
          }
        });
      if (state.wallpaperId !== "custom") {
        transitionWallpaper(wallpaperUrl(), false);
      }
    } else {
      transitionWallpaper(wallpaperUrl(), false);
    }
    if (state.wallpaperId === "bing") syncBingWallpaper();
  }

  function applyWallpaper(id, options = {}) {
    state.wallpaperId = id;
    if (options.disableAuto !== false) state.autoWallpaper = false;
    if (!options.fromDefault) state.userPickedWallpaper = true;
    saveState();
    transitionWallpaper(wallpaperUrl(), true);
    if (activeTab === "wallpaper") renderWallpaperPanel();
  }

  function applySiteDefaultWallpaper(cfg, opts = {}) {
    if (!cfg || typeof cfg !== "object") return false;
    const force = Boolean(opts.force);
    const wasFresh = Boolean(opts.wasFresh);
    const type = ["static", "live", "bing"].includes(cfg.type) ? cfg.type : "static";
    const id = String(cfg.id || (type === "bing" ? "bing" : (WALLPAPERS[0]?.id || "macaque"))).trim();
    const url = String(cfg.url || "").trim();
    const thumb = String(cfg.thumb || "").trim();
    const name = String(cfg.name || (type === "bing" ? "Bing 每日 4K" : "默认壁纸")).trim();
    const credit = String(cfg.credit || "").trim();
    const defKey = `${type}|${id}|${url}`;

    if (!force) {
      const legacyUntouched = state.userPickedWallpaper === undefined
        && state.wallpaperId === "macaque"
        && !state.autoWallpaper
        && !state.customWallpaper;
      const canFollowDefault = wasFresh || state.userPickedWallpaper === false || legacyUntouched;
      if (!canFollowDefault) return false;
      if (!wasFresh && state._appliedDefaultWallKey === defKey) return false;
    }

    state._appliedDefaultWallKey = defKey;
    state.userPickedWallpaper = false;
    state.autoWallpaper = false;

    if (type === "bing") {
      state.wallpaperId = "bing";
      saveState({ skipCloud: true });
      if (state.bingUrl) transitionWallpaper(state.bingUrl, force);
      syncBingWallpaper();
    } else if (type === "live" && url) {
      state.onlineWallpaperUrl = url;
      state.onlineWallpaperThumb = thumb;
      state.onlineWallpaperName = name || "默认动态壁纸";
      state.onlineWallpaperCredit = credit || "官方默认动态壁纸";
      state.wallpaperId = "online";
      saveState({ skipCloud: true });
      currentWallUrl = "";
      transitionWallpaper(url, force, thumb);
    } else {
      const matched = WALLPAPERS.find((w) => w.id === id);
      if (matched) {
        state.wallpaperId = matched.id;
        saveState({ skipCloud: true });
        transitionWallpaper(wallpaperUrl(), force);
      } else if (url) {
        state.onlineWallpaperUrl = url;
        state.onlineWallpaperThumb = thumb || url;
        state.onlineWallpaperName = name || "默认壁纸";
        state.onlineWallpaperCredit = credit || "官方默认壁纸";
        state.wallpaperId = "online";
        saveState({ skipCloud: true });
        transitionWallpaper(url, force);
      } else {
        state.wallpaperId = WALLPAPERS[0]?.id || "macaque";
        saveState({ skipCloud: true });
        transitionWallpaper(wallpaperUrl(), force);
      }
    }
    if (activeTab === "wallpaper") renderWallpaperPanel();
    return true;
  }

  /* ---------------------------------------------------------------
     Bing daily wallpaper (primary: https://v2.xxapi.cn/api/bing)
     Supports direct browser fetch, server proxy fallback, and CORS-free
     302 image redirect fallback so it works in Web, Static, and Extension modes.
     --------------------------------------------------------------- */
  const BING_CACHE_KEY = "qingtab.bingWallpaper.v1";
  const BING_API_URL = "https://v2.xxapi.cn/api/bing";
  let bingPrefetching = false;

  function todayStamp() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function normalizeBingUrl(raw) {
    const s = String(raw || "").trim();
    if (!/^https?:\/\//i.test(s)) return "";
    return s.replace(/^http:\/\//i, "https://");
  }

  /* Upgrade Bing 1080p wallpaper links to native 4K UHD (3840x2160) when possible. */
  function upgradeBingToUhd(url) {
    if (!url || !/_1920x1080\.jpg/i.test(url)) return "";
    return url
      .replace(/_1920x1080\.jpg/i, "_UHD.jpg")
      .replace(/&rf=LaDigue_1920x1080\.jpg/i, "");
  }

  function pushBingCandidate(list, payload) {
    if (!payload?.url) return;
    const uhd = upgradeBingToUhd(payload.url);
    if (uhd && uhd !== payload.url) {
      list.push({ ...payload, url: uhd });
    }
    list.push(payload);
  }

  function extractBingPayload(data) {
    if (!data || typeof data !== "object") return null;
    const rawUrl = typeof data.data === "string"
      ? data.data
      : (data.data?.url || data.data?.cover || data.url || "");
    const url = normalizeBingUrl(rawUrl);
    if (!url) return null;
    const copyright = (typeof data.data === "object" && data.data?.copyright) || data.copyright || "";
    const title = (typeof data.data === "object" && data.data?.title) || data.title || "Bing 每日壁纸";
    return { url, copyright, title };
  }

  function readBingCache() {
    const cached = readJSON(BING_CACHE_KEY, null);
    if (!cached || typeof cached !== "object" || typeof cached.url !== "string" || !cached.url) return null;
    return { ...cached, url: normalizeBingUrl(cached.url) };
  }

  function saveBingCache(payload) {
    if (!payload?.url) return;
    writeJSON(BING_CACHE_KEY, {
      url: normalizeBingUrl(payload.url),
      copyright: payload.copyright || "",
      title: payload.title || "",
      fetchedOn: todayStamp()
    });
  }

  function probeImage(url, timeout = 12000) {
    return new Promise((resolve) => {
      if (!url) return resolve(false);
      const img = new Image();
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        img.onload = null;
        img.onerror = null;
        resolve(ok);
      };
      const timer = setTimeout(() => finish(false), timeout);
      // Bing answers retired ids with a 404 status and an 80x80 placeholder
      // JPEG, which still fires "load" — so insist on real wallpaper size.
      img.onload = () => finish(img.naturalWidth >= 640 && img.naturalHeight >= 360);
      img.onerror = () => finish(false);
      img.referrerPolicy = "no-referrer";
      img.src = url;
    });
  }

  async function fetchFromXxApi() {
    try {
      const res = await fetch(`${BING_API_URL}?return=json`, { cache: "no-store" });
      if (!res.ok) return null;
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (ct.startsWith("image/")) {
        const url = normalizeBingUrl(res.url || BING_API_URL);
        return url ? { url, copyright: "", title: "Bing 每日壁纸" } : null;
      }
      const data = await res.json();
      return extractBingPayload(data);
    } catch {
      return null;
    }
  }

  async function fetchFromServerProxy(fresh = false) {
    if (!apiAvailable()) return null;
    try {
      const res = await fetch(`${apiUrl("/api/proxy/bing-wallpaper")}${fresh ? "?fresh=1" : ""}`, { cache: "no-store" });
      if (!res.ok) return null;
      const data = await res.json();
      return extractBingPayload(data);
    } catch {
      return null;
    }
  }

  /* Resolve a wallpaper guaranteed to render:
     1. Direct fetch https://v2.xxapi.cn/api/bing?return=json
     2. Server proxy /api/proxy/bing-wallpaper (if backend is running)
     3. Direct 302 redirect image URL (CORS-free for <img> / CSS background)
     4. Local cached last-good Bing wallpaper */
  async function resolveBingWallpaper(options = {}) {
    const today = todayStamp();
    if (!options.fresh) {
      const cached = readBingCache();
      if (cached?.url && cached.fetchedOn === today && (await probeImage(cached.url))) {
        return cached;
      }
    }

    const candidates = [];
    const direct = await fetchFromXxApi();
    if (direct?.url) pushBingCandidate(candidates, direct);

    if (!candidates.length) {
      const proxied = await fetchFromServerProxy(Boolean(options.fresh));
      if (proxied?.url) pushBingCandidate(candidates, proxied);
    }

    // CORS-free 302 redirect fallback (works even in static / extension mode without backend)
    candidates.push({
      url: `${BING_API_URL}?return=302&d=${today}${options.fresh ? `&t=${Date.now()}` : ""}`,
      copyright: "",
      title: "Bing 每日壁纸"
    });

    const staleCache = readBingCache();
    if (staleCache?.url) pushBingCandidate(candidates, staleCache);

    for (const item of candidates) {
      if (!item?.url) continue;
      if (await probeImage(item.url)) {
        saveBingCache(item);
        return item;
      }
    }
    return null;
  }

  async function prefetchBingPreview() {
    if (bingPrefetching) return;
    if (state.bingUrl && state.bingFetchedOn === todayStamp()) return;
    bingPrefetching = true;
    try {
      const payload = await resolveBingWallpaper({ fresh: false });
      if (payload?.url) {
        state.bingUrl = payload.url;
        if (payload.copyright) state.bingCopyright = payload.copyright;
        state.bingFetchedOn = todayStamp();
        saveState({ skipCloud: true });
        if (activeTab === "wallpaper") renderWallpaperPanel();
      }
    } finally {
      bingPrefetching = false;
    }
  }

  async function applyBingWallpaper() {
    showToast("正在获取 Bing 每日壁纸…");
    const payload = await resolveBingWallpaper({ fresh: true });
    if (!payload) {
      showToast("Bing 每日壁纸加载失败，已保留当前壁纸", "error");
      return;
    }
    state.bingUrl = payload.url;
    state.bingCopyright = payload.copyright || "";
    state.bingFetchedOn = todayStamp();
    state.wallpaperId = "bing";
    state.autoWallpaper = false;
    state.userPickedWallpaper = true;
    saveState();
    transitionWallpaper(payload.url, true);
    if (activeTab === "wallpaper") renderWallpaperPanel();
    showToast("Bing 每日壁纸已应用");
  }

  /* Keeps the Bing wallpaper correct on every page load: re-resolve when the
     stored image is from a previous day, and repair the URL if Bing has since
     retired it. A missing image never leaves the page blank. */
  async function syncBingWallpaper() {
    if (state.wallpaperId !== "bing") return;
    const stale = state.bingFetchedOn !== todayStamp();
    const canUpgradeUhd = Boolean(upgradeBingToUhd(state.bingUrl));
    if (state.bingUrl && !stale && !canUpgradeUhd && (await probeImage(state.bingUrl))) return;

    const payload = await resolveBingWallpaper({ fresh: stale || canUpgradeUhd });
    if (!payload?.url) {
      const fallback = WALLPAPERS[0]?.file;
      if (fallback && currentWallUrl !== fallback) transitionWallpaper(fallback, true);
      return;
    }

    const changed = payload.url !== state.bingUrl;
    state.bingUrl = payload.url;
    state.bingCopyright = payload.copyright || "";
    state.bingFetchedOn = todayStamp();
    saveState();
    if (changed) transitionWallpaper(payload.url, true);
    if (activeTab === "wallpaper") renderWallpaperPanel();
  }

  /* ---------------------------------------------------------------
     Site helpers
     --------------------------------------------------------------- */
  function hashString(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }
  function gradientFor(value) {
    return GRADIENTS[hashString(value) % GRADIENTS.length];
  }
  function hostOf(url) {
    try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
  }
  function safeSiteUrl(url) {
    try { const u = new URL(url); return u.protocol === "http:" || u.protocol === "https:"; } catch { return false; }
  }
  function letterFor(site) {
    const source = site.name || hostOf(site.url) || "?";
    return source.trim().slice(0, 1).toUpperCase();
  }
  function faviconUrlFor(host) {
    if (!host) return "";
    if (apiAvailable()) return `${apiUrl("/api/proxy/favicon")}?domain=${encodeURIComponent(host)}`;
    return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`;
  }

  function siteIconMarkup(site) {
    if (site.emoji) return `<span class="site__emoji">${esc(site.emoji)}</span>`;
    if (site.icon && /^[a-z0-9-]+$/i.test(site.icon)) return `<img src="assets/icons/${esc(site.icon)}.svg" alt="" draggable="false" />`;
    const letter = `<span class="site__letter">${esc(letterFor(site))}</span>`;
    if (site.favicon) {
      const favSrc = resolveMediaUrl(site.favicon);
      return `${letter}<img class="site__favicon" src="${esc(favSrc)}" alt="" loading="lazy" referrerpolicy="no-referrer" draggable="false" />`;
    }
    return letter;
  }
  function isHexColor(value) {
    return typeof value === "string" && /^#[0-9a-f]{3,8}$/i.test(value);
  }
  function siteMarkup(site, opts = {}) {
    const g = isHexColor(site.g1) && isHexColor(site.g2) ? [site.g1, site.g2] : gradientFor(site.name || site.url);
    const remove = opts.editing
      ? `<span class="site__remove" data-remove="${esc(site.id)}" role="button" tabindex="0" aria-label="删除 ${esc(site.name)}">${icon("x")}</span>`
      : "";
    return `<button class="site" type="button" data-site="${esc(site.id)}" aria-label="打开 ${esc(site.name)}" title="${esc(site.url)}">
      <span class="site__icon" style="--g1:${g[0]};--g2:${g[1]}">${siteIconMarkup(site)}${remove}</span>
      <span class="site__name">${esc(site.name)}</span>
    </button>`;
  }
  const addTile = (panel = false) => `<button class="site site--add" type="button" data-add-site ${panel ? 'data-panel-add="1"' : ""} aria-label="添加网站">
    <span class="site__icon">${icon("plus")}</span><span class="site__name">添加网站</span>
  </button>`;

  function appIconMarkup(site) {
    if (site.emoji) return `<span class="app-tile__emoji">${esc(site.emoji)}</span>`;
    if (site.icon && /^[a-z0-9-]+$/i.test(site.icon)) {
      return `<img src="assets/icons/${esc(site.icon)}.svg" alt="" draggable="false" />`;
    }
    const letter = `<span class="app-tile__letter">${esc(letterFor(site))}</span>`;
    if (site.favicon) {
      const favSrc = resolveMediaUrl(site.favicon);
      return `${letter}<img class="app-tile__favicon" src="${esc(favSrc)}" alt="" loading="lazy" referrerpolicy="no-referrer" draggable="false" />`;
    }
    return letter;
  }

  function appTileMarkup(site, opts = {}) {
    const g = isHexColor(site.g1) && isHexColor(site.g2) ? [site.g1, site.g2] : gradientFor(site.name || site.url);
    return `<button class="app-tile" type="button" draggable="true" data-site="${esc(site.id)}" data-name="${esc(site.name)}" style="--g1:${g[0]};--g2:${g[1]}" aria-label="打开 ${esc(site.name)}" title="${esc(site.name)} · ${esc(site.url)}">
      <span class="app-tile__face">
        <span class="app-tile__glow" aria-hidden="true"></span>
        <span class="app-tile__icon">${appIconMarkup(site)}</span>
      </span>
      ${opts.showLabel ? `<span class="app-tile__label">${esc(site.name)}</span>` : ""}
    </button>`;
  }

  let pointerDockTile = null;
  let keyboardDockTile = null;
  let activeDockTile = null;

  function resetDockTile(tile) {
    if (!tile) return;
    tile.classList.remove("is-tracking");
    const icon = tile.querySelector(".app-tile__icon");
    const glow = tile.querySelector(".app-tile__glow");
    if (icon) icon.style.transform = "";
    if (glow) glow.style.transform = "";
  }

  function updateDockFocus() {
    const next = keyboardDockTile || pointerDockTile;
    if (activeDockTile && activeDockTile !== next) {
      activeDockTile.classList.remove("is-focused");
      resetDockTile(activeDockTile);
    }
    activeDockTile = next;
    if (next) {
      next.classList.add("is-focused");
    }
  }

  function hideDockCaption() {
    pointerDockTile = null;
    keyboardDockTile = null;
    if (activeDockTile) {
      activeDockTile.classList.remove("is-focused");
      resetDockTile(activeDockTile);
    }
    activeDockTile = null;
  }

  function bindDockFocus() {
    const track = $("#appDockTrack");
    if (!track) return;
    track.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const tile = e.target.closest(".app-tile");
      if (!tile) return;
      if (e.relatedTarget && tile.contains(e.relatedTarget)) return;
      pointerDockTile = tile;
      resetDockTile(tile);
      updateDockFocus();
    });
    track.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const tile = e.target.closest(".app-tile");
      if (!tile || pointerDockTile !== tile) return;
      const r = tile.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = (e.clientX - r.left) / r.width - .5;
      const py = (e.clientY - r.top) / r.height - .5;
      // Write the transform on the moving elements themselves — setting custom
      // properties on the tile would recalc styles for its whole subtree.
      const icon = tile.querySelector(".app-tile__icon");
      const glow = tile.querySelector(".app-tile__glow");
      tile.classList.add("is-tracking");
      if (icon) icon.style.transform = `translate3d(${(px * 6).toFixed(2)}px, ${(py * 5).toFixed(2)}px, 0) scale(1.05)`;
      if (glow) glow.style.transform = `translate3d(${(px * -12).toFixed(2)}px, ${(py * -8).toFixed(2)}px, 0) scale(1.1)`;
    }, { passive: true });
    track.addEventListener("pointerout", (e) => {
      if (e.pointerType === "touch") return;
      const tile = e.target.closest(".app-tile");
      if (!tile) return;
      if (e.relatedTarget && tile.contains(e.relatedTarget)) return;
      if (pointerDockTile === tile) pointerDockTile = null;
      resetDockTile(tile);
      updateDockFocus();
    });
    track.addEventListener("pointerleave", () => {
      pointerDockTile = null;
      updateDockFocus();
    });
    track.addEventListener("focusin", (e) => {
      const tile = e.target.closest(".app-tile");
      if (!tile) return;
      keyboardDockTile = tile;
      updateDockFocus();
      
    });
    track.addEventListener("focusout", (e) => {
      const tile = e.target.closest(".app-tile");
      if (!tile) return;
      if (keyboardDockTile === tile) keyboardDockTile = null;
      updateDockFocus();
    });
    track.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const tiles = $$(".app-tile", track);
      const index = tiles.indexOf(document.activeElement);
      if (index < 0) return;
      e.preventDefault();
      const next = tiles[Math.min(tiles.length - 1, Math.max(0, index + (e.key === "ArrowRight" ? 1 : -1)))];
      next?.focus();
      next?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
  }

  let dockWheelRaf = null;
  let dockWheelTarget = 0;

  function cancelDockWheelAnim() {
    if (dockWheelRaf) {
      cancelAnimationFrame(dockWheelRaf);
      dockWheelRaf = null;
    }
  }

  function updateDockScrollState() {
    const dock = $("#appdock");
    const track = $("#appDockTrack");
    const hint = $("#scrollToAppsBtn");
    if (!dock || !track) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const overflowing = maxScroll > 2;
    dock.classList.toggle("is-overflowing", overflowing);
    dock.classList.toggle("can-scroll-left", overflowing && track.scrollLeft > 4);
    dock.classList.toggle("can-scroll-right", overflowing && track.scrollLeft < maxScroll - 4);
    if (hint) {
      hint.classList.toggle("has-carousel", overflowing);
      hint.setAttribute("aria-label", overflowing ? "向下查看全部应用，或在 Dock 处滚轮左右查看更多" : "向下查看全部应用");
    }
  }

  function bindDockScroll() {
    const dock = $("#appdock");
    const track = $("#appDockTrack");
    if (!dock || !track) return;
    track.addEventListener("scroll", updateDockScrollState, { passive: true });
    dock.addEventListener("wheel", (e) => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 2) return;
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
        e.preventDefault();
        e.stopPropagation();
        const rawDelta = e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * track.clientWidth * 0.8
            : e.deltaY;
        if (!rawDelta) return;
        // Trackpad fine gestures stay 1:1; discrete mouse wheel notches glide smoothly.
        if (Math.abs(rawDelta) < 40) {
          cancelDockWheelAnim();
          track.scrollLeft = Math.min(maxScroll, Math.max(0, track.scrollLeft + rawDelta));
          updateDockScrollState();
          return;
        }
        const base = dockWheelRaf ? dockWheelTarget : track.scrollLeft;
        dockWheelTarget = Math.min(maxScroll, Math.max(0, base + rawDelta * 1.15));
        if (!dockWheelRaf) {
          const step = () => {
            const diff = dockWheelTarget - track.scrollLeft;
            if (Math.abs(diff) < 0.75) {
              track.scrollLeft = dockWheelTarget;
              dockWheelRaf = null;
              updateDockScrollState();
              return;
            }
            track.scrollLeft += diff * 0.24;
            updateDockScrollState();
            dockWheelRaf = requestAnimationFrame(step);
          };
          dockWheelRaf = requestAnimationFrame(step);
        }
      } else {
        cancelDockWheelAnim();
        e.stopPropagation();
      }
    }, { passive: false });
  }

  function syncLoadedFavicons(root) {
    if (!root) return;
    $$(".app-tile__favicon, .site__favicon", root).forEach((img) => {
      if (img.complete && img.naturalWidth > 0) {
        img.parentElement?.classList.add("has-favicon");
      }
    });
  }

  function renderAppDock(opts = {}) {
    const track = $("#appDockTrack");
    if (!track) return;
    const prevScroll = track.scrollLeft;
    cancelDockWheelAnim();
    hideDockCaption();
    const shown = homeList()
      .map((id) => state.sites.find((site) => site.id === id))
      .filter(Boolean);
    if (shown.length) {
      track.innerHTML = shown.map((site) => appTileMarkup(site)).join("");
      syncLoadedFavicons(track);
    } else {
      track.innerHTML = `<button class="app-tile app-tile--dock-add" type="button" data-add-site aria-label="添加常用网站" title="添加常用网站">
        <span class="app-tile__face"><span class="app-tile__icon">${icon("plus")}</span></span>
      </button>`;
    }
    requestAnimationFrame(() => {
      if (opts.scrollToEnd) {
        const target = Math.max(0, track.scrollWidth - track.clientWidth);
        track.scrollTo({ left: target, behavior: "smooth" });
      } else if (prevScroll > 0) {
        track.scrollLeft = Math.min(prevScroll, Math.max(0, track.scrollWidth - track.clientWidth));
      }
      syncDockMetrics();
    });
  }

  function syncDockMetrics() {
    const dock = $("#appdock");
    const root = document.documentElement;
    if (!dock || !root) return;
    const h = dock.offsetHeight;
    root.style.setProperty("--dock-real-h", `${h}px`);
    root.style.setProperty("--sheet-gap", `calc(${h}px + var(--dock-bottom) + 18px)`);
    updateDockScrollState();
  }

  function homeList() {
    return state.homeSites;
  }

  function isHomeSite(id) {
    return homeList().includes(id);
  }

  function setHomeSite(id, pinned) {
    let home = [...homeList()];
    if (pinned) {
      if (!home.includes(id)) home.push(id);
    } else {
      home = home.filter((x) => x !== id);
    }
    state.homeSites = home;
    saveState();
    renderAppDock({ scrollToEnd: pinned });
    renderAppsView();
    if (activeTab === "settings") renderSettingsPanel();
  }

  function toggleHomeSite(id) {
    setHomeSite(id, !isHomeSite(id));
  }

  /* ---------------------------------------------------------------
     Negative layer — all-apps grid (lower page in the same scroll flow)
     --------------------------------------------------------------- */
  let appsFilterQuery = "";

  function renderAppsView() {
    const grid = $("#appsGrid");
    if (!grid) return;
    const q = appsFilterQuery.trim().toLowerCase();
    const list = q
      ? state.sites.filter((site) =>
          String(site.name || "").toLowerCase().includes(q) ||
          String(site.url || "").toLowerCase().includes(q) ||
          hostOf(site.url).toLowerCase().includes(q)
        )
      : state.sites;
    if (!list.length) {
      grid.innerHTML = `<div class="apps-empty">未找到与「${esc(appsFilterQuery.trim())}」匹配的应用</div>`;
    } else {
      grid.innerHTML = list.map((site) => appTileMarkup(site, { showLabel: true })).join("");
      syncLoadedFavicons(grid);
    }
    const sub = $("#appsSub");
    if (sub) {
      sub.textContent = q
        ? `筛选出 ${list.length} / 共 ${state.sites.length} 个快捷图标`
        : `共 ${state.sites.length} 个快捷图标 · 点击打开 · 右键更多操作`;
    }
    const clearBtn = $("#appsFilterClear");
    if (clearBtn) clearBtn.hidden = !q;
  }

  function scrollToHome() {
    const scroller = $("#pageScroll");
    if (scroller) scroller.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollToApps() {
    const scroller = $("#pageScroll");
    const apps = $("#appsView");
    if (scroller && apps) scroller.scrollTo({ top: apps.offsetTop, behavior: "smooth" });
  }

  let contextTargetId = null;

  async function copyText(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function nextWallpaper() {
    if (!WALLPAPERS.length) return;
    const idx = WALLPAPERS.findIndex((w) => w.id === state.wallpaperId);
    const next = WALLPAPERS[(idx + 1) % WALLPAPERS.length];
    if (!next) return;
    state.autoWallpaper = false;
    applyWallpaper(next.id);
    showToast(`已切换壁纸：${next.name}`);
  }

  function positionAndOpenContextMenu(menu, x, y) {
    const pad = 10;
    const w = menu.offsetWidth || 212;
    const h = menu.offsetHeight || 220;
    const flipX = x + w + pad > innerWidth;
    const flipY = y + h + pad > innerHeight;
    const left = Math.min(innerWidth - w - pad, Math.max(pad, flipX ? x - w : x));
    const top = Math.min(innerHeight - h - pad, Math.max(pad, flipY ? y - h : y));
    menu.style.transformOrigin = `${flipY ? "bottom" : "top"} ${flipX ? "right" : "left"}`;
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
  }

  function openContextMenu(id, x, y) {
    const menu = $("#contextMenu");
    if (!menu) return;
    const site = state.sites.find((s) => s.id === id);
    if (!site) return;
    contextTargetId = id;
    const pinned = isHomeSite(id);
    const host = hostOf(site.url);
    menu.innerHTML = `
      <div class="context-menu__header">
        <span class="context-menu__header-title">${esc(site.name)}</span>
        ${host ? `<span class="context-menu__header-meta">${esc(host)}</span>` : ""}
      </div>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="open-new">${icon("arrow-up-right")}<span>新标签页打开</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="toggle">${icon(pinned ? "x" : "plus")}<span>${pinned ? "从首页 Dock 移除" : "固定到首页 Dock"}</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="edit">${icon("edit")}<span>编辑网站</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="copy-url">${icon("copy")}<span>复制网站链接</span></button>
      <div class="context-menu__sep" role="separator"></div>
      <button class="context-menu__item context-menu__item--danger" type="button" role="menuitem" data-cm="delete">${icon("trash")}<span>删除网站</span></button>`;
    positionAndOpenContextMenu(menu, x, y);
  }

  function openDesktopContextMenu(x, y) {
    const menu = $("#contextMenu");
    if (!menu) return;
    contextTargetId = null;
    const inAppsLayer = ($("#pageScroll")?.scrollTop || 0) > 80;
    const isFs = Boolean(document.fullscreenElement);
    const isMac = /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || "");
    const searchKbd = isMac ? "⌘K" : "Ctrl K";
    const loggedIn = Boolean(authSession?.token && authSession?.user);
    const currentWall = WALLPAPERS.find((w) => w.id === state.wallpaperId);
    const wallMeta = state.wallpaperId === "bing"
      ? "Bing 每日 4K"
      : state.wallpaperId === "custom"
        ? "自定义壁纸"
        : state.wallpaperId === "online"
          ? (state.onlineWallpaperName || "在线高清壁纸")
          : (currentWall?.name || "轻标签页");
    menu.innerHTML = `
      <div class="context-menu__header">
        <span class="context-menu__header-title">QingTab · 轻标签页</span>
        <span class="context-menu__header-meta">${esc(wallMeta)}</span>
      </div>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="add-site">${icon("plus")}<span>添加网站</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="next-wall">${icon("sparkle")}<span>切换下一张壁纸</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="bing-wall">${icon("globe")}<span>每日必应壁纸</span></button>
      <div class="context-menu__sep" role="separator"></div>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="toggle-apps">${icon(inAppsLayer ? "home" : "grid")}<span>${inAppsLayer ? "返回首页桌面" : "查看全部应用"}</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="focus-search">${icon("search")}<span>快捷搜索</span><kbd class="context-menu__kbd">${searchKbd}</kbd></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="fullscreen">${icon("expand")}<span>${isFs ? "退出全屏" : "进入全屏"}</span></button>
      <div class="context-menu__sep" role="separator"></div>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="panel-wallpaper">${icon("photo")}<span>壁纸库</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="panel-settings">${icon("gear")}<span>偏好设置</span></button>
      <button class="context-menu__item" type="button" role="menuitem" data-cm="panel-account">${icon("user")}<span>账号与云同步</span>${loggedIn ? `<i class="context-menu__dot" aria-hidden="true"></i>` : ""}</button>`;
    positionAndOpenContextMenu(menu, x, y);
  }

  function closeContextMenu() {
    const menu = $("#contextMenu");
    if (!menu) return;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    contextTargetId = null;
  }

  function removeSite(id) {
    const site = state.sites.find((item) => item.id === id);
    if (!site) return;
    state.sites = state.sites.filter((item) => item.id !== id);
    state.homeSites = state.homeSites.filter((x) => x !== id);
    saveState();
    renderAppDock();
    renderAppsView();
    if (activeTab === "sites") renderSitesPanel();
    if (activeTab === "control") renderControlPanel();
    showToast(`已删除 ${site.name}`);
  }

  function openSite(id, overrideNewTab = false) {
    const site = state.sites.find((item) => item.id === id);
    if (!site || !safeSiteUrl(site.url)) return;
    if (editing) return;
    const siteHost = hostOf(site.url);
    const siteLabel = site.name
      ? (siteHost ? `${site.name} (${siteHost})` : site.name)
      : (siteHost || site.id);
    sendEvent("site_open", siteLabel);
    const shouldNewTab = overrideNewTab || state.openInNewTab;
    if (shouldNewTab) window.open(site.url, "_blank", "noopener,noreferrer");
    else window.location.href = site.url;
  }

  /* ---------------------------------------------------------------
     Panels
     --------------------------------------------------------------- */
  const PANEL_META = {
    control: { eyebrow: "QingTab", title: "控制中心" },
    account: { eyebrow: "Account", title: "账号与云同步" },
    sites: { eyebrow: "Library", title: "常用网站" },
    wallpaper: { eyebrow: "Appearance", title: "壁纸" },
    weather: { eyebrow: "Weather", title: "天气" },
    settings: { eyebrow: "Preferences", title: "设置" }
  };

  let panelCloseTimer = null;

  function setDock(tab) {
    const btn = $("#controlBtn");
    if (btn) btn.classList.toggle("is-active", tab !== "home" && tab !== "weather");
    const wx = $("#weatherCard");
    if (wx) wx.classList.toggle("is-active", tab === "weather");
  }

  function openPanel(tab, opts = {}) {
    if (tab === "home") { closePanel(); return; }
    if (!PANEL_META[tab]) return;
    if (panelCloseTimer) {
      clearTimeout(panelCloseTimer);
      panelCloseTimer = null;
    }
    if (tab === "sites" && typeof opts.editing === "boolean") editing = opts.editing;
    if (tab !== "sites") editing = false;
    activeTab = tab;
    hideDockCaption();
    document.body.classList.remove("panel-control", "panel-account", "panel-admin", "panel-sites", "panel-wallpaper", "panel-weather", "panel-settings", "panel-closing");
    document.body.classList.add("panel-open", `panel-${tab}`);
    const sheet = $("#sheet");
    sheet.classList.add("is-open");
    sheet.setAttribute("aria-hidden", "false");
    const backBtn = $("#sheetBack");
    if (backBtn) backBtn.hidden = tab === "control";
    $("#sheetEyebrow").textContent = PANEL_META[tab].eyebrow;
    $("#sheetTitle").textContent = PANEL_META[tab].title;
    $("#sheetSubtitle").textContent = tab === "sites" ? "点击图标打开网站，编辑模式下可以删除或添加" : "";
    setDock(tab);
    renderPanel(tab);
    if (tab === "weather" && !weatherData) fetchWeather();
  }

  function closePanel() {
    if (!document.body.classList.contains("panel-open")) return;
    activeTab = "home";
    editing = false;
    document.body.classList.remove("panel-open");
    const sheet = $("#sheet");
    sheet.classList.remove("is-open");
    sheet.setAttribute("aria-hidden", "true");
    setDock("home");
    if (panelCloseTimer) clearTimeout(panelCloseTimer);
    panelCloseTimer = setTimeout(() => {
      panelCloseTimer = null;
      if (!document.body.classList.contains("panel-open")) {
        document.body.classList.remove("panel-control", "panel-account", "panel-admin", "panel-sites", "panel-wallpaper", "panel-weather", "panel-settings", "panel-closing");
      }
    }, 240);
  }

  function renderPanel(tab) {
    if (tab === "control") return renderControlPanel();
    if (tab === "account") return renderAccountPanel();
    if (tab === "sites") return renderSitesPanel();
    if (tab === "wallpaper") return renderWallpaperPanel();
    if (tab === "weather") return renderWeatherPanel();
    if (tab === "settings") return renderSettingsPanel();
  }

  /* ---------------------------------------------------------------
     Remote Managed Config, Announcement & Real Cloud Sync
     --------------------------------------------------------------- */
  function saveAuthSession() {
    writeJSON(KEY_AUTH, authSession);
  }

  function applyCloudStatePayload(cloudState) {
    if (!cloudState || typeof cloudState !== "object") return;
    const next = { ...DEFAULT_STATE, ...state, ...cloudState };
    if (Array.isArray(cloudState.sites) && cloudState.sites.length) {
      next.sites = cloudState.sites.filter((s) => s && s.name && s.url && safeSiteUrl(s.url));
    }
    if (Array.isArray(cloudState.homeSites) && cloudState.homeSites.length) {
      next.homeSites = cloudState.homeSites;
    }
    state = next;
    saveState({ skipCloud: true });
    updateProfile();
    updateClock();
    updateEngineUI();
    applyWallpaperFilters();
    applyGlass();
    transitionWallpaper(wallpaperUrl(), true);
    renderAppDock();
    renderAppsView();
    renderWeather();
    fetchWeather();
    autoDetectCityIfNeeded();
  }

  async function pushCloudSync(silent = false, force = false) {
    if (!authSession?.token || !apiAvailable()) return false;
    try {
      const payload = { ...state, customWallpaper: undefined, _isFreshVisitor: undefined };
      const res = await fetch(apiUrl("/api/user/sync"), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authSession.token}`
        },
        body: JSON.stringify({
          state: payload,
          baseUpdatedAt: authSession.lastSyncAt || 0,
          force: Boolean(force)
        })
      });
      if (res.status === 401) {
        authSession = { token: "", user: null, lastSyncAt: 0 };
        saveAuthSession();
        if (!silent) showToast("登录已过期，请重新登录", "error");
        return false;
      }
      if (res.status === 409) {
        const conflictData = await res.json().catch(() => ({}));
        if (silent) {
          showToast("检测到其他设备有更新的配置，请在账号中心选择同步方式");
          return false;
        }
        const overwrite = confirm("检测到其他设备已上传更新的配置。\n\n点击「确定」用当前设备配置覆盖云端；\n点击「取消」拉取云端最新配置到本机。");
        if (overwrite) {
          return pushCloudSync(false, true);
        }
        if (conflictData.state) {
          authSession.lastSyncAt = conflictData.updatedAt || Date.now();
          saveAuthSession();
          applyCloudStatePayload(conflictData.state);
          showToast("已恢复云端最新配置");
        }
        return false;
      }
      if (!res.ok) throw new Error("sync failed");
      const data = await res.json();
      authSession.lastSyncAt = data.updatedAt || Date.now();
      if (state.name && authSession.user) authSession.user.nickname = state.name;
      saveAuthSession();
      if (!silent) showToast("已同步到云端");
      return true;
    } catch {
      if (!silent) showToast("云端同步失败，请检查服务端连接", "error");
      return false;
    }
  }

  async function pullCloudSync(silent = true) {
    if (!authSession?.token || !apiAvailable()) return;
    try {
      const res = await fetch(apiUrl("/api/user/me"), {
        headers: { Authorization: `Bearer ${authSession.token}` }
      });
      if (res.status === 401) {
        authSession = { token: "", user: null, lastSyncAt: 0 };
        saveAuthSession();
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      if (data.user) authSession.user = data.user;
      if (data.state && (!silent || (data.updatedAt && data.updatedAt > (authSession.lastSyncAt || 0)))) {
        authSession.lastSyncAt = data.updatedAt || Date.now();
        saveAuthSession();
        applyCloudStatePayload(data.state);
        if (!silent) showToast("已从云端恢复配置");
      } else {
        saveAuthSession();
      }
    } catch {}
  }

  function renderAnnouncement() {
    const banner = $("#noticeBanner");
    const linkEl = $("#noticeText");
    if (!banner || !linkEl) return;
    if (
      !activeAnnouncement ||
      !activeAnnouncement.enabled ||
      !activeAnnouncement.text ||
      state.dismissedNoticeId === activeAnnouncement.id
    ) {
      banner.hidden = true;
      return;
    }
    linkEl.textContent = activeAnnouncement.text;
    if (activeAnnouncement.link && safeSiteUrl(activeAnnouncement.link)) {
      linkEl.href = activeAnnouncement.link;
      linkEl.style.pointerEvents = "auto";
    } else {
      linkEl.removeAttribute("href");
      linkEl.style.pointerEvents = "none";
    }
    banner.hidden = false;
  }

  async function fetchBootstrapConfig() {
    if (!apiAvailable()) return;
    try {
      const res = await fetch(apiUrl("/api/public/bootstrap"), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.wallpapers) && data.wallpapers.length) {
        WALLPAPERS = data.wallpapers.map((w) => ({
          id: w.id,
          name: w.name,
          en: w.en || "WALLPAPER",
          file: w.file,
          thumb: w.thumb || w.file
        }));
        if (activeTab === "wallpaper") renderWallpaperPanel();
      }
      const wasFresh = Boolean(state._isFreshVisitor);
      if (data.defaultWallpaper && typeof data.defaultWallpaper === "object") {
        siteDefaultWallpaper = data.defaultWallpaper;
        applySiteDefaultWallpaper(data.defaultWallpaper, { wasFresh });
      }
      if (Array.isArray(data.presetSites) && data.presetSites.length) {
        if (state._isFreshVisitor) {
          state.sites = data.presetSites.map((s) => ({ ...s }));
          const dockIds = data.presetSites.filter((s) => s.inDock).map((s) => s.id);
          state.homeSites = dockIds.length ? dockIds : state.sites.map((s) => s.id);
          state.seenOfficialIds = data.presetSites.map((s) => s.id);
          state._isFreshVisitor = false;
          saveState({ skipCloud: true });
          renderAppDock();
          renderAppsView();
        } else {
          let changed = false;
          const seen = new Set(state.seenOfficialIds || []);
          for (const s of data.presetSites) {
            const existing = state.sites.find((item) => item.id === s.id);
            if (!seen.has(s.id)) {
              seen.add(s.id);
              if (!existing && !state.sites.some((item) => item.url === s.url)) {
                state.sites.push({ ...s });
                if (s.inDock && !state.homeSites.includes(s.id)) state.homeSites.push(s.id);
                changed = true;
              }
            } else if (existing && !existing._userEdited) {
              const fields = ["name", "url", "g1", "g2", "icon", "emoji", "favicon"];
              let diff = false;
              for (const k of fields) {
                const nextVal = s[k] || "";
                const prevVal = existing[k] || "";
                if (nextVal !== prevVal) { diff = true; break; }
              }
              if (diff) {
                existing.name = s.name;
                existing.url = s.url;
                existing.g1 = s.g1;
                existing.g2 = s.g2;
                delete existing.icon;
                delete existing.emoji;
                delete existing.favicon;
                if (s.icon) existing.icon = s.icon;
                if (s.emoji) existing.emoji = s.emoji;
                if (s.favicon) existing.favicon = s.favicon;
                changed = true;
              }
            }
          }
          state.seenOfficialIds = Array.from(seen);
          if (changed) {
            saveState({ skipCloud: true });
            renderAppDock();
            renderAppsView();
            if (activeTab === "sites") renderSitesPanel();
          }
        }
      }
      if (data.announcement) {
        activeAnnouncement = data.announcement;
        renderAnnouncement();
      }
      if (data.authFeatures && typeof data.authFeatures === "object") {
        applyAuthFeatures(data.authFeatures);
      }
      if (data.analytics?.baiduSiteId) {
        injectBaiduAnalytics(data.analytics.baiduSiteId);
      }
    } catch {}
  }

  let baiduAnalyticsLoadedId = "";
  function injectBaiduAnalytics(siteId) {
    const cleanId = String(siteId || "").trim().toLowerCase();
    if (!cleanId || !/^[a-f0-9]{16,64}$/.test(cleanId)) return;
    if (isExtensionEnv()) return;
    if (location.protocol !== "http:" && location.protocol !== "https:") return;
    if (baiduAnalyticsLoadedId === cleanId) return;
    baiduAnalyticsLoadedId = cleanId;
    window._hmt = window._hmt || [];
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://hm.baidu.com/hm.js?${encodeURIComponent(cleanId)}`;
    (document.head || document.documentElement).appendChild(s);
  }

  const authFeatures = { emailCodeEnabled: false };
  let authMode = "login";
  let authModeManual = false;
  let authDraftEmail = "";
  let loggedInResetByEmail = false;
  let emailCodeCooldownUntil = 0;
  let emailCodeTimer = null;
  let authConfigSyncedAt = 0;

  function applyAuthFeatures(feat) {
    const enabled = Boolean(feat?.emailCodeEnabled);
    const changed = authFeatures.emailCodeEnabled !== enabled;
    authFeatures.emailCodeEnabled = enabled;
    if (enabled && !authModeManual && authMode === "login") {
      authMode = "code";
    } else if (!enabled && (authMode === "code" || authMode === "reset")) {
      authMode = "login";
    }
    if (!enabled) loggedInResetByEmail = false;
    if (changed && activeTab === "account") {
      renderAccountPanel();
    }
  }

  async function refreshAuthFeatures() {
    if (!apiAvailable()) return;
    if (Date.now() - authConfigSyncedAt < 4000) return;
    authConfigSyncedAt = Date.now();
    try {
      const res = await fetch(apiUrl("/api/public/auth-config"), { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      applyAuthFeatures(data);
    } catch {}
  }

  function syncCodeCooldownBtn() {
    const btn = $("#sendEmailCodeBtn");
    if (!btn) {
      if (emailCodeTimer) { clearInterval(emailCodeTimer); emailCodeTimer = null; }
      return;
    }
    const left = Math.ceil((emailCodeCooldownUntil - Date.now()) / 1000);
    if (left > 0) {
      btn.disabled = true;
      btn.textContent = `${left}s 后重发`;
    } else {
      btn.disabled = false;
      btn.textContent = "获取验证码";
      if (emailCodeTimer) { clearInterval(emailCodeTimer); emailCodeTimer = null; }
    }
  }

  function startCodeCooldown(seconds = 60) {
    emailCodeCooldownUntil = Date.now() + Math.max(1, Number(seconds) || 60) * 1000;
    syncCodeCooldownBtn();
    if (emailCodeTimer) clearInterval(emailCodeTimer);
    emailCodeTimer = setInterval(syncCodeCooldownBtn, 500);
  }

  function renderAccountPanel() {
    const isExt = isExtensionEnv();
    const codeOn = Boolean(authFeatures.emailCodeEnabled);
    if (authSession?.token && authSession?.user) {
      refreshAuthFeatures();
      const syncTimeText = authSession.lastSyncAt
        ? new Date(authSession.lastSyncAt).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
        : "刚刚";
      $("#sheetSubtitle").textContent = "已开启跨设备云端备份，修改设置或图标将自动同步";
      $("#sheetActions").innerHTML = `
        <button class="btn btn--glass" type="button" data-sync-now>${icon("sync")}<span>立即同步</span></button>
      `;
      const initial = (authSession.user.nickname || authSession.user.email || "Q").slice(0, 1).toUpperCase();
      const useEmailReset = codeOn && loggedInResetByEmail;
      $("#sheetBody").innerHTML = `
        <div class="account-card">
          <span class="account-avatar" aria-hidden="true">${esc(initial)}</span>
          <div class="account-info">
            <b>${esc(state.name || authSession.user.nickname || "轻标签用户")}</b>
            <span>${esc(authSession.user.email)}</span>
            <span class="account-badge">● 云同步已连接</span>
          </div>
          <button class="btn btn--danger" type="button" id="logoutAccountBtn">退出登录</button>
        </div>
        <div class="account-sections">
          <section class="account-box">
            <h3 class="account-box__title">云端配置同步</h3>
            <div class="device-item">
              <div class="device-meta">
                <b>上传当前本机配置到云端</b>
                <span>最近同步：${esc(syncTimeText)}</span>
              </div>
              <button class="btn btn--glass" type="button" data-sync-now>${icon("upload")}<span>上传同步</span></button>
            </div>
            <div class="device-item">
              <div class="device-meta">
                <b>从云端拉取最新配置</b>
                <span>用云端保存的图标与设置覆盖本机</span>
              </div>
              <button class="btn btn--glass" type="button" id="pullCloudBtn">${icon("refresh")}<span>拉取恢复</span></button>
            </div>
            <p class="weather-note" style="margin-top:8px">提示：本地上传的原画壁纸仅保存在当前设备浏览器，不随账号跨设备同步。</p>
          </section>
          <section class="account-box">
            <div class="auth-label-row" style="margin-bottom:10px">
              <h3 class="account-box__title" style="margin:0">账号安全 · ${useEmailReset ? "邮箱验证码重置密码" : "修改密码"}</h3>
              ${codeOn ? `<button class="auth-link-btn" type="button" id="toggleLoggedResetBtn">${useEmailReset ? "改用原密码修改" : "忘记/未设密码？用邮箱验证"}</button>` : ""}
            </div>
            <form id="changePwdForm" novalidate>
              ${useEmailReset ? `
              <div class="field" style="margin-bottom:10px">
                <label for="loggedResetCode">邮箱验证码（发送至 ${esc(authSession.user.email)}）</label>
                <div class="auth-code-row">
                  <input class="input" id="loggedResetCode" type="text" inputmode="numeric" maxlength="6" placeholder="6 位数字验证码" required autocomplete="one-time-code" />
                  <button class="btn btn--glass auth-code-btn" id="sendEmailCodeBtn" type="button">获取验证码</button>
                </div>
              </div>` : `
              <div class="field" style="margin-bottom:10px">
                <label for="curPwdInput">当前密码</label>
                <input class="input" id="curPwdInput" type="password" placeholder="输入当前密码" autocomplete="current-password" required />
              </div>`}
              <div class="field" style="margin-bottom:10px">
                <label for="newPwdInput">新密码</label>
                <input class="input" id="newPwdInput" type="password" placeholder="至少 6 位新密码" autocomplete="new-password" required />
              </div>
              <div class="form-error" id="changePwdError" role="alert"></div>
              <button class="btn btn--glass" type="submit" id="changePwdBtn" style="margin-top:6px"><span>${useEmailReset ? "验证并设置新密码" : "更新密码"}</span></button>
            </form>
          </section>
        </div>
      `;
      $$("[data-sync-now]", $("#sheet")).forEach((btn) => btn.addEventListener("click", async () => {
        btn.disabled = true;
        await pushCloudSync(false);
        btn.disabled = false;
        if (activeTab === "account") renderAccountPanel();
      }));
      $("#pullCloudBtn")?.addEventListener("click", async () => {
        await pullCloudSync(false);
        if (activeTab === "account") renderAccountPanel();
      });
      $("#toggleLoggedResetBtn")?.addEventListener("click", () => {
        loggedInResetByEmail = !loggedInResetByEmail;
        renderAccountPanel();
      });
      if (useEmailReset) {
        syncCodeCooldownBtn();
        $("#sendEmailCodeBtn")?.addEventListener("click", async () => {
          const errEl = $("#changePwdError");
          const btn = $("#sendEmailCodeBtn");
          errEl.textContent = "";
          btn.disabled = true;
          btn.textContent = "发送中…";
          try {
            const res = await fetch(apiUrl("/api/auth/email-code/send"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: authSession.user.email, purpose: "reset" })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
              errEl.textContent = data.error || "验证码发送失败";
              if (data.retryAfter) startCodeCooldown(data.retryAfter);
              else { btn.disabled = false; btn.textContent = "获取验证码"; }
              return;
            }
            startCodeCooldown(data.cooldown || 60);
            showToast(`重置密码验证码已发送至 ${authSession.user.email}`);
            $("#loggedResetCode")?.focus();
          } catch {
            errEl.textContent = "无法连接服务端，请稍后重试";
            btn.disabled = false;
            btn.textContent = "获取验证码";
          }
        });
      }
      $("#changePwdForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errEl = $("#changePwdError");
        const newPwd = $("#newPwdInput").value;
        errEl.textContent = "";
        if (newPwd.length < 6) { errEl.textContent = "新密码至少需要 6 位字符"; return; }
        const btn = $("#changePwdBtn");
        btn.disabled = true;
        try {
          let res;
          if (useEmailReset) {
            const code = $("#loggedResetCode")?.value.trim() || "";
            if (!/^\d{6}$/.test(code)) {
              errEl.textContent = "请输入 6 位数字验证码";
              btn.disabled = false;
              return;
            }
            res = await fetch(apiUrl("/api/auth/reset-password"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ email: authSession.user.email, code, newPassword: newPwd })
            });
          } else {
            const curPwd = $("#curPwdInput").value;
            if (!curPwd) { errEl.textContent = "请输入当前密码"; btn.disabled = false; return; }
            res = await fetch(apiUrl("/api/auth/change-password"), {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${authSession.token}`
              },
              body: JSON.stringify({ currentPassword: curPwd, newPassword: newPwd })
            });
          }
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            errEl.textContent = data.error || "修改密码失败";
            btn.disabled = false;
            return;
          }
          if (data.token) {
            authSession.token = data.token;
            saveAuthSession();
          }
          loggedInResetByEmail = false;
          showToast("密码已更新");
          renderAccountPanel();
        } catch {
          errEl.textContent = "无法连接服务端，请稍后重试";
        } finally {
          btn.disabled = false;
        }
      });
      $("#logoutAccountBtn")?.addEventListener("click", () => {
        authSession = { token: "", user: null, lastSyncAt: 0 };
        loggedInResetByEmail = false;
        saveAuthSession();
        showToast("已退出登录，本机数据仍保留");
        renderAccountPanel();
      });
      return;
    }

    refreshAuthFeatures();
    if (!codeOn && (authMode === "code" || authMode === "reset")) authMode = "login";
    const needCodeInput = codeOn && (authMode === "code" || authMode === "register" || authMode === "reset");
    const otpPurpose = authMode === "register" ? "register" : (authMode === "reset" ? "reset" : "login");

    $("#sheetSubtitle").textContent = "无需登录即可使用全部功能；登录账号可跨设备云端同步";
    $("#sheetActions").innerHTML = "";
    $("#sheetBody").innerHTML = `
      <div class="account-box" style="margin-bottom:14px">
        ${authMode === "reset" ? `
        <div class="auth-reset-head">
          <b>找回 / 重置密码</b>
          <button class="auth-link-btn" type="button" data-auth-mode="login">← 返回登录</button>
        </div>` : `
        <div class="auth-tabs">
          ${codeOn ? `<button class="auth-tab ${authMode === "code" ? "is-active" : ""}" type="button" data-auth-mode="code">验证码登录</button>` : ""}
          <button class="auth-tab ${authMode === "login" ? "is-active" : ""}" type="button" data-auth-mode="login">${codeOn ? "密码登录" : "登录账号"}</button>
          <button class="auth-tab ${authMode === "register" ? "is-active" : ""}" type="button" data-auth-mode="register">注册新账号</button>
        </div>`}
        <form id="userAuthForm" novalidate>
          ${authMode === "register" ? `
          <div class="field">
            <label for="authNick">昵称（可选，用于首页问候）</label>
            <input class="input" id="authNick" type="text" maxlength="24" value="${esc(state.name)}" placeholder="例如：阿泽" autocomplete="nickname" />
          </div>` : ""}
          <div class="field">
            <label for="authEmail">邮箱</label>
            <input class="input" id="authEmail" type="email" value="${esc(authDraftEmail)}" placeholder="you@example.com" required autocomplete="email" />
          </div>
          ${needCodeInput ? `
          <div class="field">
            <label for="authCode">${authMode === "register" ? "邮箱验证码（必填）" : "邮箱验证码"}</label>
            <div class="auth-code-row">
              <input class="input" id="authCode" type="text" inputmode="numeric" maxlength="6" placeholder="6 位数字验证码" required autocomplete="one-time-code" />
              <button class="btn btn--glass auth-code-btn" id="sendEmailCodeBtn" type="button">获取验证码</button>
            </div>
          </div>` : ""}
          ${authMode === "code" ? `<p class="auth-tip">未注册的邮箱验证通过后将自动创建账号并同步当前配置。</p>` : ""}
          ${authMode === "login" || authMode === "register" ? `
          <div class="field">
            <div class="auth-label-row">
              <label for="authPass">${authMode === "register" ? "设置密码（至少 6 位）" : "密码（至少 6 位）"}</label>
              ${authMode === "login" && codeOn ? `<button class="auth-link-btn" type="button" data-auth-mode="reset">忘记密码？</button>` : ""}
            </div>
            <input class="input" id="authPass" type="password" placeholder="••••••••" required autocomplete="${authMode === "login" ? "current-password" : "new-password"}" />
          </div>` : ""}
          ${authMode === "reset" ? `
          <div class="field">
            <label for="authNewPass">新密码（至少 6 位）</label>
            <input class="input" id="authNewPass" type="password" placeholder="输入新的登录密码" required autocomplete="new-password" />
          </div>
          <div class="field">
            <label for="authConfirmPass">确认新密码</label>
            <input class="input" id="authConfirmPass" type="password" placeholder="再次输入新密码" required autocomplete="new-password" />
          </div>` : ""}
          ${isExt || location.protocol === "file:" ? `
          <div class="field">
            <label for="authApiBase">云同步服务器地址（留空默认连接官方服务器）</label>
            <input class="input" id="authApiBase" type="url" value="${esc(state.apiBase)}" placeholder="https://qingtab.com" />
          </div>` : ""}
          <div class="form-error" id="authError" role="alert" style="margin-bottom:8px"></div>
          <button class="btn btn--primary" id="authSubmitBtn" style="width:100%;height:38px" type="submit">${
            authMode === "code" ? "验证并登录" :
            authMode === "reset" ? "重置密码并登录" :
            authMode === "register" ? (codeOn ? "验证邮箱并注册" : "注册并备份当前配置") :
            "登录并同步"
          }</button>
        </form>
      </div>
      <p class="weather-note">未登录状态下，你的所有网站、壁纸和偏好均安全保存在当前浏览器本地，也可在「设置 → 数据」中导入导出备份文件。</p>
    `;

    $("#authEmail")?.addEventListener("input", (e) => {
      authDraftEmail = e.target.value.trim();
    });

    if (needCodeInput) {
      syncCodeCooldownBtn();
      $("#sendEmailCodeBtn")?.addEventListener("click", async () => {
        const errEl = $("#authError");
        const btn = $("#sendEmailCodeBtn");
        errEl.textContent = "";
        const apiInput = $("#authApiBase");
        if (apiInput) {
          state.apiBase = apiInput.value.trim().replace(/\/+$/, "");
          saveState({ skipCloud: true });
        }
        if (!apiAvailable()) {
          errEl.textContent = "请先填写有效的云同步服务器地址（http/https）";
          return;
        }
        const email = $("#authEmail").value.trim();
        authDraftEmail = email;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errEl.textContent = "请先输入有效的邮箱地址";
          $("#authEmail")?.focus();
          return;
        }
        btn.disabled = true;
        btn.textContent = "发送中…";
        try {
          const res = await fetch(apiUrl("/api/auth/email-code/send"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, purpose: otpPurpose })
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            errEl.textContent = data.error || "验证码发送失败，请稍后重试";
            if (data.retryAfter) {
              startCodeCooldown(data.retryAfter);
            } else {
              btn.disabled = false;
              btn.textContent = "获取验证码";
            }
            return;
          }
          startCodeCooldown(data.cooldown || 60);
          const label = otpPurpose === "register" ? "注册验证码" : (otpPurpose === "reset" ? "重置密码验证码" : "登录验证码");
          showToast(`${label}已发送至 ${email}，${data.ttlMinutes || 10} 分钟内有效`);
          $("#authCode")?.focus();
        } catch {
          errEl.textContent = "无法连接到服务器，请稍后重试";
          btn.disabled = false;
          btn.textContent = "获取验证码";
        }
      });
    }

    $$("[data-auth-mode]", $("#sheetBody")).forEach((btn) => btn.addEventListener("click", () => {
      authMode = btn.dataset.authMode;
      authModeManual = true;
      renderAccountPanel();
    }));

    $("#userAuthForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("#authError");
      const submitBtn = $("#authSubmitBtn");
      errEl.textContent = "";
      const apiInput = $("#authApiBase");
      if (apiInput) {
        state.apiBase = apiInput.value.trim().replace(/\/+$/, "");
        saveState({ skipCloud: true });
      }
      if (!apiAvailable()) {
        errEl.textContent = "请先填写有效的云同步服务器地址（http/https）";
        return;
      }
      const email = $("#authEmail").value.trim();
      authDraftEmail = email;
      const nickname = $("#authNick")?.value.trim() || state.name || "";
      submitBtn.disabled = true;
      try {
        let endpoint = "/api/auth/login";
        let body;
        if (authMode === "code") {
          const code = $("#authCode")?.value.trim() || "";
          if (!/^\d{6}$/.test(code)) {
            errEl.textContent = "请输入 6 位数字验证码";
            submitBtn.disabled = false;
            return;
          }
          endpoint = "/api/auth/email-code/verify";
          body = {
            email,
            code,
            nickname,
            initialState: { ...state, customWallpaper: undefined, _isFreshVisitor: undefined }
          };
        } else if (authMode === "reset") {
          const code = $("#authCode")?.value.trim() || "";
          const newPassword = $("#authNewPass")?.value || "";
          const confirmPassword = $("#authConfirmPass")?.value || "";
          if (!/^\d{6}$/.test(code)) {
            errEl.textContent = "请输入 6 位数字验证码";
            submitBtn.disabled = false;
            return;
          }
          if (newPassword.length < 6) {
            errEl.textContent = "新密码长度至少 6 位";
            submitBtn.disabled = false;
            return;
          }
          if (newPassword !== confirmPassword) {
            errEl.textContent = "两次输入的新密码不一致";
            submitBtn.disabled = false;
            return;
          }
          endpoint = "/api/auth/reset-password";
          body = { email, code, newPassword };
        } else if (authMode === "register") {
          const password = $("#authPass").value;
          const code = codeOn ? ($("#authCode")?.value.trim() || "") : "";
          if (codeOn && !/^\d{6}$/.test(code)) {
            errEl.textContent = "请先获取并输入 6 位邮箱验证码";
            submitBtn.disabled = false;
            return;
          }
          endpoint = "/api/auth/register";
          body = {
            email,
            password,
            ...(codeOn ? { code } : {}),
            nickname,
            initialState: { ...state, customWallpaper: undefined, _isFreshVisitor: undefined }
          };
        } else {
          const password = $("#authPass").value;
          endpoint = "/api/auth/login";
          body = { email, password };
        }
        const res = await fetch(apiUrl(endpoint), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          errEl.textContent = data.error || "请求失败，请重试";
          submitBtn.disabled = false;
          return;
        }
        authSession = { token: data.token, user: data.user, lastSyncAt: data.updatedAt || Date.now() };
        saveAuthSession();
        if (data.state) {
          applyCloudStatePayload(data.state);
        } else {
          if (!state.name && data.user?.nickname) {
            state.name = data.user.nickname;
            updateProfile();
            updateClock();
          }
          await pushCloudSync(true);
        }
        const msg = authMode === "code"
          ? (data.isNew ? "验证成功，已自动注册并备份配置" : "验证码登录成功，已同步云端配置")
          : authMode === "reset"
            ? "密码已重置，并自动登录同步"
            : (authMode === "login" ? "登录成功，已同步云端配置" : "注册成功，当前配置已备份到云端");
        showToast(msg);
        renderAccountPanel();
      } catch {
        errEl.textContent = "无法连接到服务器，请确认服务端已启动";
        submitBtn.disabled = false;
      }
    });
  }

  /* ---------------------------------------------------------------
     Control center
     --------------------------------------------------------------- */
  function renderControlPanel() {
    $("#sheetSubtitle").textContent = "天气、壁纸、网站与设置，一个入口";
    $("#sheetActions").innerHTML = "";
    const temp = weatherData?.current ? tempValue(weatherData.current.temperature_2m) : "--°";
    const loggedIn = Boolean(authSession?.token && authSession?.user);
    const displayTitle = loggedIn
      ? (state.name || authSession.user.nickname || authSession.user.email)
      : (state.name || "QingTab · 轻标签页");
    const displaySub = loggedIn
      ? `${authSession.user.email} · 云端同步已开启`
      : "本地模式 · 登录可跨设备云端同步";
    const avatarMarkup = loggedIn
      ? `<span class="cc-avatar" aria-hidden="true">${esc((displayTitle || "Q").slice(0, 1).toUpperCase())}</span>`
      : `<span class="cc-avatar cc-avatar--brand" aria-hidden="true"><img src="assets/icons/favicon.svg" alt="" /></span>`;
    $("#sheetBody").innerHTML = `
      <div class="cc-profile">
        ${avatarMarkup}
        <div class="cc-profile__copy"><b>${esc(displayTitle)}</b><small>${esc(displaySub)}</small></div>
        <button class="btn btn--glass" type="button" data-open-panel="account">${loggedIn ? "云同步" : "登录 / 同步"}</button>
      </div>
      <div class="cc-grid">
        <button class="cc-tile" type="button" data-open-panel="weather"><span class="cc-tile__icon">${icon("sun")}</span><b>天气</b><small>${esc(cityName())} · ${temp}</small></button>
        <button class="cc-tile" type="button" data-open-panel="wallpaper"><span class="cc-tile__icon">${icon("photo")}</span><b>壁纸</b><small>${WALLPAPERS.length} 张官方壁纸</small></button>
        <button class="cc-tile" type="button" data-open-panel="sites"><span class="cc-tile__icon">${icon("grid")}</span><b>网站</b><small>${state.sites.length} 个快捷图标</small></button>
        <button class="cc-tile" type="button" data-open-panel="settings"><span class="cc-tile__icon">${icon("gear")}</span><b>设置</b><small>时钟、天气与外观</small></button>
      </div>
      <div class="cc-actions">
        <button class="btn btn--glass" type="button" data-add-site>${icon("plus")}<span>添加网站</span></button>
        <button class="btn btn--glass" type="button" data-open-panel="sites">${icon("edit")}<span>管理网站</span></button>
        <button class="btn btn--glass" type="button" data-fullscreen>${icon("expand")}<span>全屏</span></button>
      </div>`;
  }

  /* ---------------------------------------------------------------
     Sites panel
     --------------------------------------------------------------- */
  function renderSitesPanel() {
    const actions = $("#sheetActions");
    actions.innerHTML = `
      <button class="btn btn--glass" type="button" data-edit-sites aria-label="${editing ? "完成编辑" : "编辑网站"}">${icon("edit")}<span>${editing ? "完成" : "编辑"}</span></button>
      <button class="btn btn--primary" type="button" data-add-site data-panel-add="1" aria-label="添加网站">${icon("plus")}<span>添加网站</span></button>`;
    $("#sheetSubtitle").textContent = editing ? "点击图标右上角的 × 删除网站，完成后退出编辑" : "点击图标打开网站，编辑模式下可以删除或添加";
    const grid = state.sites.map((site) => siteMarkup(site, { editing })).join("");
    $("#sheetBody").innerHTML = `<div class="site-grid${editing ? " is-editing" : ""}">${grid}${addTile(true)}</div>`;
    syncLoadedFavicons($("#sheetBody"));
  }

  /* ---------------------------------------------------------------
     Wallpaper panel (China-Fast Multi-Source 4K Library:
     Builtin + Bing 4K Global Archive + Windows Spotlight + 360 4K)
     --------------------------------------------------------------- */
  const WALL_SOURCE_TABS = [
    { id: "builtin", label: "精选" },
    { id: "live", label: "动态壁纸" },
    { id: "bing-archive", label: "必应 4K" },
    { id: "spotlight", label: "微软聚焦" },
    { id: "360", label: "360 4K" }
  ];
  const WALL_360_CATS = [
    { id: "36", label: "4K 专区" },
    { id: "latest", label: "最新更新" },
    { id: "9", label: "风景大片" },
    { id: "15", label: "小清新" },
    { id: "10", label: "视觉创意" },
    { id: "26", label: "动漫卡通" },
    { id: "14", label: "萌宠" },
    { id: "12", label: "汽车" },
    { id: "5", label: "游戏" }
  ];
  const WALL_BING_CATS = [
    { id: "zh-CN", label: "中国精选" },
    { id: "global", label: "全球合集" },
    { id: "en-US", label: "北美风光" },
    { id: "ja-JP", label: "日本视角" },
    { id: "de-DE", label: "欧洲画廊" }
  ];
  const WALL_SPOTLIGHT_CATS = [
    { id: "spotlight", label: "Windows 聚焦" },
    { id: "cn", label: "必应精选" },
    { id: "us", label: "北美摄影" },
    { id: "jp", label: "日系摄影" }
  ];

  let activeWallTab = "builtin";
  let wall360Cid = "36";
  let wallBingCat = "zh-CN";
  let wallSpotlightCat = "spotlight";
  const onlineWallPages = { live: 1, "360": 1, "bing-archive": 1, spotlight: 1 };
  const onlineWallFeeds = new Map();
  let onlineWallLoadingKey = "";
  let onlineWallError = "";

  function onlineFeedKey(source) {
    if (source === "360") return `360:${wall360Cid}:${onlineWallPages["360"]}`;
    if (source === "bing-archive") return `bing-archive:${wallBingCat}:${onlineWallPages["bing-archive"]}`;
    if (source === "spotlight") return `spotlight:${wallSpotlightCat}:${onlineWallPages.spotlight}`;
    return `${source}:${onlineWallPages[source] || 1}`;
  }

  async function fetchOnlineWallpapersDirect(source, page) {
    try {
    if (source === "live") {
      try {
        const res = await fetch(resolveMediaUrl("assets/wallpapers/live/manifest.json"), { cache: "no-store" });
        if (!res.ok) return [];
        const list = await res.json();
        return Array.isArray(list) ? list : [];
      } catch {
        return [];
      }
    }
      if (source === "spotlight") {
        const isBingFeed = ["cn", "us", "jp", "gb", "de"].includes(wallSpotlightCat);
        const ep = isBingFeed
          ? `https://peapix.com/bing/feed?country=${encodeURIComponent(wallSpotlightCat)}&n=24`
          : "https://peapix.com/spotlight/feed?n=24";
        const res = await fetch(ep, { cache: "no-store" });
        if (!res.ok) return [];
        const list = await res.json();
        if (!Array.isArray(list)) return [];
        const all = list.map((it, idx) => {
          const fullUrl = normalizeBingUrl(it.fullUrl || it.imageUrl || "");
          const thumbUrl = normalizeBingUrl(it.thumbUrl || fullUrl);
          if (!fullUrl) return null;
          const title = String(it.title || (isBingFeed ? "必应精选" : "Windows 聚焦")).trim();
          return {
            id: `sp_${wallSpotlightCat}_${idx}`,
            name: title.slice(0, 24),
            url: fullUrl,
            thumb: thumbUrl,
            badge: "HD",
            credit: `${isBingFeed ? "必应精选" : "Windows 聚焦"} · ${title}`
          };
        }).filter(Boolean);
        const pageSize = 12;
        const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
        const offset = ((page - 1) % totalPages) * pageSize;
        return all.slice(offset, offset + pageSize);
      }
    } catch {}
    return [];
  }

  async function loadOnlineWallpapers(source, opts = {}) {
    const key = onlineFeedKey(source);
    if (!opts.force && onlineWallFeeds.has(key)) return;
    onlineWallLoadingKey = key;
    onlineWallError = "";
    if (activeTab === "wallpaper" && activeWallTab === source) renderWallpaperPanel();

    const page = onlineWallPages[source] || 1;
    let items = [];
    if (apiAvailable()) {
      try {
        const qs = new URLSearchParams({ source, page: String(page) });
        if (source === "360") qs.set("cid", wall360Cid);
        if (source === "bing-archive") qs.set("cat", wallBingCat);
        if (source === "spotlight") qs.set("cat", wallSpotlightCat);
        if (opts.force) qs.set("fresh", "1");
        const res = await fetch(`${apiUrl("/api/proxy/wallpapers")}?${qs.toString()}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.items) && data.items.length) items = data.items;
        }
      } catch {}
    }

    if (!items.length) {
      items = await fetchOnlineWallpapersDirect(source, page);
    }

    if (onlineWallLoadingKey === key) onlineWallLoadingKey = "";
    if (items.length) {
      onlineWallFeeds.set(key, items);
      onlineWallError = "";
    } else {
      onlineWallError = "当前壁纸源暂时无法连接，请点击「换一批」重试或切换其他壁纸源";
    }
    if (activeTab === "wallpaper" && activeWallTab === source) renderWallpaperPanel();
  }

  function captureVideoPosterBlob(file) {
    return new Promise((resolve) => {
      const tmpUrl = URL.createObjectURL(file);
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
      let done = false;
      const finish = (blob) => {
        if (done) return;
        done = true;
        try { v.pause(); v.removeAttribute("src"); v.load(); } catch {}
        URL.revokeObjectURL(tmpUrl);
        resolve(blob || null);
      };
      const timer = setTimeout(() => finish(null), 6000);
      v.onloadeddata = () => {
        try { v.currentTime = Math.min(0.8, (v.duration || 1) * 0.15); } catch {
          v.onseeked?.();
        }
      };
      v.onseeked = () => {
        clearTimeout(timer);
        try {
          const maxW = 960;
          const vw = v.videoWidth || 1280;
          const vh = v.videoHeight || 720;
          const scale = Math.min(1, maxW / vw);
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(160, Math.round(vw * scale));
          canvas.height = Math.max(90, Math.round(vh * scale));
          canvas.getContext("2d").drawImage(v, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => finish(blob), "image/jpeg", 0.84);
        } catch {
          finish(null);
        }
      };
      v.onerror = () => { clearTimeout(timer); finish(null); };
      v.src = tmpUrl;
    });
  }

  async function importLocalLiveVideo(file) {
    if (!file) return;
    if (!file.type.startsWith("video/") && !/\.(?:mp4|webm|mov)$/i.test(file.name || "")) {
      showToast("请选择 MP4 / WebM 视频文件", "error");
      return;
    }
    if (file.size > 300 * 1024 * 1024) {
      showToast("视频超过 300MB，请压缩后再导入", "error");
      return;
    }
    showToast("正在导入本地动态壁纸…");
    try {
      const thumbBlob = await captureVideoPosterBlob(file);
      const id = `local_${Date.now().toString(36)}`;
      const key = `local-video:${id}`;
      const cleanName = String(file.name || "本地动态壁纸").replace(/\.[^.]+$/, "").slice(0, 26);
      await idbPutLiveVideo({
        key,
        id,
        name: cleanName,
        url: key,
        thumbUrl: "",
        thumbBlob,
        videoBlob: file,
        size: file.size,
        savedAt: Date.now(),
        isLocalUpload: true
      });
      await refreshLiveCacheIndex();
      state.onlineWallpaperUrl = key;
      state.onlineWallpaperThumb = "";
      state.onlineWallpaperName = cleanName;
      state.onlineWallpaperCredit = `本地动态壁纸 · ${formatBytes(file.size)}`;
      state.wallpaperId = "online";
      state.autoWallpaper = false;
      state.userPickedWallpaper = true;
      saveState();
      currentWallUrl = "";
      transitionWallpaper(key, true, "");
      if (activeTab === "wallpaper") renderWallpaperPanel();
      showToast(`已导入本地动态壁纸：${cleanName}（零延迟秒开）`);
    } catch {
      showToast("导入失败：浏览器本地存储空间不足或权限受限", "error");
    }
  }

  async function downloadLiveWallpaper(item, opts = {}) {
    if (!item?.url) return false;
    const key = liveVideoCacheKey(item.url);
    if (!key || key.startsWith("local-video:")) return true;
    if (liveCacheIndex.has(key)) return true;
    if (liveDownloading.has(key)) return false;

    const abortCtrl = new AbortController();
    const dlState = { progress: 0, loaded: 0, total: 0, abortCtrl };
    liveDownloading.set(key, dlState);
    if (activeTab === "wallpaper" && activeWallTab === "live") renderWallpaperPanel();

    const videoFetchUrl = resolveMediaUrl(item.url);
    const thumbFetchUrl = resolveMediaUrl(item.thumb || "");
    let lastRenderAt = 0;

    try {
      const res = await fetch(videoFetchUrl, { signal: abortCtrl.signal, mode: "cors" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const total = Number(res.headers.get("content-length") || 0);
      dlState.total = total;

      let videoBlob;
      if (res.body && typeof res.body.getReader === "function") {
        const reader = res.body.getReader();
        const chunks = [];
        let loaded = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          loaded += value.byteLength;
          dlState.loaded = loaded;
          dlState.progress = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 50;
          const now = Date.now();
          if (now - lastRenderAt > 180) {
            lastRenderAt = now;
            if (activeTab === "wallpaper" && activeWallTab === "live") renderWallpaperPanel();
          }
        }
        videoBlob = new Blob(chunks, { type: res.headers.get("content-type") || "video/mp4" });
      } else {
        videoBlob = await res.blob();
      }

      let thumbBlob = null;
      if (thumbFetchUrl) {
        try {
          const tr = await fetch(thumbFetchUrl, { mode: "cors" });
          if (tr.ok) thumbBlob = await tr.blob();
        } catch {}
      }

      await idbPutLiveVideo({
        key,
        id: item.id || key,
        name: item.name || "动态壁纸",
        url: item.url,
        thumbUrl: item.thumb || "",
        thumbBlob,
        videoBlob,
        size: videoBlob.size,
        savedAt: Date.now(),
        isLocalUpload: false
      });
      await refreshLiveCacheIndex();
      liveDownloading.delete(key);

      // If this video is currently playing over network, seamlessly switch to the cached local Blob
      if (state.wallpaperId === "online" && liveVideoCacheKey(state.onlineWallpaperUrl) === key) {
        currentWallUrl = "";
        transitionWallpaper(state.onlineWallpaperUrl, true, state.onlineWallpaperThumb || "");
      }
      if (activeTab === "wallpaper" && activeWallTab === "live") renderWallpaperPanel();
      if (!opts.silent) {
        showToast(`已下载到本地：${item.name || "动态壁纸"}（${formatBytes(videoBlob.size)}，下次打开秒播）`);
      }
      return true;
    } catch (err) {
      liveDownloading.delete(key);
      if (activeTab === "wallpaper" && activeWallTab === "live") renderWallpaperPanel();
      if (err?.name === "AbortError") {
        if (!opts.silent) showToast("已取消下载");
      } else if (!opts.silent) {
        showToast("下载到本地失败，请稍后重试", "error");
      }
      return false;
    }
  }

  async function applyOnlineWallpaper(item) {
    if (!item?.url) return;
    if (isVideoUrl(item.url)) {
      const key = liveVideoCacheKey(item.url);
      const isCached = liveCacheIndex.has(key);
      state.onlineWallpaperUrl = item.url;
      state.onlineWallpaperThumb = item.thumb || "";
      state.onlineWallpaperName = item.name || "动态视频壁纸";
      state.onlineWallpaperCredit = item.credit || (isCached ? "本地缓存 · 零延迟秒播" : "");
      state.wallpaperId = "online";
      state.autoWallpaper = false;
      state.userPickedWallpaper = true;
      saveState();
      currentWallUrl = "";
      transitionWallpaper(item.url, true, item.thumb || "");
      if (activeTab === "wallpaper") renderWallpaperPanel();
      if (isCached) {
        showToast(`已切换本地动态壁纸：${state.onlineWallpaperName}（秒开）`);
      } else if (isExtensionEnv() && !item.url.startsWith("local-video:")) {
        showToast(`已切换：${state.onlineWallpaperName}，正在后台缓存到本地…`);
        downloadLiveWallpaper(item, { auto: true });
      } else {
        showToast(`已切换动态壁纸：${state.onlineWallpaperName}`);
      }
      return;
    }
    showToast("正在加载高清壁纸…");
    const ok = await probeImage(item.url, 15000);
    if (!ok) {
      showToast("该壁纸加载较慢或已失效，请换一张试试", "error");
      return;
    }
    state.onlineWallpaperUrl = item.url;
    state.onlineWallpaperThumb = item.thumb || "";
    state.onlineWallpaperName = item.name || "在线高清壁纸";
    state.onlineWallpaperCredit = item.credit || "";
    state.wallpaperId = "online";
    state.autoWallpaper = false;
    state.userPickedWallpaper = true;
    saveState();
    transitionWallpaper(item.url, true);
    if (activeTab === "wallpaper") renderWallpaperPanel();
    showToast(`已切换：${state.onlineWallpaperName}`);
  }

  function renderWallpaperPanel() {
    $("#sheetActions").innerHTML = `
      <button class="btn btn--glass" type="button" data-wall-upload aria-label="上传壁纸">${icon("upload")}<span>上传</span></button>
      <button class="btn btn--glass" type="button" data-wall-default aria-label="恢复默认壁纸">${icon("refresh")}<span>默认</span></button>`;

    const tabsHtml = `
      <div class="wall-tabs" role="tablist" aria-label="壁纸来源">
        ${WALL_SOURCE_TABS.map((t) => `<button class="wall-tab${activeWallTab === t.id ? " is-active" : ""}" type="button" role="tab" aria-selected="${activeWallTab === t.id}" data-wall-tab="${t.id}">${esc(t.label)}</button>`).join("")}
      </div>`;

    if (activeWallTab === "builtin") {
      const hasCustom = Boolean(state.customWallpaper);
      const customActive = state.wallpaperId === "custom" && hasCustom;
      const cards = WALLPAPERS.map((wall) => `
        <button class="wall-tile${state.wallpaperId === wall.id ? " is-active" : ""}" type="button" data-wall="${wall.id}" aria-label="使用壁纸 ${esc(wall.name)}">
          <span class="wall-thumb" style="background-image:url('${wall.thumb}')">
            ${state.wallpaperId === wall.id ? `<span class="wall-check">${icon("check")}</span>` : ""}
          </span>
          <span class="wall-name"><b>${esc(wall.name)}</b><small>${esc(wall.en)}</small></span>
        </button>`).join("");
      const bingCard = `
        <button class="wall-tile${state.wallpaperId === "bing" ? " is-active" : ""}" type="button" data-wall="bing" aria-label="使用 Bing 每日壁纸">
          <span class="wall-thumb" style="${state.bingUrl ? `background-image:${esc(cssUrl(state.bingUrl))}` : ""}">
            <span class="wall-badge">4K</span>
            ${state.wallpaperId === "bing" ? `<span class="wall-check">${icon("check")}</span>` : ""}
            ${state.bingUrl ? "" : `<span class="wall-thumb--bing">${icon("globe")}<span>Bing 每日</span></span>`}
          </span>
          <span class="wall-name"><b>Bing 每日</b><small>DAILY</small></span>
        </button>`;
      const customCard = hasCustom ? `
        <button class="wall-tile${customActive ? " is-active" : ""}" type="button" data-wall="custom" aria-label="使用自定义壁纸">
          <span class="wall-thumb" style="background-image:${esc(cssUrl(state.customWallpaper))}">${customActive ? `<span class="wall-check">${icon("check")}</span>` : ""}</span>
          <span class="wall-name"><b>自定义壁纸</b><small>CUSTOM</small></span>
        </button>` : "";
      const uploadCard = `
        <button class="wall-tile wall-tile--add" type="button" data-wall-upload aria-label="上传自定义壁纸">
          <span class="wall-thumb wall-thumb--add">${icon("upload")}<span>上传原画</span></span>
          <span class="wall-name"><b>自定义</b><small>UPLOAD</small></span>
        </button>`;
      const creditText = state.wallpaperId === "online" && state.onlineWallpaperCredit
        ? state.onlineWallpaperCredit
        : state.bingCopyright;
      $("#sheetBody").innerHTML = `
        ${tabsHtml}
        <div class="wallpaper-grid">${bingCard}${cards}${customCard}${uploadCard}</div>
        ${creditText ? `<p class="wall-credit">${icon("info")} ${esc(creditText)}</p>` : ""}
        <div class="wall-tools">
          <input class="wall-url" id="wallUrl" type="text" placeholder="粘贴高清图片链接…" spellcheck="false" aria-label="图片链接" />
          <button class="btn btn--primary" type="button" data-wall-url>应用链接</button>
          ${state.customWallpaper ? `<button class="btn btn--danger" type="button" data-wall-remove>${icon("trash")}<span>移除自定义</span></button>` : ""}
        </div>
      `;
      $("#wallUrl")?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); applyWallUrlInput(); }
      });
      if (!state.bingUrl || state.bingFetchedOn !== todayStamp()) {
        prefetchBingPreview();
      }
    } else {
      const source = activeWallTab;
      const key = onlineFeedKey(source);
      const isLoading = onlineWallLoadingKey === key;
      const remoteItems = onlineWallFeeds.get(key) || [];
      const remoteKeys = new Set(remoteItems.map((r) => liveVideoCacheKey(r.url)));
      const localUploadedItems = source === "live"
        ? Array.from(liveCacheIndex.values())
          .filter((r) => r.isLocalUpload || (!remoteItems.length && !remoteKeys.has(r.key)))
          .sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
          .map((r) => ({
            id: r.id,
            name: r.name,
            url: r.isLocalUpload ? r.key : r.url,
            thumb: r.thumb || "",
            badge: r.isLocalUpload ? "本地导入" : "离线缓存",
            credit: `${r.isLocalUpload ? "本地动态壁纸" : "已缓存动态壁纸"} · ${formatBytes(r.size)}`,
            isLocalUpload: r.isLocalUpload
          }))
        : [];
      const items = source === "live" ? [...localUploadedItems, ...remoteItems] : remoteItems;

      let totalCachedCount = 0;
      let totalCachedBytes = 0;
      if (source === "live") {
        for (const rec of liveCacheIndex.values()) {
          totalCachedCount += 1;
          totalCachedBytes += Number(rec.size || 0);
        }
      }

      let chipsHtml = "";
      if (source === "live") {
        const cacheSummary = totalCachedCount > 0
          ? `已本地缓存 ${totalCachedCount} 个（${formatBytes(totalCachedBytes)}）· 秒开播放`
          : (isExtensionEnv() ? "扩展端支持一键下载到本地 · 离线秒开播放" : "原画质动态壁纸 · 支持下载到本地秒开 · 切后台自动省电");
        chipsHtml = `<span style="font-size:11.5px;color:var(--fg-muted)">${esc(cacheSummary)}</span>`;
      } else if (source === "360") {
        chipsHtml = WALL_360_CATS.map((c) => `<button class="wall-chip${wall360Cid === c.id ? " is-active" : ""}" type="button" data-wall-sub="${c.id}">${esc(c.label)}</button>`).join("");
      } else if (source === "bing-archive") {
        chipsHtml = WALL_BING_CATS.map((c) => `<button class="wall-chip${wallBingCat === c.id ? " is-active" : ""}" type="button" data-wall-sub="${c.id}">${esc(c.label)}</button>`).join("");
      } else if (source === "spotlight") {
        chipsHtml = WALL_SPOTLIGHT_CATS.map((c) => `<button class="wall-chip${wallSpotlightCat === c.id ? " is-active" : ""}" type="button" data-wall-sub="${c.id}">${esc(c.label)}</button>`).join("");
      }

      let bodyHtml = "";
      if (isLoading && !items.length) {
        bodyHtml = `<div class="wallpaper-grid">${Array.from({ length: 6 }, () => `<div class="wall-skeleton"></div>`).join("")}</div>`;
      } else if (items.length) {
        bodyHtml = `<div class="wallpaper-grid">${items.map((it, idx) => {
          const active = state.wallpaperId === "online" && liveVideoCacheKey(state.onlineWallpaperUrl) === liveVideoCacheKey(it.url);
          const isLive = isVideoUrl(it.url);
          const thumbSrc = it.thumb ? resolveMediaUrl(it.thumb) : "";
          if (source === "live") {
            const cKey = liveVideoCacheKey(it.url);
            const cached = liveCacheIndex.get(cKey);
            const dl = liveDownloading.get(cKey);
            const localThumb = cached?.thumb || thumbSrc;
            let footHtml = "";
            if (dl) {
              const pct = dl.progress || 0;
              footHtml = `
                <div class="wall-dl-prog"><div class="wall-dl-prog__fill" style="width:${pct}%"></div><span>下载中 ${pct}%</span></div>
                <button class="wall-mini-btn" type="button" data-live-cancel="${idx}">取消</button>`;
            } else if (cached) {
              footHtml = `
                <span class="wall-cached-pill" title="已下载到本机，打开新标签页零延迟播放"><i></i>已缓存 · ${esc(formatBytes(cached.size))}</span>
                <button class="wall-mini-btn" type="button" data-live-del="${idx}" title="移除本地缓存">移除</button>`;
            } else {
              footHtml = `<button class="wall-dl-btn" type="button" data-live-dl="${idx}">${icon("download")}<span>下载到本地秒开</span></button>`;
            }
            return `<div class="wall-tile wall-tile--live${active ? " is-active" : ""}">
              <button class="wall-tile__main" type="button" data-online-wall="${idx}" aria-label="使用动态壁纸 ${esc(it.name)}">
                <span class="wall-thumb" style="${localThumb ? `background-image:${esc(cssUrl(localThumb))}` : "background:linear-gradient(135deg,#1d2638,#0d1320)"}">
                  ${it.badge ? `<span class="wall-badge ${it.isLocalUpload ? "wall-badge--local" : "wall-badge--live"}">${esc(it.badge)}</span>` : ""}
                  ${active ? `<span class="wall-check">${icon("check")}</span>` : ""}
                </span>
                <span class="wall-name"><b>${esc(it.name)}</b></span>
              </button>
              <div class="wall-live-foot">${footHtml}</div>
            </div>`;
          }
          return `<button class="wall-tile${active ? " is-active" : ""}" type="button" data-online-wall="${idx}" aria-label="使用壁纸 ${esc(it.name)}">
            <span class="wall-thumb" style="background-image:${esc(cssUrl(thumbSrc || it.url))}">
              ${it.badge ? `<span class="wall-badge${isLive ? " wall-badge--live" : ""}">${esc(it.badge)}</span>` : ""}
              ${active ? `<span class="wall-check">${icon("check")}</span>` : ""}
            </span>
            <span class="wall-name"><b>${esc(it.name)}</b></span>
          </button>`;
        }).join("")}</div>`;
      } else {
        bodyHtml = `<div class="empty-state"><strong>暂未加载到壁纸</strong><span>${esc(onlineWallError || "请检查网络后点击右上角「换一批」重试")}</span></div>`;
      }

      const creditHtml = state.wallpaperId === "online" && state.onlineWallpaperCredit
        ? `<p class="wall-credit">${icon("info")} ${esc(state.onlineWallpaperCredit)}</p>`
        : "";

      const subbarActionsHtml = source === "live"
        ? `<div class="wall-live-actions">
            <button class="btn btn--glass" type="button" data-live-import>${icon("upload")}<span>导入本地视频</span></button>
            ${totalCachedCount > 0 ? `<button class="btn btn--glass" type="button" data-live-clear>${icon("trash")}<span>清空缓存</span></button>` : ""}
          </div>`
        : `<button class="btn btn--glass" type="button" data-wall-next-batch>${icon("refresh")}<span>换一批</span></button>`;

      $("#sheetBody").innerHTML = `
        ${tabsHtml}
        <div class="wall-subbar">
          <div class="wall-chips">${chipsHtml}</div>
          ${subbarActionsHtml}
        </div>
        ${bodyHtml}
        ${creditHtml}
      `;

      if (!remoteItems.length && !isLoading && !onlineWallError) {
        loadOnlineWallpapers(source);
      }

      $$("[data-online-wall]", $("#sheetBody")).forEach((btn) => btn.addEventListener("click", () => {
        const picked = items[Number(btn.dataset.onlineWall)];
        if (picked) applyOnlineWallpaper(picked);
      }));
      $$("[data-live-dl]", $("#sheetBody")).forEach((btn) => btn.addEventListener("click", () => {
        const picked = items[Number(btn.dataset.liveDl)];
        if (picked) downloadLiveWallpaper(picked);
      }));
      $$("[data-live-cancel]", $("#sheetBody")).forEach((btn) => btn.addEventListener("click", () => {
        const picked = items[Number(btn.dataset.liveCancel)];
        if (!picked) return;
        const dl = liveDownloading.get(liveVideoCacheKey(picked.url));
        if (dl?.abortCtrl) dl.abortCtrl.abort();
      }));
      $$("[data-live-del]", $("#sheetBody")).forEach((btn) => btn.addEventListener("click", async () => {
        const picked = items[Number(btn.dataset.liveDel)];
        if (!picked) return;
        const cKey = liveVideoCacheKey(picked.url);
        await idbDeleteLiveVideo(cKey);
        if (picked.isLocalUpload && state.wallpaperId === "online" && liveVideoCacheKey(state.onlineWallpaperUrl) === cKey) {
          state.wallpaperId = "macaque";
          state.onlineWallpaperUrl = "";
          state.onlineWallpaperThumb = "";
          saveState();
          transitionWallpaper(wallpaperUrl(), true);
        }
        renderWallpaperPanel();
        showToast(picked.isLocalUpload ? "已删除本地导入视频" : "已移除本地缓存");
      }));
      $("[data-live-import]", $("#sheetBody"))?.addEventListener("click", () => {
        const inp = document.createElement("input");
        inp.type = "file";
        inp.accept = "video/mp4,video/webm,video/quicktime";
        inp.onchange = () => {
          const f = inp.files?.[0];
          if (f) importLocalLiveVideo(f);
        };
        inp.click();
      });
      $("[data-live-clear]", $("#sheetBody"))?.addEventListener("click", async () => {
        await idbClearAllLiveVideos();
        if (state.wallpaperId === "online" && String(state.onlineWallpaperUrl || "").startsWith("local-video:")) {
          state.wallpaperId = "macaque";
          state.onlineWallpaperUrl = "";
          state.onlineWallpaperThumb = "";
          saveState();
          transitionWallpaper(wallpaperUrl(), true);
        }
        renderWallpaperPanel();
        showToast("已清空全部本地视频缓存");
      });
      $$("[data-wall-sub]", $("#sheetBody")).forEach((btn) => btn.addEventListener("click", () => {
        if (source === "360") { wall360Cid = btn.dataset.wallSub; onlineWallPages["360"] = 1; }
        else if (source === "bing-archive") { wallBingCat = btn.dataset.wallSub; onlineWallPages["bing-archive"] = 1; }
        else if (source === "spotlight") { wallSpotlightCat = btn.dataset.wallSub; onlineWallPages.spotlight = 1; }
        onlineWallError = "";
        loadOnlineWallpapers(source);
      }));
      $("[data-wall-next-batch]", $("#sheetBody"))?.addEventListener("click", () => {
        const maxPages = source === "360" ? 15 : (source === "bing-archive" && wallBingCat === "global" ? 4 : 2);
        onlineWallPages[source] = ((onlineWallPages[source] || 1) % maxPages) + 1;
        onlineWallError = "";
        loadOnlineWallpapers(source);
      });
    }

    $$("[data-wall-tab]", $("#sheetBody")).forEach((btn) => btn.addEventListener("click", () => {
      activeWallTab = btn.dataset.wallTab;
      onlineWallError = "";
      renderWallpaperPanel();
    }));
  }

  async function uploadWallpaper(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { showToast("请选择图片文件", "error"); return; }
    if (file.size > 25 * 1024 * 1024) { showToast("图片过大，请选择 25MB 以内的图片", "error"); return; }

    // Primary path: store original file losslessly in IndexedDB (preserves full 4K/5K Retina sharpness)
    try {
      const previewUrl = URL.createObjectURL(file);
      const valid = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img.naturalWidth > 0 && img.naturalHeight > 0);
        img.onerror = () => resolve(false);
        img.src = previewUrl;
      });
      URL.revokeObjectURL(previewUrl);
      if (!valid) { showToast("无法读取这张图片", "error"); return; }

      await idbPutWallpaper(file);
      try { localStorage.setItem(KEY_CUSTOM, "__idb__"); } catch {}
      state._customWallInIdb = true;
      state.customWallpaper = setCustomObjectUrl(file);
      state.wallpaperId = "custom";
      state.autoWallpaper = false;
      state.userPickedWallpaper = true;
      saveState();
      transitionWallpaper(state.customWallpaper, true);
      if (activeTab === "wallpaper") renderWallpaperPanel();
      showToast(authSession?.token ? "原画壁纸已应用（本地壁纸仅保存在当前设备）" : "原画壁纸已应用（无损画质）");
      return;
    } catch {
      // Fallback when IndexedDB is restricted: high-res 2560x1440 @ 92% JPEG in localStorage
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 2560;
        const maxH = 1440;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", .92);
        try {
          localStorage.setItem(KEY_CUSTOM, dataUrl);
        } catch {
          showToast("图片太大，无法保存到本地", "error");
          return;
        }
        state._customWallInIdb = false;
        state.customWallpaper = dataUrl;
        state.wallpaperId = "custom";
        state.autoWallpaper = false;
        state.userPickedWallpaper = true;
        saveState();
        transitionWallpaper(dataUrl, true);
        if (activeTab === "wallpaper") renderWallpaperPanel();
        showToast("自定义壁纸已应用");
      };
      img.onerror = () => showToast("无法读取这张图片", "error");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function applyWallUrlInput() {
    const input = $("#wallUrl");
    if (!input) return;
    let raw = input.value.trim();
    if (!raw) { showToast("请先粘贴图片链接", "error"); return; }
    try {
      const u = new URL(raw);
      if (!["http:", "https:"].includes(u.protocol)) throw new Error();
    } catch {
      showToast("链接格式不正确", "error");
      return;
    }
    idbDeleteWallpaper();
    setCustomObjectUrl(null);
    state._customWallInIdb = false;
    state.customWallpaper = raw;
    state.wallpaperId = "custom";
    state.autoWallpaper = false;
    state.userPickedWallpaper = true;
    try { localStorage.setItem(KEY_CUSTOM, raw); } catch { /* URL is small */ }
    saveState();
    transitionWallpaper(raw, true);
    if (activeTab === "wallpaper") renderWallpaperPanel();
    showToast("壁纸链接已应用");
  }

  function removeCustomWallpaper() {
    idbDeleteWallpaper();
    setCustomObjectUrl(null);
    state._customWallInIdb = false;
    state.customWallpaper = "";
    try { localStorage.removeItem(KEY_CUSTOM); } catch {}
    if (state.wallpaperId === "custom") state.wallpaperId = "macaque";
    saveState();
    transitionWallpaper(wallpaperUrl(), true);
    if (activeTab === "wallpaper") renderWallpaperPanel();
    showToast("已移除自定义壁纸");
  }

  /* ---------------------------------------------------------------
     Weather
     --------------------------------------------------------------- */
  const WEATHER_KINDS = [
    [0, "晴", "sun"], [1, "大部晴朗", "sun"], [2, "多云", "partly"], [3, "阴", "cloud"],
    [45, "雾", "fog"], [48, "雾凇", "fog"],
    [51, "毛毛雨", "rain"], [53, "毛毛雨", "rain"], [55, "毛毛雨", "rain"],
    [56, "冻雨", "rain"], [57, "冻雨", "rain"],
    [61, "小雨", "rain"], [63, "中雨", "rain"], [65, "大雨", "rain"],
    [66, "冻雨", "rain"], [67, "冻雨", "rain"],
    [71, "小雪", "snow"], [73, "中雪", "snow"], [75, "大雪", "snow"], [77, "雪粒", "snow"],
    [80, "阵雨", "rain"], [81, "阵雨", "rain"], [82, "强阵雨", "rain"],
    [85, "阵雪", "snow"], [86, "强阵雪", "snow"],
    [95, "雷暴", "storm"], [96, "雷暴冰雹", "storm"], [99, "雷暴冰雹", "storm"]
  ];

  function weatherInfo(code, isDay = 1) {
    const found = WEATHER_KINDS.find((item) => item[0] === Number(code)) || [0, "未知", "cloud"];
    let kind = found[2];
    if (!isDay && kind === "sun") kind = "moon";
    if (!isDay && kind === "partly") kind = "partly-night";
    return { code: found[0], label: found[1], kind };
  }

  function weatherSvg(kind, size = 64, cls = "") {
    const sun = `
      <circle cx="26" cy="25" r="9" fill="var(--wx-sun, #FFD60A)"/>
      <g stroke="var(--wx-sun, #FFD60A)" stroke-width="2.7" stroke-linecap="round">
        <path d="M26 7v6M26 37v6M8 25h6M38 25h6M13.3 12.3l4.2 4.2M34.5 33.5l4.2 4.2M38.7 12.3l-4.2 4.2M17.5 33.5l-4.2 4.2"/>
      </g>`;
    const moon = `<path d="M39 11.5a17 17 0 1 0 9.2 27.2A18.5 18.5 0 0 1 39 11.5Z" fill="var(--wx-moon, #E9EAFF)"/><circle cx="46" cy="16" r="1.3" fill="var(--wx-moon, #E9EAFF)" opacity=".7"/>`;
    const cloud = `<path d="M17.5 42.5h27a8.5 8.5 0 0 0 .3-17 11.2 11.2 0 0 0-21.3-2.2 9.4 9.4 0 0 0-6 19.2Z" fill="var(--wx-cloud, #F4F4F8)"/>`;
    const cloudSmall = `<path d="M24 46h24a7.5 7.5 0 0 0 .2-15 10 10 0 0 0-19-2 8.3 8.3 0 0 0-5.2 17Z" fill="var(--wx-cloud, #F4F4F8)"/>`;
    const rain = `<g stroke="var(--wx-rain, #64D2FF)" stroke-width="2.8" stroke-linecap="round"><path d="M24 48.5 22 54M33 48.5 31 54M42 48.5 40 54"/></g>`;
    const snow = `<g fill="var(--wx-snow, #D9F3FF)"><circle cx="24" cy="51" r="1.6"/><circle cx="33" cy="54" r="1.6"/><circle cx="42" cy="50.5" r="1.6"/></g>`;
    const storm = `<path d="M34 43.5 26.5 55h7l-3.5 7 9-12h-7l4-6.5Z" fill="var(--wx-sun, #FFD60A)"/>`;
    const fog = `<g stroke="var(--wx-fog, #C7C7CC)" stroke-width="2.4" stroke-linecap="round" opacity=".75"><path d="M17 49h30M21 55h23M25 61h15"/></g>`;
    let body = "";
    if (kind === "sun") body = sun;
    else if (kind === "moon") body = moon;
    else if (kind === "cloud") body = cloud;
    else if (kind === "partly") body = `${sun}${cloud}`;
    else if (kind === "partly-night") body = `${moon}${cloud}`;
    else if (kind === "rain") body = `${cloudSmall}${rain}`;
    else if (kind === "snow") body = `${cloudSmall}${snow}`;
    else if (kind === "storm") body = `${cloudSmall}${storm}`;
    else if (kind === "fog") body = `${cloudSmall}${fog}`;
    else body = cloud;
    return `<svg class="wx-svg ${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  }

  function tempValue(celsius) {
    const value = state.unit === "f" ? celsius * 9 / 5 + 32 : celsius;
    return `${Math.round(value)}°`;
  }
  function tempNumber(celsius) {
    return `${Math.round(state.unit === "f" ? celsius * 9 / 5 + 32 : celsius)}°`;
  }
  function dayLabel(dateStr, index) {
    if (index === 0) return "今天";
    if (index === 1) return "明天";
    const d = new Date(`${dateStr}T12:00:00Z`);
    return WEEKDAYS_SHORT[d.getUTCDay()];
  }
  function allCityList() {
    if (state.customCity && state.customCity.id && !CITIES.some((c) => c.id === state.customCity.id)) {
      return [state.customCity, ...CITIES];
    }
    return CITIES;
  }
  function cityName() {
    return currentCity().name || "上海";
  }
  function currentCity() {
    if (state.customCity && state.customCity.id === state.city) return state.customCity;
    return CITIES.find((city) => city.id === state.city) || CITIES[0];
  }

  async function searchCities(query) {
    const q = String(query || "").trim();
    if (!q) return [];
    if (apiAvailable()) {
      try {
        const res = await fetch(`${apiUrl("/api/proxy/geocode")}?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.results)) return data.results;
        }
      } catch {}
    }
    try {
      const ep = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=zh&format=json`;
      const res = await fetch(ep);
      if (!res.ok) return [];
      const data = await res.json();
      return (data.results || []).map((item) => ({
        id: `geo_${item.id || `${item.latitude}_${item.longitude}`}`,
        name: item.name,
        region: [item.admin1, item.country].filter(Boolean).join(" · "),
        lat: item.latitude,
        lon: item.longitude,
        tz: item.timezone || "auto"
      }));
    } catch {
      return [];
    }
  }

  function windDirLabel(deg) {
    if (!Number.isFinite(Number(deg))) return "";
    const dirs = ["北风", "东北风", "东风", "东南风", "南风", "西南风", "西风", "西北风"];
    return dirs[Math.round((((Number(deg) % 360) + 360) % 360) / 45) % 8];
  }

  function uvLevelLabel(uv) {
    const n = Number(uv);
    if (!Number.isFinite(n)) return "--";
    if (n < 3) return `${Math.round(n)} · 弱`;
    if (n < 6) return `${Math.round(n)} · 中等`;
    if (n < 8) return `${Math.round(n)} · 强`;
    if (n < 11) return `${Math.round(n)} · 很强`;
    return `${Math.round(n)} · 极强`;
  }

  function applySelectedCity(cityObj, opts = {}) {
    if (!cityObj) return;
    if (!CITIES.some((c) => c.id === cityObj.id)) {
      state.customCity = {
        id: cityObj.id,
        name: cityObj.name,
        region: cityObj.region || "",
        lat: Number(cityObj.lat),
        lon: Number(cityObj.lon),
        tz: cityObj.tz || "auto"
      };
    }
    state.city = cityObj.id;
    saveState({ skipCloud: Boolean(opts.skipCloud) });
    weatherData = null;
    renderWeather();
    if (activeTab === "weather") renderWeatherPanel();
    if (activeTab === "settings") renderSettingsPanel();
    fetchWeather(true);
  }

  async function reverseGeocodeCoords(lat, lon) {
    if (apiAvailable()) {
      try {
        const res = await fetch(`${apiUrl("/api/proxy/reverse-geocode")}?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data?.name) return { name: data.name, region: data.region || "" };
        }
      } catch {}
    }
    try {
      const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=zh`);
      if (res.ok) {
        const j = await res.json();
        const name = String(j.city || j.locality || j.principalSubdivision || "").replace(/(?:市|特别行政区|自治区)$/, "").trim();
        if (name) return { name, region: [j.principalSubdivision, j.countryName].filter(Boolean).join(" · ") };
      }
    } catch {}
    return { name: "当前位置", region: "" };
  }

  async function fetchIpLocationCity() {
    if (!apiAvailable()) return null;
    try {
      const res = await fetch(apiUrl("/api/proxy/ip-location"), { cache: "no-store" });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.ok && data.city?.name && Number.isFinite(Number(data.city.lat))) {
        return data.city;
      }
    } catch {}
    return null;
  }

  let locatingCity = false;
  async function locateCurrentCity() {
    if (locatingCity) return;
    locatingCity = true;
    const btn = $("#locateCityBtn");
    if (btn) btn.disabled = true;
    showToast("正在精准定位当前城市…");

    const finishIpFallback = async (reason) => {
      const ipCity = await fetchIpLocationCity();
      locatingCity = false;
      if (btn && btn.isConnected) btn.disabled = false;
      if (ipCity) {
        applySelectedCity(ipCity);
        showToast(`已通过网络自动定位至：${ipCity.name}`);
      } else {
        showToast(reason || "无法自动定位，请直接搜索城市名", "error");
      }
    };

    if (!navigator.geolocation) {
      await finishIpFallback("当前浏览器不支持 GPS 定位，已尝试网络定位失败");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const place = await reverseGeocodeCoords(lat, lon);
        locatingCity = false;
        if (btn && btn.isConnected) btn.disabled = false;
        applySelectedCity({
          id: `geo_${lat.toFixed(3)}_${lon.toFixed(3)}`,
          name: place.name || "当前位置",
          region: place.region || "",
          lat,
          lon,
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "auto"
        });
        showToast(`已定位到：${place.name || "当前位置"}`);
      },
      async () => {
        await finishIpFallback("未获得浏览器定位权限，请直接输入城市名搜索");
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
    );
  }

  async function autoDetectCityIfNeeded() {
    // 1. Upgrade legacy hardcoded "当前位置" label into real city name automatically
    if (state.customCity && state.customCity.id === state.city && state.customCity.name === "当前位置") {
      const place = await reverseGeocodeCoords(state.customCity.lat, state.customCity.lon);
      if (place.name && place.name !== "当前位置") {
        state.customCity.name = place.name;
        state.customCity.region = place.region || "";
        saveState({ skipCloud: true });
        renderWeather();
      }
      return;
    }
    // 2. For brand-new visitors who haven't picked a city yet, silently auto-locate via IP
    if (state._isFreshVisitor && state.city === "shanghai" && !state.customCity) {
      const ipCity = await fetchIpLocationCity();
      if (ipCity && !ipCity.fallback && ipCity.name && ipCity.name !== "上海") {
        applySelectedCity(ipCity, { skipCloud: true });
      }
    }
  }

  function demoWeather() {
    const city = currentCity();
    const base = 14 + (hashString(city.id) % 10);
    const now = new Date();
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      dates.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    }
    const codes = [2, 3, 61, 2, 0, 1, 2];
    return {
      demo: true,
      fetchedAt: Date.now(),
      current: { temperature_2m: base, apparent_temperature: base - 1, relative_humidity_2m: 64, weather_code: 2, is_day: now.getHours() >= 6 && now.getHours() < 18 ? 1 : 0, wind_speed_10m: 12, wind_direction_10m: 90 },
      daily: { time: dates, weather_code: codes, temperature_2m_max: dates.map((_, i) => base + 4 + (i % 2)), temperature_2m_min: dates.map((_, i) => base - 4 - (i % 2)), precipitation_probability_max: [15, 35, 70, 20, 5, 10, 20] }
    };
  }

  async function fetchWeather(force = false) {
    if (weatherLoading && !force) return;
    const city = currentCity();
    const cache = readJSON(KEY_WEATHER, {});
    const item = cache?.[city.id];
    const hasFreshCache = Boolean(item?.data?.current && item?.data?.daily && item?.data?.hourly && Date.now() - item.ts < 20 * 60 * 1000);
    if (!force && hasFreshCache) {
      weatherData = { ...item.data, demo: false, fetchedAt: item.data.fetchedAt || item.ts };
      renderWeather();
      return;
    }
    if (weatherAbort) weatherAbort.abort();
    const controller = new AbortController();
    weatherAbort = controller;
    weatherLoading = true;
    if (!weatherData) renderWeather();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      let data = null;
      // 1. Prefer backend proxy (fast & reliable in China, cached on Hong Kong server)
      if (apiAvailable()) {
        try {
          const qs = new URLSearchParams({
            lat: String(city.lat),
            lon: String(city.lon),
            tz: city.tz || "auto",
            ...(force ? { fresh: "1" } : {})
          });
          const res = await fetch(`${apiUrl("/api/proxy/weather")}?${qs.toString()}`, { signal: controller.signal, cache: "no-store" });
          if (res.ok) {
            const payload = await res.json();
            if (payload?.current && payload?.daily) data = payload;
          }
        } catch {}
      }
      // 2. Direct Open-Meteo fallback (static / local file:// mode)
      if (!data) {
        const params = new URLSearchParams({
          latitude: city.lat, longitude: city.lon,
          current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure",
          hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
          daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max",
          forecast_days: "7",
          timezone: city.tz || "auto"
        });
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, { signal: controller.signal, cache: "no-store" });
        if (!res.ok) throw new Error("weather request failed");
        const direct = await res.json();
        if (!direct?.current || !direct?.daily) throw new Error("weather payload missing");
        data = { ...direct, fetchedAt: Date.now() };
      }
      if (weatherAbort !== controller) return;
      const fetchedAt = Number(data.fetchedAt || Date.now());
      weatherData = { ...data, demo: false, fetchedAt };
      const all = readJSON(KEY_WEATHER, {}) || {};
      all[city.id] = { ts: fetchedAt, data: { ...data, fetchedAt } };
      writeJSON(KEY_WEATHER, all);
    } catch {
      if (weatherAbort !== controller) return;
      if (item?.data?.current && item?.data?.daily) {
        weatherData = { ...item.data, demo: false, stale: true, fetchedAt: item.data.fetchedAt || item.ts };
      } else {
        weatherData = demoWeather();
      }
    } finally {
      clearTimeout(timeout);
      if (weatherAbort === controller) {
        weatherLoading = false;
        weatherAbort = null;
        renderWeather();
      }
    }
  }

  function renderWeather() {
    const city = currentCity();
    const cityEl = $("#weatherCity");
    if (cityEl) cityEl.textContent = city.name;
    if (!weatherData?.current || !weatherData?.daily) {
      $("#weatherTemp").textContent = "--°";
      $("#weatherCond").textContent = weatherLoading ? "正在获取天气" : "天气暂不可用";
      $("#weatherIcon").innerHTML = weatherSvg("cloud", 69);
      if (activeTab === "weather") renderWeatherPanel();
      return;
    }
    const cur = weatherData.current;
    const info = weatherInfo(cur.weather_code, cur.is_day);
    $("#weatherTemp").textContent = tempValue(cur.temperature_2m);
    const condSuffix = weatherData.demo ? " · 示例" : (weatherData.stale ? " · 缓存" : "");
    $("#weatherCond").textContent = `${info.label}${condSuffix}`;
    $("#weatherIcon").innerHTML = weatherSvg(info.kind, 69);
    if (activeTab === "weather") renderWeatherPanel();
    if (activeTab === "control") renderControlPanel();
  }

  function buildHourlyStripHtml(hourly, currentIso) {
    if (!hourly?.time?.length) return "";
    const curPrefix = String(currentIso || "").slice(0, 13);
    let startIdx = curPrefix ? hourly.time.findIndex((t) => String(t).slice(0, 13) >= curPrefix) : 0;
    if (startIdx < 0) startIdx = 0;
    const slice = [];
    for (let i = startIdx; i < Math.min(hourly.time.length, startIdx + 12); i++) {
      const tStr = String(hourly.time[i] || "");
      const hh = tStr.slice(11, 13);
      const isNow = i === startIdx;
      const hInfo = weatherInfo(hourly.weather_code?.[i], hourly.is_day?.[i] ?? 1);
      const rainPct = Number(hourly.precipitation_probability?.[i] || 0);
      slice.push(`
        <div class="wx-hour${isNow ? " is-now" : ""}">
          <span class="wx-hour__time">${isNow ? "现在" : `${hh}时`}</span>
          ${weatherSvg(hInfo.kind, 26, "wx-mini")}
          <span class="wx-hour__rain">${rainPct >= 20 ? `${rainPct}%` : ""}</span>
          <span class="wx-hour__temp">${tempNumber(hourly.temperature_2m?.[i])}</span>
        </div>`);
    }
    if (!slice.length) return "";
    return `<h4 class="wx-section-title">未来 12 小时预报</h4><div class="wx-hourly">${slice.join("")}</div>`;
  }

  function renderWeatherPanel() {
    if (!activeTab || activeTab !== "weather") return;
    const city = currentCity();
    const actions = $("#sheetActions");
    actions.innerHTML = `
      <button class="btn btn--glass" type="button" id="weatherUnitToggle" title="切换摄氏度 / 华氏度">${state.unit === "f" ? "℉" : "℃"}</button>
      <button class="btn btn--glass" type="button" data-weather-refresh aria-label="刷新天气">${icon("refresh")}<span>刷新</span></button>`;

    const cityList = allCityList();
    const toolbarHtml = `
      <div class="weather-toolbar">
        <div class="weather-toolbar__row">
          <select class="select" id="panelCity" aria-label="选择城市">${cityList.map((c) => `<option value="${esc(c.id)}" ${c.id === city.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
          <button class="btn btn--glass" type="button" id="locateCityBtn" title="自动定位当前城市（优先 GPS，自动降级 IP 定位）">${icon("location")}<span>自动定位</span></button>
        </div>
        <div class="city-search-wrap">
          <input class="input" id="citySearchInput" type="text" placeholder="搜索全国及全球城市（支持中文或拼音，如 杭州 / shenzhen）…" autocomplete="off" />
          <div class="city-results" id="cityResults" hidden></div>
        </div>
      </div>`;

    let detailHtml = "";
    if (!weatherData?.current || !weatherData?.daily) {
      detailHtml = `<div class="wx-loading-box">${weatherLoading ? `正在获取「${esc(city.name)}」实时天气…` : "天气暂不可用，请点击右上角刷新重试"}</div>`;
    } else {
      const cur = weatherData.current;
      const daily = weatherData.daily;
      const info = weatherInfo(cur.weather_code, cur.is_day);
      const mins = (daily.temperature_2m_min || []).filter((n) => Number.isFinite(Number(n)));
      const maxs = (daily.temperature_2m_max || []).filter((n) => Number.isFinite(Number(n)));
      const weekMin = mins.length ? Math.min(...mins) : 0;
      const weekMax = maxs.length ? Math.max(...maxs) : 30;
      const span = Math.max(1, weekMax - weekMin);

      const forecastRows = (daily.time || []).map((date, i) => {
        const dInfo = weatherInfo(daily.weather_code?.[i], 1);
        const lo = Number(daily.temperature_2m_min?.[i] ?? 0);
        const hi = Number(daily.temperature_2m_max?.[i] ?? 0);
        const rainP = Number(daily.precipitation_probability_max?.[i] || 0);
        const leftPct = Math.max(0, Math.min(100, ((lo - weekMin) / span) * 100));
        const widthPct = Math.max(10, Math.min(100 - leftPct, ((hi - lo) / span) * 100));
        return `<div class="forecast-row">
          <span class="forecast-row__day">${dayLabel(date, i)}</span>
          <span>${weatherSvg(dInfo.kind, 24, "wx-mini")}</span>
          <span class="forecast-row__cond">${esc(dInfo.label)}${rainP >= 20 ? `<em>${rainP}%</em>` : ""}</span>
          <span class="forecast-row__min">${tempNumber(lo)}</span>
          <span class="forecast-bar"><span class="forecast-bar__fill" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></span></span>
          <span class="forecast-row__max">${tempNumber(hi)}</span>
        </div>`;
      }).join("");

      const precip = daily.precipitation_probability_max?.[0];
      const windDir = windDirLabel(cur.wind_direction_10m);
      const windStr = `${windDir ? `${windDir} ` : ""}${Math.round(cur.wind_speed_10m ?? 0)} km/h`;
      const sunrise = String(daily.sunrise?.[0] || "").slice(11, 16);
      const sunset = String(daily.sunset?.[0] || "").slice(11, 16);
      const sunText = sunrise && sunset ? `${sunrise} / ${sunset}` : "--";
      const fetchedTime = weatherData.fetchedAt
        ? new Date(weatherData.fetchedAt).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })
        : "--:--";
      const statusBadge = weatherData.demo
        ? `<span class="wx-status-tag wx-status-tag--warn">离线示例</span>`
        : (weatherData.stale
            ? `<span class="wx-status-tag wx-status-tag--warn">离线缓存</span>`
            : `<span class="wx-status-tag">实时</span>`);
      const regionSub = city.region ? ` · ${city.region}` : "";
      const hourlyHtml = buildHourlyStripHtml(weatherData.hourly, cur.time);

      detailHtml = `
        <div class="weather-hero">
          <div class="weather-hero__icon">${weatherSvg(info.kind, 86)}</div>
          <div class="weather-hero__temp">${tempValue(cur.temperature_2m)}</div>
          <div class="weather-hero__copy">
            <strong>${esc(info.label)}${statusBadge}</strong>
            <span>${esc(city.name)}${esc(regionSub)}</span>
            <span>体感 ${tempNumber(cur.apparent_temperature)} · 最高 ${tempNumber(daily.temperature_2m_max?.[0])} / 最低 ${tempNumber(daily.temperature_2m_min?.[0])}</span>
          </div>
        </div>
        ${hourlyHtml}
        <div class="weather-metrics">
          <div class="metric"><small>相对湿度</small><b>${cur.relative_humidity_2m ?? "--"}%</b></div>
          <div class="metric"><small>风向风速</small><b>${esc(windStr)}</b></div>
          <div class="metric"><small>今日降水</small><b>${precip ?? "--"}%</b></div>
          <div class="metric"><small>紫外线指数</small><b>${esc(uvLevelLabel(daily.uv_index_max?.[0]))}</b></div>
          <div class="metric"><small>日出 / 日落</small><b>${esc(sunText)}</b></div>
          <div class="metric"><small>数据更新</small><b>${esc(fetchedTime)}</b></div>
        </div>
        <h4 class="wx-section-title">未来 ${daily.time.length} 天预报</h4>
        <div class="forecast-list">${forecastRows}</div>
        <div class="weather-note">${weatherData.demo ? "⚠️ 网络暂不可达，当前为离线示例数据 · " : ""}天气数据由服务端高速代理 <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> 提供 · 每 30 分钟自动更新</div>`;
    }

    $("#sheetBody").innerHTML = `${toolbarHtml}${detailHtml}`;

    $("#weatherUnitToggle")?.addEventListener("click", () => {
      state.unit = state.unit === "f" ? "c" : "f";
      saveState();
      renderWeather();
    });
    $("#panelCity")?.addEventListener("change", (e) => {
      const picked = allCityList().find((c) => c.id === e.target.value);
      if (picked) applySelectedCity(picked);
    });
    $("#locateCityBtn")?.addEventListener("click", locateCurrentCity);
    let citySearchTimer = null;
    let lastCityResults = [];
    const cityInput = $("#citySearchInput");
    const cityBox = $("#cityResults");
    cityInput?.addEventListener("input", () => {
      clearTimeout(citySearchTimer);
      const q = cityInput.value.trim();
      if (!q) { cityBox.hidden = true; return; }
      citySearchTimer = setTimeout(async () => {
        const list = await searchCities(q);
        lastCityResults = list;
        if (!cityBox.isConnected) return;
        if (!list.length) {
          cityBox.innerHTML = `<div style="padding:8px 10px;font-size:12px;color:var(--fg-muted)">未找到匹配城市，试试去掉「市/区」或输入拼音</div>`;
        } else {
          cityBox.innerHTML = list.map((item, idx) => `
            <button class="city-result-item" type="button" data-city-pick="${idx}">
              <b>${esc(item.name)}</b>
              <small>${esc(item.region || "")}</small>
            </button>`).join("");
        }
        cityBox.hidden = false;
      }, 220);
    });
    cityBox?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-city-pick]");
      if (!btn) return;
      const picked = lastCityResults[Number(btn.dataset.cityPick)];
      if (picked) {
        cityBox.hidden = true;
        applySelectedCity(picked);
        showToast(`已切换城市：${picked.name}`);
      }
    });
  }

  /* ---------------------------------------------------------------
     Settings
     --------------------------------------------------------------- */
  function renderSettingsPanel() {
    $("#sheetActions").innerHTML = "";
    const engineOptions = ENGINE_ORDER.map((id) => `<option value="${id}" ${state.engine === id ? "selected" : ""}>${ENGINES[id].name}</option>`).join("");
    const cityOptions = allCityList().map((city) => `<option value="${esc(city.id)}" ${state.city === city.id ? "selected" : ""}>${esc(city.name)}</option>`).join("");
    const homeOptions = state.sites.map((site) => `
      <label class="home-picker__item">
        <input type="checkbox" data-home-toggle="${esc(site.id)}" ${isHomeSite(site.id) ? "checked" : ""} />
        <span>${esc(site.name)}</span>
      </label>`).join("");
    $("#sheetBody").innerHTML = `
      <div class="settings-grid">
        <section class="settings-group">
          <h3 class="settings-group__title">显示</h3>
          <div class="field">
            <label for="setName">你的昵称（留空则仅显示时段问候）</label>
            <input class="input" id="setName" type="text" maxlength="24" value="${esc(state.name)}" placeholder="例如：阿泽" autocomplete="off" />
          </div>
          <div class="field-row">
            <div class="field-row__copy">时间格式<small>24 小时制或 12 小时制</small></div>
            <div class="segmented" id="clockSeg">
              <button type="button" data-clock="24" class="${state.clock24 ? "is-active" : ""}">24 小时</button>
              <button type="button" data-clock="12" class="${!state.clock24 ? "is-active" : ""}">12 小时</button>
            </div>
          </div>
          <div class="field-row">
            <div class="field-row__copy">新标签页打开<small>点击应用或书签时在后台新标签页打开</small></div>
            <label class="switch"><input type="checkbox" id="setOpenInNewTab" aria-label="新标签页打开" ${state.openInNewTab ? "checked" : ""} /><span></span></label>
          </div>
          <div class="field-row">
            <div class="field-row__copy">显示秒数<small>在时钟旁显示实时秒数</small></div>
            <label class="switch"><input type="checkbox" id="setSeconds" aria-label="显示秒数" ${state.showSeconds ? "checked" : ""} /><span></span></label>
          </div>
        </section>

        <section class="settings-group">
          <h3 class="settings-group__title">搜索</h3>
          <div class="field">
            <label for="setEngine">默认搜索引擎</label>
            <select class="select" id="setEngine">${engineOptions}</select>
          </div>
          <div class="field-row">
            <div class="field-row__copy">最近搜索<small>${state.history.length} 条记录保存在本地</small></div>
            <button class="btn btn--glass" type="button" data-clear-history>清除</button>
          </div>
        </section>

        <section class="settings-group settings-group--wide">
          <h3 class="settings-group__title">首页应用（已固定 ${homeList().filter((id) => state.sites.some((s) => s.id === id)).length} 个）</h3>
          <div class="home-picker">${homeOptions}</div>
          <p class="weather-note">支持勾选任意数量的应用固定到首页 Dock；超出屏幕宽度时，将鼠标移至 Dock 处滚动滚轮即可左右切换查看。</p>
        </section>

        <section class="settings-group">
          <h3 class="settings-group__title">天气</h3>
          <div class="field">
            <label for="setCity">默认城市</label>
            <select class="select" id="setCity">${cityOptions}</select>
          </div>
          <div class="field-row">
            <div class="field-row__copy">温度单位<small>实时换算，无需重新加载</small></div>
            <div class="segmented" id="unitSeg">
              <button type="button" data-unit="c" class="${state.unit === "c" ? "is-active" : ""}">°C</button>
              <button type="button" data-unit="f" class="${state.unit === "f" ? "is-active" : ""}">°F</button>
            </div>
          </div>
        </section>

        <section class="settings-group">
          <h3 class="settings-group__title">壁纸</h3>
          <div class="field-row">
            <div class="field-row__copy">每天自动更换<small>从内置壁纸中按日期轮换</small></div>
            <label class="switch"><input type="checkbox" id="setAutoWall" aria-label="每天自动更换壁纸" ${state.autoWallpaper ? "checked" : ""} /><span></span></label>
          </div>
          <div class="field">
            <label>背景变暗</label>
            <div class="range-row"><input type="range" id="setDim" aria-label="背景变暗" min="0" max="75" step="1" value="${Math.round(state.dim * 100)}" /><output>${Math.round(state.dim * 100)}%</output></div>
          </div>
          <div class="field">
            <label>背景亮度</label>
            <div class="range-row"><input type="range" id="setBright" aria-label="背景亮度" min="40" max="160" step="1" value="${Math.round(state.brightness * 100)}" /><output>${Math.round(state.brightness * 100)}%</output></div>
          </div>
          <div class="field">
            <label>背景模糊</label>
            <div class="range-row"><input type="range" id="setBlur" aria-label="背景模糊" min="0" max="22" step="1" value="${state.blur}" /><output>${state.blur}px</output></div>
          </div>
        </section>

        <section class="settings-group">
          <h3 class="settings-group__title">玻璃背景</h3>
          <div class="field-row">
            <div class="field-row__copy">自动适配壁纸明暗<small>遇到亮色或白色背景时自动为首页顶部区域切换深色字体样式</small></div>
            <label class="switch"><input type="checkbox" id="setAutoContrast" aria-label="自动适配壁纸明暗" ${state.autoContrast ? "checked" : ""} /><span></span></label>
          </div>
          <div class="field">
            <label>背景透明度</label>
            <div class="range-row"><input type="range" id="setDockAlpha" aria-label="玻璃背景透明度" min="0" max="50" step="1" value="${state.dockGlassAlpha}" /><output>${state.dockGlassAlpha}%</output></div>
          </div>
          <div class="field">
            <label>背景明暗（白→黑）</label>
            <div class="range-row"><input type="range" id="setDockTone" aria-label="玻璃背景明暗" min="0" max="100" step="1" value="${state.dockGlassTone}" /><output>${state.dockGlassTone}%</output></div>
          </div>
          <div class="field-row">
            <div class="field-row__copy">深色字体<small>在亮色玻璃背景上切换为黑色文字</small></div>
            <label class="switch"><input type="checkbox" id="setTextDark" aria-label="深色字体" ${state.textTone >= 50 ? "checked" : ""} /><span></span></label>
          </div>
        </section>

        <section class="settings-group settings-group--wide">
          <h3 class="settings-group__title">数据</h3>
          <div class="settings-actions">
            <button class="btn btn--glass" type="button" data-import-bookmarks>${icon("plus")}<span>导入浏览器书签</span></button>
            <button class="btn btn--glass" type="button" data-export>${icon("upload")}<span>导出备份</span></button>
            <button class="btn btn--glass" type="button" data-import>${icon("link")}<span>导入备份</span></button>
            <button class="btn btn--danger" type="button" data-reset>${icon("trash")}<span>恢复默认</span></button>
          </div>
          <p class="weather-note">支持导入 Chrome / Edge / Firefox 导出的 HTML 书签文件；天气数据由 Open-Meteo 提供${!isExtensionEnv() ? ' · <a href="/landing" target="_blank" rel="noopener">产品介绍与扩展下载 ↗</a>' : ""}。</p>
        </section>
      </div>`;
    bindSettings();
  }

  function bindSettings() {
    $$("[data-home-toggle]").forEach((checkbox) => checkbox.addEventListener("change", (e) => {
      setHomeSite(e.target.dataset.homeToggle, e.target.checked);
    }));
    const name = $("#setName");
    name?.addEventListener("input", () => {
      state.name = name.value.trim().slice(0, 24);
      updateProfile();
      saveState();
    });
    $("#setEngine")?.addEventListener("change", (e) => {
      state.engine = e.target.value;
      updateEngineUI();
      saveState();
    });
    $("#setCity")?.addEventListener("change", (e) => {
      state.city = e.target.value;
      weatherData = null;
      saveState();
      renderWeather();
      fetchWeather(true);
    });
    $("#setOpenInNewTab")?.addEventListener("change", (e) => {
      state.openInNewTab = e.target.checked;
      saveState();
      showToast(state.openInNewTab ? "已设为新标签页打开" : "已设为当前页打开");
    });
    $("#setSeconds")?.addEventListener("change", (e) => {
      state.showSeconds = e.target.checked;
      saveState();
      updateClock();
    });
    $$("#clockSeg [data-clock]").forEach((btn) => btn.addEventListener("click", () => {
      state.clock24 = btn.dataset.clock === "24";
      $$("#clockSeg [data-clock]").forEach((b) => b.classList.toggle("is-active", b === btn));
      saveState();
      updateClock();
    }));
    $$("#unitSeg [data-unit]").forEach((btn) => btn.addEventListener("click", () => {
      state.unit = btn.dataset.unit;
      $$("#unitSeg [data-unit]").forEach((b) => b.classList.toggle("is-active", b === btn));
      saveState();
      renderWeather();
    }));
    $("#setAutoWall")?.addEventListener("change", (e) => {
      state.autoWallpaper = e.target.checked;
      saveState();
      if (state.autoWallpaper) showToast("将在下次打开时按日期更换壁纸");
    });
    const dim = $("#setDim");
    const bright = $("#setBright");
    const blur = $("#setBlur");
    dim?.addEventListener("input", () => {
      state.dim = Number(dim.value) / 100;
      dim.closest(".range-row").querySelector("output").textContent = `${dim.value}%`;
      applyWallpaperFilters();
    });
    dim?.addEventListener("change", saveState);
    bright?.addEventListener("input", () => {
      state.brightness = Number(bright.value) / 100;
      bright.closest(".range-row").querySelector("output").textContent = `${bright.value}%`;
      applyWallpaperFilters();
    });
    bright?.addEventListener("change", saveState);
    blur?.addEventListener("input", () => {
      state.blur = Number(blur.value);
      blur.closest(".range-row").querySelector("output").textContent = `${blur.value}px`;
      applyWallpaperFilters();
    });
    blur?.addEventListener("change", saveState);
    const dockAlpha = $("#setDockAlpha");
    const dockTone = $("#setDockTone");
    dockAlpha?.addEventListener("input", () => {
      state.dockGlassAlpha = Number(dockAlpha.value);
      dockAlpha.closest(".range-row").querySelector("output").textContent = `${dockAlpha.value}%`;
      applyGlass();
    });
    dockAlpha?.addEventListener("change", saveState);
    dockTone?.addEventListener("input", () => {
      state.dockGlassTone = Number(dockTone.value);
      dockTone.closest(".range-row").querySelector("output").textContent = `${dockTone.value}%`;
      applyGlass();
    });
    dockTone?.addEventListener("change", saveState);
    const autoContrast = $("#setAutoContrast");
    const textDark = $("#setTextDark");
    autoContrast?.addEventListener("change", () => {
      state.autoContrast = autoContrast.checked;
      if (state.autoContrast && state.textTone >= 50) {
        state.textTone = 0;
        if (textDark) textDark.checked = false;
        applyGlass();
      } else {
        applyAdaptiveContrast();
      }
      if (state.autoContrast && (!lastWallSample || lastWallSample.failed)) {
        analyzeWallpaperContrast(currentWallUrl || wallpaperUrl());
      }
      saveState();
      showToast(state.autoContrast ? "已开启自动适配：浅色背景自动切换深色字体" : "已关闭自动适配");
    });
    textDark?.addEventListener("change", () => {
      state.textTone = textDark.checked ? 100 : 0;
      if (textDark.checked && state.autoContrast) {
        state.autoContrast = false;
        if (autoContrast) autoContrast.checked = false;
      }
      applyGlass();
      saveState();
    });
    $("[data-clear-history]")?.addEventListener("click", (e) => {
      state.history = [];
      saveState();
      const copy = e.currentTarget.closest(".field-row")?.querySelector(".field-row__copy small");
      if (copy) copy.textContent = "0 条记录保存在本地";
      showToast("最近搜索已清除");
    });
    $("[data-import-bookmarks]")?.addEventListener("click", importBookmarks);
    $("[data-export]")?.addEventListener("click", exportData);
    $("[data-import]")?.addEventListener("click", importData);
    $("[data-reset]")?.addEventListener("click", resetData);
    $("[data-settings-done]")?.addEventListener("click", closePanel);
  }

  /* ---------------------------------------------------------------
     Data import / export
     --------------------------------------------------------------- */
  function exportData() {
    const safeCustom = state.customWallpaper && !state.customWallpaper.startsWith("blob:")
      ? state.customWallpaper
      : undefined;
    const payload = { ...state, customWallpaper: safeCustom, _customWallInIdb: undefined, _isFreshVisitor: undefined, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "qingtab-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    showToast("备份已导出");
  }

  function importBookmarks() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".html,.htm,text/html";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const html = String(reader.result || "");
          const doc = new DOMParser().parseFromString(html, "text/html");
          const anchors = Array.from(doc.querySelectorAll("a[href]"));
          if (!anchors.length) {
            showToast("未在文件中找到可导入的书签链接", "error");
            return;
          }
          const existingUrls = new Set(
            state.sites.map((s) => String(s.url || "").replace(/\/+$/, "").toLowerCase())
          );
          let added = 0;
          let skipped = 0;
          const MAX_BATCH = 150;
          const now = Date.now();
          for (const a of anchors) {
            if (added >= MAX_BATCH) break;
            const rawUrl = String(a.getAttribute("href") || "").trim();
            if (!safeSiteUrl(rawUrl)) continue;
            const norm = rawUrl.replace(/\/+$/, "").toLowerCase();
            if (existingUrls.has(norm)) {
              skipped++;
              continue;
            }
            existingUrls.add(norm);
            const host = hostOf(rawUrl);
            const matched = matchLibraryByHost(host);
            const rawName = (a.textContent || "").trim().replace(/\s+/g, " ") || matched?.name || host;
            const name = rawName.slice(0, 24);
            const g = matched ? [matched.g1, matched.g2] : gradientFor(name || host);
            state.sites.push({
              id: `bm_${now}_${added}`,
              name,
              url: rawUrl,
              ...(matched ? { icon: matched.icon } : { favicon: faviconUrlFor(host) }),
              g1: g[0],
              g2: g[1]
            });
            added++;
          }
          if (!added) {
            showToast(skipped ? `书签均已存在（跳过 ${skipped} 个重复）` : "没有可导入的新书签");
            return;
          }
          saveState();
          renderAppDock();
          renderAppsView();
          if (activeTab === "settings") renderSettingsPanel();
          showToast(skipped ? `已导入 ${added} 个书签（跳过 ${skipped} 个重复）` : `已成功导入 ${added} 个书签`);
        } catch {
          showToast("书签文件解析失败，请使用浏览器导出的 HTML 书签文件", "error");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  function importData() {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "application/json,.json";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (!imported || typeof imported !== "object" || !Array.isArray(imported.sites)) throw new Error();
          const next = { ...DEFAULT_STATE, ...imported };
          const custom = typeof imported.customWallpaper === "string" ? imported.customWallpaper : "";
          next.customWallpaper = custom && (/^data:image\//i.test(custom) || safeSiteUrl(custom)) ? custom : "";
          next.sites = next.sites.filter((site) => site && site.name && site.url && safeSiteUrl(site.url)).map((site) => ({ ...site, id: site.id || `s${Date.now()}${Math.random().toString(36).slice(2, 5)}` }));
          next.history = Array.isArray(next.history) ? next.history.slice(0, 8) : [];
          next.engine = ENGINES[next.engine] ? next.engine : "bing";
          next.city = CITIES.some((c) => c.id === next.city) ? next.city : "shanghai";
          next.dim = Math.min(.75, Math.max(0, Number(next.dim) || 0));
          next.blur = Math.min(22, Math.max(0, Number(next.blur) || 0));
          state = next;
          if (state.customWallpaper) {
            try { localStorage.setItem(KEY_CUSTOM, state.customWallpaper); } catch {}
          } else localStorage.removeItem(KEY_CUSTOM);
          saveState();
          showToast("备份已导入，即将刷新");
          setTimeout(() => location.reload(), 600);
        } catch {
          showToast("备份文件格式不正确", "error");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }

  function resetData() {
    if (!confirm("确定要清空所有自定义数据并恢复默认吗？")) return;
    try {
      localStorage.removeItem(KEY_STATE);
      localStorage.removeItem(KEY_CUSTOM);
      localStorage.removeItem(KEY_WEATHER);
    } catch {}
    idbDeleteWallpaper().finally(() => location.reload());
  }

  /* ---------------------------------------------------------------
     Search
     --------------------------------------------------------------- */
  function updateEngineUI() {
    const engine = ENGINES[state.engine] || ENGINES.bing;
    $("#engineLabel").textContent = engine.short;
    $("#searchInput").placeholder = "搜索或输入网址";
  }

  function looksLikeUrl(value) {
    const raw = value.trim();
    if (!raw || /\s/.test(raw)) return false;
    return /^https?:\/\//i.test(raw) || /^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(raw);
  }

  function normalizeUrl(value) {
    let raw = value.trim();
    if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
    return new URL(raw).href;
  }

  function addHistory(query) {
    if (!query) return;
    state.history = [query, ...state.history.filter((item) => item !== query)].slice(0, 6);
    saveState();
  }

  let liveSuggestions = [];
  let suggestQuerySeq = 0;
  let suggestTimer = null;
  let suggestActiveIdx = -1;

  function renderSuggest(query = "", remoteList = null) {
    const box = $("#searchSuggest");
    if (!box) return;
    if (Array.isArray(remoteList)) liveSuggestions = remoteList;
    else if (!query.trim()) liveSuggestions = [];
    suggestActiveIdx = -1;

    const q = query.trim().toLowerCase();
    const recent = state.history.filter((item) => !q || item.toLowerCase().includes(q)).slice(0, 4);
    const mergedRemote = liveSuggestions
      .filter((item) => item && !recent.some((r) => r.toLowerCase() === item.toLowerCase()))
      .slice(0, 5);

    let html = "";
    if (query && looksLikeUrl(query)) {
      html += `<button class="suggest-item" type="button" data-suggest-url="${esc(query)}">${icon("link")}<span>打开 ${esc(query)}</span></button>`;
    }
    if (mergedRemote.length) {
      html += `<div class="suggest-label">搜索联想</div>`;
      html += mergedRemote.map((item) => `<button class="suggest-item" type="button" data-suggest="${esc(item)}">${icon("search")}<span>${esc(item)}</span></button>`).join("");
    }
    if (recent.length) {
      html += `<div class="suggest-label">最近搜索</div>`;
      html += recent.map((item) => `<button class="suggest-item" type="button" data-suggest="${esc(item)}">${icon("clock")}<span>${esc(item)}</span></button>`).join("");
    }
    if (!html) {
      box.classList.remove("is-open");
      $("#topCenter")?.classList.remove("is-suggest-open");
      return;
    }
    box.innerHTML = html;
    box.classList.add("is-open");
    $("#topCenter")?.classList.add("is-suggest-open");

    if (remoteList === null && query.trim() && apiAvailable()) {
      clearTimeout(suggestTimer);
      const seq = ++suggestQuerySeq;
      const raw = query.trim();
      suggestTimer = setTimeout(async () => {
        try {
          const res = await fetch(`${apiUrl("/api/proxy/suggest")}?q=${encodeURIComponent(raw)}&engine=${encodeURIComponent(state.engine)}`);
          if (!res.ok || seq !== suggestQuerySeq) return;
          const data = await res.json();
          if (document.activeElement === $("#searchInput") && $("#searchInput").value.trim() === raw) {
            renderSuggest(raw, Array.isArray(data.suggestions) ? data.suggestions : []);
          }
        } catch {}
      }, 170);
    }
  }

  function hideSuggest() {
    suggestActiveIdx = -1;
    $("#searchSuggest")?.classList.remove("is-open");
    $("#topCenter")?.classList.remove("is-suggest-open");
  }

  function submitSearch(query, forceNewTab = false) {
    const value = query.trim();
    if (!value) return;
    addHistory(value);
    sendEvent("search", state.engine);
    let targetUrl = "";
    if (looksLikeUrl(value)) {
      try { targetUrl = normalizeUrl(value); } catch {}
    }
    if (!targetUrl) {
      const engine = ENGINES[state.engine] || ENGINES.bing;
      targetUrl = engine.url + encodeURIComponent(value);
    }
    if (forceNewTab) window.open(targetUrl, "_blank", "noopener,noreferrer");
    else window.location.href = targetUrl;
  }

  function cycleEngine() {
    const index = ENGINE_ORDER.indexOf(state.engine);
    state.engine = ENGINE_ORDER[(index + 1) % ENGINE_ORDER.length];
    updateEngineUI();
    saveState();
    showToast(`搜索引擎：${ENGINES[state.engine].name}`);
    if (activeTab === "settings") renderSettingsPanel();
  }

  /* ---------------------------------------------------------------
     Toast
     --------------------------------------------------------------- */
  function showToast(message, type = "ok") {
    const toast = $("#toast");
    const use = toast.querySelector(".toast__icon use");
    use?.setAttribute("href", type === "error" ? "#i-x" : "#i-check");
    $("#toastMsg").textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2500);
  }

  /* ---------------------------------------------------------------
     Curated Site & Monochrome SVG Icon Library + Smart Modal
     --------------------------------------------------------------- */
  const ICON_LIBRARY = [
    // AI 与搜索
    { id: "chatgpt", label: "ChatGPT" },
    { id: "claude", label: "Claude" },
    { id: "gemini", label: "Gemini" },
    { id: "deepseek", label: "DeepSeek" },
    { id: "kimi", label: "Kimi" },
    { id: "doubao", label: "豆包" },
    { id: "tongyi", label: "通义千问" },
    { id: "perplexity", label: "Perplexity" },
    { id: "huggingface", label: "HuggingFace" },
    { id: "ollama", label: "Ollama" },
    { id: "google", label: "Google" },
    { id: "baidu", label: "百度" },
    { id: "bing", label: "Bing" },
    { id: "duckduckgo", label: "DuckDuckGo" },
    { id: "deepl", label: "DeepL" },
    { id: "googletranslate", label: "Google 翻译" },
    { id: "wikipedia", label: "维基百科" },
    // 影音与音乐
    { id: "bilibili", label: "哔哩哔哩" },
    { id: "youtube", label: "YouTube" },
    { id: "netflix", label: "Netflix" },
    { id: "apple", label: "Apple" },
    { id: "douyin", label: "抖音" },
    { id: "tiktok", label: "TikTok" },
    { id: "kuaishou", label: "快手" },
    { id: "iqiyi", label: "爱奇艺" },
    { id: "youku", label: "优酷" },
    { id: "douyu", label: "斗鱼" },
    { id: "huya", label: "虎牙" },
    { id: "twitch", label: "Twitch" },
    { id: "vimeo", label: "Vimeo" },
    { id: "imdb", label: "IMDb" },
    { id: "spotify", label: "Spotify" },
    { id: "netease", label: "网易云音乐" },
    { id: "qqmusic", label: "QQ 音乐" },
    { id: "kugou", label: "酷狗音乐" },
    { id: "ximalaya", label: "喜马拉雅" },
    { id: "applemusic", label: "Apple Music" },
    { id: "youtubemusic", label: "YT Music" },
    { id: "soundcloud", label: "SoundCloud" },
    // 社交与资讯
    { id: "wechat", label: "微信" },
    { id: "qq", label: "QQ" },
    { id: "zhihu", label: "知乎" },
    { id: "xiaohongshu", label: "小红书" },
    { id: "weibo", label: "微博" },
    { id: "sinaweibo", label: "新浪微博" },
    { id: "douban", label: "豆瓣" },
    { id: "x", label: "X / Twitter" },
    { id: "telegram", label: "Telegram" },
    { id: "discord", label: "Discord" },
    { id: "instagram", label: "Instagram" },
    { id: "reddit", label: "Reddit" },
    { id: "facebook", label: "Facebook" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "linkedin", label: "LinkedIn" },
    { id: "pinterest", label: "Pinterest" },
    { id: "threads", label: "Threads" },
    { id: "bluesky", label: "Bluesky" },
    { id: "mastodon", label: "Mastodon" },
    { id: "line", label: "LINE" },
    { id: "medium", label: "Medium" },
    { id: "substack", label: "Substack" },
    { id: "quora", label: "Quora" },
    // 开发与云服务
    { id: "github", label: "GitHub" },
    { id: "gitlab", label: "GitLab" },
    { id: "gitee", label: "Gitee" },
    { id: "bitbucket", label: "Bitbucket" },
    { id: "juejin", label: "稀土掘金" },
    { id: "csdn", label: "CSDN" },
    { id: "v2ex", label: "V2EX" },
    { id: "stackoverflow", label: "StackOverflow" },
    { id: "codepen", label: "CodePen" },
    { id: "replit", label: "Replit" },
    { id: "npm", label: "npm" },
    { id: "docker", label: "Docker" },
    { id: "kubernetes", label: "Kubernetes" },
    { id: "linux", label: "Linux" },
    { id: "vercel", label: "Vercel" },
    { id: "cloudflare", label: "Cloudflare" },
    { id: "netlify", label: "Netlify" },
    { id: "supabase", label: "Supabase" },
    { id: "firebase", label: "Firebase" },
    { id: "amazonaws", label: "AWS" },
    { id: "googlecloud", label: "Google Cloud" },
    { id: "digitalocean", label: "DigitalOcean" },
    { id: "alibabacloud", label: "阿里云" },
    { id: "tencentcloud", label: "腾讯云" },
    { id: "huawei", label: "华为云" },
    { id: "postman", label: "Postman" },
    // 效率办公与设计
    { id: "figma", label: "Figma" },
    { id: "notion", label: "Notion" },
    { id: "feishu", label: "飞书" },
    { id: "dingtalk", label: "钉钉" },
    { id: "yuque", label: "语雀" },
    { id: "wps", label: "WPS" },
    { id: "obsidian", label: "Obsidian" },
    { id: "evernote", label: "印象笔记" },
    { id: "linear", label: "Linear" },
    { id: "jira", label: "Jira" },
    { id: "slack", label: "Slack" },
    { id: "zoom", label: "Zoom" },
    { id: "trello", label: "Trello" },
    { id: "airtable", label: "Airtable" },
    { id: "miro", label: "Miro" },
    { id: "canva", label: "Canva" },
    { id: "dribbble", label: "Dribbble" },
    { id: "behance", label: "Behance" },
    { id: "unsplash", label: "Unsplash" },
    { id: "pixabay", label: "Pixabay" },
    { id: "blender", label: "Blender" },
    // 网盘邮箱与安全
    { id: "alipan", label: "阿里云盘" },
    { id: "baidupan", label: "百度网盘" },
    { id: "pan", label: "通用云盘" },
    { id: "googledrive", label: "Google Drive" },
    { id: "dropbox", label: "Dropbox" },
    { id: "icloud", label: "iCloud" },
    { id: "gmail", label: "Gmail" },
    { id: "qqmail", label: "QQ 邮箱" },
    { id: "outlook", label: "Outlook" },
    { id: "protonmail", label: "ProtonMail" },
    { id: "1password", label: "1Password" },
    { id: "bitwarden", label: "Bitwarden" },
    // 购物支付与生活
    { id: "taobao", label: "淘宝" },
    { id: "jd", label: "京东" },
    { id: "pinduoduo", label: "拼多多" },
    { id: "amazon", label: "Amazon" },
    { id: "ebay", label: "eBay" },
    { id: "shopify", label: "Shopify" },
    { id: "alipay", label: "支付宝" },
    { id: "paypal", label: "PayPal" },
    { id: "stripe", label: "Stripe" },
    { id: "meituan", label: "美团" },
    { id: "eleme", label: "饿了么" },
    { id: "ctrip", label: "携程" },
    { id: "xiaomi", label: "小米" },
    // 游戏娱乐
    { id: "steam", label: "Steam" },
    { id: "epicgames", label: "Epic Games" },
    { id: "playstation", label: "PlayStation" },
    { id: "nintendo", label: "Nintendo" },
    { id: "xbox", label: "Xbox" },
    { id: "roblox", label: "Roblox" },
    { id: "itchdotio", label: "itch.io" },
    // 通用分类矢量图标
    { id: "cat-ai", label: "AI 智能" },
    { id: "cat-code", label: "代码开发" },
    { id: "cat-video", label: "影音直播" },
    { id: "cat-music", label: "音乐播客" },
    { id: "cat-book", label: "阅读文档" },
    { id: "cat-tool", label: "效率工具" },
    { id: "cat-cloud", label: "云服务" },
    { id: "cat-mail", label: "邮箱通讯" },
    { id: "cat-news", label: "资讯博客" },
    { id: "cat-shop", label: "购物商城" },
    { id: "cat-game", label: "游戏娱乐" },
    { id: "cat-globe", label: "通用网页" }
  ];

  const SITE_LIBRARY = [
    // AI
    { name: "ChatGPT", url: "https://chatgpt.com", domains: ["chatgpt.com", "chat.openai.com", "openai.com"], icon: "chatgpt", g1: "#10a37f", g2: "#074c3a", cat: "AI" },
    { name: "Claude", url: "https://claude.ai", domains: ["claude.ai", "anthropic.com"], icon: "claude", g1: "#d97757", g2: "#732c16", cat: "AI" },
    { name: "DeepSeek", url: "https://chat.deepseek.com", domains: ["deepseek.com", "chat.deepseek.com"], icon: "deepseek", g1: "#4d6bfe", g2: "#16247a", cat: "AI" },
    { name: "Gemini", url: "https://gemini.google.com", domains: ["gemini.google.com", "aistudio.google.com"], icon: "gemini", g1: "#4b8df8", g2: "#5b21b6", cat: "AI" },
    { name: "Kimi", url: "https://kimi.moonshot.cn", domains: ["kimi.moonshot.cn", "kimi.ai"], icon: "kimi", g1: "#3b82f6", g2: "#0f172a", cat: "AI" },
    { name: "豆包", url: "https://www.doubao.com", domains: ["doubao.com"], icon: "doubao", g1: "#38bdf8", g2: "#1d4ed8", cat: "AI" },
    { name: "通义千问", url: "https://tongyi.aliyun.com", domains: ["tongyi.aliyun.com", "qianwen.aliyun.com"], icon: "tongyi", g1: "#6366f1", g2: "#2e1065", cat: "AI" },
    { name: "Perplexity", url: "https://www.perplexity.ai", domains: ["perplexity.ai"], icon: "perplexity", g1: "#22b8cf", g2: "#0b3948", cat: "AI" },
    { name: "HuggingFace", url: "https://huggingface.co", domains: ["huggingface.co"], icon: "huggingface", g1: "#ffb703", g2: "#9a5800", cat: "AI" },
    { name: "Ollama", url: "https://ollama.com", domains: ["ollama.com"], icon: "ollama", g1: "#3c3c44", g2: "#0a0a0d", cat: "AI" },
    // 开发
    { name: "GitHub", url: "https://github.com", domains: ["github.com"], icon: "github", g1: "#3c3c44", g2: "#08080a", cat: "开发" },
    { name: "GitLab", url: "https://gitlab.com", domains: ["gitlab.com"], icon: "gitlab", g1: "#fc6d26", g2: "#7a2400", cat: "开发" },
    { name: "稀土掘金", url: "https://juejin.cn", domains: ["juejin.cn"], icon: "juejin", g1: "#1e80ff", g2: "#093a85", cat: "开发" },
    { name: "CSDN", url: "https://www.csdn.net", domains: ["csdn.net"], icon: "csdn", g1: "#fc5531", g2: "#7d1c08", cat: "开发" },
    { name: "Gitee", url: "https://gitee.com", domains: ["gitee.com"], icon: "gitee", g1: "#d9232a", g2: "#61090d", cat: "开发" },
    { name: "V2EX", url: "https://www.v2ex.com", domains: ["v2ex.com"], icon: "v2ex", g1: "#3a3d46", g2: "#101218", cat: "开发" },
    { name: "StackOverflow", url: "https://stackoverflow.com", domains: ["stackoverflow.com"], icon: "stackoverflow", g1: "#f48024", g2: "#7d3500", cat: "开发" },
    { name: "Vercel", url: "https://vercel.com", domains: ["vercel.com"], icon: "vercel", g1: "#323238", g2: "#060608", cat: "开发" },
    { name: "Cloudflare", url: "https://dash.cloudflare.com", domains: ["cloudflare.com", "dash.cloudflare.com"], icon: "cloudflare", g1: "#f48120", g2: "#913b00", cat: "开发" },
    { name: "阿里云", url: "https://www.aliyun.com", domains: ["aliyun.com", "alibabacloud.com"], icon: "alibabacloud", g1: "#ff6a00", g2: "#8c3300", cat: "开发" },
    { name: "腾讯云", url: "https://cloud.tencent.com", domains: ["cloud.tencent.com"], icon: "tencentcloud", g1: "#00a4ff", g2: "#00478f", cat: "开发" },
    { name: "Docker", url: "https://hub.docker.com", domains: ["docker.com", "hub.docker.com"], icon: "docker", g1: "#2496ed", g2: "#09437a", cat: "开发" },
    { name: "Supabase", url: "https://supabase.com", domains: ["supabase.com"], icon: "supabase", g1: "#3ecf8e", g2: "#0d5938", cat: "开发" },
    { name: "CodePen", url: "https://codepen.io", domains: ["codepen.io"], icon: "codepen", g1: "#3a3a42", g2: "#0c0c10", cat: "开发" },
    { name: "MDN 文档", url: "https://developer.mozilla.org", domains: ["developer.mozilla.org"], icon: "cat-code", g1: "#2563eb", g2: "#0b193d", cat: "开发" },
    // 效率
    { name: "Figma", url: "https://www.figma.com", domains: ["figma.com"], icon: "figma", g1: "#ff7066", g2: "#8f4bff", cat: "效率" },
    { name: "Notion", url: "https://www.notion.so", domains: ["notion.so", "notion.site"], icon: "notion", g1: "#303036", g2: "#0b0b0d", cat: "效率" },
    { name: "飞书", url: "https://www.feishu.cn", domains: ["feishu.cn", "larksuite.com"], icon: "feishu", g1: "#00d6b9", g2: "#0057c2", cat: "效率" },
    { name: "钉钉", url: "https://www.dingtalk.com", domains: ["dingtalk.com"], icon: "dingtalk", g1: "#1890ff", g2: "#0046a8", cat: "效率" },
    { name: "语雀", url: "https://www.yuque.com", domains: ["yuque.com"], icon: "yuque", g1: "#00b96b", g2: "#005934", cat: "效率" },
    { name: "WPS", url: "https://www.wps.cn", domains: ["wps.cn", "kdocs.cn"], icon: "wps", g1: "#ff4f4f", g2: "#9e1414", cat: "效率" },
    { name: "Canva", url: "https://www.canva.com", domains: ["canva.com", "canva.cn"], icon: "canva", g1: "#00c4cc", g2: "#5a29c8", cat: "效率" },
    { name: "Obsidian", url: "https://obsidian.md", domains: ["obsidian.md"], icon: "obsidian", g1: "#7c3aed", g2: "#2e1065", cat: "效率" },
    { name: "Linear", url: "https://linear.app", domains: ["linear.app"], icon: "linear", g1: "#5e6ad2", g2: "#1d2259", cat: "效率" },
    { name: "Slack", url: "https://slack.com", domains: ["slack.com"], icon: "slack", g1: "#611f69", g2: "#2a0830", cat: "效率" },
    { name: "DeepL", url: "https://www.deepl.com", domains: ["deepl.com"], icon: "deepl", g1: "#0f2b46", g2: "#04111f", cat: "效率" },
    { name: "Gmail", url: "https://mail.google.com", domains: ["mail.google.com", "gmail.com"], icon: "gmail", g1: "#ff5a5f", g2: "#a80012", cat: "效率" },
    { name: "QQ 邮箱", url: "https://mail.qq.com", domains: ["mail.qq.com"], icon: "qqmail", g1: "#2e8bff", g2: "#0a3f96", cat: "效率" },
    { name: "Outlook", url: "https://outlook.live.com", domains: ["outlook.live.com", "outlook.com"], icon: "outlook", g1: "#0078d4", g2: "#003970", cat: "效率" },
    { name: "阿里云盘", url: "https://www.alipan.com", domains: ["alipan.com", "aliyundrive.com"], icon: "alipan", g1: "#6366f1", g2: "#2e1065", cat: "效率" },
    { name: "百度网盘", url: "https://pan.baidu.com", domains: ["pan.baidu.com"], icon: "baidupan", g1: "#2b7cff", g2: "#0a3591", cat: "效率" },
    { name: "Google Drive", url: "https://drive.google.com", domains: ["drive.google.com"], icon: "googledrive", g1: "#34a853", g2: "#134e26", cat: "效率" },
    { name: "Dribbble", url: "https://dribbble.com", domains: ["dribbble.com"], icon: "dribbble", g1: "#ea4c89", g2: "#7a143e", cat: "效率" },
    { name: "Unsplash", url: "https://unsplash.com", domains: ["unsplash.com"], icon: "unsplash", g1: "#35353d", g2: "#08080b", cat: "效率" },
    { name: "Google", url: "https://www.google.com", domains: ["google.com"], icon: "google", g1: "#4285f4", g2: "#0b2a6b", cat: "效率" },
    { name: "百度", url: "https://www.baidu.com", domains: ["baidu.com"], icon: "baidu", g1: "#2932e1", g2: "#08105a", cat: "效率" },
    { name: "Bing", url: "https://www.bing.com", domains: ["bing.com"], icon: "bing", g1: "#008373", g2: "#003d36", cat: "效率" },
    { name: "维基百科", url: "https://zh.wikipedia.org", domains: ["wikipedia.org"], icon: "wikipedia", g1: "#45474f", g2: "#101116", cat: "效率" },
    // 影音
    { name: "哔哩哔哩", url: "https://www.bilibili.com", domains: ["bilibili.com"], icon: "bilibili", g1: "#ff94b7", g2: "#328cce", cat: "影音" },
    { name: "YouTube", url: "https://www.youtube.com", domains: ["youtube.com", "youtu.be"], icon: "youtube", g1: "#ff4d5d", g2: "#8d0019", cat: "影音" },
    { name: "Netflix", url: "https://www.netflix.com", domains: ["netflix.com"], icon: "netflix", g1: "#8a0a1b", g2: "#0a0a0c", cat: "影音" },
    { name: "Apple TV+", url: "https://tv.apple.com", domains: ["apple.com", "tv.apple.com"], icon: "apple", g1: "#44444c", g2: "#050506", cat: "影音" },
    { name: "抖音", url: "https://www.douyin.com", domains: ["douyin.com"], icon: "douyin", g1: "#24242e", g2: "#050507", cat: "影音" },
    { name: "快手", url: "https://www.kuaishou.com", domains: ["kuaishou.com"], icon: "kuaishou", g1: "#ff4906", g2: "#8f1f00", cat: "影音" },
    { name: "爱奇艺", url: "https://www.iqiyi.com", domains: ["iqiyi.com"], icon: "iqiyi", g1: "#00be06", g2: "#005c03", cat: "影音" },
    { name: "优酷", url: "https://www.youku.com", domains: ["youku.com"], icon: "youku", g1: "#1890ff", g2: "#851068", cat: "影音" },
    { name: "斗鱼", url: "https://www.douyu.com", domains: ["douyu.com"], icon: "douyu", g1: "#ff7700", g2: "#8f3800", cat: "影音" },
    { name: "虎牙", url: "https://www.huya.com", domains: ["huya.com"], icon: "huya", g1: "#ffa200", g2: "#995200", cat: "影音" },
    { name: "Twitch", url: "https://www.twitch.tv", domains: ["twitch.tv"], icon: "twitch", g1: "#9146ff", g2: "#3b1085", cat: "影音" },
    { name: "Spotify", url: "https://open.spotify.com", domains: ["spotify.com", "open.spotify.com"], icon: "spotify", g1: "#46e77f", g2: "#087033", cat: "影音" },
    { name: "网易云音乐", url: "https://music.163.com", domains: ["music.163.com"], icon: "netease", g1: "#e60026", g2: "#6b0013", cat: "影音" },
    { name: "QQ 音乐", url: "https://y.qq.com", domains: ["y.qq.com"], icon: "qqmusic", g1: "#31c27c", g2: "#0d5e38", cat: "影音" },
    { name: "喜马拉雅", url: "https://www.ximalaya.com", domains: ["ximalaya.com"], icon: "ximalaya", g1: "#f86442", g2: "#8c240d", cat: "影音" },
    { name: "Steam", url: "https://store.steampowered.com", domains: ["steampowered.com", "steamcommunity.com"], icon: "steam", g1: "#2a475e", g2: "#0b141f", cat: "影音" },
    { name: "Epic Games", url: "https://store.epicgames.com", domains: ["epicgames.com"], icon: "epicgames", g1: "#3c3c44", g2: "#09090c", cat: "影音" },
    // 社区
    { name: "知乎", url: "https://www.zhihu.com", domains: ["zhihu.com"], icon: "zhihu", g1: "#1772f6", g2: "#043a85", cat: "社区" },
    { name: "小红书", url: "https://www.xiaohongshu.com", domains: ["xiaohongshu.com"], icon: "xiaohongshu", g1: "#ff2442", g2: "#7a0018", cat: "社区" },
    { name: "微博", url: "https://weibo.com", domains: ["weibo.com"], icon: "weibo", g1: "#ffc400", g2: "#a8002a", cat: "社区" },
    { name: "豆瓣", url: "https://www.douban.com", domains: ["douban.com"], icon: "douban", g1: "#00b51d", g2: "#00570e", cat: "社区" },
    { name: "微信读书", url: "https://weread.qq.com", domains: ["weread.qq.com"], icon: "wechat", g1: "#2dc100", g2: "#0b6100", cat: "社区" },
    { name: "X", url: "https://x.com", domains: ["x.com", "twitter.com"], icon: "x", g1: "#2f2f33", g2: "#050506", cat: "社区" },
    { name: "Telegram", url: "https://web.telegram.org", domains: ["telegram.org", "t.me"], icon: "telegram", g1: "#2aabee", g2: "#105587", cat: "社区" },
    { name: "Discord", url: "https://discord.com", domains: ["discord.com"], icon: "discord", g1: "#5865f2", g2: "#20275c", cat: "社区" },
    { name: "Reddit", url: "https://www.reddit.com", domains: ["reddit.com"], icon: "reddit", g1: "#ff4500", g2: "#6b1d00", cat: "社区" },
    { name: "Instagram", url: "https://www.instagram.com", domains: ["instagram.com"], icon: "instagram", g1: "#ff5a8a", g2: "#7a1fa0", cat: "社区" },
    { name: "LinkedIn", url: "https://www.linkedin.com", domains: ["linkedin.com"], icon: "linkedin", g1: "#0a66c2", g2: "#042c57", cat: "社区" },
    { name: "Pinterest", url: "https://www.pinterest.com", domains: ["pinterest.com"], icon: "pinterest", g1: "#e60023", g2: "#6e0011", cat: "社区" },
    { name: "Medium", url: "https://medium.com", domains: ["medium.com"], icon: "medium", g1: "#35353c", g2: "#070709", cat: "社区" },
    // 购物
    { name: "淘宝", url: "https://www.taobao.com", domains: ["taobao.com", "tmall.com"], icon: "taobao", g1: "#ff5000", g2: "#8a2b00", cat: "购物" },
    { name: "京东", url: "https://www.jd.com", domains: ["jd.com"], icon: "jd", g1: "#e1251b", g2: "#750c07", cat: "购物" },
    { name: "拼多多", url: "https://www.pinduoduo.com", domains: ["pinduoduo.com"], icon: "pinduoduo", g1: "#e02e24", g2: "#750f0a", cat: "购物" },
    { name: "Amazon", url: "https://www.amazon.com", domains: ["amazon.com", "amazon.cn"], icon: "amazon", g1: "#ff9900", g2: "#5c3a00", cat: "购物" },
    { name: "美团", url: "https://www.meituan.com", domains: ["meituan.com"], icon: "meituan", g1: "#ffc300", g2: "#8a5a00", cat: "购物" },
    { name: "携程", url: "https://www.ctrip.com", domains: ["ctrip.com"], icon: "ctrip", g1: "#2577e3", g2: "#0a3373", cat: "购物" },
    { name: "支付宝", url: "https://www.alipay.com", domains: ["alipay.com"], icon: "alipay", g1: "#1677ff", g2: "#063385", cat: "购物" },
    { name: "小米商城", url: "https://www.mi.com", domains: ["mi.com"], icon: "xiaomi", g1: "#ff6900", g2: "#8a3200", cat: "购物" }
  ];

  const SITE_LIB_CATS = ["全部", "AI", "开发", "效率", "影音", "社区", "购物"];

  const COLOR_SWATCHES = [
    ["#44444c", "#0a0a0d"],
    ["#1e80ff", "#093a85"],
    ["#10a37f", "#074c3a"],
    ["#ff4d5d", "#8d0019"],
    ["#ff7066", "#8f4bff"],
    ["#6366f1", "#2e1065"],
    ["#f48120", "#8a3600"],
    ["#00b96b", "#005934"],
    ["#2aabee", "#105587"],
    ["#ff5a8a", "#7a1fa0"]
  ];

  function matchLibraryByHost(host) {
    const clean = String(host || "").trim().toLowerCase().replace(/^www\./, "");
    if (!clean) return null;
    for (const item of SITE_LIBRARY) {
      for (const d of item.domains || []) {
        if (clean === d || clean.endsWith(`.${d}`)) return item;
      }
    }
    return null;
  }

  function darkenHex(hex, ratio = 0.42) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return "#111114";
    const r = Math.round(parseInt(hex.slice(1, 3), 16) * ratio);
    const g = Math.round(parseInt(hex.slice(3, 5), 16) * ratio);
    const b = Math.round(parseInt(hex.slice(5, 7), 16) * ratio);
    return `#${[r, g, b].map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0")).join("")}`;
  }

  function hslToHex(h, s, l) {
    const hn = ((h % 360) + 360) % 360;
    const sn = Math.max(0, Math.min(1, s));
    const ln = Math.max(0, Math.min(1, l));
    const c = (1 - Math.abs(2 * ln - 1)) * sn;
    const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
    const m = ln - c / 2;
    let r = 0, g = 0, b = 0;
    if (hn < 60) { r = c; g = x; }
    else if (hn < 120) { r = x; g = c; }
    else if (hn < 180) { g = c; b = x; }
    else if (hn < 240) { g = x; b = c; }
    else if (hn < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return `#${[r + m, g + m, b + m].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
  }

  function rgbToHsl(r, g, b) {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    const d = max - min;
    const l = (max + min) / 2;
    if (d === 0) return { h: 0, s: 0, l };
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
    return { h, s, l };
  }

  /* Analyze icon pixels to pick a high-contrast, harmonious Apple TV gradient */
  function extractIconGradient(img) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return null;
    try {
      const size = 32;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;

      let visCount = 0;
      let lumSum = 0;
      let satSum = 0;
      const buckets = Array.from({ length: 12 }, () => ({ weight: 0, hSin: 0, hCos: 0, sat: 0, lum: 0 }));

      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 64) continue;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const { h, s } = rgbToHsl(r, g, b);
        visCount++;
        lumSum += lum;
        satSum += s;
        if (s >= 0.18) {
          const idx = Math.floor(((h + 15) % 360) / 30) % 12;
          const w = s * (0.45 + 0.55 * (1 - Math.abs(lum - 0.52) * 1.4));
          const rad = (h * Math.PI) / 180;
          buckets[idx].weight += w;
          buckets[idx].hSin += Math.sin(rad) * w;
          buckets[idx].hCos += Math.cos(rad) * w;
          buckets[idx].sat += s * w;
          buckets[idx].lum += lum * w;
        }
      }
      if (visCount < 6) return null;

      const meanLum = lumSum / visCount;
      const meanSat = satSum / visCount;
      buckets.sort((a, b) => b.weight - a.weight);
      const top = buckets[0];

      // 1. Neutral / monochrome icon (black, dark gray, or white)
      if (top.weight < visCount * 0.05 || meanSat < 0.16) {
        if (meanLum < 0.34) return ["#f3f5f9", "#cfd6e4"]; // Dark logo -> luminous silver-white plate
        if (meanLum > 0.74) return ["#3f4350", "#101218"]; // White logo -> obsidian graphite plate
        return ["#2d3342", "#0f121a"];
      }

      // 2. Colorful brand icon -> derive harmonious high-contrast gradient in the same hue family
      const domH = ((Math.atan2(top.hSin, top.hCos) * 180) / Math.PI + 360) % 360;
      const domS = top.sat / top.weight;

      if (meanLum < 0.40) {
        // Deep dark colored logo -> soft luminous tinted light plate so dark mark pops crisply
        const s1 = Math.max(0.24, Math.min(0.46, domS * 0.55));
        return [hslToHex(domH, s1, 0.93), hslToHex(domH, Math.min(0.54, s1 + 0.06), 0.80)];
      }
      // Bright or vibrant logo -> rich velvety dark-shaded Apple TV gradient in same hue
      const sDark = Math.max(0.40, Math.min(0.72, domS * 0.82));
      return [hslToHex(domH, sDark, 0.28), hslToHex(domH, Math.min(0.78, sDark + 0.06), 0.12)];
    } catch {
      return null;
    }
  }

  let lastFocused = null;
  let modalTab = "custom";
  let modalIconMode = "auto"; // "auto" | "library" | "emoji"
  let modalSelectedIcon = "";
  let modalFetchedFavicon = "";
  let modalColor = [...COLOR_SWATCHES[0]];
  let modalAutoColor = true;
  let siteLibCat = "全部";
  let siteLibQuery = "";
  let modalFetchingMeta = false;

  function syncAutoColorBtn() {
    $("#autoColorBtn")?.classList.toggle("is-active", modalAutoColor);
  }

  function applyAutoColorFromPreview(notify = false) {
    if (modalIconMode === "library" && modalSelectedIcon) {
      const matched = SITE_LIBRARY.find((it) => it.icon === modalSelectedIcon);
      if (matched) {
        modalColor = [matched.g1, matched.g2];
      } else {
        modalColor = gradientFor(modalSelectedIcon + ($("#siteName")?.value || ""));
      }
      renderColorSwatches();
      const tile = $("#sitePreviewTile");
      if (tile) {
        tile.style.setProperty("--g1", modalColor[0]);
        tile.style.setProperty("--g2", modalColor[1]);
      }
      if (notify) showToast("已根据图标自动匹配品牌底色");
      return true;
    }

    const favImg = $("#sitePreviewIcon .app-tile__favicon");
    if (favImg && favImg.complete && favImg.naturalWidth > 0) {
      const grad = extractIconGradient(favImg);
      if (grad) {
        modalColor = grad;
        renderColorSwatches();
        const tile = $("#sitePreviewTile");
        if (tile) {
          tile.style.setProperty("--g1", modalColor[0]);
          tile.style.setProperty("--g2", modalColor[1]);
        }
        if (notify) showToast("已根据图标色调自动适配底色");
        return true;
      }
    }

    if (notify) {
      const fallback = gradientFor(($("#siteName")?.value || "") + ($("#siteUrl")?.value || "q"));
      modalColor = fallback;
      renderColorSwatches();
      const tile = $("#sitePreviewTile");
      if (tile) {
        tile.style.setProperty("--g1", modalColor[0]);
        tile.style.setProperty("--g2", modalColor[1]);
      }
      showToast("已为你匹配协调卡片底色");
    }
    return false;
  }

  function renderIconPickerGrid() {
    const grid = $("#iconPickerGrid");
    if (!grid) return;
    const q = ($("#iconPickerSearch")?.value || "").trim().toLowerCase();
    const list = q
      ? ICON_LIBRARY.filter((ic) => ic.id.toLowerCase().includes(q) || ic.label.toLowerCase().includes(q))
      : ICON_LIBRARY;
    grid.innerHTML = list.map((ic) => `
      <button class="icon-pick-item${modalSelectedIcon === ic.id ? " is-active" : ""}" type="button" data-pick-icon="${esc(ic.id)}" title="${esc(ic.label)}" aria-label="${esc(ic.label)}">
        <img src="assets/icons/${esc(ic.id)}.svg" alt="" loading="lazy" draggable="false" />
      </button>`).join("") || `<div style="grid-column:1/-1;padding:12px;text-align:center;font-size:12px;opacity:.6">未找到匹配的图标</div>`;
  }

  function renderColorSwatches() {
    const wrap = $("#siteColorSwatches");
    if (!wrap) return;
    let matchedPreset = false;
    const presetHtml = COLOR_SWATCHES.map((pair, idx) => {
      const active = pair[0].toLowerCase() === modalColor[0].toLowerCase() && pair[1].toLowerCase() === modalColor[1].toLowerCase();
      if (active) matchedPreset = true;
      return `<button class="color-swatch${active ? " is-active" : ""}" type="button" data-color-idx="${idx}" style="--sw1:${pair[0]};--sw2:${pair[1]}" aria-label="底色 ${idx + 1}"></button>`;
    }).join("");
    const customHex = /^#[0-9a-f]{6}$/i.test(modalColor[0]) ? modalColor[0] : "#2b7cff";
    const customActive = !matchedPreset;
    wrap.innerHTML = `${presetHtml}<label class="color-swatch color-swatch--custom${customActive ? " is-active" : ""}" title="自定义背景颜色" aria-label="自定义背景颜色">
      <span class="color-swatch--custom__dot" style="--custom-sw:${esc(customHex)}"></span>
      <input type="color" id="siteCustomColor" value="${esc(customHex)}" aria-label="选择自定义背景颜色" />
    </label>`;
  }

  function setModalIconMode(mode) {
    modalIconMode = mode;
    $$("#iconModeSeg [data-icon-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.iconMode === mode);
    });
    const picker = $("#iconPickerWrap") || $("#iconPickerGrid");
    const emojiField = $("#siteEmojiField");
    if (picker) picker.hidden = mode !== "library";
    if (emojiField) emojiField.hidden = mode !== "emoji";
    if (mode === "library") {
      if (!modalSelectedIcon) modalSelectedIcon = "cat-globe";
      renderIconPickerGrid();
    }
    updateSitePreview();
  }

  function updateSitePreview() {
    const tile = $("#sitePreviewTile");
    const iconBox = $("#sitePreviewIcon");
    const nameEl = $("#sitePreviewName");
    const hostEl = $("#sitePreviewHost");
    if (!tile || !iconBox) return;

    const name = ($("#siteName")?.value || "").trim();
    const rawUrl = ($("#siteUrl")?.value || "").trim();
    let host = "";
    try { if (rawUrl) host = hostOf(normalizeUrl(rawUrl)); } catch {}
    const emoji = ($("#siteIconInput")?.value || "").trim().slice(0, 3);

    tile.style.setProperty("--g1", modalColor[0]);
    tile.style.setProperty("--g2", modalColor[1]);
    if (nameEl) nameEl.textContent = name || (host ? host.split(".")[0] : "预览效果");
    if (hostEl) hostEl.textContent = host || "输入网址后可点击「一键获取」自动填充";

    iconBox.classList.remove("has-favicon");
    const fallbackLetter = `<span class="app-tile__letter">${esc((name || host || "Q").trim().slice(0, 1).toUpperCase())}</span>`;
    if (modalIconMode === "emoji" && emoji) {
      iconBox.innerHTML = `<span class="app-tile__emoji">${esc(emoji)}</span>`;
    } else if (modalIconMode === "library" && modalSelectedIcon) {
      iconBox.innerHTML = `<img src="assets/icons/${esc(modalSelectedIcon)}.svg" alt="" draggable="false" />`;
    } else {
      const favSrc = modalFetchedFavicon || (host ? faviconUrlFor(host) : "");
      if (favSrc) {
        iconBox.innerHTML = `${fallbackLetter}<img class="app-tile__favicon" src="${esc(favSrc)}" alt="" referrerpolicy="no-referrer" draggable="false" />`;
        const favImg = iconBox.querySelector(".app-tile__favicon");
        if (favImg && favImg.complete && favImg.naturalWidth > 0) {
          iconBox.classList.add("has-favicon");
          if (modalAutoColor) applyAutoColorFromPreview(false);
        }
      } else {
        iconBox.innerHTML = fallbackLetter;
      }
    }
  }

  function setModalTab(tab) {
    modalTab = tab;
    $$("#modalTabs [data-modal-tab]").forEach((btn) => {
      const active = btn.dataset.modalTab === tab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    $$("#modal [data-modal-pane]").forEach((pane) => {
      pane.hidden = pane.dataset.modalPane !== tab;
    });
    if (tab === "library") renderSiteLibrary();
  }

  function renderSiteLibrary() {
    const catsEl = $("#siteLibCats");
    const gridEl = $("#siteLibGrid");
    if (!catsEl || !gridEl) return;

    catsEl.innerHTML = SITE_LIB_CATS.map((cat) => `
      <button class="site-lib-cat${siteLibCat === cat ? " is-active" : ""}" type="button" data-lib-cat="${esc(cat)}">${esc(cat)}</button>`).join("");

    const q = siteLibQuery.trim().toLowerCase();
    const existingHosts = new Set(state.sites.map((s) => hostOf(s.url).toLowerCase()));
    const existingNames = new Set(state.sites.map((s) => String(s.name || "").toLowerCase()));

    const filtered = SITE_LIBRARY.filter((item) => {
      if (siteLibCat !== "全部" && item.cat !== siteLibCat) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q)
        || item.url.toLowerCase().includes(q)
        || item.cat.toLowerCase().includes(q)
        || (item.domains || []).some((d) => d.includes(q));
    });

    if (!filtered.length) {
      gridEl.innerHTML = `<div style="grid-column:1/-1;padding:36px 8px;text-align:center;font-size:12.5px;color:var(--fg-muted)">未找到匹配网站，可切回「自定义添加」一键抓取</div>`;
      return;
    }

    gridEl.innerHTML = filtered.map((item) => {
      const idx = SITE_LIBRARY.indexOf(item);
      const added = existingHosts.has(hostOf(item.url).toLowerCase()) || existingNames.has(item.name.toLowerCase());
      return `
        <button class="site-lib-card${added ? " is-added" : ""}" type="button" data-lib-add="${idx}" title="点击添加 ${esc(item.name)}">
          ${added ? `<span class="site-lib-card__badge">已添加</span>` : ""}
          <span class="site-lib-card__face" style="--g1:${item.g1};--g2:${item.g2}">
            <img src="assets/icons/${esc(item.icon)}.svg" alt="" loading="lazy" draggable="false" />
          </span>
          <span class="site-lib-card__name">${esc(item.name)}</span>
        </button>`;
    }).join("");
  }

  function addFromLibrary(idx) {
    const item = SITE_LIBRARY[idx];
    if (!item) return;
    const host = hostOf(item.url).toLowerCase();
    const exists = state.sites.find((s) => hostOf(s.url).toLowerCase() === host || s.name.toLowerCase() === item.name.toLowerCase());
    if (exists) {
      if (!state.homeSites.includes(exists.id)) {
        state.homeSites.push(exists.id);
        saveState();
        renderAppDock({ scrollToEnd: true });
        showToast(`${item.name} 已固定到首页 Dock`);
      } else {
        showToast(`${item.name} 已在你的列表中`);
      }
      return;
    }
    const id = (crypto.randomUUID && crypto.randomUUID()) || `lib_${Date.now()}_${idx}`;
    state.sites.push({
      id,
      name: item.name,
      url: item.url,
      icon: item.icon,
      g1: item.g1,
      g2: item.g2
    });
    if (!state.homeSites.includes(id)) state.homeSites.push(id);
    saveState();
    renderAppDock({ scrollToEnd: true });
    renderAppsView();
    renderSiteLibrary();
    if (activeTab === "sites") renderSitesPanel();
    if (activeTab === "control") renderControlPanel();
    showToast(`已添加 ${item.name}`);
  }

  async function fetchSiteMeta() {
    if (modalFetchingMeta) return;
    const rawUrl = ($("#siteUrl")?.value || "").trim();
    const error = $("#siteError");
    if (error) error.textContent = "";
    if (!rawUrl) {
      if (error) error.textContent = "请先输入网址，再点击一键获取";
      $("#siteUrl")?.focus();
      return;
    }
    let normalized;
    try { normalized = normalizeUrl(rawUrl); } catch {
      if (error) error.textContent = "网址格式不正确";
      $("#siteUrl")?.focus();
      return;
    }
    if (!/^https?:/i.test(normalized)) {
      if (error) error.textContent = "只支持 http 或 https 网址";
      return;
    }
    $("#siteUrl").value = normalized;
    const host = hostOf(normalized);

    // 1. Instant local brand match for crisp monochrome Apple TV SVG & gradient
    const brand = matchLibraryByHost(host);
    if (brand) {
      if (!$("#siteName").value.trim()) $("#siteName").value = brand.name;
      modalSelectedIcon = brand.icon;
      modalColor = [brand.g1, brand.g2];
      renderColorSwatches();
      setModalIconMode("library");
      showToast(`已匹配高清品牌图标：${brand.name}`);
      return;
    }

    // 2. Fetch live webpage title, high-res icon & theme-color from backend proxy
    const btn = $("#fetchMetaBtn");
    modalFetchingMeta = true;
    if (btn) {
      btn.disabled = true;
      btn.classList.add("is-loading");
      btn.querySelector("span").textContent = "获取中…";
    }
    try {
      if (apiAvailable()) {
        const res = await fetch(`${apiUrl("/api/proxy/site-meta")}?url=${encodeURIComponent(normalized)}`);
        if (res.ok) {
          const meta = await res.json();
          if (meta.title) $("#siteName").value = meta.title.slice(0, 24);
          modalFetchedFavicon = meta.favicon ? apiUrl(meta.favicon) : faviconUrlFor(host);
          const hexLum = (hex) => {
            if (!/^#[0-9a-f]{6}$/i.test(hex)) return 1;
            const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
            return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          };
          if (meta.themeColor && hexLum(meta.themeColor) < 0.72) {
            modalColor = [meta.themeColor, darkenHex(meta.themeColor, 0.42)];
          } else {
            modalColor = gradientFor((meta.title || "") + host);
          }
          renderColorSwatches();
          setModalIconMode("auto");
          showToast(`已自动获取「${meta.title || host}」的标题与图标`);
          return;
        }
      }
      // Graceful fallback when running offline / static without backend
      if (!$("#siteName").value.trim()) {
        const fallbackName = host.split(".")[0] || host;
        $("#siteName").value = fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1);
      }
      modalFetchedFavicon = faviconUrlFor(host);
      modalColor = gradientFor($("#siteName").value + host);
      renderColorSwatches();
      setModalIconMode("auto");
      showToast("已自动填充网站信息与图标");
    } catch {
      if (!$("#siteName").value.trim()) $("#siteName").value = host.split(".")[0] || host;
      modalFetchedFavicon = faviconUrlFor(host);
      setModalIconMode("auto");
      showToast("未能抓取页面标题，已自动回退域名图标");
    } finally {
      modalFetchingMeta = false;
      if (btn) {
        btn.disabled = false;
        btn.classList.remove("is-loading");
        btn.querySelector("span").textContent = "一键获取";
      }
    }
  }

  function openModal(editId = null) {
    lastFocused = document.activeElement;
    const existing = editId ? state.sites.find((s) => s.id === editId) : null;
    editingSiteId = existing ? existing.id : null;
    $("#modalTitle").textContent = existing ? "编辑网站" : "添加网站";
    const subEl = $("#modalSub");
    if (subEl) {
      subEl.textContent = existing
        ? "可重新一键获取标题图标，或自由切换内置图标与底色"
        : "粘贴网址即可一键识别标题与图标，或直接从常用库挑选";
    }
    const subText = $("#modalSubmitText");
    if (subText) subText.textContent = existing ? "保存修改" : "添加";
    const tabsEl = $("#modalTabs");
    if (tabsEl) tabsEl.hidden = Boolean(existing);

    $("#siteError").textContent = "";
    $("#siteName").value = existing ? existing.name : "";
    $("#siteUrl").value = existing ? existing.url : "";
    $("#siteIconInput").value = existing?.emoji || "";
    modalFetchedFavicon = existing?.favicon || "";
    modalSelectedIcon = existing?.icon || "";
    modalColor = existing && isHexColor(existing.g1) && isHexColor(existing.g2)
      ? [existing.g1, existing.g2]
      : [...COLOR_SWATCHES[0]];
    modalAutoColor = !existing;
    syncAutoColorBtn();

    renderColorSwatches();
    setModalTab("custom");
    if (existing?.emoji) setModalIconMode("emoji");
    else if (existing?.icon) setModalIconMode("library");
    else setModalIconMode("auto");

    $("#modal").classList.add("is-open");
    $("#modal").setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => (existing ? $("#siteName") : $("#siteUrl"))?.focus());
  }

  function closeModal() {
    editingSiteId = null;
    $("#modal").classList.remove("is-open");
    $("#modal").setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastFocused?.focus?.();
  }

  function addSiteFromForm(e) {
    e.preventDefault();
    const name = $("#siteName").value.trim();
    const rawUrl = $("#siteUrl").value.trim();
    const emoji = $("#siteIconInput").value.trim().slice(0, 3);
    const error = $("#siteError");
    if (!rawUrl) { error.textContent = "请填写网址"; $("#siteUrl").focus(); return; }
    let url;
    try { url = normalizeUrl(rawUrl); } catch { error.textContent = "网址格式不正确"; $("#siteUrl").focus(); return; }
    if (!/^https?:/i.test(url)) { error.textContent = "只支持 http 或 https 网址"; return; }
    const host = hostOf(url);
    const finalName = name || host.split(".")[0] || host;
    const duplicate = state.sites.some(
      (site) => site.id !== editingSiteId && (site.url === url || site.name.toLowerCase() === finalName.toLowerCase())
    );
    if (duplicate) {
      error.textContent = "这个网站已经在列表里了"; return;
    }

    const iconProps = {};
    if (modalIconMode === "emoji" && emoji) {
      iconProps.emoji = emoji;
    } else if (modalIconMode === "library" && modalSelectedIcon) {
      iconProps.icon = modalSelectedIcon;
    } else {
      const matched = !modalFetchedFavicon ? matchLibraryByHost(host) : null;
      if (matched) iconProps.icon = matched.icon;
      else iconProps.favicon = modalFetchedFavicon || faviconUrlFor(host);
    }

    if (editingSiteId) {
      const target = state.sites.find((s) => s.id === editingSiteId);
      if (target) {
        target.name = finalName;
        target.url = url;
        target.g1 = modalColor[0];
        target.g2 = modalColor[1];
        delete target.emoji;
        delete target.icon;
        delete target.favicon;
        Object.assign(target, iconProps);
        target._userEdited = true;
      }
      saveState();
      closeModal();
      renderAppDock();
      renderAppsView();
      if (activeTab === "sites") renderSitesPanel();
      if (activeTab === "control") renderControlPanel();
      showToast(`已保存 ${finalName}`);
      return;
    }

    const id = (crypto.randomUUID && crypto.randomUUID()) || `s${Date.now()}${Math.random().toString(36).slice(2, 6)}`;
    const site = {
      id, name: finalName, url, g1: modalColor[0], g2: modalColor[1],
      ...iconProps
    };
    state.sites.push(site);
    if (!state.homeSites.includes(id)) state.homeSites.push(id);
    saveState();
    closeModal();
    renderAppDock({ scrollToEnd: true });
    renderAppsView();
    editing = false;
    if (activeTab === "sites") renderSitesPanel();
    if (activeTab === "control") renderControlPanel();
    showToast(`已添加 ${finalName}`);
  }

  /* ---------------------------------------------------------------
     Event wiring
     --------------------------------------------------------------- */
  function toggleFullscreen() {
    const root = document.documentElement;
    if (!document.fullscreenElement) {
      const request = root.requestFullscreen || root.webkitRequestFullscreen;
      if (request) {
        const result = request.call(root);
        if (result?.catch) result.catch(() => showToast("当前浏览器不支持全屏", "error"));
      } else showToast("当前浏览器不支持全屏", "error");
    } else {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
    }
  }

  function bindGlobal() {
    // Dock / top controls
    $("#controlBtn").addEventListener("click", () => {
      if (activeTab === "control" && document.body.classList.contains("panel-open")) closePanel();
      else openPanel("control");
    });
    $("#appsClose").addEventListener("click", scrollToHome);
    $("#scrollToAppsBtn")?.addEventListener("click", scrollToApps);
    $("#sheetBack")?.addEventListener("click", () => openPanel("control"));
    window.addEventListener("resize", () => {
      syncDockMetrics();
      closeContextMenu();
    }, { passive: true });
    window.addEventListener("blur", closeContextMenu);
    $("#pageScroll")?.addEventListener("scroll", closeContextMenu, { passive: true });
    bindDockScroll();

    // MV3 CSP-safe favicon load/error handling: hide fallback letter once icon loads, never overlap
    document.addEventListener("load", (e) => {
      const el = e.target;
      if (el && el.tagName === "IMG" && (el.classList.contains("site__favicon") || el.classList.contains("app-tile__favicon"))) {
        if (el.naturalWidth > 0) {
          el.style.display = "";
          el.parentElement?.classList.add("has-favicon");
          if (el.parentElement?.id === "sitePreviewIcon" && modalAutoColor) {
            applyAutoColorFromPreview(false);
          }
        }
      }
    }, true);
    document.addEventListener("error", (e) => {
      const el = e.target;
      if (el && el.tagName === "IMG" && (el.classList.contains("site__favicon") || el.classList.contains("app-tile__favicon"))) {
        el.style.display = "none";
        el.parentElement?.classList.remove("has-favicon");
      }
    }, true);

    $("#noticeClose")?.addEventListener("click", () => {
      if (activeAnnouncement?.id) {
        state.dismissedNoticeId = activeAnnouncement.id;
        saveState();
      }
      const banner = $("#noticeBanner");
      if (banner) banner.hidden = true;
    });

    // Page-wide custom right-click context menu (smartly preserves native menu on inputs & selected text)
    document.addEventListener("contextmenu", (e) => {
      const editable = e.target.closest('input, textarea, select, [contenteditable="true"]');
      if (editable) return;
      const selection = window.getSelection?.()?.toString().trim();
      if (selection) return;
      if (e.target.closest("#contextMenu")) {
        e.preventDefault();
        return;
      }
      const tile = e.target.closest(".app-tile[data-site], .site[data-site]");
      e.preventDefault();
      if (tile) {
        openContextMenu(tile.dataset.site, e.clientX, e.clientY);
      } else {
        openDesktopContextMenu(e.clientX, e.clientY);
      }
    });
    document.addEventListener("click", (e) => {
      const item = e.target.closest("[data-cm]");
      if (item) {
        const action = item.dataset.cm;
        const targetId = contextTargetId;
        closeContextMenu();
        if (action === "toggle" && targetId) toggleHomeSite(targetId);
        else if (action === "edit" && targetId) openModal(targetId);
        else if (action === "delete" && targetId) removeSite(targetId);
        else if (action === "open" && targetId) openSite(targetId);
        else if (action === "open-new" && targetId) openSite(targetId, true);
        else if (action === "copy-url" && targetId) {
          const site = state.sites.find((s) => s.id === targetId);
          if (site?.url) {
            copyText(site.url).then((ok) => showToast(ok ? "已复制网站链接" : "复制失败", ok ? "ok" : "error"));
          }
        }
        else if (action === "add-site") openModal();
        else if (action === "next-wall") nextWallpaper();
        else if (action === "bing-wall") applyBingWallpaper();
        else if (action === "toggle-apps") {
          closePanel();
          if (($("#pageScroll")?.scrollTop || 0) > 80) scrollToHome();
          else scrollToApps();
        }
        else if (action === "focus-search") {
          closePanel();
          scrollToHome();
          setTimeout(() => {
            $("#searchInput")?.focus();
            $("#searchInput")?.select();
            renderSuggest($("#searchInput")?.value || "");
          }, 80);
        }
        else if (action === "fullscreen") toggleFullscreen();
        else if (action === "panel-wallpaper") openPanel("wallpaper");
        else if (action === "panel-settings") openPanel("settings");
        else if (action === "panel-account") openPanel("account");
        return;
      }
      if (!e.target.closest("#contextMenu")) closeContextMenu();
    });

    // Drag-and-drop reordering on home dock & all-apps grid
    let dragSiteId = null;
    let dragScope = null;
    document.addEventListener("dragstart", (e) => {
      const tile = e.target.closest(".app-tile[data-site]");
      if (!tile) return;
      dragSiteId = tile.dataset.site;
      dragScope = tile.closest("#appDockTrack") ? "dock" : "grid";
      tile.classList.add("is-dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        try { e.dataTransfer.setData("text/plain", dragSiteId); } catch {}
      }
    });
    document.addEventListener("dragover", (e) => {
      if (!dragSiteId) return;
      if (dragScope === "dock") {
        const track = $("#appDockTrack");
        if (track && track.scrollWidth > track.clientWidth + 2) {
          const rect = track.getBoundingClientRect();
          if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top - 24 && e.clientY <= rect.bottom + 24) {
            if (e.clientX < rect.left + 64) track.scrollLeft -= 14;
            else if (e.clientX > rect.right - 64) track.scrollLeft += 14;
          }
        }
      }
      const tile = e.target.closest(".app-tile[data-site]");
      if (!tile) return;
      const scope = tile.closest("#appDockTrack") ? "dock" : "grid";
      if (scope !== dragScope || tile.dataset.site === dragSiteId) return;
      e.preventDefault();
      $$(".app-tile.is-drag-over").forEach((el) => { if (el !== tile) el.classList.remove("is-drag-over"); });
      tile.classList.add("is-drag-over");
    });
    document.addEventListener("dragleave", (e) => {
      const tile = e.target.closest(".app-tile[data-site]");
      if (tile && !tile.contains(e.relatedTarget)) tile.classList.remove("is-drag-over");
    });
    document.addEventListener("drop", (e) => {
      if (!dragSiteId) return;
      const tile = e.target.closest(".app-tile[data-site]");
      $$(".app-tile.is-drag-over, .app-tile.is-dragging").forEach((el) => el.classList.remove("is-drag-over", "is-dragging"));
      if (!tile) { dragSiteId = null; return; }
      const targetId = tile.dataset.site;
      const scope = tile.closest("#appDockTrack") ? "dock" : "grid";
      if (scope !== dragScope || !targetId || targetId === dragSiteId) { dragSiteId = null; return; }
      e.preventDefault();
      if (scope === "dock") {
        const list = [...homeList()];
        const from = list.indexOf(dragSiteId);
        const to = list.indexOf(targetId);
        if (from >= 0 && to >= 0) {
          list.splice(from, 1);
          list.splice(to, 0, dragSiteId);
          state.homeSites = list;
          saveState();
          renderAppDock();
        }
      } else {
        const list = [...state.sites];
        const from = list.findIndex((s) => s.id === dragSiteId);
        const to = list.findIndex((s) => s.id === targetId);
        if (from >= 0 && to >= 0) {
          const [moved] = list.splice(from, 1);
          list.splice(to, 0, moved);
          state.sites = list;
          saveState();
          renderAppsView();
        }
      }
      dragSiteId = null;
    });
    document.addEventListener("dragend", () => {
      dragSiteId = null;
      $$(".app-tile.is-drag-over, .app-tile.is-dragging").forEach((el) => el.classList.remove("is-drag-over", "is-dragging"));
    });
    $("#sheetClose").addEventListener("click", closePanel);
    $(".panel-scrim").addEventListener("click", closePanel);
    $("#weatherCard").addEventListener("click", () => {
      if (activeTab === "weather" && document.body.classList.contains("panel-open")) closePanel();
      else openPanel("weather");
    });
    document.addEventListener("pointerdown", (e) => {
      if (!document.body.classList.contains("panel-open")) return;
      if ($("#modal")?.classList.contains("is-open")) return;
      if (e.target.closest("#sheet, #controlBtn, #weatherCard, #contextMenu")) return;
      closePanel();
    });

    // Search
    $("#searchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      hideSuggest();
      submitSearch($("#searchInput").value);
    });
    $("#searchInput").addEventListener("focus", () => renderSuggest($("#searchInput").value));
    $("#searchInput").addEventListener("input", () => renderSuggest($("#searchInput").value));
    $("#searchInput").addEventListener("keydown", (e) => {
      if (e.key === "Escape") { hideSuggest(); return; }
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        hideSuggest();
        submitSearch($("#searchInput").value, true);
        return;
      }
      const box = $("#searchSuggest");
      if (!box?.classList.contains("is-open")) return;
      const items = $$(".suggest-item", box);
      if (!items.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        suggestActiveIdx = e.key === "ArrowDown"
          ? (suggestActiveIdx + 1) % items.length
          : (suggestActiveIdx - 1 + items.length) % items.length;
        items.forEach((el, idx) => el.classList.toggle("is-active", idx === suggestActiveIdx));
        const picked = items[suggestActiveIdx];
        const val = picked?.dataset?.suggest || picked?.dataset?.suggestUrl;
        if (val) $("#searchInput").value = val;
      }
    });
    $("#engineBtn").addEventListener("click", cycleEngine);
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".top-search")) hideSuggest();
      const suggest = e.target.closest("[data-suggest]");
      if (suggest) {
        $("#searchInput").value = suggest.dataset.suggest;
        hideSuggest();
        $("#searchForm").requestSubmit();
        return;
      }
      const urlSuggest = e.target.closest("[data-suggest-url]");
      if (urlSuggest) {
        hideSuggest();
        try { window.location.href = normalizeUrl(urlSuggest.dataset.suggestUrl); } catch {}
      }
    });

    // Favorites / panels site interactions
    document.addEventListener("click", (e) => {
      const openTarget = e.target.closest("[data-open-panel]");
      if (openTarget) { e.preventDefault(); openPanel(openTarget.dataset.openPanel); return; }
      const fullscreen = e.target.closest("[data-fullscreen]");
      if (fullscreen) { e.preventDefault(); toggleFullscreen(); return; }
      const remove = e.target.closest("[data-remove]");
      if (remove) {
        e.preventDefault(); e.stopPropagation();
        removeSite(remove.dataset.remove);
        return;
      }
      const add = e.target.closest("[data-add-site]");
      if (add) { e.preventDefault(); openModal(); return; }
      const edit = e.target.closest("[data-edit-sites]");
      if (edit) { editing = !editing; renderSitesPanel(); return; }
      const site = e.target.closest("[data-site]");
      if (site) { e.preventDefault(); openSite(site.dataset.site, e.metaKey || e.ctrlKey); return; }
      const wall = e.target.closest("[data-wall]");
      if (wall) {
        if (wall.dataset.wall === "bing") applyBingWallpaper();
        else if (wall.dataset.wall === "custom" && state.customWallpaper) applyWallpaper("custom");
        else applyWallpaper(wall.dataset.wall);
        return;
      }
      const upload = e.target.closest("[data-wall-upload]");
      if (upload) {
        const input = document.createElement("input");
        input.type = "file"; input.accept = "image/*";
        input.onchange = () => uploadWallpaper(input.files?.[0]);
        input.click(); return;
      }
      const wallDefault = e.target.closest("[data-wall-default]");
      if (wallDefault) {
        applySiteDefaultWallpaper(siteDefaultWallpaper || { type: "static", id: WALLPAPERS[0]?.id || "macaque" }, { force: true });
        showToast("已恢复默认壁纸");
        return;
      }
      const wallUrl = e.target.closest("[data-wall-url]");
      if (wallUrl) { applyWallUrlInput(); return; }
      const wallRemove = e.target.closest("[data-wall-remove]");
      if (wallRemove) { removeCustomWallpaper(); return; }
      const refresh = e.target.closest("[data-weather-refresh]");
      if (refresh) { fetchWeather(true); showToast("正在刷新天气"); return; }
      const done = e.target.closest("[data-settings-done]");
      if (done) { closePanel(); return; }
    });

    document.addEventListener("keydown", (e) => {
      const cmOpen = $("#contextMenu")?.classList.contains("is-open");
      if (cmOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const items = $$(".context-menu__item", $("#contextMenu"));
        if (!items.length) return;
        const idx = items.indexOf(document.activeElement);
        const next = idx < 0
          ? (e.key === "ArrowDown" ? 0 : items.length - 1)
          : (idx + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items[next]?.focus();
        return;
      }
      const modalOpen = $("#modal").classList.contains("is-open");
      if (e.key === "Escape") {
        if ($("#contextMenu")?.classList.contains("is-open")) closeContextMenu();
        else if (modalOpen) closeModal();
        else if (document.body.classList.contains("panel-open")) closePanel();
        else if ($("#searchSuggest").classList.contains("is-open")) hideSuggest();
        else if ($("#pageScroll") && $("#pageScroll").scrollTop > 40) scrollToHome();
        else if (document.activeElement === $("#searchInput")) $("#searchInput").blur();
      }
      const target = e.target;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT");
      if (!typing && !modalOpen && !document.body.classList.contains("panel-open") && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) {
        e.preventDefault();
        $("#searchInput").focus();
        $("#searchInput").select();
        renderSuggest($("#searchInput").value);
      }
      const panelOpen = document.body.classList.contains("panel-open");
      if ((modalOpen || panelOpen) && e.key === "Tab") {
        const container = modalOpen ? $("#modal") : $("#sheet");
        const focusables = $$("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])", container).filter((el) => !el.disabled && el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // All-Apps live filter
    const appsFilter = $("#appsFilterInput");
    appsFilter?.addEventListener("input", () => {
      appsFilterQuery = appsFilter.value;
      renderAppsView();
    });
    appsFilter?.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        appsFilter.value = "";
        appsFilterQuery = "";
        renderAppsView();
        appsFilter.blur();
      }
    });
    $("#appsFilterClear")?.addEventListener("click", () => {
      if (appsFilter) {
        appsFilter.value = "";
        appsFilter.focus();
      }
      appsFilterQuery = "";
      renderAppsView();
    });

    // Modal
    $("#modalClose").addEventListener("click", closeModal);
    $("#modalCancel").addEventListener("click", closeModal);
    $("#siteForm").addEventListener("submit", addSiteFromForm);
    $("#modal").addEventListener("click", (e) => { if (e.target === $("#modal")) closeModal(); });
    $("#fetchMetaBtn")?.addEventListener("click", fetchSiteMeta);
    $("#siteName")?.addEventListener("input", updateSitePreview);
    $("#siteIconInput")?.addEventListener("input", updateSitePreview);
    $("#siteUrl")?.addEventListener("input", () => {
      modalFetchedFavicon = "";
      updateSitePreview();
    });
    $("#siteUrl")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !$("#siteName").value.trim()) {
        e.preventDefault();
        fetchSiteMeta();
      }
    });
    $("#modalTabs")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-modal-tab]");
      if (btn) setModalTab(btn.dataset.modalTab);
    });
    $("#iconModeSeg")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-icon-mode]");
      if (btn) setModalIconMode(btn.dataset.iconMode);
    });
    $("#iconPickerSearch")?.addEventListener("input", renderIconPickerGrid);
    $("#iconPickerGrid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pick-icon]");
      if (!btn) return;
      modalSelectedIcon = btn.dataset.pickIcon;
      renderIconPickerGrid();
      if (modalAutoColor) applyAutoColorFromPreview(false);
      updateSitePreview();
    });
    $("#autoColorBtn")?.addEventListener("click", () => {
      modalAutoColor = true;
      syncAutoColorBtn();
      applyAutoColorFromPreview(true);
    });
    $("#siteColorSwatches")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-color-idx]");
      if (!btn) return;
      const pair = COLOR_SWATCHES[Number(btn.dataset.colorIdx)];
      if (pair) {
        modalAutoColor = false;
        syncAutoColorBtn();
        modalColor = [...pair];
        renderColorSwatches();
        updateSitePreview();
      }
    });
    $("#siteColorSwatches")?.addEventListener("input", (e) => {
      if (e.target?.id !== "siteCustomColor") return;
      const hex = String(e.target.value || "").trim();
      if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
      modalAutoColor = false;
      syncAutoColorBtn();
      modalColor = [hex, darkenHex(hex, 0.42)];
      $$("#siteColorSwatches .color-swatch").forEach((el) => el.classList.remove("is-active"));
      const customLabel = e.target.closest(".color-swatch--custom");
      if (customLabel) {
        customLabel.classList.add("is-active");
        const dot = customLabel.querySelector(".color-swatch--custom__dot");
        if (dot) dot.style.setProperty("--custom-sw", hex);
      }
      updateSitePreview();
    });
    $("#siteLibSearch")?.addEventListener("input", (e) => {
      siteLibQuery = e.target.value;
      renderSiteLibrary();
    });
    $("#siteLibCats")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lib-cat]");
      if (!btn) return;
      siteLibCat = btn.dataset.libCat;
      renderSiteLibrary();
    });
    $("#siteLibGrid")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lib-add]");
      if (!btn) return;
      addFromLibrary(Number(btn.dataset.libAdd));
    });
    // Remove with keyboard
    document.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && document.activeElement?.dataset?.remove) {
        e.preventDefault();
        removeSite(document.activeElement.dataset.remove);
      }
    });
  }

  function bindGlass() {
    // 已禁用鼠标白色阴影/光斑追踪，保持纯净的 Apple TV 磨砂质感
  }


  /* ---------------------------------------------------------------
     Init
     --------------------------------------------------------------- */
  function init() {
    updateProfile();
    updateClock();
    saveState({ skipCloud: true });
    setInterval(updateClock, 1000);
    updateEngineUI();
    initWallpaper();
    applyGlass();
    WALLPAPERS.forEach((wall) => { const img = new Image(); img.src = wall.thumb; });
    renderAppDock();
    renderAppsView();
    bindGlobal();
    bindDockFocus();
    bindGlass();
    renderWeather();
    fetchWeather();
    autoDetectCityIfNeeded();
    fetchBootstrapConfig();
    pullCloudSync(true);
    sendEvent("pageview", detectAnalyticsSource());
    weatherTimer = setInterval(() => fetchWeather(true), 30 * 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      const vid = $("#wallVideo");
      if (document.hidden) {
        if (vid && vid.classList.contains("is-active")) {
          try { vid.pause(); } catch {}
        }
      } else {
        updateClock();
        if (vid && vid.classList.contains("is-active") && vid.getAttribute("src")) {
          const p = vid.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      }
    });
    document.title = "QingTab · 轻标签页";
    // Adapt Dock scroll hint copy for touch devices
    if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
      const wheelHint = $(".scroll-hint__slide--wheel span");
      if (wheelHint) wheelHint.textContent = "左右滑动查看更多";
    }
    // Warm up IndexedDB live video cache metadata index
    refreshLiveCacheIndex().then(() => {
      if (activeTab === "wallpaper" && activeWallTab === "live") renderWallpaperPanel();
    });
    // Register lightweight PWA Service Worker on web (never in browser extensions or file://)
    if (
      "serviceWorker" in navigator &&
      !isExtensionEnv() &&
      (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    setTimeout(updateClock, 60);
    if (bootParams.get("panel")) setTimeout(() => openPanel(bootParams.get("panel"), { editing: bootParams.get("edit") === "1" }), 80);
  }

  init();
})();
