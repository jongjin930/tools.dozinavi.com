/* ==========================================================================
   Dozinavi Main Portal Logic (tools/script.js)
   Category tabs, instant search, favorites & recents, AdSense safe init
   ========================================================================== */

(function () {
  'use strict';

  const {
    CATEGORIES,
    TOOLS,
    getFavorites,
    toggleFavorite,
    getRecents,
    recordRecentTool,
    showToast,
    initAdSlots,
  } = window.Dozinavi;

  const state = {
    query: '',
    category: 'all',
    favoritesOnly: false,
    quickTab: 'favorites',
  };

  // DOM Elements
  const els = {};

  function cacheElements() {
    els.toolsContainer = document.getElementById('tools-container');
    els.categoryChips = document.getElementById('category-chips');
    els.totalToolCount = document.getElementById('total-tool-count');
    els.desktopSearch = document.getElementById('desktop-search');
    els.mobileSearch = document.getElementById('mobile-search');
    els.desktopClear = document.getElementById('desktop-search-clear');
    els.mobileClear = document.getElementById('mobile-search-clear');
    els.desktopWrap = els.desktopSearch ? els.desktopSearch.closest('.portal-search-desktop') : null;
    els.favFilterBtn = document.getElementById('fav-filter-btn');
    els.brandReset = document.getElementById('brand-reset');
    els.quickAccess = document.getElementById('quick-access');
    els.quickAccessList = document.getElementById('quick-access-list');
    els.favCountBadge = document.getElementById('fav-count-badge');
    els.recentCountBadge = document.getElementById('recent-count-badge');
    els.clearRecentsBtn = document.getElementById('clear-recents-btn');
    els.noResults = document.getElementById('no-results');
    els.emptyTitle = document.getElementById('empty-title');
    els.emptyDesc = document.getElementById('empty-desc');
    els.resetFiltersBtn = document.getElementById('reset-filters-btn');
  }

  // --- Helpers ---
  function getToolById(id) {
    return TOOLS.find((t) => t.id === id);
  }

  function matchesQuery(tool, normalized) {
    if (!normalized) return true;
    const cat = CATEGORIES.find((c) => c.id === tool.category);
    const haystack = [
      tool.name,
      tool.desc,
      cat ? cat.title : '',
      ...(tool.keywords || []),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  }

  // --- Render Category Filter Chips ---
  function renderCategoryChips() {
    if (!els.categoryChips) return;

    const allChip = `
      <button type="button" class="cat-chip ${state.category === 'all' && !state.favoritesOnly ? 'active' : ''}" data-cat="all">
        <span class="material-symbols-outlined" aria-hidden="true">apps</span>
        <span>전체</span>
        <span class="chip-count">${TOOLS.length}</span>
      </button>
    `;

    const catChips = CATEGORIES.map((cat) => {
      const count = TOOLS.filter((t) => t.category === cat.id).length;
      const isActive = state.category === cat.id && !state.favoritesOnly;
      return `
        <button type="button" class="cat-chip ${isActive ? 'active' : ''}" data-cat="${cat.id}">
          <span class="material-symbols-outlined" aria-hidden="true">${cat.icon}</span>
          <span>${cat.title}</span>
          <span class="chip-count">${count}</span>
        </button>
      `;
    }).join('');

    els.categoryChips.innerHTML = allChip + catChips;
  }

  // --- Render Quick Access (Favorites & Recents) ---
  function renderQuickAccess() {
    if (!els.quickAccess || !els.quickAccessList) return;

    const favIds = getFavorites().filter(getToolById);
    const recentIds = getRecents().filter(getToolById);

    if (els.favCountBadge) els.favCountBadge.textContent = String(favIds.length);
    if (els.recentCountBadge) els.recentCountBadge.textContent = String(recentIds.length);

    // Hide strip completely when neither favorites nor recents exist, or when searching
    if ((favIds.length === 0 && recentIds.length === 0) || state.query.trim() !== '') {
      els.quickAccess.hidden = true;
      return;
    }

    // Auto-switch tab if current tab is empty and the other has items
    if (state.quickTab === 'favorites' && favIds.length === 0 && recentIds.length > 0) {
      state.quickTab = 'recents';
    } else if (state.quickTab === 'recents' && recentIds.length === 0 && favIds.length > 0) {
      state.quickTab = 'favorites';
    }

    els.quickAccess.hidden = false;

    document.querySelectorAll('[data-quick-tab]').forEach((btn) => {
      const active = btn.dataset.quickTab === state.quickTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (els.clearRecentsBtn) {
      els.clearRecentsBtn.hidden = !(state.quickTab === 'recents' && recentIds.length > 0);
    }

    const activeIds = state.quickTab === 'favorites' ? favIds : recentIds;
    if (activeIds.length === 0) {
      els.quickAccessList.innerHTML = `<span class="quick-empty">${
        state.quickTab === 'favorites'
          ? '카드 우측의 별(★)을 눌러 자주 쓰는 도구를 추가해 보세요.'
          : '최근 사용한 도구가 여기에 표시됩니다.'
      }</span>`;
      return;
    }

    els.quickAccessList.innerHTML = activeIds
      .map((id) => {
        const tool = getToolById(id);
        return `
          <a href="${tool.path}" class="quick-pill" data-tool-link="${tool.id}">
            <span class="quick-pill-icon cat-${tool.category}">
              <span class="material-symbols-outlined" aria-hidden="true">${tool.icon}</span>
            </span>
            <span>${tool.name}</span>
          </a>
        `;
      })
      .join('');
  }

  // --- Render Tool Card ---
  function createToolCardHTML(tool, favSet) {
    const isFav = favSet.has(tool.id);
    return `
      <a class="tool-card" href="${tool.path}" data-tool-link="${tool.id}">
        <div class="tool-icon cat-${tool.category}" aria-hidden="true">
          <span class="material-symbols-outlined">${tool.icon}</span>
        </div>
        <div class="tool-body">
          <span class="tool-title">${tool.name}</span>
          <p class="tool-desc">${tool.desc}</p>
        </div>
        <button type="button" class="tool-fav-btn ${isFav ? 'is-fav' : ''}"
          data-fav-toggle="${tool.id}"
          aria-label="${isFav ? `${tool.name} 즐겨찾기 해제` : `${tool.name} 즐겨찾기 추가`}"
          aria-pressed="${isFav}"
          title="${isFav ? '즐겨찾기 해제' : '즐겨찾기 추가'}">
          <span class="material-symbols-outlined" aria-hidden="true">star</span>
        </button>
      </a>
    `;
  }

  // --- Render Main Tools Directory ---
  function renderTools() {
    if (!els.toolsContainer) return;

    const favIds = getFavorites();
    const favSet = new Set(favIds);
    const normalized = state.query.trim().toLowerCase();

    const filtered = TOOLS.filter((tool) => {
      if (state.favoritesOnly && !favSet.has(tool.id)) return false;
      if (!state.favoritesOnly && state.category !== 'all' && tool.category !== state.category) {
        return false;
      }
      return matchesQuery(tool, normalized);
    });

    if (filtered.length === 0) {
      els.toolsContainer.innerHTML = '';
      els.toolsContainer.hidden = true;
      if (els.noResults) {
        els.noResults.hidden = false;
        if (state.favoritesOnly && favIds.length === 0) {
          els.emptyTitle.textContent = '즐겨찾기한 도구가 없습니다';
          els.emptyDesc.textContent = '도구 카드 우측 상단의 별(★)을 눌러 즐겨찾기를 추가해 보세요.';
        } else {
          els.emptyTitle.textContent = '검색 결과가 없습니다';
          els.emptyDesc.textContent = '다른 키워드로 검색하거나 필터를 초기화해 보세요.';
        }
      }
      return;
    }

    els.toolsContainer.hidden = false;
    if (els.noResults) els.noResults.hidden = true;

    // Group by category for clear visual scanning
    const sectionsHTML = CATEGORIES.map((cat) => {
      const catTools = filtered.filter((t) => t.category === cat.id);
      if (catTools.length === 0) return '';
      return `
        <section class="tool-section" aria-labelledby="sec-${cat.id}">
          <div class="tool-section-header">
            <div class="tool-section-title-wrap">
              <span class="material-symbols-outlined tool-section-icon" aria-hidden="true">${cat.icon}</span>
              <h2 id="sec-${cat.id}" class="tool-section-title">${cat.title}</h2>
            </div>
            <span class="tool-section-count">${catTools.length}개</span>
          </div>
          <div class="tools-grid">
            ${catTools.map((tool) => createToolCardHTML(tool, favSet)).join('')}
          </div>
        </section>
      `;
    }).join('');

    els.toolsContainer.innerHTML = sectionsHTML;
  }

  function renderAll() {
    renderCategoryChips();
    renderQuickAccess();
    renderTools();
    if (els.favFilterBtn) {
      els.favFilterBtn.setAttribute('aria-pressed', String(state.favoritesOnly));
    }
  }

  // --- Search Sync ---
  function setQuery(val) {
    state.query = val;
    if (els.desktopSearch && els.desktopSearch.value !== val) els.desktopSearch.value = val;
    if (els.mobileSearch && els.mobileSearch.value !== val) els.mobileSearch.value = val;

    const hasVal = val.length > 0;
    if (els.desktopClear) els.desktopClear.hidden = !hasVal;
    if (els.mobileClear) els.mobileClear.hidden = !hasVal;
    if (els.desktopWrap) els.desktopWrap.classList.toggle('has-value', hasVal);

    renderQuickAccess();
    renderTools();
  }

  function resetAllFilters() {
    state.category = 'all';
    state.favoritesOnly = false;
    setQuery('');
    renderAll();
  }

  // --- Event Binding ---
  function bindEvents() {
    if (els.desktopSearch) {
      els.desktopSearch.addEventListener('input', (e) => setQuery(e.target.value));
    }
    if (els.mobileSearch) {
      els.mobileSearch.addEventListener('input', (e) => setQuery(e.target.value));
    }
    if (els.desktopClear) {
      els.desktopClear.addEventListener('click', () => {
        setQuery('');
        els.desktopSearch.focus();
      });
    }
    if (els.mobileClear) {
      els.mobileClear.addEventListener('click', () => {
        setQuery('');
        els.mobileSearch.focus();
      });
    }

    // Keyboard shortcut: '/' focuses desktop search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        if (els.desktopSearch && window.innerWidth >= 768) {
          e.preventDefault();
          els.desktopSearch.focus();
        }
      } else if (e.key === 'Escape' && state.query) {
        setQuery('');
      }
    });

    // Category filter chips
    if (els.categoryChips) {
      els.categoryChips.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        state.category = btn.dataset.cat;
        state.favoritesOnly = false;
        renderAll();
      });
    }

    // Header Favorites Filter button
    if (els.favFilterBtn) {
      els.favFilterBtn.addEventListener('click', () => {
        state.favoritesOnly = !state.favoritesOnly;
        renderAll();
      });
    }

    // Brand click resets filters when already on portal
    if (els.brandReset) {
      els.brandReset.addEventListener('click', (e) => {
        e.preventDefault();
        resetAllFilters();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Reset Filters button in empty state
    if (els.resetFiltersBtn) {
      els.resetFiltersBtn.addEventListener('click', resetAllFilters);
    }

    // Quick access tabs & clear recents
    if (els.quickAccess) {
      els.quickAccess.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('[data-quick-tab]');
        if (tabBtn) {
          state.quickTab = tabBtn.dataset.quickTab;
          renderQuickAccess();
          return;
        }
        const toolLink = e.target.closest('[data-tool-link]');
        if (toolLink) {
          recordRecentTool(toolLink.dataset.toolLink);
        }
      });
    }

    if (els.clearRecentsBtn) {
      els.clearRecentsBtn.addEventListener('click', () => {
        try {
          localStorage.removeItem('dozinavi-recents');
        } catch (_) {
          // Ignore
        }
        renderQuickAccess();
        showToast('최근 사용 기록을 지웠습니다.');
      });
    }

    // Delegate clicks on tool cards (favorite toggle + recent tracking)
    if (els.toolsContainer) {
      els.toolsContainer.addEventListener('click', (e) => {
        const favBtn = e.target.closest('[data-fav-toggle]');
        if (favBtn) {
          e.preventDefault();
          e.stopPropagation();
          const toolId = favBtn.dataset.favToggle;
          const tool = getToolById(toolId);
          const { added } = toggleFavorite(toolId);
          renderAll();
          if (tool) {
            showToast(added ? `'${tool.name}' 즐겨찾기에 추가됨` : `'${tool.name}' 즐겨찾기에서 해제됨`);
          }
          return;
        }

        const cardLink = e.target.closest('[data-tool-link]');
        if (cardLink) {
          recordRecentTool(cardLink.dataset.toolLink);
        }
      });
    }
  }

  // --- Init ---
  document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    if (els.totalToolCount) els.totalToolCount.textContent = String(TOOLS.length);
    bindEvents();
    renderAll();
    initAdSlots();
  });
})();
