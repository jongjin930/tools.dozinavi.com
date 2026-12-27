document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('text-cleaner');

  const inputEl = document.getElementById('inputText');
  const outputEl = document.getElementById('outputText');
  const beforeCount = document.getElementById('beforeCount');
  const afterCount = document.getElementById('afterCount');
  const copyBtn = document.getElementById('copyBtn');
  const clearBtn = document.getElementById('clearBtn');
  const optionBtns = document.querySelectorAll('.tc-options [data-key]');

  const options = {
    keepLine: true,
    removeEmpty: true,
    collapse: true,
    trimEdges: true,
    removeTabs: false,
    removeLine: false,
    removeAll: false,
  };

  function syncButtons() {
    optionBtns.forEach((btn) => {
      const active = Boolean(options[btn.dataset.key]);
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function cleanText() {
    const raw = inputEl.value;
    beforeCount.textContent = `${raw.length.toLocaleString()}자`;

    if (!raw) {
      outputEl.value = '';
      afterCount.textContent = '0자';
      return;
    }

    let text = raw;
    if (options.removeTabs) text = text.replace(/\t/g, ' ');

    if (options.removeAll) {
      text = text.replace(/\s+/g, '');
    } else {
      let lines = text.split(/\r?\n/);
      if (options.trimEdges) lines = lines.map((line) => line.trim());
      if (options.removeEmpty) lines = lines.filter((line) => line.trim() !== '');
      if (options.collapse) lines = lines.map((line) => line.replace(/ {2,}/g, ' '));
      text = options.keepLine ? lines.join('\n') : lines.join(' ');
      if (options.removeLine && !options.keepLine) {
        text = text.replace(/[\r\n]+/g, '');
      }
      if (options.collapse && !options.keepLine) {
        text = text.replace(/ {2,}/g, ' ').trim();
      }
    }

    outputEl.value = text;
    const diff = raw.length - text.length;
    afterCount.textContent =
      diff > 0
        ? `${text.length.toLocaleString()}자 (-${diff.toLocaleString()}자)`
        : `${text.length.toLocaleString()}자`;
  }

  optionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      const next = !options[key];

      if (key === 'removeLine' && next) {
        options.keepLine = false;
        options.removeEmpty = false;
      } else if (key === 'keepLine' && next) {
        options.removeLine = false;
      } else if (key === 'keepLine' && !next) {
        options.removeEmpty = false;
      } else if (key === 'removeEmpty' && next && !options.keepLine) {
        options.keepLine = true;
        options.removeLine = false;
      }

      options[key] = next;
      syncButtons();
      cleanText();
    });
  });

  inputEl.addEventListener('input', cleanText);

  copyBtn.addEventListener('click', () => {
    if (!outputEl.value) {
      window.Dozinavi.showToast('복사할 텍스트가 없습니다.');
      return;
    }
    navigator.clipboard.writeText(outputEl.value).then(() => {
      window.Dozinavi.showToast('정리된 텍스트가 복사되었습니다.');
    });
  });

  clearBtn.addEventListener('click', () => {
    inputEl.value = '';
    cleanText();
    inputEl.focus();
  });

  syncButtons();
});
