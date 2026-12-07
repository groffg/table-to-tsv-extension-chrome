const MODES = ['whole', 'smart'];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'whole', title: 'Copy whole table as TSV', contexts: ['all'] });
    chrome.contextMenus.create({ id: 'smart', title: 'Copy header (if present) + selected rows as TSV', contexts: ['all'] });
  });
});

async function run(tabId, frameId, mode, fromMenu) {
  const target = { tabId, frameIds: [frameId] };
  try {
    await chrome.scripting.executeScript({ target, files: ['content.js'] });
    await chrome.scripting.executeScript({ target, func: (m, f) => window.__tableToTsv.run(m, f), args: [mode, fromMenu] });
  } catch (error) {
    // Chrome's own pages, the Web Store and some embedded frames cannot be scripted.
    console.warn('Table to TSV:', error.message);
    await chrome.action.setBadgeText({ tabId, text: '!' });
    await chrome.action.setTitle({ tabId, title: 'Table to TSV cannot read this page' });
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (tab && MODES.includes(info.menuItemId)) run(tab.id, info.frameId || 0, info.menuItemId, true);
});

// The clipboard is written from an offscreen extension page rather than the web page, so the page's
// own copy listeners cannot see or replace the text. One write at a time; the page is closed after each.
let queue = Promise.resolve();
function writeClipboard(text) {
  const job = queue.then(async () => {
    const open = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
    if (!open.length) await chrome.offscreen.createDocument({
      url: 'offscreen.html', reasons: ['CLIPBOARD'], justification: 'Write the copied table to the clipboard',
    });
    try {
      const reply = await chrome.runtime.sendMessage({ target: 'offscreen', text });
      return reply?.ok === true;
    } finally {
      await chrome.offscreen.closeDocument();
    }
  });
  queue = job.catch(() => {});
  return job;
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id) return;
  if (sender.tab) {
    // From content.js in a page: the text to copy.
    if (message?.type !== 'copy' || typeof message.text !== 'string') return;
    writeClipboard(message.text).then((ok) => reply({ ok }), (error) => {
      console.warn('Table to TSV:', error.message);
      reply({ ok: false });
    });
    return true;
  }
  // From the toolbar popup. Reply at once so the popup closes and the page gets focus back.
  if (sender.url !== chrome.runtime.getURL('popup.html')) return;
  const { tabId, mode } = message ?? {};
  if (!Number.isInteger(tabId) || !MODES.includes(mode)) return;
  reply();
  run(tabId, 0, mode, false);
});
