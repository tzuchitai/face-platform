// ══════════════════════════════════════════
//  FACE Platform — Shared JS
// ══════════════════════════════════════════

// ── Language ──
const I18N = {
  zh: {
    nav_home: '首頁', nav_education: '教育中心', nav_research: '研究收案',
    nav_stats: '統計分析', nav_about: '關於聯盟',
    btn_add: '＋ 新增病例', btn_export: '⬇ 匯出 CSV',
    lang: 'EN',
    footer_copy: '© 2025 貓眼科疾病聯盟研究平台 (FACE). 版權所有。',
    footer_disclaimer: '本平台資料僅供研究用途，不作為臨床診療依據。',
  },
  en: {
    nav_home: 'Home', nav_education: 'Education', nav_research: 'Case Entry',
    nav_stats: 'Statistics', nav_about: 'About',
    btn_add: '+ New Case', btn_export: '⬇ Export CSV',
    lang: '中文',
    footer_copy: '© 2025 Feline Alliance for Cat Eye Disease (FACE). All rights reserved.',
    footer_disclaimer: 'Data on this platform is for research purposes only and should not be used as clinical guidance.',
  }
};

let currentLang = localStorage.getItem('face_lang') || 'zh';
function t(key) { return (I18N[currentLang] || I18N.zh)[key] || key; }
function toggleLang() {
  currentLang = currentLang === 'zh' ? 'en' : 'zh';
  localStorage.setItem('face_lang', currentLang);
  location.reload();
}

// ── Data Store ──
const STORE_KEY = 'face_cases_v2';
function getCases() { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); }
function saveCases(arr) { localStorage.setItem(STORE_KEY, JSON.stringify(arr)); }

// ── Navigation helpers ──
function navTo(page) { window.location.href = page; }

// ── PCR tag ──
function pcrTag(val) {
  if (val === '陽性') return '<span class="tag tag-pos">陽性</span>';
  if (val === '陰性') return '<span class="tag tag-neg">陰性</span>';
  return '<span class="tag tag-unknown">未檢</span>';
}

// ── Prevalence helpers ──
function pcrRate(arr, key) {
  const tested = arr.filter(c => c.pcr && c.pcr[key] && c.pcr[key] !== '未檢');
  const pos = tested.filter(c => c.pcr[key] === '陽性').length;
  const rate = tested.length ? (pos / tested.length * 100).toFixed(1) : '—';
  return { n: arr.length, tested: tested.length, pos, rate };
}
function rateCell(r) {
  const pct = parseFloat(r.rate);
  let cls = '';
  if (!isNaN(pct)) cls = pct >= 35 ? 'pct-high' : pct >= 18 ? 'pct-mid' : 'pct-low';
  return `<td class="${cls}" style="text-align:center">${r.pos}/${r.n}<br><small style="color:var(--muted)">(${r.rate}%)</small></td>`;
}

// ── Export CSV ──
function exportCSV() {
  const cases = getCases();
  if (!cases.length) { alert('尚無資料可匯出'); return; }
  const headers = ['病例編號','中心','日期','分組','年齡層','性別結紮','品種','生活型態','同居貓數','疫苗','診斷','FHV-1','FCV','C.felis','M.felis','眼分泌物','結膜充血','角膜混濁','角膜潰瘍','眼壓','STT','體溫','食慾','精神'];
  const rows = cases.map(c => [
    c.id, c.site, c.date, c.group, c.age, c.sex,
    c.breed + (c.breedName ? '(' + c.breedName + ')' : ''),
    c.indoor, c.cats, c.vacc,
    (c.diagnosis || []).join(';'),
    c.pcr?.fhv1 || '', c.pcr?.fcv || '', c.pcr?.cf || '', c.pcr?.mf || '',
    c.scores?.discharge ?? '', c.scores?.conjunctiva ?? '',
    c.scores?.cornea ?? '', c.scores?.ulcer ?? '',
    c.scores?.iop || '', c.scores?.stt || '',
    c.temp || '', c.hyporexia || '', c.lethargy || ''
  ].map(v => `"${String(v).replace(/"/g, '""')}"`));
  const csv = '﻿' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })),
    download: `FACE_data_${new Date().toISOString().slice(0, 10)}.csv`
  });
  a.click();
}

// ── Shared nav render ──
function renderNav(activePage) {
  const pages = [
    { key: 'home', label: t('nav_home'), href: 'index.html' },
    { key: 'education', label: t('nav_education'), href: 'education.html' },
    { key: 'research', label: t('nav_research'), href: 'research.html' },
    { key: 'stats', label: t('nav_stats'), href: 'stats.html' },
    { key: 'about', label: t('nav_about'), href: 'about.html' },
  ];
  const navEl = document.getElementById('main-nav');
  if (!navEl) return;
  navEl.innerHTML = `
    <div class="nav-inner">
      <div class="nav-logo" onclick="navTo('index.html')" style="cursor:pointer">
        🐱 <span>FACE</span> Platform
      </div>
      <nav class="nav-links">
        ${pages.map(p => `<button class="nav-link ${p.key === activePage ? 'active' : ''}" onclick="navTo('${p.href}')">${p.label}</button>`).join('')}
      </nav>
      <div class="nav-right">
        <span style="font-size:12px;color:rgba(255,255,255,.6);margin-right:4px">
          <span style="color:var(--gold)">●</span> ${getCases().length} 筆收案
        </span>
        <button class="lang-toggle" onclick="toggleLang()">${t('lang')}</button>
      </div>
    </div>`;
}

// ── Shared footer render ──
function renderFooter() {
  const el = document.getElementById('main-footer');
  if (!el) return;
  el.innerHTML = `
    <div class="container-wide">
      <div class="footer-grid">
        <div>
          <div class="footer-logo">🐱 <span>FACE</span> Platform</div>
          <div class="footer-desc">
            貓眼科疾病聯盟研究平台（Feline Alliance for Cat Eye disease）<br>
            多中心橫斷面流行病學研究・教育・資料收集
          </div>
        </div>
        <div>
          <div class="footer-heading">研究資源</div>
          <ul class="footer-links">
            <li><a onclick="navTo('research.html')" href="#">研究收案系統</a></li>
            <li><a onclick="navTo('stats.html')" href="#">統計分析平台</a></li>
            <li><a onclick="navTo('about.html')" href="#">研究方法說明</a></li>
          </ul>
        </div>
        <div>
          <div class="footer-heading">教育資源</div>
          <ul class="footer-links">
            <li><a onclick="navTo('education.html#conjunctivitis')" href="#">結膜炎</a></li>
            <li><a onclick="navTo('education.html#keratitis')" href="#">角膜炎</a></li>
            <li><a onclick="navTo('education.html#uveitis')" href="#">葡萄膜炎</a></li>
            <li><a onclick="navTo('education.html#glaucoma')" href="#">青光眼</a></li>
          </ul>
        </div>
        <div>
          <div class="footer-heading">聯盟資訊</div>
          <ul class="footer-links">
            <li><a onclick="navTo('about.html')" href="#">關於聯盟</a></li>
            <li><a onclick="navTo('about.html#protocol')" href="#">研究計畫書</a></li>
            <li><a onclick="navTo('about.html#centers')" href="#">加入聯盟</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>${t('footer_copy')}</span>
        <span>${t('footer_disclaimer')}</span>
      </div>
    </div>`;
}

// Auto-init
document.addEventListener('DOMContentLoaded', () => {
  renderFooter();
});
