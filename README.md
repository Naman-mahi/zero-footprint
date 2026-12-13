# 🕶️ Zero-Footprint: 100% Undetectable In-Browser Automation Suite

A high-performance, **zero-footprint**, 100% undetectable in-browser automation suite and dual iOS-style web portal for Artha job applications and X (Twitter) job broadcasting. Operates directly inside your active authenticated browser session with zero webdriver flags or anti-bot footprint.

---

## 📁 Repository Structure

```text
all-bots/
├── index.html              # 📱 iOS Web Portal: India High-CPC Job Applier & Tracker
├── x.html                  # 𝕏 iOS Web Portal: Global Job Broadcaster (Popup Window Auto-Poster)
├── x-autopost-extension/   # 🧩 Chrome Extension: Zero-Click Auto-Post & Auto-Close for x.com
├── auto_applier.js         # ⚡ Core In-Browser Auto-Applier (Floating HUD, 1-by-1 tab closer)
├── fetch_jobs.js       # 🚀 India High-CPC Job Fetcher (Strict CPC >= $0.010)
├── fetch_all_jobs.js   # 🌍 Global All-Jobs Fetcher (All Countries, CPC/CPA/Organic)
├── jobs.json           # 📋 India High-CPC Metadata Catalog
├── jobs_queue.json     # 🔗 India High-CPC Application URLs
├── jobs_data.js        # 📦 Instant offline loader for index.html
├── jobs_all.json       # 🌐 Global All-Jobs Metadata Catalog (for x.html)
├── jobs_all_queue.json # 🔗 Global All-Jobs Application URLs
├── jobs_all_data.js    # 📦 Instant offline loader for x.html
├── package.json        # ⚙️ Project Configuration & NPM Scripts
└── README.md           # 📖 Complete Documentation & Instructions
```

---

## 🚀 Quick Start Guide

### 1. 📱 India High-CPC Applier Portal (`index.html`)

A native iPhone-styled web portal with an iOS bottom tab bar, live earnings tracker, and application ledger:

1. Double-click **`index.html`** in Windows Explorer (or open with Chrome / Safari / Edge).
2. **Native iOS Bottom Tabs:**
   - 💼 **Jobs Tab:** Browse all available high-yield India jobs (sorted by highest CPC). Tapping **Apply** opens the application, moves it out of the feed, and logs your earnings.
   - ✅ **Applied Tab:** Review your submitted applications with exact timestamps, total earnings calculated, and options to re-visit or restore jobs.
   - 👤 **Profile & Earnings Tab:** View your cumulative earnings dashboard (**Total Earned**, **Applied Count**, **Average Payout/Job**, **Remaining Pipeline Value**), track your daily application goal progress, or clear/export your LocalStorage history.

---

### 2. 𝕏 Global X Job Poster Portal (`x.html`)

A matching iPhone-styled web portal built for posting **any country & any type of job** directly to **X (Twitter)** with trending hashtags:

1. Double-click **`x.html`** in Windows Explorer (or open with Chrome / Safari / Edge).
2. **Features:**
   - **One-Tap "Post on 𝕏":** Opens the X composer pre-filled with the job role, company, location, apply link, and automatically selected trending hashtags (`#Hiring`, `#JobsInIndia`, `#USAJobs`, `#UKJobs`, `#RemoteJobs`, `#TechJobs`, `#JobAlert`, etc.).
   - **Country & Category Filters:** Filter across all countries (`#country-filter`), **CPC / CPA**, **Remote**, **Tech & Eng**, and **Biz & Design**.
   - **Posted Ledger (`localStorage`):** Automatically moves shared jobs into the **Posted** tab with timestamps, **Copy**, **Re-post 𝕏**, **Restore**, and **Export JSON** options.
   - **Popup Window Auto-Poster (`▶ Auto Post`):** Opens each job in a centered popup window (instead of a tab) and auto-closes it after the Hold timer.
   - **Zero-Click Auto-Post (No Ctrl+Enter / Manual Click):**
     1. Open `chrome://extensions` in Chrome or Edge.
     2. Turn on **Developer mode** → Click **Load unpacked** → Select [`x-autopost-extension/`](x-autopost-extension/).
     3. Make sure you are signed into X, allow pop-ups for `x.html`, and click **▶ Auto Post**!
   - **In-Browser Live Fetch:** Tap the **Fetch** button in the top header (or **Fetch Live Global Jobs** inside **Profile**) to pull fresh jobs straight from the web.
   - **Direct JSON Import:** You can import any `jobs_all.json` file straight from the **Profile** tab (or empty-state button).

*(Zero web server required: both `index.html` and `x.html` work straight out of the box via double-click).*

---

### 3. ⚡ Run the Automated Bot (`auto_applier.js`)

The auto-applier runs directly in your active browser console, automating the application flow sequentially one tab at a time with 100% human-like telemetry.

