import { classifyActivity, learnFromFeedback, checkBuiltInAiStatus } from './ai/classifier.js';

const STATE_KEY = 'fp_state_v1';
const ALARM_NAME = 'fp_heartbeat';

let creatingOffscreen = null;
let offscreenReady = false;
let _cachedAiStatus = null;

async function ensureOffscreenDocument() {
  if (offscreenReady) return true;
  try {
    const existing = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT']
    });
    if (existing.length > 0) { offscreenReady = true; return true; }
    if (creatingOffscreen) {
      await creatingOffscreen;
      offscreenReady = true;
      return true;
    }
    creatingOffscreen = chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['DOM_PARSER'],
      justification: 'Run local Transformers.js WebGPU/WASM semantic classification'
    });
    await creatingOffscreen;
    creatingOffscreen = null;
    offscreenReady = true;
    return true;
  } catch {
    creatingOffscreen = null;
    offscreenReady = false;
    return false;
  }
}

async function runNeuralClassify(text) {
  const ready = await ensureOffscreenDocument();
  if (!ready) return null;
  try {
    const res = await Promise.race([
      chrome.runtime.sendMessage({
        target: 'offscreen',
        type: 'SEMANTIC_CLASSIFY',
        payload: { text }
      }),
      new Promise((resolve) => setTimeout(() => resolve(null), 5000))
    ]);
    return res?.ok ? res.result : null;
  } catch {
    return null;
  }
}

const DEFAULT_SETTINGS = {
  trackingEnabled: true,
  afkThresholdSeconds: 60,
  useBuiltInAi: true,
  useOllama: false,
  ollamaUrl: 'http://localhost:11434',
  ollamaModel: 'llama3.2',
  theme: 'dark',
  blockedDomains: []
};

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function extractDomain(url) {
  try {
    const u = new URL(url);
    if (u.protocol === 'file:') {
      return 'local-file';
    }
    if (u.protocol === 'chrome-extension:') {
      return u.hostname === chrome.runtime.id ? 'pomu' : 'extension-page';
    }
    if (u.protocol === 'chrome:' || u.protocol === 'edge:' || u.protocol === 'about:') {
      return u.hostname || 'browser-ui';
    }
    return u.hostname.replace(/^www\./, '');
  } catch {
    return 'unknown';
  }
}

function getContextKey(domain, url) {
  if (!domain) return 'unknown';
  try {
    const u = new URL(url);
    const path = u.pathname;
    if (u.protocol === 'file:') {
      const fileName = decodeURIComponent(path.split('/').pop() || 'file');
      return `local-file#${fileName}`;
    }

    if (domain === 'youtube.com' || domain === 'm.youtube.com') {
      if (path.startsWith('/watch')) {
        const vid = u.searchParams.get('v');
        if (vid) return `youtube.com#v=${vid}`;
      }
      if (path.startsWith('/shorts')) return 'youtube.com#shorts';
      return 'youtube.com#browse';
    }
    if (domain === 'youtu.be') {
      const vid = path.replace(/^\/+/, '').split('/')[0];
      if (vid) return `youtube.com#v=${vid}`;
    }
    if (domain === 'reddit.com' || domain.endsWith('.reddit.com')) {
      const postMatch = path.match(/^\/r\/([^/]+)\/comments\/([^/]+)/i);
      if (postMatch) return `reddit.com#r/${postMatch[1].toLowerCase()}/${postMatch[2]}`;
      const subMatch = path.match(/^\/r\/([^/]+)/i);
      if (subMatch) return `reddit.com#r/${subMatch[1].toLowerCase()}`;
      return 'reddit.com#feed';
    }
    if (domain === 'x.com' || domain === 'twitter.com') {
      const statusMatch = path.match(/^\/([^/]+)\/status\/(\d+)/i);
      if (statusMatch) return `x.com#status/${statusMatch[2]}`;
      return 'x.com#feed';
    }
    if (domain === 'instagram.com') {
      if (path.startsWith('/reels') || path.startsWith('/reel')) return 'instagram.com#reels';
      if (path.startsWith('/explore')) return 'instagram.com#explore';
      if (path.startsWith('/direct')) return 'instagram.com#dm';
      return 'instagram.com#feed';
    }
    if (domain === 'linkedin.com') {
      if (path.startsWith('/learning')) return 'linkedin.com#learning';
      if (path.startsWith('/jobs')) return 'linkedin.com#jobs';
      return 'linkedin.com#feed';
    }
    if (domain === 'facebook.com' || domain === 'm.facebook.com') {
      if (path.startsWith('/reel') || path.startsWith('/watch')) return 'facebook.com#reels';
      return 'facebook.com#feed';
    }
    if (domain === 'twitch.tv') {
      const chan = path.replace(/^\/+/, '').split('/')[0];
      if (chan && !['directory', 'videos', 'downloads'].includes(chan)) {
        return `twitch.tv#${chan.toLowerCase()}`;
      }
      return 'twitch.tv#browse';
    }
    if (domain === 'google.com' || domain.startsWith('google.')) {
      const q = u.searchParams.get('q')?.trim().toLowerCase();
      if (path === '/search' && q) {
        return `google.com#q=${q.slice(0, 60)}`;
      }
      return 'google.com#home';
    }
    if (domain === 'chatgpt.com' || domain === 'chat.openai.com') {
      const chatMatch = path.match(/^\/c\/([^/]+)/i);
      if (chatMatch) return `chatgpt.com#c/${chatMatch[1]}`;
      return 'chatgpt.com#new';
    }
    if (domain === 'claude.ai') {
      const chatMatch = path.match(/^\/chat\/([^/]+)/i);
      if (chatMatch) return `claude.ai#c/${chatMatch[1]}`;
      return 'claude.ai#new';
    }
    if (domain === 'gemini.google.com') {
      const chatMatch = path.match(/^\/app\/([^/]+)/i);
      if (chatMatch) return `gemini.google.com#c/${chatMatch[1]}`;
      return 'gemini.google.com#new';
    }
  } catch {

  }
  return domain;
}

