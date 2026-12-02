let currentFilter = 'all';
let latestData = null;
let lastSitesSig = '';

function displayDomain(domain) {
  if (domain === 'pomu') return 'Pomu Dashboard';
  if (domain === 'extension-page') return 'Extension page';
  if (domain === 'local-file') return 'Local file';
  if (domain === 'browser-ui' || domain === 'newtab') return 'New tab';
  return domain;
}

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

function renderDashboard(data) {
  latestData = data;
  const { day, aiStatus, today, settings } = data;
  const isDark = settings?.theme === 'dark';
  document.body.classList.toggle('dark', isDark);
  const themeBtn = document.getElementById('themeBtn');
  if (themeBtn) themeBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';

  const prod = day?.productiveMs || 0;
  const cas = day?.casualMs || 0;
  const tp = day?.timepassMs || 0;
  const afk = day?.afkMs || 0;
  const activeTotal = prod + cas + tp;
  const score = activeTotal > 0 ? Math.round(((prod + cas * 0.4) / activeTotal) * 100) : 0;

  document.getElementById('aiStatusLine').textContent =
    `Private on-device tracking · ${today}`;
  document.getElementById('dashScore').textContent = `${score}%`;
  document.getElementById('dashSub').textContent = `${formatDuration(activeTotal)} active · ${formatDuration(afk)} away`;

  document.getElementById('dashProd').textContent = formatDuration(prod);
  document.getElementById('dashCas').textContent = formatDuration(cas);
  document.getElementById('dashTp').textContent = formatDuration(tp);
  document.getElementById('dashAfk').textContent = formatDuration(afk);

  renderSitesList(day);
  renderWeeklyReport(data.days || {});
  renderBlockedList(settings?.blockedDomains || []);
  renderSuggestedBlocks(data.days || {}, settings?.blockedDomains || []);
  renderTimeline(day);
}

function renderSitesList(day) {
  const container = document.getElementById('sitesList');
  // The list refreshes every 5s; don't rebuild it while a category dropdown is open.
  if (container.querySelector('.fp-select.open')) return;

  const domains = Object.values(day?.domains || {})
    .filter((d) => d.domain !== 'pomu')
    .filter((d) => currentFilter === 'all' || d.category === currentFilter)
    .sort((a, b) => b.totalMs - a.totalMs);

  // Skip the rebuild (and favicon flicker) when nothing visible changed.
  const sig = currentFilter + '|' + domains.map((d) => `${d.contextKey}:${Math.floor((d.totalMs || 0) / 1000)}:${d.category}`).join(',');
  if (sig === lastSitesSig) return;
  lastSitesSig = sig;

  if (domains.length === 0) {
    container.innerHTML = '<div class="empty-state">No websites in this category yet.</div>';
    return;
  }

  container.innerHTML = '';
  for (const dom of domains) {
    const row = document.createElement('div');
    row.className = 'site-row';

    const left = document.createElement('div');
    left.className = 'site-left';

    const fav = document.createElement('div');
    fav.className = 'site-fav';
    const isLocalFile = dom.domain === 'local-file' || (dom.url || '').startsWith('file://');
    const isExtPage = (dom.url || '').startsWith('chrome-extension://') || dom.domain === 'extension-page' || /^[a-p]{32}$/.test(dom.domain || '');
    const isBrowserUI = ['extensions', 'newtab', 'settings', 'browser-ui'].includes(dom.domain) || (dom.url || '').startsWith('chrome://');

    if (isLocalFile) {
      fav.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f43f5e"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/></svg>`;
    } else if (isExtPage) {
      fav.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#60a5fa"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`;
    } else if (isBrowserUI) {
      fav.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#94a3b8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/><line x1="19.8" y1="16.5" x2="14.6" y2="13.5"/><line x1="4.2" y1="16.5" x2="9.4" y2="13.5"/></svg>`;
    } else if (dom.favicon) {
      const img = document.createElement('img');
      img.onload = () => detectMonochromeIcon(img);
      img.src = dom.favicon;
      img.onerror = () => {
        img.remove();
        fav.textContent = (dom.domain || '?')[0].toUpperCase();
      };
      fav.appendChild(img);
    } else {
      fav.textContent = (dom.domain || '?')[0].toUpperCase();
    }

    const info = document.createElement('div');
    info.className = 'site-info';

    const domName = document.createElement('div');
    domName.className = 'site-dom';
    const isVideoCtx = dom.contextKey && dom.contextKey.includes('#');
    domName.textContent = isVideoCtx
      ? `${dom.title || dom.domain} (${dom.subcategory || 'YouTube'})`
      : `${displayDomain(dom.domain)} • ${dom.subcategory || 'Web'}`;

    const title = document.createElement('div');
    title.className = 'site-title';
    title.textContent = isVideoCtx
      ? `${dom.domain} • ${dom.metadata?.youtube?.channelName || dom.subcategory || ''}`
      : (dom.title || dom.metadata?.description || dom.domain);

    const sig = dom.activitySignals || {};
    const signals = document.createElement('div');
    signals.className = 'site-signals';
    signals.textContent = dom.reason || dom.subcategory || '';

    info.appendChild(domName);
    info.appendChild(title);
    info.appendChild(signals);
    left.appendChild(fav);
    left.appendChild(info);

    const right = document.createElement('div');
    right.className = 'site-right';

    const timeEl = document.createElement('span');
    timeEl.className = 'site-time';
    timeEl.textContent = formatDuration(dom.totalMs);

    const select = document.createElement('select');
    select.className = `cat-select ${dom.category}`;
    for (const optVal of ['productive', 'casual', 'timepass']) {
      const opt = document.createElement('option');
      opt.value = optVal;
      opt.textContent = optVal.charAt(0).toUpperCase() + optVal.slice(1);
      if (dom.category === optVal) opt.selected = true;
      select.appendChild(opt);
    }
    select.addEventListener('change', () => {
      chrome.runtime.sendMessage(
        { type: 'RECLASSIFY_DOMAIN', payload: { contextKey: dom.contextKey || dom.domain, domain: dom.domain, newCategory: select.value } },
        () => { lastSitesSig = ''; loadDashboard(); }
      );
    });

    right.appendChild(timeEl);
    right.appendChild(select);
    row.appendChild(left);
    row.appendChild(right);
    container.appendChild(row);
  }
}