#### ⚙️ Step 1: Allow Pop-ups in Chrome (One-Time Setup)
Because the applier opens and closes job tabs automatically, Chrome needs permission to open pop-ups:
1. Open **[https://artha.link](https://artha.link)** in Chrome.
2. Click the **tune / padlock icon** on the left side of the address bar.
3. Click **Site settings** → Set **Pop-ups and redirects** to **Allow**.

#### 🤖 Step 2: Launch the Applier

**Option A (1-Line Console Script):**
Paste this into the DevTools Console (`F12` → **Console**) and press Enter:
```javascript
fetch(`https://cdn.jsdelivr.net/gh/Naman-mahi/zero-footprint@master/auto_applier.js?_t=${Date.now()}`).then(r => r.text()).then(eval);
```

**Option B (Manual Paste):**
1. Open [`auto_applier.js`](auto_applier.js), select all code (`Ctrl + A`), copy it (`Ctrl + C`).
2. Paste it into the Console and press **Enter**.

The **Pure White Floating HUD** will appear at the top-right of your screen. Click **Start Applying**!

---

### 4. 🔄 Fetch Fresh Jobs via Command Line

You have two separate CLI fetch commands depending on which portal you want to update:

#### A. Fetch India High-CPC Jobs (`index.html` & `auto_applier.js`)
Wipes old India caches and pulls verified Indian openings paying **>= $0.010 CPC**:
```bash
npm run fetch
```
*(Or `node fetch_jobs.js`)*

- **Minimum Threshold (`>= $0.010`):** Automatically discards all sub-$0.01 / `0.00x` listings. Configurable via `MIN_CPC_THRESHOLD = 0.01;` in [`fetch_jobs.js`](fetch_jobs.js).
- **Auto-Syncs:** Updates `jobs.json`, `jobs_queue.json`, `jobs_data.js`, and `auto_applier.js`.

#### B. Fetch Global All-Jobs (`x.html`)
Pulls **all countries** and **all job types** (CPC, CPA, and organic listings) into isolated files without country or payout filters:
```bash
npm run fetch:all
```
*(Or `node fetch_all_jobs.js`)*

- **Auto-Syncs:** Updates `jobs_all.json`, `jobs_all_queue.json`, and `jobs_all_data.js` (connected directly to [`x.html`](x.html)).
- **Note on Cloudflare Protection:** If `my.artha.link` gates CLI requests with an `HTTP 403` Cloudflare challenge, `fetch_all_jobs.js` will stop cleanly. You can either run it from an unblocked network/session or use **Import Jobs JSON** inside [`x.html`](x.html).

---

## ✨ Features & Architecture

| Feature | Description |
| :--- | :--- |
| **🛡️ 100% Undetectable** | `navigator.webdriver === false`. Zero headless flags. Native pointer events with Gaussian jitter and human deceleration scroll. |
| **⚡ 1-by-1 Sequential Flow** | Opens 1 job tab at a time, verifies React DOM hydration, clicks Apply, handles redirect tracking, and closes the tab cleanly. Never overloads RAM or CPU. |
| **𝕏 Ready X Broadcasts** | Formats job posts within X's 280-character limit with role, company, location, link, and tailored trending hashtags. |
| **🧼 Deep Cache Purge** | Automatically purges `document.cookie`, `sessionStorage`, and `localStorage` between applications for a fresh fingerprint. |
| **🎯 Configurable Batches** | Toggle application batch limits (**25**, **50**, **100**, or **200 jobs**) on the fly directly from the HUD. |
| **⏱️ Variable Pacing Delays** | Choose delay speeds from **1s**, **2s**, **3s**, **5s**, **8s**, **10s**, or **15s** with scaled destination telemetry hold. |
| **💾 Persistent Progress** | State is preserved separately in `localStorage` for `index.html`, `x.html`, and `auto_applier.js` without collisions. |

---

## 🛠️ Global Console API

While the auto-applier is running in your browser, you can control it programmatically from the DevTools Console:

```javascript
window.__AUTO_APPLIER__.start();          // Start / Resume application queue
window.__AUTO_APPLIER__.pause();          // Pause queue
window.__AUTO_APPLIER__.skip();           // Skip current job and move to next
window.__AUTO_APPLIER__.reset();          // Reset queue progress back to 0
window.__AUTO_APPLIER__.setBatchSize(50); // Set batch size (e.g. 25, 50, 100, 200)
window.__AUTO_APPLIER__.fetchFresh();     // Fetch fresh live jobs directly in browser
window.__AUTO_APPLIER__.cleanup();        // Close HUD and terminate session
```

---

## ❓ Frequently Asked Questions & Troubleshooting

#### 1. Why are job tabs not opening?
Make sure **Pop-ups and redirects** are set to **Allow** in Chrome settings for `https://artha.link`. If blocked, Chrome will display a small red icon in the address bar.

#### 2. Can I use the web pages without running Node.js?
**Yes!** Simply double-click `index.html` or `x.html`. They automatically read from `jobs_data.js` and `jobs_all_data.js` so they open immediately in any browser without needing a local web server.

#### 3. How do I clear my progress and start from Job #1?
Click the **Reset** icon (circular arrow) on the floating HUD (or run `window.__AUTO_APPLIER__.reset()`), or use **Clear Applied History** / **Clear Posted History** inside the Profile tab of `index.html` / `x.html`.

#### 4. How do I change the speed between applications?
Use the speed dropdown on the HUD to switch between fast (`1s`, `2s`) and extra safe human pacing (`5s`, `8s`, `10s`).
