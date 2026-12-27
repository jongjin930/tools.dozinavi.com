document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('convert');

  const dropZone = document.getElementById('dropZone');
  const imageInput = document.getElementById('imageInput');
  const formatSelect = document.getElementById('format');
  const qualityField = document.getElementById('qualityField');
  const qualityInput = document.getElementById('quality');
  const qualityLabel = document.getElementById('qualityLabel');
  const maxWidthInput = document.getElementById('maxWidth');
  const maxHeightInput = document.getElementById('maxHeight');

  const batchToolbar = document.getElementById('batchToolbar');
  const fileCountEl = document.getElementById('fileCount');
  const totalOrigSizeEl = document.getElementById('totalOrigSize');
  const totalConvSizeEl = document.getElementById('totalConvSize');
  const totalSavingsBadge = document.getElementById('totalSavingsBadge');
  const addMoreBtn = document.getElementById('addMoreBtn');
  const downloadZipBtn = document.getElementById('downloadZipBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');
  const fileListEl = document.getElementById('fileList');

  // items: { id, origName, baseName, origSize, thumbUrl, img, outBlob, outW, outH }
  let items = [];
  let reprocessTimer = null;

  function formatBytes(bytes) {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function getExt(mime) {
    if (mime === 'image/jpeg') return 'jpg';
    if (mime === 'image/png') return 'png';
    return 'webp';
  }

  function computeTargetDims(natW, natH) {
    const maxW = parseInt(maxWidthInput.value, 10) || 0;
    const maxH = parseInt(maxHeightInput.value, 10) || 0;
    let scale = 1;
    if (maxW >= 32 && natW > maxW) scale = Math.min(scale, maxW / natW);
    if (maxH >= 32 && natH > maxH) scale = Math.min(scale, maxH / natH);
    return {
      w: Math.max(1, Math.round(natW * scale)),
      h: Math.max(1, Math.round(natH * scale)),
    };
  }

  function convertSingleItem(item) {
    return new Promise((resolve) => {
      const { w, h } = computeTargetDims(item.img.naturalWidth, item.img.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');

      const mime = formatSelect.value;
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(item.img, 0, 0, w, h);

      const quality = parseFloat(qualityInput.value);
      canvas.toBlob(
        (blob) => {
          item.outBlob = blob;
          item.outW = w;
          item.outH = h;
          resolve(item);
        },
        mime,
        mime === 'image/png' ? undefined : quality
      );
    });
  }

  function loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          origName: file.name,
          baseName: file.name.replace(/\.[^.]+$/, '') || 'image',
          origSize: file.size,
          thumbUrl: url,
          img,
          outBlob: null,
          outW: img.naturalWidth,
          outH: img.naturalHeight,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('load failed'));
      };
      img.src = url;
    });
  }

  async function handleFiles(fileList) {
    const valid = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!valid.length) {
      window.Dozinavi.showToast('이미지 파일만 추가할 수 있습니다.');
      return;
    }

    const loaded = [];
    for (const file of valid) {
      try {
        const item = await loadImageFile(file);
        await convertSingleItem(item);
        loaded.push(item);
      } catch (_) {
        // Skip unreadable image
      }
    }

    if (!loaded.length) {
      window.Dozinavi.showToast('이미지를 읽을 수 없습니다.');
      return;
    }

    items = [...items, ...loaded];
    imageInput.value = '';
    renderList();
    window.Dozinavi.showToast(`${loaded.length}개 이미지가 변환 준비되었습니다.`);
  }

  async function reprocessAll() {
    if (!items.length) return;
    await Promise.all(items.map(convertSingleItem));
    renderList();
  }

  function scheduleReprocess() {
    clearTimeout(reprocessTimer);
    reprocessTimer = setTimeout(reprocessAll, 140);
  }

  function renderList() {
    const hasItems = items.length > 0;
    dropZone.hidden = hasItems;
    batchToolbar.hidden = !hasItems;
    fileListEl.hidden = !hasItems;

    if (!hasItems) {
      fileListEl.innerHTML = '';
      return;
    }

    let origTotal = 0;
    let convTotal = 0;
    items.forEach((it) => {
      origTotal += it.origSize;
      convTotal += it.outBlob ? it.outBlob.size : 0;
    });

    fileCountEl.textContent = String(items.length);
    totalOrigSizeEl.textContent = formatBytes(origTotal);
    totalConvSizeEl.textContent = formatBytes(convTotal);

    const diffPct = origTotal > 0 ? Math.round(((origTotal - convTotal) / origTotal) * 100) : 0;
    if (diffPct >= 0) {
      totalSavingsBadge.classList.remove('larger');
      totalSavingsBadge.textContent = `${diffPct}% 절감`;
    } else {
      totalSavingsBadge.classList.add('larger');
      totalSavingsBadge.textContent = `+${Math.abs(diffPct)}% 증가`;
    }

    const ext = getExt(formatSelect.value).toUpperCase();
    fileListEl.innerHTML = '';

    items.forEach((it) => {
      const outSize = it.outBlob ? it.outBlob.size : 0;
      const pct = it.origSize > 0 ? Math.round(((it.origSize - outSize) / it.origSize) * 100) : 0;
      const pctText = pct >= 0 ? `-${pct}%` : `+${Math.abs(pct)}%`;

      const row = document.createElement('div');
      row.className = 'cv-item';

      const thumb = document.createElement('img');
      thumb.className = 'cv-thumb';
      thumb.src = it.thumbUrl;
      thumb.alt = it.origName;

      const body = document.createElement('div');
      body.className = 'cv-item-body';

      const nameEl = document.createElement('div');
      nameEl.className = 'cv-item-name';
      nameEl.textContent = `${it.baseName}.${ext.toLowerCase()}`;
      nameEl.title = it.origName;

      const metaEl = document.createElement('div');
      metaEl.className = 'cv-item-meta';
      metaEl.innerHTML = `${it.outW}×${it.outH} · ${formatBytes(it.origSize)} → <strong>${formatBytes(outSize)}</strong> (${pctText})`;

      body.append(nameEl, metaEl);

      const actions = document.createElement('div');
      actions.className = 'cv-item-actions';

      const dlBtn = document.createElement('button');
      dlBtn.type = 'button';
      dlBtn.className = 'cv-item-btn';
      dlBtn.title = '개별 다운로드';
      dlBtn.setAttribute('aria-label', `${it.baseName} 다운로드`);
      dlBtn.innerHTML = '<span class="material-symbols-outlined">download</span>';
      dlBtn.addEventListener('click', () => downloadSingle(it));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'cv-item-btn del';
      delBtn.title = '목록에서 제거';
      delBtn.setAttribute('aria-label', `${it.baseName} 제거`);
      delBtn.innerHTML = '<span class="material-symbols-outlined">close</span>';
      delBtn.addEventListener('click', () => {
        URL.revokeObjectURL(it.thumbUrl);
        items = items.filter((x) => x.id !== it.id);
        renderList();
      });

      actions.append(dlBtn, delBtn);
      row.append(thumb, body, actions);
      fileListEl.appendChild(row);
    });
  }

  function downloadSingle(item) {
    if (!item.outBlob) return;
    const ext = getExt(formatSelect.value);
    const url = URL.createObjectURL(item.outBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.baseName}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function downloadAllZip() {
    if (!items.length) return;
    if (items.length === 1) {
      downloadSingle(items[0]);
      window.Dozinavi.showToast('변환된 이미지를 다운로드했습니다.');
      return;
    }
    if (typeof window.JSZip === 'undefined') {
      window.Dozinavi.showToast('ZIP 라이브러리를 불러오는 중입니다. 잠시 후 다시 시도해 주세요.');
      return;
    }

    downloadZipBtn.disabled = true;
    try {
      const zip = new window.JSZip();
      const ext = getExt(formatSelect.value);
      const usedNames = new Map();

      items.forEach((it) => {
        if (!it.outBlob) return;
        const count = usedNames.get(it.baseName) || 0;
        usedNames.set(it.baseName, count + 1);
        const fileName = count === 0 ? `${it.baseName}.${ext}` : `${it.baseName}_${count + 1}.${ext}`;
        zip.file(fileName, it.outBlob);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dozinavi-converted-${items.length}files.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      window.Dozinavi.showToast(`총 ${items.length}개 이미지를 ZIP으로 다운로드했습니다.`);
    } finally {
      downloadZipBtn.disabled = false;
    }
  }

  // Drag & drop + click
  ['dragenter', 'dragover'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('hover');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('hover');
    });
  });

  dropZone.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files));
  dropZone.addEventListener('click', () => imageInput.click());
  dropZone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      imageInput.click();
    }
  });

  addMoreBtn.addEventListener('click', () => imageInput.click());
  imageInput.addEventListener('change', () => handleFiles(imageInput.files));
  downloadZipBtn.addEventListener('click', downloadAllZip);

  clearAllBtn.addEventListener('click', () => {
    items.forEach((it) => URL.revokeObjectURL(it.thumbUrl));
    items = [];
    renderList();
    window.Dozinavi.showToast('목록을 비웠습니다.');
  });

  formatSelect.addEventListener('change', () => {
    qualityField.hidden = formatSelect.value === 'image/png';
    scheduleReprocess();
  });

  qualityInput.addEventListener('input', () => {
    qualityLabel.textContent = `${Math.round(parseFloat(qualityInput.value) * 100)}%`;
    scheduleReprocess();
  });

  [maxWidthInput, maxHeightInput].forEach((el) => el.addEventListener('input', scheduleReprocess));
});
