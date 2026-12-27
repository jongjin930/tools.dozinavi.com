document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('case-converter');

  const inputEl = document.getElementById('inputText');
  const outputEl = document.getElementById('outputText');
  const modeBadge = document.getElementById('modeBadge');
  const modeBtns = document.querySelectorAll('[data-mode]');
  const copyBtn = document.getElementById('copyBtn');
  const applyBtn = document.getElementById('applyBtn');
  const clearBtn = document.getElementById('clearBtn');

  let currentMode = 'upper';

  function splitWords(str) {
    return str
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_\-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  function convertLine(line, mode) {
    if (!line) return '';
    switch (mode) {
      case 'upper':
        return line.toUpperCase();
      case 'lower':
        return line.toLowerCase();
      case 'sentence':
        return line
          .toLowerCase()
          .replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, lead, ch) => lead + ch.toUpperCase());
      case 'title':
        return line
          .toLowerCase()
          .replace(/\b([a-z])/g, (ch) => ch.toUpperCase());
      case 'camel': {
        const words = splitWords(line.toLowerCase());
        return words
          .map((w, i) => (i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)))
          .join('');
      }
      case 'snake':
        return splitWords(line.toLowerCase()).join('_');
      case 'kebab':
        return splitWords(line.toLowerCase()).join('-');
      case 'toggle':
        return [...line]
          .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
          .join('');
      default:
        return line;
    }
  }

  function update() {
    const text = inputEl.value;
    if (['camel', 'snake', 'kebab'].includes(currentMode)) {
      outputEl.value = text
        .split('\n')
        .map((line) => convertLine(line, currentMode))
        .join('\n');
    } else {
      outputEl.value = convertLine(text, currentMode);
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentMode = btn.dataset.mode;
      modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      modeBadge.textContent = btn.textContent;
      update();
    });
  });

  inputEl.addEventListener('input', update);

  copyBtn.addEventListener('click', () => {
    if (!outputEl.value) {
      window.Dozinavi.showToast('복사할 결과가 없습니다.');
      return;
    }
    navigator.clipboard.writeText(outputEl.value).then(() => {
      window.Dozinavi.showToast('변환 결과가 복사되었습니다.');
    });
  });

  applyBtn.addEventListener('click', () => {
    if (!outputEl.value) return;
    inputEl.value = outputEl.value;
    update();
    window.Dozinavi.showToast('결과를 입력창에 적용했습니다.');
  });

  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    outputEl.value = '';
    inputEl.focus();
  });
});
