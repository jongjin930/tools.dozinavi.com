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
    { id: 'content', title: '블로그·콘텐츠', icon: 'edit_note' },
    { id: 'storage', title: '나만의 저장소', icon: 'folder_open' },
    { id: 'calc', title: '생활 계산기', icon: 'calculate' },
    { id: 'aid', title: '정부지원·생활정보', icon: 'account_balance' },
    { id: 'fun', title: '취미·확률', icon: 'sports_esports' },
  ];

  const TOOLS = [
    // 블로그·콘텐츠 (content)
    {
      id: 'charcount',
      name: '글자 수 세기',
      desc: '공백 포함·제외 글자 수, 단어 수, 줄 수 실시간 계산',
      path: 'charcount/',
      icon: 'notes',
      category: 'content',
      keywords: ['글자수', '바이트', '자소서', '블로그', '단어수'],
    },
    {
      id: 'sentence-length',
      name: '문장 길이 분석기',
      desc: '문장 개수와 평균 길이로 글 가독성 최적화 분석',
      path: 'sentence-length/',
      icon: 'straighten',
      category: 'content',
      keywords: ['문장', '가독성', '블로그', '원고'],
    },
    {
      id: 'word-frequency',
      name: '단어 빈도수 분석기',
      desc: '본문에서 자주 쓰인 핵심 키워드와 반복 단어 추출',
      path: 'word-frequency/',
      icon: 'bar_chart',
      category: 'content',
      keywords: ['키워드', '빈도', 'SEO', '단어'],
    },
    {
      id: 'case-converter',
      name: '대소문자 변환기',
      desc: '영문 대문자·소문자·Title Case·camelCase 일괄 변환',
      path: 'case-converter/',
      icon: 'text_fields',
      category: 'content',
      keywords: ['영어', '대문자', '소문자', '변환'],
    },
    {
      id: 'text-cleaner',
      name: '줄바꿈·공백 정리기',
      desc: '복사한 글의 불필요한 빈 줄과 중복 공백 자동 정리',
      path: 'text-cleaner/',
      icon: 'cleaning_services',
      category: 'content',
      keywords: ['줄바꿈', '공백', '정리', '엔터'],
    },
    {
      id: 'convert',
      name: '이미지 포맷 변환기',
      desc: 'JPG·PNG·WebP 변환 및 품질 조절 (서버 전송 없음)',
      path: 'convert/',
      icon: 'image',
      category: 'content',
      keywords: ['webp', 'jpg', 'png', '이미지', '용량', '압축'],
    },
    {
      id: 'emoji',
      name: '이모지 복사기',
      desc: '카테고리·한글 검색으로 원하는 이모지 원클릭 복사',
      path: 'emoji/',
      icon: 'mood',
      category: 'content',
      keywords: ['이모티콘', '특수문자', '하트', '아이콘'],
    },

    // 나만의 저장소 (storage)
    {
      id: 'memo',
      name: '임시 메모장',
      desc: '자동 임시저장, 최대 50개 보관, .txt 파일 저장·백업',
      path: 'memo/',
      icon: 'edit_square',
      category: 'storage',
      keywords: ['메모', '노트', '텍스트', '임시저장'],
    },
    {
      id: 'snippets',
      name: '나만의 문구 저장소',
      desc: '자주 쓰는 인사말·해시태그·템플릿 저장 및 원클릭 복사',
      path: 'snippets/',
      icon: 'content_paste',
      category: 'storage',
      keywords: ['상용구', '템플릿', '복사', '문구'],
    },

    // 생활 계산기 (calc)
    {
      id: 'salary',
      name: '월급 실수령액 계산기',
      desc: '4대 보험과 소득세를 반영한 세후 월급 실수령액 계산',
      path: 'salary/',
      icon: 'payments',
      category: 'calc',
      keywords: ['연봉', '월급', '실수령액', '세후', '급여'],
    },
    {
      id: 'wage-converter',
      name: '시급·월급 변환기',
      desc: '시급과 월급 상호 환산 및 주휴수당 포함 급여 계산',
      path: 'wage-converter/',
      icon: 'currency_exchange',
      category: 'calc',
      keywords: ['최저시급', '알바', '시급', '월급', '변환'],
    },
    {
      id: 'severance-pay',
      name: '퇴직금 계산기',
      desc: '근속 기간과 최근 3개월 급여 기반 예상 퇴직금 산출',
      path: 'severance-pay/',
      icon: 'work_history',
      category: 'calc',
      keywords: ['퇴직금', '퇴사', '근속'],
    },
    {
      id: 'insurance',
      name: '4대 보험 계산기',
      desc: '국민연금·건강·장기요양·고용보험 근로자/사업주 부담액',
      path: 'insurance/',
      icon: 'health_and_safety',
      category: 'calc',
      keywords: ['4대보험', '국민연금', '건강보험', '고용보험'],
    },
    {
      id: 'week-pay',
      name: '주휴수당 계산기',
      desc: '주 15시간 이상 근무 시 받을 수 있는 주휴수당 간편 확인',
      path: 'week-pay/',
      icon: 'calendar_view_week',
      category: 'calc',
      keywords: ['주휴수당', '알바', '시급', '근로기준법'],
    },
    {
      id: 'real-estate-fee',
      name: '부동산 중개수수료 계산기',
      desc: '매매·전세·월세 거래 유형별 법정 복비 상한 요율 계산',
      path: 'real-estate-fee/',
      icon: 'home_work',
      category: 'calc',
      keywords: ['복비', '부동산', '중개보수', '전세', '월세', '매매'],
    },
    {
      id: 'vat-calculator',
      name: '부가세 계산기',
      desc: '공급가액·합계금액 기준 부가가치세(VAT 10%) 즉시 산출',
      path: 'vat-calculator/',
      icon: 'receipt_long',
      category: 'calc',
      keywords: ['부가세', 'VAT', '세금계산서', '공급가액'],
    },

    // 정부지원·생활정보 (aid)
    {
      id: 'eitc',
      name: '근로장려금 안내',
      desc: '가구 유형별 소득·재산 요건 확인 및 간단 자격 테스트',
      path: 'eitc/',
      icon: 'account_balance_wallet',
      category: 'aid',
      keywords: ['근로장려금', '국세청', '홈택스', '지원금'],
    },
    {
      id: 'ctc',
      name: '자녀장려금 안내',
      desc: '자녀 양육 지원금 대상 조건 및 예상 지급액 안내',
      path: 'ctc/',
      icon: 'child_care',
      category: 'aid',
      keywords: ['자녀장려금', '양육', '지원금', '홈택스'],
    },
    {
      id: 'emergency-welfare',
      name: '긴급 복지지원 안내',
      desc: '갑작스러운 위기 상황 시 생계·의료·주거 긴급 지원 안내',
      path: 'emergency-welfare/',
      icon: 'emergency',
      category: 'aid',
      keywords: ['긴급복지', '생계비', '복지로', '위기'],
    },
    {
      id: 'basic-welfare',
      name: '기초생활보장 안내',
      desc: '생계·의료·주거·교육급여 기준 중위소득 및 수급 자격',
      path: 'basic-welfare/',
      icon: 'accessibility_new',
      category: 'aid',
      keywords: ['기초수급', '중위소득', '생계급여', '주거급여'],
    },
    {
      id: 'org-contacts',
      name: '전국 관공서 전화번호',
      desc: '시청·구청·주민센터·교육청 연락처 및 주소 빠른 검색',
      path: 'org-contacts/',
      icon: 'contact_phone',
      category: 'aid',
      keywords: ['주민센터', '구청', '시청', '전화번호', '관공서'],
    },
    {
      id: 'family-titles',
      name: '가족 호칭·촌수 가계도',
      desc: '친가·외가·시가·처가 호칭과 촌수를 가계도로 간편 조회',
      path: 'family-titles/',
      icon: 'account_tree',
      category: 'aid',
      keywords: ['가계도', '호칭', '촌수', '명절', '친가', '외가', '시가', '처가', '동서'],
    },

    // 취미·확률 (fun)
    {
      id: 'lotto',
      name: '로또 번호 생성기',
      desc: '역대 당첨 통계 기반 황금 밸런스 로또 번호 추출기',
      path: 'lotto/',
      icon: 'casino',
      category: 'fun',
      keywords: ['로또', '복권', '번호추첨', '확률'],
    },
    {
      id: 'dice',
      name: '주사위 던지기',
      desc: '간단한 내기·보드게임용 3D 주사위 굴리기 도구',
      path: 'dice/',
      icon: 'deployed_code',
      category: 'fun',
      keywords: ['주사위', '랜덤', '내기', '게임'],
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

  // --- Safe AdSense Initialization (once per slot) ---
  function initAdSlots() {
    const slots = document.querySelectorAll('ins.adsbygoogle');
    if (!slots.length) return;
    slots.forEach((slot) => {
      if (slot.dataset.dnAdInit === 'true') return;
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
