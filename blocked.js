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

document.getElementById('backBtn').addEventListener('click', () => {
  if (history.length > 1) {
    history.back();
  } else {
    window.close();
  }
});

document.getElementById('dashBtn').addEventListener('click', () => {
  location.href = chrome.runtime.getURL('dashboard.html');
});
