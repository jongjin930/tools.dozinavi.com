document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('org-contacts');

  const PAGE_SIZE = 30;
  const regionSelect = document.getElementById('regionSelect');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const statusBadge = document.getElementById('statusBadge');
  const resultMeta = document.getElementById('resultMeta');
  const tableWrap = document.getElementById('tableWrap');
  const tableBody = document.getElementById('tableBody');
  const cardList = document.getElementById('cardList');
  const emptyMsg = document.getElementById('emptyMsg');
  const moreWrap = document.getElementById('moreWrap');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  const regionCache = new Map();
  let regionMetaList = [];
  let activeRegionId = '';
  let records = [];
  let filtered = [];
  let renderedCount = 0;
  let debounceTimer = null;

  function escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cleanTel(phone) {
    return String(phone || '').replace(/[^\d+]/g, '');
  }

  function copyText(text, label) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast(`${label} 복사됨: ${text}`);
    });
  }

  async function loadRegion(regionId) {
    if (!regionId) return;
    activeRegionId = regionId;
    const meta = regionMetaList.find((r) => r.id === regionId);
    const label = meta ? meta.name : regionId;

    if (regionCache.has(regionId)) {
      records = regionCache.get(regionId);
      searchInput.disabled = false;
      statusBadge.textContent = `${label} ${records.length.toLocaleString('ko-KR')}개 기관 로드 완료`;
      runSearch();
      return;
    }

    searchInput.disabled = true;
    statusBadge.textContent = `${label} 데이터 불러오는 중...`;

    try {
      const res = await fetch(`data/${regionId}.json`);
      if (!res.ok) throw new Error('fetch failed');
      const data = await res.json();
      const indexed = data.map((r) => {
        const name = r.n || '';
        const cat = r.c || '';
        const phone = r.p || '';
        const addr = r.a || '';
        const joined = `${name} ${cat} ${phone} ${addr}`.toLowerCase();
        return {
          name,
          cat,
          phone,
          addr,
          searchRaw: joined,
          searchCompact: joined.replace(/\s+/g, ''),
        };
      });
      regionCache.set(regionId, indexed);
      if (activeRegionId !== regionId) return;
      records = indexed;
      searchInput.disabled = false;
      statusBadge.textContent = `${label} ${records.length.toLocaleString('ko-KR')}개 기관 로드 완료`;
      runSearch();
    } catch (_) {
      statusBadge.textContent = `${label} 데이터를 불러오지 못했습니다. 다시 선택해 주세요.`;
    }
  }

  // Load lightweight region index first (~1KB)
  fetch('data/index.json')
    .then((res) => res.json())
    .then((indexData) => {
      regionMetaList = indexData.regions || [];
      regionSelect.innerHTML = regionMetaList
        .map(
          (r) =>
            `<option value="${escapeHTML(r.id)}">${escapeHTML(r.name)} (${r.count.toLocaleString('ko-KR')})</option>`
        )
        .join('');

      if (regionMetaList.length > 0) {
        const defaultId = regionMetaList[0].id;
        regionSelect.value = defaultId;
        loadRegion(defaultId);
      }
    })
    .catch(() => {
      statusBadge.textContent = '지역 목록을 불러오지 못했습니다. 새로고침해 주세요.';
    });

  function renderSlice(reset = false) {
    if (reset) {
      tableBody.innerHTML = '';
      cardList.innerHTML = '';
      renderedCount = 0;
    }

    const nextSlice = filtered.slice(renderedCount, renderedCount + PAGE_SIZE);
    if (!nextSlice.length) return;

    const trHtml = nextSlice
      .map(
        (r) => `
          <tr>
            <td><strong>${escapeHTML(r.name)}</strong></td>
            <td>${escapeHTML(r.cat)}</td>
            <td>
              ${
                r.phone
                  ? `<button type="button" class="oc-copy-pill" data-copy="${escapeHTML(r.phone)}" data-label="전화번호">
                      <span class="material-symbols-outlined">content_copy</span>${escapeHTML(r.phone)}
                    </button>`
                  : '-'
              }
            </td>
            <td>${escapeHTML(r.addr)}</td>
          </tr>
        `
      )
      .join('');

    const cardHtml = nextSlice
      .map((r) => {
        const tel = cleanTel(r.phone);
        return `
          <article class="oc-card">
            <div class="oc-card-head">
              <div class="oc-card-name">${escapeHTML(r.name)}</div>
              ${r.cat ? `<span class="oc-card-cat">${escapeHTML(r.cat)}</span>` : ''}
            </div>
            ${r.addr ? `<div class="oc-card-addr">${escapeHTML(r.addr)}</div>` : ''}
            <div class="oc-card-actions">
              ${
                tel
                  ? `<a href="tel:${escapeHTML(tel)}" class="dn-btn dn-btn-primary oc-card-btn">
                      <span class="material-symbols-outlined">call</span>${escapeHTML(r.phone)}
                    </a>`
                  : `<span class="dn-btn dn-btn-secondary oc-card-btn">번호 없음</span>`
              }
              <button type="button" class="dn-btn dn-btn-secondary oc-card-btn"
                data-copy="${escapeHTML(r.phone || r.addr)}" data-label="${r.phone ? '전화번호' : '주소'}">
                <span class="material-symbols-outlined">content_copy</span>번호 복사
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    tableBody.insertAdjacentHTML('beforeend', trHtml);
    cardList.insertAdjacentHTML('beforeend', cardHtml);
    renderedCount += nextSlice.length;

    const remaining = filtered.length - renderedCount;
    moreWrap.hidden = remaining <= 0;
    if (remaining > 0) {
      loadMoreBtn.textContent = `${Math.min(PAGE_SIZE, remaining)}개 더보기 (남은 ${remaining.toLocaleString('ko-KR')}건)`;
    }
  }

  function runSearch() {
    const raw = searchInput.value.trim();
    clearSearchBtn.hidden = !raw;

    if (!raw) {
      filtered = [];
      resultMeta.hidden = true;
      tableWrap.hidden = true;
      cardList.hidden = true;
      moreWrap.hidden = true;
      emptyMsg.hidden = false;
      emptyMsg.textContent = '기관명, 동 이름, 주소, 전화번호를 입력하면 선택한 지역의 관공서가 즉시 표시됩니다.';
      return;
    }

    const tokens = raw.toLowerCase().split(/\s+/).filter(Boolean);
    const compact = raw.toLowerCase().replace(/\s+/g, '');

    filtered = records.filter((r) => {
      if (tokens.length > 1) {
        return tokens.every((t) => r.searchRaw.includes(t));
      }
      return r.searchRaw.includes(compact) || r.searchCompact.includes(compact);
    });

    if (!filtered.length) {
      resultMeta.hidden = true;
      tableWrap.hidden = true;
      cardList.hidden = true;
      moreWrap.hidden = true;
      emptyMsg.hidden = false;
      emptyMsg.textContent = `'${raw}'에 해당하는 기관이 현재 선택한 지역에 없습니다. 다른 지역을 선택하거나 검색어를 줄여보세요.`;
      return;
    }

    emptyMsg.hidden = true;
    resultMeta.hidden = false;
    resultMeta.textContent = `검색 결과 총 ${filtered.length.toLocaleString('ko-KR')}건`;
    tableWrap.hidden = false;
    cardList.hidden = false;
    renderSlice(true);
  }

  regionSelect.addEventListener('change', (e) => loadRegion(e.target.value));

  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(runSearch, 160);
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    runSearch();
    searchInput.focus();
  });

  document.querySelectorAll('[data-sample]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (searchInput.disabled) return;
      searchInput.value = btn.dataset.sample;
      runSearch();
    });
  });

  loadMoreBtn.addEventListener('click', () => renderSlice(false));

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (!copyBtn) return;
    copyText(copyBtn.dataset.copy, copyBtn.dataset.label || '정보');
  });
});
