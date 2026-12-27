document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('emergency-welfare');

  const crisisSelect = document.getElementById('crisisSelect');
  const incomeField = document.getElementById('incomeField');
  const incomeSelect = document.getElementById('incomeSelect');
  const resultBox = document.getElementById('resultBox');
  const copy129Btn = document.getElementById('copy129Btn');

  function evaluate() {
    const crisis = crisisSelect.value;
    const income = incomeSelect.value;

    incomeField.hidden = crisis !== 'yes';

    if (!crisis) {
      resultBox.hidden = true;
      return;
    }

    resultBox.hidden = false;
    resultBox.className = 'dn-status-box';

    if (crisis === 'no') {
      resultBox.classList.add('no');
      resultBox.textContent = '긴급복지지원은 갑작스러운 위기 사유가 발생한 가구가 대상입니다. 기초생활보장 등 일반 복지 제도를 확인해 보세요.';
      return;
    }

    if (!income) {
      resultBox.hidden = true;
      return;
    }

    if (income === 'no') {
      resultBox.classList.add('warn');
      resultBox.textContent = '소득 기준(중위소득 75% 이하)을 초과하나, 지자체별 특례 기준이 있을 수 있으니 129 또는 관할 주민센터에 상담해 보시기 바랍니다.';
    } else {
      resultBox.classList.add('ok');
      resultBox.textContent = '긴급복지지원 대상 가능성이 높습니다! 지체 없이 보건복지상담센터(129) 또는 관할 행정복지센터에 연락해 선지원을 문의하세요.';
    }
  }

  crisisSelect.addEventListener('change', evaluate);
  incomeSelect.addEventListener('change', evaluate);

  copy129Btn.addEventListener('click', () => {
    navigator.clipboard.writeText('129').then(() => {
      window.Dozinavi.showToast('보건복지상담센터 번호(129)가 복사되었습니다.');
    });
  });
});
