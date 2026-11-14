// Golden Lotto Premium PRO - Statistical & Monte Carlo Engine

const BASELINE_RECENT_DRAWS = [
  { draw_no: 1249, date: '2026-11-07', numbers: [2, 11, 16, 25, 34, 35], bonus_no: 14, prize1: 2025045509, winners1: 14 },
  { draw_no: 1248, date: '2026-10-31', numbers: [3, 12, 18, 27, 33, 41], bonus_no: 9, prize1: 2150430000, winners1: 12 },
  { draw_no: 1247, date: '2026-10-24', numbers: [5, 14, 21, 28, 36, 44], bonus_no: 17, prize1: 1980000000, winners1: 15 },
  { draw_no: 1246, date: '2026-10-17', numbers: [1, 8, 19, 24, 32, 42], bonus_no: 30, prize1: 2340000000, winners1: 11 },
  { draw_no: 1245, date: '2026-10-10', numbers: [6, 13, 20, 29, 35, 43], bonus_no: 4, prize1: 1890000000, winners1: 16 },
  { draw_no: 1244, date: '2026-10-03', numbers: [4, 11, 15, 26, 38, 45], bonus_no: 22, prize1: 2410000000, winners1: 11 },
  { draw_no: 1243, date: '2026-09-26', numbers: [7, 16, 23, 31, 34, 40], bonus_no: 12, prize1: 2050000000, winners1: 13 },
  { draw_no: 1242, date: '2026-09-19', numbers: [2, 9, 18, 25, 33, 39], bonus_no: 41, prize1: 1950000000, winners1: 14 },
  { draw_no: 1241, date: '2026-09-12', numbers: [5, 12, 17, 24, 35, 42], bonus_no: 8, prize1: 2210000000, winners1: 12 },
  { draw_no: 1240, date: '2026-09-05', numbers: [1, 10, 21, 27, 36, 44], bonus_no: 19, prize1: 2100000000, winners1: 13 },
  { draw_no: 1239, date: '2026-08-29', numbers: [3, 14, 20, 28, 32, 41], bonus_no: 25, prize1: 1880000000, winners1: 15 },
  { draw_no: 1238, date: '2026-08-22', numbers: [6, 11, 16, 23, 34, 43], bonus_no: 7, prize1: 2300000000, winners1: 12 },
  { draw_no: 1237, date: '2026-08-15', numbers: [4, 9, 19, 25, 37, 45], bonus_no: 15, prize1: 2010000000, winners1: 14 },
  { draw_no: 1236, date: '2026-08-08', numbers: [2, 13, 18, 26, 31, 40], bonus_no: 33, prize1: 2150000000, winners1: 13 },
  { draw_no: 1235, date: '2026-08-01', numbers: [8, 14, 21, 29, 35, 42], bonus_no: 11, prize1: 1990000000, winners1: 14 }
];

const PRIME_SET = new Set([2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43]);

function getBallColorClass(num) {
  if (num <= 10) return 'ball-1-10';
  if (num <= 20) return 'ball-11-20';
  if (num <= 30) return 'ball-21-30';
  if (num <= 40) return 'ball-31-40';
  return 'ball-41-45';
}

function getTextColorClass(num) {
  if (num <= 10) return 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10';
  if (num <= 20) return 'text-sky-400 border-sky-500/40 bg-sky-500/10';
  if (num <= 30) return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
  if (num <= 40) return 'text-slate-300 border-slate-500/40 bg-slate-500/10';
  return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
}

