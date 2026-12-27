document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('vat-calculator');

  const modeBtns = document.querySelectorAll('[data-mode]');
  const inputLabel = document.getElementById('inputLabel');
  const valueInput = document.getElementById('valueInput');
  const koreanReading = document.getElementById('koreanReading');
  const heroLabel = document.getElementById('heroLabel');
  const heroValue = document.getElementById('heroValue');
  const heroSub = document.getElementById('heroSub');
  const supplyValue = document.getElementById('supplyValue');
  const vatValue = document.getElementById('vatValue');
  const totalValue = document.getElementById('totalValue');
  const copyBtn = document.getElementById('copyBtn');

  let mode = 'supply';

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

  function calculate() {
    const val = parseNum(valueInput.value);
    koreanReading.textContent = toKoreanMoney(val);

    let supply = 0;
    let vat = 0;
    let total = 0;

    if (mode === 'supply') {
      supply = val;
      vat = Math.round(supply * 0.1);
      total = supply + vat;
      heroLabel.textContent = '합계금액 (부가세 포함)';
      heroValue.textContent = won(total);
      heroSub.textContent = `부가가치세(10%): ${won(vat)}`;
    } else {
      total = val;
      supply = Math.round(total / 1.1);
      vat = total - supply;
      heroLabel.textContent = '공급가액 (부가세 제외)';
      heroValue.textContent = won(supply);
      heroSub.textContent = `부가가치세(10%): ${won(vat)}`;
    }

    supplyValue.textContent = won(supply);
    vatValue.textContent = won(vat);
    totalValue.textContent = won(total);
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      inputLabel.textContent =
        mode === 'supply' ? '공급가액 (부가세 별도)' : '합계금액 (부가세 포함)';
      calculate();
    });
  });

  valueInput.addEventListener('input', () => {
    const n = parseNum(valueInput.value);
    valueInput.value = n ? n.toLocaleString('ko-KR') : '';
    calculate();
  });

  document.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = parseNum(valueInput.value) + parseInt(btn.dataset.add, 10);
      valueInput.value = next.toLocaleString('ko-KR');
      calculate();
    });
  });

  document.querySelector('[data-clear]').addEventListener('click', () => {
    valueInput.value = '';
    calculate();
    valueInput.focus();
  });

  copyBtn.addEventListener('click', () => {
    const text = `[부가세 계산 결과]\n공급가액: ${supplyValue.textContent}\n부가세(10%): ${vatValue.textContent}\n합계금액: ${totalValue.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('부가세 결과가 복사되었습니다.');
    });
  });

  calculate();
});
