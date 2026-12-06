let quotes = [];
let currentDay = getDayOfYearFixed(new Date());
const FAV_KEY = 'love_quotes_365_favorites_v1';

// 1月1日〜12月31日を1〜365日として扱う計算（2月29日は2月28日と同じ365日暦に揃える）
function getDayOfYearFixed(date) {
  const month = date.getMonth(); // 0=1月 ... 11=12月
  const day = date.getDate();
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const clampedDay = (month === 1 && day === 29) ? 28 : day;
  let total = 0;
  for (let m = 0; m < month; m++) {
    total += daysInMonth[m];
  }
  return total + clampedDay;
}

function formatDateFromDay(dayNumber) {
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let rem = dayNumber;
  for (let m = 0; m < 12; m++) {
    if (rem <= daysInMonth[m]) {
      const d = new Date(new Date().getFullYear(), m, rem);
      return d.toLocaleDateString('ja-JP', {
        month: 'long',
        day: 'numeric',
        weekday: 'short'
      });
    }
    rem -= daysInMonth[m];
  }
  return '';
}

function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(FAV_KEY, JSON.stringify(list));
}

function findQuoteByDay(day) {
  return quotes.find((item) => item.day === day) || {
    day,
    date: formatDateFromDay(day),
    quote: '名言データを読み込み中です。',
    author: '本物の愛を手に入れる365日',
    category: '',
    note: ''
  };
}

function render() {
  const item = findQuoteByDay(currentDay);
  const favs = getFavorites();
  const isFav = favs.includes(currentDay);

  document.getElementById('dateLabel').textContent = formatDateFromDay(currentDay);
  document.getElementById('dayNumber').textContent = `${currentDay} / 365日`;
  document.getElementById('category').textContent = item.category || '';
  document.getElementById('quoteText').textContent = `「${item.quote}」`;
  document.getElementById('author').textContent = item.author ? `― ${item.author}` : '';
  document.getElementById('note').textContent = item.note || '';

  const favBtn = document.getElementById('favBtn');
  favBtn.textContent = isFav ? '♥ お気に入り登録済み' : '♡ お気に入り';
  favBtn.classList.toggle('active', isFav);

  renderFavorites(favs);
}

function renderFavorites(favs) {
  const listEl = document.getElementById('favList');
  listEl.innerHTML = '';

  if (favs.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'fav-item';
    empty.textContent = 'まだお気に入りはありません。「♡ お気に入り」で残せます。';
    listEl.appendChild(empty);
    return;
  }

  favs.forEach((day) => {
    const q = findQuoteByDay(day);
    const li = document.createElement('li');
    li.className = 'fav-item';
    li.textContent = `[${q.date || day + '日目'}] ${q.quote}`;
    li.addEventListener('click', () => {
      currentDay = day;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    listEl.appendChild(li);
  });
}

document.getElementById('prevBtn').addEventListener('click', () => {
  currentDay = currentDay <= 1 ? 365 : currentDay - 1;
  render();
});

document.getElementById('nextBtn').addEventListener('click', () => {
  currentDay = currentDay >= 365 ? 1 : currentDay + 1;
  render();
});

document.getElementById('todayBtn').addEventListener('click', () => {
  currentDay = getDayOfYearFixed(new Date());
  render();
});

document.getElementById('favBtn').addEventListener('click', () => {
  const favs = getFavorites();
  const idx = favs.indexOf(currentDay);
  if (idx >= 0) {
    favs.splice(idx, 1);
  } else {
    favs.push(currentDay);
    favs.sort((a, b) => a - b);
  }
  saveFavorites(favs);
  render();
});

async function init() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  try {
    const res = await fetch('./quotes-365.json');
    quotes = await res.json();
  } catch {
    quotes = [];
  }
  render();
}

init();