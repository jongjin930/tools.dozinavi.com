document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('real-estate-fee');

  const typeBtns = document.querySelectorAll('[data-type]');
  const amountGroup = document.getElementById('amountGroup');
  const monthlyGroup = document.getElementById('monthlyGroup');
  const amountLabel = document.getElementById('amountLabel');
  const amountInput = document.getElementById('amount');
  const depositInput = document.getElementById('deposit');
  const monthlyInput = document.getElementById('monthly');
  const amountReading = document.getElementById('amountReading');
  const depositReading = document.getElementById('depositReading');
  const monthlyReading = document.getElementById('monthlyReading');
  const manualRateChk = document.getElementById('manualRateChk');
  const rateInput = document.getElementById('rateInput');

  const resFee = document.getElementById('resFee');
  const resSub = document.getElementById('resSub');
  const resBase = document.getElementById('resBase');
  const resRate = document.getElementById('resRate');
  const resCap = document.getElementById('resCap');
  const resVat = document.getElementById('resVat');
  const resTotal = document.getElementById('resTotal');
  const copyBtn = document.getElementById('copyBtn');

  let txType = 'sale';

  function parseNum(str) {
    return parseInt(String(str || '').replace(/[^\d]/g, ''), 10) || 0;
  }

  function won(n) {
    return `${Math.round(n).toLocaleString('ko-KR')}원`;
  }

  function toKoreanMoney(num) {
    if (!num) return '';
    const eok = Math.floor(num / 100000000);
    const man = Math.floor((num % 100000000) / 10000);
    const rest = num % 10000;
    const parts = [];
    if (eok) parts.push(`${eok.toLocaleString('ko-KR')}억`);
    if (man) parts.push(`${man.toLocaleString('ko-KR')}만`);
    if (rest) parts.push(`${rest.toLocaleString('ko-KR')}`);
    return `${parts.join(' ')}원`;
  }

  // 현행 주택 중개보수 상한요율 및 한도액 (공인중개사법 시행규칙)
  function getLegalRateAndCap(type, amount) {
    if (type === 'sale') {
      if (amount < 50000000) return { rate: 0.006, cap: 250000 };
      if (amount < 200000000) return { rate: 0.005, cap: 800000 };
      if (amount < 900000000) return { rate: 0.004, cap: null };
      if (amount < 1200000000) return { rate: 0.005, cap: null };
      if (amount < 1500000000) return { rate: 0.006, cap: null };
      return { rate: 0.007, cap: null };
    }
    // 전세 / 월세 (임대차)
    if (amount < 50000000) return { rate: 0.005, cap: 200000 };
    if (amount < 100000000) return { rate: 0.004, cap: 300000 };
    if (amount < 600000000) return { rate: 0.003, cap: null };
    if (amount < 1200000000) return { rate: 0.004, cap: null };
    if (amount < 1500000000) return { rate: 0.005, cap: null };
    return { rate: 0.006, cap: null };
  }

  function calculate() {
    let base = 0;
    if (txType === 'monthly') {
      const dep = parseNum(depositInput.value);
      const mon = parseNum(monthlyInput.value);
      depositReading.textContent = toKoreanMoney(dep);
      monthlyReading.textContent = toKoreanMoney(mon);
      const temp = dep + mon * 100;
      base = temp < 50000000 ? dep + mon * 70 : temp;
    } else {
      base = parseNum(amountInput.value);
      amountReading.textContent = toKoreanMoney(base);
    }

    const legal = getLegalRateAndCap(txType, base);
    if (!manualRateChk.checked) {
      rateInput.value = (legal.rate * 100).toFixed(2);
    }

    const appliedRate = manualRateChk.checked
      ? (parseFloat(rateInput.value) || 0) / 100
      : legal.rate;

    let fee = Math.round(base * appliedRate);
    const capApplied = !manualRateChk.checked && legal.cap !== null && fee > legal.cap;
    if (capApplied) fee = legal.cap;

    const vat = Math.round(fee * 0.1);
    const total = fee + vat;

    resFee.textContent = won(fee);
    resSub.textContent = `적용 요율 ${(appliedRate * 100).toFixed(2)}%${capApplied ? ' (한도액 적용)' : ''} · 부가세 포함 ${won(total)}`;
    resBase.textContent = won(base);
    resRate.textContent = `${(appliedRate * 100).toFixed(2)}%`;
    resCap.textContent = !manualRateChk.checked && legal.cap ? won(legal.cap) : '한도 없음';
    resVat.textContent = won(vat);
    resTotal.textContent = won(total);
  }

  typeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      txType = btn.dataset.type;
      typeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      amountGroup.hidden = txType === 'monthly';
      monthlyGroup.hidden = txType !== 'monthly';
      if (txType === 'sale') amountLabel.textContent = '매매가';
      if (txType === 'jeonse') amountLabel.textContent = '전세 보증금';
      calculate();
    });
  });

  [amountInput, depositInput, monthlyInput].forEach((el) => {
    el.addEventListener('input', () => {
      const n = parseNum(el.value);
      el.value = n ? n.toLocaleString('ko-KR') : '';
      calculate();
    });
  });

  document.querySelectorAll('[data-add-amt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = parseNum(amountInput.value) + parseInt(btn.dataset.addAmt, 10);
      amountInput.value = next.toLocaleString('ko-KR');
      calculate();
    });
  });

  document.querySelector('[data-clear-amt]').addEventListener('click', () => {
    amountInput.value = '';
    calculate();
    amountInput.focus();
  });

  manualRateChk.addEventListener('change', () => {
    rateInput.disabled = !manualRateChk.checked;
    calculate();
  });

  rateInput.addEventListener('input', calculate);

  copyBtn.addEventListener('click', () => {
    const label = txType === 'sale' ? '매매' : txType === 'jeonse' ? '전세' : '월세';
    const text = `[부동산 중개수수료 계산 결과 (${label})]\n기준 거래금액: ${resBase.textContent}\n적용 요율: ${resRate.textContent}\n중개수수료(부가세 별도): ${resFee.textContent}\n부가세(10%): ${resVat.textContent}\n합계(부가세 포함): ${resTotal.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('중개수수료 결과가 복사되었습니다.');
    });
  });

  calculate();
});
