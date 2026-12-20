(() => {
  "use strict";

  const MAX_MEMOS = 50;
  const STORAGE_KEY_HISTORY = "memoHistory";
  const STORAGE_KEY_DRAFT = "memoDraft";
  const STORAGE_KEY_SETTINGS = "memoSettings";

  // Elements
  const memoArea = document.getElementById("memoArea");
  const fileNameInput = document.getElementById("fileNameInput");
  const saveBtn = document.getElementById("saveBtn");
  const saveNewBtn = document.getElementById("saveNewBtn");
  const downloadBtn = document.getElementById("downloadBtn");
  const openFileBtn = document.getElementById("openFileBtn");
  const openFileInput = document.getElementById("openFileInput");
  const copyCurrentBtn = document.getElementById("copyCurrentBtn");
  const clearBtn = document.getElementById("clearBtn");

  const draftStatus = document.getElementById("draftStatus");
  const editModeBanner = document.getElementById("editModeBanner");
  const editModeText = document.getElementById("editModeText");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  const charStats = document.getElementById("charStats");
  const lastSaved = document.getElementById("lastSaved");

  const searchInput = document.getElementById("searchInput");
  const memoCount = document.getElementById("memoCount");
  const memoList = document.getElementById("memoList");
  const emptyState = document.getElementById("emptyState");
  const backupBtn = document.getElementById("backupBtn");
  const restoreBtn = document.getElementById("restoreBtn");
  const restoreInput = document.getElementById("restoreInput");
  const deleteAllBtn = document.getElementById("deleteAllBtn");

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const fontToggleBtn = document.getElementById("fontToggleBtn");
  const fontSizeBtns = document.querySelectorAll(".btn-size");
  const toastEl = document.getElementById("toast");

  // State
  let editingId = null; // timestamp string of the memo currently being edited
  let draftTimer = null;
  let toastTimer = null;

  // ---------- Utils ----------
  function showToast(message, duration = 2200) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, duration);
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr || "";
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return `${y}.${m}.${d} ${hh}:${mm}`;
  }

  function formatTime(date = new Date()) {
    const hh = String(date.getHours()).padStart(2, "0");
    const mm = String(date.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function formatFilenameTimestamp(dateStr) {
    const date = dateStr ? new Date(dateStr) : new Date();
    const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
    const y = safeDate.getFullYear();
    const m = String(safeDate.getMonth() + 1).padStart(2, "0");
    const d = String(safeDate.getDate()).padStart(2, "0");
    const hh = String(safeDate.getHours()).padStart(2, "0");
    const mm = String(safeDate.getMinutes()).padStart(2, "0");
    return `${y}-${m}-${d}_${hh}-${mm}`;
  }

  function sanitizeFilename(name) {
    return name
      .replace(/[\\/:*?"<>|]/g, "_")
      .replace(/\s+/g, " ")
      .trim();
  }

  function downloadBlob(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.focus();
    temp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(temp);
    if (!ok) throw new Error("Copy failed");
  }

  // ---------- Storage ----------
  function getMemos() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_HISTORY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function setMemos(memos) {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(memos));
  }

  function getSettings() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_SETTINGS) || "{}");
      return {
        theme: parsed.theme === "dark" ? "dark" : "light",
        fontSize: [14, 16, 18, 20].includes(Number(parsed.fontSize)) ? Number(parsed.fontSize) : 16,
        mono: Boolean(parsed.mono),
      };
    } catch {
      return { theme: "light", fontSize: 16, mono: false };
    }
  }

  function saveSettings(settings) {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }

  // ---------- Settings UI ----------
  function applySettings(settings) {
    document.documentElement.setAttribute("data-theme", settings.theme);
    themeToggleBtn.textContent = settings.theme === "dark" ? "☀️ 라이트" : "🌙 다크";
    themeToggleBtn.title = settings.theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";

    document.documentElement.style.setProperty("--editor-font-size", `${settings.fontSize}px`);
    fontSizeBtns.forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.size) === settings.fontSize);
    });

    memoArea.classList.toggle("mono", settings.mono);
    fontToggleBtn.textContent = settings.mono ? "고정폭" : "고딕";
  }

  const currentSettings = getSettings();
  applySettings(currentSettings);

  themeToggleBtn.addEventListener("click", () => {
    currentSettings.theme = currentSettings.theme === "dark" ? "light" : "dark";
    saveSettings(currentSettings);
    applySettings(currentSettings);
  });

  fontToggleBtn.addEventListener("click", () => {
    currentSettings.mono = !currentSettings.mono;
    saveSettings(currentSettings);
    applySettings(currentSettings);
    showToast(currentSettings.mono ? "고정폭 글꼴로 전환했습니다." : "고딕 글꼴로 전환했습니다.");
  });

  fontSizeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentSettings.fontSize = Number(btn.dataset.size);
      saveSettings(currentSettings);
      applySettings(currentSettings);
    });
  });

  // ---------- Draft Auto-Save & Stats ----------
  function updateStats() {
    const text = memoArea.value;
    const totalChars = text.length;
    const noSpaceChars = text.replace(/\s/g, "").length;
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const lines = text ? text.split(/\r?\n/).length : 1;
    charStats.textContent = `${totalChars.toLocaleString()}자 (공백 제외 ${noSpaceChars.toLocaleString()}자) · ${words.toLocaleString()}단어 · ${lines.toLocaleString()}줄`;
  }

  function saveDraft() {
    const draft = {
      content: memoArea.value,
      filename: fileNameInput.value,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY_DRAFT, JSON.stringify(draft));
    draftStatus.textContent = `자동 저장됨 ${formatTime()}`;
  }

  function scheduleDraftSave() {
    draftStatus.textContent = "저장 중...";
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 300);
  }

  function loadDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(STORAGE_KEY_DRAFT) || "null");
      if (draft && typeof draft.content === "string" && draft.content.length > 0) {
        memoArea.value = draft.content;
        fileNameInput.value = draft.filename || "";
        draftStatus.textContent = draft.updatedAt
          ? `복구됨 (${formatDate(draft.updatedAt)})`
          : "임시 저장 복구됨";
      }
    } catch {
      // ignore corrupted draft
    }
    updateStats();
  }

  // ---------- Edit Mode ----------
  function setEditMode(memo) {
    if (memo) {
      editingId = memo.timestamp;
      editModeBanner.hidden = false;
      editModeText.textContent = `수정 중 · ${formatDate(memo.timestamp)}`;
      saveBtn.textContent = "수정 저장";
      saveNewBtn.hidden = false;
      lastSaved.textContent = formatDate(memo.timestamp);
    } else {
      editingId = null;
      editModeBanner.hidden = true;
      saveBtn.textContent = "저장";
      saveNewBtn.hidden = true;
    }
    renderMemoList();
  }

  cancelEditBtn.addEventListener("click", () => {
    setEditMode(null);
    showToast("새 메모 작성 모드로 전환했습니다.");
  });

  // ---------- Memo List Rendering (XSS Safe) ----------
  function extractTitleAndSnippet(content) {
    const lines = content.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const title = lines[0] || "(내용 없음)";
    const snippet = lines.slice(1).join(" ");
    return { title, snippet };
  }

  function renderMemoList() {
    const memos = getMemos();
    const query = searchInput.value.trim().toLowerCase();

    memoCount.textContent = `${memos.length} / ${MAX_MEMOS}개`;
    memoList.innerHTML = "";

    const filtered = memos
      .map((memo, index) => ({ memo, index }))
      .filter(({ memo }) => {
        if (!query) return true;
        return (memo.content || "").toLowerCase().includes(query);
      });

    if (filtered.length === 0) {
      emptyState.hidden = false;
      emptyState.textContent = query ? "검색 결과가 없습니다." : "저장된 메모가 없습니다.";
      return;
    }

    emptyState.hidden = true;

    filtered.forEach(({ memo, index }) => {
      const li = document.createElement("li");
      li.className = "memo-item";
      if (editingId && memo.timestamp === editingId) {
        li.classList.add("active");
      }

      const { title, snippet } = extractTitleAndSnippet(memo.content || "");

      const contentDiv = document.createElement("div");
      contentDiv.className = "memo-item-content";

      const titleDiv = document.createElement("div");
      titleDiv.className = "memo-item-title";
      titleDiv.textContent = title;
      contentDiv.appendChild(titleDiv);

      if (snippet) {
        const snippetDiv = document.createElement("div");
        snippetDiv.className = "memo-item-snippet";
        snippetDiv.textContent = snippet;
        contentDiv.appendChild(snippetDiv);
      }

      const dateDiv = document.createElement("div");
      dateDiv.className = "memo-item-date";
      dateDiv.textContent = `🕒 ${formatDate(memo.timestamp)}`;
      contentDiv.appendChild(dateDiv);

      const actionsDiv = document.createElement("div");
      actionsDiv.className = "memo-item-actions";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "memo-copy";
      copyBtn.textContent = "복사";
      copyBtn.dataset.index = String(index);

      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "memo-download";
      dlBtn.textContent = "다운";
      dlBtn.dataset.index = String(index);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "memo-delete";
      delBtn.textContent = "삭제";
      delBtn.dataset.index = String(index);

      actionsDiv.append(copyBtn, dlBtn, delBtn);
      li.append(contentDiv, actionsDiv);

      li.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        memoArea.value = memo.content || "";
        updateStats();
        scheduleDraftSave();
        setEditMode(memo);
        memoArea.focus();
        showToast("메모를 불러왔습니다.");
      });

      memoList.appendChild(li);
    });
  }

  // ---------- Save Actions ----------
  function saveMemo({ asNew = false } = {}) {
    const content = memoArea.value;
    if (content.trim() === "") {
      showToast("저장할 메모 내용을 입력해 주세요.");
      memoArea.focus();
      return;
    }

    let memos = getMemos();
    const now = new Date().toISOString();

    if (!asNew && editingId) {
      const targetIndex = memos.findIndex((m) => m.timestamp === editingId);
      if (targetIndex !== -1) {
        memos.splice(targetIndex, 1);
        const updated = { timestamp: now, content };
        memos.unshift(updated);
        setMemos(memos);
        setEditMode(updated);
        saveDraft();
        showToast("메모를 수정 저장했습니다.");
        return;
      }
    }

    const newMemo = { timestamp: now, content };
    memos.unshift(newMemo);

    let trimmedNotice = false;
    if (memos.length > MAX_MEMOS) {
      memos = memos.slice(0, MAX_MEMOS);
      trimmedNotice = true;
    }

    setMemos(memos);
    lastSaved.textContent = formatDate(now);
    setEditMode(newMemo);
    saveDraft();
    showToast(
      trimmedNotice
        ? `저장 완료! (최대 ${MAX_MEMOS}개 유지로 가장 오래된 메모가 정리되었습니다)`
        : "브라우저에 메모를 저장했습니다."
    );
  }

  function downloadCurrentMemo() {
    const content = memoArea.value;
    if (content.trim() === "") {
      showToast("다운로드할 내용이 없습니다.");
      memoArea.focus();
      return;
    }
    const rawName = sanitizeFilename(fileNameInput.value);
    const baseName = rawName
      ? rawName.replace(/\.txt$/i, "")
      : `메모_${formatFilenameTimestamp()}`;
    downloadBlob(`${baseName}.txt`, content, "text/plain;charset=utf-8");
    showToast(`'${baseName}.txt' 파일로 저장했습니다.`);
  }

  // ---------- Event Listeners ----------
  memoArea.addEventListener("input", () => {
    updateStats();
    scheduleDraftSave();
  });

  fileNameInput.addEventListener("input", () => {
    scheduleDraftSave();
  });

  saveBtn.addEventListener("click", () => saveMemo({ asNew: false }));
  saveNewBtn.addEventListener("click", () => saveMemo({ asNew: true }));
  downloadBtn.addEventListener("click", downloadCurrentMemo);

  openFileBtn.addEventListener("click", () => {
    openFileInput.value = "";
    openFileInput.click();
  });

  openFileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (memoArea.value.trim() && !confirm("현재 입력창의 내용을 불러온 파일로 덮어쓸까요?")) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      memoArea.value = String(reader.result || "");
      fileNameInput.value = file.name.replace(/\.[^.]+$/, "");
      setEditMode(null);
      updateStats();
      saveDraft();
      showToast(`'${file.name}' 파일을 불러왔습니다.`);
    };
    reader.onerror = () => {
      showToast("파일을 읽는 데 실패했습니다.");
    };
    reader.readAsText(file, "UTF-8");
  });

  copyCurrentBtn.addEventListener("click", async () => {
    if (!memoArea.value) {
      showToast("복사할 내용이 없습니다.");
      return;
    }
    try {
      await copyToClipboard(memoArea.value);
      showToast("현재 메모를 클립보드에 복사했습니다.");
    } catch {
      showToast("복사에 실패했습니다.");
    }
  });

  clearBtn.addEventListener("click", () => {
    if (memoArea.value.length > 0) {
      const ok = confirm("입력창의 내용만 비웁니다. (저장된 메모는 유지됩니다)\n계속할까요?");
      if (!ok) return;
    }
    memoArea.value = "";
    fileNameInput.value = "";
    setEditMode(null);
    updateStats();
    localStorage.removeItem(STORAGE_KEY_DRAFT);
    draftStatus.textContent = "입력창 비워짐";
    memoArea.focus();
    showToast("입력창을 비웠습니다.");
  });

  searchInput.addEventListener("input", renderMemoList);

  memoList.addEventListener("click", async (e) => {
    const target = e.target;
    if (!(target instanceof HTMLButtonElement)) return;
    const index = Number(target.dataset.index);
    const memos = getMemos();
    const memo = memos[index];
    if (!memo) return;

    if (target.classList.contains("memo-delete")) {
      if (!confirm("이 메모를 삭제할까요?")) return;
      memos.splice(index, 1);
      setMemos(memos);
      if (editingId === memo.timestamp) {
        setEditMode(null);
      } else {
        renderMemoList();
      }
      showToast("메모를 삭제했습니다.");
      return;
    }

    if (target.classList.contains("memo-download")) {
      const filename = `메모_${formatFilenameTimestamp(memo.timestamp)}.txt`;
      downloadBlob(filename, memo.content || "", "text/plain;charset=utf-8");
      showToast(`'${filename}' 파일로 저장했습니다.`);
      return;
    }

    if (target.classList.contains("memo-copy")) {
      try {
        await copyToClipboard(memo.content || "");
        showToast("메모가 클립보드에 복사되었습니다.");
      } catch {
        showToast("복사에 실패했습니다.");
      }
    }
  });

  // Backup / Restore / Delete All
  backupBtn.addEventListener("click", () => {
    const memos = getMemos();
    if (memos.length === 0) {
      showToast("백업할 저장된 메모가 없습니다.");
      return;
    }
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      memos,
    };
    const filename = `메모장_전체백업_${formatFilenameTimestamp()}.json`;
    downloadBlob(filename, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
    showToast(`총 ${memos.length}개의 메모를 백업했습니다.`);
  });

  restoreBtn.addEventListener("click", () => {
    restoreInput.value = "";
    restoreInput.click();
  });

  restoreInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const imported = Array.isArray(parsed) ? parsed : parsed.memos;
        if (!Array.isArray(imported)) {
          throw new Error("Invalid format");
        }

        const existing = getMemos();
        const seen = new Set(existing.map((m) => `${m.timestamp}|${m.content}`));
        let addedCount = 0;

        imported.forEach((item) => {
          if (!item || typeof item.content !== "string") return;
          const ts = typeof item.timestamp === "string" ? item.timestamp : new Date().toISOString();
          const key = `${ts}|${item.content}`;
          if (!seen.has(key)) {
            seen.add(key);
            existing.push({ timestamp: ts, content: item.content });
            addedCount += 1;
          }
        });

        existing.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        const trimmed = existing.slice(0, MAX_MEMOS);
        setMemos(trimmed);
        renderMemoList();

        if (existing.length > MAX_MEMOS) {
          showToast(`${addedCount}개 복원됨 (최대 ${MAX_MEMOS}개까지 유지되었습니다)`);
        } else {
          showToast(`${addedCount}개의 메모를 복원했습니다.`);
        }
      } catch {
        showToast("올바른 백업(.json) 파일이 아닙니다.");
      }
    };
    reader.readAsText(file, "UTF-8");
  });

  deleteAllBtn.addEventListener("click", () => {
    const memos = getMemos();
    if (memos.length === 0) {
      showToast("삭제할 메모가 없습니다.");
      return;
    }
    if (!confirm(`저장된 메모 ${memos.length}개를 모두 삭제할까요?\n(입력창의 내용은 유지됩니다)`)) {
      return;
    }
    setMemos([]);
    setEditMode(null);
    lastSaved.textContent = "없음";
    showToast("저장된 메모를 모두 삭제했습니다.");
  });

  // Keyboard Shortcuts
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (e.shiftKey) {
        downloadCurrentMemo();
      } else {
        saveMemo({ asNew: false });
      }
    }
  });

  // ---------- Init ----------
  const initialMemos = getMemos();
  if (initialMemos.length > 0) {
    lastSaved.textContent = formatDate(initialMemos[0].timestamp);
  }
  loadDraft();
  renderMemoList();
})();
