document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('sentence-length');

  const textInput = document.getElementById('textInput');
  const resultSection = document.getElementById('resultSection');
  const resultList = document.getElementById('resultList');
  const totalEl = document.getElementById('totalSentences');
  const avgEl = document.getElementById('avgLength');
  const minEl = document.getElementById('minLength');
  const maxEl = document.getElementById('maxLength');
  const toggleSpacesBtn = document.getElementById('toggleSpacesBtn');
  const togglePunctBtn = document.getElementById('togglePunctBtn');
  const copyBtn = document.getElementById('copyBtn');
  const resetBtn = document.getElementById('resetBtn');
  const sortBtns = document.querySelectorAll('[data-sort]');

  let rawSentences = [];
  let sortMode = 'original';
  let includeSpaces = true;
  let includePunct = true;

  function computeLength(s) {
    let t = s;
    if (!includeSpaces) t = t.replace(/\s+/g, '');
    if (!includePunct) {
      t = t.replace(/[.,!?;:…“”"'·\-\(\)\[\]\{\}]/g, '');
    }
    return [...t].length;
  }

  function escapeHTML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function analyze() {
    const text = textInput.value.trim();
    if (!text) {
      rawSentences = [];
      resultSection.hidden = true;
      return;
    }

    rawSentences = text
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .map((s, i) => ({ text: s, index: i }));

    resultSection.hidden = rawSentences.length === 0;
    render();
  }

  function render() {
    if (!rawSentences.length) return;

    const list = rawSentences.map((d) => ({
      ...d,
      length: computeLength(d.text),
    }));

    const lengths = list.map((d) => d.length);
    const total = lengths.length;
    const avg = (lengths.reduce((a, b) => a + b, 0) / total).toFixed(1);
    const min = Math.min(...lengths);
    const max = Math.max(...lengths);

    totalEl.textContent = `${total}개`;
    avgEl.textContent = `${avg}자`;
    minEl.textContent = `${min}자`;
    maxEl.textContent = `${max}자`;

    if (sortMode === 'short') list.sort((a, b) => a.length - b.length);
    else if (sortMode === 'long') list.sort((a, b) => b.length - a.length);
    else list.sort((a, b) => a.index - b.index);

    resultList.innerHTML = list
      .map((d) => {
        const level = d.length > 55 ? 'long' : d.length > 35 ? 'medium' : 'good';
        return `
          <li class="sl-item">
            <span class="sl-badge ${level}">${d.length}자</span>
            <span class="sl-text">${escapeHTML(d.text)}</span>
          </li>
        `;
      })
      .join('');
  }

  textInput.addEventListener('input', analyze);

  toggleSpacesBtn.addEventListener('click', () => {
    includeSpaces = !includeSpaces;
    toggleSpacesBtn.classList.toggle('active', includeSpaces);
    toggleSpacesBtn.setAttribute('aria-pressed', String(includeSpaces));
    toggleSpacesBtn.textContent = includeSpaces ? '공백 포함' : '공백 제외';
    render();
  });

  togglePunctBtn.addEventListener('click', () => {
    includePunct = !includePunct;
    togglePunctBtn.classList.toggle('active', includePunct);
    togglePunctBtn.setAttribute('aria-pressed', String(includePunct));
    togglePunctBtn.textContent = includePunct ? '문장부호 포함' : '문장부호 제외';
    render();
  });

  sortBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sortMode = btn.dataset.sort;
      sortBtns.forEach((b) => b.classList.toggle('active', b === btn));
      render();
    });
  });

  copyBtn.addEventListener('click', () => {
    if (!rawSentences.length) {
      window.Dozinavi.showToast('복사할 분석 결과가 없습니다.');
      return;
    }
    const lines = Array.from(resultList.querySelectorAll('.sl-item')).map(
      (li) => `${li.querySelector('.sl-badge').textContent}: ${li.querySelector('.sl-text').textContent}`
    );
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      window.Dozinavi.showToast('분석 결과가 복사되었습니다.');
    });
  });

  resetBtn.addEventListener('click', () => {
    textInput.value = '';
    rawSentences = [];
    resultSection.hidden = true;
    resultList.innerHTML = '';
    textInput.focus();
    window.Dozinavi.showToast('초기화되었습니다.');
  });
});
