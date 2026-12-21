/* ==========================================================================
   TerraRisk v4 — Moteur SaaS OAD (Autonome, Hors-Ligne, Sécurisé XSS/CSP)
   Formules vérifiées Phases 2, 3 & 4 · Assolement exact · Trajectoire 5 ans
   ========================================================================== */
'use strict';

const REF = {
  fc: { nTotal: 9.2, gnr: 3.16, stockProg: 0.35, stockAvance: 0.50, haiePgdh: 3.5, haieBois: 1.3 },
  px: { azoteKgN: 1.25, gnrL: 1.15 },
  aides: {
    ecoBase: 46, ecoSup: 63, bonusHaies: 20,
    legGraines: 122, legFourr: 124,
    psePlaine: 45, pseBocage: 70, lbcT: 32,
    primeBle: 12, primeColza: 18, primeLait1000: 15, bonifPretPct: 0.60
  },
  cultures: {
    ble:      { nom: 'Blé tendre', rdt: 8.0, px: 205, n: 185, ift: 5.2, op: 420, str: 960, leg: false, col: '#10253A' },
    colza:    { nom: 'Colza',      rdt: 3.8, px: 465, n: 165, ift: 6.4, op: 485, str: 960, leg: false, col: '#B57B1C' },
    orge:     { nom: 'Orge',       rdt: 7.5, px: 190, n: 150, ift: 4.5, op: 380, str: 950, leg: false, col: '#5A6772' },
    mais:     { nom: 'Maïs grain', rdt: 9.5, px: 200, n: 155, ift: 2.6, op: 520, str: 990, leg: false, col: '#8E99A2' },
    pois:     { nom: 'Pois',       rdt: 4.4, px: 245, n: 0,   ift: 4.1, op: 345, str: 920, leg: true,  col: '#0F5132' },
    feverole: { nom: 'Féverole',   rdt: 4.2, px: 240, n: 0,   ift: 3.4, op: 325, str: 920, leg: true,  col: '#2D7A56' }
  },
  hist: [
    { p: '21-T1', ble: 225, colza: 465, azote: 295, soja: 410, lait: 342 },
    { p: '21-T2', ble: 218, colza: 510, azote: 325, soja: 420, lait: 346 },
    { p: '21-T3', ble: 248, colza: 555, azote: 410, soja: 405, lait: 355 },
    { p: '21-T4', ble: 288, colza: 680, azote: 580, soja: 438, lait: 374 },
    { p: '22-T1', ble: 345, colza: 815, azote: 790, soja: 515, lait: 402 },
    { p: '22-T2', ble: 395, colza: 840, azote: 890, soja: 545, lait: 428 },
    { p: '22-T3', ble: 332, colza: 635, azote: 830, soja: 530, lait: 452 },
    { p: '22-T4', ble: 318, colza: 595, azote: 740, soja: 520, lait: 468 },
    { p: '23-T1', ble: 282, colza: 515, azote: 585, soja: 535, lait: 476 },
    { p: '23-T2', ble: 245, colza: 455, azote: 460, soja: 495, lait: 462 },
    { p: '23-T3', ble: 236, colza: 452, azote: 435, soja: 485, lait: 454 },
    { p: '23-T4', ble: 228, colza: 442, azote: 465, soja: 498, lait: 448 },
    { p: '24-T1', ble: 208, colza: 438, azote: 445, soja: 452, lait: 446 },
    { p: '24-T2', ble: 234, colza: 472, azote: 418, soja: 435, lait: 448 },
    { p: '24-T3', ble: 219, colza: 478, azote: 435, soja: 412, lait: 456 },
    { p: '24-T4', ble: 226, colza: 508, azote: 468, soja: 392, lait: 464 },
    { p: '25-T1', ble: 228, colza: 512, azote: 485, soja: 388, lait: 468 },
    { p: '25-T2', ble: 212, colza: 488, azote: 455, soja: 395, lait: 472 },
    { p: '25-T3', ble: 205, colza: 478, azote: 470, soja: 408, lait: 476 },
    { p: '25-T4', ble: 216, colza: 506, azote: 510, soja: 425, lait: 462 },
    { p: '26-T1', ble: 224, colza: 502, azote: 548, soja: 445, lait: 449 },
    { p: '26-T2', ble: 230, colza: 518, azote: 568, soja: 458, lait: 447 },
    { p: '26-T3', ble: 232, colza: 514, azote: 575, soja: 466, lait: 450 },
    { p: '26-T4', ble: 235, colza: 508, azote: 560, soja: 462, lait: 452 }
  ]
};

const DEFAULT_PROFILES = {
  plaine: { nom: 'Cas type Plaine de Caen', commune: 'Plaine de Caen / Falaise', annuites: 42000 },
  bocage: { nom: 'Cas type Bocage Virois', commune: 'Bocage Virois (14)', annuites: 44000 }
};

const STATE = {
  farm: 'plaine',
  phase: 'an1_3',
  preset: 'S2',
  view: 'overview',
  marketSeries: 'ble',
  radarCouv: 60,
  radarPrixPlaine: 213,
  radarPrixBocage: 452,
  chocPreset: 'base',
  stressPrix: 0,
  stressRdt: 0,
  stressIntr: 0,
  customAnnuites: false,
  isCustomized: false,
  farmProfiles: {
    plaine: { ...DEFAULT_PROFILES.plaine },
    bocage: { ...DEFAULT_PROFILES.bocage }
  },
  lastCalc: null,
  lastScore: null
};

/* ---------- SECURITY & FORMATTING HELPERS ---------- */
function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

const fmtInt = (n) => Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
const fmtEur = (n) => {
  const r = Math.round(n);
  return (r >= 0 ? '' : '-') + fmtInt(r) + '\u00A0€';
};
const fmtSigned = (n) => {
  const r = Math.round(n);
  return (r > 0 ? '+' : r < 0 ? '-' : '') + fmtInt(r) + '\u00A0€';
};
const fmtDec = (n, d = 1) => Number(n).toFixed(d).replace('.', ',');
const fmtDscr = (r) => r.ebe < 0 ? '0,00× (Déficit)' : `${fmtDec(r.dscr, 2)}×`;
const fmtDscrShort = (r) => r.ebe < 0 ? '0,00×' : `${fmtDec(r.dscr, 2)}×`;

/* ---------- SEMANTIC SVG ICONS (ALWAYS PAIRED WITH TEXT) ---------- */
const ICO = {
  ok: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  warn: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  danger: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
  info: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  offline: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
  online: '<svg class="ico ico-sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>'
};

function icoForStatus(st) {
  if (st === 'green' || st === 'ok') return ICO.ok;
  if (st === 'orange' || st === 'warn') return ICO.warn;
  if (st === 'red' || st === 'danger') return ICO.danger;
  return ICO.info;
}

function noticeHtml(cls, bodyHtml) {
  const roleAttr = cls === 'danger' ? ' role="alert"' : '';
  return `<div class="notice ${cls}"${roleAttr}>${icoForStatus(cls)}<div>${bodyHtml}</div></div>`;
}

function roundToSum(items, target) {
  const floors = items.map(it => ({ ...it, fl: Math.floor(it.ha), rem: it.ha - Math.floor(it.ha) }));
  const diff = Math.round(target) - floors.reduce((s, x) => s + x.fl, 0);
  const order = [...floors].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < Math.abs(diff) && i < order.length; i++) {
    order[i].fl += diff > 0 ? 1 : -1;
  }
  return floors.map(x => ({ nom: x.nom, ha: Math.max(0, x.fl), col: x.col })).filter(x => x.ha > 0);
}

function percentile36m(key, val) {
  const arr = REF.hist.slice(-12).map(x => x[key]).sort((a, b) => a - b);
  const below = arr.filter(v => v <= val).length;
  return { pct: Math.round((below / arr.length) * 100), min: arr[0], max: arr[arr.length - 1] };
}

function paintSliders() {
  document.querySelectorAll('input[type="range"]').forEach(el => {
    const min = Number(el.min || 0), max = Number(el.max || 100), val = Number(el.value || 0);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    el.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
  });
}

function updateProvenanceBar() {
  const srcEl = document.getElementById('prov-source');
  if (srcEl) {
    srcEl.classList.toggle('custom', STATE.isCustomized);
    srcEl.innerHTML = STATE.isCustomized
      ? `${ICO.ok}<span>Vos paramètres personnalisés (sauvegardés localement)</span>`
      : `${ICO.info}<span>Cas type référentiel Calvados (Arvalis · Idele · PAC 2025)</span>`;
  }
  const netEl = document.getElementById('net-status');
  if (netEl) {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    netEl.classList.toggle('offline', offline);
    netEl.innerHTML = offline
      ? `${ICO.offline}<span>Mode hors-ligne actif · Calculs locaux complets (cours réf. Déc. 2026)</span>`
      : `${ICO.online}<span>Calculs locaux · Cours de référence Déc. 2026 (hors flux temps réel)</span>`;
  }
}

/* ---------- CALCUL PLAINE ---------- */
function readPlaineInputs() {
  return {
    sau: clampNum(document.getElementById('p-sau').value, 60, 320, 160),
    legPct: clampNum(document.getElementById('p-leg').value, 0, 25, 17.5),
    redN: clampNum(document.getElementById('p-azote').value, 0, 35, 25),
    redIft: clampNum(document.getElementById('p-ift').value, 0, 40, 25),
    ecoSup: document.getElementById('p-eco').checked,
    pse: document.getElementById('p-pse').checked,
    filiere: document.getElementById('p-filiere').checked,
    lbc: document.getElementById('p-lbc').checked,
    pret: document.getElementById('p-pret').checked
  };
}

function calcPlaine(inp, phase, annOverride) {
  const sau = inp.sau;
  const partLeg = inp.legPct / 100;
  const rest = 1 - partLeg;
  const asso = {
    ble: sau * rest * 0.46875,
    colza: sau * rest * 0.21875,
    orge: sau * rest * 0.1875,
    mais: sau * rest * 0.125,
    pois: sau * (partLeg / 2),
    feverole: sau * (partLeg / 2)
  };

  const intensite = Math.min(1, (inp.redN / 25 + inp.legPct / 17.5) / 2);
  const rdtFactor = 1 + (phase === 'an1_3' ? (-7 * intensite) : (-1 * intensite)) / 100;
  const surcoutCouvertsHa = Math.round(45 * intensite);
  const econGnrHa = Math.round(22 * intensite);
  const couvertsHa = sau * (0.125 + 0.5625 * intensite);

  let ca = 0, charges = 0, nTotal = 0, nRef = 0, iftTot = 0, iftRef = 0, tBle = 0, tColza = 0, haLeg = 0;
  for (const [k, ha] of Object.entries(asso)) {
    const c = REF.cultures[k];
    const prod = ha * c.rdt * rdtFactor;
    ca += prod * c.px;
    if (k === 'ble') tBle += prod;
    if (k === 'colza') tColza += prod;
    if (c.leg) haLeg += ha;
    const nHa = c.n * (1 - inp.redN / 100);
    nTotal += ha * nHa;
    charges += ha * (nHa * REF.px.azoteKgN + c.op - (inp.redIft / 100) * (c.ift * 28) - econGnrHa * REF.px.gnrL + surcoutCouvertsHa + c.str);
    iftTot += ha * c.ift * (1 - inp.redIft / 100);
  }

  const s0Asso = { ble: sau * 0.46875, colza: sau * 0.21875, orge: sau * 0.1875, mais: sau * 0.125 };
  for (const [k, ha] of Object.entries(s0Asso)) {
    nRef += ha * REF.cultures[k].n;
    iftRef += ha * REF.cultures[k].ift;
  }

  const nEvite = Math.max(0, nRef - nTotal);
  const co2N = (nEvite * REF.fc.nTotal) / 1000;
  const co2Gnr = (sau * econGnrHa * REF.fc.gnr) / 1000;
  const tauxStock = intensite >= 0.75 ? REF.fc.stockAvance : (intensite >= 0.3 ? REF.fc.stockProg : 0);
  const co2Stock = couvertsHa * tauxStock;
  const co2Total = co2N + co2Gnr + co2Stock;

  const eco = sau * (inp.ecoSup ? REF.aides.ecoSup : REF.aides.ecoBase);
  const legAide = haLeg * REF.aides.legGraines;
  const pse = inp.pse ? sau * REF.aides.psePlaine : 0;
  const lbcBrut = inp.lbc ? co2Total * REF.aides.lbcT : 0;
  const filBrut = inp.filiere ? (tBle * REF.aides.primeBle + tColza * REF.aides.primeColza) : 0;

  let lbc = lbcBrut, filiere = filBrut, arbCarbone = null;
  if (inp.lbc && inp.filiere) {
    const lbcSolSeul = co2Stock * REF.aides.lbcT;
    if (filBrut + lbcSolSeul >= lbcBrut) {
      filiere = filBrut; lbc = lbcSolSeul;
      arbCarbone = `<strong>Anti-double-comptage Scope 3</strong> — Prime filière (${fmtEur(filiere)}) + LBC sols séparé (${fmtEur(lbc)} sur ${fmtDec(co2Stock)} tCO₂).`;
    } else {
      filiere = 0; lbc = lbcBrut;
      arbCarbone = `<strong>Arbitrage carbone</strong> — LBC intégral retenu (${fmtEur(lbc)}).`;
    }
  }
  const encours = 150000 * (sau / 160);
  const bonif = inp.pret ? encours * (REF.aides.bonifPretPct / 100) : 0;
  const totalAides = eco + legAide + pse + filiere + lbc + bonif;

  const margeHors = ca - charges;
  const margeAvec = margeHors + totalAides;
  const ble = REF.cultures.ble;
  const rdtBle = ble.rdt * rdtFactor;
  const coutBleHa = (ble.n * (1 - inp.redN / 100)) * REF.px.azoteKgN + ble.op - (inp.redIft / 100) * (ble.ift * 28) - econGnrHa * REF.px.gnrL + surcoutCouvertsHa + ble.str;
  const pmAvant = coutBleHa / rdtBle;
  const pmApres = (coutBleHa - totalAides / sau) / rdtBle;

  const defaultAnn = Math.round(42000 * (sau / 160));
  const annuites = annOverride || defaultAnn;

  const rotation = roundToSum([
    { nom: 'Blé tendre', ha: asso.ble, col: '#10253A' },
    { nom: 'Colza', ha: asso.colza, col: '#B57B1C' },
    { nom: 'Orge', ha: asso.orge, col: '#5A6772' },
    { nom: 'Maïs grain', ha: asso.mais, col: '#8E99A2' },
    { nom: 'Légumineuses', ha: asso.pois + asso.feverole, col: '#0F5132' }
  ].filter(r => r.ha > 0.2), sau);

  return {
    type: 'plaine', sau, ca, charges, margeHors, margeAvec, totalAides,
    bonusOverridden: false, rotation, couvertsHa,
    aidesDetail: [
      { nom: 'Éco-régime', val: eco, tag: inp.ecoSup ? 'PAC Sup.' : 'PAC Base' },
      { nom: 'Aide Lég.', val: legAide, tag: 'PAC Couplée' },
      { nom: 'PSE Eau', val: pse, tag: 'AESN' },
      { nom: 'Scope 3', val: filiere, tag: 'Filière' },
      { nom: 'LBC Sols', val: lbc, tag: 'Carbone' },
      { nom: 'Prêt Vert', val: bonif, tag: 'Banque' }
    ],
    pmAvant, pmApres, pmRefS0: 195.7, unitePM: '€/t blé',
    nTotal, nBaissePct: nRef > 0 ? ((nRef - nTotal) / nRef) * 100 : 0,
    iftBaissePct: iftRef > 0 ? ((iftRef - iftTot) / iftRef) * 100 : 0,
    co2Total, arbitrages: [arbCarbone].filter(Boolean),
    chargesAzote: nTotal * REF.px.azoteKgN,
    chargesGnr: sau * (95 - econGnrHa) * REF.px.gnrL,
    dpb: sau * 130, amortPourEBE: 48000 * (sau / 160), annuites
  };
}