function renderTimeline(day) {
  const container = document.getElementById('afkSummaryList');
  const items = [...(day?.timeline || [])].filter((t) => t.domain !== 'pomu').reverse().slice(0, 40);

  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">No AFK periods or timeline blocks recorded yet.</div>';
    return;
  }

  container.innerHTML = '';
  for (const item of items) {
    const row = document.createElement('div');
    row.className = `tl-item ${item.isAfk ? 'afk' : ''}`;

    const left = document.createElement('div');
    left.className = 'tl-left';

    const dot = document.createElement('span');
    dot.className = `tl-dot ${item.isAfk ? 'afk' : item.category}`;

    const txt = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'tl-title';
    title.textContent = item.isAfk ? `${item.title} (AFK)` : `${displayDomain(item.domain)} · ${item.category}`;

    const time = document.createElement('div');
    time.className = 'tl-time';
    time.textContent = `${formatClock(item.startTime)} to ${formatClock(item.endTime)}`;

    txt.appendChild(title);
    txt.appendChild(time);
    left.appendChild(dot);
    left.appendChild(txt);

    const dur = document.createElement('span');
    dur.className = 'tl-dur';
    dur.textContent = formatDuration(item.durationMs);

    row.appendChild(left);
    row.appendChild(dur);
    container.appendChild(row);
  }
}

