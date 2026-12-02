const QUOTES = [
  '"Discipline is choosing between what you want now and what you want most."',
  '"You don\'t need more time. You just need fewer distractions."',
  '"Future you is watching right now. Make them proud."',
  '"One focused hour beats five distracted ones. Close the tab and lock in!"',
  '"Pomu is watching... and Pomu is NOT impressed. Back to work!"'
];

const params = new URLSearchParams(location.search);
const domain = params.get('domain');
if (domain) {
  document.getElementById('blockedDomain').textContent = domain;
}
document.getElementById('quoteText').textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];

// history.back() lands on the blocked site, which redirects right back here.
// Open a fresh new tab page in this tab instead.
document.getElementById('backBtn').addEventListener('click', () => {
  chrome.tabs.getCurrent((tab) => {
    if (tab) chrome.tabs.update(tab.id, { url: 'chrome://newtab/' });
    else window.close();
  });
});

document.getElementById('dashBtn').addEventListener('click', () => {
  location.href = chrome.runtime.getURL('dashboard.html');
});
