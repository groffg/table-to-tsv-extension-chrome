chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'whole', title: 'Copy whole table as TSV', contexts: ['all'] });
    chrome.contextMenus.create({ id: 'smart', title: 'Copy header (if present) + selected rows as TSV', contexts: ['all'] });
  });
});

async function run(tabId, frameId, mode) {
  const target = { tabId, frameIds: [frameId] };
  try {
    await chrome.scripting.executeScript({ target, files: ['content.js'] });
    await chrome.scripting.executeScript({ target, func: (m) => window.__tableToTsv.run(m), args: [mode] });
  } catch (error) {
    // Chrome's own pages, the Web Store and some embedded frames cannot be scripted.
    console.warn('Table to TSV:', error.message);
    await chrome.action.setBadgeText({ tabId, text: '!' });
    await chrome.action.setTitle({ tabId, title: 'Table to TSV cannot read this page' });
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (tab) run(tab.id, info.frameId || 0, info.menuItemId);
});
chrome.action.onClicked.addListener((tab) => run(tab.id, 0, 'smart'));