function createEmptyDay() {
  return {
    productiveMs: 0,
    casualMs: 0,
    timepassMs: 0,
    afkMs: 0,
    domains: {},
    timeline: [],
    afkLog: []
  };
}

let stateLock = Promise.resolve();
function withStateLock(fn) {
  const next = stateLock.then(fn, fn);
  stateLock = next.catch(() => {});
  return next;
}

let _cachedState = null;
let _cacheKey = null;

async function loadState() {
  const today = getTodayKey();
  if (_cachedState && _cacheKey === today) return _cachedState;
  if (_cachedState) {
    // Day rolled over while the worker was alive: keep in-memory data (it may hold unsaved changes).
    if (!_cachedState.days[today]) _cachedState.days[today] = createEmptyDay();
    _cacheKey = today;
    return _cachedState;
  }

  const res = await chrome.storage.local.get(STATE_KEY);
  const state = res[STATE_KEY] || {
    settings: { ...DEFAULT_SETTINGS },
    days: {},
    currentSession: null,
    isAfk: false,
    afkStartTime: null,
    afkReason: null
  };
  state.settings = { ...DEFAULT_SETTINGS, ...(state.settings || {}) };
  if (!state.days[today]) {
    state.days[today] = createEmptyDay();
  }
  _cachedState = state;
  _cacheKey = today;
  return state;
}

let _saveTimer = null;
let _pendingSaveState = null;

async function saveState(state) {
  _cachedState = state;
  _cacheKey = getTodayKey();

  const keys = Object.keys(state.days).sort();
  if (keys.length > 14) {
    for (const oldKey of keys.slice(0, keys.length - 14)) {
      delete state.days[oldKey];
    }
  }

  _pendingSaveState = state;
  if (_saveTimer) return;
  _saveTimer = setTimeout(async () => {
    _saveTimer = null;
    if (_pendingSaveState) {
      await chrome.storage.local.set({ [STATE_KEY]: _pendingSaveState });
      _pendingSaveState = null;
    }
  }, 800);
}

async function saveStateImmediate(state) {
  _cachedState = state;
  _cacheKey = getTodayKey();
  if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = null; }
  _pendingSaveState = null;
  const keys = Object.keys(state.days).sort();
  if (keys.length > 14) {
    for (const oldKey of keys.slice(0, keys.length - 14)) delete state.days[oldKey];
  }
  await chrome.storage.local.set({ [STATE_KEY]: state });
}

