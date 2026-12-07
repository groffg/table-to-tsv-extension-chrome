for (const button of document.querySelectorAll('button')) {
  button.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.runtime.sendMessage({ tabId: tab.id, mode: button.dataset.mode });
    window.close();
  });
}
