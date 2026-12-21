'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const MVP_BASE = (document.body && document.body.dataset.mvpBase) || './mvp/';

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

  const ICO_OK = '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
  const ICO_WARN = '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  const ICO_BAD = '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';

  // Exact v5 accounting engine outputs (EBE -> Annuités -> Prélèvements -> Disponible)
  const HERO = {
    plaine: {
      an13: {
        ebe: '108\u00A0136 €', net: '+23\u00A0036 €', pmLbl: 'Point mort blé', pm: '185,4 €/t',
        note: 'Annuités 51 100 € et prélèvements 34 000 € déjà déduits',
        bars: [
          { l: 'EBE', v: 108136, c: '#10253A', start: true },
          { l: 'Annuités', v: -51100, c: '#9B1C1C' },
          { l: 'Prélèv.', v: -34000, c: '#8A3E05' },
          { l: 'Disponible', v: 23036, c: '#0F5132', total: true }
        ]
      },
      an4: {
        ebe: '122\u00A0661 €', net: '+37\u00A0561 €', pmLbl: 'Point mort blé', pm: '174,8 €/t',
        note: 'Régime stabilisé : -18,7 €/t sur le point mort par rapport à S0',
        bars: [
          { l: 'EBE', v: 122661, c: '#10253A', start: true },
          { l: 'Annuités', v: -51100, c: '#9B1C1C' },
          { l: 'Prélèv.', v: -34000, c: '#8A3E05' },
          { l: 'Disponible', v: 37561, c: '#0F5132', total: true }
        ]
      }
    },
    bocage: {
      an13: {
        ebe: '135\u00A0061 €', net: '+35\u00A0961 €', pmLbl: 'Point mort lait', pm: '404,9 €/kL',
        note: 'GAEC 2 associés : annuités 51 100 € et prélèvements 48 000 € déduits',
        bars: [
          { l: 'EBE', v: 135061, c: '#10253A', start: true },
          { l: 'Annuités', v: -51100, c: '#9B1C1C' },
          { l: 'Prélèv.', v: -48000, c: '#8A3E05' },
          { l: 'Disponible', v: 35961, c: '#0F5132', total: true }
        ]
      },
      an4: {
        ebe: '151\u00A0564 €', net: '+52\u00A0464 €', pmLbl: 'Point mort lait', pm: '382,1 €/kL',
        note: 'Régime stabilisé : -46,0 €/1 000 L sur le point mort par rapport à S0',
        bars: [
          { l: 'EBE', v: 151564, c: '#10253A', start: true },
          { l: 'Annuités', v: -51100, c: '#9B1C1C' },
          { l: 'Prélèv.', v: -48000, c: '#8A3E05' },
          { l: 'Disponible', v: 52464, c: '#0F5132', total: true }
        ]
      }
    }
  };

  let hFarm = 'plaine';
  let hPh = 'an13';

  function syncSegAria() {
    document.querySelectorAll('.seg button').forEach(b => {
      b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
    });
  }

  function renderHero() {
    const d = HERO[hFarm][hPh];
    document.getElementById('hp-plaine').classList.toggle('active', hFarm === 'plaine');
    document.getElementById('hp-bocage').classList.toggle('active', hFarm === 'bocage');
    document.getElementById('hp-an13').classList.toggle('active', hPh === 'an13');
    document.getElementById('hp-an4').classList.toggle('active', hPh === 'an4');
    syncSegAria();
    document.getElementById('hp-ebe').textContent = d.ebe;
    document.getElementById('hp-net').textContent = d.net;
    document.getElementById('hp-pm-lbl').textContent = d.pmLbl;
    document.getElementById('hp-pm').textContent = d.pm;
    document.getElementById('hp-note').textContent = d.note;
    document.getElementById('hp-link').href = `${MVP_BASE}?farm=${hFarm}`;

    let run = 0;
    const bars = d.bars.map(b => {
      if (b.start) { run = b.v; return { ...b, y0: 0, y1: b.v }; }
      if (b.total) return { ...b, y0: Math.min(0, b.v), y1: Math.max(0, b.v) };
      const prev = run; run += b.v;
      return { ...b, y0: Math.min(prev, run), y1: Math.max(prev, run) };
    });
    const maxV = Math.max(...bars.map(b => b.y1), 120000) * 1.16;
    const W = 480, H = 180, pL = 18, pR = 18, pT = 24, pB = 28;
    const yS = v => pT + ((maxV - v) / maxV) * (H - pT - pB);
    const y0 = yS(0);
    const step = (W - pL - pR) / bars.length;
    const bw = Math.min(62, step * 0.56);

    let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<line x1="${pL}" y1="${y0.toFixed(1)}" x2="${W - pR}" y2="${y0.toFixed(1)}" stroke="#B9B7AE" stroke-width="1.2"/>`;
    bars.forEach((b, i) => {
      const cx = pL + i * step + step / 2;
      const top = yS(b.y1), bot = yS(b.y0);
      const h = Math.max(4, bot - top);
      svg += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${b.c}"/>`;
      const txt = (b.v > 0 && b.total ? '+' : '') + (b.v / 1000).toFixed(1).replace('.', ',') + 'k €';
      svg += `<text x="${cx.toFixed(1)}" y="${(top - 7).toFixed(1)}" text-anchor="middle" font-family="Source Sans 3, sans-serif" font-size="11.5" font-weight="700" fill="${b.c}">${txt}</text>`;
      svg += `<text x="${cx.toFixed(1)}" y="${H - 7}" text-anchor="middle" font-family="Source Sans 3, sans-serif" font-size="11.5" font-weight="600" fill="#374147">${b.l}</text>`;
    });
    svg += `</svg>`;
    document.getElementById('hp-svg').innerHTML = svg;
  }

  document.getElementById('hp-plaine').addEventListener('click', () => { hFarm = 'plaine'; renderHero(); });
  document.getElementById('hp-bocage').addEventListener('click', () => { hFarm = 'bocage'; renderHero(); });
  document.getElementById('hp-an13').addEventListener('click', () => { hPh = 'an13'; renderHero(); });
  document.getElementById('hp-an4').addEventListener('click', () => { hPh = 'an4'; renderHero(); });

  const CMP = {
    an13: [
      ['EBE annuel', '101\u00A0418 €', '108\u00A0136 €', '121\u00A0666 €', '135\u00A0061 €'],
      ['Aides environnementales arbitrées', '7\u00A0414 €', '30\u00A0572 €', '5\u00A0561 €', '29\u00A0566 €'],
      ['Annuités sur EBE', '51,3 %', '47,3 %', '42,7 %', '37,8 %'],
      ['Marge de sécurité (Disponible)', '+15\u00A0418 €', '+23\u00A0036 €', '+21\u00A0666 €', '+35\u00A0961 €'],
      ['Point mort trésorerie exact', '193,5 €/t', '185,4 €/t', '428,1 €/kL', '404,9 €/kL'],
      ['Choc Intrants +35 % (DSCR)', '0,94× (Défaut)', '1,31× (Bancable)', '0,65× (Défaut)', '1,39× (Bancable)'],
      ['Carbone évité ou stocké', '0 tCO₂eq', '161,5 tCO₂eq/an', '0 tCO₂eq', '169,6 tCO₂eq/an']
    ],
    an4: [
      ['EBE annuel stabilisé', '101\u00A0418 €', '122\u00A0661 €', '121\u00A0666 €', '151\u00A0564 €'],
      ['Aides environnementales arbitrées', '7\u00A0414 €', '31\u00A0017 €', '5\u00A0561 €', '29\u00A0872 €'],
      ['Annuités sur EBE', '51,3 %', '41,7 %', '42,7 %', '33,7 %'],
      ['Marge de sécurité (Disponible)', '+15\u00A0418 €', '+37\u00A0561 €', '+21\u00A0666 €', '+52\u00A0464 €'],
      ['Point mort trésorerie exact', '193,5 €/t', '174,8 €/t', '428,1 €/kL', '382,1 €/kL'],
      ['Choc Intrants +35 % (DSCR)', '0,94× (Défaut)', '1,59× (Bancable)', '0,65× (Défaut)', '1,74× (Bancable)'],
      ['Carbone évité ou stocké', '0 tCO₂eq', '161,5 tCO₂eq/an', '0 tCO₂eq', '172,3 tCO₂eq/an']
    ]
  };

  function fmtCell(txt, isTr) {
    if (txt.includes('Défaut') || txt.includes('Déficit')) {
      return `<span class="st-cell bad">${ICO_BAD}${txt}</span>`;
    }
    if (isTr && txt.includes('Bancable')) {
      return `<span class="st-cell ok">${ICO_OK}${txt}</span>`;
    }
    return txt;
  }

  function renderCmp(ph) {
    document.getElementById('cmp-an13').classList.toggle('active', ph === 'an13');
    document.getElementById('cmp-an4').classList.toggle('active', ph === 'an4');
    syncSegAria();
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

  const STAGES = [
    {
      title: 'Arbitrage automatique sur le cas Bocage (120 ha, 8 km haies)',
      meta: 'Zéro double comptage',
      rows: [
        { name: 'Bonus haies PAC (20 €/ha)', val: 'Écarté (non-cumul PSE)', cls: 'bad', ico: ICO_BAD, blocked: true },
        { name: 'PSE Herbe et Bocage (70 €/ha)', val: '+8\u00A0400 €/an', cls: 'ok', ico: ICO_OK },
        { name: 'Prime lait bas-carbone (+15 €/1 000 L)', val: '+9\u00A0792 €/an', cls: 'ok', ico: ICO_OK },
        { name: 'Label Bas-Carbone haies (puits séparé)', val: '+1\u00A0229 €/an', cls: 'ok', ico: ICO_OK }
      ],
      foot: 'Total aides environnementales arbitrées : <strong>29\u00A0566 €/an</strong>.',
      query: '?farm=bocage&view=sim'
    },
    {
      title: 'Plan de trésorerie 12 mois (avances cultures et décalage PAC)',
      meta: 'Courbe mensuelle Jan à Déc',
      rows: [
        { name: 'Avances engrais et phytos', val: 'Février à mai', cls: 'warn', ico: ICO_WARN },
        { name: 'Creux de trésorerie Plaine', val: 'Juillet (avant moisson)', cls: 'warn', ico: ICO_WARN },
        { name: 'Acompte PAC (70 %) et solde (30 %)', val: 'Octobre et décembre', cls: 'ok', ico: ICO_OK },
        { name: 'Calibrage ligne court terme et agios', val: 'Calculé automatiquement', cls: 'ok', ico: ICO_OK }
      ],
      foot: 'La somme des 12 mois correspond exactement à votre marge de sécurité annuelle.',
      query: '?farm=plaine&view=radar'
    },
    {
      title: 'Assurance récolte MRC et Épargne de précaution DEP',
      meta: 'Protections climat et fiscalité',
      rows: [
        { name: 'Assurance MRC Plaine (reste à charge 30 %)', val: '3\u00A0456 €/an net', cls: 'ok', ico: ICO_OK },
        { name: 'Indemnisation déclenchée au-delà de 20 %', val: 'Intégrée aux stress-tests', cls: 'ok', ico: ICO_OK },
        { name: 'Plafond annuel DEP (Plaine 1 associé)', val: '39\u00A0132 €', cls: 'ok', ico: ICO_OK },
        { name: 'Plafond annuel DEP (Bocage GAEC 2 assoc.)', val: '69\u00A0873 €', cls: 'ok', ico: ICO_OK }
      ],
      foot: 'Transparence GAEC appliquée automatiquement selon le nombre d\'associés.',
      query: '?farm=plaine&view=radar'
    },
    {
      title: 'Stress-tests bancaires après prélèvements privés',
      meta: 'DSCR = (EBE - Prélèvements) / Annuités',
      rows: [
        { name: 'Situation de base (Plaine 160 ha)', val: 'S0 1,30× → 1,45×', cls: 'ok', ico: ICO_OK },
        { name: 'Choc Intrants +35 % (Plaine)', val: 'S0 0,94× → 1,31×', cls: 'ok', ico: ICO_OK },
        { name: 'Choc Intrants +35 % (Bocage)', val: 'S0 0,65× → 1,39×', cls: 'ok', ico: ICO_OK },
        { name: 'Sécheresse fourragère (Bocage)', val: 'S0 0,47× → 1,03×', cls: 'ok', ico: ICO_OK }
      ],
      foot: 'Simulateur d\'emprunt (aides NAI Normandie 30 à 50 % et différé 24 mois) relié au Passeport A4.',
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

  function setBilling(mode) {
    document.getElementById('bill-m').classList.toggle('active', mode === 'm');
    document.getElementById('bill-y').classList.toggle('active', mode === 'y');
    syncSegAria();
    if (mode === 'y') {
      document.getElementById('px-pro').innerHTML = '54 € <small>HT / mois</small>';
      document.getElementById('px-pro-sub').textContent = 'Facturé 649 € HT / an (-8 %), 6 mois gratuits en pilote';
      document.getElementById('px-b2b').innerHTML = '265 € <small>HT / mois</small>';
      document.getElementById('px-b2b-sub').textContent = '3\u00A0180 €/an (-8 %), Pack Coop à 910 €/mois';
    } else {
      document.getElementById('px-pro').innerHTML = '59 € <small>HT / mois</small>';
      document.getElementById('px-pro-sub').textContent = '649 € HT / an (-8 %), sans engagement pluriannuel';
      document.getElementById('px-b2b').innerHTML = '290 € <small>HT / mois</small>';
      document.getElementById('px-b2b-sub').textContent = '25 fermes actives, Pack Coop 100 fermes à 990 €/mois';
    }
  }
  document.getElementById('bill-m').addEventListener('click', () => setBilling('m'));
  document.getElementById('bill-y').addEventListener('click', () => setBilling('y'));

  renderHero();
  renderCmp('an13');
  renderStage(0);
  setBilling('m');
});