function appendTimeline(day, entry) {
  if (entry.durationMs < 2000) return;
  const last = day.timeline[day.timeline.length - 1];
  if (
    last &&
    last.isAfk === entry.isAfk &&
    last.domain === entry.domain &&
    last.category === entry.category &&
    entry.startTime - last.endTime <= 15000
  ) {
    last.endTime = entry.endTime;
    last.durationMs += entry.durationMs;
    if (entry.title) last.title = entry.title;
  } else {
    day.timeline.push(entry);
    if (day.timeline.length > 300) {
      day.timeline = day.timeline.slice(-300);
    }
  }
}

function commitElapsed(state, now = Date.now()) {
  if (!state.settings.trackingEnabled) {
    if (state.currentSession) state.currentSession.lastTick = now;
    return;
  }

  const today = getTodayKey();
  if (!state.days[today]) state.days[today] = createEmptyDay();
  const day = state.days[today];

  if (state.isAfk && state.afkStartTime) {
    const lastAfkTick = state.lastAfkTick || state.afkStartTime;
    const elapsed = Math.min(Math.max(0, now - lastAfkTick), 3600000);
    if (elapsed > 0) {
      day.afkMs += elapsed;
      state.lastAfkTick = now;
      appendTimeline(day, {
        domain: 'AFK',
        title: state.afkReason === 'locked' ? 'Screen Locked' : 'Away from Keyboard',
        category: 'afk',
        isAfk: true,
        afkReason: state.afkReason || 'idle',
        startTime: lastAfkTick,
        endTime: now,
        durationMs: elapsed
      });
    }
    return;
  }

  const sess = state.currentSession;
  if (!sess || !sess.lastTick) return;

  const rawDelta = now - sess.lastTick;
  const elapsed = rawDelta > 0 && rawDelta < 300000 ? rawDelta : 0;
  sess.lastTick = now;

  // Browser in the background (user is in another app) and nothing is playing: not screentime.
  if (state.browserFocused === false) return;

  if (elapsed <= 0 || !sess.domain) return;
  // Looking at Pomu's own stats isn't screentime worth scoring.
  if (sess.domain === 'pomu') return;

  const cat = sess.category || 'casual';
  if (cat === 'productive') day.productiveMs += elapsed;
  else if (cat === 'timepass') day.timepassMs += elapsed;
  else day.casualMs += elapsed;

  const ctxKey = sess.contextKey || sess.domain;
  if (!day.domains[ctxKey]) {
    day.domains[ctxKey] = {
      contextKey: ctxKey,
      domain: sess.domain,
      title: sess.title || sess.domain,
      url: sess.url || '',
      favicon: sess.favicon || '',
      category: cat,
      subcategory: sess.subcategory || 'Web Browsing',
      reason: sess.reason || 'Analyzing activity...',
      confidence: sess.confidence || 0.7,
      aiSource: sess.aiSource || 'Adaptive On-Device AI',
      totalMs: 0,
      visits: 1,
      lastVisited: now,
      metadata: sess.metadata || {},
      activitySignals: { clicks: 0, keystrokes: 0, scrolls: 0, isVideoPlaying: false }
    };
  }

  const domRecord = day.domains[ctxKey];
  domRecord.totalMs += elapsed;
  domRecord.lastVisited = now;
  if (sess.title) domRecord.title = sess.title;
  if (sess.favicon) domRecord.favicon = sess.favicon;
  domRecord.category = cat;
  domRecord.subcategory = sess.subcategory || domRecord.subcategory;
  domRecord.reason = sess.reason || domRecord.reason;
  domRecord.confidence = sess.confidence || domRecord.confidence;
  domRecord.aiSource = sess.aiSource || domRecord.aiSource;

  appendTimeline(day, {
    contextKey: ctxKey,
    domain: sess.domain,
    title: sess.title || sess.domain,
    category: cat,
    isAfk: false,
    startTime: now - elapsed,
    endTime: now,
    durationMs: elapsed
  });
}

