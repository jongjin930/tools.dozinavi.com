document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('basic-welfare');

  // 2027년 확정 기준 중위소득 (100%)
  const MEDIAN_2027 = {
    1: 2736042,
    2: 4480645,
    3: 5718091,
    4: 6929885,
    5: 8063019,
    6: 9129201,
  };

  const BENEFITS = [
    { name: '생계급여', ratio: 0.32, desc: '현금 생계비' },
    { name: '의료급여', ratio: 0.40, desc: '의료비 지원' },
    { name: '주거급여', ratio: 0.48, desc: '임차료·수선비' },
    { name: '교육급여', ratio: 0.50, desc: '교육활동비' },
  ];

  const householdSelect = document.getElementById('householdSize');
  const incomeInput = document.getElementById('monthlyIncome');
  const benefitGrid = document.getElementById('benefitGrid');
  const tableBody = document.getElementById('medianTableBody');

  function won(n) {
    return `${Math.round(n).toLocaleString('ko-KR')}원`;
  }

  function parseNum(str) {
    return parseInt(String(str || '').replace(/[^\d]/g, ''), 10) || 0;
  }

  // Render full 2027 reference table
  tableBody.innerHTML = Object.entries(MEDIAN_2027)
    .map(
      ([size, med]) => `
      <tr>
        <td>${size}인</td>
        <td>${won(med * 0.32)}</td>
        <td>${won(med * 0.40)}</td>
        <td>${won(med * 0.48)}</td>
        <td>${won(med * 0.50)}</td>
      </tr>
    `
    )
    .join('');

  function evaluate() {
    const size = parseInt(householdSelect.value, 10) || 4;
    const income = parseNum(incomeInput.value);
    const med = MEDIAN_2027[size];

    benefitGrid.innerHTML = BENEFITS.map((b) => {
      const limit = Math.round(med * b.ratio);
      const ok = income <= limit;
      return `
        <div class="bw-card ${ok ? 'eligible' : ''}">
          <span class="bw-card-title">${b.name} (${Math.round(b.ratio * 100)}%)</span>
          <span class="bw-card-status">${ok ? '수급 가능 범위' : '기준 초과'}</span>
          <span class="bw-card-limit">기준 ${won(limit)}</span>
        </div>
      `;
    }).join('');
  }

  incomeInput.addEventListener('input', () => {
    const n = parseNum(incomeInput.value);
    incomeInput.value = n ? n.toLocaleString('ko-KR') : '';
    evaluate();
  });

  householdSelect.addEventListener('change', evaluate);
  evaluate();
});
