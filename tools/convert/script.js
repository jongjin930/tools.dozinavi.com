document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('convert');

  const dropZone = document.getElementById('dropZone');
  const imageInput = document.getElementById('imageInput');
  const workspace = document.getElementById('workspace');
  const fileNameEl = document.getElementById('fileName');
  const fileDimsEl = document.getElementById('fileDims');
  const changeFileBtn = document.getElementById('changeFileBtn');
  const previewImg = document.getElementById('previewImg');
  const formatSelect = document.getElementById('format');
  const qualityField = document.getElementById('qualityField');
  const qualityInput = document.getElementById('quality');
  const qualityLabel = document.getElementById('qualityLabel');
  const resizeWidthInput = document.getElementById('resizeWidth');
  const origSizeEl = document.getElementById('origSize');
  const expectedSizeEl = document.getElementById('expectedSize');
  const savingsBadge = document.getElementById('savingsBadge');
  const convertBtn = document.getElementById('convertBtn');

  let loadedImage = null;
  let originalFileSize = 0;
  let baseFileName = 'converted';
  let latestBlob = null;

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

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
  changeFileBtn.addEventListener('click', () => imageInput.click());
  imageInput.addEventListener('change', () => handleFiles(imageInput.files));

  function handleFiles(files) {
    if (!files || !files.length) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) {
      window.Dozinavi.showToast('이미지 파일만 업로드할 수 있습니다.');
      return;
    }

    originalFileSize = file.size;
    baseFileName = file.name.replace(/\.[^.]+$/, '') || 'converted';
    fileNameEl.textContent = file.name;
    origSizeEl.textContent = formatBytes(file.size);

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        loadedImage = img;
        previewImg.src = e.target.result;
        fileDimsEl.textContent = `${img.naturalWidth} × ${img.naturalHeight}px`;
        resizeWidthInput.value = '';
        resizeWidthInput.placeholder = `원본 (${img.naturalWidth}px)`;
        dropZone.hidden = true;
        workspace.hidden = false;
        renderBlob();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function renderBlob() {
    if (!loadedImage) return;
    expectedSizeEl.textContent = '계산 중...';

    const targetW = parseInt(resizeWidthInput.value, 10);
    let width = loadedImage.naturalWidth;
    let height = loadedImage.naturalHeight;
    if (targetW && targetW >= 16 && targetW <= 10000) {
      const ratio = targetW / width;
      width = targetW;
      height = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const type = formatSelect.value;
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(loadedImage, 0, 0, width, height);

    const quality = parseFloat(qualityInput.value);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        latestBlob = blob;
        expectedSizeEl.textContent = formatBytes(blob.size);

        if (originalFileSize > 0) {
          const diffPct = Math.round(((originalFileSize - blob.size) / originalFileSize) * 100);
          savingsBadge.hidden = false;
          if (diffPct >= 0) {
            savingsBadge.classList.remove('larger');
            savingsBadge.textContent = `원본 대비 약 ${diffPct}% 용량 절감 (${width} × ${height}px)`;
          } else {
            savingsBadge.classList.add('larger');
            savingsBadge.textContent = `원본 대비 약 ${Math.abs(diffPct)}% 용량 증가 (${width} × ${height}px)`;
          }
        }
      },
      type,
      type === 'image/png' ? undefined : quality
    );
  }

  formatSelect.addEventListener('change', () => {
    qualityField.hidden = formatSelect.value === 'image/png';
    renderBlob();
  });

  qualityInput.addEventListener('input', () => {
    qualityLabel.textContent = `${Math.round(parseFloat(qualityInput.value) * 100)}%`;
    renderBlob();
  });

  resizeWidthInput.addEventListener('input', renderBlob);

  convertBtn.addEventListener('click', () => {
    if (!latestBlob) {
      window.Dozinavi.showToast('먼저 이미지를 업로드해 주세요.');
      return;
    }
    const type = formatSelect.value;
    const ext = type === 'image/jpeg' ? 'jpg' : type.split('/')[1];
    const url = URL.createObjectURL(latestBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseFileName}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.Dozinavi.showToast(`${ext.toUpperCase()} 이미지가 다운로드되었습니다.`);
  });
});
