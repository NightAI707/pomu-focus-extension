

function detectMonochromeIcon(img) {
  try {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 16, 16);
    const data = ctx.getImageData(0, 0, 16, 16).data;
    let visible = 0, white = 0, black = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 40) continue;
      visible++;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 225 && g > 225 && b > 225) white++;
      else if (r < 35 && g < 35 && b < 35) black++;
    }
    img.classList.remove('icon-is-white', 'icon-is-black');
    if (visible > 0) {
      if (white / visible >= 0.85) img.classList.add('icon-is-white');
      else if (black / visible >= 0.85) img.classList.add('icon-is-black');
    }
  } catch {
    if (/favicon[-_]?dark|white/i.test(img.src || '')) {
      img.classList.add('icon-is-white');
    }
  }
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m`;
  return `${secs}s`;
}

function formatClock(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function displayDomain(domain) {
  if (domain === 'pomu') return 'Pomu Dashboard';
  if (domain === 'extension-page') return 'Extension page';
  if (domain === 'local-file') return 'Local file';
  if (domain === 'browser-ui' || domain === 'newtab') return 'New tab';
  return domain;
}

let currentDomain = null;
let currentContextKey = null;

let lastAvatarSig = null;

function renderAvatarRow(day) {
  const row = document.getElementById('avatarRow');

  // One circle per site (YouTube videos etc. are tracked per-video, so merge them).
  const byDomain = {};
  for (const rec of Object.values(day?.domains || {})) {
    if (!rec || rec.domain === 'pomu' || (rec.totalMs || 0) < 1000) continue;
    const g = byDomain[rec.domain];
    if (!g) {
      byDomain[rec.domain] = { ...rec, contextKey: rec.domain, _cats: { [rec.category]: rec.totalMs } };
    } else {
      g.totalMs += rec.totalMs;
      g._cats[rec.category] = (g._cats[rec.category] || 0) + rec.totalMs;
      if (!g.favicon && rec.favicon) g.favicon = rec.favicon;
    }
  }
  const domains = Object.values(byDomain)
    .map((g) => ({ ...g, category: Object.entries(g._cats).sort((a, b) => b[1] - a[1])[0][0] }))
    .sort((a, b) => b.totalMs - a.totalMs)
    .slice(0, 4);

  // Only rebuild (and re-load favicons) when the visible minutes/sites change.
  const sig = domains.map((d) => `${d.domain}:${d.category}:${Math.floor(d.totalMs / 60000)}`).join('|') +
    `#afk:${Math.floor((day?.afkMs || 0) / 60000)}`;
  if (sig === lastAvatarSig) return;
  lastAvatarSig = sig;
  row.innerHTML = '';

  for (const dom of domains) {
    const circle = document.createElement('div');
    circle.className = `avatar-circle ${dom.category || 'casual'}`;
    circle.title = `${displayDomain(dom.domain)} • ${dom.category} (${formatDuration(dom.totalMs)})`;

    const PDF_ICON_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f43f5e"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`;
    const EXT_ICON_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#60a5fa"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;
    const BROWSER_ICON_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#94a3b8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/><line x1="19.8" y1="16.5" x2="14.6" y2="13.5"/><line x1="4.2" y1="16.5" x2="9.4" y2="13.5"/></svg>`;
    const isLocalFile = dom.domain === 'local-file' || (dom.url || '').startsWith('file://');
    const isExtPage = (dom.url || '').startsWith('chrome-extension://') || dom.domain === 'extension-page' || /^[a-p]{32}$/.test(dom.domain || '');
    const isBrowserUI = ['extensions', 'newtab', 'settings', 'browser-ui'].includes(dom.domain) || (dom.url || '').startsWith('chrome://');

    if (isLocalFile) {
      circle.innerHTML = PDF_ICON_SVG;
    } else if (isExtPage) {
      circle.innerHTML = EXT_ICON_SVG;
    } else if (isBrowserUI) {
      circle.innerHTML = BROWSER_ICON_SVG;
    } else if (dom.favicon) {
      const img = document.createElement('img');
      img.onload = () => detectMonochromeIcon(img);
      img.src = dom.favicon;
      img.alt = dom.domain;
      img.onerror = () => {
        img.remove();
        const span = document.createElement('span');
        span.className = 'av-letter';
        span.textContent = (dom.domain || '?')[0].toUpperCase();
        circle.appendChild(span);
      };
      circle.appendChild(img);
    } else {
      const span = document.createElement('span');
      span.className = 'av-letter';
      span.textContent = (dom.domain || '?')[0].toUpperCase();
      circle.appendChild(span);
    }

    circle.addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
    });
    row.appendChild(circle);
  }

  for (let i = domains.length; i < 4; i++) {
    const empty = document.createElement('div');
    empty.className = 'avatar-circle';
    empty.title = 'Browse sites to populate';
    const span = document.createElement('span');
    span.className = 'av-letter';
    span.style.color = '#cbd5e1';
    span.textContent = '•';
    empty.appendChild(span);
    row.appendChild(empty);
  }

  const afkCircle = document.createElement('div');
  afkCircle.className = 'avatar-circle afk';
  afkCircle.title = `AFK / Idle Time today: ${formatDuration(day?.afkMs || 0)}`;
  afkCircle.innerHTML = `<span class="av-afk-txt">AFK</span><span class="av-afk-min">${formatDuration(day?.afkMs || 0)}</span>`;
  afkCircle.addEventListener('click', () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
  });
  row.appendChild(afkCircle);
}