/* ---------- CALCUL BOCAGE ---------- */
function readBocageInputs() {
  return {
    sau: clampNum(document.getElementById('b-sau').value, 50, 220, 110),
    laitKL: clampNum(document.getElementById('b-lait').value, 350, 1200, 700),
    haiesKm: clampNum(document.getElementById('b-haies').value, 0, 18, 8),
    redSoja: clampNum(document.getElementById('b-soja').value, 0, 75, 60),
    redN: clampNum(document.getElementById('b-azote').value, 0, 45, 35),
    ecoSup: document.getElementById('b-eco').checked,
    bonusHaies: document.getElementById('b-bonushaies').checked,
    pse: document.getElementById('b-pse').checked,
    filiere: document.getElementById('b-filiere').checked,
    lbc: document.getElementById('b-lbc').checked,
    pret: document.getElementById('b-pret').checked
  };
}

function calcBocage(inp, phase, annOverride) {
  const sau = inp.sau;
  const scaleLait = inp.laitKL / 700;
  const scaleSau = sau / 110;
  const intensite = Math.min(1, (inp.redSoja / 60 + inp.redN / 35) / 2);

  const volKL = inp.laitKL * (1 + (phase === 'an1_3' ? (-5 * intensite) : (-2 * intensite)) / 100);
  const caLait = volKL * 475;
  const haLegFourr = Math.round(15 * scaleSau * (inp.redSoja / 60));
  const ratioCer = Math.max(0.4, 1 - (haLegFourr / (30 * scaleSau)));
  const caCer = 95 * scaleSau * ratioCer * 200;
  const caViande = 42000 * scaleLait;
  const ca = caLait + caCer + caViande;

  const chargesRef = inp.laitKL * 495 + (95 * scaleSau * 175) + (32000 * scaleLait);
  const econAlimParKL = (phase === 'an1_3' ? 14 : 26) * (inp.redSoja / 60);
  const chargesEngraisRef = 16500 * scaleSau;
  const charges = chargesRef - volKL * econAlimParKL - chargesEngraisRef * (inp.redN / 100) - (1 - ratioCer) * (95 * scaleSau * 110) + 5800 * scaleSau * (inp.redSoja / 60);

  const co2N = (13200 * scaleSau * (inp.redN / 100) * REF.fc.nTotal) / 1000;
  const co2Troupeau = (volKL * 1000 * (0.13 * (inp.redSoja / 60))) / 1000;
  const pgdhActif = inp.haiesKm > 0 && (inp.bonusHaies || inp.pse || inp.lbc);
  const co2Haies = pgdhActif ? inp.haiesKm * REF.fc.haiePgdh : 0;
  const co2Bois = (pgdhActif && intensite >= 0.7) ? inp.haiesKm * REF.fc.haieBois : 0;
  const co2Total = co2N + co2Troupeau + co2Haies + co2Bois;

  const eco = sau * (inp.ecoSup ? REF.aides.ecoSup : REF.aides.ecoBase);
  const legAide = haLegFourr * REF.aides.legFourr;
  const mBonus = (inp.bonusHaies && inp.haiesKm >= 2) ? sau * REF.aides.bonusHaies : 0;
  const mPse = inp.pse ? sau * REF.aides.pseBocage : 0;

  let bonusRet = mBonus, pseRet = mPse, arbHaies = null, bonusOverridden = false;
  if (mBonus > 0 && mPse > 0) {
    if (mPse >= mBonus) {
      bonusRet = 0; pseRet = mPse; bonusOverridden = true;
      arbHaies = `<strong>Non-cumul PAC / PSE</strong> — PSE Bocage retenu (${fmtEur(mPse)}), Bonus Haies écarté (${fmtEur(mBonus)}).`;
    } else {
      pseRet = 0; bonusRet = mBonus;
      arbHaies = `<strong>Non-cumul PAC / PSE</strong> — Bonus Haies retenu (${fmtEur(mBonus)}).`;
    }
  }

  const lbcBrut = inp.lbc ? co2Total * REF.aides.lbcT : 0;
  const filBrut = inp.filiere ? volKL * REF.aides.primeLait1000 : 0;
  let lbc = lbcBrut, filiere = filBrut, arbCarbone = null;
  if (inp.lbc && inp.filiere) {
    const lbcHaiesSeul = (co2Haies + co2Bois) * REF.aides.lbcT;
    if (filBrut + lbcHaiesSeul >= lbcBrut) {
      filiere = filBrut; lbc = lbcHaiesSeul;
      arbCarbone = `<strong>Anti-double-comptage Scope 3</strong> — Prime lait (${fmtEur(filiere)}) + LBC Haies SYMBIOSE séparé (${fmtEur(lbc)}).`;
    } else {
      filiere = 0; lbc = lbcBrut;
      arbCarbone = `<strong>Arbitrage carbone</strong> — LBC intégral retenu (${fmtEur(lbc)}).`;
    }
  }

  const bonif = inp.pret ? (130000 * scaleLait) * (REF.aides.bonifPretPct / 100) : 0;
  const totalAides = eco + legAide + bonusRet + pseRet + filiere + lbc + bonif;
  const margeHors = ca - charges;
  const margeAvec = margeHors + totalAides;
  const pmAvant = (charges - caCer - caViande) / volKL;
  const pmApres = (charges - caCer - caViande - totalAides) / volKL;

  const defaultAnn = Math.round(44000 * scaleLait);
  const annuites = annOverride || defaultAnn;

  const haPrairies = Math.round(sau * 0.50);
  const haMaisEns = Math.round(sau * 0.23);
  const haCer = Math.max(0, sau - haPrairies - haMaisEns - haLegFourr);
  const rotation = [
    { nom: 'Prairies perm.', ha: haPrairies, col: '#10253A' },
    { nom: 'Maïs ensilage', ha: haMaisEns, col: '#B57B1C' },
    { nom: 'Céréales paille', ha: haCer, col: '#5A6772' },
    { nom: 'Méteils protéiques', ha: haLegFourr, col: '#0F5132' }
  ].filter(r => r.ha > 0);

  return {
    type: 'bocage', sau, volKL, baseLaitKL: inp.laitKL, ca, caLait, caAutres: caCer + caViande, charges, margeHors, margeAvec, totalAides,
    bonusOverridden, rotation,
    aidesDetail: [
      { nom: 'Éco-régime', val: eco, tag: inp.ecoSup ? 'PAC Sup.' : 'PAC Base' },
      { nom: 'Méteils', val: legAide, tag: 'PAC Fourr.' },
      { nom: pseRet > 0 ? 'PSE Bocage' : 'Bonus Haies', val: pseRet > 0 ? pseRet : bonusRet, tag: pseRet > 0 ? 'AESN' : 'PAC' },
      { nom: 'Prime Lait', val: filiere, tag: 'Scope 3' },
      { nom: 'LBC Haies', val: lbc, tag: 'SYMBIOSE' },
      { nom: 'Prêt Vert', val: bonif, tag: 'Banque' }
    ],
    pmAvant, pmApres, pmRefS0: 470.1, unitePM: '€/1 000 L',
    sojaEviteT: 48 * scaleLait * (inp.redSoja / 100), nBaissePct: inp.redN, haiesKm: inp.haiesKm,
    co2Total, arbitrages: [arbHaies, arbCarbone].filter(Boolean),
    chargesAlim: volKL * Math.max(60, 125 - econAlimParKL),
    chargesEngrais: chargesEngraisRef * (1 - inp.redN / 100),
    autonomieFactor: Math.max(0.55, 1 - 0.45 * intensite),
    dpb: sau * 130, amortPourEBE: 46000 * scaleLait, annuites
  };
}

/* ---------- STRESS-TESTS, SCORE & TRAJECTOIRE 5 ANS ---------- */
function evalStress(calc, tauxCouvPct, choc) {
  const couv = tauxCouvPct / 100;
  let margeChoc = 0;
  if (calc.type === 'plaine') {
    const volF = 1 + choc.dRdt;
    const partCouv = Math.min(couv, volF);
    const partSpot = Math.max(0, volF - partCouv);
    const caChoc = calc.ca * (partCouv + partSpot * (1 + choc.dPrix));
    const surN = calc.chargesAzote * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const surG = calc.chargesGnr * (choc.dIntr * 0.625);
    margeChoc = (caChoc - (calc.charges + surN + surG)) + calc.totalAides;
  } else {
    const caLaitChoc = calc.caLait * (1 + choc.dPrix) * (1 + choc.dRdt);
    const surAlim = calc.chargesAlim * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const surEng = calc.chargesEngrais * (1 - Math.min(0.5, couv)) * choc.dIntr;
    margeChoc = (caLaitChoc + calc.caAutres - (calc.charges + surAlim + surEng + (choc.fourrage || 0) * calc.autonomieFactor)) + calc.totalAides;
  }
  const ebe = margeChoc + calc.dpb + calc.amortPourEBE;
  const dscr = Number((ebe / calc.annuites).toFixed(2));
  const statut = dscr >= 1.25 ? 'green' : (dscr >= 1.0 ? 'orange' : 'red');
  const label = dscr >= 1.25 ? 'Bancable' : (dscr >= 1.0 ? 'Vigilance' : 'Ligne tampon');
  return { margeChoc, ebe, dscr, statut, label };
}

function getChocs(type) {
  if (type === 'plaine') {
    return [
      { id: 'base', short: 'Base', nom: 'Situation de base', dPrix: 0, dRdt: 0, dIntr: 0, fourrage: 0 },
      { id: 'prix', short: 'Choc Prix (-25 %)', nom: 'Chute prix grains (-25 %)', dPrix: -0.25, dRdt: 0, dIntr: 0, fourrage: 0 },
      { id: 'climat', short: 'Climat (-20 % rdt)', nom: 'Aléa climatique (-20 % rdt)', dPrix: 0, dRdt: -0.20, dIntr: 0, fourrage: 0 },
      { id: 'intrants', short: 'Intrants (+40 % N)', nom: 'Tension azote (+40 %)', dPrix: 0, dRdt: 0, dIntr: 0.40, fourrage: 0 },
      { id: 'double', short: 'Double Crise', nom: 'Double crise (-15 % px, -15 % rdt, +15 % intr.)', dPrix: -0.15, dRdt: -0.15, dIntr: 0.15, fourrage: 0 }
    ];
  }
  return [
    { id: 'base', short: 'Base', nom: 'Situation de base', dPrix: 0, dRdt: 0, dIntr: 0, fourrage: 0 },
    { id: 'prix', short: 'Choc Lait (-15 %)', nom: 'Chute lait (-15 %, -71 €/kL)', dPrix: -0.15, dRdt: 0, dIntr: 0, fourrage: 0 },
    { id: 'climat', short: 'Sécheresse', nom: 'Sécheresse (-8 % lait + 12 k€ fourrage)', dPrix: 0, dRdt: -0.08, dIntr: 0.10, fourrage: 12000 },
    { id: 'intrants', short: 'Effet ciseaux (+35 %)', nom: 'Choc soja & azote (+35 %)', dPrix: 0, dRdt: 0, dIntr: 0.35, fourrage: 0 },
    { id: 'double', short: 'Crise combinée', nom: 'Crise combinée (-10 % lait, +25 % alim, +8 k€)', dPrix: -0.10, dRdt: -0.04, dIntr: 0.25, fourrage: 8000 }
  ];
}

