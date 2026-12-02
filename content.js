(() => {
  if (window.__focusPulseInjected) return;
  window.__focusPulseInjected = true;

  const metrics = {
    clicks: 0,
    keystrokes: 0,
    scrolls: 0,
    mouseMoves: 0,
    lastInteractionAt: Date.now()
  };

  let lastMouseTs = 0;
  let lastScrollTs = 0;
  let lastUrl = location.href;

  function markInteraction() {
    metrics.lastInteractionAt = Date.now();
  }

  document.addEventListener('click', () => {
    metrics.clicks += 1;
    markInteraction();
  }, { passive: true, capture: true });

  document.addEventListener('keydown', () => {
    metrics.keystrokes += 1;
    markInteraction();
  }, { passive: true, capture: true });

  document.addEventListener('scroll', () => {
    const now = Date.now();
    if (now - lastScrollTs > 400) {
      metrics.scrolls += 1;
      lastScrollTs = now;
      markInteraction();
    }
  }, { passive: true, capture: true });

  document.addEventListener('mousemove', () => {
    const now = Date.now();
    if (now - lastMouseTs > 1500) {
      metrics.mouseMoves += 1;
      lastMouseTs = now;
      markInteraction();
    }
  }, { passive: true, capture: true });

  function getMetaContent(selectors) {
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      const val = el?.getAttribute('content')?.trim();
      if (val) return val;
    }
    return '';
  }

  function isVideoPlaying() {
    const videos = document.querySelectorAll('video');
    for (const v of videos) {
      if (!v.paused && !v.ended && v.readyState >= 2) {
        return true;
      }
    }
    return false;
  }

  function extractYouTubeContext() {
    const host = location.hostname.replace(/^www\./, '');
    if (!host.includes('youtube.com') && !host.includes('youtu.be')) {
      return null;
    }

    const isShorts = location.pathname.startsWith('/shorts');
    const genre = getMetaContent([
      'meta[itemprop="genre"]',
      'meta[property="og:video:tag"]'
    ]);

    const channelEl =
      document.querySelector('#owner #channel-name a') ||
      document.querySelector('ytd-watch-metadata ytd-channel-name a') ||
      document.querySelector('span[itemprop="author"] link[itemprop="name"]');
    const channelName = (channelEl?.textContent || channelEl?.getAttribute('content') || '').trim().slice(0, 80);

    const ytTitleEl = document.querySelector('h1.ytd-watch-metadata yt-formatted-string, h1.title');
    const ytTitle = ytTitleEl?.textContent?.trim() || '';

    const ytDescEl = document.querySelector('#description-inline-expander, #description yt-formatted-string');
    const ytDesc = ytDescEl?.textContent?.trim()?.slice(0, 400) || '';

    const hasChapters = document.querySelectorAll('ytd-macro-markers-list-item-renderer, ytd-chapter-renderer').length >= 2;

    return {
      isShorts,
      genre,
      channelName,
      ytTitle: ytTitle.slice(0, 200),
      ytDesc,
      hasChapters
    };
  }

  function extractSocialContext() {
    const host = location.hostname.replace(/^www\./, '');
    const path = location.pathname;

    if (host.endsWith('reddit.com')) {
      const subMatch = path.match(/^\/r\/([^/]+)/i);
      const subreddit = subMatch ? subMatch[1] : '';
      const postTitle = (
        document.querySelector('h1[slot="title"], shreddit-title, h1')?.textContent || ''
      ).trim().slice(0, 200);
      return { platform: 'reddit', subreddit, postTitle };
    }

    if (host === 'x.com' || host === 'twitter.com') {
      const tweetText = (
        document.querySelector('article [data-testid="tweetText"]')?.textContent || ''
      ).trim().slice(0, 260);
      return { platform: 'x', tweetText };
    }

    if (host === 'twitch.tv') {
      const category = (
        document.querySelector('[data-a-target="stream-game-link"]')?.textContent || ''
      ).trim().slice(0, 80);
      const streamTitle = (
        document.querySelector('[data-a-target="stream-title"]')?.textContent || ''
      ).trim().slice(0, 180);
      return { platform: 'twitch', category, streamTitle };
    }

    if (host === 'google.com' || host.startsWith('google.')) {
      const q = new URLSearchParams(location.search).get('q')?.trim() || '';
      if (q) return { platform: 'google_search', query: q.slice(0, 200) };
    }

    if (host === 'chatgpt.com' || host === 'chat.openai.com' || host === 'claude.ai' || host === 'gemini.google.com') {
      return { platform: 'ai_chat', chatTitle: (document.title || '').trim().slice(0, 200) };
    }

    return null;
  }

  function extractPageMetadata() {
    const yt = extractYouTubeContext();
    const social = extractSocialContext();
    const title = (yt?.ytTitle || social?.postTitle || social?.streamTitle || social?.query || document.title || '').trim();
    const description = yt?.ytDesc || social?.tweetText || getMetaContent([
      'meta[name="description"]',
      'meta[property="og:description"]',
      'meta[name="twitter:description"]'
    ]);
    const ogType = getMetaContent(['meta[property="og:type"]']);
    const siteName = getMetaContent(['meta[property="og:site_name"]', 'meta[name="application-name"]']);
    const keywords = getMetaContent(['meta[name="keywords"]']);
    const h1 = (yt?.ytTitle || social?.postTitle || document.querySelector('h1')?.innerText?.trim() || '').slice(0, 160);
    // Cheap checks: these run every 15s, and huge pages (GitHub diffs) have thousands of <code> nodes.
    const hasCodeBlocks = document.getElementsByTagName('pre').length + document.getElementsByTagName('code').length >= 2;
    const hasFormInputs = !!document.querySelector('textarea, [contenteditable="true"]');

    return {
      url: location.href,
      domain: location.hostname.replace(/^www\./, ''),
      pathname: location.pathname,
      title: title.slice(0, 200),
      description: description.slice(0, 400),
      ogType: ogType.slice(0, 60),
      siteName: siteName.slice(0, 80),
      keywords: keywords.slice(0, 200),
      h1,
      hasCodeBlocks,
      hasFormInputs,
      isVideoPlaying: isVideoPlaying(),
      youtube: yt,
      social
    };
  }

  function sendPulse(forceMetadata = false) {
    if (!chrome?.runtime?.id) return;
    if (document.visibilityState === 'hidden' && !forceMetadata) return;

    const snapshot = {
      clicks: metrics.clicks,
      keystrokes: metrics.keystrokes,
      scrolls: metrics.scrolls,
      mouseMoves: metrics.mouseMoves,
      msSinceLastInteraction: Date.now() - metrics.lastInteractionAt,
      isVideoPlaying: isVideoPlaying()
    };

    metrics.clicks = 0;
    metrics.keystrokes = 0;
    metrics.scrolls = 0;
    metrics.mouseMoves = 0;

    try {
      chrome.runtime.sendMessage({
        type: 'ACTIVITY_PULSE',
        payload: {
          metadata: extractPageMetadata(),
          activity: snapshot
        }
      }).catch(() => {});
    } catch {

    }
  }

  setTimeout(() => sendPulse(true), 300);

  const pulseInterval = setInterval(() => {
    if (!chrome?.runtime?.id) {
      clearInterval(pulseInterval);
      return;
    }
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      setTimeout(() => sendPulse(true), 250);
      return;
    }
    if (document.visibilityState === 'visible') {
      sendPulse(false);
    }
  }, 15000);

  window.addEventListener('yt-navigate-finish', () => {
    lastUrl = location.href;
    setTimeout(() => sendPulse(true), 250);
  });

  const titleEl = document.querySelector('title');
  if (titleEl) {
    let lastTitle = document.title;
    new MutationObserver(() => {
      if (location.href !== lastUrl || (document.title && document.title !== lastTitle)) {
        lastUrl = location.href;
        lastTitle = document.title;
        setTimeout(() => sendPulse(true), 250);
      }
    }).observe(titleEl, { childList: true });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      sendPulse(true);
    } else {
      markInteraction();
      sendPulse(true);
    }
  });

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'GET_PAGE_METADATA') {
      sendResponse({
        metadata: extractPageMetadata(),
        activity: {
          clicks: metrics.clicks,
          keystrokes: metrics.keystrokes,
          scrolls: metrics.scrolls,
          mouseMoves: metrics.mouseMoves,
          msSinceLastInteraction: Date.now() - metrics.lastInteractionAt,
          isVideoPlaying: isVideoPlaying()
        }
      });
    }
  });
})();
