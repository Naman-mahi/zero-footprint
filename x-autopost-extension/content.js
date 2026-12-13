(function () {
  const shouldAutoPost = window.location.hash.includes("artha_autopost=1") || window.location.search.includes("artha_autopost=1");
  if (!shouldAutoPost) return;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function isLoginOrChallengePage() {
    const href = window.location.href.toLowerCase();
    if (href.includes("/login") || href.includes("/i/flow/login")) return true;
    if (document.querySelector('input[autocomplete="username"]')) return true;
    if (document.querySelector('iframe[src*="arkose"], iframe[src*="captcha"], iframe[src*="turnstile"]')) return true;
    return false;
  }

  function findPostButton() {
    const selectors = [
      'button[data-testid="tweetButton"]',
      'button[data-testid="tweetButtonInline"]',
      '[data-testid="tweetButton"]'
    ];
    for (const sel of selectors) {
      const btn = document.querySelector(sel);
      if (!btn) continue;
      const rect = btn.getBoundingClientRect();
      const isDisabled = btn.disabled || btn.getAttribute("aria-disabled") === "true";
      if (rect.width > 0 && rect.height > 0 && !isDisabled) {
        return btn;
      }
    }
    return null;
  }

  function closePopupWindow() {
    try {
      chrome.runtime.sendMessage({ action: "closeTab" });
    } catch (e) {}
    try {
      window.close();
    } catch (e) {}
  }

  async function runAutoPost() {
    // Wait for DOM
    if (document.readyState === "loading") {
      await new Promise((r) => window.addEventListener("DOMContentLoaded", r, { once: true }));
    }

    const start = Date.now();
    const maxWaitMs = 20000;

    while (Date.now() - start < maxWaitMs) {
      if (isLoginOrChallengePage()) {
        console.warn("[Artha X Auto-Poster] Login or verification detected. Waiting for user action.");
        return;
      }

      const btn = findPostButton();
      if (btn) {
        // Give X React composer time to render link card & text cleanly
        await sleep(1200);

        const freshBtn = findPostButton();
        if (!freshBtn) {
          await sleep(400);
          continue;
        }

        freshBtn.click();
        console.log("[Artha X Auto-Poster] Clicked Post button automatically!");

        // Wait for submission to finish (button disappears or URL leaves /intent/tweet)
        const postStart = Date.now();
        while (Date.now() - postStart < 5000) {
          await sleep(300);
          const stillOnIntent = window.location.pathname.includes("/intent/tweet") || window.location.pathname.includes("/compose/post");
          const btnStillThere = document.querySelector('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]');
          if (!stillOnIntent || !btnStillThere) {
            break;
          }
        }

        await sleep(1000);
        closePopupWindow();
        return;
      }

      await sleep(350);
    }

    console.warn("[Artha X Auto-Poster] Post button not ready within timeout.");
  }

  runAutoPost();
})();
