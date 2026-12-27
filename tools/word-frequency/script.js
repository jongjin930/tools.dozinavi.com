document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('word-frequency');

  const input = document.getElementById('inputText');
  const minLenBtn = document.getElementById('minLenBtn');
  const copyBtn = document.getElementById('copyBtn');
  const resetBtn = document.getElementById('resetBtn');
  const resultSection = document.getElementById('resultSection');
  const totalWordsEl = document.getElementById('totalWords');
  const uniqueWordsEl = document.getElementById('uniqueWords');
  const topWordEl = document.getElementById('topWord');
  const resultRows = document.getElementById('resultRows');
  const moreControls = document.getElementById('moreControls');
  const showMoreBtn = document.getElementById('showMoreBtn');
  const showAllBtn = document.getElementById('showAllBtn');

  let minTwoChars = true;
  let sortedData = [];
  let totalCount = 0;
  let visibleLimit = 25;

  function escapeHTML(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function analyze() {
    const text = input.value;
    const words = text
      .replace(/[^\w\sㄱ-ㅎㅏ-ㅣ가-힣]/g, ' ')
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w && (!minTwoChars || [...w].length >= 2));

    totalCount = words.length;
    if (totalCount === 0) {
      sortedData = [];
      resultSection.hidden = true;
      return;
    }

    const freq = {};
    words.forEach((w) => {
      freq[w] = (freq[w] || 0) + 1;
    });

    sortedData = Object.entries(freq).sort((a, b) =>
      b[1] !== a[1] ? b[1] - a[1] : a[0].localeCompare(b[0])
    );

    visibleLimit = 25;
    resultSection.hidden = false;
    render();
  }

  function render() {
    if (!sortedData.length) return;

    totalWordsEl.textContent = `${totalCount.toLocaleString()}개`;
    uniqueWordsEl.textContent = `${sortedData.length.toLocaleString()}개`;
    topWordEl.textContent = sortedData[0][0];

    const maxCount = sortedData[0][1];
    const slice = sortedData.slice(0, visibleLimit);

    resultRows.innerHTML = slice
      .map(([word, count], idx) => {
        const barPct = Math.max(4, Math.round((count / maxCount) * 100));
        const sharePct = ((count / totalCount) * 100).toFixed(1);
        return `
          <div class="wf-row">
            <span class="wf-rank">${idx + 1}</span>
            <span class="wf-word" title="${escapeHTML(word)}">${escapeHTML(word)}</span>
            <div class="wf-bar-track">
              <div class="wf-bar-fill" style="width:${barPct}%"></div>
            </div>
            <span class="wf-count">${count}회 (${sharePct}%)</span>
          </div>
        `;
      })
      .join('');

    moreControls.hidden = visibleLimit >= sortedData.length;
  }

  input.addEventListener('input', analyze);

  minLenBtn.addEventListener('click', () => {
    minTwoChars = !minTwoChars;
    minLenBtn.classList.toggle('active', minTwoChars);
    minLenBtn.setAttribute('aria-pressed', String(minTwoChars));
    minLenBtn.textContent = minTwoChars ? '2글자 이상만 보기' : '1글자 포함 전체';
    analyze();
  });

  showMoreBtn.addEventListener('click', () => {
    visibleLimit += 30;
    render();
  });

  showAllBtn.addEventListener('click', () => {
    visibleLimit = sortedData.length;
    render();
  });

  copyBtn.addEventListener('click', () => {
    if (!sortedData.length) {
      window.Dozinavi.showToast('복사할 분석 결과가 없습니다.');
      return;
    }
    const text = sortedData.map(([w, c], i) => `${i + 1}. ${w}: ${c}회`).join('\n');
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('단어 빈도수 결과가 복사되었습니다.');
    });
  });

  resetBtn.addEventListener('click', () => {
    input.value = '';
    sortedData = [];
    resultSection.hidden = true;
    input.focus();
    window.Dozinavi.showToast('초기화되었습니다.');
  });
});
