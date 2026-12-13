chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.action === "closeTab" && sender.tab && sender.tab.id) {
    chrome.tabs.remove(sender.tab.id).catch(() => {});
  }
});
