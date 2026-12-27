document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('salary');

  const basisBtns = document.querySelectorAll('[data-basis]');
  const incomeLabel = document.getElementById('incomeLabel');
  const incomeInput = document.getElementById('incomeInput');
  const nonTaxInput = document.getElementById('nonTaxInput');
  const familyInput = document.getElementById('familyInput');
  const childrenInput = document.getElementById('childrenInput');
  const quickBtnsWrap = document.getElementById('quickIncomeBtns');
  const chkPension = document.getElementById('chkPension');
  const chkHealth = document.getElementById('chkHealth');
  const chkCare = document.getElementById('chkCare');
  const chkEmp = document.getElementById('chkEmp');
  const copyBtn = document.getElementById('copyBtn');

  const resNet = document.getElementById('resNet');
  const resSub = document.getElementById('resSub');
  const resPension = document.getElementById('resPension');
  const resHealth = document.getElementById('resHealth');
  const resCare = document.getElementById('resCare');
  const resEmp = document.getElementById('resEmp');
  const resIncomeTax = document.getElementById('resIncomeTax');
  const resLocalTax = document.getElementById('resLocalTax');
  const resTotalDed = document.getElementById('resTotalDed');

  let basis = 'monthly';

  function parseNum(str) {
    return parseInt(String(str || '').replace(/[^\d]/g, ''), 10) || 0;
  }

  function formatCommaInput(el) {
    const num = parseNum(el.value);
    el.value = num ? num.toLocaleString('ko-KR') : '';
  }

  function won(n) {
    return `${Math.max(0, Math.round(n)).toLocaleString('ko-KR')}원`;
  }

  function updateQuickButtons() {
    if (basis === 'monthly') {
      quickBtnsWrap.innerHTML = `
        <button type="button" class="dn-quick-btn" data-set="2236300">2027 최저월급</button>
        <button type="button" class="dn-quick-btn" data-add="100000">+10만</button>
        <button type="button" class="dn-quick-btn" data-add="500000">+50만</button>
        <button type="button" class="dn-quick-btn" data-add="1000000">+100만</button>
      `;
    } else {
      quickBtnsWrap.innerHTML = `
        <button type="button" class="dn-quick-btn" data-set="26835600">2027 최저연봉</button>
        <button type="button" class="dn-quick-btn" data-add="1000000">+100만</button>
        <button type="button" class="dn-quick-btn" data-add="5000000">+500만</button>
        <button type="button" class="dn-quick-btn" data-add="10000000">+1,000만</button>
      `;
    }
  }

  function calcIncomeTaxAnnual(taxableAnnual, familyCount, childrenCount) {
    // 근로소득공제
    let ded = 0;
    if (taxableAnnual <= 5000000) ded = taxableAnnual * 0.7;
    else if (taxableAnnual <= 15000000) ded = 3500000 + (taxableAnnual - 5000000) * 0.4;
    else if (taxableAnnual <= 45000000) ded = 7500000 + (taxableAnnual - 15000000) * 0.15;
    else if (taxableAnnual <= 100000000) ded = 12000000 + (taxableAnnual - 45000000) * 0.05;
    else ded = 14750000 + (taxableAnnual - 100000000) * 0.02;

    const personalDed = Math.max(1, familyCount) * 1500000;
    const base = Math.max(0, taxableAnnual - Math.floor(ded) - personalDed);

    let tax = 0;
    if (base <= 14000000) tax = base * 0.06;
    else if (base <= 50000000) tax = base * 0.15 - 1260000;
    else if (base <= 88000000) tax = base * 0.24 - 5760000;
    else if (base <= 150000000) tax = base * 0.35 - 15440000;
    else if (base <= 300000000) tax = base * 0.38 - 19940000;
    else if (base <= 500000000) tax = base * 0.40 - 25940000;
    else if (base <= 1000000000) tax = base * 0.42 - 35940000;
    else tax = base * 0.45 - 65940000;

    // 근로소득세액공제 (간이 추정)
    const earnedCredit = tax <= 1300000 ? tax * 0.55 : 715000 + (tax - 1300000) * 0.3;
    const maxCredit = taxableAnnual <= 33000000 ? 740000 : taxableAnnual <= 70000000 ? 660000 : 500000;
    tax = Math.max(0, tax - Math.min(earnedCredit, maxCredit));

    // 자녀 세액공제
    let childCredit = 0;
    if (childrenCount === 1) childCredit = 250000;
    else if (childrenCount === 2) childCredit = 550000;
    else if (childrenCount >= 3) childCredit = 550000 + (childrenCount - 2) * 400000;

    return Math.max(0, tax - childCredit);
  }

  function calculate() {
    const raw = parseNum(incomeInput.value);
    const monthlyGross = basis === 'annual' ? Math.round(raw / 12) : raw;
    const nonTax = parseNum(nonTaxInput.value);
    const family = Math.max(1, parseInt(familyInput.value, 10) || 1);
    const children = Math.max(0, parseInt(childrenInput.value, 10) || 0);

    const taxable = Math.max(0, monthlyGross - nonTax);

    // 2027년 4대보험 근로자 요율 (국민연금 상·하한: 2026.07~2027.06 적용 41만~659만원)
    const pensionBase = taxable > 0 ? Math.min(Math.max(taxable, 410000), 6590000) : 0;
    const pension = chkPension.checked ? Math.floor((pensionBase * 0.05) / 10) * 10 : 0;
    const health = chkHealth.checked ? Math.floor((taxable * 0.03595) / 10) * 10 : 0;
    const care = chkCare.checked ? Math.floor((health * 0.139) / 10) * 10 : 0;
    const emp = chkEmp.checked ? Math.floor((taxable * 0.009) / 10) * 10 : 0;

    const annualTax = calcIncomeTaxAnnual(taxable * 12, family, children);
    const incTax = Math.floor(annualTax / 12 / 10) * 10;
    const locTax = Math.floor((incTax * 0.1) / 10) * 10;

    const totalDed = pension + health + care + emp + incTax + locTax;
    const net = Math.max(0, monthlyGross - totalDed);
    const dedRate = monthlyGross > 0 ? ((totalDed / monthlyGross) * 100).toFixed(1) : '0.0';

    resNet.textContent = won(net);
    resSub.textContent = `세전 월급 ${won(monthlyGross)} · 실 공제율 ${dedRate}%`;
    resPension.textContent = won(pension);
    resHealth.textContent = won(health);
    resCare.textContent = won(care);
    resEmp.textContent = won(emp);
    resIncomeTax.textContent = won(incTax);
    resLocalTax.textContent = won(locTax);
    resTotalDed.textContent = won(totalDed);
  }

  basisBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.basis;
      if (next === basis) return;
      const cur = parseNum(incomeInput.value);
      basis = next;
      basisBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      incomeLabel.textContent = basis === 'monthly' ? '세전 월급' : '세전 연봉';
      if (cur > 0) {
        const converted = basis === 'annual' ? cur * 12 : Math.round(cur / 12);
        incomeInput.value = converted.toLocaleString('ko-KR');
      }
      updateQuickButtons();
      calculate();
    });
  });

  quickBtnsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.dn-quick-btn');
    if (!btn) return;
    if (btn.dataset.set) {
      incomeInput.value = parseInt(btn.dataset.set, 10).toLocaleString('ko-KR');
    } else if (btn.dataset.add) {
      const next = parseNum(incomeInput.value) + parseInt(btn.dataset.add, 10);
      incomeInput.value = next.toLocaleString('ko-KR');
    }
    calculate();
  });

  [incomeInput, nonTaxInput].forEach((el) => {
    el.addEventListener('input', () => {
      formatCommaInput(el);
      calculate();
    });
  });

  [familyInput, childrenInput, chkPension, chkHealth, chkCare, chkEmp].forEach((el) => {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  copyBtn.addEventListener('click', () => {
    const summary = [
      `[2027 월급 실수령액 계산 결과]`,
      `예상 월 실수령액: ${resNet.textContent}`,
      resSub.textContent,
      `- 국민연금: ${resPension.textContent}`,
      `- 건강보험: ${resHealth.textContent}`,
      `- 장기요양: ${resCare.textContent}`,
      `- 고용보험: ${resEmp.textContent}`,
      `- 소득세/지방소득세: ${resIncomeTax.textContent} / ${resLocalTax.textContent}`,
      `- 공제 합계: ${resTotalDed.textContent}`,
    ].join('\n');
    navigator.clipboard.writeText(summary).then(() => {
      window.Dozinavi.showToast('계산 결과가 복사되었습니다.');
    });
  });

  updateQuickButtons();
  calculate();
});
