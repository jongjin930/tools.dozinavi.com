// ===== 유틸 =====
const $ = (sel, el = document) => el.querySelector(sel);

const diceArea = $('#diceArea');
const diceCountEl = $('#diceCount');
const rollBtn = $('#rollBtn');
const soundBtn = $('#soundBtn');
const clearBtn = $('#clearBtn');
const stage = $('#stage');
const stageControls = $('.stage-controls');

const resultLine = $('#resultLine');
const sumBig = $('#sumBig');
const historyList = $('#historyList');

let dice = []; // { scene, die, shadow, x, y, rotX, rotY, rotZ, value }
let history = [];
let isRolling = false;
let soundEnabled = true;
let audioCtx = null;

// ===== Web Audio API 경량 주사위 탁·또르르 효과음 =====
function playClack(volume = 0.25, pitch = 1.0) {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220 * pitch + Math.random() * 90, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.045);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900 * pitch, now);
    filter.Q.value = 1.8;

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.06);
  } catch (_) {
    // Ignore audio errors
  }
}

// ===== 주사위 DOM 생성 =====
function createDie() {
  const shadow = document.createElement('div');
  shadow.className = 'die-shadow';

  const scene = document.createElement('div');
  scene.className = 'scene';

  const die = document.createElement('div');
  die.className = 'die';

  const faces = [
    { cls: 'front', value: 1, pips: [5] },
    { cls: 'back', value: 6, pips: [1, 3, 4, 6, 7, 9] },
    { cls: 'right', value: 3, pips: [1, 5, 9] },
    { cls: 'left', value: 4, pips: [1, 3, 7, 9] },
    { cls: 'top', value: 5, pips: [1, 3, 5, 7, 9] },
    { cls: 'bottom', value: 2, pips: [1, 9] },
  ];

  faces.forEach((f) => {
    const face = document.createElement('div');
    face.className = `face face--${f.cls}`;
    const grid = document.createElement('div');
    grid.className = 'pips';
    for (let i = 1; i <= 9; i++) {
      const cell = document.createElement('div');
      if (f.pips.includes(i)) {
        const pip = document.createElement('div');
        pip.className = 'pip';
        cell.appendChild(pip);
      }
      grid.appendChild(cell);
    }
    face.appendChild(grid);
    die.appendChild(face);
  });

  scene.appendChild(die);
  return { scene, die, shadow, x: 0, y: 0, rotX: 0, rotY: 0, rotZ: 0, value: 1 };
}

// ===== 값 → 정면(위)을 향하는 정확한 회전각 =====
function targetAnglesForValue(value) {
  switch (value) {
    case 1: return { x: 0, y: 0 };
    case 2: return { x: 90, y: 0 };
    case 3: return { x: 0, y: -90 };
    case 4: return { x: 0, y: 90 };
    case 5: return { x: -90, y: 0 };
    case 6: return { x: 0, y: 180 };
    default: return { x: 0, y: 0 };
  }
}

// ===== 겹치지 않는 자연스러운 착지 좌표 생성 =====
function generateLandingSpots(count, areaW, areaH, dieSize) {
  const padX = Math.max(24, dieSize * 0.55);
  const padTop = 52;
  const padBottom = 24;
  const minDist = dieSize * 1.28;
  const spots = [];

  for (let i = 0; i < count; i++) {
    let best = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const x = padX + Math.random() * Math.max(20, areaW - padX * 2 - dieSize);
      const y = padTop + Math.random() * Math.max(20, areaH - padTop - padBottom - dieSize);
      const overlaps = spots.some((s) => Math.hypot(s.x - x, s.y - y) < minDist);
      if (!overlaps) {
        best = { x, y };
        break;
      }
    }
    // Fallback: evenly spaced row if stage is very small
    if (!best) {
      const spacing = Math.min(dieSize * 1.25, (areaW - 24) / count);
      const startX = (areaW - spacing * (count - 1) - dieSize) / 2;
      best = {
        x: Math.max(12, startX + i * spacing),
        y: Math.max(padTop, (areaH - dieSize) / 2 + (Math.random() * 24 - 12)),
      };
    }
    spots.push(best);
  }
  return spots;
}

function getDieSize() {
  return window.innerWidth <= 520 ? 62 : 76;
}

