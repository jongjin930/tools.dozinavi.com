document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('charcount');

  const input = document.getElementById('inputText');
  const withSpace = document.getElementById('withSpace');
  const withoutSpace = document.getElementById('withoutSpace');
  const eucKrBytes = document.getElementById('eucKrBytes');
  const utf8Bytes = document.getElementById('utf8Bytes');
  const wordCount = document.getElementById('wordCount');
  const manuscriptCount = document.getElementById('manuscriptCount');
  const lineTotal = document.getElementById('lineTotal');
  const lineNonEmpty = document.getElementById('lineNonEmpty');
  const readTime = document.getElementById('readTime');
  const copyBtn = document.getElementById('copyBtn');
  const trimBtn = document.getElementById('trimBtn');
  const clearBtn = document.getElementById('clearBtn');

  function calcEucKrBytes(str) {
    let bytes = 0;
    for (const ch of str) {
      bytes += ch.charCodeAt(0) > 127 ? 2 : 1;
    }
    return bytes;
  }

  function calcUtf8Bytes(str) {
    return new TextEncoder().encode(str).length;
  }

  function formatReadTime(charCount) {
    if (charCount === 0) return '0초';
    // Korean average reading speed ~500 chars/min
    const sec = Math.max(1, Math.round((charCount / 500) * 60));
    if (sec < 60) return `${sec}초`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s ? `${m}분 ${s}초` : `${m}분`;
  }

  function updateCounts() {
    const text = input.value;
    const totalLen = text.length;
    const noSpaceLen = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text === '' ? [] : text.split('\n');
    const nonEmptyLines = lines.filter((line) => line.trim().length > 0).length;

    withSpace.textContent = totalLen.toLocaleString();
    withoutSpace.textContent = noSpaceLen.toLocaleString();
    eucKrBytes.textContent = calcEucKrBytes(text).toLocaleString();
    utf8Bytes.textContent = calcUtf8Bytes(text).toLocaleString();
    wordCount.textContent = words.toLocaleString();
    manuscriptCount.textContent = (totalLen / 200).toFixed(1);
    lineTotal.textContent = lines.length.toLocaleString();
    lineNonEmpty.textContent = nonEmptyLines.toLocaleString();
    readTime.textContent = formatReadTime(noSpaceLen);
  }

  input.addEventListener('input', updateCounts);

  copyBtn.addEventListener('click', () => {
    if (!input.value) {
      window.Dozinavi.showToast('복사할 텍스트가 없습니다.');
      return;
    }
    navigator.clipboard.writeText(input.value).then(() => {
      window.Dozinavi.showToast('텍스트가 복사되었습니다.');
    });
  });

  trimBtn.addEventListener('click', () => {
    if (!input.value) return;
    input.value = input.value
      .split('\n')
      .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    updateCounts();
    window.Dozinavi.showToast('중복 공백과 빈 줄을 정리했습니다.');
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    updateCounts();
    input.focus();
    window.Dozinavi.showToast('입력창을 비웠습니다.');
  });

  updateCounts();
});
