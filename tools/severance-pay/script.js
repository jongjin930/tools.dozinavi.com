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
  const resAvgDaily = document.getElementById('resAvgDaily');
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

  function calculate() {
    const start = new Date(startDateEl.value);
    const end = new Date(endDateEl.value);
    const validDates = !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end >= start;
    const days = validDates ? Math.floor((end - start) / (1000 * 60 * 60 * 24)) : 0;
    const years = days / 365;

    const salSum = parseNum(s1.value) + parseNum(s2.value) + parseNum(s3.value);
    const bonusPart = (parseNum(annualBonusEl.value) + parseNum(annualLeaveEl.value)) * (3 / 12);
    const threeMonthTotal = salSum + bonusPart;
    const avgDaily = threeMonthTotal / 90;

    const eligible = days >= 365;
    underYearWarn.hidden = !validDates || eligible;

    const preTax = validDates && days > 0 ? Math.floor(avgDaily * 30 * (days / 365)) : 0;
    const postTax = Math.floor(preTax * 0.967);

    resPreTax.textContent = won(preTax);
    resSub.textContent = validDates
      ? `근속일수 ${days.toLocaleString('ko-KR')}일 (약 ${years.toFixed(2)}년)`
      : '입사일과 퇴사일을 올바르게 선택해 주세요';
    resThreeMonth.textContent = won(threeMonthTotal);
    resAvgDaily.textContent = won(avgDaily);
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