function applyClassificationResult(state, contextKey, result) {
  if (!result) return;
  const sess = state.currentSession;
  if (sess && sess.contextKey === contextKey) {
    sess.category = result.category;
    sess.subcategory = result.subcategory;
    sess.reason = result.reason;
    sess.confidence = result.confidence;
    sess.aiSource = result.aiSource;
  }

  const today = getTodayKey();
  const dom = state.days[today]?.domains?.[contextKey];
  if (dom) {
    const oldCat = dom.category;
    if (oldCat !== result.category && dom.totalMs > 0 && dom.totalMs < 30000) {
      if (oldCat === 'productive') state.days[today].productiveMs = Math.max(0, state.days[today].productiveMs - dom.totalMs);
      else if (oldCat === 'timepass') state.days[today].timepassMs = Math.max(0, state.days[today].timepassMs - dom.totalMs);
      else state.days[today].casualMs = Math.max(0, state.days[today].casualMs - dom.totalMs);

      if (result.category === 'productive') state.days[today].productiveMs += dom.totalMs;
      else if (result.category === 'timepass') state.days[today].timepassMs += dom.totalMs;
      else state.days[today].casualMs += dom.totalMs;
    }
    dom.category = result.category;
    dom.subcategory = result.subcategory;
    dom.reason = result.reason;
    dom.confidence = result.confidence;
    dom.aiSource = result.aiSource;
  }
}

function scheduleNeuralRefinement(contextKey, classifyInput, settings) {
  classifyActivity(classifyInput, settings, runNeuralClassify)
    .then(async (refined) => {
      if (!refined) return;
      await withStateLock(async () => {
        const state = await loadState();
        if (state.currentSession && state.currentSession.contextKey === contextKey) {
          applyClassificationResult(state, contextKey, refined);
          await saveState(state);
        }
      });
    })
    .catch(() => {});
}

async function switchToTab(tab) {
  if (!tab || !tab.url) return;
  const domain = extractDomain(tab.url);
  const contextKey = getContextKey(domain, tab.url);
  const now = Date.now();

  if (!tab.url.startsWith('chrome-extension://') && domain && domain !== 'unknown') {
    const state = await loadState();
    const blocked = state.settings?.blockedDomains || [];
    const isBlocked = blocked.some((b) => {
      const clean = String(b).replace(/^www\./, '').toLowerCase().trim();
      return clean && (domain === clean || domain.endsWith('.' + clean));
    });
    if (isBlocked && tab.id) {
      chrome.tabs.update(tab.id, {
        url: chrome.runtime.getURL(`blocked.html?domain=${encodeURIComponent(domain)}`)
      }).catch(() => {});
      return;
    }
  }

  let pendingNeural = null;

  await withStateLock(async () => {
    const state = await loadState();
    commitElapsed(state, now);

    const prevKey = state.currentSession?.contextKey || state.currentSession?.domain;
    const today = getTodayKey();
    const day = state.days[today];
    const existingDom = day.domains[contextKey];

    if (existingDom && prevKey !== contextKey) {
      existingDom.visits = (existingDom.visits || 0) + 1;
    }

    let urlPathname = '/';
    try { urlPathname = new URL(tab.url).pathname; } catch {}

    const metadata = { ...(existingDom?.metadata || {}), title: tab.title || domain, pathname: urlPathname, url: tab.url };
    const activity = { clicks: 0, keystrokes: 0, scrolls: 0, activeMs: 0, isAudible: Boolean(tab.audible) };
    const classifyInput = { domain, url: tab.url, title: tab.title, metadata, activity };

    const instant = domain === 'pomu'
      ? { category: 'casual', subcategory: 'Your stats', reason: 'Checking your stats', confidence: 1, aiSource: 'System' }
      : await classifyActivity(classifyInput, state.settings, null);
    if (domain === 'pomu') metadata.title = 'Pomu dashboard';

    state.currentSession = {
      tabId: tab.id,
      windowId: tab.windowId,
      url: tab.url,
      domain,
      contextKey,
      title: domain === 'pomu' ? 'Pomu dashboard' : (tab.title || domain),
      favicon: tab.favIconUrl || '',
      category: existingDom?.category || instant.category,
      subcategory: existingDom?.subcategory || instant.subcategory,
      reason: existingDom?.reason || instant.reason,
      confidence: existingDom?.confidence || instant.confidence,
      aiSource: existingDom?.aiSource || instant.aiSource,
      startTime: now,
      lastTick: now,
      metadata,
      activity
    };

    applyClassificationResult(state, contextKey, instant);
    await saveState(state);

    if (instant.aiSource !== 'System' && !instant.aiSource?.includes('Learned') && instant.confidence < 0.8) {
      pendingNeural = { classifyInput, settings: state.settings };
    }
  });

  if (pendingNeural) {
    scheduleNeuralRefinement(contextKey, pendingNeural.classifyInput, pendingNeural.settings);
  }
}

