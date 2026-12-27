document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('severance-pay');

  const startDateEl = document.getElementById('startDate');
  const endDateEl = document.getElementById('endDate');
  const sameSalaryChk = document.getElementById('sameSalary');
  const s1 = document.getElementById('salary1');
  const s2 = document.getElementById('salary2');
  const s3 = document.getElementById('salary3');
  const annualBonusEl = document.getElementById('annualBonus');
  const annualLeaveEl = document.getElementById('annualLeave');
  const underYearWarn = document.getElementById('underYearWarn');
  const resPreTax = document.getElementById('resPreTax');
  const resSub = document.getElementById('resSub');
  const resThreeMonth = document.getElementById('resThreeMonth');
  const resThreeMonthDays = document.getElementById('resThreeMonthDays');
  const resAvgDaily = document.getElementById('resAvgDaily');
  const resTax = document.getElementById('resTax');
  const resPostTax = document.getElementById('resPostTax');
  const copyBtn = document.getElementById('copyBtn');

  // Default dates: 1 year ago -> today
  const today = new Date();
  const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
  const toISO = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  startDateEl.value = toISO(oneYearAgo);
  endDateEl.value = toISO(today);

  function parseNum(str) {
    return parseInt(String(str || '').replace(/[^\d]/g, ''), 10) || 0;
  }

  function formatComma(el) {
    const n = parseNum(el.value);
    el.value = n ? n.toLocaleString('ko-KR') : '0';
  }

  function won(n) {
    return `${Math.max(0, Math.round(n)).toLocaleString('ko-KR')}원`;
  }

  function syncSameSalary() {
    if (sameSalaryChk.checked) {
      s2.value = s1.value;
      s3.value = s1.value;
      s2.readOnly = true;
      s3.readOnly = true;
    } else {
      s2.readOnly = false;
      s3.readOnly = false;
    }
  }

  // 소득세법상 실제 퇴직소득세 + 지방소득세(10%) 계산
  function calcRetirementTax(preTax, days) {
    if (preTax <= 0 || days < 365) return { incomeTax: 0, localTax: 0, totalTax: 0 };
    const serviceYears = Math.max(1, Math.ceil(days / 365));

    // 1. 근속연수공제 (현행 소득세법)
    let serviceDed = 0;
    if (serviceYears <= 5) serviceDed = 1000000 * serviceYears;
    else if (serviceYears <= 10) serviceDed = 5000000 + 2000000 * (serviceYears - 5);
    else if (serviceYears <= 20) serviceDed = 15000000 + 2500000 * (serviceYears - 10);
    else serviceDed = 40000000 + 3000000 * (serviceYears - 20);

    // 2. 환산급여
    const convIncome = Math.floor((Math.max(0, preTax - serviceDed) * 12) / serviceYears);

    // 3. 환산급여공제
    let convDed = 0;
    if (convIncome <= 8000000) convDed = convIncome;
    else if (convIncome <= 70000000) convDed = 8000000 + (convIncome - 8000000) * 0.6;
    else if (convIncome <= 100000000) convDed = 45200000 + (convIncome - 70000000) * 0.55;
    else if (convIncome <= 300000000) convDed = 61700000 + (convIncome - 100000000) * 0.45;
    else convDed = 151700000 + (convIncome - 300000000) * 0.35;

    // 4. 환산과세표준 -> 8구간 누진세율
    const base = Math.max(0, convIncome - Math.floor(convDed));
    let convTax = 0;
    if (base <= 14000000) convTax = base * 0.06;
    else if (base <= 50000000) convTax = base * 0.15 - 1260000;
    else if (base <= 88000000) convTax = base * 0.24 - 5760000;
    else if (base <= 150000000) convTax = base * 0.35 - 15440000;
    else if (base <= 300000000) convTax = base * 0.38 - 19940000;
    else if (base <= 500000000) convTax = base * 0.40 - 25940000;
    else if (base <= 1000000000) convTax = base * 0.42 - 35940000;
    else convTax = base * 0.45 - 65940000;

    // 5. 산출세액 & 지방소득세(10%)
    const incomeTax = Math.floor(((convTax * serviceYears) / 12) / 10) * 10;
    const localTax = Math.floor((incomeTax * 0.1) / 10) * 10;
    return { incomeTax, localTax, totalTax: incomeTax + localTax };
  }

  // 퇴직일 기준 직전 3개월 실제 일수(89~92일) 계산
  function getLastThreeMonthDays(endDate) {
    if (Number.isNaN(endDate.getTime())) return 90;
    const threeMonthsBefore = new Date(endDate.getFullYear(), endDate.getMonth() - 3, endDate.getDate());
    const diff = Math.round((endDate - threeMonthsBefore) / (1000 * 60 * 60 * 24));
    return diff >= 89 && diff <= 92 ? diff : 90;
  }

  function calculate() {
    const start = new Date(startDateEl.value);
    const end = new Date(endDateEl.value);
    const validDates = !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start;
    const days = validDates ? Math.floor((end - start) / (1000 * 60 * 60 * 24)) : 0;
    const years = days / 365;
    const threeMonthDays = validDates ? getLastThreeMonthDays(end) : 90;

    const salSum = parseNum(s1.value) + parseNum(s2.value) + parseNum(s3.value);
    const bonusPart = (parseNum(annualBonusEl.value) + parseNum(annualLeaveEl.value)) * (3 / 12);
    const threeMonthTotal = salSum + bonusPart;
    const avgDaily = threeMonthTotal / threeMonthDays;

    const eligible = days >= 365;
    underYearWarn.hidden = !validDates || eligible;

    const preTax = validDates && days > 0 ? Math.floor(avgDaily * 30 * (days / 365)) : 0;
    const { totalTax } = calcRetirementTax(preTax, days);
    const postTax = Math.max(0, preTax - totalTax);

    resPreTax.textContent = won(preTax);
    resSub.textContent = validDates
      ? `근속일수 ${days.toLocaleString('ko-KR')}일 (약 ${years.toFixed(2)}년)`
      : '입사일과 퇴사일을 올바르게 선택해 주세요';
    resThreeMonth.textContent = won(threeMonthTotal);
    if (resThreeMonthDays) resThreeMonthDays.textContent = String(threeMonthDays);
    resAvgDaily.textContent = won(avgDaily);
    if (resTax) resTax.textContent = won(totalTax);
    resPostTax.textContent = won(postTax);
  }

  sameSalaryChk.addEventListener('change', () => {
    syncSameSalary();
    calculate();
  });

  s1.addEventListener('input', () => {
    formatComma(s1);
    if (sameSalaryChk.checked) syncSameSalary();
    calculate();
  });

  [s2, s3, annualBonusEl, annualLeaveEl].forEach((el) => {
    el.addEventListener('input', () => {
      formatComma(el);
      calculate();
    });
  });

  [startDateEl, endDateEl].forEach((el) => el.addEventListener('change', calculate));

  copyBtn.addEventListener('click', () => {
    const text = `[퇴직금 계산 결과]\n${resSub.textContent}\n1일 평균임금: ${resAvgDaily.textContent}\n예상 퇴직금(세전): ${resPreTax.textContent}\n예상 실수령액(세후 추정): ${resPostTax.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('퇴직금 결과가 복사되었습니다.');
    });
  });

  syncSameSalary();
  calculate();
});
