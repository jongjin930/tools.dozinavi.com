document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('snippets');

  const STORAGE_KEY = 'snippets';
  const titleInput = document.getElementById('title');
  const contentInput = document.getElementById('content');
  const saveBtn = document.getElementById('saveBtn');
  const saveBtnLabel = document.getElementById('saveBtnLabel');
  const formHeading = document.getElementById('formHeading');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const snippetsList = document.getElementById('snippetsList');
  const emptyState = document.getElementById('emptyState');
  const snippetCount = document.getElementById('snippetCount');
  const searchInput = document.getElementById('searchInput');
  const backupBtn = document.getElementById('backupBtn');
  const restoreBtn = document.getElementById('restoreBtn');
  const restoreInput = document.getElementById('restoreInput');

  let editingId = null;

  function loadSnippets() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  function saveSnippets(arr) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (_) {
      window.Dozinavi.showToast('브라우저 저장 공간이 부족합니다.');
    }
  }

  function resetEditor() {
    editingId = null;
    titleInput.value = '';
    contentInput.value = '';
    formHeading.textContent = '새 문구 추가';
    saveBtnLabel.textContent = '문구 저장';
    cancelEditBtn.hidden = true;
  }

  function handleSave() {
    const content = contentInput.value.trim();
    if (!content) {
      window.Dozinavi.showToast('문구 내용을 입력해 주세요.');
      contentInput.focus();
      return;
    }

    const snippets = loadSnippets();
    const today = new Date().toISOString().slice(0, 10);
    let title = titleInput.value.trim();
    let auto = false;

    if (!title) {
      auto = true;
      const count = snippets.filter((s) => s.auto && s.date === today).length + 1;
      title = `${today.replace(/-/g, '.')}(${count})`;
    }

    if (editingId !== null) {
      const idx = snippets.findIndex((s) => s.id === editingId);
      if (idx >= 0) {
        snippets[idx] = { ...snippets[idx], title, content, date: today };
        saveSnippets(snippets);
        window.Dozinavi.showToast('문구가 수정되었습니다.');
      }
    } else {
      snippets.unshift({ id: Date.now(), title, content, date: today, auto });
      saveSnippets(snippets);
      window.Dozinavi.showToast('새 문구가 저장되었습니다.');
    }

    resetEditor();
    render();
  }

  function render() {
    const all = loadSnippets();
    const q = searchInput.value.trim().toLowerCase();
    const filtered = all.filter(
      (item) =>
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.content || '').toLowerCase().includes(q)
    );

    snippetCount.textContent = `${all.length}개`;
    snippetsList.innerHTML = '';

    if (!filtered.length) {
      emptyState.hidden = false;
      emptyState.textContent = all.length
        ? '검색 결과가 없습니다.'
        : '저장된 문구가 없습니다. 자주 쓰는 문구를 추가해 보세요.';
      return;
    }

    emptyState.hidden = true;

    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'sn-card';
      card.title = '클릭하여 복사';

      const top = document.createElement('div');
      top.className = 'sn-card-top';

      const titleDiv = document.createElement('div');
      titleDiv.className = 'sn-card-title';
      titleDiv.textContent = item.title;

      const actions = document.createElement('div');
      actions.className = 'sn-card-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'sn-card-icon-btn';
      editBtn.title = '수정';
      editBtn.setAttribute('aria-label', '문구 수정');
      editBtn.innerHTML = '<span class="material-symbols-outlined">edit</span>';
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        editingId = item.id;
        titleInput.value = item.title;
        contentInput.value = item.content;
        formHeading.textContent = '문구 수정 중';
        saveBtnLabel.textContent = '수정 저장';
        cancelEditBtn.hidden = false;
        contentInput.focus();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'sn-card-icon-btn del';
      delBtn.title = '삭제';
      delBtn.setAttribute('aria-label', '문구 삭제');
      delBtn.innerHTML = '<span class="material-symbols-outlined">delete</span>';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const updated = loadSnippets().filter((s) => s.id !== item.id);
        saveSnippets(updated);
        if (editingId === item.id) resetEditor();
        render();
        window.Dozinavi.showToast('문구를 삭제했습니다.');
      });

      actions.append(editBtn, delBtn);
      top.append(titleDiv, actions);

      const contentDiv = document.createElement('div');
      contentDiv.className = 'sn-card-content collapsed';
      contentDiv.textContent = item.content;

      const foot = document.createElement('div');
      foot.className = 'sn-card-foot';

      const dateSpan = document.createElement('span');
      dateSpan.textContent = `${item.date || ''} · 탭하여 복사`;
      foot.appendChild(dateSpan);

      const needMore = item.content.split('\n').length > 3 || item.content.length > 100;
      if (needMore) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'sn-more-btn';
        moreBtn.textContent = '더보기';
        moreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const collapsed = contentDiv.classList.toggle('collapsed');
          moreBtn.textContent = collapsed ? '더보기' : '접기';
        });
        foot.appendChild(moreBtn);
      }

      card.append(top, contentDiv, foot);

      card.addEventListener('click', () => {
        navigator.clipboard.writeText(item.content).then(() => {
          window.Dozinavi.showToast(`'${item.title}' 복사되었습니다.`);
        });
      });

      snippetsList.appendChild(card);
    });
  }

  saveBtn.addEventListener('click', handleSave);
  cancelEditBtn.addEventListener('click', resetEditor);
  searchInput.addEventListener('input', render);

  backupBtn.addEventListener('click', () => {
    const data = loadSnippets();
    if (!data.length) {
      window.Dozinavi.showToast('백업할 문구가 없습니다.');
      return;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dozinavi-snippets-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    window.Dozinavi.showToast('JSON 백업 파일이 다운로드되었습니다.');
  });

  restoreBtn.addEventListener('click', () => restoreInput.click());
  restoreInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!Array.isArray(parsed)) throw new Error('invalid');
        const current = loadSnippets();
        const existingIds = new Set(current.map((s) => s.id));
        const merged = [...parsed.filter((s) => s && s.content && !existingIds.has(s.id)), ...current];
        saveSnippets(merged);
        render();
        window.Dozinavi.showToast('문구 백업을 복원했습니다.');
      } catch (_) {
        window.Dozinavi.showToast('올바른 JSON 백업 파일이 아닙니다.');
      }
      restoreInput.value = '';
    };
    reader.readAsText(file);
  });

  render();
});
