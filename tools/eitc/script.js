document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('eitc');

  const RULES = {
    '2026': {
      single: { limit: 2200, max: 165 },
      singleEarner: { limit: 3200, max: 285 },
      dualEarner: { limit: 4400, max: 330 },
    },
    '2027': {
      single: { limit: 2600, max: 180 },
      singleEarner: { limit: 3700, max: 310 },
      dualEarner: { limit: 5200, max: 360 },
    },
  };

  const yearBtns = document.querySelectorAll('[data-year]');
  const typeSelect = document.getElementById('typeSelect');
  const incomeField = document.getElementById('incomeField');
  const incomeLabel = document.getElementById('incomeLabel');
  const incomeSelect = document.getElementById('incomeSelect');
  const propertySelect = document.getElementById('propertySelect');
  const resultBox = document.getElementById('resultBox');

  let activeYear = '2026';

  function updateIncomeLabel() {
    const type = typeSelect.value;
    if (!type) {
      incomeField.hidden = true;
      return;
    }
    const rule = RULES[activeYear][type];
    incomeField.hidden = false;
    incomeLabel.textContent = `2. 부부합산 연간 총소득이 ${rule.limit.toLocaleString()}만원 미만인가요?`;
  }

  function evaluate() {
    const type = typeSelect.value;
    const income = incomeSelect.value;
    const prop = propertySelect.value;

    if (!type || !income || !prop) {
      resultBox.hidden = true;
      return;
    }

    const rule = RULES[activeYear][type];
    resultBox.hidden = false;
    resultBox.className = 'dn-status-box';

    if (income === 'no') {
      resultBox.classList.add('no');
      resultBox.textContent = `소득 요건(${rule.limit.toLocaleString()}만원 미만)을 초과하여 신청 대상이 아닐 가능성이 높습니다.`;
    } else if (prop === 'over') {
      resultBox.classList.add('no');
      resultBox.textContent = '가구원 합산 재산이 2억 4천만원 이상이면 근로장려금 지급 대상에서 제외됩니다.';
    } else if (prop === 'half') {
      resultBox.classList.add('warn');
      resultBox.textContent = `신청 가능성이 높습니다! 단, 재산이 1억 7천만원 이상이므로 산정액의 50% 감액(최대 약 ${Math.round(rule.max * 0.5)}만원)이 적용됩니다.`;
    } else {
      resultBox.classList.add('ok');
      resultBox.textContent = `신청 가능성이 높습니다! 가구 유형 기준 최대 ${rule.max}만원까지 지원받을 수 있습니다. 홈택스에서 정확한 예상 금액을 조회해 보세요.`;
    }
  }

  yearBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeYear = btn.dataset.year;
      yearBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      updateIncomeLabel();
      evaluate();
    });
  });

  typeSelect.addEventListener('change', () => {
    updateIncomeLabel();
    evaluate();
  });
  incomeSelect.addEventListener('change', evaluate);
  propertySelect.addEventListener('change', evaluate);
});
