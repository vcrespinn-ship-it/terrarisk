'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const MVP_BASE = (document.body && document.body.dataset.mvpBase) || './mvp/';

  // Mobile drawer
  const burgerBtn = document.getElementById('burger-btn');
  const mDrawer = document.getElementById('m-drawer');
  const mBackdrop = document.getElementById('m-backdrop');
  function toggleMobile(force) {
    const open = typeof force === 'boolean' ? force : !mDrawer.classList.contains('open');
    mDrawer.classList.toggle('open', open);
    mBackdrop.classList.toggle('open', open);
    burgerBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    burgerBtn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    burgerBtn.innerHTML = open
      ? '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
      : '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  }
  burgerBtn.addEventListener('click', () => toggleMobile());
  mBackdrop.addEventListener('click', () => toggleMobile(false));
  mDrawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMobile(false)));
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && mDrawer.classList.contains('open')) toggleMobile(false); });

  // SVG inline status icons (strictly paired with text)
  const ICO_OK = '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const ICO_WARN = '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  const ICO_BAD = '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';

  // Working Hero Simulator (exact canonical engine outputs)
  const HERO = {
    plaine: {
      an13: {
        net: '+22\u00A0703 €', pmLbl: 'Point mort Blé', pm: '180,7 €/t', score: '94 / 100',
        note: 'Cas type Plaine 160 ha · Scope 3 séparé du LBC sols (161,7 tCO₂/an)',
        bars: [
          { l: 'Avant aides', v: -8014, c: '#9B1C1C' },
          { l: 'PAC/Lég.', v: 13496, c: '#0F5132' },
          { l: 'PSE Eau', v: 7200, c: '#0F5132' },
          { l: 'Scope 3', v: 7361, c: '#0F5132' },
          { l: 'LBC/Prêt', v: 2660, c: '#0F5132' },
          { l: 'Net', v: 22703, c: '#10253A', total: true }
        ]
      },
      an4: {
        net: '+38\u00A0077 €', pmLbl: 'Point mort Blé', pm: '169,4 €/t', score: '100 / 100',
        note: 'Cas type Plaine 160 ha stabilisé · -26,3 €/t vs S0 (195,7 €/t)',
        bars: [
          { l: 'Avant aides', v: 6885, c: '#4D575E' },
          { l: 'PAC/Lég.', v: 13496, c: '#0F5132' },
          { l: 'PSE Eau', v: 7200, c: '#0F5132' },
          { l: 'Scope 3', v: 7837, c: '#0F5132' },
          { l: 'LBC/Prêt', v: 2660, c: '#0F5132' },
          { l: 'Net', v: 38077, c: '#10253A', total: true }
        ]
      }
    },
    bocage: {
      an13: {
        net: '+15\u00A0234 €', pmLbl: 'Point mort Lait', pm: '452,1 €/kL', score: '73 / 100',
        note: 'Cas type Bocage 80 VL · PSE retenu, Bonus Haies écarté (167,4 tCO₂/an)',
        bars: [
          { l: 'Avant aides', v: -13240, c: '#9B1C1C' },
          { l: 'PAC/Mét.', v: 8790, c: '#0F5132' },
          { l: 'PSE', v: 7700, c: '#0F5132' },
          { l: 'Lait S3', v: 9975, c: '#0F5132' },
          { l: 'SYMB.', v: 2009, c: '#0F5132' },
          { l: 'Net', v: 15234, c: '#10253A', total: true }
        ]
      },
      an4: {
        net: '+34\u00A0050 €', pmLbl: 'Point mort Lait', pm: '425,4 €/kL', score: '94 / 100',
        note: 'Cas type Bocage 80 VL stabilisé · -44,7 €/kL vs S0 (470,1 €/kL)',
        bars: [
          { l: 'Avant aides', v: 5261, c: '#4D575E' },
          { l: 'PAC/Mét.', v: 8790, c: '#0F5132' },
          { l: 'PSE', v: 7700, c: '#0F5132' },
          { l: 'Lait S3', v: 10290, c: '#0F5132' },
          { l: 'SYMB.', v: 2010, c: '#0F5132' },
          { l: 'Net', v: 34050, c: '#10253A', total: true }
        ]
      }
    }
  };

  let hFarm = 'plaine';
  let hPh = 'an13';

  function renderHero() {
    const d = HERO[hFarm][hPh];
    document.getElementById('hp-plaine').classList.toggle('active', hFarm === 'plaine');
    document.getElementById('hp-bocage').classList.toggle('active', hFarm === 'bocage');
    document.getElementById('hp-an13').classList.toggle('active', hPh === 'an13');
    document.getElementById('hp-an4').classList.toggle('active', hPh === 'an4');
    document.getElementById('hp-net').textContent = d.net;
    document.getElementById('hp-pm-lbl').textContent = d.pmLbl;
    document.getElementById('hp-pm').textContent = d.pm;
    document.getElementById('hp-score').textContent = d.score;
    document.getElementById('hp-note').textContent = d.note;
    document.getElementById('hp-link').href = `${MVP_BASE}?farm=${hFarm}`;

    let run = 0;
    const bars = d.bars.map((b, i) => {
      if (i === 0) { run = b.v; return { ...b, y0: Math.min(0, b.v), y1: Math.max(0, b.v) }; }
      if (b.total) return { ...b, y0: Math.min(0, b.v), y1: Math.max(0, b.v) };
      const prev = run; run += b.v;
      return { ...b, y0: prev, y1: run };
    });
    const ys = bars.flatMap(b => [b.y0, b.y1, 0]);
    const maxV = Math.max(...ys, 25000) * 1.18;
    const minV = Math.min(...ys, -5000) * 1.25;
    const W = 490, H = 184, pL = 16, pR = 16, pT = 22, pB = 28;
    const yS = v => pT + ((maxV - v) / (maxV - minV)) * (H - pT - pB);
    const y0 = yS(0);
    const step = (W - pL - pR) / bars.length;
    const bw = step * 0.52;

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<line x1="${pL}" y1="${y0.toFixed(1)}" x2="${W - pR}" y2="${y0.toFixed(1)}" stroke="#B9B7AE" stroke-width="1.2"/>`;
    bars.forEach((b, i) => {
      const cx = pL + i * step + step / 2;
      const top = yS(Math.max(b.y0, b.y1));
      const bot = yS(Math.min(b.y0, b.y1));
      const h = Math.max(4, bot - top);
      svg += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${b.c}"/>`;
      const txt = (b.v > 0 && i > 0 && !b.total ? '+' : '') + (b.v / 1000).toFixed(1) + 'k';
      const ly = b.v < 0 ? bot + 14 : top - 6;
      svg += `<text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-family="Source Sans 3, sans-serif" font-size="11" font-weight="700" fill="${b.c}">${txt}</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - 7}" text-anchor="middle" font-family="Source Sans 3, sans-serif" font-size="11" font-weight="600" fill="#374147">${b.l}</text>`;
    });
    svg += `</svg>`;
    document.getElementById('hp-svg').innerHTML = svg;
  }

  document.getElementById('hp-plaine').addEventListener('click', () => { hFarm = 'plaine'; renderHero(); });
  document.getElementById('hp-bocage').addEventListener('click', () => { hFarm = 'bocage'; renderHero(); });
  document.getElementById('hp-an13').addEventListener('click', () => { hPh = 'an13'; renderHero(); });
  document.getElementById('hp-an4').addEventListener('click', () => { hPh = 'an4'; renderHero(); });

  // Comparison table (exact canonical engine outputs)
  const CMP = {
    an13: [
      ['Marge avant aides (hors DPB)', '+7\u00A0358 €', '-8\u00A0014 €', '-1\u00A0625 €', '-13\u00A0240 €'],
      ['Aides environnementales arbitrées', '7\u00A0360 €', '30\u00A0717 €', '5\u00A0060 €', '28\u00A0474 €'],
      ['Marge nette annuelle (hors DPB)', '+14\u00A0718 €', '+22\u00A0703 €', '+3\u00A0435 €', '+15\u00A0234 €'],
      ['Point mort réel', '195,7 €/t', '180,7 €/t', '470,1 €/kL', '452,1 €/kL'],
      ['Choc Intrants (DSCR)', '1,56×', '2,00×', '0,62× (Défaut)', '1,38× (Bancable)'],
      ['Double Crise (DSCR)', '0,07× (Défaut)', '1,08× (0 défaut)', '0,00× (Déficit)', '0,40× (+33 k€ EBE)'],
      ['Carbone évité / stocké', '0 tCO₂eq', '161,7 tCO₂eq/an', '0 tCO₂eq', '167,4 tCO₂eq/an']
    ],
    an4: [
      ['Marge avant aides (hors DPB)', '+7\u00A0358 €', '+6\u00A0885 €', '-1\u00A0625 €', '+5\u00A0261 €'],
      ['Aides environnementales arbitrées', '7\u00A0360 €', '31\u00A0192 €', '5\u00A0060 €', '28\u00A0789 €'],
      ['Marge nette stabilisée (hors DPB)', '+14\u00A0718 €', '+38\u00A0077 €', '+3\u00A0435 €', '+34\u00A0050 €'],
      ['Point mort réel', '195,7 €/t', '169,4 €/t', '470,1 €/kL', '425,4 €/kL'],
      ['Choc Intrants (DSCR)', '1,56×', '2,36×', '0,62× (Défaut)', '1,83× (Bancable)'],
      ['Double Crise (DSCR)', '0,07× (Défaut)', '1,38× (Bancable)', '0,00× (Déficit)', '0,81× (+51 k€ EBE)'],
      ['Carbone évité / stocké', '0 tCO₂eq', '161,7 tCO₂eq/an', '0 tCO₂eq', '170,1 tCO₂eq/an']
    ]
  };

  function fmtCell(txt, isTr) {
    if (txt.includes('Défaut') || txt.includes('Déficit')) {
      return `<span class="st-cell bad">${ICO_BAD}${txt}</span>`;
    }
    if (isTr && (txt.includes('0 défaut') || txt.includes('Bancable'))) {
      return `<span class="st-cell ok">${ICO_OK}${txt}</span>`;
    }
    return txt;
  }

  function renderCmp(ph) {
    document.getElementById('cmp-an13').classList.toggle('active', ph === 'an13');
    document.getElementById('cmp-an4').classList.toggle('active', ph === 'an4');
    document.getElementById('cmp-tbody').innerHTML = CMP[ph].map(r => `
      <tr>
        <td><strong>${r[0]}</strong></td>
        <td class="r">${fmtCell(r[1], false)}</td>
        <td class="r col-tr">${fmtCell(r[2], true)}</td>
        <td class="r">${fmtCell(r[3], false)}</td>
        <td class="r col-tr">${fmtCell(r[4], true)}</td>
      </tr>
    `).join('');
  }
  document.getElementById('cmp-an13').addEventListener('click', () => renderCmp('an13'));
  document.getElementById('cmp-an4').addEventListener('click', () => renderCmp('an4'));

  // Interactive 3-mechanism proof panel
  const STAGES = [
    {
      title: 'Arbitrage automatique — Cas Bocage (110 ha · 8 km haies)',
      meta: 'PAC 2025 / AESN / SYMBIOSE',
      rows: [
        { name: 'Bonus Haies PAC 2025 (20 €/ha)', val: 'Écarté (non-cumul PSE)', cls: 'bad', ico: ICO_BAD, blocked: true },
        { name: 'PSE Herbe & Bocage AESN (70 €/ha)', val: '+7\u00A0700 €/an', cls: 'ok', ico: ICO_OK },
        { name: 'Prime Lait Scope 3 (+15 €/1 000 L)', val: '+9\u00A0975 €/an', cls: 'ok', ico: ICO_OK },
        { name: 'LBC Haies SYMBIOSE (puits séparé)', val: '+1\u00A0229 €/an', cls: 'ok', ico: ICO_OK }
      ],
      foot: 'Total arbitré (avec Éco-régime & Méteils) : <strong>28\u00A0474 €/an</strong> · 0 double comptage.',
      query: '?farm=bocage&view=sim'
    },
    {
      title: 'Paliers physiques coopérative — Blé tendre Calvados',
      meta: 'Point mort 180,7 €/t · Cours réf. 213 €/t',
      rows: [
        { name: 'Palier 1 (20 %) · Seuil 195,7 €/t', val: 'Couvert · Prix ferme', cls: 'ok', ico: ICO_OK },
        { name: 'Palier 2 (40 %) · Seuil 210,7 €/t', val: 'Couvert · Prix moyen', cls: 'ok', ico: ICO_OK },
        { name: 'Palier 3 (60 %) · Seuil 225,7 €/t', val: 'En veille · PMG', cls: 'warn', ico: ICO_WARN },
        { name: 'Ammonitrate 33,5 % (560 €/t · MACF)', val: '83e perc. · Fractionner', cls: 'bad', ico: ICO_BAD }
      ],
      foot: 'Contrats physiques coopératives uniquement — <strong>hors produits dérivés</strong>.',
      query: '?farm=plaine&view=radar'
    },
    {
      title: 'Stress-tests bancaires DSCR (EBE / Annuités)',
      meta: 'Plaine 160 ha · Annuités 42\u00A0000 €/an',
      rows: [
        { name: 'Situation de base', val: 'S0 1,99× → 2,18×', cls: 'ok', ico: ICO_OK },
        { name: 'Choc Prix (-25 % grains)', val: 'S0 0,41× → 1,63×', cls: 'ok', ico: ICO_OK },
        { name: 'Aléa Climat (-20 % rendement)', val: 'S0 0,72× → 1,08×', cls: 'warn', ico: ICO_WARN },
        { name: 'Double Crise (-15 % px, -15 % rdt, +15 % intr.)', val: 'S0 0,07× → 1,08×', cls: 'warn', ico: ICO_WARN }
      ],
      foot: '<strong>0 défaut bancaire</strong> sur 4 chocs · Passeport PDF A4 prêt comité de crédit.',
      query: '?farm=plaine&view=passport'
    }
  ];

  function renderStage(idx) {
    const s = STAGES[idx];
    document.querySelectorAll('.mech-tab').forEach((b, i) => {
      const active = i === idx;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.getElementById('stage-panel').innerHTML = `
      <div>
        <div class="mp-head"><strong>${s.title}</strong><span>${s.meta}</span></div>
        ${s.rows.map(r => `
          <div class="mp-row ${r.blocked ? 'blocked' : ''}">
            <span class="mp-name">${r.name}</span>
            <span class="st-cell num ${r.cls}">${r.ico}${r.val}</span>
          </div>
        `).join('')}
      </div>
      <div class="mp-foot">
        <span>${s.foot}</span>
        <a class="link-action" href="${MVP_BASE}${s.query}">Tester ce module →</a>
      </div>
    `;
  }
  document.querySelectorAll('.mech-tab').forEach(btn => {
    btn.addEventListener('click', () => renderStage(Number(btn.dataset.st)));
  });

  // Billing toggle
  function setBilling(mode) {
    document.getElementById('bill-m').classList.toggle('active', mode === 'm');
    document.getElementById('bill-y').classList.toggle('active', mode === 'y');
    if (mode === 'y') {
      document.getElementById('px-pro').innerHTML = '54 € <small>HT / mois</small>';
      document.getElementById('px-pro-sub').textContent = 'Facturé 649 € HT / an (-8 %) · Bêta 6 mois offerte';
      document.getElementById('px-b2b').innerHTML = '265 € <small>HT / mois</small>';
      document.getElementById('px-b2b-sub').textContent = '3\u00A0180 €/an (-8 %) · Pack Coop : 910 €/mois (10\u00A0920 €/an)';
    } else {
      document.getElementById('px-pro').innerHTML = '59 € <small>HT / mois</small>';
      document.getElementById('px-pro-sub').textContent = '649 € HT / an (-8 %) · sans engagement pluriannuel';
      document.getElementById('px-b2b').innerHTML = '290 € <small>HT / mois</small>';
      document.getElementById('px-b2b-sub').textContent = '25 fermes · Pack Coop 100 fermes : 990 €/mois';
    }
  }
  document.getElementById('bill-m').addEventListener('click', () => setBilling('m'));
  document.getElementById('bill-y').addEventListener('click', () => setBilling('y'));

  renderHero();
  renderCmp('an13');
  renderStage(0);
  setBilling('m');
});