async function syncActiveTab() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (tab) await switchToTab(tab);
  } catch {

  }
}

async function init() {
  const state = await loadState();
  chrome.idle.setDetectionInterval(Number(state.settings.afkThresholdSeconds) || 60);
  const existing = await chrome.alarms.get(ALARM_NAME);
  if (!existing) chrome.alarms.create(ALARM_NAME, { periodInMinutes: 0.5 });
}

function warmUpNeural() {
  ensureOffscreenDocument().then((ok) => {
    if (!ok) return;
    chrome.runtime.sendMessage({ target: 'offscreen', type: 'WARMUP_NEURAL' })
      .then((res) => { if (res?.ready) syncActiveTab(); })
      .catch(() => {});
  });
}

// Tabs that were open before install/update don't have the content script yet.
async function injectIntoOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
    await Promise.all(tabs.map((t) =>
      chrome.scripting.executeScript({ target: { tabId: t.id }, files: ['content.js'] }).catch(() => {})
    ));
  } catch {}
}

// Runs every time the service worker wakes up.
init();

chrome.runtime.onInstalled.addListener(async () => {
  await init();
  await injectIntoOpenTabs();
  warmUpNeural();
  await syncActiveTab();
});

chrome.runtime.onStartup.addListener(async () => {
  // No model warm-up here: loading the neural model at every browser start costs
  // CPU and memory. It's loaded on demand the first time a page needs it.
  await init();
  await syncActiveTab();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) {
    await withStateLock(async () => {
      const state = await loadState();
      commitElapsed(state, Date.now());
      await saveState(state);
    });
  }
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  try {
    const tab = await chrome.tabs.get(tabId);
    await switchToTab(tab);
  } catch {

  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (tab.active && (changeInfo.url || changeInfo.title || changeInfo.status === 'complete')) {
    await switchToTab(tab);
  }
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    // Double-check: some platforms report NONE briefly while switching windows or opening the popup.
    try {
      const win = await chrome.windows.getLastFocused();
      if (win?.focused) return;
    } catch {}
    await withStateLock(async () => {
      const state = await loadState();
      commitElapsed(state, Date.now());
      let audible = false;
      if (state.currentSession?.tabId) {
        try { audible = Boolean((await chrome.tabs.get(state.currentSession.tabId)).audible); } catch {}
      }
      // Keep counting if a video/music is playing in the background (e.g. a lecture on a second screen).
      state.browserFocused = audible;
      await saveState(state);
    });
  } else {
    await withStateLock(async () => {
      const state = await loadState();
      commitElapsed(state, Date.now());
      state.browserFocused = true;
      await saveState(state);
    });
    await syncActiveTab();
  }
});