function loadDashboard() {
  chrome.runtime.sendMessage({ type: 'GET_STATE' }, (res) => {
    if (!chrome.runtime.lastError && res) {
      renderDashboard(res);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadDashboard();
  setInterval(loadDashboard, 5000);

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      lastSitesSig = '';
      if (latestData) renderSitesList(latestData.day);
    });
  });

  document.getElementById('themeBtn').addEventListener('click', () => {
    const nextDark = !document.body.classList.contains('dark');
    document.body.classList.toggle('dark', nextDark);
    document.getElementById('themeBtn').textContent = nextDark ? 'Light Mode' : 'Dark Mode';
    chrome.runtime.sendMessage({
      type: 'UPDATE_SETTINGS',
      payload: { theme: nextDark ? 'dark' : 'light' }
    });
  });

  document.getElementById('exportBtn').addEventListener('click', () => {
    if (!latestData) return;
    const blob = new Blob([JSON.stringify(latestData.day, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focuspulse-${latestData.today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.getElementById('clearBtn').addEventListener('click', () => {
    if (!confirm("Reset today? Everything Pomu tracked today will be deleted. This can't be undone.")) return;
    chrome.runtime.sendMessage({ type: 'CLEAR_TODAY' }, () => { lastSitesSig = ''; loadDashboard(); });
  });
});

function renderWeeklyReport(days) {
  const avgEl = document.getElementById('weeklyAvgScore');
  const deltaEl = document.getElementById('weeklyDelta');
  const barsWrap = document.getElementById('weeklyBars');
  const prodTotalEl = document.getElementById('weeklyProdTotal');
  const sparkSvg = document.getElementById('weeklySparkline');
  const sparkSub = document.getElementById('weeklySparkSub');
  const footerNote = document.getElementById('weeklyFooterNote');
  if (!barsWrap || !avgEl) return;

  const getDayScore = (rec) => {
    const p = rec?.productiveMs || 0;
    const c = rec?.casualMs || 0;
    const t = rec?.timepassMs || 0;
    const tot = p + c + t;
    return tot > 0 ? Math.round(((p + c * 0.4) / tot) * 100) : 0;
  };

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = d.toLocaleDateString(undefined, { weekday: 'narrow' });
    const rec = days[key] || {};
    const p = rec.productiveMs || 0;
    const c = rec.casualMs || 0;
    const t = rec.timepassMs || 0;
    const score = getDayScore(rec);
    last7.push({ key, label, p, c, t, total: p + c + t, score, isToday: i === 0 });
  }

  const activeDays = last7.filter((d) => d.total > 0);
  const avgScore = activeDays.length > 0
    ? Math.round(activeDays.reduce((s, d) => s + d.score, 0) / activeDays.length)
    : 0;
  avgEl.textContent = avgScore;

  const prev7Scores = [];
  for (let i = 13; i >= 7; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const rec = days[key];
    if (rec && (rec.productiveMs || rec.casualMs || rec.timepassMs)) {
      prev7Scores.push(getDayScore(rec));
    }
  }
  const baseline = prev7Scores.length > 0
    ? Math.round(prev7Scores.reduce((a, b) => a + b, 0) / prev7Scores.length)
    : 70;
  const diff = avgScore - baseline;
  if (deltaEl) {
    deltaEl.classList.toggle('down', diff < 0);
    const arrow = diff >= 0 ? '↑' : '↓';
    const sign = diff >= 0 ? '+' : '';
    const refLabel = prev7Scores.length > 0 ? 'vs last week' : 'vs 70% goal';
    deltaEl.innerHTML = `<div>${arrow}</div><div>${sign}${diff}% ${refLabel}</div>`;
  }

  const maxDayTotal = Math.max(1, ...last7.map((d) => d.total));
  barsWrap.innerHTML = last7.map((d) => {
    const heightPct = d.total > 0 ? Math.max(24, Math.round((d.total / maxDayTotal) * 100)) : 18;
    const pPct = d.total > 0 ? Math.round((d.p / d.total) * 100) : 0;
    const cPct = d.total > 0 ? Math.round((d.c / d.total) * 100) : 0;
    const tPct = d.total > 0 ? Math.max(0, 100 - pPct - cPct) : 0;
    return `
      <div class="w-pill-col ${d.isToday ? 'is-today' : ''}" title="${d.key}: ${d.score}% focus (${formatDuration(d.total)})">
        <div class="w-pill-bar ${d.isToday ? 'today' : ''}" style="height:${heightPct}%">
          ${d.total > 0 ? `
            <div class="w-seg-prod" style="height:${pPct}%"></div>
            <div class="w-seg-cas" style="height:${cPct}%"></div>
            <div class="w-seg-tp" style="height:${tPct}%"></div>
          ` : ''}
        </div>
        <span class="w-pill-label">${d.label}</span>
      </div>
    `;
  }).join('');

  const totP = last7.reduce((s, d) => s + d.p, 0);
  if (prodTotalEl) prodTotalEl.textContent = formatDuration(totP);

  if (sparkSvg) {
    const maxP = Math.max(1, ...last7.map((d) => d.p));
    const pts = last7.map((d, idx) => {
      const x = Math.round((idx / 6) * 112 + 4);
      const y = Math.round(28 - (d.p / maxP) * 22);
      return [x, y];
    });
    const pathD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
    const [lx, ly] = pts[pts.length - 1];
    sparkSvg.innerHTML = `
      <path d="${pathD}" fill="none" stroke="#a3e635" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="${lx}" cy="${ly}" r="3.5" fill="#bef264" />
    `;
  }

  if (sparkSub) {
    const todayScore = last7[6].score;
    const vsAvg = todayScore - avgScore;
    sparkSub.textContent = `${vsAvg >= 0 ? '+' : ''}${vsAvg}% vs avg`;
  }

  if (footerNote) {
    const belowCount = last7.filter((d) => d.score < 70).length;
    footerNote.textContent = `${belowCount} of 7 days below baseline`;
  }
}

let lastBlockedSig = null;
function renderBlockedList(blockedDomains) {
  const list = document.getElementById('blockedList');
  if (!list) return;
  const sig = (blockedDomains || []).join(',');
  if (sig === lastBlockedSig) return;
  lastBlockedSig = sig;
  if (!blockedDomains || blockedDomains.length === 0) {
    list.innerHTML = '<div class="empty-state">No websites blocked yet.</div>';
    return;
  }
  list.innerHTML = '';
  blockedDomains.forEach((domain) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'favicon-chip blocked';
    chip.title = `${domain} — Click to unblock`;
    chip.innerHTML = `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64" alt="${domain}" /><span class="favicon-badge">&times;</span>`;
    chip.addEventListener('click', () => {
      const next = (latestData?.settings?.blockedDomains || []).filter((d) => d !== domain);
      chrome.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        payload: { blockedDomains: next }
      }, () => loadDashboard());
    });
    list.appendChild(chip);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('blockDomainInput');
  const addBtn = document.getElementById('addBlockBtn');
  const addDomain = () => {
    const raw = (input?.value || '').trim().toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];
    if (!raw || !raw.includes('.')) return;
    const current = latestData?.settings?.blockedDomains || [];
    if (!current.includes(raw)) {
      chrome.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        payload: { blockedDomains: [...current, raw] }
      }, () => {
        input.value = '';
        loadDashboard();
      });
    } else {
      input.value = '';
    }
  };
  addBtn?.addEventListener('click', addDomain);
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addDomain();
  });
});

