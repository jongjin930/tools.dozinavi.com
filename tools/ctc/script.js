document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('ctc');

  const typeSelect = document.getElementById('typeSelect');
  const incomeField = document.getElementById('incomeField');
  const incomeSelect = document.getElementById('incomeSelect');
  const propertySelect = document.getElementById('propertySelect');
  const childrenInput = document.getElementById('childrenInput');
  const resultBox = document.getElementById('resultBox');

  function evaluate() {
    const type = typeSelect.value;
    const income = incomeSelect.value;
    const prop = propertySelect.value;
    const kids = parseInt(childrenInput.value, 10) || 0;

    incomeField.hidden = !type || type === 'single';

    if (!type) {
      resultBox.hidden = true;
      return;
    }

    resultBox.hidden = false;
    resultBox.className = 'dn-status-box';

    if (type === 'single') {
      resultBox.classList.add('warn');
      resultBox.textContent = '단독 가구(부양자녀 없음)는 자녀장려금 대상이 아닙니다. 근로장려금을 확인해 보세요.';
      return;
    }

    if (!income || !prop) {
      resultBox.hidden = true;
      return;
    }

    if (income === 'no') {
      resultBox.classList.add('no');
      resultBox.textContent = '부부합산 연소득 7,000만원 미만 요건을 초과하여 지급 대상이 아닙니다.';
    } else if (prop === 'over') {
      resultBox.classList.add('no');
      resultBox.textContent = '가구원 합산 재산이 2억 4천만원 이상이면 자녀장려금 대상에서 제외됩니다.';
    } else if (kids < 1) {
      resultBox.classList.add('warn');
      resultBox.textContent = '만 18세 미만 부양자녀가 1명 이상 있어야 신청할 수 있습니다.';
    } else if (prop === 'half') {
      const maxAmt = kids * 50;
      resultBox.classList.add('warn');
      resultBox.textContent = `신청 가능합니다! 재산 1억 7천만원 이상 50% 감액 적용 시 자녀 ${kids}명 기준 최대 ${maxAmt.toLocaleString()}만원까지 예상됩니다.`;
    } else {
      const maxAmt = kids * 100;
      resultBox.classList.add('ok');
      resultBox.textContent = `신청 가능성이 높습니다! 자녀 ${kids}명 기준 최대 ${maxAmt.toLocaleString()}만원(1인당 50~100만원)까지 지원 예상됩니다.`;
    }
  }

  [typeSelect, incomeSelect, propertySelect].forEach((el) => el.addEventListener('change', evaluate));
  childrenInput.addEventListener('input', evaluate);
});
