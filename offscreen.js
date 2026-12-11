// Writes the clipboard for background.js. Runs in a hidden extension page that no web page can reach.
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.target !== 'offscreen' || sender.id !== chrome.runtime.id || sender.tab) return;
  reply({ ok: copy(String(message.text)) });
});

function copy(text) {
  let written = false;
  const onCopy = (event) => {
    event.preventDefault();
    event.clipboardData.setData('text/plain', text);
    written = true;
  };
  document.addEventListener('copy', onCopy);
  try {
    return document.execCommand('copy') && written;
  } finally {
    document.removeEventListener('copy', onCopy);
  }
}
