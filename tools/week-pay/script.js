document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('week-pay');

  const WEEKS_PER_MONTH = 365 / 7 / 12;

  const wageInput = document.getElementById('wage');
  const hoursInput = document.getElementById('hours');
  const daysInput = document.getElementById('days');
  const eligibleHero = document.getElementById('eligibleHero');
  const ineligibleBox = document.getElementById('ineligibleBox');
  const resWeeklyHoliday = document.getElementById('resWeeklyHoliday');
  const resSub = document.getElementById('resSub');
  const resWeeklyBase = document.getElementById('resWeeklyBase');
  const resWeeklyTotal = document.getElementById('resWeeklyTotal');
  const resMonthlyHoliday = document.getElementById('resMonthlyHoliday');
  const resMonthlyTotal = document.getElementById('resMonthlyTotal');
  const copyBtn = document.getElementById('copyBtn');

  function parseNum(str) {
    return parseFloat(String(str || '').replace(/[^\d.]/g, '')) || 0;
  }

  function won(n) {
    return `${Math.round(n).toLocaleString('ko-KR')}원`;
  }

  function calculate() {
    const wage = parseNum(wageInput.value);
    const dailyH = parseFloat(hoursInput.value) || 0;
    const days = parseInt(daysInput.value, 10) || 0;
    const weeklyHours = dailyH * days;
    const weeklyBase = wage * weeklyHours;

    const eligible = weeklyHours >= 15 && wage > 0;
    const holidayHours = eligible ? Math.min(8, (weeklyHours / 40) * 8) : 0;
    const weeklyHoliday = wage * holidayHours;
    const weeklyTotal = weeklyBase + weeklyHoliday;
    const monthlyHoliday = weeklyHoliday * WEEKS_PER_MONTH;
    const monthlyTotal = weeklyTotal * WEEKS_PER_MONTH;

    ineligibleBox.hidden = weeklyHours === 0 || eligible;
    eligibleHero.style.opacity = eligible ? '1' : '0.65';

    resWeeklyHoliday.textContent = won(weeklyHoliday);
    resSub.textContent = eligible
      ? `주 ${weeklyHours}시간 근무 · 유급 주휴 ${holidayHours.toFixed(1)}시간`
      : `주 ${weeklyHours}시간 근무 (주 15시간 미만)`;

    resWeeklyBase.textContent = won(weeklyBase);
    resWeeklyTotal.textContent = won(weeklyTotal);
    resMonthlyHoliday.textContent = won(monthlyHoliday);
    resMonthlyTotal.textContent = won(monthlyTotal);
  }

  wageInput.addEventListener('input', () => {
    const n = parseInt(wageInput.value.replace(/[^\d]/g, ''), 10) || 0;
    wageInput.value = n ? n.toLocaleString('ko-KR') : '';
    calculate();
  });

  [hoursInput, daysInput].forEach((el) => el.addEventListener('input', calculate));

  document.querySelectorAll('[data-wage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wageInput.value = parseInt(btn.dataset.wage, 10).toLocaleString('ko-KR');
      calculate();
    });
  });

  copyBtn.addEventListener('click', () => {
    const text = `[2027 주휴수당 계산 결과]\n주휴수당(주): ${resWeeklyHoliday.textContent} (${resSub.textContent})\n주급 합계: ${resWeeklyTotal.textContent}\n월 환산 주휴수당: ${resMonthlyHoliday.textContent}\n예상 월급 합계: ${resMonthlyTotal.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('주휴수당 결과가 복사되었습니다.');
    });
  });

  calculate();
});