function renderState(data) {
  if (!data) return;
  const { day, currentSession, isAfk, settings, aiStatus } = data;

  const prod = day?.productiveMs || 0;
  const cas = day?.casualMs || 0;
  const tp = day?.timepassMs || 0;
  const afk = day?.afkMs || 0;
  const activeTotal = prod + cas + tp;

  const score = activeTotal > 0 ? Math.round(((prod + cas * 0.4) / activeTotal) * 100) : 0;

  document.getElementById('totalScreentime').textContent = formatDuration(activeTotal);
  document.getElementById('focusScorePill').textContent = `${score}% focus`;
  document.getElementById('heroSub').textContent = `${formatDuration(prod)} productive · ${formatDuration(tp)} wasted`;

  const prodPct = activeTotal > 0 ? (prod / activeTotal) * 100 : 0;
  const casPct = activeTotal > 0 ? (cas / activeTotal) * 100 : 0;
  const tpPct = activeTotal > 0 ? (tp / activeTotal) * 100 : 0;
  document.getElementById('barProductive').style.width = `${prodPct}%`;
  document.getElementById('barCasual').style.width = `${casPct}%`;
  document.getElementById('barWasted').style.width = `${tpPct}%`;

  const currentCat = currentSession?.category;
  let mascotMood = 'neutral';
  let moodLabel = 'Casual';
  if (isAfk) {
    mascotMood = 'afk';
    moodLabel = 'Away';
  } else if (currentCat === 'timepass') {
    if (tp > 15 * 60 * 1000) {
      mascotMood = 'furious';
      moodLabel = 'Furious!';
    } else {
      mascotMood = 'angry';
      moodLabel = 'Timepass!';
    }
  } else if (currentCat === 'casual') {
    mascotMood = 'neutral';
    moodLabel = 'Casual';
  } else if (currentCat === 'productive') {
    if (score > 90) { mascotMood = 'ultra-happy'; moodLabel = 'Peak Flow!'; }
    else if (score > 75) { mascotMood = 'super-happy'; moodLabel = 'Super Focused!'; }
    else { mascotMood = 'happy'; moodLabel = 'Focused'; }
  } else if (tp > prod && tp > cas) {
    if (tp > 15 * 60 * 1000) {
      mascotMood = 'furious';
      moodLabel = 'Furious!';
    } else {
      mascotMood = 'angry';
      moodLabel = 'Timepass!';
    }
  } else if (prod >= cas && prod >= tp && prod > 0) {
    if (score > 90) { mascotMood = 'ultra-happy'; moodLabel = 'Peak Flow!'; }
    else if (score > 75) { mascotMood = 'super-happy'; moodLabel = 'Super Focused!'; }
    else { mascotMood = 'happy'; moodLabel = 'Focused'; }
  }
  const mascotWrap = document.getElementById('mascotWrap');
  if (mascotWrap) {
    const isSquished = mascotWrap.classList.contains('squished');
    mascotWrap.className = `mascot-wrap ${mascotMood}${isSquished ? ' squished' : ''}`;
    // Tint the hero card to match Pomu's mood.
    const hero = document.getElementById('heroCard');
    if (hero) hero.className = `hero-card ${mascotMood}`;
    document.getElementById('mascotMoodTag').textContent = moodLabel;
  }

  document.getElementById('timeProductive').textContent = formatDuration(prod);
  document.getElementById('timeCasual').textContent = formatDuration(cas);
  document.getElementById('timeTimepass').textContent = formatDuration(tp);
  document.getElementById('timeAfk').textContent = formatDuration(afk);

  const dot = document.getElementById('statusDot');
  const pauseText = document.getElementById('pauseBtnText');
  const pauseIcon = document.getElementById('pauseBtnIcon');

  const PAUSE_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><rect x="3" y="2.5" width="3.5" height="11" rx="1.2"/><rect x="9.5" y="2.5" width="3.5" height="11" rx="1.2"/></svg>`;
  const PLAY_SVG = `<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 2.8a.8.8 0 0 1 1.22-.68l8.2 5.2a.8.8 0 0 1 0 1.36l-8.2 5.2A.8.8 0 0 1 4 13.2V2.8z"/></svg>`;
  if (!settings?.trackingEnabled) {
    if (dot) { dot.className = 'status-dot paused'; dot.title = 'Tracking Paused'; }
    pauseText.textContent = 'Resume';
    pauseIcon.innerHTML = PLAY_SVG;
  } else if (isAfk) {
    if (dot) { dot.className = 'status-dot afk'; dot.title = 'User is AFK'; }
    pauseText.textContent = 'Pause';
    pauseIcon.innerHTML = PAUSE_SVG;
  } else {
    if (dot) { dot.className = 'status-dot active'; dot.title = 'Tracking Active'; }
    pauseText.textContent = 'Pause';
    pauseIcon.innerHTML = PAUSE_SVG;
  }

  renderAvatarRow(day);

  const domKey = currentSession?.domain;
  const ctxKey = currentSession?.contextKey || domKey;
  const domRecord = ctxKey ? day?.domains?.[ctxKey] : null;
  currentDomain = domKey || null;
  currentContextKey = ctxKey || null;

  const cat = isAfk ? 'afk' : (currentSession?.category || domRecord?.category || 'casual');
  const iconWrap = document.getElementById('actIconWrap');
  iconWrap.className = `act-icon-wrap ${cat}`;

  const accentBar = document.getElementById('actAccent');
  if (accentBar) accentBar.className = `act-accent ${cat}`;

  const favEl = document.getElementById('actFavicon');
  const initEl = document.getElementById('actInitial');

  if (currentSession?.favicon && !isAfk && domKey !== 'pomu') {
    favEl.onload = () => detectMonochromeIcon(favEl);
    if (favEl.getAttribute('src') !== currentSession.favicon) favEl.src = currentSession.favicon;
    favEl.style.display = 'block';
    initEl.style.display = 'none';
    favEl.onerror = () => {
      favEl.style.display = 'none';
      initEl.style.display = 'block';
    };
  } else {
    favEl.style.display = 'none';
    initEl.style.display = 'block';
    initEl.textContent = isAfk ? 'Z' : (domKey ? displayDomain(domKey)[0].toUpperCase() : '•');
  }

  const displayTitle = isAfk
    ? 'Away from keyboard'
    : !currentSession
      ? 'No active tab'
      : (currentContextKey?.includes('#') ? (currentSession?.title || domKey) : displayDomain(domKey));

  document.getElementById('actDomain').textContent = displayTitle;
  document.getElementById('actDomain').title = displayTitle;
  const badge = document.getElementById('actCatBadge');
  badge.className = `cat-badge ${cat}`;
  badge.textContent = cat === 'afk' ? 'AFK' : cat;
  // Nothing to reclassify when idle, on no tab, or on Pomu's own pages.
  badge.style.display = (!currentSession && !isAfk) || domKey === 'pomu' ? 'none' : '';

  const subText = isAfk
    ? `Idle since ${formatClock(data.afkStartTime)}`
    : !currentSession
      ? 'Switch to a tab to start tracking'
      : `${formatClock(currentSession?.startTime)} · ${currentSession?.subcategory || 'Web'}`;
  document.getElementById('actSub').textContent = subText;

  const dur = isAfk ? afk : (domRecord?.totalMs || 0);
  document.getElementById('actDuration').textContent = formatDuration(dur);

  const isDark = settings?.theme === 'dark';
  document.body.classList.toggle('dark', isDark);
  document.getElementById('themeToggle').checked = isDark;
  document.getElementById('aiEngineStatus').textContent = aiStatus?.available
    ? 'Running privately on your device · Chrome AI ready'
    : 'Running privately on your device';
  document.getElementById('afkSelect').value = String(settings?.afkThresholdSeconds || 60);
  document.getElementById('builtInAiToggle').checked = settings?.useBuiltInAi !== false;
  document.getElementById('ollamaToggle').checked = Boolean(settings?.useOllama);
  document.getElementById('ollamaModelInput').value = settings?.ollamaModel || 'llama3.2';
  document.getElementById('ollamaModelRow').classList.toggle('hidden', !settings?.useOllama);
}