chrome.idle.onStateChanged.addListener(async (newState) => {
  const now = Date.now();
  await withStateLock(async () => {
    const state = await loadState();
    commitElapsed(state, now);

    if (newState === 'idle' || newState === 'locked') {
      if (!state.isAfk) {
        state.isAfk = true;
        state.afkStartTime = now;
        state.lastAfkTick = now;
        state.afkReason = newState;
      }
    } else if (newState === 'active') {
      if (state.isAfk && state.afkStartTime) {
        const today = getTodayKey();
        const durationMs = now - state.afkStartTime;
        if (durationMs >= 5000) {
          state.days[today].afkLog.push({
            startTime: state.afkStartTime,
            endTime: now,
            durationMs,
            reason: state.afkReason || 'idle'
          });
        }
      }
      state.isAfk = false;
      state.afkStartTime = null;
      state.lastAfkTick = null;
      state.afkReason = null;
      if (state.currentSession) {
        state.currentSession.lastTick = now;
      }
    }
    await saveState(state);
  });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg?.type) return;

  if (msg.type === 'ACTIVITY_PULSE') {
    const tabId = sender.tab?.id;
    const { metadata, activity } = msg.payload || {};
    withStateLock(async () => {
      const state = await loadState();
      const now = Date.now();
      commitElapsed(state, now);

      const sess = state.currentSession;
      if (sess && (!tabId || sess.tabId === tabId)) {
        const pulseDomain = metadata?.domain || sess.domain;
        const pulseUrl = metadata?.url || sess.url;
        const pulseKey = getContextKey(pulseDomain, pulseUrl);

        const contextChanged = pulseKey !== sess.contextKey;
        if (contextChanged) {
          sess.domain = pulseDomain;
          sess.url = pulseUrl;
          sess.contextKey = pulseKey;
          sess.startTime = now;
          sess.lastTick = now;
          sess.activity = { clicks: 0, keystrokes: 0, scrolls: 0, activeMs: 0, isAudible: Boolean(sender.tab?.audible) };

          sess._lastClassifyTime = 0;
          sess._lastClassifiedTitle = null;
        }

        sess.metadata = { ...sess.metadata, ...metadata };
        sess.title = metadata?.title || sess.title;
        sess.activity = {
          clicks: (sess.activity?.clicks || 0) + (activity?.clicks || 0),
          keystrokes: (sess.activity?.keystrokes || 0) + (activity?.keystrokes || 0),
          scrolls: (sess.activity?.scrolls || 0) + (activity?.scrolls || 0),
          activeMs: now - (sess.startTime || now),
          isVideoPlaying: Boolean(activity?.isVideoPlaying),
          isAudible: Boolean(sender.tab?.audible)
        };

        const today = getTodayKey();
        const dom = state.days[today]?.domains?.[sess.contextKey || sess.domain];
        if (dom) {
          dom.metadata = sess.metadata;
          dom.activitySignals = {
            clicks: (dom.activitySignals?.clicks || 0) + (activity?.clicks || 0),
            keystrokes: (dom.activitySignals?.keystrokes || 0) + (activity?.keystrokes || 0),
            scrolls: (dom.activitySignals?.scrolls || 0) + (activity?.scrolls || 0),
            isVideoPlaying: Boolean(activity?.isVideoPlaying)
          };
        }

        // Re-classify when the page actually changed (new context or new title, e.g. YouTube
        // finished loading the video info), otherwise at most once a minute.
        const hasRichMetadata = !!(metadata?.youtube || metadata?.h1 || metadata?.description);
        const sinceLastClassify = now - (sess._lastClassifyTime || 0);
        const titleChanged = hasRichMetadata && sess.title !== sess._lastClassifiedTitle;
        const shouldReclassify = contextChanged || (titleChanged && sinceLastClassify > 1500) || sinceLastClassify > 60000;

        if (shouldReclassify) {
          sess._lastClassifyTime = now;
          sess._lastClassifiedTitle = sess.title;
          const classifyInput = {
            domain: sess.domain,
            url: sess.url,
            title: sess.title,
            metadata: sess.metadata,
            activity: sess.activity
          };
          const instant = await classifyActivity(classifyInput, state.settings, null);
          applyClassificationResult(state, sess.contextKey || sess.domain, instant);

          if (!instant.aiSource?.includes('Learned') && instant.confidence < 0.8) {
            scheduleNeuralRefinement(sess.contextKey || sess.domain, classifyInput, state.settings);
          }
        }

        await saveState(state);
      }
    }).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (msg.type === 'GET_STATE') {
    // Popup asks for { scope: 'today' } every few seconds: skip the 14-day history
    // and don't write to storage (the 30s heartbeat persists it).
    const todayOnly = msg.payload?.scope === 'today';
    withStateLock(async () => {
      const state = await loadState();
      commitElapsed(state, Date.now());

      const now = Date.now();
      if (!_cachedAiStatus || now - _cachedAiStatus.ts > 60000) {
        _cachedAiStatus = { status: await checkBuiltInAiStatus(), ts: now };
      }
      const today = getTodayKey();
      return {
        today,
        day: state.days[today],
        days: todayOnly ? undefined : state.days,
        currentSession: state.currentSession,
        isAfk: state.isAfk,
        afkStartTime: state.afkStartTime,
        browserFocused: state.browserFocused !== false,
        settings: state.settings,
        aiStatus: _cachedAiStatus.status
      };
    }).then(sendResponse);
    return true;
  }

  if (msg.type === 'RECLASSIFY_DOMAIN') {
    const { contextKey, domain, newCategory } = msg.payload || {};
    const targetKey = contextKey || domain;
    withStateLock(async () => {
      const state = await loadState();
      const today = getTodayKey();
      const day = state.days[today];
      const dom = day?.domains?.[targetKey];
      if (dom && ['productive', 'casual', 'timepass'].includes(newCategory)) {
        const oldCat = dom.category;
        if (oldCat !== newCategory) {

          if (oldCat === 'productive') day.productiveMs = Math.max(0, day.productiveMs - dom.totalMs);
          else if (oldCat === 'timepass') day.timepassMs = Math.max(0, day.timepassMs - dom.totalMs);
          else day.casualMs = Math.max(0, day.casualMs - dom.totalMs);

          if (newCategory === 'productive') day.productiveMs += dom.totalMs;
          else if (newCategory === 'timepass') day.timepassMs += dom.totalMs;
          else day.casualMs += dom.totalMs;

          dom.category = newCategory;
          dom.reason = 'Manually classified (AI learned your preference)';
          dom.aiSource = 'User + Adaptive AI';
          dom.confidence = 1.0;

          if ((state.currentSession?.contextKey || state.currentSession?.domain) === targetKey) {
            state.currentSession.category = newCategory;
            state.currentSession.reason = dom.reason;
            state.currentSession.aiSource = dom.aiSource;
          }

          await learnFromFeedback(dom, newCategory);
          await saveState(state);
        }
      }
      return { ok: true, day };
    }).then(sendResponse);
    return true;
  }

  if (msg.type === 'REANALYZE_CURRENT') {
    (async () => {
      await syncActiveTab();
      const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (tab?.id) {
        try {
          const metaRes = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_METADATA' });
          if (metaRes?.metadata) {
            await withStateLock(async () => {
              const state = await loadState();
              if (state.currentSession) {
                state.currentSession.metadata = metaRes.metadata;
                state.currentSession.title = metaRes.metadata.title || state.currentSession.title;
                const updated = await classifyActivity(
                  {
                    domain: state.currentSession.domain,
                    url: state.currentSession.url,
                    title: state.currentSession.title,
                    metadata: state.currentSession.metadata,
                    activity: state.currentSession.activity
                  },
                  state.settings,
                  runNeuralClassify
                );
                state.currentSession.category = updated.category;
                state.currentSession.subcategory = updated.subcategory;
                state.currentSession.reason = updated.reason;
                state.currentSession.aiSource = updated.aiSource;
                const today = getTodayKey();
                const dom = state.days[today]?.domains?.[state.currentSession.contextKey || state.currentSession.domain];
                if (dom) {
                  dom.category = updated.category;
                  dom.subcategory = updated.subcategory;
                  dom.reason = updated.reason;
                  dom.aiSource = updated.aiSource;
                }
                await saveState(state);
              }
            });
          }
        } catch {

        }
      }
      const state = await loadState();
      const today = getTodayKey();
      sendResponse({ ok: true, currentSession: state.currentSession, day: state.days[today] });
    })();
    return true;
  }

  if (msg.type === 'TOGGLE_TRACKING') {
    withStateLock(async () => {
      const state = await loadState();
      commitElapsed(state, Date.now());
      state.settings.trackingEnabled = !state.settings.trackingEnabled;
      if (state.currentSession) {
        state.currentSession.lastTick = Date.now();
      }
      await saveState(state);
      return { trackingEnabled: state.settings.trackingEnabled };
    }).then(sendResponse);
    return true;
  }

  if (msg.type === 'UPDATE_SETTINGS') {
    withStateLock(async () => {
      const state = await loadState();
      state.settings = { ...state.settings, ...(msg.payload || {}) };
      chrome.idle.setDetectionInterval(Number(state.settings.afkThresholdSeconds) || 60);
      await saveState(state);
      return { ok: true, settings: state.settings };
    }).then(sendResponse);
    return true;
  }

  if (msg.type === 'CLEAR_TODAY') {
    withStateLock(async () => {
      const state = await loadState();
      const today = getTodayKey();
      state.days[today] = createEmptyDay();
      if (state.currentSession) {
        state.currentSession.lastTick = Date.now();
      }
      await saveState(state);
      return { ok: true };
    }).then(sendResponse);
    return true;
  }
});