function computeScore(calc, tauxCouvPct) {
  const chocs = getChocs(calc.type).slice(1);
  const results = chocs.map(c => evalStress(calc, tauxCouvPct, c));
  const dscrs = results.map(r => r.dscr);
  const defaults = results.filter(r => r.dscr < 1.0).length;
  const moyDscr = dscrs.reduce((s, v) => s + v, 0) / dscrs.length;
  const scoreMarge = calc.type === 'plaine'
    ? Math.min(40, Math.max(0, Math.round(((220 - calc.pmApres) / 45) * 40)))
    : Math.min(40, Math.max(0, Math.round(((510 - calc.pmApres) / 80) * 40)));
  const scoreStress = Math.min(35, Math.max(0, Math.round((moyDscr / 1.5) * 35)));
  const scoreImpact = Math.min(25, Math.round((calc.co2Total / 160) * 25));
  const total = scoreMarge + scoreStress + scoreImpact;
  const tier = (total >= 80 && defaults === 0) ? 'ok' : (total >= 70 ? 'warn' : 'danger');
  const verdictShort = tier === 'ok' ? 'Très bancable' : (tier === 'warn' ? 'Vigilance · Ligne verte' : 'À consolider');
  return { total, scoreMarge, scoreStress, scoreImpact, defaults, tier, verdictShort };
}

function getS0Calc(calc, phaseOverride) {
  const ph = phaseOverride || STATE.phase;
  return calc.type === 'plaine'
    ? calcPlaine({ sau: calc.sau, legPct: 0, redN: 0, redIft: 0, ecoSup: false, pse: false, filiere: false, lbc: false, pret: false }, ph, calc.annuites)
    : calcBocage({ sau: calc.sau, laitKL: calc.baseLaitKL, haiesKm: calc.haiesKm, redSoja: 0, redN: 0, ecoSup: false, bonusHaies: false, pse: false, filiere: false, lbc: false, pret: false }, ph, calc.annuites);
}

function compute5YearTrajectory(calc) {
  const ann = STATE.customAnnuites ? calc.annuites : null;
  const c13 = calc.type === 'plaine'
    ? calcPlaine(readPlaineInputs(), 'an1_3', ann)
    : calcBocage(readBocageInputs(), 'an1_3', ann);
  const c4p = calc.type === 'plaine'
    ? calcPlaine(readPlaineInputs(), 'an4_plus', ann)
    : calcBocage(readBocageInputs(), 'an4_plus', ann);
  const s0 = getS0Calc(c13, 'an1_3');

  const years = [];
  let cumTr = 0, cumS0 = 0, cumRaw = 0;
  for (let y = 1; y <= 5; y++) {
    const src = y <= 3 ? c13 : c4p;
    cumTr += src.margeAvec;
    cumS0 += s0.margeAvec;
    cumRaw += src.margeHors;
    years.push({ y, label: `An ${y}`, anTr: src.margeAvec, anS0: s0.margeAvec, anRaw: src.margeHors, cumTr, cumS0, cumRaw });
  }
  return { years, gain5y: cumTr - cumS0, trouAn3: years[2].cumRaw };
}

function computeGreenFinancing(calc, s0) {
  const chocs = getChocs(calc.type);
  const res = chocs.slice(1).map(c => ({ c, u: evalStress(calc, STATE.radarCouv, c), z: evalStress(s0, 0, c) }));
  const singleShocks = res.slice(0, 3);
  const worstSingle = singleShocks.reduce((m, x) => x.u.ebe < m.u.ebe ? x : m, singleShocks[0]);
  const worstAll = res.reduce((m, x) => x.u.ebe < m.u.ebe ? x : m, res[0]);
  const defaults = res.filter(x => x.u.dscr < 1.0).length;
  const gapSingle = Math.max(0, calc.annuites - worstSingle.u.ebe);
  const gapMax = Math.max(0, calc.annuites - worstAll.u.ebe);
  const ligneVerte = defaults === 0 ? 0 : Math.max(5000, Math.round((gapSingle > 0 ? gapSingle : gapMax) / 5000) * 5000);
  const bonifAn = calc.aidesDetail.find(a => a.nom === 'Prêt Vert')?.val || 0;
  return { defaults, ligneVerte, bonif5y: Math.round(bonifAn * 5), minDscr: Math.min(...res.map(x => x.u.dscr)) };
}

/* ---------- WATERFALL SVG (HIGH CONTRAST) ---------- */
function renderWaterfall(calc, boxId, ttId) {
  const box = document.getElementById(boxId);
  const tt = document.getElementById(ttId);
  if (!box) return;

  const items = [
    { lbl: 'Avant aides', val: calc.margeHors, type: 'start', tag: 'Marge brute' },
    ...calc.aidesDetail.filter(a => Math.round(a.val) > 0).map(a => ({ lbl: a.nom, val: a.val, type: 'add', tag: a.tag })),
    { lbl: 'Marge nette', val: calc.margeAvec, type: 'total', tag: 'TerraRisk' }
  ];

  let run = 0;
  const bars = items.map(it => {
    if (it.type === 'start') { run = it.val; return { ...it, y0: Math.min(0, it.val), y1: Math.max(0, it.val), end: run }; }
    if (it.type === 'total') return { ...it, y0: Math.min(0, it.val), y1: Math.max(0, it.val), end: it.val };
    const prev = run; run += it.val;
    return { ...it, y0: prev, y1: run, end: run };
  });

  const ys = bars.flatMap(b => [b.y0, b.y1, 0]);
  const span = Math.max(...ys, 15000) - Math.min(...ys, -5000);
  const tStep = span > 45000 ? 15000 : (span > 24000 ? 10000 : 5000);
  const maxV = Math.ceil((Math.max(...ys, 15000) * 1.12) / tStep) * tStep;
  const minV = Math.floor((Math.min(...ys, -5000) * 1.16) / tStep) * tStep;

  const W = 720, H = 252, padL = 48, padR = 14, padT = 22, padB = 34;
  const pW = W - padL - padR, pH = H - padT - padB;
  const yS = v => padT + ((maxV - v) / (maxV - minV)) * pH;
  const step = pW / bars.length;
  const bw = Math.min(52, step * 0.54);

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graphique cascade des aides environnementales et de la marge nette">`;
  for (let tv = minV; tv <= maxV; tv += tStep) {
    const ty = yS(tv);
    const z = tv === 0;
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="${z ? '#7C858B' : '#E5E4DE'}" stroke-width="${z ? '1.3' : '1'}"/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" font-family="Source Sans 3, sans-serif" font-weight="${z ? '700' : '600'}" fill="${z ? '#14191D' : '#4D575E'}">${tv === 0 ? '0' : (tv / 1000) + 'k'}</text>`;
  }

  for (let i = 0; i < bars.length - 1; i++) {
    const x1 = padL + i * step + step / 2 + bw / 2;
    const x2 = padL + (i + 1) * step + step / 2 - bw / 2;
    const yc = yS(bars[i].end);
    svg += `<line x1="${x1.toFixed(1)}" y1="${yc.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${yc.toFixed(1)}" stroke="#B9B7AE" stroke-width="1" stroke-dasharray="3 3"/>`;
  }

  bars.forEach((b, i) => {
    const cx = padL + i * step + step / 2;
    const top = yS(Math.max(b.y0, b.y1));
    const bot = yS(Math.min(b.y0, b.y1));
    const h = Math.max(4, bot - top);
    let fill = '#0F5132';
    if (b.type === 'start') fill = b.val < 0 ? '#9B1C1C' : '#4D575E';
    if (b.type === 'total') fill = b.val >= 0 ? '#10253A' : '#9B1C1C';

    svg += `<g class="wf-g" data-i="${i}" style="cursor:pointer;">`;
    svg += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${fill}" opacity="0.94"/>`;
    const vt = b.type === 'add' ? `+${(b.val / 1000).toFixed(1)}k` : `${(b.val / 1000).toFixed(1)}k`;
    const ly = b.val < 0 && b.type !== 'add' ? bot + 14 : top - 6;
    svg += `<text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="10.8" font-weight="700" font-family="Source Sans 3, sans-serif" fill="${fill}">${vt}</text>`;
    svg += `<text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#374147">${b.lbl}</text>`;
    svg += `</g>`;
  });
  svg += `</svg>`;
  box.innerHTML = svg;

  const wrap = box.parentElement;
  box.querySelectorAll('.wf-g').forEach(g => {
    g.addEventListener('mouseenter', () => {
      const b = bars[Number(g.dataset.i)];
      g.querySelector('rect').setAttribute('opacity', '1');
      const unit = calc.type === 'plaine' ? `${Math.round(b.val / calc.sau)} €/ha` : `${Math.round(b.val / calc.volKL)} €/kL`;
      tt.innerHTML = `<strong>${escHtml(b.lbl)} · ${escHtml(b.tag)}</strong><div class="tt-n">${fmtSigned(b.val)} / an</div><div style="opacity:0.85;">${unit}</div>`;
      tt.classList.add('show');
    });
    g.addEventListener('mousemove', e => {
      const r = wrap.getBoundingClientRect();
      tt.style.left = `${Math.max(85, Math.min(r.width - 85, e.clientX - r.left))}px`;
      tt.style.top = `${Math.max(46, e.clientY - r.top - 8)}px`;
    });
    g.addEventListener('mouseleave', () => {
      g.querySelector('rect').setAttribute('opacity', '0.94');
      tt.classList.remove('show');
    });
  });
}

