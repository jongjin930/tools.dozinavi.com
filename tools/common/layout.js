/* ==========================================================================
   Dozinavi Shared Core (tools/common/layout.js)
   Single source of truth for tools catalog, theme sync, favorites & recents
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    THEME: 'dozinavi-theme',
    FAVORITES: 'dozinavi-favorites',
    RECENTS: 'dozinavi-recents',
  };

  const CATEGORIES = [
    { id: 'payroll', title: '급여·노무', icon: 'payments' },
    { id: 'welfare', title: '복지·지원금', icon: 'account_balance' },
    { id: 'tax', title: '세금·부동산', icon: 'receipt_long' },
    { id: 'utility', title: '실용·생활', icon: 'handyman' },
  ];

  const TOOLS = [
    // 1. 급여·노무 (5)
    {
      id: 'salary',
      name: '월급 실수령액 계산기',
      desc: '4대 보험과 소득세를 반영한 세후 월급 실수령액 계산',
      path: 'salary/',
      icon: 'payments',
      category: 'payroll',
      keywords: ['연봉', '월급', '실수령액', '세후', '급여', '2027'],
    },
    {
      id: 'wage-converter',
      name: '시급·월급 변환기',
      desc: '최저시급 기준 시급·월급 상호 환산 및 주휴수당 계산',
      path: 'wage-converter/',
      icon: 'currency_exchange',
      category: 'payroll',
      keywords: ['최저시급', '알바', '시급', '월급', '변환', '주휴수당'],
    },
    {
      id: 'week-pay',
      name: '주휴수당 계산기',
      desc: '주 15시간 이상 근로 시 법정 주휴수당과 주급 합계 확인',
      path: 'week-pay/',
      icon: 'calendar_view_week',
      category: 'payroll',
      keywords: ['주휴수당', '알바', '시급', '근로기준법'],
    },
    {
      id: 'severance-pay',
      name: '퇴직금 계산기',
      desc: '근속 기간과 최근 3개월 급여·상여 기반 예상 퇴직금 산출',
      path: 'severance-pay/',
      icon: 'work_history',
      category: 'payroll',
      keywords: ['퇴직금', '퇴사', '근속', '평균임금'],
    },
    {
      id: 'insurance',
      name: '4대 보험 계산기',
      desc: '국민연금·건강·장기요양·고용보험 근로자·사업주 부담액 계산',
      path: 'insurance/',
      icon: 'health_and_safety',
      category: 'payroll',
      keywords: ['4대보험', '국민연금', '건강보험', '고용보험', '장기요양'],
    },

    // 2. 복지·지원금 (5)
    {
      id: 'eitc',
      name: '근로장려금 안내',
      desc: '가구 유형별 소득·재산 요건 확인 및 신청 자격 자가진단',
      path: 'eitc/',
      icon: 'account_balance_wallet',
      category: 'welfare',
      keywords: ['근로장려금', '국세청', '홈택스', '지원금'],
    },
    {
      id: 'ctc',
      name: '자녀장려금 안내',
      desc: '만 18세 미만 부양자녀 가구 지원 요건 및 예상 지급액 조회',
      path: 'ctc/',
      icon: 'child_care',
      category: 'welfare',
      keywords: ['자녀장려금', '양육', '지원금', '홈택스'],
    },
    {
      id: 'basic-welfare',
      name: '기초생활보장 안내',
      desc: '기준 중위소득 기반 생계·의료·주거·교육급여 수급 자격 진단',
      path: 'basic-welfare/',
      icon: 'accessibility_new',
      category: 'welfare',
      keywords: ['기초수급', '중위소득', '생계급여', '주거급여', '의료급여'],
    },
    {
      id: 'emergency-welfare',
      name: '긴급 복지지원 안내',
      desc: '위기 가구 생계·의료·주거 긴급지원 소득 기준 및 상담 안내',
      path: 'emergency-welfare/',
      icon: 'emergency',
      category: 'welfare',
      keywords: ['긴급복지', '생계비', '복지로', '129', '위기'],
    },
    {
      id: 'org-contacts',
      name: '전국 관공서 전화번호',
      desc: '시청·구청·주민센터·교육청 연락처 및 도로명주소 검색',
      path: 'org-contacts/',
      icon: 'contact_phone',
      category: 'welfare',
      keywords: ['주민센터', '행정복지센터', '구청', '시청', '전화번호', '관공서'],
    },

    // 3. 세금·부동산 (2)
    {
      id: 'vat-calculator',
      name: '부가세 계산기',
      desc: '공급가액·합계금액 기준 부가가치세(VAT 10%) 즉시 산출',
      path: 'vat-calculator/',
      icon: 'receipt_long',
      category: 'tax',
      keywords: ['부가세', 'VAT', '세금계산서', '공급가액'],
    },
    {
      id: 'real-estate-fee',
      name: '부동산 중개수수료 계산기',
      desc: '매매·전세·월세 거래 유형별 법정 중개보수 상한 요율 계산',
      path: 'real-estate-fee/',
      icon: 'home_work',
      category: 'tax',
      keywords: ['복비', '부동산', '중개보수', '전세', '월세', '매매'],
    },

    // 4. 실용·생활 (2)
    {
      id: 'convert',
      name: '이미지 변환기',
      desc: '서버 전송 없이 브라우저에서 JPG·PNG·WebP 변환 및 리사이즈',
      path: 'convert/',
      icon: 'image',
      category: 'utility',
      keywords: ['webp', 'jpg', 'png', '이미지', '용량', '압축', '리사이즈'],
    },
    {
      id: 'family-titles',
      name: '가족 호칭·촌수 가계도',
      desc: '친가·외가·시가·처가 호칭과 촌수를 가계도로 간편 조회',
      path: 'family-titles/',
      icon: 'account_tree',
      category: 'utility',
      keywords: ['가계도', '호칭', '촌수', '명절', '친가', '외가', '시가', '처가', '동서'],
    },
  ];

  // --- Safe localStorage helpers ---
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota / private mode errors
    }
  }

  // --- Theme Management ---
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {
      // Ignore
    }
    if (global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    const root = document.documentElement;
    root.setAttribute('data-theme', resolved);
    root.classList.toggle('dark', resolved === 'dark');
    root.classList.toggle('light', resolved === 'light');
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, resolved);
    } catch (_) {
      // Ignore
    }
    // Sync any toggle button icons on the page
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const iconEl = btn.querySelector('.material-symbols-outlined');
      if (iconEl) {
        iconEl.textContent = resolved === 'dark' ? 'light_mode' : 'dark_mode';
      }
      btn.setAttribute('aria-label', resolved === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
      btn.setAttribute('title', resolved === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
    });
    return resolved;
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || getPreferredTheme();
    return applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  // Apply theme immediately to avoid FOUC
  applyTheme(getPreferredTheme());

  // --- Favorites & Recents ---
  function getFavorites() {
    return readJSON(STORAGE_KEYS.FAVORITES, []);
  }

  function toggleFavorite(toolId) {
    const favs = getFavorites();
    const idx = favs.indexOf(toolId);
    let added = false;
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.unshift(toolId);
      added = true;
    }
    writeJSON(STORAGE_KEYS.FAVORITES, favs);
    return { favorites: favs, added };
  }

  function getRecents() {
    return readJSON(STORAGE_KEYS.RECENTS, []);
  }

  function recordRecentTool(toolId) {
    if (!toolId) return;
    const recents = getRecents().filter((id) => id !== toolId);
    recents.unshift(toolId);
    writeJSON(STORAGE_KEYS.RECENTS, recents.slice(0, 6));
  }

  // --- Toast Helper ---
  let toastTimer = null;
  function showToast(message, duration = 2000) {
    let el = document.getElementById('dn-global-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dn-global-toast';
      el.className = 'dn-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, duration);
  }

  // --- Safe AdSense Initialization (skips display:none / 0-width slots on mobile to prevent availableWidth=0 error) ---
  function initAdSlots() {
    const slots = document.querySelectorAll('ins.adsbygoogle');
    if (!slots.length) return;
    slots.forEach((slot) => {
      if (slot.dataset.dnAdInit === 'true') return;
      const rect = slot.getBoundingClientRect();
      if (slot.offsetParent === null || rect.width === 0) return;
      slot.dataset.dnAdInit = 'true';
      try {
        (global.adsbygoogle = global.adsbygoogle || []).push({});
      } catch (_) {
        // Silently ignore when ad blockers are enabled
      }
    });
  }

  // --- Shared Sub-tool Header & Footer Chrome ---
  function mountToolChrome(toolId, options = {}) {
    const tool = TOOLS.find((t) => t.id === toolId);
    if (tool) recordRecentTool(tool.id);

    const basePath = options.basePath || '../';
    const showAd = options.showAd !== false;

    // 1. Mount Sticky Header
    const header = document.createElement('header');
    header.className = 'dn-header';
    header.innerHTML = `
      <div class="dn-header-inner">
        <div class="dn-header-left">
          <a href="${basePath}" class="dn-brand" aria-label="Dozinavi 전체 도구 홈">
            <span class="dn-brand-mark" aria-hidden="true">
              <span class="material-symbols-outlined">grid_view</span>
            </span>
            <span>Dozinavi</span>
          </a>
          ${
            tool
              ? `<span class="dn-header-sep" aria-hidden="true"></span>
                 <span class="dn-header-tool-title">${tool.name}</span>`
              : ''
          }
        </div>
        <div class="dn-header-actions">
          <div class="dn-switcher-wrap">
            <button type="button" id="dn-switcher-btn" class="dn-switcher-btn"
              aria-expanded="false" aria-controls="dn-switcher-panel" title="다른 도구로 이동">
              <span class="material-symbols-outlined" aria-hidden="true">apps</span>
              <span class="dn-switcher-label">전체 도구</span>
            </button>
            <div id="dn-switcher-panel" class="dn-switcher-panel" hidden>
              <div class="dn-switcher-search-wrap">
                <input type="search" id="dn-switcher-search" class="dn-switcher-search"
                  placeholder="도구 빠른 검색..." autocomplete="off" aria-label="도구 빠른 검색" />
              </div>
              <div id="dn-switcher-list" class="dn-switcher-list"></div>
            </div>
          </div>
          <button type="button" data-theme-toggle class="dn-icon-btn" title="다크 모드로 전환" aria-label="다크 모드로 전환">
            <span class="material-symbols-outlined">dark_mode</span>
          </button>
        </div>
      </div>
    `;

    const existingHeader = document.querySelector('header.dn-header');
    if (existingHeader) {
      existingHeader.replaceWith(header);
    } else {
      document.body.prepend(header);
    }

    // Populate switcher list
    const switcherBtn = header.querySelector('#dn-switcher-btn');
    const switcherPanel = header.querySelector('#dn-switcher-panel');
    const switcherSearch = header.querySelector('#dn-switcher-search');
    const switcherList = header.querySelector('#dn-switcher-list');

    function renderSwitcher(filter = '') {
      const q = filter.trim().toLowerCase();
      let html = `
        <a href="${basePath}" class="dn-switcher-item">
          <span class="material-symbols-outlined" aria-hidden="true">home</span>
          <span>도구 전체 홈</span>
        </a>
      `;
      CATEGORIES.forEach((cat) => {
        const items = TOOLS.filter((t) => {
          if (t.category !== cat.id) return false;
          if (!q) return true;
          return [t.name, t.desc, ...(t.keywords || [])].join(' ').toLowerCase().includes(q);
        });
        if (!items.length) return;
        html += `<div class="dn-switcher-group">${cat.title}</div>`;
        html += items
          .map(
            (t) => `
            <a href="${basePath}${t.path}" class="dn-switcher-item ${t.id === toolId ? 'active' : ''}">
              <span class="material-symbols-outlined" aria-hidden="true">${t.icon}</span>
              <span>${t.name}</span>
            </a>
          `
          )
          .join('');
      });
      switcherList.innerHTML = html;
    }

    renderSwitcher();

    function closeSwitcher() {
      switcherPanel.hidden = true;
      switcherBtn.setAttribute('aria-expanded', 'false');
    }

    switcherBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = switcherPanel.hidden;
      switcherPanel.hidden = !willOpen;
      switcherBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        switcherSearch.value = '';
        renderSwitcher();
        setTimeout(() => switcherSearch.focus(), 40);
      }
    });

    switcherSearch.addEventListener('input', (e) => renderSwitcher(e.target.value));
    switcherPanel.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', closeSwitcher);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !switcherPanel.hidden) closeSwitcher();
    });

    // Wire theme toggle inside mounted header (mark bound so DOMContentLoaded won't double-bind)
    const themeBtn = header.querySelector('[data-theme-toggle]');
    if (themeBtn && !themeBtn.dataset.dnThemeBound) {
      themeBtn.dataset.dnThemeBound = 'true';
      themeBtn.addEventListener('click', toggleTheme);
    }
    applyTheme(getPreferredTheme());

    // 2. Mount AdSense bottom responsive banner cleanly outside <main> so it never affects <main> grid layouts
    if (showAd && !document.querySelector('.dn-ad-wrap')) {
      const adSection = document.createElement('section');
      adSection.className = 'dn-ad-wrap';
      adSection.style.padding = '0 16px';
      adSection.setAttribute('aria-label', '광고');
      adSection.innerHTML = `
        <span class="dn-ad-label">Advertisement</span>
        <div class="dn-ad-banner">
          <ins class="adsbygoogle" style="display:block; width:100%;"
            data-ad-client="ca-pub-6187864051704055" data-ad-slot="5887397552"
            data-ad-format="auto" data-full-width-responsive="true"></ins>
        </div>
      `;
      const mainEl = document.querySelector('main');
      if (mainEl && mainEl.parentNode) {
        mainEl.insertAdjacentElement('afterend', adSection);
      } else {
        document.body.appendChild(adSection);
      }
    }

    // 3. Mount Shared Footer if none exists
    if (!document.querySelector('footer.dn-footer')) {
      const footer = document.createElement('footer');
      footer.className = 'dn-footer';
      footer.innerHTML = `
        <div class="dn-footer-inner">
          <div>
            <p class="dn-footer-brand">Dozinavi Tools</p>
            <p class="dn-footer-copy">© 2027 Dozinavi Tools. 모든 도구는 브라우저에서 무료로 안전하게 작동합니다.</p>
          </div>
          <div class="dn-footer-links">
            <a href="${basePath}">전체 도구 보기</a>
            <a href="mailto:contact@dozinavi.com">문의하기</a>
          </div>
        </div>
      `;
      document.body.appendChild(footer);
    }

    initAdSlots();
  }

  // Wire up any [data-theme-toggle] buttons automatically on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getPreferredTheme());
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      if (btn.dataset.dnThemeBound) return;
      btn.dataset.dnThemeBound = 'true';
      btn.addEventListener('click', toggleTheme);
    });
  });

  global.Dozinavi = {
    CATEGORIES,
    TOOLS,
    getPreferredTheme,
    applyTheme,
    toggleTheme,
    getFavorites,
    toggleFavorite,
    getRecents,
    recordRecentTool,
    showToast,
    initAdSlots,
    mountToolChrome,
  };
})(window);