let lastSuggestSig = '';
function renderSuggestedBlocks(days, blockedDomains) {
  const wrap = document.getElementById('suggestedBlockWrap');
  const list = document.getElementById('suggestedBlockList');
  if (!wrap || !list) return;

  const blockedSet = new Set((blockedDomains || []).map((d) => d.toLowerCase()));
  const timepassByDomain = {};

  Object.values(days || {}).forEach((dayRec) => {
    const doms = dayRec?.domains || {};
    Object.values(doms).forEach((rec) => {
      if (rec?.category === 'timepass' && rec.domain && !['local-file', 'pomu', 'extension-page', 'browser-ui', 'newtab'].includes(rec.domain)) {
        const dom = rec.domain.replace(/^www\./, '').toLowerCase();
        if (!blockedSet.has(dom)) {
          timepassByDomain[dom] = (timepassByDomain[dom] || 0) + (rec.totalMs || 0);
        }
      }
    });
  });

  const topDistracting = Object.entries(timepassByDomain)
    .filter(([, ms]) => ms > 10000)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  if (topDistracting.length === 0) {
    wrap.classList.add('hidden');
    lastSuggestSig = '';
    return;
  }
  const sig = topDistracting.map(([d, ms]) => `${d}:${Math.floor(ms / 60000)}`).join(',');
  if (sig === lastSuggestSig) return;
  lastSuggestSig = sig;

  wrap.classList.remove('hidden');
  list.innerHTML = '';
  topDistracting.forEach(([dom, ms]) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'favicon-chip';
    btn.title = `${dom} (${formatDuration(ms)} timepass) — Click to block`;
    btn.innerHTML = `<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(dom)}&sz=64" alt="${dom}" /><span class="favicon-badge">+</span>`;
    btn.addEventListener('click', () => {
      const current = latestData?.settings?.blockedDomains || [];
      if (!current.includes(dom)) {
        chrome.runtime.sendMessage({
          type: 'UPDATE_SETTINGS',
          payload: { blockedDomains: [...current, dom] }
        }, () => loadDashboard());
      }
    });
    list.appendChild(btn);
  });
}