function applyDieTransform(d, x, y, height, rotX, rotY, rotZ) {
  const scale = 1 + height * 0.0042; // 높이 뜰수록 카메라에 가까워져 커 보임
  d.scene.style.transform = `translate3d(${x.toFixed(1)}px, ${(y - height * 0.65).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
  d.die.style.transform = `rotateZ(${rotZ.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg)`;

  // 그림자: 높이 뜰수록 멀어지고 흐려지며 작아짐
  const shadowScale = Math.max(0.68, 1 - height * 0.0028);
  const shadowOpacity = Math.max(0.14, 0.55 - height * 0.0038);
  const shadowOffsetX = 4 + height * 0.22;
  const shadowOffsetY = 8 + height * 0.3;
  d.shadow.style.transform = `translate3d(${(x + shadowOffsetX).toFixed(1)}px, ${(y + shadowOffsetY).toFixed(1)}px, 0) scale(${shadowScale.toFixed(3)})`;
  d.shadow.style.opacity = shadowOpacity.toFixed(2);
}

// ===== 물리 기반 바운스 높이 곡선 (던짐 → 1차 통 → 2차 통 → 3차 톡 → 또르르) =====
function bounceHeight(t, maxH) {
  if (t < 0.36) {
    // 공중에서 포물선으로 날아와 첫 착지
    const p = t / 0.36;
    return maxH * (1 - (p * 1.15 - 0.15) ** 2);
  }
  if (t < 0.58) {
    // 1차 바운스
    const p = (t - 0.36) / 0.22;
    return maxH * 0.42 * Math.sin(p * Math.PI);
  }
  if (t < 0.74) {
    // 2차 바운스
    const p = (t - 0.58) / 0.16;
    return maxH * 0.16 * Math.sin(p * Math.PI);
  }
  if (t < 0.84) {
    // 3차 미세 톡
    const p = (t - 0.74) / 0.10;
    return maxH * 0.045 * Math.sin(p * Math.PI);
  }
  // 마지막 16%: 바닥에 붙어서 또르르 감속 후 정지
  return 0;
}

// ===== 부드러운 감속 곡선 (처음엔 빠르고 끝에는 또르르르 천천히 멈춤) =====
function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 4.2);
}

// ===== 단일 주사위 던지기 (60fps rAF 연속 모션, 끊김 0%) =====
function throwOne(d, targetSpot, throwFromLeft, delayMs) {
  return new Promise((resolve) => {
    const areaW = diceArea.clientWidth || 340;
    const areaH = diceArea.clientHeight || 300;
    const dieSize = getDieSize();

    // 결과값 결정
    const value = 1 + Math.floor(Math.random() * 6);
    const base = targetAnglesForValue(value);

    // 손으로 뿌리는 시작점 (스테이지 좌하단 또는 우하단 가장자리 바깥쪽)
    const startX = throwFromLeft
      ? -dieSize * 0.6 + Math.random() * 40
      : areaW - dieSize * 0.4 - Math.random() * 40;
    const startY = areaH * (0.65 + Math.random() * 0.35);

    // 시작 회전각 & 목표 회전각 (3~5바퀴 자연스럽게 굴러 정확히 목표 면에 안착)
    const startRotX = Math.random() * 360;
    const startRotY = Math.random() * 360;
    const startRotZ = Math.random() * 360;

    const spinsX = (3 + Math.floor(Math.random() * 2)) * 360 * (Math.random() < 0.5 ? 1 : -1);
    const spinsY = (3 + Math.floor(Math.random() * 2)) * 360 * (throwFromLeft ? 1 : -1);
    const endRotZ = Math.random() * 44 - 22; // 바닥에 자연스럽게 비스듬히 멈춘 각도
    const totalRotZ = endRotZ + (Math.random() < 0.5 ? 360 : -360);

    const endRotX = base.x + spinsX;
    const endRotY = base.y + spinsY;

    const duration = 1250 + Math.random() * 420; // 1.25 ~ 1.67초
    const maxH = 85 + Math.random() * 45;

    // 바운스 시점 효과음 예약
    let hit1 = false;
    let hit2 = false;
    let hit3 = false;

    const startTime = performance.now() + delayMs;

    function frame(now) {
      if (now < startTime) {
        requestAnimationFrame(frame);
        return;
      }

      const rawT = Math.min(1, (now - startTime) / duration);

      // 바운스 착지 타이밍에 탁·톡·톡 사운드
      if (!hit1 && rawT >= 0.36) {
        hit1 = true;
        playClack(0.28, 1.0);
      }
      if (!hit2 && rawT >= 0.58) {
        hit2 = true;
        playClack(0.16, 1.25);
      }
      if (!hit3 && rawT >= 0.74) {
        hit3 = true;
        playClack(0.08, 1.45);
      }

      // 위치 이동: 초반엔 빠르게 날아가고 후반에 또르르 미끄러지며 정지
      const posEase = easeOutQuint(rawT);
      const x = startX + (targetSpot.x - startX) * posEase;
      const y = startY + (targetSpot.y - startY) * posEase;

      // 높이 바운스
      const h = Math.max(0, bounceHeight(rawT, maxH));

      // 3D 회전: 끝까지 부드럽게 감속하여 목표 면에 오차 0도로 안착 + 마지막 미세 흔들림
      const rotEase = 1 - Math.pow(1 - rawT, 3.6);
      let rotX = startRotX + (endRotX - startRotX) * rotEase;
      let rotY = startRotY + (endRotY - startRotY) * rotEase;
      let rotZ = startRotZ + (totalRotZ - startRotZ) * rotEase;

      // 마지막 15% 구간: 주사위가 멈추며 살짝 까딱거리는 물리적 여운
      if (rawT > 0.85 && rawT < 1) {
        const settleP = (rawT - 0.85) / 0.15;
        const wobble = Math.sin(settleP * Math.PI * 2) * (1 - settleP) * 4.5;
        rotX += wobble;
        rotY -= wobble * 0.6;
      }

      applyDieTransform(d, x, y, h, rotX, rotY, rotZ);

      if (rawT < 1) {
        requestAnimationFrame(frame);
      } else {
        d.x = targetSpot.x;
        d.y = targetSpot.y;
        d.rotX = base.x;
        d.rotY = base.y;
        d.rotZ = endRotZ;
        d.value = value;
        applyDieTransform(d, d.x, d.y, 0, base.x, base.y, endRotZ);
        resolve(value);
      }
    }

    requestAnimationFrame(frame);
  });
}

// ===== UI 구성 =====
function mountDice(n) {
  diceArea.innerHTML = '';
  dice = [];

  const areaW = diceArea.clientWidth || 340;
  const areaH = diceArea.clientHeight || 300;
  const dieSize = getDieSize();
  const spots = generateLandingSpots(n, areaW, areaH, dieSize);

  for (let i = 0; i < n; i++) {
    const d = createDie();
    d.x = spots[i].x;
    d.y = spots[i].y;
    d.value = 1 + (i % 6);
    const base = targetAnglesForValue(d.value);
    d.rotX = base.x;
    d.rotY = base.y;
    d.rotZ = (Math.random() * 24 - 12);

    diceArea.appendChild(d.shadow);
    diceArea.appendChild(d.scene);
    applyDieTransform(d, d.x, d.y, 0, d.rotX, d.rotY, d.rotZ);
    dice.push(d);
  }
}

function dieChar(v) {
  return ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][v - 1] || '?';
}

function renderResult(values) {
  if (!values || !values.length) {
    resultLine.textContent = '-';
    sumBig.textContent = '—';
    return;
  }
  resultLine.textContent = values.map(dieChar).join(' + ');
  sumBig.textContent = `${values.reduce((a, b) => a + b, 0)}`;
}

function pushHistory(values) {
  const sum = values.reduce((a, b) => a + b, 0);
  history.unshift({ values, sum, at: new Date() });
  if (history.length > 10) history.pop();
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = '';
  history.forEach((h) => {
    const li = document.createElement('li');
    const t = h.at.toLocaleTimeString();
    li.textContent = `[${t}] ${h.values.map(dieChar).join(' + ')} = ${h.sum}`;
    historyList.appendChild(li);
  });
}

// 전체 던지기
async function rollAll() {
  if (isRolling || !dice.length) return;
  isRolling = true;
  rollBtn.disabled = true;

  const areaW = diceArea.clientWidth || 340;
  const areaH = diceArea.clientHeight || 300;
  const dieSize = getDieSize();
  const spots = generateLandingSpots(dice.length, areaW, areaH, dieSize);
  const throwFromLeft = Math.random() < 0.5;

  const results = await Promise.all(
    dice.map((d, idx) => throwOne(d, spots[idx], throwFromLeft, idx * 55 + Math.random() * 35))
  );

  renderResult(results);
  pushHistory(results);
  isRolling = false;
  rollBtn.disabled = false;
}

function clearResults() {
  history = [];
  renderHistory();
  renderResult([]);
}

// ===== 이벤트 =====
['click', 'mousedown', 'touchstart'].forEach((type) => {
  stageControls.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
});
diceCountEl.addEventListener('click', (e) => e.stopPropagation());
rollBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  rollAll();
});
clearBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  clearResults();
});
soundBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  soundEnabled = !soundEnabled;
  soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  soundBtn.setAttribute('aria-pressed', String(soundEnabled));
  if (window.Dozinavi) {
    window.Dozinavi.showToast(soundEnabled ? '주사위 효과음 켜짐' : '주사위 효과음 꺼짐');
  }
});

diceCountEl.addEventListener('change', () => {
  if (isRolling) return;
  mountDice(parseInt(diceCountEl.value, 10));
  renderResult([]);
});

stage.addEventListener('click', () => rollAll());
stage.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    rollAll();
  }
});

// 리사이즈 시 스테이지 밖으로 나가지 않게 재배치
window.addEventListener('resize', () => {
  if (!isRolling && dice.length) {
    mountDice(dice.length);
  }
});

// 초기 로딩
function initDice() {
  mountDice(parseInt(diceCountEl.value, 10));
  renderResult([]);
}
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initDice);
} else {
  initDice();
}