function initApp() {
  const state = {
    strategy: 'golden', // 'golden' | 'trend' | 'cold' | 'pure'
    gameCount: 1,       // 1 | 5
    brushMode: 'include', // 'include' | 'exclude'
    showGridBadges: true,
    includedNumbers: new Set(),
    excludedNumbers: new Set(),
    filters: {
      sum: true,         // 100 ~ 175
      ac: true,          // AC >= 7
      oddEven: true,     // 2:4 ~ 4:2
      lowHigh: true,     // 2:4 ~ 4:2
      consecutive: true, // No 3+ consecutive & max 2 same last digit
      pastDup: true      // No 4+ in same 10s section & no past 1st prize match
    },
    draws: [],
    pastWinningKeySet: new Set(),
    stats: {
      latestDraw: BASELINE_RECENT_DRAWS[0],
      hotNumbers: [2, 11, 16, 25, 34, 35, 14, 18, 21, 42],
      coldNumbers: [10, 22, 30, 38, 39, 44],
      carryNumbers: [2, 11, 16, 25, 34, 35],
      neighborNumbers: [1, 3, 10, 12, 15, 17, 24, 26, 33, 36],
      allTimeFreq: {}
    },
    lastGeneratedSets: [],
    history: [],
    historyTab: 'all' // 'all' | 'fav'
  };

  // Cache DOM Elements
  const els = {
    syncBadge: document.getElementById('sync-status-badge'),
    syncText: document.getElementById('sync-status-text'),
    latestTitle: document.getElementById('latest-draw-title'),
    latestMeta: document.getElementById('latest-draw-meta'),
    latestBalls: document.getElementById('latest-balls-container'),
    toggleStatsDrawer: document.getElementById('toggle-stats-drawer'),
    toggleStatsDrawerPc: document.getElementById('toggle-stats-drawer-pc'),
    statsDrawer: document.getElementById('stats-drawer'),
    statHot: document.getElementById('stat-hot-numbers'),
    statCold: document.getElementById('stat-cold-numbers'),
    statCarry: document.getElementById('stat-carry-numbers'),

    strategyTabs: document.getElementById('strategy-tabs'),
    countTabs: document.getElementById('count-tabs'),
    activeFilterPills: document.getElementById('active-filter-pills'),

    machineStage: document.getElementById('machine-stage'),
    resultContainer: document.getElementById('result-container'),
    analysisReport: document.getElementById('analysis-report'),
    loadingSpinner: document.getElementById('loading-spinner'),
    simStatusMsg: document.getElementById('sim-status-msg'),

    generateBtn: document.getElementById('generate-btn'),
    generateBtnText: document.getElementById('generate-btn-text'),
    openSlipBtn: document.getElementById('open-slip-btn'),
    setResultContainer: document.getElementById('set-result-container'),

    // Filters
    applyGoldenAll: document.getElementById('apply-golden-all'),
    chkSum: document.getElementById('chk-sum'),
    chkAc: document.getElementById('chk-ac'),
    chkOddEven: document.getElementById('chk-oddeven'),
    chkLowHigh: document.getElementById('chk-lowhigh'),
    chkConsecutive: document.getElementById('chk-consecutive'),
    chkPastDup: document.getElementById('chk-pastdup'),

    // Selector Grid
    brushInclude: document.getElementById('brush-include'),
    brushExclude: document.getElementById('brush-exclude'),
    countInclude: document.getElementById('count-include'),
    countExclude: document.getElementById('count-exclude'),
    resetSelector: document.getElementById('reset-selector'),
    btnToggleBadges: document.getElementById('btn-toggle-badges'),
    numberGrid: document.getElementById('number-grid'),

    // History
    tabHistoryAll: document.getElementById('tab-history-all'),
    tabHistoryFav: document.getElementById('tab-history-fav'),
    historyCount: document.getElementById('history-count'),
    favCount: document.getElementById('fav-count'),
    clearHistoryBtn: document.getElementById('clear-history'),
    historyList: document.getElementById('history-list'),

    // Paper Slip Modal
    slipModal: document.getElementById('slip-modal'),
    closeSlipModal: document.getElementById('close-slip-modal'),
    closeSlipModalBottom: document.getElementById('close-slip-modal-bottom'),
    slipGamesContainer: document.getElementById('slip-games-container'),
    copyAllSlipBtn: document.getElementById('copy-all-slip-btn'),

    // Toast
    toast: document.getElementById('toast'),
    toastMsg: document.getElementById('toast-msg')
  };

  // =========================================================================
  // 1. HISTORICAL DATA AUTO-SYNC ENGINE (Zero API Key, Auto Weekly Updates)
  // =========================================================================
  async function syncHistoricalData() {
    // Initialize with baseline first so UI is immediately responsive
    processDrawsData(BASELINE_RECENT_DRAWS, false);

    try {
      // Load cached draws from localStorage if available
      const cachedRaw = localStorage.getItem('lotto_pro_draws_cache_v1');
      let cachedDraws = null;
      if (cachedRaw) {
        cachedDraws = JSON.parse(cachedRaw);
        if (Array.isArray(cachedDraws) && cachedDraws.length > 0) {
          processDrawsData(cachedDraws, true);
        }
      }

      // Fetch latest draw info from CORS-enabled public Korean Lotto dataset
      const latestRes = await fetch('https://smok95.github.io/lotto/results/latest.json', { cache: 'no-store' });
      if (!latestRes.ok) throw new Error('Latest fetch failed');
      const latestJson = await latestRes.json();

      const cachedMaxDraw = cachedDraws && cachedDraws.length ? cachedDraws[cachedDraws.length - 1].draw_no : 0;

      if (!cachedDraws || cachedDraws.length < 1000 || latestJson.draw_no > cachedMaxDraw) {
        // Fetch full historical dataset (1st draw ~ latest draw)
        const allRes = await fetch('https://smok95.github.io/lotto/results/all.json');
        if (allRes.ok) {
          const allJson = await allRes.json();
          const compactDraws = allJson.map(d => ({
            draw_no: d.draw_no,
            date: (d.date || '').slice(0, 10),
            numbers: d.numbers,
            bonus_no: d.bonus_no,
            prize1: d.divisions && d.divisions[0] ? d.divisions[0].prize : 0,
            winners1: d.divisions && d.divisions[0] ? d.divisions[0].winners : 0
          }));
          try {
            localStorage.setItem('lotto_pro_draws_cache_v1', JSON.stringify(compactDraws));
          } catch (storageErr) {
            // If storage quota exceeded, keep in memory
          }
          processDrawsData(compactDraws, true);
        }
      }
    } catch (err) {
      // Fallback: keep baseline or cached data smoothly
      if (els.syncText) {
        els.syncText.textContent = `내장 통계 데이터 활성화 (제${state.stats.latestDraw.draw_no}회 기준)`;
      }
    }
  }

  function processDrawsData(drawsArray, isFullSync) {
    if (!Array.isArray(drawsArray) || drawsArray.length === 0) return;

    // Sort ascending by draw_no
    const sorted = [...drawsArray].sort((a, b) => a.draw_no - b.draw_no);
    state.draws = sorted;

    // Build O(1) lookup set for all historical 1st-prize combinations
    state.pastWinningKeySet.clear();
    const allTimeFreq = {};
    for (let i = 1; i <= 45; i++) allTimeFreq[i] = 0;

    sorted.forEach(d => {
      const nums = [...d.numbers].sort((a, b) => a - b);
      state.pastWinningKeySet.add(nums.join(','));
      nums.forEach(n => { allTimeFreq[n] = (allTimeFreq[n] || 0) + 1; });
    });

    const latest = sorted[sorted.length - 1];
    state.stats.latestDraw = latest;
    state.stats.allTimeFreq = allTimeFreq;

    // Carryover numbers (from latest draw)
    const carry = [...latest.numbers].sort((a, b) => a - b);
    state.stats.carryNumbers = carry;

    // Neighbor numbers (±1 of latest draw, excluding carry numbers themselves)
    const neighborSet = new Set();
    carry.forEach(n => {
      if (n - 1 >= 1 && !carry.includes(n - 1)) neighborSet.add(n - 1);
      if (n + 1 <= 45 && !carry.includes(n + 1)) neighborSet.add(n + 1);
    });
    state.stats.neighborNumbers = Array.from(neighborSet).sort((a, b) => a - b);

    // Recent 15 draws for Hot numbers
    const recent15 = sorted.slice(-15);
    const freq15 = {};
    for (let i = 1; i <= 45; i++) freq15[i] = 0;
    recent15.forEach(d => {
      d.numbers.forEach(n => { freq15[n] = (freq15[n] || 0) + 1; });
    });

    const hotSorted = Object.keys(freq15)
      .map(n => ({ num: parseInt(n, 10), count: freq15[n] }))
      .filter(item => item.count >= 2)
      .sort((a, b) => b.count - a.count || a.num - b.num);
    state.stats.hotNumbers = hotSorted.slice(0, 10).map(x => x.num);

    // Recent 10 draws for Cold (unseen) numbers
    const recent10 = sorted.slice(-10);
    const seen10 = new Set();
    recent10.forEach(d => d.numbers.forEach(n => seen10.add(n)));
    const cold = [];
    for (let i = 1; i <= 45; i++) {
      if (!seen10.has(i)) cold.push(i);
    }
    state.stats.coldNumbers = cold;

    // Update Top UI Banner & Grid Badges
    renderLatestBanner(isFullSync, sorted.length);
    renderNumberGrid();
  }

  function renderLatestBanner(isFullSync, totalCount) {
    const latest = state.stats.latestDraw;
    if (!latest) return;

    if (els.syncText) {
      els.syncText.textContent = isFullSync
        ? `1~${latest.draw_no}회 역대 당첨데이터 실시간 연동 완료`
        : `최신 제${latest.draw_no}회 통계 데이터 연동`;
    }

    if (els.latestTitle) {
      els.latestTitle.textContent = `제 ${latest.draw_no}회 당첨번호`;
    }

    if (els.latestMeta) {
      const prizeText = latest.prize1
        ? `1등 ${(latest.prize1 / 100000000).toFixed(1)}억원 (${latest.winners1 || '-'}명)`
        : '';
      els.latestMeta.textContent = `${latest.date} 추첨 ${prizeText ? '· ' + prizeText : ''} · 총 ${totalCount}회차 분석 반영`;
    }

    if (els.latestBalls) {
      const mainBalls = latest.numbers.map(n =>
        `<span class="lotto-ball-static ${getBallColorClass(n)} w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm">${n}</span>`
      ).join('');
      const bonusBall = latest.bonus_no
        ? `<span class="text-slate-500 font-bold mx-0.5 text-sm">+</span>
           <span class="lotto-ball-static ${getBallColorClass(latest.bonus_no)} w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm opacity-90" title="보너스 번호">${latest.bonus_no}</span>`
        : '';
      els.latestBalls.innerHTML = mainBalls + bonusBall;
    }

    // Populate Drawer Insights
    if (els.statHot) {
      els.statHot.innerHTML = state.stats.hotNumbers.slice(0, 8).map(n =>
        `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${getTextColorClass(n)}">${n}번</span>`
      ).join('');
    }
    if (els.statCold) {
      els.statCold.innerHTML = state.stats.coldNumbers.slice(0, 10).map(n =>
        `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${getTextColorClass(n)}">${n}번</span>`
      ).join('');
    }
    if (els.statCarry) {
      const carryHtml = state.stats.carryNumbers.map(n =>
        `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold border border-emerald-500/40 bg-emerald-500/10 text-emerald-300" title="직전 당첨(이월수)">이월 ${n}</span>`
      ).join('');
      const neighborHtml = state.stats.neighborNumbers.slice(0, 5).map(n =>
        `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold border border-amber-500/40 bg-amber-500/10 text-amber-300" title="이웃수(±1)">이웃 ${n}</span>`
      ).join('');
      els.statCarry.innerHTML = carryHtml + neighborHtml;
    }
  }

  // =========================================================================
  // 2. MATHEMATICAL & STATISTICAL COMBINATION ANALYZER
  // =========================================================================
  function analyzeCombination(nums) {
    const sorted = [...nums].sort((a, b) => a - b);
    const sum = sorted.reduce((acc, v) => acc + v, 0);

    // Odd / Even
    const oddCount = sorted.filter(n => n % 2 !== 0).length;
    const evenCount = 6 - oddCount;

    // Low (1~22) / High (23~45)
    const lowCount = sorted.filter(n => n <= 22).length;
    const highCount = 6 - lowCount;

    // AC Value (Arithmetic Complexity)
    const diffs = new Set();
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        diffs.add(sorted[j] - sorted[i]);
      }
    }
    const ac = diffs.size - 5; // Ranges from 0 to 10

    // Last digits (끝수)
    const endDigits = sorted.map(n => n % 10);
    const endDigitSum = endDigits.reduce((a, b) => a + b, 0);
    const endFreq = {};
    let maxSameEndDigit = 0;
    endDigits.forEach(d => {
      endFreq[d] = (endFreq[d] || 0) + 1;
      if (endFreq[d] > maxSameEndDigit) maxSameEndDigit = endFreq[d];
    });

    // Consecutive run length
    let maxConsecutive = 1;
    let currentRun = 1;
    let consecutivePairs = 0;
    for (let i = 1; i < 6; i++) {
      if (sorted[i] === sorted[i - 1] + 1) {
        currentRun++;
        consecutivePairs++;
        if (currentRun > maxConsecutive) maxConsecutive = currentRun;
      } else {
        currentRun = 1;
      }
    }

    // 10s Section concentration
    const sections = [0, 0, 0, 0, 0];
    sorted.forEach(n => {
      const idx = Math.min(4, Math.floor((n - 1) / 10));
      sections[idx]++;
    });
    const maxSectionCount = Math.max(...sections);

    // Primes count
    const primeCount = sorted.filter(n => PRIME_SET.has(n)).length;

    // Past 1st prize exact match check
    const key = sorted.join(',');
    const isPastFirstPrize = state.pastWinningKeySet.has(key);

    // Check historical 2nd / 3rd prize matches across synced draws
    let past2ndCount = 0;
    let past3rdCount = 0;
    if (state.draws.length > 0) {
      for (let i = 0; i < state.draws.length; i++) {
        const d = state.draws[i];
        let match = 0;
        for (let k = 0; k < 6; k++) {
          if (d.numbers.includes(sorted[k])) match++;
        }
        if (match === 5) {
          if (sorted.includes(d.bonus_no)) past2ndCount++;
          else past3rdCount++;
        }
      }
    }

    // Calculate Statistical Fitness Score (0 ~ 100)
    let score = 100;

    // 1. Sum evaluation (Optimal core: 115~160, Acceptable: 100~175)
    if (sum < 100 || sum > 175) score -= 22;
    else if (sum < 112 || sum > 164) score -= 5;

    // 2. AC evaluation (Optimal: 8~10, Good: 7)
    if (ac < 7) score -= (7 - ac) * 10;
    else if (ac === 7) score -= 3;

    // 3. Odd/Even balance (Optimal: 3:3 or 2:4/4:2)
    if (oddCount === 0 || oddCount === 6) score -= 20;
    else if (oddCount === 1 || oddCount === 5) score -= 10;
    else if (oddCount !== 3) score -= 2;

    // 4. Low/High balance (Optimal: 3:3 or 2:4/4:2)
    if (lowCount === 0 || lowCount === 6) score -= 20;
    else if (lowCount === 1 || lowCount === 5) score -= 10;
    else if (lowCount !== 3) score -= 2;

    // 5. Consecutive & End Digits
    if (maxConsecutive >= 3) score -= 18;
    if (maxSameEndDigit >= 3) score -= 14;
    if (endDigitSum < 14 || endDigitSum > 38) score -= 6;

    // 6. Section concentration & Past 1st duplicate
    if (maxSectionCount >= 4) score -= 15;
    if (isPastFirstPrize) score -= 30;
    if (primeCount === 0 || primeCount >= 5) score -= 5;

    score = Math.max(40, Math.min(99, score));

    let grade = 'B';
    let gradeColor = 'text-slate-300 bg-slate-700 border-slate-500';
    if (score >= 95) {
      grade = 'S+';
      gradeColor = 'text-amber-300 bg-amber-500/20 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.35)]';
    } else if (score >= 90) {
      grade = 'S';
      gradeColor = 'text-gold-400 bg-gold-500/20 border-gold-400';
    } else if (score >= 82) {
      grade = 'A+';
      gradeColor = 'text-emerald-400 bg-emerald-500/20 border-emerald-400';
    } else if (score >= 74) {
      grade = 'A';
      gradeColor = 'text-sky-400 bg-sky-500/20 border-sky-400';
    }

    return {
      nums: sorted,
      sum,
      ac,
      oddCount,
      evenCount,
      lowCount,
      highCount,
      endDigitSum,
      maxSameEndDigit,
      maxConsecutive,
      consecutivePairs,
      maxSectionCount,
      primeCount,
      isPastFirstPrize,
      past2ndCount,
      past3rdCount,
      score,
      grade,
      gradeColor
    };
  }

  function passesActiveFilters(analysis) {
    if (state.strategy === 'pure') return true;

    const f = state.filters;
    if (f.sum && (analysis.sum < 100 || analysis.sum > 175)) return false;
    if (f.ac && analysis.ac < 7) return false;
    if (f.oddEven && (analysis.oddCount < 2 || analysis.oddCount > 4)) return false;
    if (f.lowHigh && (analysis.lowCount < 2 || analysis.lowCount > 4)) return false;
    if (f.consecutive && (analysis.maxConsecutive >= 3 || analysis.maxSameEndDigit >= 3)) return false;
    if (f.pastDup && (analysis.maxSectionCount >= 4 || analysis.isPastFirstPrize)) return false;

    return true;
  }

  // =========================================================================
  // 3. MONTE CARLO WEIGHTED GENERATOR
  // =========================================================================
  function buildCandidatePool() {
    const fixed = Array.from(state.includedNumbers);
    const pool = [];
    for (let i = 1; i <= 45; i++) {
      if (!state.includedNumbers.has(i) && !state.excludedNumbers.has(i)) {
        pool.push(i);
      }
    }
    if (fixed.length + pool.length < 6) {
      throw new Error('선택 가능한 번호가 6개 미만입니다. 제외수를 줄여주세요.');
    }
    return { fixed, pool };
  }

  function getNumberWeight(num) {
    if (state.strategy === 'pure') return 1.0;

    let w = 1.0;
    const isHot = state.stats.hotNumbers.includes(num);
    const isCold = state.stats.coldNumbers.includes(num);
    const isCarry = state.stats.carryNumbers.includes(num);
    const isNeighbor = state.stats.neighborNumbers.includes(num);

    if (state.strategy === 'trend') {
      if (isHot) w += 1.4;
      if (isCarry) w += 1.2;
      if (isNeighbor) w += 0.9;
    } else if (state.strategy === 'cold') {
      if (isCold) w += 1.8;
      if (isNeighbor) w += 0.5;
    } else if (state.strategy === 'golden') {
      if (isHot) w += 0.35;
      if (isCarry || isNeighbor) w += 0.3;
      if (isCold) w += 0.25;
    }
    return w;
  }

  function sampleWeightedSix(fixed, pool) {
    const chosen = [...fixed];
    const available = [...pool];

    // Special injection for 'trend' or 'cold' strategies if user hasn't locked all slots
    if (chosen.length <= 4) {
      if (state.strategy === 'trend') {
        const trendPool = available.filter(n =>
          state.stats.carryNumbers.includes(n) || state.stats.neighborNumbers.includes(n)
        );
        if (trendPool.length > 0 && Math.random() < 0.8) {
          const pick = trendPool[Math.floor(Math.random() * trendPool.length)];
          chosen.push(pick);
          available.splice(available.indexOf(pick), 1);
        }
      } else if (state.strategy === 'cold') {
        const coldPool = available.filter(n => state.stats.coldNumbers.includes(n));
        if (coldPool.length > 0 && Math.random() < 0.85) {
          const pick = coldPool[Math.floor(Math.random() * coldPool.length)];
          chosen.push(pick);
          available.splice(available.indexOf(pick), 1);
        }
      }
    }

    while (chosen.length < 6) {
      const weights = available.map(n => getNumberWeight(n));
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      let r = Math.random() * totalWeight;
      let pickedIdx = 0;
      for (let i = 0; i < available.length; i++) {
        r -= weights[i];
        if (r <= 0) {
          pickedIdx = i;
          break;
        }
      }
      chosen.push(available.splice(pickedIdx, 1)[0]);
    }

    return chosen.sort((a, b) => a - b);
  }

  function generateOptimalSet(existingKeys = new Set()) {
    const { fixed, pool } = buildCandidatePool();

    const validCandidates = [];
    let bestFallback = null;

    // Run up to 3,500 Monte Carlo trials per game
    const maxTrials = state.strategy === 'pure' ? 50 : 3500;

    for (let i = 0; i < maxTrials; i++) {
      const candidateNums = sampleWeightedSix(fixed, pool);
      const key = candidateNums.join(',');
      if (existingKeys.has(key)) continue;

      const analysis = analyzeCombination(candidateNums);

      if (!bestFallback || analysis.score > bestFallback.score) {
        bestFallback = analysis;
      }

      if (passesActiveFilters(analysis)) {
        validCandidates.push(analysis);
        if (validCandidates.length >= 25) break;
      }
    }

    if (validCandidates.length > 0) {
      // Sort by score descending and pick randomly among top-tier candidates
      validCandidates.sort((a, b) => b.score - a.score);
      const topSlice = validCandidates.slice(0, Math.min(6, validCandidates.length));
      return topSlice[Math.floor(Math.random() * topSlice.length)];
    }

    // If user's fixed/excluded numbers made strict filters impossible, return best fallback with warning
    if (bestFallback) {
      bestFallback.relaxedWarning = true;
      return bestFallback;
    }

    throw new Error('조건에 맞는 번호를 추출할 수 없습니다.');
  }

  // =========================================================================
  // 4. UI RENDERING & INTERACTION
  // =========================================================================
  function renderActiveFilterPills() {
    if (!els.activeFilterPills) return;
    const pills = [];

    const stratLabels = {
      golden: '🏆 AI 황금 밸런스',
      trend: '🔥 핫·이월 트렌드',
      cold: '❄️ 미출현 반등',
      pure: '🎲 순수 랜덤'
    };
    pills.push(`<span class="px-2.5 py-0.5 rounded-full bg-gold-500/20 border border-gold-500/40 text-gold-400 font-bold">${stratLabels[state.strategy] || '커스텀'}</span>`);

    if (state.includedNumbers.size > 0) {
      pills.push(`<span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold">고정수 ${Array.from(state.includedNumbers).sort((a,b)=>a-b).join(', ')}</span>`);
    }
    if (state.excludedNumbers.size > 0) {
      pills.push(`<span class="px-2.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 font-bold">제외수 ${state.excludedNumbers.size}개 적용</span>`);
    }

    if (state.strategy !== 'pure') {
      if (state.filters.sum) pills.push(`<span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">총합 100~175</span>`);
      if (state.filters.ac) pills.push(`<span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">AC복잡도 ≥7</span>`);
      if (state.filters.oddEven) pills.push(`<span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">홀짝 2:4~4:2</span>`);
      if (state.filters.lowHigh) pills.push(`<span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">고저 2:4~4:2</span>`);
      if (state.filters.consecutive) pills.push(`<span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">3연번/3끝수 제외</span>`);
      if (state.filters.pastDup) pills.push(`<span class="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">역대1등 중복제외</span>`);
    }

    els.activeFilterPills.innerHTML = pills.join('');
  }

  function renderNumberGrid() {
    if (!els.numberGrid) return;
    els.numberGrid.innerHTML = '';

    for (let i = 1; i <= 45; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.num = i;

      const isIncluded = state.includedNumbers.has(i);
      const isExcluded = state.excludedNumbers.has(i);

      let cls = 'bg-slate-800/90 border-slate-700 text-slate-300 hover:border-gold-500 hover:text-white';
      if (isIncluded) {
        cls = 'bg-emerald-500/25 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.35)] scale-105 font-extrabold ring-1 ring-emerald-400';
      } else if (isExcluded) {
        cls = 'bg-rose-500/20 border-rose-500/80 text-rose-400 opacity-75 line-through font-extrabold';
      }

      btn.className = `num-btn aspect-square rounded-xl text-sm font-bold flex flex-col items-center justify-center border ${cls}`;

      // Optional Hot / Cold / Carryover mini indicator dots
      let dotsHtml = '';
      if (state.showGridBadges) {
        const dots = [];
        if (state.stats.carryNumbers.includes(i)) {
          dots.push('<span class="w-1.5 h-1.5 rounded-full bg-amber-400" title="직전 당첨(이월수)"></span>');
        }
        if (state.stats.hotNumbers.includes(i)) {
          dots.push('<span class="w-1.5 h-1.5 rounded-full bg-rose-500" title="최근 핫넘버"></span>');
        } else if (state.stats.coldNumbers.includes(i)) {
          dots.push('<span class="w-1.5 h-1.5 rounded-full bg-sky-400" title="10주 미출현 콜드넘버"></span>');
        }
        if (dots.length > 0) {
          dotsHtml = `<div class="flex items-center gap-0.5 mt-0.5">${dots.join('')}</div>`;
        }
      }

      btn.innerHTML = `<span>${i}</span>${dotsHtml}`;
      els.numberGrid.appendChild(btn);
    }

    if (els.countInclude) els.countInclude.textContent = state.includedNumbers.size;
    if (els.countExclude) els.countExclude.textContent = state.excludedNumbers.size;
    renderActiveFilterPills();
  }

  function handleNumberClick(num) {
    if (state.brushMode === 'include') {
      if (state.includedNumbers.has(num)) {
        state.includedNumbers.delete(num);
      } else {
        if (state.includedNumbers.size >= 5) {
          showToast('고정수는 최대 5개까지 선택할 수 있습니다.');
          return;
        }
        state.excludedNumbers.delete(num);
        state.includedNumbers.add(num);
      }
    } else {
      if (state.excludedNumbers.has(num)) {
        state.excludedNumbers.delete(num);
      } else {
        if (state.excludedNumbers.size >= 35) {
          showToast('제외수는 최대 35개까지만 선택 가능합니다.');
          return;
        }
        state.includedNumbers.delete(num);
        state.excludedNumbers.add(num);
      }
    }
    renderNumberGrid();
  }

  function setBrushMode(mode) {
    state.brushMode = mode;
    if (mode === 'include') {
      els.brushInclude.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 flex items-center gap-1';
      els.brushExclude.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-400 hover:text-white flex items-center gap-1';
    } else {
      els.brushExclude.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-rose-500/20 text-rose-400 border border-rose-500/50 flex items-center gap-1';
      els.brushInclude.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-400 hover:text-white flex items-center gap-1';
    }
  }

  function setStrategy(strat) {
    state.strategy = strat;
    const btns = els.strategyTabs.querySelectorAll('button');
    btns.forEach(b => {
      if (b.dataset.strategy === strat) {
        b.className = 'strategy-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-gold-500 text-white shadow';
      } else {
        b.className = 'strategy-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-400 hover:text-white';
      }
    });

    if (strat === 'pure') {
      syncCheckboxesFromState(false);
    } else {
      state.filters = { sum: true, ac: true, oddEven: true, lowHigh: true, consecutive: true, pastDup: true };
      syncCheckboxesFromState(true);
    }
    renderActiveFilterPills();
  }

  function syncCheckboxesFromState(enableAll) {
    if (typeof enableAll === 'boolean') {
      Object.keys(state.filters).forEach(k => { state.filters[k] = enableAll; });
    }
    if (els.chkSum) els.chkSum.checked = state.filters.sum;
    if (els.chkAc) els.chkAc.checked = state.filters.ac;
    if (els.chkOddEven) els.chkOddEven.checked = state.filters.oddEven;
    if (els.chkLowHigh) els.chkLowHigh.checked = state.filters.lowHigh;
    if (els.chkConsecutive) els.chkConsecutive.checked = state.filters.consecutive;
    if (els.chkPastDup) els.chkPastDup.checked = state.filters.pastDup;
  }

  function setGameCount(count) {
    state.gameCount = count;
    const btns = els.countTabs.querySelectorAll('button');
    btns.forEach(b => {
      if (parseInt(b.dataset.count, 10) === count) {
        b.className = 'count-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-slate-700 text-white shadow';
      } else {
        b.className = 'count-btn px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-400 hover:text-white';
      }
    });
    if (els.generateBtnText) {
      els.generateBtnText.textContent = count === 5 ? '5게임 풀세트 추출 (START)' : '황금 번호 추출 (START)';
    }
  }

  // =========================================================================
  // 5. GENERATOR EXECUTION & REPORT DISPLAY
  // =========================================================================
  async function runGenerator() {
    const btn = els.generateBtn;
    btn.disabled = true;
    btn.classList.add('opacity-50', 'grayscale', 'cursor-not-allowed');

    if (els.setResultContainer) {
      els.setResultContainer.classList.add('hidden');
      els.setResultContainer.innerHTML = '';
    }
    if (els.analysisReport) {
      els.analysisReport.classList.add('hidden');
      els.analysisReport.innerHTML = '';
    }
    if (els.openSlipBtn) {
      els.openSlipBtn.classList.add('hidden');
      els.openSlipBtn.classList.remove('inline-flex');
    }
    if (els.resultContainer) els.resultContainer.innerHTML = '';

    try {
      const generatedAnalyses = [];
      const usedKeys = new Set();

      for (let g = 0; g < state.gameCount; g++) {
        const analysis = generateOptimalSet(usedKeys);
        usedKeys.add(analysis.nums.join(','));
        generatedAnalyses.push(analysis);
      }

      state.lastGeneratedSets = generatedAnalyses;

      // Stage Shake + Dynamic Simulation Status Messages
      if (els.machineStage) els.machineStage.classList.add('animate-shake');
      if (els.loadingSpinner) els.loadingSpinner.classList.remove('hidden');

      const msgs = [
        `1~${state.stats.latestDraw.draw_no}회 역대 1등 당첨조합 중복 대조 중...`,
        'AC 산술 복잡도 및 정규분포 총합(100~175) 검증 중...',
        '몬테카를로 시뮬레이션 상위 1% 조합 확정!'
      ];
      for (let step = 0; step < msgs.length; step++) {
        if (els.simStatusMsg) els.simStatusMsg.textContent = msgs[step];
        await new Promise(r => setTimeout(r, 220));
      }

      if (els.machineStage) els.machineStage.classList.remove('animate-shake');
      if (els.loadingSpinner) els.loadingSpinner.classList.add('hidden');

      // Render Primary (1st) Set in Main Stage
      const primary = generatedAnalyses[0];
      for (let i = 0; i < primary.nums.length; i++) {
        createBall(primary.nums[i], i * 110);
      }

      await new Promise(r => setTimeout(r, primary.nums.length * 110 + 300));

      // Render Real-time Statistical Analysis Report Card
      renderAnalysisReport(primary);

      // Show Paper Slip Button
      if (els.openSlipBtn) {
        els.openSlipBtn.classList.remove('hidden');
        els.openSlipBtn.classList.add('inline-flex');
      }

      // If 5 games mode, render all 5 games below
      if (generatedAnalyses.length > 1 && els.setResultContainer) {
        renderFiveSets(generatedAnalyses);
      }

      // Save all generated sets to History
      generatedAnalyses.forEach(item => addToHistory(item));

      if (primary.relaxedWarning) {
        showToast('선택하신 고정/제외수 조건에 맞춰 일부 필터를 유연하게 적용했습니다.');
      }

    } catch (e) {
      showToast(e.message);
      if (els.resultContainer) {
        els.resultContainer.innerHTML = `<div class="text-rose-400 font-bold text-sm">${e.message}</div>`;
      }
    } finally {
      btn.disabled = false;
      btn.classList.remove('opacity-50', 'grayscale', 'cursor-not-allowed');
    }
  }

  function createBall(num, delay) {
    if (!els.resultContainer) return;
    const ball = document.createElement('div');
    const c = getBallColorClass(num);

    ball.className = `lotto-ball ${c} w-14 h-14 sm:w-20 sm:h-20 text-xl sm:text-3xl`;
    ball.textContent = num;
    ball.style.animation = `popIn 0.55s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards`;
    ball.style.animationDelay = `${delay}ms`;

    els.resultContainer.appendChild(ball);
  }

  function renderAnalysisReport(a) {
    if (!els.analysisReport) return;
    els.analysisReport.classList.remove('hidden');

    const sumOk = a.sum >= 100 && a.sum <= 175;
    const acOk = a.ac >= 7;
    const oddEvenOk = a.oddCount >= 2 && a.oddCount <= 4;
    const lowHighOk = a.lowCount >= 2 && a.lowCount <= 4;

    const pastHistoryText = a.isPastFirstPrize
      ? '<span class="text-rose-400 font-bold">과거 1등 출현 조합</span>'
      : `1등 중복 0건 (역대 2등 ${a.past2ndCount}회 · 3등 ${a.past3rdCount}회 당첨패턴)`;

    els.analysisReport.innerHTML = `
      <div class="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3.5 sm:p-4 shadow-xl">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800">
          <div class="flex items-center gap-2.5">
            <span class="px-2.5 py-1 rounded-lg text-xs sm:text-sm font-extrabold border ${a.gradeColor}">
              ${a.grade} 등급 (${a.score}점)
            </span>
            <span class="text-xs font-bold text-slate-200">AI 통계 적합도 분석 리포트</span>
          </div>
          <div class="text-[11px] text-slate-400">${pastHistoryText}</div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
          <div class="bg-slate-800/70 rounded-xl p-2 border border-slate-700/50">
            <div class="text-[10px] text-slate-400">총합 구간</div>
            <div class="text-xs sm:text-sm font-extrabold ${sumOk ? 'text-emerald-400' : 'text-amber-400'} mt-0.5">${a.sum}</div>
            <div class="text-[9px] text-slate-500">권장 100~175</div>
          </div>
          <div class="bg-slate-800/70 rounded-xl p-2 border border-slate-700/50">
            <div class="text-[10px] text-slate-400">AC 복잡도</div>
            <div class="text-xs sm:text-sm font-extrabold ${acOk ? 'text-emerald-400' : 'text-amber-400'} mt-0.5">${a.ac} / 10</div>
            <div class="text-[9px] text-slate-500">${acOk ? '규칙성 배제 우수' : '단순 간격'}</div>
          </div>
          <div class="bg-slate-800/70 rounded-xl p-2 border border-slate-700/50">
            <div class="text-[10px] text-slate-400">홀짝 비율</div>
            <div class="text-xs sm:text-sm font-extrabold ${oddEvenOk ? 'text-sky-400' : 'text-amber-400'} mt-0.5">${a.oddCount} : ${a.evenCount}</div>
            <div class="text-[9px] text-slate-500">${oddEvenOk ? '황금 균형' : '편중'}</div>
          </div>
          <div class="bg-slate-800/70 rounded-xl p-2 border border-slate-700/50">
            <div class="text-[10px] text-slate-400">고저 비율</div>
            <div class="text-xs sm:text-sm font-extrabold ${lowHighOk ? 'text-purple-400' : 'text-amber-400'} mt-0.5">${a.lowCount} : ${a.highCount}</div>
            <div class="text-[9px] text-slate-500">저(1-22):고(23-45)</div>
          </div>
          <div class="bg-slate-800/70 rounded-xl p-2 border border-slate-700/50">
            <div class="text-[10px] text-slate-400">끝수 합계</div>
            <div class="text-xs sm:text-sm font-extrabold text-slate-200 mt-0.5">${a.endDigitSum}</div>
            <div class="text-[9px] text-slate-500">동일끝수 최대 ${a.maxSameEndDigit}개</div>
          </div>
          <div class="bg-slate-800/70 rounded-xl p-2 border border-slate-700/50">
            <div class="text-[10px] text-slate-400">소수 · 연번</div>
            <div class="text-xs sm:text-sm font-extrabold text-gold-400 mt-0.5">소수 ${a.primeCount}개</div>
            <div class="text-[9px] text-slate-500">${a.consecutivePairs > 0 ? `연번 ${a.consecutivePairs}쌍` : '연번 없음'}</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFiveSets(analyses) {
    els.setResultContainer.classList.remove('hidden');
    const gameLabels = ['A', 'B', 'C', 'D', 'E'];

    const rowsHtml = analyses.map((a, idx) => {
      const ballsHtml = a.nums.map(n =>
        `<span class="lotto-ball-static ${getBallColorClass(n)} w-8 h-8 sm:w-9 sm:h-9 text-xs sm:text-sm">${n}</span>`
      ).join('');

      return `
        <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 hover:border-gold-500/40 transition-colors cursor-pointer group" data-set-idx="${idx}">
          <div class="flex items-center gap-2.5">
            <span class="w-6 h-6 rounded-lg bg-slate-700 text-gold-400 font-extrabold text-xs flex items-center justify-center">${gameLabels[idx]}</span>
            <div class="flex items-center gap-1.5">${ballsHtml}</div>
          </div>
          <div class="flex items-center gap-2 ml-auto">
            <span class="text-[11px] text-slate-400 hidden sm:inline">합 ${a.sum} · AC ${a.ac} · 홀짝 ${a.oddCount}:${a.evenCount}</span>
            <span class="px-2 py-0.5 rounded text-[11px] font-extrabold border ${a.gradeColor}">${a.grade} (${a.score})</span>
          </div>
        </div>
      `;
    }).join('');

    els.setResultContainer.innerHTML = `
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-extrabold text-gold-400 uppercase tracking-wider flex items-center gap-1.5">
          <span class="material-symbols-outlined text-base">layers</span>
          5게임 풀세트 시뮬레이션 결과 (클릭 시 상단 상세 리포트 전환)
        </span>
      </div>
      <div class="space-y-2">${rowsHtml}</div>
    `;

    // Clicking any of the 5 rows updates the top report card & balls
    els.setResultContainer.querySelectorAll('[data-set-idx]').forEach(row => {
      row.addEventListener('click', () => {
        const idx = parseInt(row.dataset.setIdx, 10);
        const target = analyses[idx];
        if (!target) return;
        els.resultContainer.innerHTML = '';
        target.nums.forEach((n, i) => createBall(n, i * 40));
        renderAnalysisReport(target);
      });
    });
  }

  // =========================================================================
  // 6. REAL LOTTO PAPER SLIP MODAL (오프라인 복권방 마킹 용지)
  // =========================================================================
  function openPaperSlipModal(setsToRender) {
    if (!els.slipModal || !els.slipGamesContainer) return;
    const sets = setsToRender && setsToRender.length > 0 ? setsToRender : state.lastGeneratedSets;
    if (!sets || sets.length === 0) {
      showToast('먼저 번호를 생성해주세요.');
      return;
    }

    const gameLabels = ['A', 'B', 'C', 'D', 'E'];
    let columnsHtml = '';

    for (let g = 0; g < 5; g++) {
      const setObj = sets[g];
      const numSet = setObj ? new Set(setObj.nums) : new Set();

      let cellsHtml = '';
      for (let n = 1; n <= 45; n++) {
        const marked = numSet.has(n) ? 'marked' : '';
        cellsHtml += `<div class="slip-cell ${marked}"><span>${n}</span></div>`;
      }

      columnsHtml += `
        <div class="lotto-slip-card rounded-xl overflow-hidden min-w-[140px] flex-1">
          <div class="lotto-slip-header px-3 py-1.5 flex items-center justify-between text-xs font-extrabold">
            <span>${gameLabels[g]} 게임</span>
            <span>${setObj ? `${setObj.grade} (${setObj.score}점)` : '미지정'}</span>
          </div>
          <div class="p-2 grid grid-cols-7 gap-1 bg-[#fffdf9]">
            ${cellsHtml}
          </div>
          <div class="px-2.5 py-1.5 bg-rose-50 border-t border-rose-200 text-[11px] font-bold text-rose-900 text-center">
            ${setObj ? setObj.nums.join(' · ') : '-'}
          </div>
        </div>
      `;
    }

    els.slipGamesContainer.innerHTML = `<div class="flex gap-3 min-w-[740px]">${columnsHtml}</div>`;
    els.slipModal.classList.remove('hidden');
    els.slipModal.classList.add('flex');
  }

  function closePaperSlipModal() {
    if (!els.slipModal) return;
    els.slipModal.classList.add('hidden');
    els.slipModal.classList.remove('flex');
  }

  // =========================================================================
  // 7. HISTORY & FAVORITES (BOOKMARK) MANAGEMENT
  // =========================================================================
  function addToHistory(analysis) {
    const item = {
      id: Date.now() + Math.random().toString(36).slice(2, 7),
      nums: analysis.nums,
      score: analysis.score,
      grade: analysis.grade,
      sum: analysis.sum,
      ac: analysis.ac,
      strategy: state.strategy,
      favorite: false,
      date: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false })
    };

    state.history.unshift(item);

    // Keep all favorites + up to 50 non-favorites
    const favs = state.history.filter(x => x.favorite);
    const nonFavs = state.history.filter(x => !x.favorite).slice(0, 50);
    state.history = [...state.history].filter(x => favs.includes(x) || nonFavs.includes(x));

    saveHistory();
    renderHistory();
  }

  function saveHistory() {
    try {
      localStorage.setItem('lotto_premium_history_v2', JSON.stringify(state.history));
    } catch (e) {}
  }

  function loadHistory() {
    try {
      const v2 = localStorage.getItem('lotto_premium_history_v2');
      if (v2) {
        state.history = JSON.parse(v2);
        return;
      }
      // Migrate legacy v1 history if present
      const v1 = localStorage.getItem('lotto_premium_history');
      if (v1) {
        const parsed = JSON.parse(v1);
        state.history = parsed.map(old => {
          const a = analyzeCombination(old.nums || [1, 2, 3, 4, 5, 6]);
          return {
            id: Math.random().toString(36).slice(2),
            nums: a.nums,
            score: a.score,
            grade: a.grade,
            sum: a.sum,
            ac: a.ac,
            strategy: old.mode || 'golden',
            favorite: false,
            date: old.date || ''
          };
        });
      }
    } catch (e) {
      state.history = [];
    }
  }

  function renderHistory() {
    if (!els.historyList) return;

    const favTotal = state.history.filter(h => h.favorite).length;
    if (els.historyCount) els.historyCount.textContent = state.history.length;
    if (els.favCount) els.favCount.textContent = favTotal;

    const filtered = state.historyTab === 'fav'
      ? state.history.filter(h => h.favorite)
      : state.history;

    if (filtered.length === 0) {
      els.historyList.innerHTML = `
        <div class="flex flex-col items-center justify-center h-full text-slate-500 gap-2 opacity-60 min-h-[200px]">
          <span class="material-symbols-outlined text-3xl">${state.historyTab === 'fav' ? 'star' : 'inbox'}</span>
          <span class="text-xs">${state.historyTab === 'fav' ? '보관함에 찜한 번호가 없습니다' : '저장된 추출 기록이 없습니다'}</span>
        </div>
      `;
      return;
    }

    els.historyList.innerHTML = '';
    filtered.forEach(item => {
      const div = document.createElement('div');
      div.className = `bg-slate-800/50 p-3 rounded-xl border ${item.favorite ? 'border-gold-500/50 bg-gold-500/5' : 'border-slate-700/50'} transition-all hover:border-slate-600`;

      const balls = item.nums.map(n =>
        `<span class="lotto-ball-static ${getBallColorClass(n)} w-7 h-7 text-xs">${n}</span>`
      ).join('');

      div.innerHTML = `
        <div class="flex justify-between items-center mb-2">
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-gold-500/20 text-gold-400 border border-gold-500/30">${item.grade || 'A'} (${item.score || 88}점)</span>
            <span class="text-[10px] text-slate-400">합 ${item.sum || '-'} · AC ${item.ac ?? '-'}</span>
          </div>
          <div class="flex items-center gap-1">
            <span class="text-[10px] text-slate-500 font-mono mr-1">${item.date}</span>
            <button type="button" class="fav-btn p-1 rounded hover:bg-slate-700 ${item.favorite ? 'text-gold-400' : 'text-slate-500 hover:text-gold-400'}" title="보관함 즐겨찾기">
              <span class="material-symbols-outlined text-sm">${item.favorite ? 'star' : 'star_outline'}</span>
            </button>
            <button type="button" class="slip-one-btn p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-rose-400" title="마킹 용지로 보기">
              <span class="material-symbols-outlined text-sm">receipt_long</span>
            </button>
            <button type="button" class="copy-btn p-1 rounded hover:bg-slate-700 text-slate-400 hover:text-white" title="번호 복사">
              <span class="material-symbols-outlined text-sm">content_copy</span>
            </button>
          </div>
        </div>
        <div class="flex justify-between gap-1 px-1">${balls}</div>
      `;

      div.querySelector('.fav-btn').addEventListener('click', () => {
        item.favorite = !item.favorite;
        saveHistory();
        renderHistory();
        showToast(item.favorite ? '⭐ 보관함에 저장되었습니다.' : '보관함에서 해제되었습니다.');
      });

      div.querySelector('.slip-one-btn').addEventListener('click', () => {
        openPaperSlipModal([analyzeCombination(item.nums)]);
      });

      div.querySelector('.copy-btn').addEventListener('click', () => {
        navigator.clipboard.writeText(item.nums.join(', '));
        showToast('클립보드에 복사되었습니다.');
      });

      els.historyList.appendChild(div);
    });
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toastMsg.textContent = msg;
    els.toast.classList.remove('opacity-0', 'translate-y-10', 'pointer-events-none');
    setTimeout(() => els.toast.classList.add('opacity-0', 'translate-y-10', 'pointer-events-none'), 2400);
  }

  // =========================================================================
  // 8. EVENT LISTENERS WIRING
  // =========================================================================
  // Stats Drawer Toggle
  [els.toggleStatsDrawer, els.toggleStatsDrawerPc].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        els.statsDrawer.classList.toggle('hidden');
      });
    }
  });

  // Quick Apply inside Trend Drawer
  document.querySelectorAll('[data-quick-apply]').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.quickApply;
      if (state.includedNumbers.size >= 5) {
        showToast('고정수가 이미 5개 선택되어 있습니다.');
        return;
      }
      let pool = [];
      if (type === 'hot') pool = state.stats.hotNumbers;
      else if (type === 'cold') pool = state.stats.coldNumbers;
      else if (type === 'carry') pool = state.stats.carryNumbers;

      const available = pool.filter(n => !state.includedNumbers.has(n) && !state.excludedNumbers.has(n));
      if (available.length === 0) {
        showToast('추가할 수 있는 후보 번호가 없습니다.');
        return;
      }
      const pick = available[Math.floor(Math.random() * available.length)];
      state.includedNumbers.add(pick);
      renderNumberGrid();
      showToast(`${pick}번이 고정수로 추가되었습니다.`);
    });
  });

  // Strategy Tabs
  if (els.strategyTabs) {
    els.strategyTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-strategy]');
      if (btn) setStrategy(btn.dataset.strategy);
    });
  }

  // Game Count Tabs
  if (els.countTabs) {
    els.countTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-count]');
      if (btn) setGameCount(parseInt(btn.dataset.count, 10));
    });
  }

  // Main Generate & Slip Buttons
  if (els.generateBtn) els.generateBtn.addEventListener('click', runGenerator);
  if (els.openSlipBtn) els.openSlipBtn.addEventListener('click', () => openPaperSlipModal(state.lastGeneratedSets));
  if (els.closeSlipModal) els.closeSlipModal.addEventListener('click', closePaperSlipModal);
  if (els.closeSlipModalBottom) els.closeSlipModalBottom.addEventListener('click', closePaperSlipModal);
  if (els.slipModal) {
    els.slipModal.addEventListener('click', (e) => {
      if (e.target === els.slipModal) closePaperSlipModal();
    });
  }
  if (els.copyAllSlipBtn) {
    els.copyAllSlipBtn.addEventListener('click', () => {
      if (!state.lastGeneratedSets || state.lastGeneratedSets.length === 0) return;
      const labels = ['A', 'B', 'C', 'D', 'E'];
      const text = state.lastGeneratedSets
        .map((s, i) => `${labels[i]}게임: ${s.nums.join(', ')} [${s.grade}등급]`)
        .join('\n');
      navigator.clipboard.writeText(text);
      showToast('전체 게임 번호가 복사되었습니다.');
    });
  }

  // Filter Checkboxes
  if (els.applyGoldenAll) {
    els.applyGoldenAll.addEventListener('click', () => {
      setStrategy('golden');
      showToast('6대 황금 통계 필터가 모두 활성화되었습니다.');
    });
  }

  const filterCheckboxMap = [
    [els.chkSum, 'sum'],
    [els.chkAc, 'ac'],
    [els.chkOddEven, 'oddEven'],
    [els.chkLowHigh, 'lowHigh'],
    [els.chkConsecutive, 'consecutive'],
    [els.chkPastDup, 'pastDup']
  ];
  filterCheckboxMap.forEach(([el, key]) => {
    if (el) {
      el.addEventListener('change', (e) => {
        state.filters[key] = e.target.checked;
        if (state.strategy === 'pure' && e.target.checked) {
          state.strategy = 'golden';
        }
        renderActiveFilterPills();
      });
    }
  });

  // Brush Mode & Number Grid
  if (els.brushInclude) els.brushInclude.addEventListener('click', () => setBrushMode('include'));
  if (els.brushExclude) els.brushExclude.addEventListener('click', () => setBrushMode('exclude'));
  if (els.resetSelector) {
    els.resetSelector.addEventListener('click', () => {
      state.includedNumbers.clear();
      state.excludedNumbers.clear();
      renderNumberGrid();
      showToast('고정수 및 제외수가 모두 초기화되었습니다.');
    });
  }

  if (els.numberGrid) {
    els.numberGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-num]');
      if (btn) handleNumberClick(parseInt(btn.dataset.num, 10));
    });
  }

  // Helper Toolbar Buttons
  document.querySelectorAll('[data-helper]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.helper;
      if (action === 'mark-last-exclude') {
        state.stats.carryNumbers.forEach(n => {
          state.includedNumbers.delete(n);
          state.excludedNumbers.add(n);
        });
        renderNumberGrid();
        showToast('직전 회차 당첨번호 6개가 제외수로 설정되었습니다.');
      } else if (action === 'pick-one-carry') {
        if (state.includedNumbers.size >= 5) {
          showToast('고정수는 최대 5개까지 가능합니다.');
          return;
        }
        const avail = state.stats.carryNumbers.filter(n => !state.includedNumbers.has(n));
        if (avail.length > 0) {
          const pick = avail[Math.floor(Math.random() * avail.length)];
          state.excludedNumbers.delete(pick);
          state.includedNumbers.add(pick);
          renderNumberGrid();
          showToast(`직전 회차 이월수 ${pick}번이 고정수로 추가되었습니다.`);
        }
      } else if (action === 'pick-one-neighbor') {
        if (state.includedNumbers.size >= 5) {
          showToast('고정수는 최대 5개까지 가능합니다.');
          return;
        }
        const avail = state.stats.neighborNumbers.filter(n => !state.includedNumbers.has(n));
        if (avail.length > 0) {
          const pick = avail[Math.floor(Math.random() * avail.length)];
          state.excludedNumbers.delete(pick);
          state.includedNumbers.add(pick);
          renderNumberGrid();
          showToast(`직전 회차 이웃수 ${pick}번이 고정수로 추가되었습니다.`);
        }
      } else if (action === 'toggle-badges') {
        state.showGridBadges = !state.showGridBadges;
        if (els.btnToggleBadges) {
          els.btnToggleBadges.textContent = state.showGridBadges ? '번호판에 핫/이월 표시 ON' : '번호판에 핫/이월 표시 OFF';
        }
        renderNumberGrid();
      }
    });
  });

  // History Tabs & Clear
  if (els.tabHistoryAll) {
    els.tabHistoryAll.addEventListener('click', () => {
      state.historyTab = 'all';
      els.tabHistoryAll.className = 'px-3 py-1 rounded-lg text-xs font-bold bg-gold-500 text-white transition-all';
      els.tabHistoryFav.className = 'px-3 py-1 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition-all flex items-center gap-1';
      renderHistory();
    });
  }
  if (els.tabHistoryFav) {
    els.tabHistoryFav.addEventListener('click', () => {
      state.historyTab = 'fav';
      els.tabHistoryFav.className = 'px-3 py-1 rounded-lg text-xs font-bold bg-gold-500 text-white transition-all flex items-center gap-1';
      els.tabHistoryAll.className = 'px-3 py-1 rounded-lg text-xs font-bold text-slate-400 hover:text-white transition-all';
      renderHistory();
    });
  }

  if (els.clearHistoryBtn) {
    els.clearHistoryBtn.addEventListener('click', () => {
      const nonFavCount = state.history.filter(h => !h.favorite).length;
      if (nonFavCount === 0) {
        showToast('삭제할 일반 기록이 없습니다. (⭐보관함 번호는 유지됩니다)');
        return;
      }
      if (confirm('⭐ 보관함에 찜한 번호를 제외한 일반 기록을 모두 삭제하시겠습니까?')) {
        state.history = state.history.filter(h => h.favorite);
        saveHistory();
        renderHistory();
        showToast('일반 기록이 삭제되었습니다.');
      }
    });
  }

  // Initialize Everything
  loadHistory();
  renderHistory();
  renderNumberGrid();
  syncHistoricalData();

  // AdSense Init
  try {
    const slots = document.querySelectorAll('.adsbygoogle');
    slots.forEach(() => { (window.adsbygoogle = window.adsbygoogle || []).push({}); });
  } catch (e) {}
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
