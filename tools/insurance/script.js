document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('insurance');

  const salaryInput = document.getElementById('salary');
  const companySizeSelect = document.getElementById('companySize');
  const heroEmpTotal = document.getElementById('heroEmpTotal');
  const heroSub = document.getElementById('heroSub');
  const tableBody = document.getElementById('insTableBody');
  const ftEmp = document.getElementById('ftEmp');
  const ftEr = document.getElementById('ftEr');
  const ftAll = document.getElementById('ftAll');
  const copyBtn = document.getElementById('copyBtn');

  function parseNum(str) {
    return parseInt(String(str || '').replace(/[^\d]/g, ''), 10) || 0;
  }

  function won(n) {
    return `${Math.round(n).toLocaleString('ko-KR')}원`;
  }

  function floor10(n) {
    return Math.floor(n / 10) * 10;
  }

  function calculate() {
    const raw = parseNum(salaryInput.value);
    const erEmpRate = parseFloat(companySizeSelect.value) || 0.0115;

    const pensionBase = raw > 0 ? Math.min(Math.max(raw, 410000), 6590000) : 0;
    const pensionEmp = floor10(pensionBase * 0.05);
    const pensionEr = pensionEmp;

    const healthEmp = floor10(raw * 0.03595);
    const healthEr = healthEmp;

    const careEmp = floor10(healthEmp * 0.139);
    const careEr = careEmp;

    const empEmp = floor10(raw * 0.009);
    const empEr = floor10(raw * erEmpRate);

    const rows = [
      ['국민연금', pensionEmp, pensionEr],
      ['건강보험', healthEmp, healthEr],
      ['장기요양', careEmp, careEr],
      ['고용보험', empEmp, empEr],
    ];

    const totalEmp = rows.reduce((s, r) => s + r[1], 0);
    const totalEr = rows.reduce((s, r) => s + r[2], 0);
    const totalAll = totalEmp + totalEr;

    heroEmpTotal.textContent = won(totalEmp);
    heroSub.textContent = `사업주 부담 ${won(totalEr)} · 총 납부액 ${won(totalAll)}`;

    tableBody.innerHTML = rows
      .map(
        ([name, emp, er]) => `
        <tr>
          <td>${name}</td>
          <td>${won(emp)}</td>
          <td>${won(er)}</td>
          <td>${won(emp + er)}</td>
        </tr>
      `
      )
      .join('');

    ftEmp.textContent = won(totalEmp);
    ftEr.textContent = won(totalEr);
    ftAll.textContent = won(totalAll);
  }

  salaryInput.addEventListener('input', () => {
    const n = parseNum(salaryInput.value);
    salaryInput.value = n ? n.toLocaleString('ko-KR') : '';
    calculate();
  });

  companySizeSelect.addEventListener('change', calculate);

  document.querySelectorAll('.dn-quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.set) {
        salaryInput.value = parseInt(btn.dataset.set, 10).toLocaleString('ko-KR');
      } else if (btn.dataset.add) {
        const next = parseNum(salaryInput.value) + parseInt(btn.dataset.add, 10);
        salaryInput.value = next.toLocaleString('ko-KR');
      }
      calculate();
    });
  });

  copyBtn.addEventListener('click', () => {
    const text = `[2027 4대 보험 계산 결과]\n월 보수액: ${salaryInput.value || 0}원\n근로자 합계: ${ftEmp.textContent}\n사업주 합계: ${ftEr.textContent}\n총 납부액: ${ftAll.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('4대 보험 내역이 복사되었습니다.');
    });
  });

  calculate();
});
