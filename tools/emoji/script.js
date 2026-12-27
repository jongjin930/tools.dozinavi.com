document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('emoji');

  const RECENT_KEY = 'dozinavi-recent-emojis';
  const emojiGrid = document.getElementById('emojiGrid');
  const searchInput = document.getElementById('search');
  const categoriesDiv = document.getElementById('categories');
  const resultMeta = document.getElementById('resultMeta');
  const recentWrap = document.getElementById('recentWrap');
  const recentList = document.getElementById('recentList');

  let allEmojis = [];
  let activeCategory = '전체';

  function getRecents() {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveRecent(item) {
    const list = getRecents().filter((e) => e.emoji !== item.emoji);
    list.unshift(item);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 12)));
    } catch (_) {
      // Ignore
    }
    renderRecents();
  }

  function copyEmoji(item) {
    navigator.clipboard.writeText(item.emoji).then(() => {
      window.Dozinavi.showToast(`${item.emoji} ${item.name} 복사됨`);
      saveRecent(item);
    });
  }

  function renderRecents() {
    const recents = getRecents();
    if (!recents.length) {
      recentWrap.hidden = true;
      return;
    }
    recentWrap.hidden = false;
    recentList.innerHTML = '';
    recents.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'em-btn em-recent-btn';
      btn.textContent = item.emoji;
      btn.title = item.name;
      btn.addEventListener('click', () => copyEmoji(item));
      recentList.appendChild(btn);
    });
  }

  function renderEmojis() {
    const keyword = searchInput.value.trim().toLowerCase();
    const filtered = allEmojis.filter((e) => {
      if (activeCategory !== '전체' && e.category !== activeCategory) return false;
      if (!keyword) return true;
      return (e.name || '').toLowerCase().includes(keyword) || (e.category || '').toLowerCase().includes(keyword);
    });

    resultMeta.textContent = `${filtered.length.toLocaleString()}개의 이모지`;
    emojiGrid.innerHTML = '';

    if (!filtered.length) {
      emojiGrid.innerHTML = '<div class="em-empty">검색 결과가 없습니다. 다른 키워드를 입력해 보세요.</div>';
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'em-btn';
      btn.title = item.name;
      btn.setAttribute('aria-label', `${item.name} 복사`);
      btn.textContent = item.emoji;
      btn.addEventListener('click', () => copyEmoji(item));
      frag.appendChild(btn);
    });
    emojiGrid.appendChild(frag);
  }

  function renderCategories() {
    const cats = ['전체', ...new Set(allEmojis.map((e) => e.category))];
    categoriesDiv.innerHTML = '';
    cats.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dn-pill-toggle ${cat === activeCategory ? 'active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        categoriesDiv.querySelectorAll('.dn-pill-toggle').forEach((b) => {
          b.classList.toggle('active', b.textContent === activeCategory);
        });
        renderEmojis();
      });
      categoriesDiv.appendChild(btn);
    });
  }

  fetch('emojis.json')
    .then((res) => res.json())
    .then((data) => {
      allEmojis = data;
      renderCategories();
      renderRecents();
      renderEmojis();
    })
    .catch(() => {
      emojiGrid.innerHTML = '<div class="em-empty">이모지 목록을 불러오지 못했습니다.</div>';
    });

  searchInput.addEventListener('input', renderEmojis);
});
