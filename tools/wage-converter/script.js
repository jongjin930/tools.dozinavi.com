document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('wage-converter');

  const WEEKS_PER_MONTH = 365 / 7 / 12; // ~4.345238

  const modeBtns = document.querySelectorAll('[data-mode]');
  const hourlyField = document.getElementById('hourlyField');
  const monthlyField = document.getElementById('monthlyField');
  const hourlyWageInput = document.getElementById('hourlyWage');
  const monthlyWageInput = document.getElementById('monthlyWage');
  const dailyHoursSelect = document.getElementById('dailyHours');
  const weeklyDaysSelect = document.getElementById('weeklyDays');
  const includeHolidayChk = document.getElementById('includeHoliday');
  const copyBtn = document.getElementById('copyBtn');

  const heroLabel = document.getElementById('heroLabel');
  const heroValue = document.getElementById('heroValue');
  const heroSub = document.getElementById('heroSub');
  const resDaily = document.getElementById('resDaily');
  const resWeeklyBase = document.getElementById('resWeeklyBase');
  const resWeeklyHoliday = document.getElementById('resWeeklyHoliday');
  const resAnnual = document.getElementById('resAnnual');

  let mode = 'hourToMonth';

  // Populate selects
  for (let h = 1; h <= 16; h += 0.5) {
    const label = Number.isInteger(h) ? `${h}시간` : `${Math.floor(h)}시간 30분`;
    const opt = new Option(label, String(h));
    if (h === 8) opt.selected = true;
    dailyHoursSelect.add(opt);
  }
  for (let d = 1; d <= 7; d++) {
    const opt = new Option(`주 ${d}일`, String(d));
    if (d === 5) opt.selected = true;
    weeklyDaysSelect.add(opt);
  }

  function parseNum(str) {
    return parseInt(String(str || '').replace(/[^\d]/g, ''), 10) || 0;
  }

  function formatComma(el) {
    const n = parseNum(el.value);
    el.value = n ? n.toLocaleString('ko-KR') : '';
  }

  function won(n) {
    return `${Math.round(n).toLocaleString('ko-KR')}원`;
  }

  function calculate() {
    const dailyH = parseFloat(dailyHoursSelect.value) || 0;
    const weeklyD = parseInt(weeklyDaysSelect.value, 10) || 0;
    const weeklyHours = dailyH * weeklyD;
    const eligibleHoliday = includeHolidayChk.checked && weeklyHours >= 15;
    // 주휴시간: (주 소정근로시간 / 40) * 8, 최대 8시간
    const weeklyHolidayHours = eligibleHoliday ? Math.min(8, (weeklyHours / 40) * 8) : 0;
    const totalWeeklyPaidHours = weeklyHours + weeklyHolidayHours;
    const monthlyPaidHours = Math.round(totalWeeklyPaidHours * WEEKS_PER_MONTH);

    let hourly = 0;
    let monthly = 0;

    if (mode === 'hourToMonth') {
      hourly = parseNum(hourlyWageInput.value);
      monthly = hourly * monthlyPaidHours;
      heroLabel.textContent = eligibleHoliday ? '예상 월급 (주휴수당 포함)' : '예상 월급 (주휴수당 미포함)';
      heroValue.textContent = won(monthly);
    } else {
      monthly = parseNum(monthlyWageInput.value);
      hourly = monthlyPaidHours > 0 ? monthly / monthlyPaidHours : 0;
      heroLabel.textContent = eligibleHoliday ? '환산 시급 (주휴수당 포함 기준)' : '환산 시급 (기본 근로 기준)';
      heroValue.textContent = won(hourly);
    }

    const dailyPay = hourly * dailyH;
    const weeklyBasePay = hourly * weeklyHours;
    const weeklyHolidayPay = hourly * weeklyHolidayHours;

    heroSub.textContent = `주 ${weeklyHours}시간 근무 · 월 유급 ${monthlyPaidHours}시간 기준`;
    resDaily.textContent = won(dailyPay);
    resWeeklyBase.textContent = won(weeklyBasePay);
    resWeeklyHoliday.textContent = eligibleHoliday ? won(weeklyHolidayPay) : '해당 없음 (0원)';
    resAnnual.textContent = won(monthly * 12);
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      hourlyField.hidden = mode !== 'hourToMonth';
      monthlyField.hidden = mode !== 'monthToHour';
      calculate();
    });
  });

  document.querySelectorAll('[data-set-hour]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hourlyWageInput.value = parseInt(btn.dataset.setHour, 10).toLocaleString('ko-KR');
      calculate();
    });
  });

  document.querySelectorAll('[data-set-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      monthlyWageInput.value = parseInt(btn.dataset.setMonth, 10).toLocaleString('ko-KR');
      calculate();
    });
  });

  [hourlyWageInput, monthlyWageInput].forEach((el) => {
    el.addEventListener('input', () => {
      formatComma(el);
      calculate();
    });
  });

  [dailyHoursSelect, weeklyDaysSelect, includeHolidayChk].forEach((el) => {
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', () => {
    const text = `${heroLabel.textContent}: ${heroValue.textContent}\n(${heroSub.textContent})\n일급: ${resDaily.textContent} / 주휴수당(주): ${resWeeklyHoliday.textContent} / 예상 연봉: ${resAnnual.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('환산 결과가 복사되었습니다.');
    });
  });

  calculate();
});