// Instant first paint straight from storage, before the background worker wakes up.
function paintFromStorage() {
  chrome.storage.local.get('fp_state_v1', (res) => {
    const st = res?.fp_state_v1;
    if (!st || painted) return;
    const d = new Date();
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    renderState({
      day: st.days?.[key] || {},
      currentSession: st.currentSession,
      isAfk: st.isAfk,
      afkStartTime: st.afkStartTime,
      settings: st.settings
    });
  });
}

let painted = false;

function refreshState() {
  chrome.runtime.sendMessage({ type: 'GET_STATE', payload: { scope: 'today' } }, (res) => {
    if (res) painted = true;
    if (!chrome.runtime.lastError && res) {
      renderState(res);
    } else {
      document.getElementById('actDomain').textContent = "Can't reach tracker";
      document.getElementById('actSub').textContent = 'Reload Pomu from the extensions page';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Fill the avatar row right away so the layout never collapses while data loads.
  renderAvatarRow({});
  paintFromStorage();
  refreshState();
  const liveTimer = setInterval(refreshState, 3000);
  window.addEventListener('unload', () => clearInterval(liveTimer));

  const mascotWrap = document.getElementById('mascotWrap');
  if (mascotWrap) {
    mascotWrap.addEventListener('click', () => {
      mascotWrap.classList.remove('squished');
      void mascotWrap.offsetWidth;
      mascotWrap.classList.add('squished');
      setTimeout(() => mascotWrap.classList.remove('squished'), 480);
    });
  }

  document.getElementById('actCatBadge').addEventListener('click', () => {
    if (!currentDomain || currentDomain === 'pomu') return;
    document.getElementById('reclassifyBar').classList.toggle('hidden');
  });

  document.querySelectorAll('.rec-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentContextKey && !currentDomain) return;
      const newCategory = btn.dataset.cat;
      chrome.runtime.sendMessage(
        { type: 'RECLASSIFY_DOMAIN', payload: { contextKey: currentContextKey, domain: currentDomain, newCategory } },
        () => {
          document.getElementById('reclassifyBar').classList.add('hidden');
          refreshState();
        }
      );
    });
  });

  document.getElementById('pauseBtn').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'TOGGLE_TRACKING' }, () => refreshState());
  });

  document.getElementById('refreshBtn').addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'REANALYZE_CURRENT' }, () => refreshState());
  });

  const openDash = () => chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') });
  document.getElementById('dashboardBtn').addEventListener('click', openDash);
  document.getElementById('viewAllLink').addEventListener('click', openDash);

  const drawer = document.getElementById('settingsDrawer');
  const infoBtn = document.getElementById('infoBtn');
  if (infoBtn) infoBtn.addEventListener('click', () => drawer.classList.remove('hidden'));
  document.getElementById('settingsBtn').addEventListener('click', () => drawer.classList.remove('hidden'));
  document.getElementById('closeDrawerBtn').addEventListener('click', () => drawer.classList.add('hidden'));

  const saveSettings = () => {
    const useOllama = document.getElementById('ollamaToggle').checked;
    const theme = document.getElementById('themeToggle').checked ? 'dark' : 'light';
    document.body.classList.toggle('dark', theme === 'dark');
    document.getElementById('ollamaModelRow').classList.toggle('hidden', !useOllama);
    chrome.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      payload: {
        theme,
        afkThresholdSeconds: Number(document.getElementById('afkSelect').value),
        useBuiltInAi: document.getElementById('builtInAiToggle').checked,
        useOllama,
        ollamaModel: document.getElementById('ollamaModelInput').value.trim() || 'llama3.2'
      }
    }, () => refreshState());
  };

  document.getElementById('themeToggle').addEventListener('change', saveSettings);
  document.getElementById('afkSelect').addEventListener('change', saveSettings);
  document.getElementById('builtInAiToggle').addEventListener('change', saveSettings);
  document.getElementById('ollamaToggle').addEventListener('change', saveSettings);
  document.getElementById('ollamaModelInput').addEventListener('change', saveSettings);
});