/* ---------- TRAJECTOIRE 5 ANS SVG ---------- */
function render5YearChart(calc) {
  const box = document.getElementById('traj-svg');
  const tt = document.getElementById('tt-traj');
  const wrap = document.getElementById('traj-wrap');
  if (!box) return;

  const tr = compute5YearTrajectory(calc);
  const ys = tr.years;
  const deltaEl = document.getElementById('traj-delta');
  if (deltaEl) {
    deltaEl.textContent = `${fmtSigned(tr.gain5y)} vs S0 sur 5 ans`;
    deltaEl.style.color = tr.gain5y >= 0 ? 'var(--ok)' : 'var(--danger)';
  }

  const allVals = [0, ...ys.flatMap(d => [d.cumTr, d.cumS0, d.cumRaw])];
  const rawMax = Math.max(...allVals, 40000);
  const rawMin = Math.min(...allVals, -15000);
  const span = rawMax - rawMin;
  const stepV = span > 150000 ? 50000 : (span > 70000 ? 25000 : 15000);
  const maxV = Math.ceil((rawMax * 1.12) / stepV) * stepV;
  const minV = Math.floor((rawMin * 1.14) / stepV) * stepV;

  const W = 680, H = 216, padL = 50, padR = 20, padT = 18, padB = 30;
  const pW = W - padL - padR, pH = H - padT - padB;
  const xS = i => padL + (i / 5) * pW;
  const yS = v => padT + ((maxV - v) / (maxV - minV)) * pH;

  const ptsTr = [{ x: 0, v: 0 }, ...ys.map((d, i) => ({ x: i + 1, v: d.cumTr }))];
  const ptsS0 = [{ x: 0, v: 0 }, ...ys.map((d, i) => ({ x: i + 1, v: d.cumS0 }))];
  const ptsRaw = [{ x: 0, v: 0 }, ...ys.map((d, i) => ({ x: i + 1, v: d.cumRaw }))];

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Projection cumulée de trésorerie sur 5 ans">`;
  for (let tv = minV; tv <= maxV; tv += stepV) {
    const ty = yS(tv);
    const z = tv === 0;
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="${z ? '#7C858B' : '#E5E4DE'}" stroke-width="${z ? '1.3' : '1'}"/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" font-family="Source Sans 3, sans-serif" font-weight="${z ? '700' : '600'}" fill="${z ? '#14191D' : '#4D575E'}">${tv === 0 ? '0' : Math.round(tv / 1000) + 'k'}</text>`;
  }

  svg += `<rect x="${xS(0).toFixed(1)}" y="${padT}" width="${(xS(3) - xS(0)).toFixed(1)}" height="${pH}" fill="#F1F0EC" opacity="0.65"/>`;
  svg += `<text x="${((xS(0) + xS(3)) / 2).toFixed(1)}" y="${padT + 13}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#4D575E">TRANSITION (AN 1–3)</text>`;
  svg += `<text x="${((xS(3) + xS(5)) / 2).toFixed(1)}" y="${padT + 13}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#0F5132">STABILISÉ (AN 4–5)</text>`;

  const pathOf = arr => 'M' + arr.map(p => `${xS(p.x).toFixed(1)},${yS(p.v).toFixed(1)}`).join(' L');
  svg += `<path d="${pathOf(ptsTr)} L${xS(5).toFixed(1)},${yS(0).toFixed(1)} L${xS(0).toFixed(1)},${yS(0).toFixed(1)} Z" fill="#0F5132" opacity="0.07"/>`;
  svg += `<path d="${pathOf(ptsRaw)}" fill="none" stroke="#9B1C1C" stroke-width="1.8" stroke-dasharray="3 3"/>`;
  svg += `<path d="${pathOf(ptsS0)}" fill="none" stroke="#4D575E" stroke-width="2" stroke-dasharray="5 4"/>`;
  svg += `<path d="${pathOf(ptsTr)}" fill="none" stroke="#0F5132" stroke-width="2.6" stroke-linejoin="round"/>`;

  ptsTr.slice(1).forEach(p => {
    svg += `<circle cx="${xS(p.x).toFixed(1)}" cy="${yS(p.v).toFixed(1)}" r="4" fill="#FFFFFF" stroke="#0F5132" stroke-width="2.2"/>`;
  });

  const lastTr = ys[4].cumTr, lastS0 = ys[4].cumS0;
  const yTr = yS(lastTr), yS0 = yS(lastS0);
  svg += `<text x="${(xS(5) - 4).toFixed(1)}" y="${(yTr - 9).toFixed(1)}" text-anchor="end" font-size="10.8" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#0F5132">${lastTr >= 0 ? '+' : ''}${Math.round(lastTr / 1000)}k €</text>`;
  if (Math.abs(lastTr - lastS0) >= 500) {
    const yS0Lbl = Math.abs(yTr - yS0) < 18 ? yS0 + 15 : yS0 - 8;
    svg += `<text x="${(xS(5) - 4).toFixed(1)}" y="${yS0Lbl.toFixed(1)}" text-anchor="end" font-size="10" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#4D575E">${lastS0 >= 0 ? '+' : ''}${Math.round(lastS0 / 1000)}k €</text>`;
  }

  ['T0', 'An 1', 'An 2', 'An 3', 'An 4', 'An 5'].forEach((lbl, i) => {
    svg += `<text x="${xS(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#374147">${lbl}</text>`;
  });

  svg += `<line id="traj-ch" x1="0" y1="${padT}" x2="0" y2="${padT + pH}" stroke="#14191D" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
  svg += `<rect id="traj-hit" x="${padL}" y="${padT}" width="${pW}" height="${pH}" fill="transparent" style="cursor:crosshair;"/>`;
  svg += `</svg>`;
  box.innerHTML = svg;

  document.getElementById('traj-legend').innerHTML = `
    <span class="lg-i"><i class="lg-s" style="background:#0F5132"></i>TerraRisk (${fmtSigned(lastTr)})</span>
    <span class="lg-i"><i class="lg-s" style="background:#4D575E"></i>S0 (${fmtSigned(lastS0)})</span>
    <span class="lg-i"><i class="lg-s" style="background:#9B1C1C"></i>Sans aides (An 3 : ${fmtSigned(tr.trouAn3)})</span>
  `;

  const hit = document.getElementById('traj-hit');
  const ch = document.getElementById('traj-ch');
  const svgEl = box.querySelector('svg');
  hit.addEventListener('mousemove', e => {
    const sr = svgEl.getBoundingClientRect();
    const rx = ((e.clientX - sr.left) / sr.width) * W;
    const idx = Math.max(1, Math.min(5, Math.round(((rx - padL) / pW) * 5)));
    const d = ys[idx - 1];
    const cx = xS(idx);
    ch.setAttribute('x1', cx); ch.setAttribute('x2', cx); ch.setAttribute('opacity', '0.5');
    tt.innerHTML = `<strong>${d.label} (cumulé hors DPB)</strong>
      <div class="tt-n" style="color:#C5E6D3;">TerraRisk : ${fmtSigned(d.cumTr)} (${fmtSigned(d.anTr)}/an)</div>
      <div>S0 subi : ${fmtSigned(d.cumS0)}</div>
      <div style="color:#FBC5C5;">Sans aides : ${fmtSigned(d.cumRaw)}</div>`;
    const wr = wrap.getBoundingClientRect();
    tt.style.left = `${Math.max(96, Math.min(wr.width - 96, e.clientX - wr.left))}px`;
    tt.style.top = `${Math.max(48, e.clientY - wr.top - 10)}px`;
    tt.classList.add('show');
  });
  hit.addEventListener('mouseleave', () => {
    ch.setAttribute('opacity', '0'); tt.classList.remove('show');
  });
}

/* ---------- ROTATION BAR ---------- */
function renderRotation(calc) {
  const tot = calc.rotation.reduce((s, r) => s + r.ha, 0) || 1;
  document.getElementById('rot-title').textContent = calc.type === 'plaine' ? 'Assolement & couverts' : 'Occupation du sol & bocage';
  document.getElementById('rot-meta').textContent = calc.type === 'plaine'
    ? `${calc.sau} ha · ${Math.round(calc.couvertsHa)} ha couverts`
    : `${calc.sau} ha · ${fmtDec(calc.haiesKm)} km haies (${Math.round((calc.haiesKm * 1000) / calc.sau)} m/ha)`;

  document.getElementById('rot-bar').innerHTML = calc.rotation
    .map(r => `<div class="rot-seg" style="width:${((r.ha / tot) * 100).toFixed(1)}%;background:${r.col};" title="${escHtml(r.nom)} : ${Math.round(r.ha)} ha"></div>`)
    .join('');

  document.getElementById('rot-legend').innerHTML = calc.rotation
    .map(r => `<span class="rot-item"><i class="rot-dot" style="background:${r.col};"></i>${escHtml(r.nom)} : <strong>${Math.round(r.ha)} ha</strong> (${Math.round((r.ha / tot) * 100)} %)</span>`)
    .join('');
}

/* ---------- MARKET CHART 2021-2026 ---------- */
function renderMarketChart(calc) {
  const sKey = STATE.marketSeries;
  const metaMap = {
    ble:   { titre: 'Blé MATIF', unite: '€/t', color: '#10253A', base: -22, pm: calc.type === 'plaine' ? calc.pmApres : null, sim: calc.type === 'plaine' ? STATE.radarPrixPlaine : null },
    colza: { titre: 'Colza MATIF', unite: '€/t', color: '#0F5132', base: -20, pm: null, sim: null },
    azote: { titre: 'Ammonitrate 33,5 % (MACF)', unite: '€/t', color: '#9B1C1C', base: 0, pm: null, sim: null },
    lait:  { titre: 'Lait standard France', unite: '€/1 000 L', color: '#10253A', base: 0, pm: calc.type === 'bocage' ? calc.pmApres : null, sim: calc.type === 'bocage' ? STATE.radarPrixBocage : null },
    soja:  { titre: 'Tourteau soja Montoir', unite: '€/t', color: '#8A3E05', base: 0, pm: null, sim: null }
  };
  const m = metaMap[sKey];
  const vals = REF.hist.map(x => x[sKey]);
  const netVals = m.base !== 0 ? vals.map(v => v + m.base) : null;
  const all = [...vals, ...(netVals || []), ...(m.pm ? [m.pm] : []), ...(m.sim ? [m.sim] : [])];
  const rawMax = Math.max(...all), rawMin = Math.min(...all);
  const yStep = (rawMax - rawMin) > 320 ? 100 : 50;
  const maxV = Math.ceil((rawMax + yStep * 0.25) / yStep) * yStep;
  const minV = Math.max(0, Math.floor((rawMin - yStep * 0.25) / yStep) * yStep);

  const W = 610, H = 256, padL = 48, padR = 16, padT = 20, padB = 30;
  const pW = W - padL - padR, pH = H - padT - padB;
  const xS = i => padL + (i / (REF.hist.length - 1)) * pW;
  const yS = v => padT + ((maxV - v) / (maxV - minV)) * pH;

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Historique trimestriel ${escHtml(m.titre)} 2021 à 2026">
    <defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${m.color}" stop-opacity="0.12"/><stop offset="100%" stop-color="${m.color}" stop-opacity="0"/></linearGradient></defs>`;

  for (let tv = minV; tv <= maxV; tv += yStep) {
    const ty = yS(tv);
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="#E5E4DE" stroke-width="1"/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#4D575E">${tv}</text>`;
  }

  if (m.pm) {
    const yPm = yS(m.pm);
    svg += `<rect x="${padL}" y="${padT}" width="${pW}" height="${Math.max(0, yPm - padT).toFixed(1)}" fill="#EAF5EE" opacity="0.65"/>`;
    svg += `<line x1="${padL}" y1="${yPm.toFixed(1)}" x2="${W - padR}" y2="${yPm.toFixed(1)}" stroke="#8A3E05" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  }
  if (m.sim) {
    const ySim = yS(m.sim);
    svg += `<line x1="${padL}" y1="${ySim.toFixed(1)}" x2="${W - padR}" y2="${ySim.toFixed(1)}" stroke="#10253A" stroke-width="1.4" stroke-dasharray="2 3" opacity="0.8"/>`;
  }

  const pts = vals.map((v, i) => `${xS(i).toFixed(1)},${yS(v).toFixed(1)}`);
  svg += `<path d="M${xS(0).toFixed(1)},${(padT + pH).toFixed(1)} L${pts.join(' L')} L${xS(vals.length - 1).toFixed(1)},${(padT + pH).toFixed(1)} Z" fill="url(#mg)"/>`;
  svg += `<path d="M${pts.join(' L')}" fill="none" stroke="${m.color}" stroke-width="2.2" stroke-linejoin="round"/>`;
  if (netVals) {
    const nPts = netVals.map((v, i) => `${xS(i).toFixed(1)},${yS(v).toFixed(1)}`);
    svg += `<path d="M${nPts.join(' L')}" fill="none" stroke="#0F5132" stroke-width="2" stroke-dasharray="4 3"/>`;
  }

  if (m.pm) {
    const yPm = yS(m.pm);
    const pt = `Point mort : ${fmtDec(m.pm)} ${m.unite}`;
    const pw = Math.max(154, pt.length * 6.5);
    const py = Math.max(padT + 3, yPm - 24);
    svg += `<rect x="${padL + 6}" y="${py.toFixed(1)}" width="${pw.toFixed(1)}" height="20" rx="5" fill="#FCF3E3" stroke="#E8C68D" stroke-width="1"/>`;
    svg += `<text x="${padL + 13}" y="${(py + 14).toFixed(1)}" font-size="10.2" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#8A3E05">${pt}</text>`;
  }

  REF.hist.forEach((h, i) => {
    if (i % 4 === 0 || i === REF.hist.length - 1) {
      svg += `<text x="${xS(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#4D575E">${h.p}</text>`;
    }
  });

  svg += `<line id="mkt-ch" x1="0" y1="${padT}" x2="0" y2="${padT + pH}" stroke="#14191D" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
  svg += `<circle id="mkt-dot" cx="0" cy="0" r="4.5" fill="#FFFFFF" stroke="${m.color}" stroke-width="2.2" opacity="0"/>`;
  svg += `<rect id="mkt-hit" x="${padL}" y="${padT}" width="${pW}" height="${pH}" fill="transparent" style="cursor:crosshair;"/>`;
  svg += `</svg>`;

  const box = document.getElementById('mkt-svg');
  const tt = document.getElementById('tt-mkt');
  const wrap = document.getElementById('mkt-wrap');
  box.innerHTML = svg;

  document.getElementById('mkt-legend').innerHTML = `
    <span class="lg-i"><i class="lg-s" style="background:${m.color}"></i>${escHtml(m.titre)}</span>
    ${netVals ? `<span class="lg-i"><i class="lg-s" style="background:#0F5132"></i>Net ferme Calvados (${m.base} €/t)</span>` : ''}
    ${m.pm ? `<span class="lg-i"><i class="lg-s" style="background:#8A3E05"></i>Point mort (${fmtDec(m.pm)} ${m.unite})</span>` : ''}
    ${m.sim ? `<span class="lg-i"><i class="lg-s" style="background:#10253A"></i>Simulé (${m.sim} ${m.unite})</span>` : ''}
  `;

  const hit = document.getElementById('mkt-hit');
  const ch = document.getElementById('mkt-ch');
  const dot = document.getElementById('mkt-dot');
  const svgEl = box.querySelector('svg');

  hit.addEventListener('mousemove', e => {
    const sr = svgEl.getBoundingClientRect();
    const rx = ((e.clientX - sr.left) / sr.width) * W;
    const idx = Math.max(0, Math.min(REF.hist.length - 1, Math.round(((rx - padL) / pW) * (REF.hist.length - 1))));
    const cx = xS(idx), val = vals[idx], netV = netVals ? netVals[idx] : val;
    ch.setAttribute('x1', cx); ch.setAttribute('x2', cx); ch.setAttribute('opacity', '0.5');
    dot.setAttribute('cx', cx); dot.setAttribute('cy', yS(val)); dot.setAttribute('opacity', '1');
    const dm = m.pm ? netV - m.pm : null;
    tt.innerHTML = `<strong>${REF.hist[idx].p}</strong><div class="tt-n">${val} ${m.unite}</div>${netVals ? `<div>Net ferme : ${netV} ${m.unite}</div>` : ''}${dm !== null ? `<div style="color:${dm >= 0 ? '#C5E6D3' : '#FBC5C5'};">${dm >= 0 ? '+' : ''}${fmtDec(dm)} vs point mort</div>` : ''}`;
    const wr = wrap.getBoundingClientRect();
    tt.style.left = `${Math.max(85, Math.min(wr.width - 85, e.clientX - wr.left))}px`;
    tt.style.top = `${Math.max(46, e.clientY - wr.top - 10)}px`;
    tt.classList.add('show');
  });
  hit.addEventListener('mouseleave', () => {
    ch.setAttribute('opacity', '0'); dot.setAttribute('opacity', '0'); tt.classList.remove('show');
  });
}

/* ---------- ALERTES & PALIERS ---------- */
function renderRadarAndAlerts(calc) {
  const azStats = percentile36m('azote', 560);
  const sjStats = percentile36m('soja', 462);
  const alerts = [];
  let tbl = '';

  if (calc.type === 'plaine') {
    const px = STATE.radarPrixPlaine, pm = calc.pmApres;
    const paliers = [
      { tr: 'Palier 1 (20 %)', cum: 20, s: pm + 15, out: 'Prix ferme coopérative' },
      { tr: 'Palier 2 (+20 %)', cum: 40, s: pm + 30, out: 'Prix ferme ou prix moyen' },
      { tr: 'Palier 3 (+20 %)', cum: 60, s: pm + 45, out: 'Prix ferme ou PMG' },
      { tr: 'Palier 4 (+20 %)', cum: 80, s: pm + 65, out: 'Plafond 80 % avant moisson' }
    ];
    const hit = paliers.filter(p => px >= p.s);
    const cible = hit.length ? hit[hit.length - 1].cum : 0;

    if (cible > STATE.radarCouv) {
      alerts.push({ cls: 'ok', txt: `<strong>Sécurisation recommandée</strong> — Blé net (${px} €/t) au-dessus du Palier ${hit.length}. Porter la couverture de ${STATE.radarCouv} % à ${cible} %.` });
    } else if (px < pm) {
      alerts.push({ cls: 'danger', txt: `<strong>Sous point mort (${px} €/t)</strong> — Éviter les ventes spot à perte ; couverture active : ${STATE.radarCouv} %.` });
    } else {
      alerts.push({ cls: 'ok', txt: `<strong>Couverture alignée (${STATE.radarCouv} %)</strong> — Marge actuelle : +${fmtDec(px - pm)} €/t au-dessus du point mort.` });
    }
    alerts.push({ cls: 'warn', txt: `<strong>Azote MACF (560 €/t · ${azStats.pct}e perc.)</strong> — Fractionner les achats ; baisse structurelle de -${Math.round(calc.nBaissePct)} % active.` });

    tbl = `<table><thead><tr><th>Tranche</th><th class="r">Seuil net</th><th class="r">Cumul</th><th>Statut</th><th>Contrat physique</th></tr></thead><tbody>`;
    paliers.forEach(p => {
      const done = STATE.radarCouv >= p.cum, reached = px >= p.s;
      const st = done
        ? `<span class="tag-txt green">${ICO.ok}Couvert</span>`
        : (reached ? `<span class="tag-txt orange">${ICO.warn}À sécuriser</span>` : `<span class="tag-txt muted">En veille</span>`);
      tbl += `<tr><td><strong>${p.tr}</strong></td><td class="r">${fmtDec(p.s)} €/t</td><td class="r">${p.cum} %</td><td>${st}</td><td>${p.out}</td></tr>`;
    });
    tbl += `</tbody></table>`;
  } else {
    const px = STATE.radarPrixBocage, pm = calc.pmApres, diff = px - pm;
    if (diff >= 15) {
      alerts.push({ cls: 'ok', txt: `<strong>Marge lait positive (+${fmtDec(diff)} €/kL)</strong> — Provisionner 10 €/kL en réserve sécheresse.` });
    } else if (diff >= -3) {
      alerts.push({ cls: 'warn', txt: `<strong>Équilibre tenu (${diff >= 0 ? '+' : ''}${fmtDec(diff)} €/kL)</strong> — Le conventionnel S0 perd -18 €/kL au même cours.` });
    } else {
      alerts.push({ cls: 'danger', txt: `<strong>Effet ciseaux (${fmtDec(diff)} €/kL)</strong> — Contrat pluriannuel EGalim indexé IPAMPA recommandé.` });
    }
    alerts.push({ cls: 'warn', txt: `<strong>Soja 462 €/t (${sjStats.pct}e perc.)</strong> — Autonomie méteils (-${fmtDec(calc.sojaEviteT)} t/an) ; bloquer les résiduels sous 410 €/t.` });

    tbl = `<table><thead><tr><th>Poste Bocage</th><th>Repère Déc. 2026</th><th>Action TerraRisk</th></tr></thead><tbody>
      <tr><td><strong>Lait livré (${Math.round(calc.volKL)} kL)</strong></td><td class="num">${px} €/kL vs PM ${fmtDec(pm)} €</td><td>Contrat EGalim indexé IPAMPA + Prime Scope 3</td></tr>
      <tr><td><strong>Tourteau soja</strong></td><td class="num">462 €/t (${sjStats.pct}e perc.)</td><td>Substitution physique par méteils (-${fmtDec(calc.sojaEviteT)} t/an)</td></tr>
      <tr><td><strong>Sécheresse</strong></td><td>Risque fourrage estival</td><td>Ligne verte calibrée + ${calc.haiesKm} km haies (SYMBIOSE)</td></tr>
    </tbody></table>`;
  }

  const html = alerts.map(a => noticeHtml(a.cls, a.txt)).join('');
  document.getElementById('radar-alerts').innerHTML = html;
  document.getElementById('ov-alerts').innerHTML = html;
  document.getElementById('paliers-tbl').innerHTML = tbl;
}

/* ---------- STRESS-TESTS & COMPARATIVE BARS ---------- */
function renderStress(calc) {
  const s0 = getS0Calc(calc);
  const live = {
    dPrix: STATE.stressPrix / 100, dRdt: STATE.stressRdt / 100, dIntr: STATE.stressIntr / 100,
    fourrage: (calc.type === 'bocage' && STATE.stressRdt < 0) ? Math.round(Math.abs(STATE.stressRdt) * 1500) : 0
  };
  const r0L = evalStress(s0, 0, live), rUL = evalStress(calc, STATE.radarCouv, live);
  const gain = rUL.ebe - r0L.ebe;
  const cls = rUL.statut === 'green' ? 'ok' : (rUL.statut === 'orange' ? 'warn' : 'danger');
  const reco = rUL.dscr < 1.0
    ? `Ligne tampon recommandée : <strong>${fmtEur(Math.max(5000, Math.ceil((calc.annuites - rUL.ebe) / 5000) * 5000))}</strong> (${fmtSigned(gain)} d'EBE préservé vs S0).`
    : `Annuités (${fmtEur(calc.annuites)}) couvertes · <strong>${fmtSigned(gain)} d'EBE</strong> préservé vs S0.`;

  document.getElementById('stress-banner').innerHTML = noticeHtml(cls, `<strong>DSCR actif : ${fmtDscr(rUL)}</strong> (EBE ${fmtEur(rUL.ebe)} vs S0 ${fmtEur(r0L.ebe)}) — ${reco}`);

  const chocs = getChocs(calc.type);
  let tbl = `<table><thead><tr><th>Scénario</th><th class="r">S0 (subi)</th><th class="r">TerraRisk (${STATE.radarCouv} % couv.)</th><th class="r">EBE préservé</th><th>Statut</th></tr></thead><tbody>`;
  let bars = '';

  chocs.forEach(c => {
    const a0 = evalStress(s0, 0, c), aU = evalStress(calc, STATE.radarCouv, c);
    tbl += `<tr class="${c.id === STATE.chocPreset ? 'hl' : ''}">
      <td><strong>${c.nom}</strong></td>
      <td class="r">${fmtEur(a0.ebe)} · <span class="tag-txt ${a0.statut}">${fmtDscr(a0)}</span></td>
      <td class="r"><strong>${fmtEur(aU.ebe)}</strong> · <span class="tag-txt ${aU.statut}">${fmtDscr(aU)}</span></td>
      <td class="r" style="color:var(--ok);font-weight:700;">${fmtSigned(aU.ebe - a0.ebe)}</td>
      <td><span class="tag-txt ${aU.statut}">${icoForStatus(aU.statut)}${aU.label}</span></td>
    </tr>`;

    if (c.id !== 'base') {
      const p0 = Math.max(2, Math.min(100, (Math.max(0, a0.dscr) / 2.2) * 100));
      const pU = Math.max(3, Math.min(100, (Math.max(0, aU.dscr) / 2.2) * 100));
      const bCls = aU.statut === 'green' ? 'ok' : (aU.statut === 'orange' ? 'warn' : 'bad');
      bars += `
        <div class="dscr-item">
          <div class="dscr-top">
            <strong>${c.short}</strong>
            <span class="dscr-nums">S0 ${fmtDscrShort(a0)} → <b class="${bCls}">${fmtDscrShort(aU)} (${aU.label})</b></span>
          </div>
          <div class="dscr-bars">
            <div class="d-track" title="Conventionnel S0 : ${fmtDscr(a0)}"><div class="d-fill s0" style="width:${p0.toFixed(1)}%;"></div></div>
            <div class="d-track" title="TerraRisk : ${fmtDscr(aU)}"><div class="d-fill ${aU.statut}" style="width:${pU.toFixed(1)}%;"></div></div>
            <div class="d-ref" style="left:45.45%;" data-t="1,0×"></div>
            <div class="d-ref" style="left:56.82%;" data-t="1,25×"></div>
          </div>
        </div>`;
    }
  });
  tbl += `</tbody></table>`;
  document.getElementById('stress-tbl').innerHTML = tbl;
  document.getElementById('ov-dscr').innerHTML = bars;

  const fin = computeGreenFinancing(calc, s0);
  const tr5 = compute5YearTrajectory(calc);
  const finEl = document.getElementById('fin-strip');
  if (finEl) {
    finEl.innerHTML = `
      <div class="fin-box">
        <span>Éligibilité Prêt Vert</span>
        <strong class="ok">${fin.bonif5y > 0 ? fmtEur(fin.bonif5y) + ' économisés' : 'Non activé'}</strong>
        <small>Bonification -0,60 pt cumulée sur 5 ans</small>
      </div>
      <div class="fin-box">
        <span>Ligne trésorerie tampon</span>
        <strong class="${fin.ligneVerte === 0 ? 'ok' : 'warn'}">${fin.ligneVerte === 0 ? '0 € (autosuffisant)' : fmtEur(fin.ligneVerte)}</strong>
        <small>${fin.ligneVerte === 0 ? '0 défaut sur les 4 chocs bancaires' : 'Calibrée sur choc extrême · annuités ' + fmtEur(calc.annuites)}</small>
      </div>
      <div class="fin-box">
        <span>Gain trésorerie 5 ans vs S0</span>
        <strong class="ok">${fmtSigned(tr5.gain5y)}</strong>
        <small>Cumul hors DPB : ${fmtSigned(tr5.years[4].cumTr)} vs ${fmtSigned(tr5.years[4].cumS0)}</small>
      </div>
    `;
  }

  const stEl = document.getElementById('ov-bank-status');
  if (fin.minDscr >= 1.0) {
    stEl.className = 'status-pill ok';
    stEl.innerHTML = `${ICO.ok}<span>0 défaut sur 4 chocs (DSCR min ${fmtDec(fin.minDscr, 2)}×)</span>`;
  } else {
    stEl.className = 'status-pill warn';
    stEl.innerHTML = `${ICO.warn}<span>Choc extrême : ligne verte ${fmtEur(fin.ligneVerte)} recommandée</span>`;
  }
}

/* ---------- PASSEPORT BANQUE A4 ---------- */
function renderPassport(calc, score) {
  const s0 = getS0Calc(calc);
  const prof = STATE.farmProfiles[STATE.farm];
  const safeNom = escHtml(prof.nom);
  const safeCom = escHtml(prof.commune);
  const chocs = getChocs(calc.type);

  const rowsStress = chocs.map(c => {
    const a0 = evalStress(s0, 0, c), aU = evalStress(calc, STATE.radarCouv, c);
    return `<tr><td>${c.nom}</td><td class="r">${fmtEur(a0.ebe)} (${fmtDscr(a0)})</td><td class="r"><strong>${fmtEur(aU.ebe)} (${fmtDscr(aU)})</strong></td><td><span class="tag-txt ${aU.statut}">${icoForStatus(aU.statut)}${aU.label}</span></td></tr>`;
  }).join('');

  const rowsAides = calc.aidesDetail.filter(a => Math.round(a.val) > 0)
    .map(a => `<tr><td>${escHtml(a.nom)} <span style="color:var(--ink-3);font-size:0.78rem;">(${escHtml(a.tag)})</span></td><td class="r"><strong>${fmtEur(a.val)}</strong></td></tr>`).join('');

  const subFarm = calc.type === 'plaine'
    ? `${safeNom} · ${safeCom} · ${calc.sau} ha Grandes Cultures`
    : `${safeNom} · ${safeCom} · ${calc.sau} ha · ${Math.round(calc.volKL)} kL livrés (base ${calc.baseLaitKL} kL) · ${calc.haiesKm} km haies`;

  const fin = computeGreenFinancing(calc, s0);
  const tr5 = compute5YearTrajectory(calc);
  const verdict = score.tier === 'ok'
    ? 'Éligible Prêt Transition Vert bonifié (0 défaut sur les 4 chocs).'
    : score.tier === 'warn'
      ? `Dossier solide avec ligne de trésorerie verte de ${fmtEur(fin.ligneVerte)} en sécurité.`
      : `Ligne de trésorerie verte (${fmtEur(fin.ligneVerte)}) ou différé d'annuités requis face aux chocs.`;

  document.getElementById('pp-sheet').innerHTML = `
    <div class="pp-head">
      <img src="assets/logo_terrarisk_officiel.png" alt="TerraRisk" />
      <div class="pp-title">
        <h2>PASSEPORT « TRANSITION BANKABLE »</h2>
        <p><strong>${subFarm}</strong></p>
        <p>Horizon : ${STATE.phase === 'an1_3' ? 'Années 1–3 (Transition prudente)' : 'Années 4+ (Stabilisé)'} · Annuités : ${fmtEur(calc.annuites)} / an · ${STATE.isCustomized ? 'Paramètres saisis' : 'Cas type référentiel Calvados'}</p>
      </div>
    </div>

    <div class="pp-verdict ${score.tier === 'ok' ? '' : score.tier}">
      <div class="pp-verdict-left">
        ${icoForStatus(score.tier)}
        <div>
          <strong>Score ${score.total}/100 · ${score.verdictShort}</strong>
          <span>${verdict}</span>
        </div>
      </div>
      <div class="pp-verdict-scores">
        <span>Marge <b>${score.scoreMarge}/40</b></span>
        <span>DSCR <b>${score.scoreStress}/35</b></span>
        <span>CO₂ <b>${score.scoreImpact}/25</b></span>
      </div>
    </div>

    <div class="pp-sec">
      <h3>1. Synthèse financière &amp; point mort</h3>
      <div class="kpi-strip" style="margin-bottom:0;">
        <div class="kpi-cell"><div class="kpi-k">Marge avant aides</div><div class="kpi-v ${calc.margeHors < 0 ? 'neg' : ''} num">${fmtSigned(calc.margeHors)}</div></div>
        <div class="kpi-cell"><div class="kpi-k">Aides arbitrées</div><div class="kpi-v ok num">${fmtEur(calc.totalAides)}</div></div>
        <div class="kpi-cell"><div class="kpi-k">Marge nette TerraRisk</div><div class="kpi-v ok num">${fmtSigned(calc.margeAvec)}</div></div>
        <div class="kpi-cell"><div class="kpi-k">Point mort</div><div class="kpi-v num" style="font-size:1.22rem;">${fmtDec(calc.pmApres)} ${calc.unitePM}</div><div class="kpi-s">vs ${fmtDec(calc.pmRefS0)} (S0)</div></div>
      </div>
    </div>

    <div class="pp-sec">
      <h3>2. Revenus environnementaux arbitrés &amp; bilan carbone</h3>
      <div class="grid-2">
        <div class="tbl-wrap"><table><thead><tr><th>Dispositif</th><th class="r">Montant / an</th></tr></thead><tbody>${rowsAides}<tr class="hl"><td>Total arbitré</td><td class="r">${fmtEur(calc.totalAides)}</td></tr></tbody></table></div>
        <div style="font-size:0.86rem;color:var(--ink-2);">
          <p style="margin:0 0 10px;"><strong>Impact certifiable :</strong> ${fmtDec(calc.co2Total)} tCO₂eq/an · -${Math.round(calc.nBaissePct)} % azote minéral${calc.type === 'plaine' ? ` · -${Math.round(calc.iftBaissePct)} % IFT.` : ` · -${fmtDec(calc.sojaEviteT)} t soja/an · ${calc.haiesKm} km haies.`}</p>
          <div class="notice-stack">${calc.arbitrages.map(a => noticeHtml('info', a)).join('')}</div>
        </div>
      </div>
    </div>

    <div class="pp-sec page-break">
      <h3>3. Stress-tests bancaires (DSCR = EBE disponible / Annuités ${fmtEur(calc.annuites)})</h3>
      <p style="font-size:0.84rem;color:var(--ink-3);margin:0 0 10px;">EBE incluant DPB de base (${fmtEur(calc.dpb)}). Couverture active : ${STATE.radarCouv} %. Repères : ≥ 1,25× Bancable · 1,00–1,24× Vigilance · &lt; 1,00× Ligne tampon.</p>
      <div class="tbl-wrap"><table><thead><tr><th>Scénario de choc</th><th class="r">Conventionnel S0</th><th class="r">Trajectoire TerraRisk</th><th>Statut</th></tr></thead><tbody>${rowsStress}</tbody></table></div>
    </div>

    <div class="pp-sec">
      <h3>4. Projection trésorerie 5 ans &amp; dimensionnement Prêt Vert</h3>
      <div class="fin-strip" style="margin-bottom:12px;">
        <div class="fin-box"><span>Économie Prêt Vert (5 ans)</span><strong class="ok">${fmtEur(fin.bonif5y)}</strong><small>Bonification -0,60 pt/an</small></div>
        <div class="fin-box"><span>Ligne tampon recommandée</span><strong class="${fin.ligneVerte === 0 ? 'ok' : 'warn'}">${fin.ligneVerte === 0 ? '0 €' : fmtEur(fin.ligneVerte)}</strong><small>${fin.ligneVerte === 0 ? '0 défaut sur 4 chocs' : 'Filet sur choc extrême'}</small></div>
        <div class="fin-box"><span>Surplus cumulé 5 ans vs S0</span><strong class="ok">${fmtSigned(tr5.gain5y)}</strong><small>Hors DPB (An 1–5)</small></div>
      </div>
      <div class="tbl-wrap">
        <table>
          <thead><tr><th>Cumul net hors DPB</th>${tr5.years.map(d => `<th class="r">${d.label}</th>`).join('')}</tr></thead>
          <tbody>
            <tr><td>Conventionnel S0</td>${tr5.years.map(d => `<td class="r">${fmtSigned(d.cumS0)}</td>`).join('')}</tr>
            <tr><td>Transition sans aides</td>${tr5.years.map(d => `<td class="r" style="color:var(--danger);">${fmtSigned(d.cumRaw)}</td>`).join('')}</tr>
            <tr class="hl"><td>Trajectoire TerraRisk</td>${tr5.years.map(d => `<td class="r">${fmtSigned(d.cumTr)}</td>`).join('')}</tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="pp-legal">
      <strong>Sources :</strong> Arvalis, Terres Inovia, Idele INOSYS &amp; CAP'2ER, ADEME, PAC 2025, AESN, SYMBIOSE Normandie, Euronext / FranceAgriMer (cours réf. Déc. 2026).
      <strong>Clause OAD :</strong> Document analytique généré sur paramètres déclarés ; hors champ AMF / MIFID II / ORIAS (zéro conseil CIF, zéro exécution d'ordre, zéro courtage). Données propriété exclusive de l'exploitant (RGPD &amp; Charte Data-Agri).
    </div>
  `;
}

/* ---------- ORCHESTRATION ---------- */
function recalcAll() {
  paintSliders();
  updateProvenanceBar();

  const prof = STATE.farmProfiles[STATE.farm];
  const annInput = clampNum(document.getElementById('f-annuites').value, 15000, 90000, 42000);
  const calc = STATE.farm === 'plaine'
    ? calcPlaine(readPlaineInputs(), STATE.phase, STATE.customAnnuites ? annInput : null)
    : calcBocage(readBocageInputs(), STATE.phase, STATE.customAnnuites ? annInput : null);

  if (!STATE.customAnnuites) {
    document.getElementById('f-annuites').value = Math.round(calc.annuites / 2000) * 2000;
    paintSliders();
  }
  document.getElementById('v-f-annuites').textContent = fmtEur(calc.annuites);
  STATE.lastCalc = calc;

  ['p-eco','p-pse','p-filiere','p-lbc','p-pret','b-eco','b-bonushaies','b-pse','b-filiere','b-lbc','b-pret'].forEach(id => {
    const el = document.getElementById(id), card = document.getElementById('lc-' + id);
    if (el && card) {
      card.classList.toggle('is-on', el.checked);
      card.classList.remove('is-overridden');
    }
  });
  if (calc.type === 'bocage' && calc.bonusOverridden) {
    document.getElementById('lc-b-bonushaies').classList.add('is-overridden');
  }

  if (calc.type === 'plaine') {
    document.getElementById('v-p-sau').textContent = `${calc.sau} ha`;
    document.getElementById('v-p-leg').textContent = `${fmtDec(document.getElementById('p-leg').value)} %`;
    document.getElementById('v-p-azote').textContent = `-${document.getElementById('p-azote').value} %`;
    document.getElementById('v-p-ift').textContent = `-${document.getElementById('p-ift').value} %`;
    document.getElementById('top-farm').textContent = `${prof.nom} · ${calc.sau} ha`;
    document.getElementById('sim-zone-tag').textContent = 'Plaine · Calvados';
  } else {
    document.getElementById('v-b-sau').textContent = `${calc.sau} ha`;
    document.getElementById('v-b-lait').textContent = `${fmtInt(calc.baseLaitKL)}\u00A0000\u00A0L`;
    document.getElementById('v-b-haies').textContent = `${fmtDec(calc.haiesKm)} km`;
    document.getElementById('v-b-soja').textContent = `-${document.getElementById('b-soja').value} %`;
    document.getElementById('v-b-azote').textContent = `-${document.getElementById('b-azote').value} %`;
    document.getElementById('top-farm').textContent = `${prof.nom} · ${calc.sau} ha · ${Math.round(calc.volKL)} kL`;
    document.getElementById('sim-zone-tag').textContent = 'Bocage · Calvados';
  }

  const navCount = document.getElementById('nav-arb-count');
  navCount.textContent = calc.arbitrages.length;
  navCount.style.display = calc.arbitrages.length ? 'inline-block' : 'none';

  const arbHtml = calc.arbitrages.map(t => noticeHtml('info', t)).join('');
  document.getElementById('ov-arb').innerHTML = arbHtml;
  document.getElementById('sim-arb').innerHTML = arbHtml;

  // Overview KPIs
  const subHors = calc.margeHors < 0 ? 'Trou brut avant aides' : `${Math.round(calc.margeHors / calc.sau)} €/ha`;
  const subAides = calc.type === 'plaine' ? `${Math.round(calc.totalAides / calc.sau)} €/ha arbitrés` : `${Math.round(calc.totalAides / calc.volKL)} €/kL arbitrés`;
  const subAvec = `${Math.round(calc.margeAvec / calc.sau)} €/ha · hors DPB`;
  const pmLbl = calc.type === 'plaine' ? 'Point mort Blé' : 'Point mort Lait';
  const dPM = calc.pmApres - calc.pmRefS0;
  const subPM = `${dPM <= 0 ? '' : '+'}${fmtDec(dPM)} vs S0 (${fmtDec(calc.pmRefS0)})`;

  const ovH = document.getElementById('ov-marge-hors');
  ovH.textContent = fmtSigned(calc.margeHors);
  ovH.className = 'kpi-v num ' + (calc.margeHors < 0 ? 'neg' : 'ok');
  document.getElementById('ov-marge-hors-sub').textContent = subHors;
  document.getElementById('ov-aides').textContent = fmtEur(calc.totalAides);
  document.getElementById('ov-aides-sub').textContent = subAides;
  const ovA = document.getElementById('ov-marge-avec');
  ovA.textContent = fmtSigned(calc.margeAvec);
  ovA.className = 'kpi-v num ' + (calc.margeAvec >= 0 ? 'ok' : 'neg');
  document.getElementById('ov-marge-avec-sub').textContent = subAvec;
  document.getElementById('ov-pm-lbl').textContent = pmLbl;
  document.getElementById('ov-pm').textContent = `${fmtDec(calc.pmApres)} ${calc.unitePM}`;
  document.getElementById('ov-pm-sub').textContent = subPM;

  // Compact Simulator summary strip
  const simA = document.getElementById('kpi-marge-avec');
  simA.textContent = fmtSigned(calc.margeAvec);
  simA.className = 'num ' + (calc.margeAvec >= 0 ? 'ok' : 'neg');
  document.getElementById('kpi-pm-lbl').textContent = pmLbl;
  document.getElementById('kpi-pm').textContent = `${fmtDec(calc.pmApres)} ${calc.unitePM}`;
  document.getElementById('kpi-aides').textContent = fmtEur(calc.totalAides);
  const simH = document.getElementById('kpi-marge-hors');
  simH.textContent = fmtSigned(calc.margeHors);
  simH.className = 'num ' + (calc.margeHors < 0 ? 'neg' : 'ok');

  // Meta row
  document.getElementById('ov-co2').textContent = `${fmtDec(calc.co2Total)} tCO₂eq/an`;
  if (calc.type === 'plaine') {
    document.getElementById('ov-l2').textContent = `-${Math.round(calc.nBaissePct)} % azote minéral`;
    document.getElementById('ov-l3').textContent = `-${Math.round(calc.iftBaissePct)} % IFT`;
  } else {
    document.getElementById('ov-l2').textContent = `-${fmtDec(calc.sojaEviteT)} t soja/an`;
    document.getElementById('ov-l3').textContent = `${calc.haiesKm} km haies SYMBIOSE`;
  }

  // Aides breakdown table
  const rowsA = calc.aidesDetail.filter(a => Math.round(a.val) > 0)
    .map(a => `<tr><td><strong>${escHtml(a.nom)}</strong></td><td style="color:var(--ink-3);">${escHtml(a.tag)}</td><td class="r">${fmtEur(a.val)}</td><td class="r">${Math.round((a.val / Math.max(1, calc.totalAides)) * 100)} %</td></tr>`).join('');
  document.getElementById('sim-aides-tbl').innerHTML = `<table><thead><tr><th>Dispositif</th><th>Cadre</th><th class="r">Montant / an</th><th class="r">Part</th></tr></thead><tbody>${rowsA}<tr class="hl"><td colspan="2">Total arbitré</td><td class="r">${fmtEur(calc.totalAides)}</td><td class="r">100 %</td></tr></tbody></table>`;

  // Sidebar Tabular Score Block
  const score = computeScore(calc, STATE.radarCouv);
  STATE.lastScore = score;
  document.getElementById('sb-score').textContent = `${score.total} / 100`;
  const vEl = document.getElementById('sb-verdict');
  vEl.className = `sb-verdict ${score.tier}`;
  vEl.innerHTML = `${icoForStatus(score.tier)}<span>${score.verdictShort}</span>`;
  document.getElementById('ss-marge').textContent = `${score.scoreMarge}/40`;
  document.getElementById('ss-stress').textContent = `${score.scoreStress}/35`;
  document.getElementById('ss-impact').textContent = `${score.scoreImpact}/25`;

  renderWaterfall(calc, 'wf-ov', 'tt-wf-ov');
  renderWaterfall(calc, 'wf-sim', 'tt-wf-sim');
  render5YearChart(calc);
  renderRotation(calc);
  renderMarketChart(calc);
  renderRadarAndAlerts(calc);
  renderStress(calc);
  renderPassport(calc, score);
  if (STATE.isCustomized) saveLocalState();
}

/* ---------- STATE HANDLERS ---------- */
const VIEW_NAMES = { overview: 'Synthèse', sim: 'Simulateur', radar: 'Marchés & Chocs', passport: 'Passeport Banque' };

function switchView(v) {
  STATE.view = v;
  document.querySelectorAll('.nav-btn, .bn-btn').forEach(b => {
    const active = b.dataset.view === v;
    b.classList.toggle('active', active);
    if (active) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  document.querySelectorAll('.view').forEach(p => p.classList.toggle('active', p.id === 'view-' + v));
  document.getElementById('top-title').textContent = VIEW_NAMES[v] || 'TerraRisk';
  toggleSidebar(false);
  window.scrollTo(0, 0);
  if (STATE.lastCalc) recalcAll();
}

function toggleSidebar(open) {
  document.getElementById('sidebar').classList.toggle('open', open);
  document.getElementById('sidebar-overlay').classList.toggle('open', open);
}

function setFarm(type) {
  STATE.farm = type;
  STATE.customAnnuites = false;
  document.getElementById('btn-plaine').classList.toggle('active', type === 'plaine');
  document.getElementById('btn-plaine').setAttribute('aria-pressed', type === 'plaine' ? 'true' : 'false');
  document.getElementById('btn-bocage').classList.toggle('active', type === 'bocage');
  document.getElementById('btn-bocage').setAttribute('aria-pressed', type === 'bocage' ? 'true' : 'false');
  document.querySelectorAll('[data-mf]').forEach(b => b.classList.toggle('active', b.dataset.mf === type));

  document.getElementById('controls-plaine').style.display = type === 'plaine' ? 'block' : 'none';
  document.getElementById('controls-bocage').style.display = type === 'bocage' ? 'block' : 'none';

  const prof = STATE.farmProfiles[type];
  document.getElementById('f-nom').value = prof.nom;
  document.getElementById('f-commune').value = prof.commune;
  document.getElementById('f-annuites').value = prof.annuites;

  const slPx = document.getElementById('r-prix');
  if (type === 'plaine') {
    document.getElementById('lbl-r-couv').textContent = 'Part récolte sécurisée';
    document.getElementById('lbl-r-prix').textContent = 'Prix blé net ferme simulé';
    slPx.min = 150; slPx.max = 280; slPx.step = 2; slPx.value = STATE.radarPrixPlaine;
    document.getElementById('v-r-prix').textContent = `${STATE.radarPrixPlaine} €/t`;
    STATE.radarCouv = 60; document.getElementById('r-couv').value = 60; document.getElementById('v-r-couv').textContent = '60 %';
    setMarket('ble');
  } else {
    document.getElementById('lbl-r-couv').textContent = 'Part aliments bloqués';
    document.getElementById('lbl-r-prix').textContent = 'Prix lait standard simulé';
    slPx.min = 370; slPx.max = 530; slPx.step = 5; slPx.value = STATE.radarPrixBocage;
    document.getElementById('v-r-prix').textContent = `${STATE.radarPrixBocage} €/kL`;
    STATE.radarCouv = 50; document.getElementById('r-couv').value = 50; document.getElementById('v-r-couv').textContent = '50 %';
    setMarket('lait');
  }
  selectChoc('base');
  applyPreset(STATE.preset === 'custom' ? 'S2' : STATE.preset);
}

function setPhase(ph) {
  STATE.phase = ph;
  document.getElementById('btn-an13').classList.toggle('active', ph === 'an1_3');
  document.getElementById('btn-an4').classList.toggle('active', ph === 'an4_plus');
  document.querySelectorAll('[data-mp]').forEach(b => b.classList.toggle('active', b.dataset.mp === ph));
  recalcAll();
}

function applyPreset(p) {
  STATE.preset = p;
  ['S0','S1','S2'].forEach(k => document.getElementById('btn-' + k.toLowerCase()).classList.toggle('active', k === p));
  document.querySelectorAll('[data-ms]').forEach(b => b.classList.toggle('active', b.dataset.ms === p));
  if (STATE.farm === 'plaine') {
    const m = { S0: { leg:0, n:0, ift:0, eco:false, pse:false, fil:false, lbc:false, pret:false },
                S1: { leg:10, n:15, ift:15, eco:true, pse:false, fil:false, lbc:true, pret:true },
                S2: { leg:17.5, n:25, ift:25, eco:true, pse:true, fil:true, lbc:true, pret:true } }[p];
    document.getElementById('p-leg').value = m.leg;
    document.getElementById('p-azote').value = m.n;
    document.getElementById('p-ift').value = m.ift;
    document.getElementById('p-eco').checked = m.eco;
    document.getElementById('p-pse').checked = m.pse;
    document.getElementById('p-filiere').checked = m.fil;
    document.getElementById('p-lbc').checked = m.lbc;
    document.getElementById('p-pret').checked = m.pret;
  } else {
    const m = { S0: { soja:0, n:0, eco:false, bh:false, pse:false, fil:false, lbc:false, pret:false },
                S1: { soja:30, n:20, eco:true, bh:true, pse:false, fil:false, lbc:true, pret:true },
                S2: { soja:60, n:35, eco:true, bh:true, pse:true, fil:true, lbc:true, pret:true } }[p];
    document.getElementById('b-soja').value = m.soja;
    document.getElementById('b-azote').value = m.n;
    document.getElementById('b-eco').checked = m.eco;
    document.getElementById('b-bonushaies').checked = m.bh;
    document.getElementById('b-pse').checked = m.pse;
    document.getElementById('b-filiere').checked = m.fil;
    document.getElementById('b-lbc').checked = m.lbc;
    document.getElementById('b-pret').checked = m.pret;
  }
  recalcAll();
}

function setMarket(k) {
  STATE.marketSeries = k;
  document.querySelectorAll('#mkt-seg button').forEach(b => b.classList.toggle('active', b.dataset.mkt === k));
  if (STATE.lastCalc) renderMarketChart(STATE.lastCalc);
}

function selectChoc(id) {
  STATE.chocPreset = id;
  document.querySelectorAll('#choc-seg button').forEach(b => b.classList.toggle('active', b.dataset.choc === id));
  const c = getChocs(STATE.farm).find(x => x.id === id) || getChocs(STATE.farm)[0];
  STATE.stressPrix = Math.round(c.dPrix * 100);
  STATE.stressRdt = Math.round(c.dRdt * 100);
  STATE.stressIntr = Math.round(c.dIntr * 100);
  document.getElementById('st-prix').value = STATE.stressPrix;
  document.getElementById('st-rdt').value = STATE.stressRdt;
  document.getElementById('st-intr').value = STATE.stressIntr;
  document.getElementById('v-st-prix').textContent = `${STATE.stressPrix} %`;
  document.getElementById('v-st-rdt').textContent = `${STATE.stressRdt} %`;
  document.getElementById('v-st-intr').textContent = `${STATE.stressIntr} %`;
  paintSliders();
  if (STATE.lastCalc) renderStress(STATE.lastCalc);
}

function exportJSON() {
  const payload = {
    export_date: new Date().toISOString(),
    norme: 'TerraRisk Portabilité Data-Agri / RGPD',
    exploitation: STATE.farmProfiles[STATE.farm],
    mode: STATE.farm, horizon: STATE.phase, couverture_pct: STATE.radarCouv,
    inputs: STATE.farm === 'plaine' ? readPlaineInputs() : readBocageInputs(),
    simulation: STATE.lastCalc, score: STATE.lastScore
  };
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  a.href = url;
  a.download = `TerraRisk_${STATE.farm}_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function showImportFeedback(msgHtml, cls = 'ok') {
  const box = document.getElementById('import-feedback');
  if (!box) return;
  box.innerHTML = `<div style="margin-bottom:12px;">${noticeHtml(cls, msgHtml)}</div>`;
  clearTimeout(box._t);
  box._t = setTimeout(() => { box.innerHTML = ''; }, 8000);
}

function parseTelepacCsv(text, fileName, profileOverride) {
  const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 2000);
  let totalHa = 0, legHa = 0, prairieHa = 0, haiesKm = 0, count = 0;
  for (const line of lines) {
    const sep = line.includes(';') ? ';' : (line.includes('\t') ? '\t' : ',');
    const parts = line.split(sep).map(s => s.trim().replace(/^"|"$/g, ''));
    if (parts.length < 2) continue;
    const raw = parts.join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (raw.includes('surface_ha') || raw.includes('culture')) continue;
    const numMatch = [...parts.slice(1)].reverse().map(p => Number(p.replace(',', '.'))).find(n => Number.isFinite(n) && n > 0 && n <= 10000);
    if (!numMatch) continue;
    if (/haie|bocag|lineaire/.test(raw)) {
      haiesKm += numMatch > 50 ? numMatch / 1000 : numMatch;
      continue;
    }
    if (/ble|colza|orge|mais|pois|feverole|legum|luzerne|trefle|meteil|prairie|herbe|lin|betterave|\b(bth|bdh|btp|czh|czp|orh|orp|mis|mie|ppr|poi|fev|luz|trf|pph|ptr|mlg)\b/.test(raw)) {
      totalHa += numMatch; count++;
      if (/pois|feverole|legum|luzerne|trefle|meteil|\b(ppr|poi|fev|luz|trf|mlg)\b/.test(raw)) legHa += numMatch;
      if (/prairie|herbe|\b(pph|ptr)\b/.test(raw)) prairieHa += numMatch;
    }
  }
  if (totalHa < 10) {
    showImportFeedback('Format CSV non reconnu. Colonnes attendues : <code>Culture ; Surface_ha</code> (ex. Blé tendre ; 68,5).', 'danger');
    return;
  }
  const targetFarm = (prairieHa / totalHa >= 0.30 || haiesKm > 0) ? 'bocage' : 'plaine';
  if (STATE.farm !== targetFarm) setFarm(targetFarm);
  if (profileOverride) {
    STATE.farmProfiles[targetFarm] = { ...STATE.farmProfiles[targetFarm], ...profileOverride };
    document.getElementById('f-nom').value = STATE.farmProfiles[targetFarm].nom;
    document.getElementById('f-commune').value = STATE.farmProfiles[targetFarm].commune;
    if (profileOverride.annuites) {
      STATE.customAnnuites = true;
      document.getElementById('f-annuites').value = clampNum(profileOverride.annuites, 15000, 90000, 42000);
    }
  }
  if (targetFarm === 'bocage') {
    document.getElementById('b-sau').value = clampNum(Math.round(totalHa / 10) * 10, 50, 220, 110);
    if (haiesKm > 0) document.getElementById('b-haies').value = clampNum(Math.round(haiesKm), 0, 18, 8);
    if (legHa > 0) document.getElementById('b-soja').value = clampNum(Math.round(((legHa / totalHa) * 400) / 5) * 5, 10, 75, 60);
  } else {
    document.getElementById('p-sau').value = clampNum(Math.round(totalHa / 10) * 10, 60, 320, 160);
    document.getElementById('p-leg').value = clampNum(Math.round(((legHa / totalHa) * 100) / 2.5) * 2.5, 0, 25, 17.5);
  }
  STATE.preset = 'custom';
  STATE.isCustomized = true;
  ['s0','s1','s2'].forEach(k => document.getElementById('btn-' + k).classList.remove('active'));
  document.querySelectorAll('[data-ms]').forEach(b => b.classList.remove('active'));
  recalcAll();
  showImportFeedback(`<strong>Import CSV réussi (${escHtml(fileName)})</strong> — ${count} îlots lus · ${Math.round(totalHa)} ha (${Math.round(legHa)} ha légumineuses/méteils${haiesKm > 0 ? ` · ${fmtDec(haiesKm)} km haies` : ''}).`, 'ok');
}

function handleFileImport(file) {
  if (!file) return;
  if (file.size > 1024 * 1024) {
    showImportFeedback('Fichier trop volumineux (limite 1 Mo).', 'danger');
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => showImportFeedback('Impossible de lire ce fichier local.', 'danger');
  reader.onload = () => {
    const txt = String(reader.result || '');
    if (file.name.toLowerCase().endsWith('.json')) {
      try {
        const d = JSON.parse(txt);
        if (d && (d.mode === 'bocage' || d.mode === 'plaine')) {
          setFarm(d.mode);
          if (d.exploitation && typeof d.exploitation === 'object') {
            const nom = String(d.exploitation.nom || DEFAULT_PROFILES[d.mode].nom).slice(0, 60);
            const commune = String(d.exploitation.commune || DEFAULT_PROFILES[d.mode].commune).slice(0, 45);
            const ann = clampNum(d.exploitation.annuites, 15000, 90000, DEFAULT_PROFILES[d.mode].annuites);
            STATE.farmProfiles[d.mode] = { nom, commune, annuites: ann };
            document.getElementById('f-nom').value = nom;
            document.getElementById('f-commune').value = commune;
            STATE.customAnnuites = true;
            document.getElementById('f-annuites').value = ann;
          }
          if (d.inputs && typeof d.inputs === 'object') {
            const i = d.inputs;
            if (d.mode === 'plaine') {
              document.getElementById('p-sau').value = clampNum(i.sau, 60, 320, 160);
              document.getElementById('p-leg').value = clampNum(i.legPct, 0, 25, 17.5);
              document.getElementById('p-azote').value = clampNum(i.redN, 0, 35, 25);
              document.getElementById('p-ift').value = clampNum(i.redIft, 0, 40, 25);
            } else {
              document.getElementById('b-sau').value = clampNum(i.sau, 50, 220, 110);
              document.getElementById('b-lait').value = clampNum(i.laitKL, 350, 1200, 700);
              document.getElementById('b-haies').value = clampNum(i.haiesKm, 0, 18, 8);
              document.getElementById('b-soja').value = clampNum(i.redSoja, 0, 75, 60);
              document.getElementById('b-azote').value = clampNum(i.redN, 0, 45, 35);
            }
          }
          STATE.isCustomized = true;
          recalcAll();
          showImportFeedback(`<strong>Sauvegarde JSON restaurée</strong> — ${escHtml(STATE.farmProfiles[d.mode].nom)}.`, 'ok');
          return;
        }
      } catch (_) {}
      showImportFeedback('Fichier JSON invalide ou non généré par TerraRisk.', 'danger');
    } else {
      parseTelepacCsv(txt, file.name);
    }
  };
  reader.readAsText(file, 'utf-8');
}

function loadTelepacDemo() {
  if (STATE.farm === 'plaine') {
    const sampleCsv = [
      'Ilot;Culture;Surface_ha',
      '1;Blé tendre hiver;68,5',
      '2;Colza hiver;32,0',
      '3;Orge hiver;27,5',
      '4;Maïs grain;16,0',
      '5;Pois protéagineux;20,0',
      '6;Féverole printemps;16,0'
    ].join('\n');
    parseTelepacCsv(sampleCsv, 'Exemple_TelePAC_Plaine.csv', { nom: 'Exemple démo Plaine (CSV)', commune: 'Calvados (14)', annuites: 46000 });
  } else {
    const sampleCsv = [
      'Ilot;Culture;Surface_ha',
      '1;Prairie permanente;66,0',
      '2;Maïs ensilage;28,0',
      '3;Céréales paille blé;16,0',
      '4;Méteil protéique trèfle;20,0',
      'H1;Linéaire haies bocagères km;10,0'
    ].join('\n');
    parseTelepacCsv(sampleCsv, 'Exemple_TelePAC_Bocage.csv', { nom: 'Exemple démo Bocage (CSV)', commune: 'Calvados (14)', annuites: 48000 });
  }
}

function saveLocalState() {
  try {
    localStorage.setItem('terrarisk_v4_profiles', JSON.stringify(STATE.farmProfiles));
  } catch (_) {}
}

function resetFarmDefaults(msg = 'Cas type référentiel Calvados restauré.') {
  try {
    localStorage.removeItem('terrarisk_v4_profiles');
    localStorage.removeItem('terrarisk_v31_profiles');
  } catch (_) {}
  STATE.farmProfiles = {
    plaine: { ...DEFAULT_PROFILES.plaine },
    bocage: { ...DEFAULT_PROFILES.bocage }
  };
  STATE.customAnnuites = false;
  STATE.isCustomized = false;
  document.getElementById('p-sau').value = 160;
  document.getElementById('b-sau').value = 110;
  document.getElementById('b-lait').value = 700;
  document.getElementById('b-haies').value = 8;
  setFarm(STATE.farm);
  applyPreset('S2');
  showImportFeedback(msg, 'info');
}

/* ---------- EVENT BINDINGS ---------- */
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('btn-plaine').addEventListener('click', () => setFarm('plaine'));
  document.getElementById('btn-bocage').addEventListener('click', () => setFarm('bocage'));
  document.querySelectorAll('[data-mf]').forEach(b => b.addEventListener('click', () => setFarm(b.dataset.mf)));
  document.getElementById('btn-s0').addEventListener('click', () => applyPreset('S0'));
  document.getElementById('btn-s1').addEventListener('click', () => applyPreset('S1'));
  document.getElementById('btn-s2').addEventListener('click', () => applyPreset('S2'));
  document.getElementById('btn-an13').addEventListener('click', () => setPhase('an1_3'));
  document.getElementById('btn-an4').addEventListener('click', () => setPhase('an4_plus'));
  document.querySelectorAll('[data-ms]').forEach(b => b.addEventListener('click', () => applyPreset(b.dataset.ms)));
  document.querySelectorAll('[data-mp]').forEach(b => b.addEventListener('click', () => setPhase(b.dataset.mp)));

  document.querySelectorAll('.nav-btn, .bn-btn').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
  document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => switchView(b.dataset.goto)));

  document.getElementById('burger-btn').addEventListener('click', () => toggleSidebar(true));
  document.getElementById('sb-close').addEventListener('click', () => toggleSidebar(false));
  document.getElementById('sidebar-overlay').addEventListener('click', () => toggleSidebar(false));

  document.getElementById('btn-json').addEventListener('click', exportJSON);
  document.getElementById('pp-json').addEventListener('click', exportJSON);
  document.getElementById('btn-pdf').addEventListener('click', () => { switchView('passport'); setTimeout(() => window.print(), 140); });
  document.getElementById('pp-print').addEventListener('click', () => window.print());

  // Import CSV/JSON, TelePAC Demo & Reset
  const fileInp = document.getElementById('file-import');
  document.getElementById('btn-import').addEventListener('click', () => fileInp.click());
  fileInp.addEventListener('change', e => { if (e.target.files[0]) handleFileImport(e.target.files[0]); e.target.value = ''; });
  document.getElementById('btn-telepac-demo').addEventListener('click', loadTelepacDemo);
  document.getElementById('btn-reset').addEventListener('click', () => resetFarmDefaults());

  // Native accessible dialog + RGPD purge
  const dlg = document.getElementById('legal-dialog');
  document.getElementById('open-legal').addEventListener('click', () => {
    toggleSidebar(false);
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else dlg.setAttribute('open', '');
  });
  document.getElementById('close-legal').addEventListener('click', () => {
    if (typeof dlg.close === 'function') dlg.close();
    else dlg.removeAttribute('open');
  });
  dlg.addEventListener('click', e => { if (e.target === dlg && typeof dlg.close === 'function') dlg.close(); });
  document.getElementById('btn-purge-data').addEventListener('click', () => {
    resetFarmDefaults('Données locales effacées conformément au RGPD.');
    if (typeof dlg.close === 'function') dlg.close();
  });

  // Network connectivity listener
  window.addEventListener('online', updateProvenanceBar);
  window.addEventListener('offline', updateProvenanceBar);

  // Restore saved local profiles safely
  try {
    const saved = JSON.parse(localStorage.getItem('terrarisk_v4_profiles') || 'null');
    if (saved && saved.plaine && saved.bocage) {
      STATE.farmProfiles = {
        plaine: {
          nom: String(saved.plaine.nom || DEFAULT_PROFILES.plaine.nom).slice(0, 60),
          commune: String(saved.plaine.commune || DEFAULT_PROFILES.plaine.commune).slice(0, 45),
          annuites: clampNum(saved.plaine.annuites, 15000, 90000, DEFAULT_PROFILES.plaine.annuites)
        },
        bocage: {
          nom: String(saved.bocage.nom || DEFAULT_PROFILES.bocage.nom).slice(0, 60),
          commune: String(saved.bocage.commune || DEFAULT_PROFILES.bocage.commune).slice(0, 45),
          annuites: clampNum(saved.bocage.annuites, 15000, 90000, DEFAULT_PROFILES.bocage.annuites)
        }
      };
      STATE.isCustomized = true;
    }
  } catch (_) {}

  // Profile text inputs
  document.getElementById('f-nom').addEventListener('input', e => {
    STATE.isCustomized = true;
    STATE.farmProfiles[STATE.farm].nom = e.target.value.trim().slice(0, 60) || DEFAULT_PROFILES[STATE.farm].nom;
    recalcAll();
  });
  document.getElementById('f-commune').addEventListener('input', e => {
    STATE.isCustomized = true;
    STATE.farmProfiles[STATE.farm].commune = e.target.value.trim().slice(0, 45) || DEFAULT_PROFILES[STATE.farm].commune;
    recalcAll();
  });
  document.getElementById('f-annuites').addEventListener('input', e => {
    STATE.isCustomized = true;
    STATE.customAnnuites = true;
    STATE.farmProfiles[STATE.farm].annuites = clampNum(e.target.value, 15000, 90000, 42000);
    recalcAll();
  });

  // Sim inputs
  const markCustom = () => {
    STATE.preset = 'custom';
    STATE.isCustomized = true;
    ['s0','s1','s2'].forEach(k => document.getElementById('btn-' + k).classList.remove('active'));
    document.querySelectorAll('[data-ms]').forEach(b => b.classList.remove('active'));
    recalcAll();
  };
  ['p-sau','p-leg','p-azote','p-ift','b-sau','b-lait','b-haies','b-soja','b-azote'].forEach(id => {
    document.getElementById(id).addEventListener('input', markCustom);
  });
  ['p-eco','p-pse','p-filiere','p-lbc','p-pret','b-eco','b-bonushaies','b-pse','b-filiere','b-lbc','b-pret'].forEach(id => {
    document.getElementById(id).addEventListener('change', markCustom);
  });

  // Market & Radar inputs
  document.querySelectorAll('#mkt-seg button').forEach(b => b.addEventListener('click', () => setMarket(b.dataset.mkt)));
  document.getElementById('r-couv').addEventListener('input', e => {
    STATE.radarCouv = clampNum(e.target.value, 0, 80, 60);
    document.getElementById('v-r-couv').textContent = `${STATE.radarCouv} %`;
    recalcAll();
  });
  document.getElementById('r-prix').addEventListener('input', e => {
    const v = Number(e.target.value);
    if (STATE.farm === 'plaine') { STATE.radarPrixPlaine = clampNum(v, 150, 280, 213); document.getElementById('v-r-prix').textContent = `${STATE.radarPrixPlaine} €/t`; }
    else { STATE.radarPrixBocage = clampNum(v, 370, 530, 452); document.getElementById('v-r-prix').textContent = `${STATE.radarPrixBocage} €/kL`; }
    recalcAll();
  });

  // Stress-test inputs
  document.querySelectorAll('#choc-seg button').forEach(b => b.addEventListener('click', () => selectChoc(b.dataset.choc)));
  const onSt = () => {
    STATE.chocPreset = 'custom';
    document.querySelectorAll('#choc-seg button').forEach(b => b.classList.remove('active'));
    STATE.stressPrix = clampNum(document.getElementById('st-prix').value, -35, 15, 0);
    STATE.stressRdt = clampNum(document.getElementById('st-rdt').value, -30, 10, 0);
    STATE.stressIntr = clampNum(document.getElementById('st-intr').value, -15, 60, 0);
    document.getElementById('v-st-prix').textContent = `${STATE.stressPrix} %`;
    document.getElementById('v-st-rdt').textContent = `${STATE.stressRdt} %`;
    document.getElementById('v-st-intr').textContent = `${STATE.stressIntr} %`;
    paintSliders();
    if (STATE.lastCalc) renderStress(STATE.lastCalc);
  };
  ['st-prix','st-rdt','st-intr'].forEach(id => document.getElementById(id).addEventListener('input', onSt));

  // URL params
  const params = new URLSearchParams(window.location.search);
  const f = params.get('farm');
  const v = params.get('view');
  setFarm(f === 'bocage' ? 'bocage' : 'plaine');
  if (v && VIEW_NAMES[v]) switchView(v);
});
