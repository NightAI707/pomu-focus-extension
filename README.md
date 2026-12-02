<div align="center">

<img src="icons/mascot.png" width="96" alt="Pomu mascot" />

# Pomu: Cozy Focus Companion

**Your on-device AI focus buddy for Microsoft Edge and Chrome**

[![Version](https://img.shields.io/badge/version-1.0.0-blue?style=flat-square)](https://github.com/NightAI707/pomu-focus-extension/releases)
[![Platform](https://img.shields.io/badge/platform-Edge%20%7C%20Chrome-blueviolet?style=flat-square&logo=microsoft-edge)](https://microsoftedge.microsoft.com/addons)
[![On-Device AI](https://img.shields.io/badge/AI-100%25%20on--device-green?style=flat-square)](#privacy)
[![No Telemetry](https://img.shields.io/badge/telemetry-none-lightgrey?style=flat-square)](#privacy)
[![License](https://img.shields.io/badge/license-PolyForm--Noncommercial--1.0.0-red?style=flat-square)](LICENSE)

[Features](#features) · [Quick Start](#quick-start) · [How It Works](#how-it-works) · [Privacy](#privacy) · [FAQ](#faq) · [Support](#support)

</div>

<img src="assets/hero-banner.jpg" width="100%" alt="Pomu: Track your focus, without the noise" />

---

## What is Pomu?

Most productivity trackers tell you *how long* you spent on a site, but not *what you were actually doing*. Pomu is different.

Pomu watches your browsing in real time, uses an on-device AI classifier to decide if you are being **productive**, **neutral**, or in **timepass** mode, and shows you a living mascot that reacts to your focus state. No cloud. No accounts. No data leaves your device.

Think of it as a cozy desk companion that keeps you honest, without judging you too hard.

---

## Quick Start

1. Download the latest [release zip](https://github.com/NightAI707/pomu-focus-extension/releases) or clone this repo
2. Open `edge://extensions` (or `chrome://extensions`) and enable **Developer mode**
3. Click **Load unpacked** and select the `pomu-focus-extension` folder
4. Pin Pomu to your toolbar. Pomu starts watching instantly, no setup required

> **Using Ollama?** Ollama blocks requests from extensions by default. Start it with `OLLAMA_ORIGINS=chrome-extension://*` so Pomu can reach it.

---

## Features

| Feature | Description |
|---|---|
| On-Device AI Classifier | Categorizes every page as Productive, Neutral, or Timepass entirely on your machine |
| Living Mascot | Pomu's face changes with your focus mood: happy, chill, worried, or furious |
| Weekly Dashboard | Stacked pill bars, focus sparkline, and a delta vs last week |
| Site Blocker | Add domains to a blocklist; Pomu intercepts with a motivational redirect page |
| Pause Tracking | Take a break without losing your session data |
| Timeline View | See a minute-by-minute activity log of your browsing session |
| Dark / Light Mode | Auto-follows your system preference |

---

## How It Works

Every time you switch tabs, load a page, or navigate inside a single-page app (like YouTube or Google Search), Pomu runs a two-stage on-device pipeline so classification is both instantaneous and context-aware.

```mermaid
flowchart TD
    A["Tab Switch / Page Load / SPA Navigation"] --> B["content.js Extracts Context<br/>Title, URL, YouTube genre & chapters, search query, code blocks, typing & scroll activity"]
    B --> C["background.js: Instant Heuristic Engine (&lt;5ms)<br/>Domain priors + academic/engineering lexicon + learned user feedback"]
    C --> D{"Confidence &gt;= 0.80?"}
    D -- "Yes" --> E["Commit Category Immediately"]
    D -- "No" --> F["Background Neural Refinement (Non-Blocking)<br/>Gemini Nano / Local Ollama / DeBERTa ONNX"]
    F --> E
    E --> G["Save Locally to chrome.storage.local"]
    G --> H["Popup UI<br/>Live screentime, focus %, &amp; Pomu's mood"]
    G --> I["Dashboard<br/>Weekly report, Sites &amp; Videos, Timeline &amp; Site Blocker"]
```

### Multi-Tier On-Device AI Pipeline

1. **Instant Adaptive Heuristic (< 5ms)** -- Runs immediately on every tab switch without blocking the UI. Combines domain priors, a curated engineering/academic keyword lexicon, Google Academic Search detection, YouTube genre/channel/chapter signals, live typing/scroll activity, and your own manual corrections (Naive Bayes token weights).
2. **Optional Deep Refinement (Non-Blocking)** -- If a page is ambiguous (confidence below `0.80`), Pomu refines the label in the background using **Chrome Built-in AI (Gemini Nano)**, **Local Ollama**, or the **DeBERTa NLI ONNX model** running inside an offscreen document.
3. **Zero-Latency Learning** -- Whenever you manually reclassify a site or video in the popup or dashboard, Pomu updates its local Naive Bayes model immediately so similar pages are classified your way next time.

### Activity Categories & Mood System

- **Productive** -- coding, documentation, research, academic searches, engineering & study videos, active writing
- **Casual** -- email, messaging, shopping, news, maps, music & audio, general utility browsing
- **Timepass** -- short-form feeds (Shorts/Reels), gaming, memes, entertainment, passive leisure scrolling
- **Away (AFK)** -- automatically detected when idle or screen-locked past your configured threshold

Pomu's living mascot reacts in real time to your focus score and timepass streak: shifting through **Focused**, **Super Focused**, and **Ultra Locked In** while you stay on task, cooling down to **Casual** on utility sites, or escalating from **Distracted** to **Furious** if timepass exceeds 15 minutes.

---

## Privacy

> [!IMPORTANT]
> **100% on-device. Zero telemetry. No accounts.**

- All classification happens locally using keyword heuristics and scoring, no API calls, no model downloads
- No browsing data, URLs, or page content ever leaves your device
- No analytics, no crash reporting, no telemetry of any kind
- Storage is entirely in `chrome.storage.local`, only you can access it

---

## Screenshots

<p align="center">
  <img src="assets/dashboard.jpg" width="760" alt="Pomu Dashboard" />
</p>

<p align="center">
  <img src="assets/pomu-moods.gif" width="760" alt="Pomu Moods and Animations" />
</p>

---

## FAQ

<details>
<summary><b>Is Pomu free?</b></summary>

Yes, for personal and other non-commercial use. See the [license](LICENSE).

</details>

<details>
<summary><b>Does Pomu work without internet?</b></summary>

Yes. The entire classifier runs locally on your device. Internet is only used to load the pages you visit normally.

</details>

<details>
<summary><b>Will it slow down my browser?</b></summary>

No. Pomu uses an instant heuristic engine, debounces classification events, and throttles storage writes. CPU impact is negligible.

</details>

<details>
<summary><b>Can I pause tracking during calls or private browsing?</b></summary>

Yes. Hit the Pause button in the popup. Tracking resumes when you unpause.

</details>

<details>
<summary><b>What browsers are supported?</b></summary>

Microsoft Edge (primary) and Google Chrome, or any Chromium-based browser with Manifest V3 support.

</details>

<details>
<summary><b>Is the source code available?</b></summary>

Yes. This repo is the full source. See the [license](#license) for usage terms.

</details>

---

## Contributing

Pull requests are welcome for bug fixes and non-commercial improvements. For major changes, please open an issue first.

```bash
git clone https://github.com/NightAI707/pomu-focus-extension.git
cd pomu-focus-extension
# Load as unpacked extension in Edge or Chrome developer mode
```

---

## License

Copyright (c) 2026 Night Edge. All rights reserved.

This project is licensed under the **PolyForm Noncommercial License 1.0.0** (`PolyForm-Noncommercial-1.0.0`). See the [LICENSE](LICENSE) file for full terms.

**Short summary:**
- You may view, fork, and modify this code for personal, non-commercial use only
- You may NOT use this project or any part of it for commercial purposes without explicit written permission from the author
- You may NOT redistribute, sell, sublicense, or publish derivative works without permission
- Attribution to the original author (Night Edge) is required in any permitted use

For commercial licensing inquiries, open an issue or contact via the support link below.

---

## Support

If Pomu has helped your focus or study sessions, consider starring the repository or buying me a coffee.

[![Support on PayPal](https://img.shields.io/badge/Support%20on-PayPal-00457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/nightedge707)
&nbsp;
[![Star on GitHub](https://img.shields.io/github/stars/NightAI707/pomu-focus-extension?style=for-the-badge&logo=github&label=Star%20Repo&color=111827)](https://github.com/NightAI707/pomu-focus-extension)

---

<div align="center">

Made by Night Edge &nbsp;·&nbsp; Powered by on-device AI &nbsp;·&nbsp; No data collected, ever

</div>
