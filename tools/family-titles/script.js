document.addEventListener('DOMContentLoaded', () => {
  window.Dozinavi.mountToolChrome('family-titles');

  const BRANCH_LABELS = {
    paternal: '친가 (아버지 쪽)',
    maternal: '외가 (어머니 쪽)',
    husband: '시가 (남편 쪽)',
    wife: '처가 (아내 쪽)',
  };

  const GEN_ORDER = [
    { key: 'g2', label: '조부모 세대 (윗대)' },
    { key: 'g1', label: '부모 · 삼촌 · 고모 · 이모 세대' },
    { key: 'g0', label: '나 · 형제 · 배우자 · 사촌 세대' },
    { key: 'g-1', label: '자녀 · 조카 세대' },
  ];

  // call/refer/reverse can be string or { male, female }
  const FAMILY_DATA = [
    // --- 친가 (paternal) ---
    {
      id: 'p-ggrand',
      branch: 'paternal',
      gen: 'g2',
      relation: '할아버지의 부모',
      chon: '3촌',
      chonDesc: '3촌 (직계 존속)',
      call: '증조할아버지 · 증조할머니',
      refer: '증조부, 증조모',
      reverse: '증손주, 이름',
      tip: '할아버지·할머니의 부모님으로, 집안에 따라 큰할아버지·큰할머니로 부르기도 합니다.',
      keywords: ['증조부', '증조모', '증조할아버지', '증조할머니'],
    },
    {
      id: 'p-grand',
      branch: 'paternal',
      gen: 'g2',
      relation: '아버지의 부모',
      chon: '2촌',
      chonDesc: '2촌 (직계 존속)',
      call: '할아버지 · 할머니',
      refer: '조부, 조모',
      reverse: '손주, 이름',
      tip: '친가 조부모님입니다. 남에게 낮춰 말할 때는 "할아버지/할머니" 또는 "조부님"이라고 합니다.',
      keywords: ['할아버지', '할머니', '조부', '조모', '친조부모'],
    },
    {
      id: 'p-father',
      branch: 'paternal',
      gen: 'g1',
      relation: '아버지 · 어머니',
      chon: '1촌',
      chonDesc: '1촌 (직계 존속)',
      call: '아버지(아빠) · 어머니(엄마)',
      refer: '아버지, 어머니',
      reverse: '아들, 딸, 이름',
      tip: '직계 1촌입니다. 다른 사람에게 말할 때는 "저희 아버지/어머니"가 자연스럽습니다.',
      keywords: ['아빠', '엄마', '부모님', '부친', '모친'],
    },
    {
      id: 'p-biguncle',
      branch: 'paternal',
      gen: 'g1',
      relation: '아버지의 형',
      chon: '3촌',
      chonDesc: '3촌 (방계 혈족)',
      call: '큰아버지 · 백부님',
      refer: '큰아버지, 백부',
      reverse: '조카, 이름',
      tip: '아버지보다 연상인 형님입니다. 배우자는 "큰어머니(백모님)"로 부릅니다.',
      keywords: ['백부', '큰아빠', '아빠 형'],
    },
    {
      id: 'p-bigaunt',
      branch: 'paternal',
      gen: 'g1',
      relation: '아버지 형의 부인',
      chon: '3촌',
      chonDesc: '3촌 (혈족의 배우자)',
      call: '큰어머니 · 백모님',
      refer: '큰어머니, 백모',
      reverse: '조카, 이름',
      tip: '큰아버지의 배우자입니다.',
      keywords: ['백모', '큰엄마', '아빠 형수'],
    },
    {
      id: 'p-smalluncle',
      branch: 'paternal',
      gen: 'g1',
      relation: '아버지의 남동생',
      chon: '3촌',
      chonDesc: '3촌 (방계 혈족)',
      call: '작은아버지 · 삼촌',
      refer: '작은아버지, 숙부, 삼촌',
      reverse: '조카, 이름',
      tip: '미혼일 때는 보통 "삼촌", 결혼 후에는 "작은아버지(숙부님)"로 부르는 것이 일반적입니다.',
      keywords: ['숙부', '삼촌', '작은아빠', '아빠 남동생'],
    },
    {
      id: 'p-smallaunt',
      branch: 'paternal',
      gen: 'g1',
      relation: '아버지 남동생의 부인',
      chon: '3촌',
      chonDesc: '3촌 (혈족의 배우자)',
      call: '작은어머니 · 숙모님',
      refer: '작은어머니, 숙모',
      reverse: '조카, 이름',
      tip: '작은아버지(삼촌)의 배우자입니다.',
      keywords: ['숙모', '작은엄마', '삼촌 부인', '아빠 제수'],
    },
    {
      id: 'p-gomo',
      branch: 'paternal',
      gen: 'g1',
      relation: '아버지의 누나·여동생',
      chon: '3촌',
      chonDesc: '3촌 (방계 혈족)',
      call: '고모 · 고모님',
      refer: '고모',
      reverse: '조카, 이름',
      tip: '아버지의 여자 형제입니다. 여러 명이면 큰고모, 작은고모, 막내고모로 구분합니다.',
      keywords: ['고모', '아빠 누나', '아빠 여동생'],
    },
    {
      id: 'p-gomobu',
      branch: 'paternal',
      gen: 'g1',
      relation: '고모의 남편',
      chon: '3촌',
      chonDesc: '3촌 (혈족의 배우자)',
      call: '고모부 · 고모부님',
      refer: '고모부',
      reverse: '조카, 이름',
      tip: '아버지 여자 형제의 남편입니다.',
      keywords: ['고모부', '고모 남편'],
    },
    {
      id: 'p-dangsook',
      branch: 'paternal',
      gen: 'g1',
      relation: '아버지의 사촌 (형제)',
      chon: '5촌',
      chonDesc: '5촌 (방계 혈족)',
      call: '당숙 · 오촌 아저씨',
      refer: '당숙, 5촌 아저씨',
      reverse: '당질, 조카',
      tip: '아버지의 사촌 남자는 "당숙(5촌 아저씨)", 배우자는 "당숙모(5촌 아주머니)"라 부릅니다.',
      keywords: ['당숙', '당숙모', '5촌', '오촌'],
    },
    {
      id: 'p-obro',
      branch: 'paternal',
      gen: 'g0',
      relation: '나의 손위 남자 형제',
      chon: '2촌',
      chonDesc: '2촌 (방계 혈족)',
      call: { male: '형 · 형님', female: '오빠' },
      refer: { male: '형', female: '오빠' },
      reverse: '동생, 이름',
      tip: '본인이 남성이면 "형", 여성이면 "오빠"라고 부릅니다.',
      keywords: ['형', '오빠', '형님'],
    },
    {
      id: 'p-obro-wife',
      branch: 'paternal',
      gen: 'g0',
      relation: '형·오빠의 부인',
      chon: '2촌',
      chonDesc: '2촌 (혈족의 배우자)',
      call: { male: '형수님 · 아주머니', female: '올케 · 새언니' },
      refer: { male: '형수', female: '올케, 새언니' },
      reverse: { male: '도련님, 서방님', female: '아가씨, 형님' },
      tip: '남동생은 "형수님", 여동생은 "올케" 또는 "새언니(언니)"라고 부릅니다.',
      keywords: ['형수', '형수님', '올케', '새언니', '오빠 부인', '형 부인'],
    },
    {
      id: 'p-osis',
      branch: 'paternal',
      gen: 'g0',
      relation: '나의 손위 여자 형제',
      chon: '2촌',
      chonDesc: '2촌 (방계 혈족)',
      call: { male: '누나 · 누님', female: '언니' },
      refer: { male: '누나', female: '언니' },
      reverse: '동생, 이름',
      tip: '본인이 남성이면 "누나", 여성이면 "언니"라고 부릅니다.',
      keywords: ['누나', '언니', '누님'],
    },
    {
      id: 'p-osis-husb',
      branch: 'paternal',
      gen: 'g0',
      relation: '누나·언니의 남편',
      chon: '2촌',
      chonDesc: '2촌 (혈족의 배우자)',
      call: { male: '매형 · 자형', female: '형부' },
      refer: { male: '매형', female: '형부' },
      reverse: { male: '처남', female: '처제' },
      tip: '남동생은 누나 남편을 "매형", 여동생은 언니 남편을 "형부"라고 부릅니다.',
      keywords: ['매형', '형부', '누나 남편', '언니 남편'],
    },
    {
      id: 'p-ybro-wife',
      branch: 'paternal',
      gen: 'g0',
      relation: '남동생의 부인',
      chon: '2촌',
      chonDesc: '2촌 (혈족의 배우자)',
      call: { male: '제수씨 · 계수씨', female: '올케' },
      refer: { male: '제수', female: '올케' },
      reverse: { male: '아주버님', female: '형님' },
      tip: '형은 남동생 부인을 "제수씨", 누나는 "올케"라고 부릅니다.',
      keywords: ['제수씨', '올케', '남동생 부인', '계수씨'],
    },
    {
      id: 'p-ysis-husb',
      branch: 'paternal',
      gen: 'g0',
      relation: '여동생의 남편',
      chon: '2촌',
      chonDesc: '2촌 (혈족의 배우자)',
      call: { male: '매제 · OO 서방', female: '제부 · OO 서방' },
      refer: { male: '매제', female: '제부' },
      reverse: { male: '형님, 처남', female: '처형' },
      tip: '오빠는 여동생 남편을 "매제", 언니는 "제부"라고 부릅니다.',
      keywords: ['매제', '제부', '여동생 남편'],
    },
    {
      id: 'p-cousin',
      branch: 'paternal',
      gen: 'g0',
      relation: '큰아버지·작은아버지·고모의 자녀',
      chon: '4촌',
      chonDesc: '4촌 (방계 혈족)',
      call: { male: '사촌 형·누나·동생', female: '사촌 오빠·언니·동생' },
      refer: '사촌, 고종사촌',
      reverse: '사촌',
      tip: '고모의 자녀는 "고종사촌", 큰·작은아버지 자녀는 "친사촌(종형제)"이라고 합니다.',
      keywords: ['사촌', '고종사촌', '4촌'],
    },
    {
      id: 'p-nephew',
      branch: 'paternal',
      gen: 'g-1',
      relation: '형제·자매의 자녀',
      chon: '3촌',
      chonDesc: '3촌 (방계 비속)',
      call: '조카 · 이름',
      refer: '조카, 질녀',
      reverse: { male: '큰아버지, 삼촌, 외삼촌', female: '고모, 이모' },
      tip: '나와 조카 사이는 3촌입니다. 사촌의 자녀는 "당질(5촌 조카)"입니다.',
      keywords: ['조카', '질녀', '생질', '5촌 조카'],
    },

    // --- 외가 (maternal) ---
    {
      id: 'm-grand',
      branch: 'maternal',
      gen: 'g2',
      relation: '어머니의 부모',
      chon: '2촌',
      chonDesc: '2촌 (직계 존속)',
      call: '외할아버지 · 외할머니',
      refer: '외조부, 외조모',
      reverse: '외손주, 이름',
      tip: '어머니의 부모님입니다. 친근하게 "할아버지·할머니"라고 부르는 가정도 많습니다.',
      keywords: ['외할아버지', '외할머니', '외조부모', '엄마 부모'],
    },
    {
      id: 'm-uncle',
      branch: 'maternal',
      gen: 'g1',
      relation: '어머니의 오빠·남동생',
      chon: '3촌',
      chonDesc: '3촌 (방계 혈족)',
      call: '외삼촌 · 외숙부님',
      refer: '외삼촌, 외숙',
      reverse: '조카, 이름',
      tip: '어머니의 남자 형제입니다. 여러 명이면 큰외삼촌, 작은외삼촌으로 부릅니다.',
      keywords: ['외삼촌', '외숙부', '엄마 오빠', '엄마 남동생'],
    },
    {
      id: 'm-uncle-wife',
      branch: 'maternal',
      gen: 'g1',
      relation: '외삼촌의 부인',
      chon: '3촌',
      chonDesc: '3촌 (혈족의 배우자)',
      call: '외숙모 · 외숙모님',
      refer: '외숙모',
      reverse: '조카, 이름',
      tip: '어머니 오빠·남동생의 배우자입니다.',
      keywords: ['외숙모', '엄마 오빠 부인', '외삼촌 부인'],
    },
    {
      id: 'm-imo',
      branch: 'maternal',
      gen: 'g1',
      relation: '어머니의 언니·여동생',
      chon: '3촌',
      chonDesc: '3촌 (방계 혈족)',
      call: '이모 · 이모님',
      refer: '이모',
      reverse: '조카, 이름',
      tip: '어머니의 여자 형제입니다. 큰이모, 작은이모, 막내이모로 구분합니다.',
      keywords: ['이모', '엄마 언니', '엄마 여동생'],
    },
    {
      id: 'm-imobu',
      branch: 'maternal',
      gen: 'g1',
      relation: '이모의 남편',
      chon: '3촌',
      chonDesc: '3촌 (혈족의 배우자)',
      call: '이모부 · 이모부님',
      refer: '이모부',
      reverse: '조카, 이름',
      tip: '어머니 여자 형제의 남편입니다.',
      keywords: ['이모부', '이모 남편'],
    },
    {
      id: 'm-cousin',
      branch: 'maternal',
      gen: 'g0',
      relation: '외삼촌·이모의 자녀',
      chon: '4촌',
      chonDesc: '4촌 (방계 혈족)',
      call: { male: '사촌 형·누나·동생', female: '사촌 오빠·언니·동생' },
      refer: '외사촌, 이종사촌',
      reverse: '사촌',
      tip: '외삼촌 자녀는 "외사촌", 이모 자녀는 "이종사촌"이라고 구분해 지칭합니다.',
      keywords: ['외사촌', '이종사촌', '이모 아들', '외삼촌 딸'],
    },

    // --- 시가 (husband) ---
    {
      id: 'h-parents',
      branch: 'husband',
      gen: 'g1',
      relation: '남편의 부모',
      chon: '1촌',
      chonDesc: '1촌 (배우자의 직계존속)',
      call: '아버님 · 어머님',
      refer: '시아버지, 시어머니',
      reverse: '며느리, 새아가, 이름',
      tip: '직접 부를 때는 "아버님·어머님", 남에게 말할 때는 "시아버님·시어머님"이라 합니다.',
      keywords: ['시아버지', '시어머니', '시부모', '아버님', '어머님'],
    },
    {
      id: 'h-obro',
      branch: 'husband',
      gen: 'g0',
      relation: '남편의 형',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '아주버님',
      refer: '시숙, 아주버님',
      reverse: '제수씨, OO 엄마',
      tip: '남편보다 나이가 많은 형님입니다. 호칭은 "아주버님"이 표준입니다.',
      keywords: ['아주버님', '남편 형', '시숙'],
    },
    {
      id: 'h-obro-wife',
      branch: 'husband',
      gen: 'g0',
      relation: '남편 형의 부인 (손위 동서)',
      chon: '2촌',
      chonDesc: '인척 (동서)',
      call: '형님',
      refer: '손위 동서, 형님',
      reverse: '동서',
      tip: '나이가 나보다 어려도 남편 형의 부인이면 "형님"이라고 부르는 것이 전통 예절입니다.',
      keywords: ['형님', '동서', '남편 형 부인', '손위 동서'],
    },
    {
      id: 'h-ybro',
      branch: 'husband',
      gen: 'g0',
      relation: '남편의 남동생',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '도련님 (미혼) · 서방님 (기혼)',
      refer: '시동생, 도련님, 서방님',
      reverse: '형수님',
      tip: '국립국어원 권장안으로는 "OO 씨" 또는 미혼 "도련님" / 기혼 "서방님"을 사용합니다.',
      keywords: ['도련님', '서방님', '시동생', '남편 남동생'],
    },
    {
      id: 'h-ybro-wife',
      branch: 'husband',
      gen: 'g0',
      relation: '남편 남동생의 부인 (손아래 동서)',
      chon: '2촌',
      chonDesc: '인척 (동서)',
      call: '동서',
      refer: '손아래 동서, 동서',
      reverse: '형님',
      tip: '시동생의 배우자는 "동서" 또는 자녀 이름을 붙여 "OO 엄마"로 부릅니다.',
      keywords: ['동서', '손아래 동서', '시동생 부인'],
    },
    {
      id: 'h-osis',
      branch: 'husband',
      gen: 'g0',
      relation: '남편의 누나',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '형님',
      refer: '시누이, 형님',
      reverse: '올케',
      tip: '남편의 누나는 "형님"으로 부르며, 남편 누나의 남편은 "아주버님"이라 합니다.',
      keywords: ['시누이', '남편 누나', '형님'],
    },
    {
      id: 'h-ysis',
      branch: 'husband',
      gen: 'g0',
      relation: '남편의 여동생',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '아가씨 · OO 씨',
      refer: '시누이, 아가씨',
      reverse: '새언니, 언니, 올케',
      tip: '남편의 여동생은 "아가씨" 또는 "OO 씨", 그의 남편은 "서방님"이라 부릅니다.',
      keywords: ['아가씨', '시누이', '남편 여동생'],
    },

    // --- 처가 (wife) ---
    {
      id: 'w-parents',
      branch: 'wife',
      gen: 'g1',
      relation: '아내의 부모',
      chon: '1촌',
      chonDesc: '1촌 (배우자의 직계존속)',
      call: '장인어른(아버님) · 장모님(어머님)',
      refer: '장인, 장모',
      reverse: 'OO 서방, 사위, 자네',
      tip: '직접 부를 때는 "장인어른·장모님" 또는 친근하게 "아버님·어머님" 모두 표준입니다.',
      keywords: ['장인어른', '장모님', '처부모', '아내 부모'],
    },
    {
      id: 'w-obro',
      branch: 'wife',
      gen: 'g0',
      relation: '아내의 오빠',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '형님',
      refer: '손위 처남, 형님',
      reverse: '매제, OO 서방',
      tip: '아내의 오빠는 "형님", 그의 부인은 "아주머니"로 부르는 것이 표준입니다.',
      keywords: ['처남', '형님', '아내 오빠'],
    },
    {
      id: 'w-ybro',
      branch: 'wife',
      gen: 'g0',
      relation: '아내의 남동생',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '처남',
      refer: '처남',
      reverse: '매형',
      tip: '아내의 남동생은 "처남", 그의 부인은 "처남댁"이라 부릅니다.',
      keywords: ['처남', '처남댁', '아내 남동생'],
    },
    {
      id: 'w-osis',
      branch: 'wife',
      gen: 'g0',
      relation: '아내의 언니',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '처형',
      refer: '처형',
      reverse: '제부, OO 서방',
      tip: '아내의 언니는 "처형", 처형의 남편은 "형님" 또는 "동서"라고 부릅니다.',
      keywords: ['처형', '아내 언니', '동서'],
    },
    {
      id: 'w-ysis',
      branch: 'wife',
      gen: 'g0',
      relation: '아내의 여동생',
      chon: '2촌',
      chonDesc: '2촌 (배우자의 혈족)',
      call: '처제',
      refer: '처제',
      reverse: '형부',
      tip: '아내의 여동생은 "처제", 처제의 남편은 "동서" 또는 "OO 서방"이라 부릅니다.',
      keywords: ['처제', '아내 여동생', '동서'],
    },
  ];

  // State
  let gender = 'male';
  let branch = 'paternal';
  let selectedId = 'p-biguncle';

  const genderBtns = document.querySelectorAll('[data-gender]');
  const branchBtns = document.querySelectorAll('[data-branch]');
  const searchInput = document.getElementById('searchInput');
  const treeContainer = document.getElementById('treeContainer');
  const emptySearch = document.getElementById('emptySearch');

  const detailBranch = document.getElementById('detailBranch');
  const detailChon = document.getElementById('detailChon');
  const detailRelation = document.getElementById('detailRelation');
  const detailCall = document.getElementById('detailCall');
  const detailRefer = document.getElementById('detailRefer');
  const detailReverse = document.getElementById('detailReverse');
  const detailChonText = document.getElementById('detailChonText');
  const detailTip = document.getElementById('detailTip');
  const copyBtn = document.getElementById('copyBtn');

  function resolveText(val) {
    if (typeof val === 'string') return val;
    return val[gender] || val.male;
  }

  function getFiltered() {
    const q = searchInput.value.trim().toLowerCase();
    return FAMILY_DATA.filter((item) => {
      if (!q && branch !== 'all' && item.branch !== branch) return false;
      if (!q) return true;
      const haystack = [
        item.relation,
        resolveText(item.call),
        resolveText(item.refer),
        item.chon,
        BRANCH_LABELS[item.branch],
        ...(item.keywords || []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderDetail() {
    const item = FAMILY_DATA.find((d) => d.id === selectedId) || FAMILY_DATA[0];
    if (!item) return;

    detailBranch.textContent = BRANCH_LABELS[item.branch];
    detailChon.textContent = item.chon;
    detailRelation.textContent = item.relation;
    detailCall.textContent = resolveText(item.call);
    detailRefer.textContent = resolveText(item.refer);
    detailReverse.textContent = resolveText(item.reverse);
    detailChonText.textContent = item.chonDesc;
    detailTip.textContent = item.tip;
  }

  function renderTree() {
    const items = getFiltered();
    if (!items.length) {
      treeContainer.innerHTML = '';
      emptySearch.hidden = false;
      return;
    }

    emptySearch.hidden = true;
    if (!items.some((i) => i.id === selectedId)) {
      selectedId = items[0].id;
    }

    const html = GEN_ORDER.map((gen) => {
      const genItems = items.filter((i) => i.gen === gen.key);
      if (!genItems.length) return '';
      return `
        <div class="ft-gen-group">
          <div class="ft-gen-header">${gen.label}</div>
          <div class="ft-node-grid">
            ${genItems
              .map(
                (item) => `
              <button type="button" class="ft-node ${item.id === selectedId ? 'selected' : ''}" data-id="${item.id}">
                <div class="ft-node-top">
                  <span class="ft-node-rel">${item.relation}</span>
                  <span class="ft-node-chon">${item.chon}</span>
                </div>
                <div class="ft-node-call">${resolveText(item.call)}</div>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }).join('');

    treeContainer.innerHTML = html;
    renderDetail();
  }

  genderBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      gender = btn.dataset.gender;
      genderBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      // Helpful UX: if user switches to female and was on 'wife' branch, stay or let them pick
      renderTree();
    });
  });

  branchBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      branch = btn.dataset.branch;
      searchInput.value = '';
      branchBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderTree();
    });
  });

  searchInput.addEventListener('input', renderTree);

  treeContainer.addEventListener('click', (e) => {
    const node = e.target.closest('.ft-node');
    if (!node) return;
    selectedId = node.dataset.id;
    treeContainer.querySelectorAll('.ft-node').forEach((n) => {
      n.classList.toggle('selected', n.dataset.id === selectedId);
    });
    renderDetail();
  });

  copyBtn.addEventListener('click', () => {
    const text = `[가족 호칭 정보]\n관계: ${detailRelation.textContent} (${detailBranch.textContent}, ${detailChonText.textContent})\n부르는 말(호칭): ${detailCall.textContent}\n남에게 말할 때(지칭): ${detailRefer.textContent}\n상대가 나를 부를 때: ${detailReverse.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
      window.Dozinavi.showToast('호칭 정보가 복사되었습니다.');
    });
  });

  renderTree();
});
