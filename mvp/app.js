/* ==========================================================================
   TerraRisk v5 - Moteur financier, agronomique et trésorerie (autonome)
   Identités comptables strictes, point mort réversible, BFR 12 mois, MRC & DEP
   ========================================================================== */
'use strict';

const REF = {
  fc: { nTotal: 9.2, gnr: 3.16, stockProg: 0.35, stockAvance: 0.50, haiePgdh: 3.5, haieBois: 1.3 },
  px: { azoteKgN: 1.55, gnrL: 1.15, sojaT: 462 },
  pac: {
    dpbHa: 127.70,
    redistHa: 50.20,
    redistPlafondHa: 52,
    ecoBase: 46.34,
    ecoSup: 63.39,
    bonusHaies: 20.00,
    legGraines: 138.04,
    legFourr: 141.01,
    psePlaine: 45.00,
    pseBocage: 70.00,
    lbcT: 32.00,
    primeBle: 12.00,
    primeColza: 18.00,
    primeLait1000: 15.00,
    bonifPretPct: 0.60
  },
  mrc: {
    primeBrutePlaineHa: 72,
    primeBruteBocageHa: 48,
    subvTaux: 0.70,
    franchise: 0.20
  },
  cultures: {
    ble:      { nom: 'Blé tendre', rdt: 8.5, px: 205, n: 185, ift: 5.0, opAutres: 390, leg: false, col: '#10253A' },
    colza:    { nom: 'Colza',      rdt: 3.8, px: 465, n: 165, ift: 6.2, opAutres: 460, leg: false, col: '#B57B1C' },
    orge:     { nom: 'Orge hiver', rdt: 7.6, px: 190, n: 150, ift: 4.4, opAutres: 350, leg: false, col: '#5A6772' },
    mais:     { nom: 'Maïs grain', rdt: 9.5, px: 200, n: 155, ift: 2.5, opAutres: 495, leg: false, col: '#8E99A2' },
    pois:     { nom: 'Pois',       rdt: 4.5, px: 245, n: 0,   ift: 3.8, opAutres: 335, leg: true,  col: '#0F5132' },
    feverole: { nom: 'Féverole',   rdt: 4.3, px: 240, n: 0,   ift: 3.2, opAutres: 315, leg: true,  col: '#2D7A56' }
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
    { p: '26-T1', ble: 224, colza: 502, azote: 548, soja: 445, lait: 456 },
    { p: '26-T2', ble: 230, colza: 518, azote: 568, soja: 458, lait: 454 },
    { p: '26-T3', ble: 232, colza: 514, azote: 575, soja: 466, lait: 458 },
    { p: '26-T4', ble: 235, colza: 508, azote: 560, soja: 462, lait: 460 }
  ]
};

const DEFAULT_PROFILES = {
  plaine: { nom: 'Plaine de Caen (cas type)', commune: 'Plaine de Caen / Falaise', associes: 1, annuites: 52000, prelevements: 34000 },
  bocage: { nom: 'Bocage Virois (cas type)', commune: 'Bocage Virois', associes: 2, annuites: 52000, prelevements: 48000 }
};

const STATE = {
  farm: 'plaine',
  phase: 'an1_3',
  preset: 'S2',
  view: 'overview',
  marketSeries: 'ble',
  radarCouv: 60,
  radarPrixPlaine: 213,
  radarPrixBocage: 460,
  startCash: 15000,
  pacDelay: false,
  invest: { amount: 0, years: 7, rate: 4.1, differe: false, subvPct: 0, sharePct: 100 },
  fiscMode: 'std',
  snapshot: null,
  chocPreset: 'base',
  stressPrix: 0,
  stressRdt: 0,
  stressIntr: 0,
  customFin: false,
  isCustomized: false,
  farmProfiles: {
    plaine: { ...DEFAULT_PROFILES.plaine },
    bocage: { ...DEFAULT_PROFILES.bocage }
  },
  lastCalc: null,
  lastScore: null,
  lastCash: null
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
  if (val === null || val === undefined || val === '') return fallback;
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
const fmtDscr = (r) => r.dscr <= 0 ? '0,00× (Déficit)' : `${fmtDec(r.dscr, 2)}×`;
const fmtDscrShort = (r) => r.dscr <= 0 ? '0,00×' : `${fmtDec(r.dscr, 2)}×`;

/* ---------- SEMANTIC SVG ICONS ---------- */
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
      ? `${ICO.ok}<span>Vos chiffres personnalisés (enregistrés sur cet appareil)</span>`
      : `${ICO.info}<span>Cas type Calvados modifiable dans le simulateur</span>`;
  }
  const netEl = document.getElementById('net-status');
  if (netEl) {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    netEl.classList.toggle('offline', offline);
    netEl.innerHTML = offline
      ? `${ICO.offline}<span>Mode hors-ligne actif, calculs complets disponibles</span>`
      : `${ICO.online}<span>Calculs locaux, disponible hors-ligne</span>`;
  }
}

/* ---------- BARÈME DEP 2026 (ÉPARGNE DE PRÉCAUTION) ---------- */
function calcDep2026(beneficeImposable, nbAssocies) {
  const n = Math.max(1, Math.min(4, Math.round(nbAssocies || 1)));
  if (beneficeImposable <= 0) {
    return { plafond: 0, epargneMin: 0, econFiscSoc: 0, bonusAlea: 0, plafondCumule: 150000 * n };
  }
  const bParAssoc = beneficeImposable / n;
  let dedParAssoc = 0;
  if (bParAssoc <= 33234) dedParAssoc = bParAssoc;
  else if (bParAssoc <= 61544) dedParAssoc = 33234 + 0.30 * (bParAssoc - 33234);
  else if (bParAssoc <= 92317) dedParAssoc = 41728 + 0.20 * (bParAssoc - 61544);
  else if (bParAssoc <= 123088) dedParAssoc = 47881 + 0.10 * (bParAssoc - 92317);
  else dedParAssoc = 50959;
  const plafond = Math.round(dedParAssoc * n);
  const epargneMin = Math.round(plafond * 0.50);
  const econFiscSoc = Math.round(plafond * 0.35);
  const bonusAlea = Math.round(Math.min(50000, plafond * 0.30) * 0.35);
  return { plafond, epargneMin, econFiscSoc, bonusAlea, plafondCumule: 150000 * n };
}

/* ---------- ABATTEMENT JA (ART. 73 B CGI) & CRÉDITS D'IMPÔT HVE / BIO ---------- */
function calcFiscalBonus(beneficeImposable, nbAssocies) {
  const n = Math.max(1, Math.min(4, Math.round(nbAssocies || 1)));
  const bParAssoc = Math.max(0, beneficeImposable) / n;
  // Barème 2025-2027 art. 73 B CGI (années courantes 2-5 : 75 % <= 50 700 €, 30 % de 50 700 à 67 600 €)
  let abattParAssoc = 0;
  if (bParAssoc <= 50700) abattParAssoc = bParAssoc * 0.75;
  else if (bParAssoc <= 67600) abattParAssoc = 50700 * 0.75 + (bParAssoc - 50700) * 0.30;
  else abattParAssoc = 50700 * 0.75 + (67600 - 50700) * 0.30;
  const abattJaTotal = Math.round(abattParAssoc * n);
  const econIrJa = Math.round(abattJaTotal * 0.25);
  return {
    ndiBase: 25000,
    ndiIchn: 30000,
    abattJaTotal,
    econIrJa,
    ciHve: 2500 * n,
    ciBio: 4500 * n,
    plafondCumulBio: 5000 * n
  };
}

/* ---------- EMPRUNT INVESTISSEMENT (FORMULE ACTUARIELLE EXACTE + NAI + CUMA/COPRO) ---------- */
function calcLoanSchedule(amountHT, ratePct, years, pretVertOn, differe24, phase, subvPct = 0, sharePct = 100) {
  const gross = Math.max(0, Number(amountHT) || 0);
  const shPct = [25, 50, 100].includes(Number(sharePct)) ? Number(sharePct) : 100;
  const myShareHT = Math.round(gross * (shPct / 100));
  const sPct = Math.max(0, Math.min(50, Number(subvPct) || 0));
  const subvAmt = Math.round(myShareHT * (sPct / 100));
  const C = Math.max(0, myShareHT - subvAmt);
  const n = Math.max(3, Math.min(15, Math.round(years || 7)));
  const rStd = Math.max(0.005, (Number(ratePct) || 4.1) / 100);
  const rAct = pretVertOn ? Math.max(0.005, rStd - (REF.pac.bonifPretPct / 100)) : rStd;
  if (gross <= 0 || C <= 0) {
    return {
      amount: gross, sharePct: shPct, myShareHT, borrowed: C, subvPct: sPct, subvAmt, years: n, rateStd: rStd * 100, rateAct: rAct * 100, differe: !!differe24,
      annStd: 0, annVertNoDiff: 0, annAn12: 0, annApresDiff: 0, annActive: 0,
      econPretVertTotal: 0, coutInteretsActive: 0, schedule: []
    };
  }
  const pmt = (cap, r, dur) => cap * r / (1 - Math.pow(1 + r, -dur));
  const annStd = pmt(C, rStd, n);
  const annVertNoDiff = pmt(C, rAct, n);
  const useDiff = !!differe24 && n > 2;
  const annAn12 = useDiff ? C * rAct : annVertNoDiff;
  const annApresDiff = useDiff ? pmt(C, rAct, n - 2) : annVertNoDiff;
  const annActive = (useDiff && phase === 'an1_3') ? annAn12 : annApresDiff;

  const schedule = [];
  let bal = C;
  let totalInterest = 0;
  for (let y = 1; y <= n; y++) {
    const startBal = bal;
    const interest = startBal * rAct;
    let principal = 0;
    let payment = interest;
    if (useDiff && y <= 2) {
      principal = 0;
      payment = interest;
    } else if (y === n) {
      principal = startBal;
      payment = interest + principal;
    } else {
      payment = useDiff ? annApresDiff : annVertNoDiff;
      principal = Math.max(0, payment - interest);
    }
    bal = Math.max(0, startBal - principal);
    totalInterest += interest;
    schedule.push({ year: y, startBal, interest, principal, payment, endBal: bal });
  }

  const econPretVertTotal = Math.max(0, (annStd * n) - (annVertNoDiff * n));
  return {
    amount: gross, sharePct: shPct, myShareHT, borrowed: C, subvPct: sPct, subvAmt, years: n, rateStd: rStd * 100, rateAct: rAct * 100, differe: useDiff,
    annStd, annVertNoDiff, annAn12, annApresDiff, annActive,
    econPretVertTotal, coutInteretsActive: totalInterest, schedule
  };
}

/* ---------- CAPACITÉ D'EMPRUNT BANCABLE MAXIMALE (ACTUARIELLE INVERSE EXACTE) ---------- */
function calcBorrowingCapacity(calc) {
  const inv = calc.invLoan;
  const annBase = Math.max(0, calc.annuitesNettes - (inv ? inv.annActive : 0));
  const annMaxDebt = Math.max(0, calc.ebe * 0.50);
  const annMaxDscr = Math.max(0, (calc.ebe - calc.prelevements) / 1.25);
  const annMaxTot = Math.min(annMaxDebt, annMaxDscr);
  const annMarge = Math.max(0, annMaxTot - annBase);
  const n = inv ? inv.years : 7;
  const r = Math.max(0.005, (inv ? inv.rateAct : 3.5) / 100);
  const capMaxEmprunt = annMarge > 0 ? annMarge * (1 - Math.pow(1 + r, -n)) / r : 0;
  const shFactor = ((inv ? inv.sharePct : 100) / 100) * (1 - (inv ? inv.subvPct : 0) / 100);
  const invMaxHT = shFactor > 0 ? capMaxEmprunt / shFactor : capMaxEmprunt;
  const bindingRule = annMaxDebt <= annMaxDscr ? 'plafond 50 % annuités / EBE' : 'plafond DSCR 1,25×';
  return { annMaxTot, annBase, annMarge, capMaxEmprunt, invMaxHT, bindingRule, years: n, rateAct: r * 100 };
}

/* ---------- CALCUL PLAINE (COMPTABILITÉ AGRICOLE COMPLÈTE) ---------- */
function readPlaineInputs() {
  const prof = STATE.farmProfiles.plaine;
  return {
    sau: clampNum(document.getElementById('p-sau').value, 60, 320, 160),
    associes: clampNum(prof.associes, 1, 4, 1),
    annuites: clampNum(prof.annuites, 15000, 120000, 52000),
    prelevements: clampNum(prof.prelevements, 18000, 96000, 34000),
    legPct: clampNum(document.getElementById('p-leg').value, 0, 25, 17.5),
    redN: clampNum(document.getElementById('p-azote').value, 0, 35, 25),
    redIft: clampNum(document.getElementById('p-ift').value, 0, 40, 25),
    rdtBle: clampNum(document.getElementById('p-rdt-ble').value, 6.0, 11.0, 8.5),
    pxBle: clampNum(document.getElementById('p-px-ble').value, 160, 280, 205),
    pxAzoteKg: clampNum(document.getElementById('p-px-n').value, 1.0, 2.5, 1.55),
    ecoSup: document.getElementById('p-eco').checked,
    pse: document.getElementById('p-pse').checked,
    filiere: document.getElementById('p-filiere').checked,
    lbc: document.getElementById('p-lbc').checked,
    mrc: document.getElementById('p-mrc').checked,
    pret: document.getElementById('p-pret').checked,
    differe: document.getElementById('p-diff').checked,
    invest: { ...STATE.invest }
  };
}

function calcPlaine(inp, phase) {
  const sau = inp.sau;
  const assoc = Math.max(1, Math.min(4, Math.round(inp.associes || 1)));
  const rdtBleBase = clampNum(inp.rdtBle ?? 8.5, 6.0, 11.0, 8.5);
  const soilScale = rdtBleBase / REF.cultures.ble.rdt;
  const pxBleBase = clampNum(inp.pxBle ?? REF.cultures.ble.px, 160, 280, REF.cultures.ble.px);
  const pxAzoteKg = clampNum(inp.pxAzoteKg ?? REF.px.azoteKgN, 1.0, 2.5, REF.px.azoteKgN);
  const partLeg = inp.legPct / 100;
  const rest = 1 - partLeg;
  const asso = {
    ble: sau * rest * 0.46,
    colza: sau * rest * 0.21,
    orge: sau * rest * 0.19,
    mais: sau * rest * 0.14,
    pois: sau * (partLeg / 2),
    feverole: sau * (partLeg / 2)
  };

  const intensite = Math.min(1, (inp.redN / 25 + inp.legPct / 17.5) / 2);
  const rdtFactor = 1 + (phase === 'an1_3' ? (-6.0 * intensite) : (-0.5 * intensite)) / 100;
  const surcoutCouvertsHa = Math.round(45 * intensite);
  const econGnrLHa = Math.round(22 * intensite);
  const couvertsHa = sau * (0.125 + 0.5625 * intensite);

  let caVentes = 0, chargesOp = 0, chargesAzote = 0, nTotal = 0, nRef = 0, iftTot = 0, iftRef = 0;
  let tBle = 0, tColza = 0, haLeg = 0;
  const cropDetails = [];

  for (const [k, ha] of Object.entries(asso)) {
    const c = REF.cultures[k];
    const rdtHa = (c.rdt * soilScale) * rdtFactor;
    const prod = ha * rdtHa;
    const pxUnit = k === 'ble' ? pxBleBase : c.px;
    const caHa = rdtHa * pxUnit;
    caVentes += prod * pxUnit;
    if (k === 'ble') tBle += prod;
    if (k === 'colza') tColza += prod;
    if (c.leg) haLeg += ha;
    const nHa = c.n * (1 - inp.redN / 100);
    nTotal += ha * nHa;
    const costNHa = nHa * pxAzoteKg;
    chargesAzote += ha * costNHa;
    const econPhytoHa = (inp.redIft / 100) * (c.ift * 28);
    const opHa = costNHa + c.opAutres - econPhytoHa + surcoutCouvertsHa;
    chargesOp += ha * opHa;
    iftTot += ha * c.ift * (1 - inp.redIft / 100);
    if (ha > 0.1) {
      const aideSpecHa = (c.leg ? REF.pac.legGraines : 0)
        + (inp.filiere && k === 'ble' ? rdtHa * REF.pac.primeBle : 0)
        + (inp.filiere && k === 'colza' ? rdtHa * REF.pac.primeColza : 0);
      cropDetails.push({ key: k, nom: c.nom, ha, rdtHa, caHa, opHa, aideSpecHa, mbHa: caHa + aideSpecHa - opHa });
    }
  }

  const s0Asso = { ble: sau * 0.46, colza: sau * 0.21, orge: sau * 0.19, mais: sau * 0.14 };
  for (const [k, ha] of Object.entries(s0Asso)) {
    nRef += ha * REF.cultures[k].n;
    iftRef += ha * REF.cultures[k].ift;
  }

  const mrcPrimeBrute = inp.mrc ? sau * REF.mrc.primeBrutePlaineHa : 0;
  const mrcNet = inp.mrc ? mrcPrimeBrute * (1 - REF.mrc.subvTaux) : 0;
  chargesOp += mrcNet;

  const gnrHa = (95 - econGnrLHa) * REF.px.gnrL;
  const chargesGnr = sau * gnrHa;
  const chargesStrCash = sau * (210 + 155 + gnrHa + 55 + 65);

  const nEvite = Math.max(0, nRef - nTotal);
  const co2N = (nEvite * REF.fc.nTotal) / 1000;
  const co2Gnr = (sau * econGnrLHa * REF.fc.gnr) / 1000;
  const tauxStock = intensite >= 0.75 ? REF.fc.stockAvance : (intensite >= 0.3 ? REF.fc.stockProg : 0);
  const co2Stock = couvertsHa * tauxStock;
  const co2Total = co2N + co2Gnr + co2Stock;

  // Aides PAC socle (constantes S0/S2 pour une SAU et un nombre d'associés donnés)
  const dpb = sau * REF.pac.dpbHa;
  const redist = Math.min(sau, REF.pac.redistPlafondHa * assoc) * REF.pac.redistHa;
  const aidesSocle = dpb + redist;

  // Aides environnementales et primes arbitrées
  const eco = sau * (inp.ecoSup ? REF.pac.ecoSup : REF.pac.ecoBase);
  const legAide = haLeg * REF.pac.legGraines;
  const pse = inp.pse ? sau * REF.pac.psePlaine : 0;
  const lbcBrut = inp.lbc ? co2Total * REF.pac.lbcT : 0;
  const filBrut = inp.filiere ? (tBle * REF.pac.primeBle + tColza * REF.pac.primeColza) : 0;

  let lbc = lbcBrut, filiere = filBrut, arbCarbone = null;
  if (inp.lbc && inp.filiere) {
    const lbcSolSeul = co2Stock * REF.pac.lbcT;
    if (filBrut + lbcSolSeul >= lbcBrut) {
      filiere = filBrut; lbc = lbcSolSeul;
      arbCarbone = `<strong>Séparation carbone active :</strong> prime filière (${fmtEur(filiere)}) cumulée avec le stockage sols seul (${fmtEur(lbc)} sur ${fmtDec(co2Stock)} tCO₂), sans compter deux fois l'azote évité.`;
    } else {
      filiere = 0; lbc = lbcBrut;
      arbCarbone = `<strong>Arbitrage carbone :</strong> valorisation Label Bas-Carbone intégrale retenue (${fmtEur(lbc)}).`;
    }
  }
  const aidesPacEnv = eco + legAide;
  const aidesEnv = eco + legAide + pse + filiere + lbc;
  const aidesTotal = aidesSocle + aidesEnv;

  const produitTotal = caVentes + aidesTotal;
  const ebe = produitTotal - chargesOp - chargesStrCash;

  // Financement Prêt Transition Vert (-0,60 pt) + Option différé capital 24 mois (An 1-2) + Nouvel investissement
  const encoursVert = 150000 * (sau / 160);
  const econPretVert = inp.pret ? encoursVert * (REF.pac.bonifPretPct / 100) : 0;
  const econDiffere = (inp.differe && phase === 'an1_3') ? Math.round(encoursVert * 0.11) : 0;
  const invCfg = inp.invest || { amount: 0, years: 7, rate: 4.1, differe: false, subvPct: 0, sharePct: 100 };
  const invLoan = calcLoanSchedule(invCfg.amount, invCfg.rate, invCfg.years, inp.pret, invCfg.differe, phase, invCfg.subvPct, invCfg.sharePct);
  const annuitesBrutes = inp.annuites;
  const annuitesNettes = Math.max(6000, annuitesBrutes - econPretVert - econDiffere) + invLoan.annActive;
  const prelevements = inp.prelevements;

  const margeSecurite = ebe - annuitesNettes - prelevements;
  const tauxEndettement = ebe > 0 ? (annuitesNettes / ebe) * 100 : 999;
  const dscr = (ebe - prelevements) / annuitesNettes;

  // Point mort trésorerie EXACT équivalent blé : à ce prix (proportionnel sur ventes), margeSecurite === 0 et DSCR === 1,00x
  const kEq = caVentes > 0 ? (caVentes - margeSecurite) / caVentes : 1;
  const pmApres = pxBleBase * kEq;
  const coussinPrixPct = caVentes > 0 ? (margeSecurite / caVentes) * 100 : 0;

  const amortEst = 44000 * (sau / 160);
  const resultatCourantEst = Math.max(0, ebe - amortEst - annuitesNettes * 0.22);
  const dep = calcDep2026(resultatCourantEst, assoc);

  // Vérification grille officielle Écorégime PAC (voie Pratiques agricoles sur Terres Arables)
  const ptsCerHiv = ((asso.ble + asso.orge) / sau) >= 0.10 ? 1 : 0;
  const ptsCerPri = (asso.mais / sau) >= 0.10 ? 1 : 0;
  const ptsOleoHiv = (asso.colza / sau) >= 0.07 ? 1 : 0;
  const ptsBlocGc = Math.min(4, ptsCerHiv + ptsCerPri + ptsOleoHiv);
  const pLeg = haLeg / sau;
  const ptsLeg = pLeg >= 0.10 ? 3 : ((pLeg >= 0.05 || haLeg > 5) ? 2 : 0);
  const ecoPts = ptsBlocGc + ptsLeg;
  const ecoNiveau = ecoPts >= 5 ? 'sup' : (ecoPts >= 4 ? 'base' : 'none');
  const ecoCheck = { pts: ecoPts, ptsBlocGc, ptsLeg, niveau: ecoNiveau, pLegPct: pLeg * 100 };
  const arbEco = (inp.ecoSup && ecoPts < 5)
    ? `<strong>Écorégime voie Pratiques (${ecoPts} pts/5) :</strong> cet assolement n'atteint pas les 5 points requis tout seul. Porter les légumineuses à 5 % minimum ou valider par la voie HVE / IAE.`
    : null;

  const rotation = roundToSum([
    { nom: 'Blé tendre', ha: asso.ble, col: '#10253A' },
    { nom: 'Colza', ha: asso.colza, col: '#B57B1C' },
    { nom: 'Orge hiver', ha: asso.orge, col: '#5A6772' },
    { nom: 'Maïs grain', ha: asso.mais, col: '#8E99A2' },
    { nom: 'Légumineuses', ha: asso.pois + asso.feverole, col: '#0F5132' }
  ].filter(r => r.ha > 0.2), sau);

  return {
    type: 'plaine', sau, assoc, caVentes, aidesSocle, aidesPacEnv, aidesEnv, aidesTotal, produitTotal,
    chargesOp, chargesStrCash, chargesAzote, chargesGnr, mrcPrimeBrute, mrcNet, mrcActif: !!inp.mrc,
    ebe, annuitesBrutes, econPretVert, econDiffere, annuitesNettes, prelevements,
    margeSecurite, tauxEndettement, dscr, pmApres, coussinPrixPct, unitePM: '€/t blé',
    nTotal, nBaissePct: nRef > 0 ? ((nRef - nTotal) / nRef) * 100 : 0,
    iftBaissePct: iftRef > 0 ? ((iftRef - iftTot) / iftRef) * 100 : 0,
    co2Total, bonusOverridden: false, rotation, couvertsHa,
    arbitrages: [arbCarbone, arbEco].filter(Boolean),
    aidesDetail: [
      { nom: 'DPB (socle PAC)', val: dpb, tag: 'PAC Socle' },
      { nom: 'Paiement redistributif', val: redist, tag: `${assoc} assoc.` },
      { nom: 'Écorégime', val: eco, tag: inp.ecoSup ? 'Supérieur' : 'Base' },
      { nom: 'Aide couplée légumineuses', val: legAide, tag: 'PAC Couplée' },
      { nom: 'PSE Captage Eau', val: pse, tag: 'Eau' },
      { nom: 'Prime filière bas-carbone', val: filiere, tag: 'Filière' },
      { nom: 'Label Bas-Carbone sols', val: lbc, tag: 'Carbone' }
    ],
    dep, resultatCourantEst, encoursVert, tBle, tColza, invLoan, rdtBleBase, pxBleBase, pxAzoteKg, cropDetails, ecoCheck
  };
}

/* ---------- CALCUL BOCAGE (COMPTABILITÉ LAITIÈRE COMPLÈTE) ---------- */
function readBocageInputs() {
  const prof = STATE.farmProfiles.bocage;
  return {
    sau: clampNum(document.getElementById('b-sau').value, 50, 240, 120),
    associes: clampNum(prof.associes, 1, 4, 2),
    annuites: clampNum(prof.annuites, 15000, 120000, 52000),
    prelevements: clampNum(prof.prelevements, 18000, 96000, 48000),
    laitKL: clampNum(document.getElementById('b-lait').value, 350, 1200, 680),
    haiesKm: clampNum(document.getElementById('b-haies').value, 0, 18, 8),
    redSoja: clampNum(document.getElementById('b-soja').value, 0, 75, 60),
    redN: clampNum(document.getElementById('b-azote').value, 0, 45, 35),
    pxLait: clampNum(document.getElementById('b-px-lait').value, 380, 580, 460),
    pxSoja: clampNum(document.getElementById('b-px-soja').value, 342, 622, 462),
    pxAzoteKg: clampNum(document.getElementById('b-px-n').value, 1.0, 2.5, 1.55),
    ecoSup: document.getElementById('b-eco').checked,
    bonusHaies: document.getElementById('b-bonushaies').checked,
    pse: document.getElementById('b-pse').checked,
    filiere: document.getElementById('b-filiere').checked,
    lbc: document.getElementById('b-lbc').checked,
    mrc: document.getElementById('b-mrc').checked,
    pret: document.getElementById('b-pret').checked,
    differe: document.getElementById('b-diff').checked,
    invest: { ...STATE.invest }
  };
}

function calcBocage(inp, phase) {
  const sau = inp.sau;
  const assoc = Math.max(1, Math.min(4, Math.round(inp.associes || 2)));
  const scaleLait = inp.laitKL / 680;
  const scaleSau = sau / 120;
  const intensite = Math.min(1, (inp.redSoja / 60 + inp.redN / 35) / 2);

  const volKL = inp.laitKL * (1 + (phase === 'an1_3' ? (-4.0 * intensite) : (-1.0 * intensite)) / 100);
  const pxLait = clampNum(inp.pxLait ?? 460, 380, 580, 460);
  const pxSoja = clampNum(inp.pxSoja ?? REF.px.sojaT, 342, 622, REF.px.sojaT);
  const pxAzoteKg = clampNum(inp.pxAzoteKg ?? REF.px.azoteKgN, 1.0, 2.5, REF.px.azoteKgN);
  const caLait = volKL * pxLait;
  const haLegFourr = Math.round(18 * scaleSau * (inp.redSoja / 60));
  const haCerBase = 20 * scaleSau;
  const haCer = Math.max(4, haCerBase - haLegFourr * 0.65);
  const caCer = haCer * 7.2 * 195;
  const caViande = 48000 * scaleLait;
  const caVentes = caLait + caCer + caViande;

  const sojaBaseT = 48 * scaleLait;
  const sojaEviteT = sojaBaseT * (inp.redSoja / 100);
  const econSoja = sojaEviteT * pxSoja;
  const econConcentres = volKL * (phase === 'an1_3' ? 4 : 14) * (inp.redSoja / 60);
  const surcoutMeteils = 5400 * scaleSau * (inp.redSoja / 60);
  const surcoutSojaPrix = (sojaBaseT - sojaEviteT) * (pxSoja - REF.px.sojaT);
  const chargesAlim = Math.max(30000 * scaleLait, 92000 * scaleLait - econSoja - econConcentres + surcoutSojaPrix);

  const nBaseKg = 14400 * scaleSau;
  const chargesEngrais = nBaseKg * (1 - inp.redN / 100) * pxAzoteKg;
  const chargesAutresOp = (46000 * scaleLait) + (30000 * scaleSau) + surcoutMeteils;
  const mrcPrimeBrute = inp.mrc ? sau * REF.mrc.primeBruteBocageHa : 0;
  const mrcNet = inp.mrc ? mrcPrimeBrute * (1 - REF.mrc.subvTaux) : 0;
  const chargesOp = chargesAlim + chargesEngrais + chargesAutresOp + mrcNet;

  const chargesStrCash = (sau * 175) + (46000 * scaleLait) + (16000 * scaleSau) + (10000 * assoc);

  const co2N = (nBaseKg * (inp.redN / 100) * REF.fc.nTotal) / 1000;
  const co2Troupeau = (volKL * 1000 * (0.13 * (inp.redSoja / 60))) / 1000;
  const pgdhActif = inp.haiesKm > 0 && (inp.bonusHaies || inp.pse || inp.lbc);
  const co2Haies = pgdhActif ? inp.haiesKm * REF.fc.haiePgdh : 0;
  const co2Bois = (pgdhActif && intensite >= 0.7) ? inp.haiesKm * REF.fc.haieBois : 0;
  const co2Total = co2N + co2Troupeau + co2Haies + co2Bois;

  const dpb = sau * REF.pac.dpbHa;
  const redist = Math.min(sau, REF.pac.redistPlafondHa * assoc) * REF.pac.redistHa;
  const aidesSocle = dpb + redist;

  const eco = sau * (inp.ecoSup ? REF.pac.ecoSup : REF.pac.ecoBase);
  const legAide = haLegFourr * REF.pac.legFourr;
  const mBonus = (inp.bonusHaies && inp.haiesKm >= 2) ? sau * REF.pac.bonusHaies : 0;
  const mPse = inp.pse ? sau * REF.pac.pseBocage : 0;

  let bonusRet = mBonus, pseRet = mPse, arbHaies = null, bonusOverridden = false;
  if (mBonus > 0 && mPse > 0) {
    if (mPse >= mBonus) {
      bonusRet = 0; pseRet = mPse; bonusOverridden = true;
      arbHaies = `<strong>Non-cumul PAC et PSE :</strong> le PSE Bocage (${fmtEur(mPse)}) est retenu et le Bonus haies (${fmtEur(mBonus)}) est écarté automatiquement.`;
    } else {
      pseRet = 0; bonusRet = mBonus;
      arbHaies = `<strong>Non-cumul PAC et PSE :</strong> le Bonus haies (${fmtEur(mBonus)}) est retenu.`;
    }
  }

  const lbcBrut = inp.lbc ? co2Total * REF.pac.lbcT : 0;
  const filBrut = inp.filiere ? volKL * REF.pac.primeLait1000 : 0;
  let lbc = lbcBrut, filiere = filBrut, arbCarbone = null;
  if (inp.lbc && inp.filiere) {
    const lbcHaiesSeul = (co2Haies + co2Bois) * REF.pac.lbcT;
    if (filBrut + lbcHaiesSeul >= lbcBrut) {
      filiere = filBrut; lbc = lbcHaiesSeul;
      arbCarbone = `<strong>Séparation carbone active :</strong> prime lait bas-carbone (${fmtEur(filiere)}) cumulée avec le puits haies seul (${fmtEur(lbc)}).`;
    } else {
      filiere = 0; lbc = lbcBrut;
      arbCarbone = `<strong>Arbitrage carbone :</strong> valorisation Label Bas-Carbone intégrale retenue (${fmtEur(lbc)}).`;
    }
  }

  const aidesPacEnv = eco + legAide + bonusRet;
  const aidesEnv = eco + legAide + bonusRet + pseRet + filiere + lbc;
  const aidesTotal = aidesSocle + aidesEnv;

  const produitTotal = caVentes + aidesTotal;
  const ebe = produitTotal - chargesOp - chargesStrCash;

  const encoursVert = 150000 * scaleLait;
  const econPretVert = inp.pret ? encoursVert * (REF.pac.bonifPretPct / 100) : 0;
  const econDiffere = (inp.differe && phase === 'an1_3') ? Math.round(encoursVert * 0.11) : 0;
  const invCfg = inp.invest || { amount: 0, years: 7, rate: 4.1, differe: false, subvPct: 0, sharePct: 100 };
  const invLoan = calcLoanSchedule(invCfg.amount, invCfg.rate, invCfg.years, inp.pret, invCfg.differe, phase, invCfg.subvPct, invCfg.sharePct);
  const annuitesBrutes = inp.annuites;
  const annuitesNettes = Math.max(6000, annuitesBrutes - econPretVert - econDiffere) + invLoan.annActive;
  const prelevements = inp.prelevements;

  const margeSecurite = ebe - annuitesNettes - prelevements;
  const tauxEndettement = ebe > 0 ? (annuitesNettes / ebe) * 100 : 999;
  const dscr = (ebe - prelevements) / annuitesNettes;

  // Point mort lait EXACT : à ce prix du lait, margeSecurite === 0 et DSCR === 1,00x
  const besoinsLait = chargesOp + chargesStrCash + annuitesNettes + prelevements - caViande - caCer - aidesTotal;
  const pmApres = besoinsLait / volKL;
  const coussinLaitEur = pxLait - pmApres;

  const amortEst = 46000 * scaleLait;
  const resultatCourantEst = Math.max(0, ebe - amortEst - annuitesNettes * 0.22);
  const dep = calcDep2026(resultatCourantEst, assoc);

  const haPrairies = Math.round(sau * 0.50);
  const haMaisEns = Math.round(sau * 0.23);
  const haCerInt = Math.max(0, sau - haPrairies - haMaisEns - haLegFourr);

  // Chargement UGB/ha SFP et pression azote organique Directive Nitrates (CORPEN 4-7 mois pâturage, > 8 000 L + génisses 30 %)
  const nbVL = inp.laitKL / 8.5;
  const ugbTotal = nbVL * 1.525;
  const sfpHa = Math.max(1, haPrairies + haMaisEns + haLegFourr);
  const chargementUgbSfp = ugbTotal / sfpHa;
  const nOrgHaSau = (nbVL * 139.35) / Math.max(1, sau);
  const nitStatut = nOrgHaSau > 170 ? 'danger' : ((nOrgHaSau > 145 || chargementUgbSfp > 1.75) ? 'warn' : 'ok');
  const nitCheck = { nbVL: Math.round(nbVL), ugbTotal, sfpHa, chargementUgbSfp, nOrgHaSau, statut: nitStatut };
  const arbNitrates = nOrgHaSau > 170
    ? `<strong>Plafond Directive Nitrates dépassé (${Math.round(nOrgHaSau)} kg N org./ha) :</strong> le seuil réglementaire est fixé à 170 kg N/ha SAU. Prévoir un plan d'épandage externe ou ajuster le chargement.`
    : null;

  const rotation = [
    { nom: 'Prairies permanentes', ha: haPrairies, col: '#10253A' },
    { nom: 'Maïs ensilage', ha: haMaisEns, col: '#B57B1C' },
    { nom: 'Céréales paille', ha: haCerInt, col: '#5A6772' },
    { nom: 'Méteils protéiques', ha: haLegFourr, col: '#0F5132' }
  ].filter(r => r.ha > 0);

  return {
    type: 'bocage', sau, assoc, volKL, baseLaitKL: inp.laitKL, pxLait, caVentes, caLait, caAutres: caCer + caViande,
    aidesSocle, aidesPacEnv, aidesEnv, aidesTotal, produitTotal,
    chargesOp, chargesStrCash, chargesAlim, chargesEngrais, mrcPrimeBrute, mrcNet, mrcActif: !!inp.mrc,
    ebe, annuitesBrutes, econPretVert, econDiffere, annuitesNettes, prelevements,
    margeSecurite, tauxEndettement, dscr, pmApres, coussinLaitEur, unitePM: '€/1 000 L',
    sojaEviteT, nBaissePct: inp.redN, haiesKm: inp.haiesKm,
    co2Total, bonusOverridden, rotation,
    arbitrages: [arbHaies, arbCarbone, arbNitrates].filter(Boolean),
    aidesDetail: [
      { nom: 'DPB (socle PAC)', val: dpb, tag: 'PAC Socle' },
      { nom: 'Paiement redistributif', val: redist, tag: `${assoc} assoc.` },
      { nom: 'Écorégime herbe', val: eco, tag: inp.ecoSup ? 'Supérieur' : 'Base' },
      { nom: 'Aide couplée méteils', val: legAide, tag: 'PAC Fourr.' },
      { nom: pseRet > 0 ? 'PSE Bocage' : 'Bonus haies', val: pseRet > 0 ? pseRet : bonusRet, tag: pseRet > 0 ? 'Eau/Haies' : 'PAC' },
      { nom: 'Prime lait bas-carbone', val: filiere, tag: 'Filière' },
      { nom: 'Label Bas-Carbone haies', val: lbc, tag: 'Carbone' }
    ],
    autonomieFactor: Math.max(0.55, 1 - 0.45 * intensite),
    dep, resultatCourantEst, encoursVert,
    sojaRestantT: Math.max(0, sojaBaseT - sojaEviteT),
    nRestantKg: nBaseKg * (1 - inp.redN / 100),
    invLoan, pxSoja, pxAzoteKg, nitCheck
  };
}

/* ---------- PLAN DE TRÉSORERIE MENSUEL 12 MOIS (BFR & DÉCALAGE PAC) ---------- */
function computeMonthlyCashflow(calc, couvPct, startCash, pacDelay = false) {
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];
  const norm = arr => {
    const s = arr.reduce((a, b) => a + b, 0);
    return arr.map(v => v / s);
  };

  let wSales, wOp, wStr;
  if (calc.type === 'plaine') {
    const fast = couvPct >= 40;
    wSales = norm(fast
      ? [0.10, 0.06, 0.06, 0.05, 0.04, 0.03, 0.04, 0.22, 0.14, 0.10, 0.08, 0.08]
      : [0.11, 0.08, 0.07, 0.06, 0.05, 0.03, 0.03, 0.14, 0.12, 0.11, 0.10, 0.10]);
    wOp = norm([0.05, 0.14, 0.18, 0.16, 0.10, 0.04, 0.03, 0.04, 0.11, 0.09, 0.04, 0.02]);
    wStr = norm([0.06, 0.08, 0.14, 0.06, 0.09, 0.06, 0.06, 0.09, 0.15, 0.07, 0.08, 0.06]);
  } else {
    wSales = norm([0.082, 0.079, 0.088, 0.092, 0.094, 0.088, 0.082, 0.077, 0.078, 0.080, 0.080, 0.080]);
    wOp = norm([0.08, 0.08, 0.10, 0.11, 0.10, 0.07, 0.07, 0.07, 0.10, 0.08, 0.07, 0.07]);
    wStr = norm([0.07, 0.08, 0.12, 0.07, 0.09, 0.07, 0.07, 0.08, 0.13, 0.07, 0.08, 0.07]);
  }

  // PAC (DPB + Redistributif + Eco + Lég) : 70 % acompte Octobre, 30 % solde Décembre
  // En cas de retard (+2 mois) : acompte 70 % glisse d'Octobre à Décembre, solde 30 % et 70 % PSE/LBC reportés en N+1 (créance à recevoir)
  const wPac = pacDelay
    ? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.70]
    : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.70, 0, 0.30];
  const wEnvExtra = pacDelay
    ? [0, 0.30, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    : [0, 0.30, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.70];

  const pacBase = calc.aidesSocle + calc.aidesPacEnv;
  const envExtra = calc.aidesEnv - calc.aidesPacEnv;
  const pacDeferred = pacDelay ? (pacBase * 0.30 + envExtra * 0.70) : 0;

  let bal = startCash;
  let minBal = startCash, minMonth = months[0], agios = 0, sumNet = 0;
  const rows = months.map((m, i) => {
    const inc = calc.caVentes * wSales[i] + pacBase * wPac[i] + envExtra * wEnvExtra[i];
    const out = calc.chargesOp * wOp[i] + calc.chargesStrCash * wStr[i] + (calc.annuitesNettes / 12) + (calc.prelevements / 12);
    const net = inc - out;
    bal += net;
    sumNet += net;
    if (bal < minBal) { minBal = bal; minMonth = m; }
    if (bal < 0) agios += Math.abs(bal) * (0.055 / 12);
    return { m, inc, out, net, bal };
  });

  const picBfr = Math.max(0, Math.ceil(Math.abs(Math.min(0, minBal)) / 1000) * 1000);
  return { rows, startCash, minBal, minMonth, picBfr, agios: Math.round(agios), endBal: bal, pacDeferred, diffCheck: (sumNet + pacDeferred) - calc.margeSecurite };
}

/* ---------- STRESS-TESTS (AVEC INDEMNISATION MRC) & SCORE ---------- */
function evalStress(calc, tauxCouvPct, choc) {
  const couv = tauxCouvPct / 100;
  let ebeChoc = 0;
  let indemnMrc = 0;

  if (calc.type === 'plaine') {
    const volF = 1 + choc.dRdt;
    const partCouv = Math.min(couv, volF);
    const partSpot = Math.max(0, volF - partCouv);
    const caChoc = calc.caVentes * (partCouv + partSpot * (1 + choc.dPrix));
    const perteRdt = Math.max(0, -choc.dRdt);
    if (calc.mrcActif && perteRdt > REF.mrc.franchise) {
      indemnMrc = calc.caVentes * (perteRdt - REF.mrc.franchise) * 0.92;
    }
    const surN = calc.chargesAzote * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const surG = calc.chargesGnr * (choc.dIntr * 0.60);
    ebeChoc = (caChoc + indemnMrc + calc.aidesTotal) - (calc.chargesOp + surN) - (calc.chargesStrCash + surG);
  } else {
    const caLaitChoc = calc.caLait * (1 + choc.dPrix) * (1 + choc.dRdt);
    const surAlim = calc.chargesAlim * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const surEng = calc.chargesEngrais * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const surFourr = (choc.fourrage || 0) * calc.autonomieFactor;
    if (calc.mrcActif && surFourr > 0) {
      indemnMrc = surFourr * 0.55;
    }
    ebeChoc = (caLaitChoc + calc.caAutres + indemnMrc + calc.aidesTotal) - (calc.chargesOp + surAlim + surEng + surFourr) - calc.chargesStrCash;
  }

  const dispChoc = ebeChoc - calc.annuitesNettes - calc.prelevements;
  const dscr = Number(((ebeChoc - calc.prelevements) / calc.annuitesNettes).toFixed(2));
  const statut = dscr >= 1.25 ? 'green' : (dscr >= 1.0 ? 'orange' : 'red');
  const label = dscr >= 1.25 ? 'Bancable' : (dscr >= 1.0 ? 'Vigilance' : 'Ligne tampon');
  return { ebe: ebeChoc, disp: dispChoc, dscr, indemnMrc, statut, label };
}

function getChocs(type) {
  if (type === 'plaine') {
    return [
      { id: 'base', short: 'Base', nom: 'Situation de base', dPrix: 0, dRdt: 0, dIntr: 0, fourrage: 0 },
      { id: 'prix', short: 'Choc Prix (-25 %)', nom: 'Baisse prix grains (-25 %)', dPrix: -0.25, dRdt: 0, dIntr: 0, fourrage: 0 },
      { id: 'climat', short: 'Climat (-25 % rdt)', nom: 'Aléa climatique (-25 % rdt)', dPrix: 0, dRdt: -0.25, dIntr: 0, fourrage: 0 },
      { id: 'intrants', short: 'Intrants (+35 %)', nom: 'Hausse azote et énergie (+35 %)', dPrix: 0, dRdt: 0, dIntr: 0.35, fourrage: 0 },
      { id: 'double', short: 'Double Crise', nom: 'Crise combinée (-15 % px, -18 % rdt, +15 % intr.)', dPrix: -0.15, dRdt: -0.18, dIntr: 0.15, fourrage: 0 }
    ];
  }
  return [
    { id: 'base', short: 'Base', nom: 'Situation de base', dPrix: 0, dRdt: 0, dIntr: 0, fourrage: 0 },
    { id: 'prix', short: 'Choc Lait (-15 %)', nom: 'Baisse lait (-15 %, -69 €/kL)', dPrix: -0.15, dRdt: 0, dIntr: 0, fourrage: 0 },
    { id: 'climat', short: 'Sécheresse', nom: 'Sécheresse (-7 % lait + 16 k€ fourrage)', dPrix: 0, dRdt: -0.07, dIntr: 0.10, fourrage: 16000 },
    { id: 'intrants', short: 'Intrants (+35 %)', nom: 'Hausse soja et engrais (+35 %)', dPrix: 0, dRdt: 0, dIntr: 0.35, fourrage: 0 },
    { id: 'double', short: 'Double Crise', nom: 'Crise combinée (-10 % lait, +20 % alim, +10 k€)', dPrix: -0.10, dRdt: -0.04, dIntr: 0.20, fourrage: 10000 }
  ];
}

function computeScore(calc, tauxCouvPct) {
  const chocs = getChocs(calc.type).slice(1);
  const results = chocs.map(c => evalStress(calc, tauxCouvPct, c));
  const dscrs = results.map(r => Math.max(0, r.dscr));
  const defaults = results.filter(r => r.dscr < 1.0).length;
  const moyDscr = dscrs.reduce((s, v) => s + v, 0) / dscrs.length;

  // 40 pts marge sécurité & endettement, 35 pts résistance moyenne aux chocs, 25 pts impact CO2
  const scoreMarge = Math.min(40, Math.max(0, Math.round((calc.dscr - 0.85) * 42)));
  const scoreStress = Math.min(35, Math.max(0, Math.round((moyDscr / 1.35) * 35)));
  const scoreImpact = Math.min(25, Math.round((calc.co2Total / 160) * 25));
  const total = Math.min(100, scoreMarge + scoreStress + scoreImpact);

  const tier = (total >= 75 && defaults <= 1) ? 'ok' : (total >= 55 ? 'warn' : 'danger');
  const verdictShort = tier === 'ok' ? 'Dossier solide' : (tier === 'warn' ? 'Vigilance, ligne tampon' : 'À consolider');
  return { total, scoreMarge, scoreStress, scoreImpact, defaults, tier, verdictShort };
}

function getPresetCalc(calc, preset, phaseOverride) {
  const ph = phaseOverride || STATE.phase;
  const inv = calc.invLoan && calc.invLoan.amount > 0
    ? { amount: calc.invLoan.amount, years: calc.invLoan.years, rate: calc.invLoan.rateStd, differe: calc.invLoan.differe, subvPct: calc.invLoan.subvPct, sharePct: calc.invLoan.sharePct }
    : { amount: 0, years: 7, rate: 4.1, differe: false, subvPct: 0, sharePct: 100 };
  if (calc.type === 'plaine') {
    const base = { sau: calc.sau, associes: calc.assoc, annuites: calc.annuitesBrutes, prelevements: calc.prelevements, rdtBle: calc.rdtBleBase, pxBle: calc.pxBleBase, pxAzoteKg: calc.pxAzoteKg, invest: inv };
    if (preset === 'S0') return calcPlaine({ ...base, legPct: 0, redN: 0, redIft: 0, ecoSup: false, pse: false, filiere: false, lbc: false, mrc: false, pret: false, differe: false }, ph);
    if (preset === 'S1') return calcPlaine({ ...base, legPct: 10, redN: 15, redIft: 15, ecoSup: true, pse: true, filiere: true, lbc: false, mrc: true, pret: true, differe: false }, ph);
    return calcPlaine({ ...base, legPct: 17.5, redN: 25, redIft: 25, ecoSup: true, pse: true, filiere: true, lbc: true, mrc: true, pret: true, differe: false }, ph);
  }
  const baseB = { sau: calc.sau, associes: calc.assoc, annuites: calc.annuitesBrutes, prelevements: calc.prelevements, laitKL: calc.baseLaitKL, haiesKm: calc.haiesKm, pxLait: calc.pxLait, pxSoja: calc.pxSoja, pxAzoteKg: calc.pxAzoteKg, invest: inv };
  if (preset === 'S0') return calcBocage({ ...baseB, redSoja: 0, redN: 0, ecoSup: false, bonusHaies: false, pse: false, filiere: false, lbc: false, mrc: false, pret: false, differe: false }, ph);
  if (preset === 'S1') return calcBocage({ ...baseB, redSoja: 35, redN: 20, ecoSup: true, bonusHaies: false, pse: true, filiere: true, lbc: false, mrc: false, pret: true, differe: false }, ph);
  return calcBocage({ ...baseB, redSoja: 60, redN: 35, ecoSup: true, bonusHaies: true, pse: true, filiere: true, lbc: true, mrc: false, pret: true, differe: false }, ph);
}

function getS0Calc(calc, phaseOverride) {
  const ph = phaseOverride || STATE.phase;
  if (calc.type === 'plaine') {
    return calcPlaine({
      sau: calc.sau, associes: calc.assoc, annuites: calc.annuitesBrutes, prelevements: calc.prelevements,
      rdtBle: calc.rdtBleBase, pxBle: calc.pxBleBase, pxAzoteKg: calc.pxAzoteKg,
      legPct: 0, redN: 0, redIft: 0, ecoSup: false, pse: false, filiere: false, lbc: false, mrc: false, pret: false, differe: false
    }, ph);
  }
  return calcBocage({
    sau: calc.sau, associes: calc.assoc, annuites: calc.annuitesBrutes, prelevements: calc.prelevements,
    laitKL: calc.baseLaitKL, haiesKm: calc.haiesKm, pxLait: calc.pxLait, pxSoja: calc.pxSoja, pxAzoteKg: calc.pxAzoteKg,
    redSoja: 0, redN: 0,
    ecoSup: false, bonusHaies: false, pse: false, filiere: false, lbc: false, mrc: false, pret: false, differe: false
  }, ph);
}

function compute5YearTrajectory(calc) {
  const inp = calc.type === 'plaine' ? readPlaineInputs() : readBocageInputs();
  const fn = calc.type === 'plaine' ? calcPlaine : calcBocage;
  const c13 = fn(inp, 'an1_3');
  const c4p = fn(inp, 'an4_plus');
  const s0 = getS0Calc(c13, 'an1_3');

  const years = [];
  let cumTr = 0, cumS0 = 0;
  for (let y = 1; y <= 5; y++) {
    const src = y <= 3 ? c13 : c4p;
    cumTr += src.margeSecurite;
    cumS0 += s0.margeSecurite;
    years.push({ y, label: `An ${y}`, anTr: src.margeSecurite, anS0: s0.margeSecurite, cumTr, cumS0 });
  }
  return { years, gain5y: cumTr - cumS0 };
}

function computeGreenFinancing(calc, s0) {
  const chocs = getChocs(calc.type);
  const res = chocs.slice(1).map(c => ({ c, u: evalStress(calc, STATE.radarCouv, c), z: evalStress(s0, 0, c) }));
  const worst = res.reduce((m, x) => x.u.disp < m.u.disp ? x : m, res[0]);
  const defaults = res.filter(x => x.u.dscr < 1.0).length;
  const gapMax = Math.max(0, -worst.u.disp);
  const ligneVerte = defaults === 0 ? 0 : Math.max(5000, Math.ceil(gapMax / 5000) * 5000);
  const bonif5y = Math.round(calc.econPretVert * 5);
  return { defaults, ligneVerte, bonif5y, econDiffere2y: Math.round(calc.econDiffere * 2), minDscr: Math.min(...res.map(x => x.u.dscr)) };
}

/* ---------- WATERFALL SVG (FORMATION DU DISPONIBLE) ---------- */
function renderWaterfall(calc, boxId, ttId) {
  const box = document.getElementById(boxId);
  const tt = document.getElementById(ttId);
  if (!box) return;

  const items = [
    { lbl: 'Ventes', val: calc.caVentes, type: 'start', tag: 'Produit brut' },
    { lbl: 'PAC socle', val: calc.aidesSocle, type: 'pos', tag: 'DPB + Redist.' },
    { lbl: 'Aides env.', val: calc.aidesEnv, type: 'pos', tag: 'Arbitrées' },
    { lbl: 'Charges', val: -(calc.chargesOp + calc.chargesStrCash), type: 'neg', tag: 'Op. + Structure' },
    { lbl: 'EBE', val: calc.ebe, type: 'sub', tag: 'Excédent brut' },
    { lbl: 'Annuités', val: -calc.annuitesNettes, type: 'neg', tag: 'Dette MLT' },
    { lbl: 'Prélèv.', val: -calc.prelevements, type: 'neg', tag: 'Vie exploitant' },
    { lbl: 'Disponible', val: calc.margeSecurite, type: 'total', tag: 'Marge sécurité' }
  ];

  let run = 0;
  const bars = items.map(it => {
    if (it.type === 'start') { run = it.val; return { ...it, y0: 0, y1: it.val }; }
    if (it.type === 'sub' || it.type === 'total') { run = it.val; return { ...it, y0: Math.min(0, it.val), y1: Math.max(0, it.val) }; }
    const prev = run; run += it.val;
    return { ...it, y0: Math.min(prev, run), y1: Math.max(prev, run) };
  });

  const allY = bars.flatMap(b => [b.y0, b.y1, 0]);
  const maxV = Math.max(...allY, 100000) * 1.22;
  const minV = Math.min(...allY, 0) * 1.18;
  const W = 620, H = 256, padL = 54, padR = 12, padT = 30, padB = 34;
  const yS = v => padT + ((maxV - v) / (maxV - minV)) * (H - padT - padB);
  const y0 = yS(0);
  const step = (W - padL - padR) / bars.length;
  const bw = Math.min(48, step * 0.62);

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Formation de l'EBE et de la marge de sécurité">`;
  const tickStep = maxV > 300000 ? 100000 : 50000;
  for (let tv = Math.ceil(minV / tickStep) * tickStep; tv <= maxV; tv += tickStep) {
    const ty = yS(tv);
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="${tv === 0 ? '#8E99A2' : '#E5E4DE'}" stroke-width="${tv === 0 ? 1.4 : 1}"/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#4D575E">${tv === 0 ? '0' : `${Math.round(tv / 1000)}k`}</text>`;
  }

  bars.forEach((b, i) => {
    const cx = padL + i * step + step / 2;
    const x = cx - bw / 2;
    const top = yS(b.y1), bot = yS(b.y0);
    const h = Math.max(4, bot - top);
    let fill = '#0F5132';
    if (b.type === 'start') fill = '#5A6772';
    else if (b.type === 'neg') fill = '#9B1C1C';
    else if (b.type === 'sub') fill = '#10253A';
    else if (b.type === 'total') fill = b.val >= 0 ? '#0F5132' : '#9B1C1C';

    const txt = (b.val > 0 && b.type === 'pos' ? '+' : '') + `${(b.val / 1000).toFixed(0)}k`;
    const ly = b.val < 0 && b.type === 'total' ? bot + 13 : top - 6;

    svg += `<g class="wf-bar" data-idx="${i}" style="cursor:pointer;">`;
    svg += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${fill}"/>`;
    svg += `<text x="${cx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" font-family="Source Sans 3, sans-serif" fill="${fill}">${txt}</text>`;
    svg += `<text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="10" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#374147">${b.lbl}</text>`;
    svg += `</g>`;
  });
  svg += `</svg>`;
  box.innerHTML = svg;

  const wrap = box.parentElement;
  box.querySelectorAll('.wf-bar').forEach(g => {
    g.addEventListener('mousemove', e => {
      const b = bars[Number(g.dataset.idx)];
      tt.innerHTML = `<strong>${escHtml(b.lbl)} (${escHtml(b.tag)})</strong><div class="tt-n">${b.type === 'start' || b.type === 'sub' ? fmtEur(b.val) : fmtSigned(b.val)}</div>`;
      const wr = wrap.getBoundingClientRect();
      tt.style.left = `${Math.max(85, Math.min(wr.width - 85, e.clientX - wr.left))}px`;
      tt.style.top = `${Math.max(46, e.clientY - wr.top - 10)}px`;
      tt.classList.add('show');
    });
    g.addEventListener('mouseleave', () => tt.classList.remove('show'));
  });
}

/* ---------- TRAJECTOIRE 5 ANS SVG ---------- */
function renderTrajectoryChart(calc) {
  const traj = compute5YearTrajectory(calc);
  const deltaEl = document.getElementById('traj-delta');
  deltaEl.textContent = `${fmtSigned(traj.gain5y)} vs S0 sur 5 ans`;
  deltaEl.style.color = traj.gain5y >= 0 ? 'var(--ok)' : 'var(--danger)';

  const pts = [{ label: 'Départ', cumTr: 0, cumS0: 0 }, ...traj.years];
  const all = pts.flatMap(p => [p.cumTr, p.cumS0, 0]);
  const maxV = Math.max(...all, 80000) * 1.15;
  const minV = Math.min(...all, 0) * 1.15;

  const W = 610, H = 224, padL = 54, padR = 24, padT = 22, padB = 30;
  const pW = W - padL - padR, pH = H - padT - padB;
  const xS = i => padL + (i / (pts.length - 1)) * pW;
  const yS = v => padT + ((maxV - v) / (maxV - minV)) * pH;
  const xSplit = xS(3);

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trajectoire trésorerie disponible cumulée sur 5 ans">`;
  svg += `<rect x="${padL}" y="${padT}" width="${(xSplit - padL).toFixed(1)}" height="${pH}" fill="#F1F0EC" opacity="0.72"/>`;
  svg += `<text x="${((padL + xSplit) / 2).toFixed(1)}" y="${padT + 13}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#4D575E">TRANSITION (AN 1-3)</text>`;
  svg += `<text x="${((xSplit + W - padR) / 2).toFixed(1)}" y="${padT + 13}" text-anchor="middle" font-size="9.5" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#0F5132">STABILISÉ (AN 4-5)</text>`;

  const step = maxV > 160000 ? 50000 : 25000;
  for (let tv = Math.ceil(minV / step) * step; tv <= maxV; tv += step) {
    const ty = yS(tv);
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="${tv === 0 ? '#8E99A2' : '#E5E4DE'}" stroke-width="${tv === 0 ? 1.3 : 1}"/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#4D575E">${tv === 0 ? '0' : `${Math.round(tv / 1000)}k`}</text>`;
  }

  const pS0 = pts.map((p, i) => `${xS(i).toFixed(1)},${yS(p.cumS0).toFixed(1)}`).join(' L');
  const pTr = pts.map((p, i) => `${xS(i).toFixed(1)},${yS(p.cumTr).toFixed(1)}`).join(' L');
  svg += `<path d="M${pS0}" fill="none" stroke="#5A6772" stroke-width="2" stroke-dasharray="5 4"/>`;
  svg += `<path d="M${pTr}" fill="none" stroke="#0F5132" stroke-width="2.6" stroke-linejoin="round"/>`;

  pts.forEach((p, i) => {
    const cx = xS(i);
    if (i > 0) svg += `<circle cx="${cx.toFixed(1)}" cy="${yS(p.cumTr).toFixed(1)}" r="4" fill="#FFFFFF" stroke="#0F5132" stroke-width="2.2"/>`;
    svg += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#374147">${p.label}</text>`;
  });

  const last = pts[pts.length - 1];
  svg += `<text x="${(xS(5) - 4).toFixed(1)}" y="${(yS(last.cumTr) - 9).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#0F5132">${fmtSigned(Math.round(last.cumTr / 1000) * 1000).replace(',00', '')}</text>`;
  svg += `<text x="${(xS(5) - 4).toFixed(1)}" y="${(yS(last.cumS0) - 9).toFixed(1)}" text-anchor="end" font-size="10" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#4D575E">${fmtSigned(Math.round(last.cumS0 / 1000) * 1000)}</text>`;

  svg += `<line id="traj-ch" x1="0" y1="${padT}" x2="0" y2="${padT + pH}" stroke="#14191D" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
  svg += `<rect id="traj-hit" x="${padL}" y="${padT}" width="${pW}" height="${pH}" fill="transparent" style="cursor:crosshair;"/>`;
  svg += `</svg>`;

  const box = document.getElementById('traj-svg');
  const tt = document.getElementById('tt-traj');
  const wrap = document.getElementById('traj-wrap');
  box.innerHTML = svg;

  document.getElementById('traj-legend').innerHTML = `
    <span class="lg-i"><i class="lg-s" style="background:#0F5132"></i>Disponible cumulé simulation</span>
    <span class="lg-i"><i class="lg-s" style="background:#5A6772"></i>Disponible cumulé S0 conventionnel</span>
  `;

  const hit = document.getElementById('traj-hit');
  const ch = document.getElementById('traj-ch');
  const svgEl = box.querySelector('svg');
  hit.addEventListener('mousemove', e => {
    const sr = svgEl.getBoundingClientRect();
    const rx = ((e.clientX - sr.left) / sr.width) * W;
    const idx = Math.max(1, Math.min(5, Math.round(((rx - padL) / pW) * 5)));
    const p = pts[idx];
    ch.setAttribute('x1', xS(idx)); ch.setAttribute('x2', xS(idx)); ch.setAttribute('opacity', '0.45');
    tt.innerHTML = `<strong>${p.label} (cumul disponible)</strong><div class="tt-n" style="color:#C5E6D3;">Simulation : ${fmtSigned(p.cumTr)}</div><div>S0 conv. : ${fmtSigned(p.cumS0)}</div><div>Écart cumulé : ${fmtSigned(p.cumTr - p.cumS0)}</div>`;
    const wr = wrap.getBoundingClientRect();
    tt.style.left = `${Math.max(92, Math.min(wr.width - 92, e.clientX - wr.left))}px`;
    tt.style.top = `${Math.max(46, e.clientY - wr.top - 10)}px`;
    tt.classList.add('show');
  });
  hit.addEventListener('mouseleave', () => { ch.setAttribute('opacity', '0'); tt.classList.remove('show'); });
}

/* ---------- PLAN DE TRÉSORERIE MENSUEL 12 MOIS SVG ---------- */
function renderCashflowChart(calc, s0) {
  const cf = computeMonthlyCashflow(calc, STATE.radarCouv, STATE.startCash, STATE.pacDelay);
  const cf0 = computeMonthlyCashflow(s0, 0, STATE.startCash, STATE.pacDelay);
  STATE.lastCash = cf;

  const strip = document.getElementById('cash-strip');
  if (strip) {
    const minCls = cf.minBal >= 0 ? 'ok' : (cf.picBfr <= 25000 ? 'warn' : 'neg');
    strip.innerHTML = `
      <div class="fin-box">
        <span>Point bas de trésorerie</span>
        <strong class="${minCls}">${fmtEur(cf.minBal)}</strong>
        <small>Mois le plus tendu : ${cf.minMonth} (S0 : ${fmtEur(cf0.minBal)})</small>
      </div>
      <div class="fin-box">
        <span>Crédit court terme à prévoir</span>
        <strong class="${cf.picBfr === 0 ? 'ok' : 'warn'}">${cf.picBfr === 0 ? '0 € (autosuffisant)' : fmtEur(cf.picBfr)}</strong>
        <small>Ligne campagne pour passer le creux avant PAC</small>
      </div>
      <div class="fin-box">
        <span>Agios estimés (5,5 % CT)</span>
        <strong>${fmtEur(cf.agios)} / an</strong>
        <small>${cf.pacDeferred > 0 ? `Solde déc. : ${fmtEur(cf.endBal)} (+${fmtEur(cf.pacDeferred)} reportés N+1)` : `Solde fin d'année : ${fmtEur(cf.endBal)}`}</small>
      </div>
    `;
  }

  const all = [...cf.rows.map(r => r.bal), ...cf0.rows.map(r => r.bal), 0];
  const maxV = Math.max(...all, 30000) * 1.15;
  const minV = Math.min(...all, -10000) * 1.18;
  const W = 820, H = 228, padL = 58, padR = 20, padT = 20, padB = 30;
  const pW = W - padL - padR, pH = H - padT - padB;
  const xS = i => padL + (i / 11) * pW;
  const yS = v => padT + ((maxV - v) / (maxV - minV)) * pH;
  const y0 = yS(0);

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbe mensuelle du solde de trésorerie sur 12 mois">`;
  // Red tinted danger zone under 0 €
  if (minV < 0) {
    svg += `<rect x="${padL}" y="${y0.toFixed(1)}" width="${pW}" height="${Math.max(0, padT + pH - y0).toFixed(1)}" fill="#FCECEC" opacity="0.65"/>`;
  }
  const tickStep = (maxV - minV) > 140000 ? 40000 : 20000;
  for (let tv = Math.ceil(minV / tickStep) * tickStep; tv <= maxV; tv += tickStep) {
    const ty = yS(tv);
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="${tv === 0 ? '#9B1C1C' : '#E5E4DE'}" stroke-width="${tv === 0 ? 1.5 : 1}" ${tv === 0 ? 'stroke-dasharray="5 3"' : ''}/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 3.5).toFixed(1)}" text-anchor="end" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#4D575E">${tv === 0 ? '0' : `${Math.round(tv / 1000)}k`}</text>`;
  }

  const p0 = cf0.rows.map((r, i) => `${xS(i).toFixed(1)},${yS(r.bal).toFixed(1)}`).join(' L');
  const p1 = cf.rows.map((r, i) => `${xS(i).toFixed(1)},${yS(r.bal).toFixed(1)}`).join(' L');
  svg += `<path d="M${p0}" fill="none" stroke="#5A6772" stroke-width="1.8" stroke-dasharray="5 4"/>`;
  svg += `<path d="M${p1}" fill="none" stroke="#10253A" stroke-width="2.5" stroke-linejoin="round"/>`;

  cf.rows.forEach((r, i) => {
    const cx = xS(i), cy = yS(r.bal);
    const col = r.bal < 0 ? '#9B1C1C' : '#0F5132';
    svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.8" fill="#FFFFFF" stroke="${col}" stroke-width="2.1"/>`;
    svg += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#374147">${r.m}</text>`;
  });

  svg += `<line id="cash-ch" x1="0" y1="${padT}" x2="0" y2="${padT + pH}" stroke="#14191D" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
  svg += `<rect id="cash-hit" x="${padL}" y="${padT}" width="${pW}" height="${pH}" fill="transparent" style="cursor:crosshair;"/>`;
  svg += `</svg>`;

  const box = document.getElementById('cash-svg');
  const tt = document.getElementById('tt-cash');
  const wrap = document.getElementById('cash-wrap');
  box.innerHTML = svg;

  document.getElementById('cash-legend').innerHTML = `
    <span class="lg-i"><i class="lg-s" style="background:#10253A"></i>Solde mensuel simulation</span>
    <span class="lg-i"><i class="lg-s" style="background:#5A6772"></i>Solde mensuel S0 conventionnel</span>
    <span class="lg-i"><i class="lg-s" style="background:#9B1C1C"></i>Zone de découvert bancaire (sous 0 €)</span>
  `;

  const hit = document.getElementById('cash-hit');
  const ch = document.getElementById('cash-ch');
  const svgEl = box.querySelector('svg');
  hit.addEventListener('mousemove', e => {
    const sr = svgEl.getBoundingClientRect();
    const rx = ((e.clientX - sr.left) / sr.width) * W;
    const idx = Math.max(0, Math.min(11, Math.round(((rx - padL) / pW) * 11)));
    const r = cf.rows[idx];
    ch.setAttribute('x1', xS(idx)); ch.setAttribute('x2', xS(idx)); ch.setAttribute('opacity', '0.45');
    tt.innerHTML = `<strong>${r.m}</strong><div>Encaissements : ${fmtEur(r.inc)}</div><div>Décaissements : ${fmtEur(r.out)}</div><div class="tt-n" style="color:${r.bal >= 0 ? '#C5E6D3' : '#FBC5C5'};">Solde : ${fmtEur(r.bal)}</div>`;
    const wr = wrap.getBoundingClientRect();
    tt.style.left = `${Math.max(92, Math.min(wr.width - 92, e.clientX - wr.left))}px`;
    tt.style.top = `${Math.max(46, e.clientY - wr.top - 10)}px`;
    tt.classList.add('show');
  });
  hit.addEventListener('mouseleave', () => { ch.setAttribute('opacity', '0'); tt.classList.remove('show'); });
  return cf;
}

/* ---------- ASSOLEMENT ---------- */
function renderRotation(calc) {
  document.getElementById('rot-title').textContent = calc.type === 'plaine' ? 'Assolement grandes cultures' : 'Surface fourragère et céréales';
  document.getElementById('rot-meta').textContent = `${calc.sau} ha (${calc.assoc} associé${calc.assoc > 1 ? 's' : ''})`;
  const total = calc.rotation.reduce((s, r) => s + r.ha, 0) || calc.sau;
  document.getElementById('rot-bar').innerHTML = calc.rotation.map(r =>
    `<div class="rot-seg" style="width:${(r.ha / total) * 100}%;background:${r.col};" title="${escHtml(r.nom)} : ${r.ha} ha"></div>`
  ).join('');
  document.getElementById('rot-legend').innerHTML = calc.rotation.map(r =>
    `<span class="rot-item"><i class="rot-dot" style="background:${r.col};"></i>${escHtml(r.nom)} <strong>${r.ha} ha</strong> (${Math.round((r.ha / total) * 100)} %)</span>`
  ).join('');
  const regEl = document.getElementById('rot-reg');
  if (regEl) {
    if (calc.type === 'plaine' && calc.ecoCheck) {
      const ec = calc.ecoCheck;
      const cls = ec.pts >= 5 ? 'ok' : (ec.pts >= 4 ? 'warn' : 'warn');
      const txt = ec.pts >= 5
        ? `<strong>Écorégime PAC voie Pratiques (${ec.pts} pts / 5) :</strong> niveau supérieur (63,39 €/ha) qualifié directement par la diversification de l'assolement.`
        : `<strong>Écorégime PAC voie Pratiques (${ec.pts} pts / 5) :</strong> seuil supérieur non atteint seul, ajouter au moins 5 % de légumineuses ou passer par la voie HVE / IAE.`;
      regEl.innerHTML = noticeHtml(cls, txt);
    } else if (calc.type === 'bocage' && calc.nitCheck) {
      const nc = calc.nitCheck;
      const txt = nc.statut === 'danger'
        ? `<strong>Directive Nitrates (${Math.round(nc.nOrgHaSau)} kg N org./ha SAU) :</strong> plafond 170 kg N/ha dépassé (${nc.nbVL} VL, chargement ${fmtDec(nc.chargementUgbSfp, 2)} UGB/ha SFP). Plan d'épandage requis.`
        : `<strong>Chargement et Nitrates :</strong> ${fmtDec(nc.chargementUgbSfp, 2)} UGB/ha SFP (${nc.nbVL} VL et suite), pression organique estimée à <strong>${Math.round(nc.nOrgHaSau)} kg N/ha SAU</strong> (plafond réglementaire 170).`;
      regEl.innerHTML = noticeHtml(nc.statut, txt);
    }
  }
}

/* ---------- COURBE MARCHÉS ---------- */
function renderMarketChart(calc) {
  const sKey = STATE.marketSeries;
  const metaMap = {
    ble:   { titre: 'Blé MATIF', unite: '€/t', color: '#10253A', base: -22, pm: calc.type === 'plaine' ? calc.pmApres : null, sim: calc.type === 'plaine' ? STATE.radarPrixPlaine : null },
    colza: { titre: 'Colza MATIF', unite: '€/t', color: '#0F5132', base: -20, pm: null, sim: null },
    azote: { titre: 'Ammonitrate 33,5 %', unite: '€/t', color: '#9B1C1C', base: 0, pm: null, sim: null },
    lait:  { titre: 'Lait standard', unite: '€/1 000 L', color: '#10253A', base: 0, pm: calc.type === 'bocage' ? calc.pmApres : null, sim: calc.type === 'bocage' ? STATE.radarPrixBocage : null },
    soja:  { titre: 'Tourteau de soja', unite: '€/t', color: '#8A3E05', base: 0, pm: null, sim: null }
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

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Historique ${escHtml(m.titre)}">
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

/* ---------- ALERTES, PALIERS & TRÉSORERIE ---------- */
function renderRadarAndAlerts(calc, cf) {
  const azStats = percentile36m('azote', 560);
  const sjStats = percentile36m('soja', 462);
  const alerts = [];
  let tbl = '';

  if (calc.type === 'plaine') {
    const px = STATE.radarPrixPlaine, pm = calc.pmApres;
    const paliers = [
      { tr: 'Palier 1 (20 %)', cum: 20, s: pm + 12, out: 'Prix ferme coopérative' },
      { tr: 'Palier 2 (+20 %)', cum: 40, s: pm + 25, out: 'Prix ferme ou prix moyen' },
      { tr: 'Palier 3 (+20 %)', cum: 60, s: pm + 40, out: 'Prix ferme ou prix minimum garanti' },
      { tr: 'Palier 4 (+20 %)', cum: 80, s: pm + 58, out: 'Plafond 80 % avant moisson' }
    ];
    const hit = paliers.filter(p => px >= p.s);
    const cible = hit.length ? hit[hit.length - 1].cum : 0;

    if (cible > STATE.radarCouv) {
      alerts.push({ cls: 'ok', txt: `<strong>Sécurisation recommandée :</strong> le blé net (${px} €/t) dépasse le palier ${hit.length}. Porter la couverture de ${STATE.radarCouv} % à ${cible} %.` });
    } else if (px < pm) {
      alerts.push({ cls: 'danger', txt: `<strong>Cours sous le point mort (${px} €/t) :</strong> éviter les ventes comptant à perte, couverture active à ${STATE.radarCouv} %.` });
    } else {
      alerts.push({ cls: 'ok', txt: `<strong>Couverture alignée (${STATE.radarCouv} %) :</strong> marge actuelle de +${fmtDec(px - pm)} €/t au-dessus du point mort.` });
    }
    alerts.push({ cls: 'warn', txt: `<strong>Azote minéral (560 €/t, ${azStats.pct}e percentile) :</strong> fractionner les achats, baisse structurelle de -${Math.round(calc.nBaissePct)} % active.` });

    const trancheT = Math.round(calc.tBle * 0.20);
    tbl = `<table><thead><tr><th>Tranche</th><th class="r">Volume blé</th><th class="r">Seuil net</th><th class="r">Gain vs PM</th><th>Statut</th><th>Contrat physique</th></tr></thead><tbody>`;
    paliers.forEach(p => {
      const done = STATE.radarCouv >= p.cum, reached = px >= p.s;
      const gainTr = Math.round(trancheT * (p.s - pm));
      const st = done
        ? `<span class="tag-txt green">${ICO.ok}Couvert</span>`
        : (reached ? `<span class="tag-txt orange">${ICO.warn}À sécuriser</span>` : `<span class="tag-txt muted">En veille</span>`);
      tbl += `<tr><td><strong>${p.tr}</strong></td><td class="r">${trancheT} t (${p.cum} %)</td><td class="r">${fmtDec(p.s)} €/t</td><td class="r">+${fmtEur(gainTr)}</td><td>${st}</td><td>${p.out}</td></tr>`;
    });
    tbl += `</tbody></table>`;
  } else {
    const px = STATE.radarPrixBocage, pm = calc.pmApres, diff = px - pm;
    if (diff >= 25) {
      alerts.push({ cls: 'ok', txt: `<strong>Marge lait confortable (+${fmtDec(diff)} €/kL) :</strong> possibilité d'alimenter une épargne de précaution DEP dès cette année.` });
    } else if (diff >= 0) {
      alerts.push({ cls: 'warn', txt: `<strong>Équilibre tenu (+${fmtDec(diff)} €/kL) :</strong> maintenir la sécurisation de la ration pour limiter la sensibilité au soja.` });
    } else {
      alerts.push({ cls: 'danger', txt: `<strong>Effet ciseaux (${fmtDec(diff)} €/kL) :</strong> revoir la formule de prix du contrat laitier et mobiliser une ligne tampon.` });
    }
    alerts.push({ cls: 'warn', txt: `<strong>Tourteau de soja (462 €/t, ${sjStats.pct}e percentile) :</strong> autonomie méteils (-${fmtDec(calc.sojaEviteT)} t/an), acheter les compléments sur repli.` });

    const mens10 = Math.round((calc.volKL * 10) / 12);
    const alimKl = fmtDec(calc.chargesAlim / calc.volKL, 1);
    tbl = `<table><thead><tr><th>Poste Bocage</th><th>Repère actuel</th><th>Action concrète</th></tr></thead><tbody>
      <tr><td><strong>Lait livré (${Math.round(calc.volKL)} kL)</strong></td><td class="num">${px} €/kL vs PM ${fmtDec(pm)} € (+/- 10 € = ${fmtEur(mens10)}/mois)</td><td>Contrat pluriannuel indexé coût de production + prime bas-carbone</td></tr>
      <tr><td><strong>Ration achetée et soja</strong></td><td class="num">${alimKl} €/kL (${fmtDec(calc.sojaRestantT)} t soja restantes)</td><td>Substitution par méteils (-${fmtDec(calc.sojaEviteT)} t/an), achats sur repli</td></tr>
      <tr><td><strong>Fourrages et chargement</strong></td><td class="num">${fmtDec(calc.nitCheck.chargementUgbSfp, 2)} UGB/ha SFP (${Math.round(calc.nitCheck.nOrgHaSau)} kg N/ha)</td><td>${calc.mrcActif ? 'Assurance prairies MRC active + ' : ''}${calc.haiesKm} km de haies valorisés</td></tr>
    </tbody></table>`;
  }

  const ovAlerts = [...alerts];
  if (cf && cf.picBfr > 0) {
    ovAlerts.push({ cls: 'warn', txt: `<strong>Creux de trésorerie en ${cf.minMonth} (${fmtEur(cf.minBal)}) :</strong> prévoir une ligne campagne d'environ ${fmtEur(cf.picBfr)} avant l'acompte PAC d'octobre.` });
  } else if (cf) {
    ovAlerts.push({ cls: 'ok', txt: `<strong>Trésorerie positive toute l'année :</strong> point bas à ${fmtEur(cf.minBal)} en ${cf.minMonth}, aucun découvert court terme prévu.` });
  }

  document.getElementById('radar-alerts').innerHTML = alerts.map(a => noticeHtml(a.cls, a.txt)).join('');
  document.getElementById('ov-alerts').innerHTML = ovAlerts.map(a => noticeHtml(a.cls, a.txt)).join('');
  document.getElementById('paliers-tbl').innerHTML = tbl;
}

/* ---------- STRESS-TESTS, FINANCEMENT VERT & DEP 2026 ---------- */
function renderStress(calc, s0) {
  const live = {
    dPrix: STATE.stressPrix / 100, dRdt: STATE.stressRdt / 100, dIntr: STATE.stressIntr / 100,
    fourrage: (calc.type === 'bocage' && STATE.stressRdt < 0) ? Math.round(Math.abs(STATE.stressRdt) * 2000) : 0
  };
  const r0L = evalStress(s0, 0, live), rUL = evalStress(calc, STATE.radarCouv, live);
  const gain = rUL.disp - r0L.disp;
  const cls = rUL.statut === 'green' ? 'ok' : (rUL.statut === 'orange' ? 'warn' : 'danger');
  const mrcTxt = rUL.indemnMrc > 0 ? ` Indemnisation assurance MRC incluse : <strong>+${fmtEur(rUL.indemnMrc)}</strong>.` : '';
  const reco = rUL.dscr < 1.0
    ? `Ligne tampon à prévoir : <strong>${fmtEur(Math.max(5000, Math.ceil(-rUL.disp / 5000) * 5000))}</strong> (${fmtSigned(gain)} de trésorerie préservée par rapport à S0).`
    : `Annuités (${fmtEur(calc.annuitesNettes)}) et prélèvements (${fmtEur(calc.prelevements)}) couverts, avec <strong>${fmtSigned(gain)}</strong> préservés par rapport à S0.`;

  document.getElementById('stress-banner').innerHTML = noticeHtml(cls, `<strong>DSCR actif : ${fmtDscr(rUL)}</strong> (EBE ${fmtEur(rUL.ebe)}, disponible ${fmtSigned(rUL.disp)}). ${reco}${mrcTxt}`);

  const fin = computeGreenFinancing(calc, s0);
  const finStrip = document.getElementById('fin-strip');
  if (finStrip) {
    finStrip.innerHTML = `
      <div class="fin-box">
        <span>Économie prêt vert (-0,60 pt)</span>
        <strong class="${fin.bonif5y > 0 ? 'ok' : ''}">${fin.bonif5y > 0 ? fmtEur(fin.bonif5y) + ' sur 5 ans' : 'Non activé'}</strong>
        <small>${calc.econDiffere > 0 ? `Différé An 1-2 actif : +${fmtEur(calc.econDiffere)}/an` : `Réduit vos annuités de ${fmtEur(calc.econPretVert)}/an`}</small>
      </div>
      <div class="fin-box">
        <span>Assurance récolte MRC</span>
        <strong class="${calc.mrcActif ? 'ok' : 'warn'}">${calc.mrcActif ? `Net ${fmtEur(calc.mrcNet)} / an` : 'Non activée'}</strong>
        <small>${calc.mrcActif ? `Subvention 70 % déduite (brut ${fmtEur(calc.mrcPrimeBrute)})` : 'Activez-la dans le simulateur pour tester l\'effet en choc climat'}</small>
      </div>
      <div class="fin-box">
        <span>Ligne tampon en crise extrême</span>
        <strong class="${fin.ligneVerte === 0 ? 'ok' : 'warn'}">${fin.ligneVerte === 0 ? '0 € (autosuffisant)' : fmtEur(fin.ligneVerte)}</strong>
        <small>${fin.defaults === 0 ? '0 défaut sur les 4 scénarios de choc' : `${fin.defaults} scénario(s) sous 1,00×, calibré en avance`}</small>
      </div>
    `;
  }

  const chocs = getChocs(calc.type);
  let tbl = `<table><thead><tr><th>Scénario</th><th class="r">EBE S0</th><th class="r">DSCR S0</th><th class="r">EBE Simulation</th><th class="r">DSCR Simulation</th><th class="r">Écart disponible</th><th>Verdict</th></tr></thead><tbody>`;
  let bars = '';

  chocs.forEach(c => {
    const r0 = evalStress(s0, 0, c), rU = evalStress(calc, STATE.radarCouv, c);
    const diff = rU.disp - r0.disp;
    const isAct = c.id === STATE.chocPreset;
    const mrcTag = rU.indemnMrc > 0 ? ` <small style="color:var(--ok);font-weight:600;">(MRC +${Math.round(rU.indemnMrc / 1000)}k)</small>` : '';
    tbl += `<tr${isAct ? ' class="hl"' : ''}>
      <td><strong>${c.nom}</strong>${mrcTag}</td>
      <td class="r">${fmtEur(r0.ebe)}</td>
      <td class="r">${fmtDscrShort(r0)}</td>
      <td class="r"><strong>${fmtEur(rU.ebe)}</strong></td>
      <td class="r"><strong>${fmtDscr(rU)}</strong></td>
      <td class="r" style="color:${diff >= 0 ? 'var(--ok)' : 'var(--danger)'};font-weight:700;">${fmtSigned(diff)}</td>
      <td><span class="tag-txt ${rU.statut}">${icoForStatus(rU.statut)}${rU.label}</span></td>
    </tr>`;

    if (c.id !== 'base') {
      const w0 = Math.max(2, Math.min(100, (Math.max(0, r0.dscr) / 2.2) * 100));
      const wU = Math.max(2, Math.min(100, (Math.max(0, rU.dscr) / 2.2) * 100));
      const bCls = rU.statut === 'green' ? 'ok' : (rU.statut === 'orange' ? 'warn' : 'bad');
      bars += `<div class="dscr-item">
        <div class="dscr-top">
          <strong>${c.short}</strong>
          <span class="dscr-nums">S0 ${fmtDscrShort(r0)} → <b class="${bCls}">${fmtDscrShort(rU)} (${rU.label})</b></span>
        </div>
        <div class="dscr-bars">
          <div class="d-track"><div class="d-fill s0" style="width:${w0.toFixed(1)}%"></div></div>
          <div class="d-track"><div class="d-fill ${rU.statut}" style="width:${wU.toFixed(1)}%"></div></div>
          <div class="d-ref" style="left:${((1.0 / 2.2) * 100).toFixed(1)}%" data-t="1,0×"></div>
          <div class="d-ref" style="left:${((1.25 / 2.2) * 100).toFixed(1)}%" data-t="1,25×"></div>
        </div>
      </div>`;
    }
  });
  tbl += `</tbody></table>`;
  document.getElementById('stress-tbl').innerHTML = tbl;
  document.getElementById('ov-dscr').innerHTML = bars;

  // DEP 2026 & Profil Fiscal (Établi / Jeune Agriculteur NDI / HVE-Bio)
  const d = calc.dep;
  const fb = calcFiscalBonus(calc.resultatCourantEst, calc.assoc);
  const depMeta = document.getElementById('dep-meta');
  const depStrip = document.getElementById('dep-strip');
  const depNote = document.getElementById('dep-note');

  if (STATE.fiscMode === 'ja') {
    if (depMeta) depMeta.textContent = `Installation Normandie (< 5 ans) et abattement fiscal art. 73 B (${calc.assoc} associé${calc.assoc > 1 ? 's' : ''})`;
    if (depStrip) {
      depStrip.innerHTML = `
        <div class="fin-box">
          <span>Dotation NDI Normandie</span>
          <strong class="ok">${fmtEur(fb.ndiBase)}</strong>
          <small>Jusqu'à ${fmtEur(fb.ndiIchn)} en zone défavorisée ICHN</small>
        </div>
        <div class="fin-box">
          <span>Abattement bénéfice JA</span>
          <strong class="ok">${fmtEur(fb.abattJaTotal)}</strong>
          <small>75 % jusqu'à 50 700 € puis 30 % jusqu'à 67 600 €</small>
        </div>
        <div class="fin-box">
          <span>Économie IR estimée (an 2-5)</span>
          <strong class="ok">${fmtEur(fb.econIrJa)} / an</strong>
          <small>Plus exonération MSA dégressive 5 ans (65 % à 15 %)</small>
        </div>
      `;
    }
    if (depNote) {
      depNote.innerHTML = noticeHtml('ok', `<strong>Cumul installation Normandie :</strong> un Jeune Agriculteur accède aussi à la Priorité 2 NAI Normandie (40 % de subvention sur le matériel jusqu'à 150 000 € HT) et à un abattement de 100 % l'année d'inscription de la NDI.`);
    }
  } else if (STATE.fiscMode === 'cert') {
    if (depMeta) depMeta.textContent = `Transparence GAEC appliquée (${calc.assoc} associé${calc.assoc > 1 ? 's' : ''}, max 4)`;
    if (depStrip) {
      depStrip.innerHTML = `
        <div class="fin-box">
          <span>Crédit d'impôt HVE (niveau 3)</span>
          <strong class="ok">${fmtEur(fb.ciHve)}</strong>
          <small>2 500 € par associé, versé une seule fois (prorogé 2026)</small>
        </div>
        <div class="fin-box">
          <span>Crédit d'impôt Bio (annuel)</span>
          <strong class="ok">${fmtEur(fb.ciBio)} / an</strong>
          <small>4 500 € par associé si >= 40 % recettes bio (jusqu'en 2028)</small>
        </div>
        <div class="fin-box">
          <span>Plafond cumul aides Bio/HVE</span>
          <strong>${fmtEur(fb.plafondCumulBio)} / an</strong>
          <small>Plafond légal 5 000 €/an par associé (CAB + crédits)</small>
        </div>
      `;
    }
    if (depNote) {
      depNote.innerHTML = noticeHtml('info', `<strong>Règle fiscale :</strong> ces crédits d'impôt s'imputent directement sur l'impôt sur le revenu (ou sont remboursés en cas d'excédent) et se déclarent sur les formulaires 2069-RCI-SD et 2079-BIO-SD.`);
    }
  } else {
    if (depMeta) depMeta.textContent = `Transparence ${calc.assoc} associé${calc.assoc > 1 ? 's' : ''} (encours max ${fmtEur(d.plafondCumule)})`;
    if (depStrip) {
      depStrip.innerHTML = `
        <div class="fin-box">
          <span>Plafond annuel DEP</span>
          <strong class="ok">${fmtEur(d.plafond)}</strong>
          <small>Sur résultat estimé de ${fmtEur(calc.resultatCourantEst)}</small>
        </div>
        <div class="fin-box">
          <span>Épargne à placer (50 %)</span>
          <strong>${fmtEur(d.epargneMin)}</strong>
          <small>Compte dédié ou stocks dans les 6 mois</small>
        </div>
        <div class="fin-box">
          <span>Économie IR + MSA estimée</span>
          <strong class="ok">${fmtEur(d.econFiscSoc)}</strong>
          <small>Plus ${fmtEur(d.bonusAlea)} d'exonération (30 %) si reprise sur aléa</small>
        </div>
      `;
    }
    if (depNote) {
      depNote.innerHTML = noticeHtml('info', `<strong>Matelas anti-crise :</strong> constituer une épargne de précaution pendant les années favorables permet d'absorber un choc de trésorerie sans recourir au découvert, avec réintégration sous 10 ans.`);
    }
  }
}

/* ---------- INVESTISSEMENT, SENSIBILITÉ DIRECTE & CALENDRIER ---------- */
function renderInvestmentAndSensitivity(calc) {
  const inv = calc.invLoan;
  const vM = document.getElementById('v-inv-montant');
  const vT = document.getElementById('v-inv-taux');
  const lcDiff = document.getElementById('lc-inv-diff');
  if (vM) vM.textContent = fmtEur(STATE.invest.amount);
  if (vT) vT.textContent = `${fmtDec(STATE.invest.rate, 1)} %`;
  if (lcDiff) lcDiff.classList.toggle('is-on', STATE.invest.differe);

  const invStrip = document.getElementById('inv-strip');
  const invNote = document.getElementById('inv-note');
  const schedDetails = document.getElementById('inv-sched-details');
  const schedTbl = document.getElementById('inv-sched-tbl');
  const cap = calcBorrowingCapacity(calc);
  if (invStrip) {
    if (inv.amount <= 0) {
      const capSub = (inv.sharePct < 100 || inv.subvPct > 0)
        ? `Soit jusqu'à ${fmtEur(cap.invMaxHT)} HT matériel (part ${inv.sharePct} %, aide ${inv.subvPct} %)`
        : `Sur ${cap.years} ans à ${fmtDec(cap.rateAct, 1)} % (${cap.bindingRule})`;
      invStrip.innerHTML = `
        <div class="fin-box"><span>Capacité d'emprunt bancable</span><strong class="${cap.capMaxEmprunt > 0 ? 'ok' : 'warn'}">${fmtEur(cap.capMaxEmprunt)}</strong><small>${capSub}</small></div>
        <div class="fin-box"><span>Marge d'annuité disponible</span><strong>+${fmtEur(cap.annMarge)} / an</strong><small>Déplacez le curseur pour tester un projet (semoir, bâtiment)</small></div>
        <div class="fin-box"><span>Endettement actuel</span><strong class="${calc.tauxEndettement < 50 ? 'ok' : (calc.tauxEndettement <= 65 ? 'warn' : 'neg')}">${fmtDec(calc.tauxEndettement, 1)} %</strong><small>Annuités ${fmtEur(calc.annuitesNettes)} / an, DSCR ${fmtDec(calc.dscr, 2)}×</small></div>
      `;
      if (invNote) invNote.innerHTML = '';
      if (schedDetails) schedDetails.style.display = 'none';
    } else {
      const debtCls = calc.tauxEndettement < 50 ? 'ok' : (calc.tauxEndettement <= 65 ? 'warn' : 'neg');
      const unitTxt = calc.type === 'plaine' ? `${fmtEur(inv.annActive / calc.sau)}/ha` : `${fmtDec(inv.annActive / calc.volKL, 1)} €/kL`;
      const shareTag = inv.sharePct < 100 ? `Quote-part ${inv.sharePct} % (${fmtEur(inv.myShareHT)} HT) | ` : '';
      const diffTxt = inv.differe
        ? `${shareTag}An 1-2 intérêts seuls (${fmtEur(inv.annAn12)}), puis ${fmtEur(inv.annApresDiff)}/an`
        : `${shareTag}${unitTxt} sur ${inv.years} ans (${fmtEur(inv.borrowed)} empruntés à ${fmtDec(inv.rateAct, 1)} %)`;
      invStrip.innerHTML = `
        <div class="fin-box"><span>Nouvelle annuité intégrée</span><strong>+${fmtEur(inv.annActive)} / an</strong><small>${diffTxt}</small></div>
        <div class="fin-box"><span>Subvention + Prêt Vert</span><strong class="ok">${fmtEur(inv.subvAmt + inv.econPretVertTotal)}</strong><small>${inv.subvAmt > 0 ? `Subv. ${fmtEur(inv.subvAmt)} (${inv.subvPct} %) + Prêt Vert ${fmtEur(inv.econPretVertTotal)}` : `Économie Prêt Vert ${fmtEur(inv.econPretVertTotal)} sur ${inv.years} ans`}</small></div>
        <div class="fin-box"><span>Endettement après projet</span><strong class="${debtCls}">${fmtDec(calc.tauxEndettement, 1)} %</strong><small>DSCR ${fmtDec(calc.dscr, 2)}× | Cap. max emprunt ${fmtEur(cap.capMaxEmprunt)}</small></div>
      `;
      if (invNote) {
        invNote.innerHTML = inv.subvAmt > 0
          ? noticeHtml('warn', `<strong>Préfinancement à anticiper :</strong> les aides NAI Normandie / FranceAgriMer (${fmtEur(inv.subvAmt)}) sont versées après facture acquittée. Prévoir un crédit relais court terme et déposer la demande avant toute signature de devis.`)
          : '';
      }
      if (schedDetails && schedTbl && inv.schedule && inv.schedule.length) {
        schedDetails.style.display = 'block';
        const totPay = inv.borrowed + inv.coutInteretsActive;
        schedTbl.innerHTML = `
          <table>
            <thead><tr><th>Année</th><th class="r">Capital début</th><th class="r">Intérêts (${fmtDec(inv.rateAct, 1)} %)</th><th class="r">Capital remb.</th><th class="r">Annuité</th><th class="r">Restant dû</th></tr></thead>
            <tbody>
              ${inv.schedule.map(r => `<tr>
                <td><strong>An ${r.year}</strong>${inv.differe && r.year <= 2 ? ' (différé)' : ''}</td>
                <td class="r">${fmtEur(r.startBal)}</td>
                <td class="r">${fmtEur(r.interest)}</td>
                <td class="r">${fmtEur(r.principal)}</td>
                <td class="r"><strong>${fmtEur(r.payment)}</strong></td>
                <td class="r">${fmtEur(r.endBal)}</td>
              </tr>`).join('')}
              <tr class="hl">
                <td>Total (${inv.years} ans)</td>
                <td class="r">-</td>
                <td class="r">${fmtEur(inv.coutInteretsActive)}</td>
                <td class="r">${fmtEur(inv.borrowed)}</td>
                <td class="r">${fmtEur(totPay)}</td>
                <td class="r">0 €</td>
              </tr>
            </tbody>
          </table>
        `;
      }
    }
  }

  const sensEl = document.getElementById('sens-grid');
  if (sensEl) {
    const boxes = calc.type === 'plaine' ? [
      { k: 'Blé tendre +/- 10 €/t', v: Math.round(calc.tBle * 10), s: `Sur ${Math.round(calc.tBle)} t récoltées` },
      { k: 'Colza +/- 25 €/t', v: Math.round(calc.tColza * 25), s: `Sur ${Math.round(calc.tColza)} t récoltées` },
      { k: 'Ammonitrate +/- 100 €/t', v: Math.round(calc.nTotal * (100 / 335)), s: `Sur ${fmtInt(calc.nTotal)} kg N/an` },
      { k: 'Rendement global +/- 5 %', v: Math.round(calc.caVentes * 0.05), s: 'Impact direct sur l\'EBE' }
    ] : [
      { k: 'Lait +/- 10 €/1 000 L', v: Math.round(calc.volKL * 10), s: `Sur ${Math.round(calc.volKL)} kL livrés` },
      { k: 'Soja +/- 50 €/t', v: Math.round(calc.sojaRestantT * 50), s: `Sur ${fmtDec(calc.sojaRestantT)} t restantes` },
      { k: 'Ammonitrate +/- 100 €/t', v: Math.round(calc.nRestantKg * (100 / 335)), s: `Sur ${fmtInt(calc.nRestantKg)} kg N/an` },
      { k: 'Volume lait +/- 5 %', v: Math.round(calc.caLait * 0.05), s: 'Impact direct sur l\'EBE' }
    ];
    sensEl.innerHTML = boxes.map(b => `
      <div class="fin-box">
        <span>${b.k}</span>
        <strong>+/- ${fmtEur(b.v)}</strong>
        <small>${b.s}</small>
      </div>
    `).join('');
  }

  const calEl = document.getElementById('cal-tbl');
  if (calEl) {
    const rows = calc.type === 'plaine' ? [
      ['Janvier - Mars', 'Clôture comptable et versement DEP (sous 6 mois)'],
      ['Février - Avril', 'Avances intrants et souscription assurance MRC'],
      ['15 mai', 'Déclaration TelePAC (écorégime et légumineuses)'],
      ['Juin - Juillet', 'Point bas trésorerie (ligne campagne) et moisson'],
      ['16 oct. et Déc.', 'Acompte PAC 70 % puis solde PAC 30 %, PSE et LBC']
    ] : [
      ['Janvier - Mars', 'Clôture comptable et versement DEP (GAEC x' + calc.assoc + ')'],
      ['Février - Avril', 'Semis méteils protéiques et assurance prairies MRC'],
      ['15 mai', 'Déclaration TelePAC (herbe, méteils, linéaires haies)'],
      ['Juillet - Août', 'Suivi stocks fourragers et couverture aliments'],
      ['16 oct. et Déc.', 'Acompte PAC 70 % puis solde PAC 30 %, PSE Bocage et LBC']
    ];
    calEl.innerHTML = `<table><thead><tr><th>Période</th><th>Démarche clé</th></tr></thead><tbody>${rows.map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td></tr>`).join('')}</tbody></table>`;
  }
}

/* ---------- PASSEPORT BANQUE A4 (2 PAGES) ---------- */
function renderPassportCashSvg(cf, cf0) {
  const all = [...cf.rows.map(r => r.bal), ...cf0.rows.map(r => r.bal), 0];
  const maxV = Math.max(...all, 25000) * 1.15;
  const minV = Math.min(...all, -10000) * 1.18;
  const W = 720, H = 138, pL = 48, pR = 16, pT = 14, pB = 24;
  const pW = W - pL - pR, pH = H - pT - pB;
  const xS = i => pL + (i / 11) * pW;
  const yS = v => pT + ((maxV - v) / (maxV - minV)) * pH;
  const y0 = yS(0);
  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Courbe mensuelle du solde de trésorerie">`;
  if (minV < 0) svg += `<rect x="${pL}" y="${y0.toFixed(1)}" width="${pW}" height="${Math.max(0, pT + pH - y0).toFixed(1)}" fill="#FCECEC" opacity="0.7"/>`;
  svg += `<line x1="${pL}" y1="${y0.toFixed(1)}" x2="${W - pR}" y2="${y0.toFixed(1)}" stroke="#9B1C1C" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  svg += `<text x="${pL - 6}" y="${(y0 + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" font-family="Source Sans 3, sans-serif" fill="#9B1C1C">0 €</text>`;
  const p0 = cf0.rows.map((r, i) => `${xS(i).toFixed(1)},${yS(r.bal).toFixed(1)}`).join(' L');
  const p1 = cf.rows.map((r, i) => `${xS(i).toFixed(1)},${yS(r.bal).toFixed(1)}`).join(' L');
  svg += `<path d="M${p0}" fill="none" stroke="#8E99A2" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  svg += `<path d="M${p1}" fill="none" stroke="#10253A" stroke-width="2.2" stroke-linejoin="round"/>`;
  cf.rows.forEach((r, i) => {
    const cx = xS(i), cy = yS(r.bal);
    svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3" fill="#FFFFFF" stroke="${r.bal < 0 ? '#9B1C1C' : '#0F5132'}" stroke-width="1.8"/>`;
    svg += `<text x="${cx.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="9.5" font-weight="600" font-family="Source Sans 3, sans-serif" fill="#374147">${r.m}</text>`;
  });
  svg += `</svg>`;
  return svg;
}

function renderPassport(calc, s0, sc, cf) {
  const cf0 = computeMonthlyCashflow(s0, 0, STATE.startCash);
  const prof = STATE.farmProfiles[STATE.farm];
  const fin = computeGreenFinancing(calc, s0);
  const chocs = getChocs(calc.type);
  const sRows = chocs.map(c => {
    const r0 = evalStress(s0, 0, c), rU = evalStress(calc, STATE.radarCouv, c);
    return `<tr><td><strong>${c.nom}</strong></td><td class="r">${fmtEur(r0.ebe)}</td><td class="r">${fmtDscrShort(r0)}</td><td class="r"><strong>${fmtEur(rU.ebe)}</strong></td><td class="r"><strong>${fmtDscr(rU)}</strong></td><td><span class="tag-txt ${rU.statut}">${icoForStatus(rU.statut)}${rU.label}</span></td></tr>`;
  }).join('');

  const aRows = calc.aidesDetail.filter(a => a.val > 0).map(a =>
    `<tr><td>${escHtml(a.nom)}</td><td>${escHtml(a.tag)}</td><td class="r"><strong>${fmtEur(a.val)}</strong></td></tr>`
  ).join('');

  const dateStr = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  const horLabel = STATE.phase === 'an1_3' ? 'Années 1-3 (phase de transition)' : 'Années 4 et suivantes (régime stabilisé)';
  const descSys = calc.type === 'plaine' ? `${calc.sau} ha grandes cultures, ${calc.assoc} associé${calc.assoc > 1 ? 's' : ''}` : `${calc.sau} ha, ${Math.round(calc.volKL)} kL lait, ${calc.haiesKm} km haies, ${calc.assoc} associés`;
  const vCls = sc.tier === 'ok' ? '' : (sc.tier === 'warn' ? 'warn' : 'danger');
  const vText = fin.defaults === 0
    ? 'Profil bancable sur l\'ensemble des scénarios de choc, éligible à un Prêt Transition Vert bonifié.'
    : `Profil en transition : prévoir une ligne tampon de ${fmtEur(fin.ligneVerte)} pour couvrir les chocs extrêmes.`;

  const safeNom = escHtml(prof.nom);
  const safeCom = escHtml(prof.commune);
  const provTxt = STATE.isCustomized ? 'Paramètres saisis par l\'exploitant' : 'Cas type Calvados';

  document.getElementById('pp-sheet').innerHTML = `
    <div class="pp-head">
      <img src="assets/logo_terrarisk_officiel.png" alt="TerraRisk" />
      <div class="pp-title">
        <h2>DOSSIER DE SYNTHÈSE BANCAIRE</h2>
        <p><strong>${safeNom}</strong> (${safeCom}) - ${descSys}</p>
        <p>Horizon : ${horLabel} | Édité le ${dateStr} | ${provTxt}</p>
      </div>
    </div>

    <div class="pp-verdict ${vCls}">
      <div class="pp-verdict-left">
        ${icoForStatus(sc.tier)}
        <div>
          <strong>Score de résilience ${sc.total}/100 (${sc.verdictShort})</strong>
          <span>${vText}</span>
        </div>
      </div>
      <div class="pp-verdict-scores">
        <span>Marge <b>${sc.scoreMarge}/40</b></span>
        <span>DSCR <b>${sc.scoreStress}/35</b></span>
        <span>CO₂ <b>${sc.scoreImpact}/25</b></span>
      </div>
    </div>

    <div class="kpi-strip" style="margin-bottom:16px;">
      <div class="kpi-cell"><div class="kpi-k">EBE annuel</div><div class="kpi-v num">${fmtEur(calc.ebe)}</div><div class="kpi-s">S0 : ${fmtEur(s0.ebe)}</div></div>
      <div class="kpi-cell"><div class="kpi-k">Marge de sécurité</div><div class="kpi-v ${calc.margeSecurite >= 0 ? 'ok' : 'neg'} num">${fmtSigned(calc.margeSecurite)}</div><div class="kpi-s">Après annuités et prélèvements</div></div>
      <div class="kpi-cell"><div class="kpi-k">Point mort</div><div class="kpi-v num">${fmtDec(calc.pmApres)} ${calc.unitePM}</div><div class="kpi-s">S0 : ${fmtDec(s0.pmApres)}</div></div>
      <div class="kpi-cell"><div class="kpi-k">Annuités sur EBE</div><div class="kpi-v num">${fmtDec(calc.tauxEndettement, 1)} %</div><div class="kpi-s">DSCR base ${fmtDec(calc.dscr, 2)}×</div></div>
    </div>

    <div class="pp-sec">
      <h3>1. Compte de résultat et capacité de remboursement</h3>
      <div class="tbl-wrap"><table>
        <thead><tr><th>Poste comptable</th><th class="r">Référence S0</th><th class="r">Simulation</th><th class="r">Écart</th></tr></thead>
        <tbody>
          <tr><td>Produit des ventes agricoles</td><td class="r">${fmtEur(s0.caVentes)}</td><td class="r">${fmtEur(calc.caVentes)}</td><td class="r">${fmtSigned(calc.caVentes - s0.caVentes)}</td></tr>
          <tr><td>Aides PAC socle (DPB + redistributif)</td><td class="r">${fmtEur(s0.aidesSocle)}</td><td class="r">${fmtEur(calc.aidesSocle)}</td><td class="r">${fmtSigned(calc.aidesSocle - s0.aidesSocle)}</td></tr>
          <tr><td>Aides environnementales et primes arbitrées</td><td class="r">${fmtEur(s0.aidesEnv)}</td><td class="r">${fmtEur(calc.aidesEnv)}</td><td class="r">${fmtSigned(calc.aidesEnv - s0.aidesEnv)}</td></tr>
          <tr><td>Charges opérationnelles et structure (hors amort.)</td><td class="r">-${fmtEur(s0.chargesOp + s0.chargesStrCash)}</td><td class="r">-${fmtEur(calc.chargesOp + calc.chargesStrCash)}</td><td class="r">${fmtSigned((s0.chargesOp + s0.chargesStrCash) - (calc.chargesOp + calc.chargesStrCash))}</td></tr>
          <tr class="row-sub"><td>Excédent Brut d'Exploitation (EBE)</td><td class="r">${fmtEur(s0.ebe)}</td><td class="r">${fmtEur(calc.ebe)}</td><td class="r">${fmtSigned(calc.ebe - s0.ebe)}</td></tr>
          <tr><td>Annuités bancaires MLT nettes</td><td class="r">-${fmtEur(s0.annuitesNettes)}</td><td class="r">-${fmtEur(calc.annuitesNettes)}</td><td class="r">${fmtSigned(s0.annuitesNettes - calc.annuitesNettes)}</td></tr>
          <tr><td>Prélèvements privés exploitant(s)</td><td class="r">-${fmtEur(s0.prelevements)}</td><td class="r">-${fmtEur(calc.prelevements)}</td><td class="r">0 €</td></tr>
          <tr class="hl"><td>Marge de sécurité (trésorerie disponible)</td><td class="r">${fmtSigned(s0.margeSecurite)}</td><td class="r">${fmtSigned(calc.margeSecurite)}</td><td class="r">${fmtSigned(calc.margeSecurite - s0.margeSecurite)}</td></tr>
        </tbody>
      </table></div>
    </div>

    <div class="pp-sec">
      <h3>2. Aides arbitrées et vérifications anti-double-comptage</h3>
      <div class="tbl-wrap"><table><thead><tr><th>Dispositif</th><th>Catégorie</th><th class="r">Montant annuel</th></tr></thead><tbody>${aRows}<tr class="hl"><td colspan="2">Total aides intégrées (socle + transition)</td><td class="r">${fmtEur(calc.aidesTotal)}</td></tr></tbody></table></div>
      ${calc.arbitrages.length ? `<div class="notice-stack" style="margin-top:10px;">${calc.arbitrages.map(t => noticeHtml('info', t)).join('')}</div>` : ''}
    </div>

    <div class="page-break"></div>

    <div class="pp-sec" style="margin-top:0;">
      <h3>3. Stress-tests bancaires (DSCR = (EBE - Prélèvements) / Annuités)</h3>
      <div class="tbl-wrap"><table><thead><tr><th>Scénario</th><th class="r">EBE S0</th><th class="r">DSCR S0</th><th class="r">EBE Simulation</th><th class="r">DSCR Simulation</th><th>Verdict</th></tr></thead><tbody>${sRows}</tbody></table></div>
    </div>

    <div class="pp-sec">
      <h3>4. Trésorerie 12 mois, financement vert et protections</h3>
      <div class="fin-strip" style="margin-bottom:0;">
        <div class="fin-box"><span>Creux BFR (${cf.minMonth})</span><strong>${fmtEur(cf.minBal)}</strong><small>Crédit campagne estimé : ${fmtEur(cf.picBfr)}</small></div>
        <div class="fin-box"><span>Prêt vert (-0,60 pt)</span><strong class="ok">${fmtEur(fin.bonif5y + calc.invLoan.econPretVertTotal)}</strong><small>${calc.invLoan.amount > 0 ? `Projet ${fmtEur(calc.invLoan.myShareHT)}${calc.invLoan.sharePct < 100 ? ` (${calc.invLoan.sharePct} %)` : ''} sur ${calc.invLoan.years} ans` : (calc.mrcActif ? `MRC active (net ${fmtEur(calc.mrcNet)}/an)` : 'MRC non activée')}</small></div>
        <div class="fin-box"><span>Plafond DEP annuel</span><strong>${fmtEur(calc.dep.plafond)}</strong><small>Économie fiscale/MSA est. ${fmtEur(calc.dep.econFiscSoc)}</small></div>
      </div>
      <div class="pp-chart">${renderPassportCashSvg(cf, cf0)}</div>
    </div>

    <div class="pp-sec">
      <h3>5. Bilan environnemental et conformité réglementaire</h3>
      <p style="font-size:0.88rem;color:var(--ink-2);margin:0;">
        Carbone évité ou stocké : <strong>${fmtDec(calc.co2Total)} tCO₂eq/an</strong>.
        ${calc.type === 'plaine'
          ? `Réduction d'azote minéral de <strong>-${Math.round(calc.nBaissePct)} %</strong> et baisse d'IFT de <strong>-${Math.round(calc.iftBaissePct)} %</strong>, avec ${Math.round(calc.couvertsHa)} ha de couverts. Score Écorégime voie Pratiques : <strong>${calc.ecoCheck.pts} pts / 5</strong>.`
          : `Substitution de <strong>-${fmtDec(calc.sojaEviteT)} t de soja/an</strong>, baisse d'azote de <strong>-${Math.round(calc.nBaissePct)} %</strong> et entretien de <strong>${calc.haiesKm} km de haies</strong>. Chargement <strong>${fmtDec(calc.nitCheck.chargementUgbSfp, 2)} UGB/ha SFP</strong>, pression organique <strong>${Math.round(calc.nitCheck.nOrgHaSau)} kg N/ha SAU</strong> (plafond Nitrates 170).`}
      </p>
    </div>

    <div class="pp-legal">
      Document analytique d'aide à la décision édité localement à la demande exclusive de l'exploitant. Hors activité réglementée de conseil financier ou de courtage. Détail des formules disponible sur la page Méthodologie et Calculs de TerraRisk.
    </div>
  `;
}

/* ---------- ORCHESTRATEUR PRINCIPAL ---------- */
function recalcAll() {
  const calc = STATE.farm === 'plaine' ? calcPlaine(readPlaineInputs(), STATE.phase) : calcBocage(readBocageInputs(), STATE.phase);
  const s0 = getS0Calc(calc);
  const sc = computeScore(calc, STATE.radarCouv);
  const cf = renderCashflowChart(calc, s0);

  STATE.lastCalc = calc;
  STATE.lastScore = sc;

  updateProvenanceBar();
  const prof = STATE.farmProfiles[STATE.farm];
  document.getElementById('top-farm').textContent = `${prof.nom} (${calc.sau} ha)`;

  // Sidebar score
  document.getElementById('sb-score').textContent = `${sc.total} / 100`;
  const vEl = document.getElementById('sb-verdict');
  vEl.className = `sb-verdict ${sc.tier}`;
  vEl.innerHTML = `${icoForStatus(sc.tier)}<span>${sc.verdictShort}</span>`;
  document.getElementById('ss-marge').textContent = `${sc.scoreMarge}/40`;
  document.getElementById('ss-stress').textContent = `${sc.scoreStress}/35`;
  document.getElementById('ss-impact').textContent = `${sc.scoreImpact}/25`;

  const arbCnt = document.getElementById('nav-arb-count');
  arbCnt.textContent = calc.arbitrages.length;
  arbCnt.style.display = calc.arbitrages.length ? 'inline-block' : 'none';

  // Overview 4 KPIs
  document.getElementById('ov-ebe').textContent = fmtEur(calc.ebe);
  document.getElementById('ov-ebe-sub').textContent = `${fmtEur(calc.ebe / calc.sau)} / ha (S0 : ${fmtEur(s0.ebe)})`;

  const msEl = document.getElementById('ov-marge-sec');
  msEl.textContent = fmtSigned(calc.margeSecurite);
  msEl.className = `kpi-v num ${calc.margeSecurite >= 10000 ? 'ok' : (calc.margeSecurite >= 0 ? 'warn' : 'neg')}`;
  document.getElementById('ov-marge-sec-sub').textContent = `Après ${fmtEur(calc.annuitesNettes)} d'annuités et ${fmtEur(calc.prelevements)} privés`;

  document.getElementById('ov-pm-lbl').textContent = calc.type === 'plaine' ? 'Point mort blé' : 'Point mort lait';
  document.getElementById('ov-pm').textContent = `${fmtDec(calc.pmApres)} ${calc.unitePM}`;
  const dPm = calc.pmApres - s0.pmApres;
  document.getElementById('ov-pm-sub').textContent = `${dPm <= 0 ? '' : '+'}${fmtDec(dPm)} vs S0 (${fmtDec(s0.pmApres)})`;

  const debtEl = document.getElementById('ov-debt');
  debtEl.textContent = `${fmtDec(calc.tauxEndettement, 1)} %`;
  debtEl.className = `kpi-v num ${calc.tauxEndettement < 50 ? 'ok' : (calc.tauxEndettement <= 65 ? 'warn' : 'neg')}`;
  document.getElementById('ov-debt-sub').textContent = `DSCR base ${fmtDec(calc.dscr, 2)}× (sain sous 50 %)`;

  // Overview meta row
  document.getElementById('ov-aides-env').textContent = fmtEur(calc.aidesEnv);
  document.getElementById('ov-co2').textContent = `${fmtDec(calc.co2Total)} tCO₂eq/an`;
  if (calc.type === 'plaine') {
    document.getElementById('ov-l2').textContent = `-${Math.round(calc.nBaissePct)} % azote`;
    document.getElementById('ov-l3').textContent = `-${Math.round(calc.iftBaissePct)} % phytos`;
  } else {
    document.getElementById('ov-l2').textContent = `-${fmtDec(calc.sojaEviteT)} t soja/an`;
    document.getElementById('ov-l3').textContent = `${calc.haiesKm} km de haies`;
  }
  const bs = document.getElementById('ov-bank-status');
  const fin = computeGreenFinancing(calc, s0);
  bs.className = `status-pill ${sc.tier}`;
  bs.innerHTML = `${icoForStatus(sc.tier)}<span>${fin.defaults === 0 ? `0 défaut sur 4 chocs (min ${fmtDec(fin.minDscr, 2)}×)` : `${fin.defaults} choc(s) sous 1,0×, tampon ${fmtEur(fin.ligneVerte)}`}</span>`;

  // Simulator summary bar
  document.getElementById('kpi-ebe').textContent = fmtEur(calc.ebe);
  const kmEl = document.getElementById('kpi-marge-sec');
  kmEl.textContent = fmtSigned(calc.margeSecurite);
  kmEl.className = `num ${calc.margeSecurite >= 0 ? 'ok' : 'neg'}`;
  document.getElementById('kpi-pm-lbl').textContent = calc.type === 'plaine' ? 'Point mort blé' : 'Point mort lait';
  document.getElementById('kpi-pm').textContent = `${fmtDec(calc.pmApres)} ${calc.unitePM}`;
  document.getElementById('kpi-dscr').textContent = `${fmtDec(calc.dscr, 2)}×`;

  // Slider value labels
  document.getElementById('v-f-associes').textContent = `${prof.associes} associé${prof.associes > 1 ? 's' : ''}`;
  document.getElementById('v-f-annuites').textContent = fmtEur(prof.annuites);
  const mensParAssoc = Math.round(prof.prelevements / (12 * Math.max(1, prof.associes)));
  document.getElementById('v-f-prelev').textContent = `${fmtEur(prof.prelevements)} (${fmtEur(mensParAssoc)}/mois/assoc.)`;
  document.getElementById('v-t-start').textContent = fmtEur(STATE.startCash);

  if (calc.type === 'plaine') {
    document.getElementById('v-p-sau').textContent = `${calc.sau} ha`;
    document.getElementById('v-p-leg').textContent = `${fmtDec(document.getElementById('p-leg').value)} %`;
    document.getElementById('v-p-azote').textContent = `-${document.getElementById('p-azote').value} %`;
    document.getElementById('v-p-ift').textContent = `-${document.getElementById('p-ift').value} %`;
    document.getElementById('v-p-rdt-ble').textContent = `${fmtDec(calc.rdtBleBase, 1)} t/ha`;
    document.getElementById('v-p-px-ble').textContent = `${Math.round(calc.pxBleBase)} €/t`;
    document.getElementById('v-p-px-n').textContent = `${fmtDec(calc.pxAzoteKg, 2)} €/kg N`;
    const eqP = document.getElementById('eq-p-n');
    if (eqP) eqP.textContent = `Ammonitrate 33,5 % ${Math.round(calc.pxAzoteKg * 335)} €/t | Sol. N39 ${Math.round(calc.pxAzoteKg * 300)} €/t (${Math.round(calc.pxAzoteKg * 390)} €/m³) | Urée 46 % ${Math.round(calc.pxAzoteKg * 460)} €/t`;
    ['eco', 'pse', 'filiere', 'lbc', 'mrc', 'pret', 'diff'].forEach(k => {
      const el = document.getElementById(`lc-p-${k}`);
      if (el) el.classList.toggle('is-on', document.getElementById(`p-${k}`).checked);
    });
  } else {
    document.getElementById('v-b-sau').textContent = `${calc.sau} ha`;
    document.getElementById('v-b-lait').textContent = `${fmtInt(calc.baseLaitKL * 1000)} L`;
    document.getElementById('v-b-haies').textContent = `${fmtDec(calc.haiesKm)} km`;
    document.getElementById('v-b-soja').textContent = `-${document.getElementById('b-soja').value} %`;
    document.getElementById('v-b-azote').textContent = `-${document.getElementById('b-azote').value} %`;
    document.getElementById('v-b-px-lait').textContent = `${Math.round(calc.pxLait)} €/1 000 L`;
    document.getElementById('v-b-px-soja').textContent = `${Math.round(calc.pxSoja)} €/t`;
    document.getElementById('v-b-px-n').textContent = `${fmtDec(calc.pxAzoteKg, 2)} €/kg N`;
    const eqB = document.getElementById('eq-b-n');
    if (eqB) eqB.textContent = `Ammonitrate 33,5 % ${Math.round(calc.pxAzoteKg * 335)} €/t | Sol. N39 ${Math.round(calc.pxAzoteKg * 300)} €/t (${Math.round(calc.pxAzoteKg * 390)} €/m³) | Urée 46 % ${Math.round(calc.pxAzoteKg * 460)} €/t`;
    ['eco', 'bonushaies', 'pse', 'filiere', 'lbc', 'mrc', 'pret', 'diff'].forEach(k => {
      const el = document.getElementById(`lc-b-${k}`);
      if (el) el.classList.toggle('is-on', document.getElementById(`b-${k}`).checked);
    });
    document.getElementById('lc-b-bonushaies').classList.toggle('is-overridden', calc.bonusOverridden);
  }

  // Arbitrage notices
  const arbHtml = calc.arbitrages.map(t => noticeHtml('info', t)).join('');
  document.getElementById('ov-arb').innerHTML = arbHtml;
  document.getElementById('sim-arb').innerHTML = arbHtml;

  const snapBar = document.getElementById('snap-bar');
  const btnSnap = document.getElementById('btn-snap');
  if (snapBar) {
    if (STATE.snapshot && STATE.snapshot.farm === calc.type) {
      const sp = STATE.snapshot;
      const dEbe = calc.ebe - sp.ebe;
      const dMs = calc.margeSecurite - sp.margeSecurite;
      const dPm = calc.pmApres - sp.pmApres;
      snapBar.innerHTML = noticeHtml(dMs >= 0 ? 'ok' : 'warn',
        `<strong>Écart par rapport à votre scénario épinglé (${escHtml(sp.label)}) :</strong> EBE <strong>${fmtSigned(dEbe)}</strong>, disponible <strong>${fmtSigned(dMs)}</strong>, point mort <strong>${dPm > 0 ? '+' : ''}${fmtDec(dPm)} ${calc.unitePM}</strong>.`);
      if (btnSnap) btnSnap.textContent = 'Effacer';
    } else {
      snapBar.innerHTML = '';
      if (btnSnap) btnSnap.textContent = 'Épingler';
    }
  }

  // Simulator P&L table (S0 vs Simulation)
  document.getElementById('sim-pnl-tbl').innerHTML = `
    <table>
      <thead><tr><th>Poste</th><th class="r">S0 Conv.</th><th class="r">Simulation</th><th class="r">Écart</th></tr></thead>
      <tbody>
        <tr><td>Ventes agricoles</td><td class="r">${fmtEur(s0.caVentes)}</td><td class="r">${fmtEur(calc.caVentes)}</td><td class="r">${fmtSigned(calc.caVentes - s0.caVentes)}</td></tr>
        <tr><td>PAC socle (DPB + redistributif)</td><td class="r">${fmtEur(s0.aidesSocle)}</td><td class="r">${fmtEur(calc.aidesSocle)}</td><td class="r">${fmtSigned(calc.aidesSocle - s0.aidesSocle)}</td></tr>
        <tr><td>Aides environnementales arbitrées</td><td class="r">${fmtEur(s0.aidesEnv)}</td><td class="r">${fmtEur(calc.aidesEnv)}</td><td class="r" style="color:var(--ok);font-weight:700;">${fmtSigned(calc.aidesEnv - s0.aidesEnv)}</td></tr>
        <tr><td>Charges opérationnelles${calc.mrcActif ? ' (dont MRC)' : ''}</td><td class="r">-${fmtEur(s0.chargesOp)}</td><td class="r">-${fmtEur(calc.chargesOp)}</td><td class="r">${fmtSigned(s0.chargesOp - calc.chargesOp)}</td></tr>
        <tr><td>Charges de structure décaissées</td><td class="r">-${fmtEur(s0.chargesStrCash)}</td><td class="r">-${fmtEur(calc.chargesStrCash)}</td><td class="r">${fmtSigned(s0.chargesStrCash - calc.chargesStrCash)}</td></tr>
        <tr class="row-sub"><td>Excédent Brut d'Exploitation (EBE)</td><td class="r">${fmtEur(s0.ebe)}</td><td class="r">${fmtEur(calc.ebe)}</td><td class="r">${fmtSigned(calc.ebe - s0.ebe)}</td></tr>
        <tr><td>Annuités MLT nettes</td><td class="r">-${fmtEur(s0.annuitesNettes)}</td><td class="r">-${fmtEur(calc.annuitesNettes)}</td><td class="r">${fmtSigned(s0.annuitesNettes - calc.annuitesNettes)}</td></tr>
        <tr><td>Prélèvements privés</td><td class="r">-${fmtEur(s0.prelevements)}</td><td class="r">-${fmtEur(calc.prelevements)}</td><td class="r">0 €</td></tr>
        <tr class="hl"><td>Marge de sécurité (Disponible)</td><td class="r">${fmtSigned(s0.margeSecurite)}</td><td class="r">${fmtSigned(calc.margeSecurite)}</td><td class="r">${fmtSigned(calc.margeSecurite - s0.margeSecurite)}</td></tr>
      </tbody>
    </table>
  `;

  // Simulator aids table
  document.getElementById('sim-aides-tbl').innerHTML = `
    <table>
      <thead><tr><th>Dispositif</th><th>Type</th><th class="r">Montant annuel</th><th class="r">Par ha</th></tr></thead>
      <tbody>
        ${calc.aidesDetail.map(a => `<tr><td><strong>${escHtml(a.nom)}</strong></td><td>${escHtml(a.tag)}</td><td class="r">${fmtEur(a.val)}</td><td class="r">${fmtEur(a.val / calc.sau)}</td></tr>`).join('')}
        <tr class="hl"><td colspan="2">Total aides (socle + transition arbitrée)</td><td class="r">${fmtEur(calc.aidesTotal)}</td><td class="r">${fmtEur(calc.aidesTotal / calc.sau)}</td></tr>
      </tbody>
    </table>
  `;

  // Unit economics breakdown (€/ha by crop in Plaine, €/1 000 L in Bocage)
  const unitTitle = document.getElementById('sim-unit-title');
  const unitMeta = document.getElementById('sim-unit-meta');
  const unitTbl = document.getElementById('sim-unit-tbl');
  if (unitTbl) {
    if (calc.type === 'plaine') {
      if (unitTitle) unitTitle.textContent = 'Marge brute par culture (€/ha)';
      if (unitMeta) unitMeta.textContent = 'Produit + aide couplée / prime filière - charges op.';
      const moyCa = calc.caVentes / calc.sau;
      const moyOp = (calc.chargesOp - calc.mrcNet) / calc.sau;
      const moyAideSpec = calc.cropDetails.reduce((s, c) => s + c.ha * c.aideSpecHa, 0) / calc.sau;
      const moyMb = moyCa + moyAideSpec - moyOp;
      unitTbl.innerHTML = `
        <table>
          <thead><tr><th>Culture</th><th class="r">Surface</th><th class="r">Rdt</th><th class="r">Produit</th><th class="r">Charges op.</th><th class="r">Marge brute</th></tr></thead>
          <tbody>
            ${calc.cropDetails.map(c => `<tr>
              <td><strong>${escHtml(c.nom)}</strong></td>
              <td class="r">${fmtDec(c.ha, 1)} ha</td>
              <td class="r">${fmtDec(c.rdtHa, 1)} t/ha</td>
              <td class="r">${fmtEur(c.caHa + c.aideSpecHa)}/ha</td>
              <td class="r">-${fmtEur(c.opHa)}/ha</td>
              <td class="r" style="color:var(--ok);font-weight:700;">${fmtEur(c.mbHa)}/ha</td>
            </tr>`).join('')}
            <tr class="hl">
              <td>Moyenne pondérée (${calc.sau} ha)</td>
              <td class="r">${calc.sau} ha</td>
              <td class="r">-</td>
              <td class="r">${fmtEur(moyCa + moyAideSpec)}/ha</td>
              <td class="r">-${fmtEur(moyOp)}/ha</td>
              <td class="r">${fmtEur(moyMb)}/ha</td>
            </tr>
          </tbody>
        </table>
      `;
    } else {
      if (unitTitle) unitTitle.textContent = 'Décomposition aux 1 000 litres (€/1 000 L)';
      if (unitMeta) unitMeta.textContent = `Volume livré ${Math.round(calc.volKL)} kL, repère atelier lait`;
      const k = v => `${fmtDec(v / calc.volKL, 1)} €`;
      const kSign = v => `${v >= 0 ? '+' : ''}${fmtDec(v / calc.volKL, 1)} €`;
      unitTbl.innerHTML = `
        <table>
          <thead><tr><th>Poste aux 1 000 L</th><th class="r">S0 Conv.</th><th class="r">Simulation</th></tr></thead>
          <tbody>
            <tr><td>Prix du lait payé</td><td class="r">${fmtDec(s0.pxLait, 1)} €</td><td class="r"><strong>${fmtDec(calc.pxLait, 1)} €</strong></td></tr>
            <tr><td>Autres ventes (viande et céréales)</td><td class="r">${fmtDec(s0.caAutres / s0.volKL, 1)} €</td><td class="r">${k(calc.caAutres)}</td></tr>
            <tr><td>Aides totales (PAC socle + env.)</td><td class="r">${fmtDec(s0.aidesTotal / s0.volKL, 1)} €</td><td class="r" style="color:var(--ok);font-weight:700;">${k(calc.aidesTotal)}</td></tr>
            <tr><td>Coût alimentaire acheté</td><td class="r">-${fmtDec(s0.chargesAlim / s0.volKL, 1)} €</td><td class="r">-${k(calc.chargesAlim)}</td></tr>
            <tr><td>Engrais et autres charges op.</td><td class="r">-${fmtDec((s0.chargesOp - s0.chargesAlim) / s0.volKL, 1)} €</td><td class="r">-${k(calc.chargesOp - calc.chargesAlim)}</td></tr>
            <tr><td>Charges de structure décaissées</td><td class="r">-${fmtDec(s0.chargesStrCash / s0.volKL, 1)} €</td><td class="r">-${k(calc.chargesStrCash)}</td></tr>
            <tr class="row-sub"><td>EBE aux 1 000 L</td><td class="r">${fmtDec(s0.ebe / s0.volKL, 1)} €</td><td class="r">${k(calc.ebe)}</td></tr>
            <tr><td>Annuités MLT nettes</td><td class="r">-${fmtDec(s0.annuitesNettes / s0.volKL, 1)} €</td><td class="r">-${k(calc.annuitesNettes)}</td></tr>
            <tr><td>Prélèvements privés (${calc.assoc} assoc.)</td><td class="r">-${fmtDec(s0.prelevements / s0.volKL, 1)} €</td><td class="r">-${k(calc.prelevements)}</td></tr>
            <tr class="hl"><td>Disponible / 1 000 L (= Prix - Point mort)</td><td class="r">${s0.margeSecurite >= 0 ? '+' : ''}${fmtDec(s0.margeSecurite / s0.volKL, 1)} €</td><td class="r">${kSign(calc.margeSecurite)}</td></tr>
          </tbody>
        </table>
      `;
    }
  }

  // 3-scenario live comparison table (S0 vs S1 vs S2 on the user's exact farm parameters)
  const comp3El = document.getElementById('sim-comp3-tbl');
  if (comp3El) {
    const c0 = getPresetCalc(calc, 'S0');
    const c1 = getPresetCalc(calc, 'S1');
    const c2 = getPresetCalc(calc, 'S2');
    const intrChoc = getChocs(calc.type).find(x => x.id === 'intrants');
    const couv1 = calc.type === 'plaine' ? 40 : 30;
    const couv2 = calc.type === 'plaine' ? 60 : 50;
    const s0i = evalStress(c0, 0, intrChoc), s1i = evalStress(c1, couv1, intrChoc), s2i = evalStress(c2, couv2, intrChoc);
    const regRow = calc.type === 'plaine'
      ? `<tr><td>Score Écorégime voie Pratiques</td><td class="r">${c0.ecoCheck.pts} pts / 5</td><td class="r">${c1.ecoCheck.pts} pts / 5</td><td class="r" style="color:var(--ok);font-weight:700;">${c2.ecoCheck.pts} pts / 5</td></tr>`
      : `<tr><td>Chargement / Nitrates (seuil 170)</td><td class="r">${fmtDec(c0.nitCheck.chargementUgbSfp, 2)} UGB (${Math.round(c0.nitCheck.nOrgHaSau)} kg)</td><td class="r">${fmtDec(c1.nitCheck.chargementUgbSfp, 2)} UGB (${Math.round(c1.nitCheck.nOrgHaSau)} kg)</td><td class="r">${fmtDec(c2.nitCheck.chargementUgbSfp, 2)} UGB (${Math.round(c2.nitCheck.nOrgHaSau)} kg)</td></tr>`;
    comp3El.innerHTML = `
      <table>
        <thead><tr><th>Indicateur (${STATE.phase === 'an1_3' ? 'An 1-3' : 'An 4+'})</th><th class="r">S0 Conv.</th><th class="r">S1 Modéré</th><th class="r">S2 TerraRisk</th></tr></thead>
        <tbody>
          <tr><td>EBE annuel</td><td class="r">${fmtEur(c0.ebe)}</td><td class="r">${fmtEur(c1.ebe)}</td><td class="r"><strong>${fmtEur(c2.ebe)}</strong></td></tr>
          <tr class="hl"><td>Marge de sécurité</td><td class="r">${fmtSigned(c0.margeSecurite)}</td><td class="r">${fmtSigned(c1.margeSecurite)}</td><td class="r">${fmtSigned(c2.margeSecurite)}</td></tr>
          <tr><td>Point mort (${calc.unitePM})</td><td class="r">${fmtDec(c0.pmApres)}</td><td class="r">${fmtDec(c1.pmApres)}</td><td class="r"><strong>${fmtDec(c2.pmApres)}</strong></td></tr>
          <tr><td>DSCR Base</td><td class="r">${fmtDec(c0.dscr, 2)}×</td><td class="r">${fmtDec(c1.dscr, 2)}×</td><td class="r"><strong>${fmtDec(c2.dscr, 2)}×</strong></td></tr>
          <tr><td>DSCR Choc Intrants (+35 %)</td><td class="r">${fmtDscrShort(s0i)}</td><td class="r">${fmtDscrShort(s1i)}</td><td class="r" style="color:var(--ok);font-weight:700;">${fmtDscrShort(s2i)}</td></tr>
          <tr><td>Carbone évité ou stocké</td><td class="r">0 tCO₂eq</td><td class="r">${fmtDec(c1.co2Total)} tCO₂eq</td><td class="r"><strong>${fmtDec(c2.co2Total)} tCO₂eq</strong></td></tr>
          ${regRow}
        </tbody>
      </table>
    `;
  }

  renderWaterfall(calc, 'wf-ov', 'tt-wf-ov');
  renderTrajectoryChart(calc);
  renderRotation(calc);
  renderMarketChart(calc);
  renderRadarAndAlerts(calc, cf);
  renderStress(calc, s0);
  renderInvestmentAndSensitivity(calc);
  renderPassport(calc, s0, sc, cf);
  paintSliders();
  syncSegAria();
  if (STATE.isCustomized) saveLocalState();
}

function syncSegAria() {
  document.querySelectorAll('.seg button').forEach(b => {
    b.setAttribute('aria-pressed', b.classList.contains('active') ? 'true' : 'false');
  });
}

/* ---------- NAVIGATION, PRESETS, IMPORT/EXPORT ---------- */
const VIEW_NAMES = {
  overview: 'Synthèse',
  sim: 'Simulateur',
  radar: 'Trésorerie & Risques',
  passport: 'Passeport Banque'
};

function switchView(v) {
  if (!VIEW_NAMES[v]) return;
  STATE.view = v;
  document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === `view-${v}`));
  document.querySelectorAll('.nav-btn, .bn-btn').forEach(b => {
    const active = b.dataset.view === v;
    b.classList.toggle('active', active);
    if (active) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  document.getElementById('top-title').textContent = VIEW_NAMES[v];
  toggleSidebar(false);
}

function toggleSidebar(open) {
  document.getElementById('sidebar').classList.toggle('open', open);
  document.getElementById('sidebar-overlay').classList.toggle('open', open);
}

function setFarm(farm) {
  STATE.farm = farm;
  document.getElementById('btn-plaine').classList.toggle('active', farm === 'plaine');
  document.getElementById('btn-plaine').setAttribute('aria-pressed', farm === 'plaine' ? 'true' : 'false');
  document.getElementById('btn-bocage').classList.toggle('active', farm === 'bocage');
  document.getElementById('btn-bocage').setAttribute('aria-pressed', farm === 'bocage' ? 'true' : 'false');
  document.querySelectorAll('[data-mf]').forEach(b => b.classList.toggle('active', b.dataset.mf === farm));

  document.getElementById('controls-plaine').style.display = farm === 'plaine' ? 'block' : 'none';
  document.getElementById('controls-bocage').style.display = farm === 'bocage' ? 'block' : 'none';
  document.getElementById('sim-zone-tag').textContent = farm === 'plaine' ? 'Plaine 14' : 'Bocage 14';

  const prof = STATE.farmProfiles[farm];
  document.getElementById('f-nom').value = prof.nom;
  document.getElementById('f-commune').value = prof.commune;
  document.getElementById('f-associes').value = prof.associes;
  document.getElementById('f-annuites').value = prof.annuites;
  document.getElementById('f-prelev').value = prof.prelevements;

  const rPrix = document.getElementById('r-prix');
  if (farm === 'plaine') {
    document.getElementById('lbl-r-couv').textContent = 'Part récolte sécurisée';
    document.getElementById('lbl-r-prix').textContent = 'Prix blé net ferme simulé';
    rPrix.min = 150; rPrix.max = 280; rPrix.step = 1; rPrix.value = STATE.radarPrixPlaine;
    document.getElementById('v-r-prix').textContent = `${STATE.radarPrixPlaine} €/t`;
    STATE.radarCouv = 60;
    STATE.marketSeries = 'ble';
  } else {
    document.getElementById('lbl-r-couv').textContent = 'Part aliments et lait contractualisée';
    document.getElementById('lbl-r-prix').textContent = 'Prix lait simulé';
    rPrix.min = 370; rPrix.max = 540; rPrix.step = 1; rPrix.value = STATE.radarPrixBocage;
    document.getElementById('v-r-prix').textContent = `${STATE.radarPrixBocage} €/kL`;
    STATE.radarCouv = 50;
    STATE.marketSeries = 'lait';
  }
  document.getElementById('r-couv').value = STATE.radarCouv;
  document.getElementById('v-r-couv').textContent = `${STATE.radarCouv} %`;
  document.querySelectorAll('#mkt-seg button').forEach(b => b.classList.toggle('active', b.dataset.mkt === STATE.marketSeries));

  selectChoc('base', true);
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
  ['s0', 's1', 's2'].forEach(k => document.getElementById('btn-' + k).classList.toggle('active', p === k.toUpperCase()));
  document.querySelectorAll('[data-ms]').forEach(b => b.classList.toggle('active', b.dataset.ms === p));

  if (STATE.farm === 'plaine') {
    if (p === 'S0') {
      document.getElementById('p-leg').value = 0; document.getElementById('p-azote').value = 0; document.getElementById('p-ift').value = 0;
      ['p-eco', 'p-pse', 'p-filiere', 'p-lbc', 'p-mrc', 'p-pret', 'p-diff'].forEach(id => { document.getElementById(id).checked = false; });
      STATE.radarCouv = 0;
    } else if (p === 'S1') {
      document.getElementById('p-leg').value = 10; document.getElementById('p-azote').value = 15; document.getElementById('p-ift').value = 15;
      ['p-eco', 'p-pse', 'p-filiere', 'p-mrc', 'p-pret'].forEach(id => { document.getElementById(id).checked = true; });
      document.getElementById('p-lbc').checked = false; document.getElementById('p-diff').checked = false;
      STATE.radarCouv = 40;
    } else {
      document.getElementById('p-leg').value = 17.5; document.getElementById('p-azote').value = 25; document.getElementById('p-ift').value = 25;
      ['p-eco', 'p-pse', 'p-filiere', 'p-lbc', 'p-mrc', 'p-pret'].forEach(id => { document.getElementById(id).checked = true; });
      document.getElementById('p-diff').checked = false;
      STATE.radarCouv = 60;
    }
  } else {
    if (p === 'S0') {
      document.getElementById('b-soja').value = 0; document.getElementById('b-azote').value = 0;
      ['b-eco', 'b-bonushaies', 'b-pse', 'b-filiere', 'b-lbc', 'b-mrc', 'b-pret', 'b-diff'].forEach(id => { document.getElementById(id).checked = false; });
      STATE.radarCouv = 0;
    } else if (p === 'S1') {
      document.getElementById('b-soja').value = 35; document.getElementById('b-azote').value = 20;
      ['b-eco', 'b-pse', 'b-filiere', 'b-pret'].forEach(id => { document.getElementById(id).checked = true; });
      ['b-bonushaies', 'b-lbc', 'b-mrc', 'b-diff'].forEach(id => { document.getElementById(id).checked = false; });
      STATE.radarCouv = 30;
    } else {
      document.getElementById('b-soja').value = 60; document.getElementById('b-azote').value = 35;
      ['b-eco', 'b-bonushaies', 'b-pse', 'b-filiere', 'b-lbc', 'b-pret'].forEach(id => { document.getElementById(id).checked = true; });
      document.getElementById('b-mrc').checked = false; document.getElementById('b-diff').checked = false;
      STATE.radarCouv = 50;
    }
  }
  document.getElementById('r-couv').value = STATE.radarCouv;
  document.getElementById('v-r-couv').textContent = `${STATE.radarCouv} %`;
  recalcAll();
}

function setMarket(k) {
  STATE.marketSeries = k;
  document.querySelectorAll('#mkt-seg button').forEach(b => b.classList.toggle('active', b.dataset.mkt === k));
  syncSegAria();
  if (STATE.lastCalc) renderMarketChart(STATE.lastCalc);
}

function selectChoc(id, silent = false) {
  STATE.chocPreset = id;
  document.querySelectorAll('#choc-seg button').forEach(b => b.classList.toggle('active', b.dataset.choc === id));
  syncSegAria();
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
  if (!silent && STATE.lastCalc) renderStress(STATE.lastCalc, getS0Calc(STATE.lastCalc));
}

function csvSafeCell(val) {
  let s = String(val ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (s.includes(';') || s.includes('"')) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

function buildTreasuryCsv(calc, cf, prof) {
  const fNum = n => Number(n).toFixed(2).replace('.', ',');
  const s0 = getS0Calc(calc);
  const lines = [
    ['TerraRisk - Synthese comptable, tresorerie 12 mois, marges unitaires et stress-tests'],
    ['Exploitation', csvSafeCell(prof.nom), 'Commune', csvSafeCell(prof.commune)],
    ['Systeme', calc.type === 'plaine' ? 'Plaine grandes cultures' : 'Bocage laitier', 'SAU (ha)', calc.sau, 'Associes', calc.assoc],
    [],
    ['1. COMPTE DE RESULTAT ANNUEL', 'Montant (EUR ou unite)'],
    ['Produit des ventes', fNum(calc.caVentes)],
    ['Aides PAC socle (DPB + redistributif)', fNum(calc.aidesSocle)],
    ['Aides environnementales arbitrees', fNum(calc.aidesEnv)],
    ['Charges operationnelles', fNum(calc.chargesOp)],
    ['Charges de structure decaissees', fNum(calc.chargesStrCash)],
    ['Excedent Brut d Exploitation (EBE)', fNum(calc.ebe)],
    ['Annuites MLT nettes', fNum(calc.annuitesNettes)],
    ['Prelevements prives', fNum(calc.prelevements)],
    ['Marge de securite (Disponible)', fNum(calc.margeSecurite)],
    ['Point mort tresorerie (' + calc.unitePM + ')', fNum(calc.pmApres)],
    ['Taux endettement Annuites / EBE (%)', fNum(calc.tauxEndettement)],
    ['DSCR base apres prelevements', fNum(calc.dscr)],
    ['Plafond DEP annuel', fNum(calc.dep.plafond)],
    ['Point bas tresorerie (' + cf.minMonth + ')', fNum(cf.minBal)],
    ['Credit campagne estime', fNum(cf.picBfr)],
    ['Capacite emprunt bancable restante (seuils 50% EBE et DSCR 1,25x)', fNum(calcBorrowingCapacity(calc).capMaxEmprunt)]
  ];
  if (calc.type === 'plaine' && calc.ecoCheck) {
    lines.push(['Score Ecoregime voie Pratiques (sur 5 pts)', String(calc.ecoCheck.pts)]);
  } else if (calc.type === 'bocage' && calc.nitCheck) {
    lines.push(
      ['Chargement apparent (UGB / ha SFP)', fNum(calc.nitCheck.chargementUgbSfp)],
      ['Azote organique Directive Nitrates (kg N / ha SAU, seuil 170)', fNum(calc.nitCheck.nOrgHaSau)]
    );
  }
  if (calc.invLoan && calc.invLoan.amount > 0) {
    const modeLabel = calc.invLoan.sharePct === 25 ? 'CUMA 25 %' : (calc.invLoan.sharePct === 50 ? 'Copropriete 50 %' : 'Individuel 100 %');
    lines.push(
      ['Projet investissement HT total', fNum(calc.invLoan.amount)],
      ['Mode acquisition (' + modeLabel + ') - Quote-part HT', fNum(calc.invLoan.myShareHT)],
      ['Subvention NAI / FranceAgriMer (' + calc.invLoan.subvPct + ' %)', fNum(calc.invLoan.subvAmt)],
      ['Capital emprunte projet', fNum(calc.invLoan.borrowed)],
      ['Nouvelle annuite integree', fNum(calc.invLoan.annActive)]
    );
  }
  lines.push([], ['2. PLAN DE TRESORERIE 12 MOIS', 'Encaissements (EUR)', 'Decaissements (EUR)', 'Flux net (EUR)', 'Solde fin de mois (EUR)']);
  cf.rows.forEach(r => {
    lines.push([r.m, fNum(r.inc), fNum(r.out), fNum(r.net), fNum(r.bal)]);
  });
  const totInc = cf.rows.reduce((s, r) => s + r.inc, 0);
  const totOut = cf.rows.reduce((s, r) => s + r.out, 0);
  const totNet = cf.rows.reduce((s, r) => s + r.net, 0);
  lines.push(['TOTAL ANNUEL', fNum(totInc), fNum(totOut), fNum(totNet), fNum(cf.endBal)]);

  lines.push([], ['3. AIDES ARBITREES', 'Categorie', 'Montant annuel (EUR)', 'Par ha (EUR)']);
  calc.aidesDetail.forEach(a => {
    lines.push([csvSafeCell(a.nom), csvSafeCell(a.tag), fNum(a.val), fNum(a.val / calc.sau)]);
  });
  lines.push(['TOTAL AIDES', 'Socle + Env', fNum(calc.aidesTotal), fNum(calc.aidesTotal / calc.sau)]);

  if (calc.type === 'plaine' && calc.cropDetails) {
    lines.push([], ['4. MARGE BRUTE PAR CULTURE', 'Surface (ha)', 'Rdt (t/ha)', 'Produit + aides (EUR/ha)', 'Charges op (EUR/ha)', 'Marge brute (EUR/ha)']);
    calc.cropDetails.forEach(c => {
      lines.push([csvSafeCell(c.nom), fNum(c.ha), fNum(c.rdtHa), fNum(c.caHa + c.aideSpecHa), fNum(c.opHa), fNum(c.mbHa)]);
    });
  } else if (calc.type === 'bocage') {
    lines.push([], ['4. DECOMPOSITION AUX 1000 LITRES', 'EUR / 1000 L']);
    lines.push(['Prix lait paye', fNum(calc.pxLait)]);
    lines.push(['Cout alimentaire achete', fNum(-calc.chargesAlim / calc.volKL)]);
    lines.push(['EBE / 1000 L', fNum(calc.ebe / calc.volKL)]);
    lines.push(['Disponible / 1000 L', fNum(calc.margeSecurite / calc.volKL)]);
  }

  lines.push([], ['5. STRESS-TESTS BANCAIRES (DSCR)', 'EBE S0 (EUR)', 'DSCR S0', 'EBE Sim (EUR)', 'DSCR Sim', 'Verdict']);
  getChocs(calc.type).forEach(c => {
    const r0 = evalStress(s0, 0, c), rU = evalStress(calc, STATE.radarCouv, c);
    lines.push([csvSafeCell(c.nom), fNum(r0.ebe), fNum(r0.dscr), fNum(rU.ebe), fNum(rU.dscr), csvSafeCell(rU.label)]);
  });

  if (calc.invLoan && calc.invLoan.amount > 0 && calc.invLoan.schedule && calc.invLoan.schedule.length) {
    lines.push([], ['6. ECHEANCIER EMPRUNT INVESTISSEMENT', 'Capital debut (EUR)', 'Interets (EUR)', 'Capital rembourse (EUR)', 'Annuite (EUR)', 'Restant du (EUR)']);
    calc.invLoan.schedule.forEach(r => {
      lines.push(['An ' + r.year, fNum(r.startBal), fNum(r.interest), fNum(r.principal), fNum(r.payment), fNum(r.endBal)]);
    });
    lines.push(['TOTAL', '-', fNum(calc.invLoan.coutInteretsActive), fNum(calc.invLoan.borrowed), fNum(calc.invLoan.borrowed + calc.invLoan.coutInteretsActive), '0,00']);
  }

  const p0 = getPresetCalc(calc, 'S0'), p1 = getPresetCalc(calc, 'S1'), p2 = getPresetCalc(calc, 'S2');
  lines.push(
    [],
    ['7. COMPARATIF 3 SCENARIOS SUR CETTE FERME', 'S0 Conventionnel', 'S1 Modere', 'S2 TerraRisk'],
    ['EBE annuel (EUR)', fNum(p0.ebe), fNum(p1.ebe), fNum(p2.ebe)],
    ['Marge de securite (EUR)', fNum(p0.margeSecurite), fNum(p1.margeSecurite), fNum(p2.margeSecurite)],
    ['Point mort (' + calc.unitePM + ')', fNum(p0.pmApres), fNum(p1.pmApres), fNum(p2.pmApres)],
    ['DSCR base', fNum(p0.dscr), fNum(p1.dscr), fNum(p2.dscr)],
    ['Carbone evite/stocke (tCO2eq/an)', fNum(p0.co2Total), fNum(p1.co2Total), fNum(p2.co2Total)]
  );

  return '\uFEFF' + lines.map(row => row.join(';')).join('\r\n');
}

function buildShareUrl(baseHref) {
  const base = (baseHref || (window.location.origin + window.location.pathname)).split('?')[0];
  const prof = STATE.farmProfiles[STATE.farm];
  const q = new URLSearchParams();
  q.set('farm', STATE.farm);
  q.set('phase', STATE.phase);
  q.set('assoc', String(prof.associes));
  q.set('ann', String(Math.round(prof.annuites)));
  q.set('prel', String(Math.round(prof.prelevements)));
  q.set('start', String(Math.round(STATE.startCash)));
  if (STATE.farm === 'plaine') {
    q.set('sau', String(document.getElementById('p-sau').value));
    q.set('leg', String(document.getElementById('p-leg').value));
    q.set('rn', String(document.getElementById('p-azote').value));
    q.set('rift', String(document.getElementById('p-ift').value));
  } else {
    q.set('sau', String(document.getElementById('b-sau').value));
    q.set('lait', String(document.getElementById('b-lait').value));
    q.set('haies', String(document.getElementById('b-haies').value));
    q.set('soja', String(document.getElementById('b-soja').value));
    q.set('rn', String(document.getElementById('b-azote').value));
  }
  if (STATE.invest.amount > 0) {
    q.set('inv', String(Math.round(STATE.invest.amount)));
    q.set('dur', String(STATE.invest.years));
    q.set('subv', String(STATE.invest.subvPct));
    if (STATE.invest.sharePct !== 100) q.set('share', String(STATE.invest.sharePct));
    if (STATE.invest.differe) q.set('diff', '1');
  }
  if (STATE.fiscMode !== 'std') q.set('fisc', STATE.fiscMode);
  return `${base}?${q.toString()}`;
}

function copyShareLink() {
  const url = buildShareUrl();
  const btn = document.getElementById('pp-share');
  const done = () => {
    if (!btn) return;
    const old = btn.textContent;
    btn.textContent = 'Lien copié';
    setTimeout(() => { btn.textContent = old; }, 2200);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(done).catch(done);
  } else {
    done();
  }
}

function exportTreasuryCsv() {
  if (!STATE.lastCalc || !STATE.lastCash) return;
  const csv = buildTreasuryCsv(STATE.lastCalc, STATE.lastCash, STATE.farmProfiles[STATE.farm]);
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.href = url;
  a.download = `TerraRisk_Tresorerie_${STATE.farm}_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildExportPayload() {
  return {
    export_date: new Date().toISOString(),
    format: 'TerraRisk Portabilité JSON',
    exploitation: STATE.farmProfiles[STATE.farm],
    mode: STATE.farm,
    horizon: STATE.phase,
    couverture_pct: STATE.radarCouv,
    start_cash: STATE.startCash,
    fisc_mode: STATE.fiscMode,
    inputs: STATE.farm === 'plaine' ? readPlaineInputs() : readBocageInputs(),
    simulation: STATE.lastCalc, score: STATE.lastScore, tresorerie_12m: STATE.lastCash
  };
}

function exportJSON() {
  const payload = buildExportPayload();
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

function parseTelepacCsvData(text) {
  const lines = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 2000);
  let totalHa = 0, legHa = 0, prairieHa = 0, haiesKm = 0, count = 0;
  let surfIdx = -1, cultIdx = -1;

  for (const line of lines) {
    const sep = line.includes(';') ? ';' : (line.includes('\t') ? '\t' : ',');
    const parts = line.split(sep).map(s => s.trim().replace(/^"|"$/g, ''));
    if (parts.length < 2) continue;
    const normParts = parts.map(p => p.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
    const raw = normParts.join(' ');
    if (normParts.some(p => /surface|superficie|surf_ha|\bha\b/.test(p)) && normParts.some(p => /cult|code|ilot|libelle|parcelle/.test(p))) {
      surfIdx = normParts.findIndex(p => /surface|superficie|surf|\bha\b/.test(p));
      cultIdx = normParts.findIndex(p => /cult|libelle|espece|code_c/.test(p));
      continue;
    }
    if (raw.includes('surface_ha') || raw.includes('culture')) continue;

    let numMatch = null;
    if (surfIdx >= 0 && surfIdx < parts.length) {
      const candidate = Number(parts[surfIdx].replace(/\s/g, '').replace(',', '.'));
      if (Number.isFinite(candidate) && candidate > 0 && candidate <= 10000) numMatch = candidate;
    }
    if (numMatch === null) {
      numMatch = [...parts.slice(1)].reverse().map(p => Number(p.replace(/\s/g, '').replace(',', '.'))).find(n => Number.isFinite(n) && n > 0 && n <= 10000);
    }
    if (!numMatch) continue;

    const cultText = (cultIdx >= 0 && cultIdx < normParts.length) ? normParts[cultIdx] : raw;
    if (/haie|bocag|lineaire/.test(raw)) {
      haiesKm += numMatch > 50 ? numMatch / 1000 : numMatch;
      continue;
    }
    if (/ble|colza|orge|mais|pois|feverole|legum|luzerne|trefle|meteil|prairie|herbe|lin|betterave|triticale|avoine|seigle|\b(bth|bdh|btp|czh|czp|orh|orp|mis|mie|ppo|ppr|poi|phs|fev|fvl|luz|trf|tre|trn|pph|ptr|mlg|mlc|lnh|lnp|btv|trh|avh|sgh)\b/.test(cultText)) {
      totalHa += numMatch; count++;
      if (/pois|feverole|legum|luzerne|trefle|meteil|\b(ppo|ppr|poi|phs|fev|fvl|luz|trf|tre|trn|mlg|mlc)\b/.test(cultText)) legHa += numMatch;
      if (/prairie|herbe|\b(pph|ptr)\b/.test(cultText)) prairieHa += numMatch;
    }
  }
  return { totalHa, legHa, prairieHa, haiesKm, count };
}

function parseTelepacCsv(text, fileName, profileOverride) {
  const { totalHa, legHa, prairieHa, haiesKm, count } = parseTelepacCsvData(text);
  if (totalHa < 10) {
    showImportFeedback('Format CSV non reconnu. Colonnes attendues : <code>Culture ; Surface_ha</code> (ou cliquez sur Modèle CSV).', 'danger');
    return;
  }
  const targetFarm = (prairieHa / totalHa >= 0.30 || haiesKm > 0) ? 'bocage' : 'plaine';
  if (STATE.farm !== targetFarm) setFarm(targetFarm);
  if (profileOverride) {
    STATE.farmProfiles[targetFarm] = { ...STATE.farmProfiles[targetFarm], ...profileOverride };
    document.getElementById('f-nom').value = STATE.farmProfiles[targetFarm].nom;
    document.getElementById('f-commune').value = STATE.farmProfiles[targetFarm].commune;
    if (profileOverride.annuites) document.getElementById('f-annuites').value = clampNum(profileOverride.annuites, 15000, 120000, 52000);
  }
  if (targetFarm === 'bocage') {
    document.getElementById('b-sau').value = clampNum(Math.round(totalHa / 10) * 10, 50, 240, 120);
    if (haiesKm > 0) document.getElementById('b-haies').value = clampNum(Math.round(haiesKm), 0, 18, 8);
    if (legHa > 0) document.getElementById('b-soja').value = clampNum(Math.round(((legHa / totalHa) * 400) / 5) * 5, 10, 75, 60);
  } else {
    document.getElementById('p-sau').value = clampNum(Math.round(totalHa / 10) * 10, 60, 320, 160);
    document.getElementById('p-leg').value = clampNum(Math.round(((legHa / totalHa) * 100) / 2.5) * 2.5, 0, 25, 17.5);
  }
  STATE.preset = 'custom';
  STATE.isCustomized = true;
  ['s0', 's1', 's2'].forEach(k => document.getElementById('btn-' + k).classList.remove('active'));
  document.querySelectorAll('[data-ms]').forEach(b => b.classList.remove('active'));
  recalcAll();
  showImportFeedback(`<strong>Import CSV réussi (${escHtml(fileName)}) :</strong> ${count} îlots lus, ${Math.round(totalHa)} ha (${Math.round(legHa)} ha légumineuses/méteils${haiesKm > 0 ? `, ${fmtDec(haiesKm)} km haies` : ''}).`, 'ok');
}

function applyImportedJson(d) {
  if (!d || (d.mode !== 'bocage' && d.mode !== 'plaine')) return false;
  setFarm(d.mode);
  if (d.exploitation && typeof d.exploitation === 'object') {
    const def = DEFAULT_PROFILES[d.mode];
    const nom = String(d.exploitation.nom || def.nom).slice(0, 60);
    const commune = String(d.exploitation.commune || def.commune).slice(0, 45);
    const associes = clampNum(d.exploitation.associes, 1, 4, def.associes);
    const annuites = clampNum(d.exploitation.annuites, 15000, 120000, def.annuites);
    const prelevements = clampNum(d.exploitation.prelevements, 18000, 96000, def.prelevements);
    STATE.farmProfiles[d.mode] = { nom, commune, associes, annuites, prelevements };
    document.getElementById('f-nom').value = nom;
    document.getElementById('f-commune').value = commune;
    document.getElementById('f-associes').value = associes;
    document.getElementById('f-annuites').value = annuites;
    document.getElementById('f-prelev').value = prelevements;
  }
  const scVal = d.start_cash ?? (d.tresorerie_12m && d.tresorerie_12m.startCash);
  if (scVal !== undefined) {
    STATE.startCash = clampNum(scVal, 0, 60000, 15000);
    document.getElementById('t-start').value = STATE.startCash;
  }
  if (d.couverture_pct !== undefined) {
    STATE.radarCouv = clampNum(d.couverture_pct, 0, 80, d.mode === 'plaine' ? 60 : 50);
    document.getElementById('r-couv').value = STATE.radarCouv;
    document.getElementById('v-r-couv').textContent = `${STATE.radarCouv} %`;
  }
  if (['std', 'ja', 'cert'].includes(d.fisc_mode)) {
    STATE.fiscMode = d.fisc_mode;
    document.querySelectorAll('#fisc-seg button').forEach(x => x.classList.toggle('active', x.dataset.fisc === STATE.fiscMode));
  }
  if (d.inputs && typeof d.inputs === 'object') {
    const i = d.inputs;
    if (d.mode === 'plaine') {
      document.getElementById('p-sau').value = clampNum(i.sau, 60, 320, 160);
      document.getElementById('p-leg').value = clampNum(i.legPct, 0, 25, 17.5);
      document.getElementById('p-azote').value = clampNum(i.redN, 0, 35, 25);
      document.getElementById('p-ift').value = clampNum(i.redIft, 0, 40, 25);
      if (i.rdtBle !== undefined) document.getElementById('p-rdt-ble').value = clampNum(i.rdtBle, 6.0, 11.0, 8.5);
      if (i.pxBle !== undefined) document.getElementById('p-px-ble').value = clampNum(i.pxBle, 160, 280, 205);
      if (i.pxAzoteKg !== undefined) document.getElementById('p-px-n').value = clampNum(i.pxAzoteKg, 1.0, 2.5, 1.55);
      [['p-eco', 'ecoSup'], ['p-pse', 'pse'], ['p-filiere', 'filiere'], ['p-lbc', 'lbc'], ['p-mrc', 'mrc'], ['p-pret', 'pret'], ['p-diff', 'differe']].forEach(([elId, key]) => {
        if (typeof i[key] === 'boolean') document.getElementById(elId).checked = i[key];
      });
    } else {
      document.getElementById('b-sau').value = clampNum(i.sau, 50, 240, 120);
      document.getElementById('b-lait').value = clampNum(i.laitKL, 350, 1200, 680);
      document.getElementById('b-haies').value = clampNum(i.haiesKm, 0, 18, 8);
      document.getElementById('b-soja').value = clampNum(i.redSoja, 0, 75, 60);
      document.getElementById('b-azote').value = clampNum(i.redN, 0, 45, 35);
      if (i.pxLait !== undefined) document.getElementById('b-px-lait').value = clampNum(i.pxLait, 380, 580, 460);
      if (i.pxSoja !== undefined) document.getElementById('b-px-soja').value = clampNum(i.pxSoja, 342, 622, 462);
      if (i.pxAzoteKg !== undefined) document.getElementById('b-px-n').value = clampNum(i.pxAzoteKg, 1.0, 2.5, 1.55);
      [['b-eco', 'ecoSup'], ['b-bonushaies', 'bonusHaies'], ['b-pse', 'pse'], ['b-filiere', 'filiere'], ['b-lbc', 'lbc'], ['b-mrc', 'mrc'], ['b-pret', 'pret'], ['b-diff', 'differe']].forEach(([elId, key]) => {
        if (typeof i[key] === 'boolean') document.getElementById(elId).checked = i[key];
      });
    }
    if (i.invest && typeof i.invest === 'object') {
      const sh = [25, 50, 100].includes(Number(i.invest.sharePct)) ? Number(i.invest.sharePct) : 100;
      STATE.invest = {
        amount: clampNum(i.invest.amount, 0, 150000, 0),
        years: clampNum(i.invest.years, 5, 12, 7),
        rate: clampNum(i.invest.rate, 2.5, 6.0, 4.1),
        differe: !!i.invest.differe,
        subvPct: clampNum(i.invest.subvPct, 0, 50, 0),
        sharePct: sh
      };
      document.getElementById('inv-montant').value = STATE.invest.amount;
      document.getElementById('inv-taux').value = STATE.invest.rate;
      document.getElementById('inv-diff').checked = STATE.invest.differe;
      document.querySelectorAll('#inv-dur-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.dur) === STATE.invest.years));
      document.querySelectorAll('#inv-subv-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.subv) === STATE.invest.subvPct));
      document.querySelectorAll('#inv-share-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.share) === STATE.invest.sharePct));
    }
  }
  STATE.preset = 'custom';
  ['s0', 's1', 's2'].forEach(k => document.getElementById('btn-' + k).classList.remove('active'));
  document.querySelectorAll('[data-ms]').forEach(b => b.classList.remove('active'));
  if (d.horizon === 'an4_plus' || d.horizon === 'an1_3') setPhase(d.horizon);
  STATE.isCustomized = true;
  recalcAll();
  return true;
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
        if (applyImportedJson(d)) {
          showImportFeedback(`<strong>Sauvegarde JSON restaurée :</strong> ${escHtml(STATE.farmProfiles[d.mode].nom)}.`, 'ok');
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

function downloadTelepacTemplate() {
  const rows = STATE.farm === 'plaine' ? [
    'Ilot;Culture;Surface_ha',
    '1;Blé tendre hiver;68,5',
    '2;Colza hiver;32,0',
    '3;Orge hiver;27,5',
    '4;Maïs grain;16,0',
    '5;Pois protéagineux;16,0'
  ] : [
    'Ilot;Culture;Surface_ha',
    '1;Prairie permanente;60,0',
    '2;Maïs ensilage;28,0',
    '3;Céréales paille blé;14,0',
    '4;Méteil protéique trèfle;18,0',
    'H1;Linéaire haies bocagères km;8,0'
  ];
  const csv = '\uFEFF' + rows.join('\r\n');
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  a.href = url;
  a.download = `Modele_TelePAC_TerraRisk_${STATE.farm}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
    parseTelepacCsv(sampleCsv, 'Exemple_TelePAC_Plaine.csv', { nom: 'Exemple démo Plaine (CSV)', commune: 'Calvados (14)', annuites: 56000 });
  } else {
    const sampleCsv = [
      'Ilot;Culture;Surface_ha',
      '1;Prairie permanente;66,0',
      '2;Maïs ensilage;28,0',
      '3;Céréales paille blé;16,0',
      '4;Méteil protéique trèfle;20,0',
      'H1;Linéaire haies bocagères km;10,0'
    ].join('\n');
    parseTelepacCsv(sampleCsv, 'Exemple_TelePAC_Bocage.csv', { nom: 'Exemple démo Bocage (CSV)', commune: 'Calvados (14)', annuites: 56000 });
  }
}

function saveLocalState() {
  try {
    const payload = {
      profiles: STATE.farmProfiles,
      startCash: STATE.startCash,
      invest: STATE.invest,
      fiscMode: STATE.fiscMode,
      customSliders: {
        pSau: Number(document.getElementById('p-sau').value),
        pRdtBle: Number(document.getElementById('p-rdt-ble').value),
        pPxBle: Number(document.getElementById('p-px-ble').value),
        pPxN: Number(document.getElementById('p-px-n').value),
        bSau: Number(document.getElementById('b-sau').value),
        bLait: Number(document.getElementById('b-lait').value),
        bHaies: Number(document.getElementById('b-haies').value),
        bPxLait: Number(document.getElementById('b-px-lait').value),
        bPxSoja: Number(document.getElementById('b-px-soja').value),
        bPxN: Number(document.getElementById('b-px-n').value)
      }
    };
    localStorage.setItem('terrarisk_v5_state', JSON.stringify(payload));
  } catch (_) {}
}

function resetFarmDefaults(msg = 'Cas type Calvados restauré.') {
  try {
    localStorage.removeItem('terrarisk_v5_state');
    localStorage.removeItem('terrarisk_v5_profiles');
    localStorage.removeItem('terrarisk_v4_profiles');
    localStorage.removeItem('terrarisk_v31_profiles');
  } catch (_) {}
  STATE.farmProfiles = {
    plaine: { ...DEFAULT_PROFILES.plaine },
    bocage: { ...DEFAULT_PROFILES.bocage }
  };
  STATE.startCash = 15000;
  STATE.pacDelay = false;
  STATE.invest = { amount: 0, years: 7, rate: 4.1, differe: false, subvPct: 0, sharePct: 100 };
  STATE.fiscMode = 'std';
  STATE.snapshot = null;
  STATE.isCustomized = false;
  document.getElementById('t-start').value = 15000;
  const tDelEl = document.getElementById('t-delay');
  if (tDelEl) tDelEl.checked = false;
  document.getElementById('inv-montant').value = 0;
  document.getElementById('inv-taux').value = 4.1;
  document.getElementById('inv-diff').checked = false;
  document.querySelectorAll('#inv-dur-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.dur) === 7));
  document.querySelectorAll('#inv-subv-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.subv) === 0));
  document.querySelectorAll('#inv-share-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.share) === 100));
  document.querySelectorAll('#fisc-seg button').forEach(b => b.classList.toggle('active', b.dataset.fisc === 'std'));
  document.getElementById('p-sau').value = 160;
  document.getElementById('p-rdt-ble').value = 8.5;
  document.getElementById('p-px-ble').value = 205;
  document.getElementById('p-px-n').value = 1.55;
  document.getElementById('b-sau').value = 120;
  document.getElementById('b-lait').value = 680;
  document.getElementById('b-haies').value = 8;
  document.getElementById('b-px-lait').value = 460;
  document.getElementById('b-px-soja').value = 462;
  document.getElementById('b-px-n').value = 1.55;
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
  document.getElementById('btn-csv-excel').addEventListener('click', exportTreasuryCsv);
  document.getElementById('pp-csv').addEventListener('click', exportTreasuryCsv);
  document.getElementById('pp-share').addEventListener('click', copyShareLink);
  document.getElementById('btn-pdf').addEventListener('click', () => { switchView('passport'); setTimeout(() => window.print(), 140); });
  document.getElementById('pp-print').addEventListener('click', () => window.print());

  const fileInp = document.getElementById('file-import');
  document.getElementById('btn-import').addEventListener('click', () => fileInp.click());
  fileInp.addEventListener('change', e => { if (e.target.files[0]) handleFileImport(e.target.files[0]); e.target.value = ''; });
  const btnTpl = document.getElementById('btn-telepac-tpl');
  if (btnTpl) btnTpl.addEventListener('click', downloadTelepacTemplate);
  document.getElementById('btn-telepac-demo').addEventListener('click', loadTelepacDemo);
  document.getElementById('btn-snap').addEventListener('click', () => {
    if (STATE.snapshot && STATE.snapshot.farm === STATE.farm) {
      STATE.snapshot = null;
    } else if (STATE.lastCalc) {
      STATE.snapshot = {
        farm: STATE.farm,
        label: `${STATE.preset} ${STATE.phase === 'an1_3' ? 'An 1-3' : 'An 4+'}`,
        ebe: STATE.lastCalc.ebe,
        margeSecurite: STATE.lastCalc.margeSecurite,
        pmApres: STATE.lastCalc.pmApres
      };
    }
    recalcAll();
  });
  document.getElementById('btn-reset').addEventListener('click', () => resetFarmDefaults());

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
    resetFarmDefaults('Données locales effacées.');
    if (typeof dlg.close === 'function') dlg.close();
  });

  window.addEventListener('online', updateProvenanceBar);
  window.addEventListener('offline', updateProvenanceBar);

  try {
    const saved = JSON.parse(localStorage.getItem('terrarisk_v5_state') || 'null');
    if (saved && saved.profiles && saved.profiles.plaine && saved.profiles.bocage) {
      ['plaine', 'bocage'].forEach(k => {
        const def = DEFAULT_PROFILES[k];
        const sp = saved.profiles[k];
        STATE.farmProfiles[k] = {
          nom: String(sp.nom || def.nom).slice(0, 60),
          commune: String(sp.commune || def.commune).slice(0, 45),
          associes: clampNum(sp.associes, 1, 4, def.associes),
          annuites: clampNum(sp.annuites, 15000, 120000, def.annuites),
          prelevements: clampNum(sp.prelevements, 18000, 96000, def.prelevements)
        };
      });
      STATE.startCash = clampNum(saved.startCash, 0, 60000, 15000);
      document.getElementById('t-start').value = STATE.startCash;
      if (saved.invest && typeof saved.invest === 'object') {
        const sh = [25, 50, 100].includes(Number(saved.invest.sharePct)) ? Number(saved.invest.sharePct) : 100;
        STATE.invest = {
          amount: clampNum(saved.invest.amount, 0, 150000, 0),
          years: clampNum(saved.invest.years, 5, 12, 7),
          rate: clampNum(saved.invest.rate, 2.5, 6.0, 4.1),
          differe: !!saved.invest.differe,
          subvPct: clampNum(saved.invest.subvPct, 0, 50, 0),
          sharePct: sh
        };
        document.getElementById('inv-montant').value = STATE.invest.amount;
        document.getElementById('inv-taux').value = STATE.invest.rate;
        document.getElementById('inv-diff').checked = STATE.invest.differe;
        document.querySelectorAll('#inv-dur-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.dur) === STATE.invest.years));
        document.querySelectorAll('#inv-subv-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.subv) === STATE.invest.subvPct));
        document.querySelectorAll('#inv-share-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.share) === STATE.invest.sharePct));
      }
      if (['std', 'ja', 'cert'].includes(saved.fiscMode)) {
        STATE.fiscMode = saved.fiscMode;
        document.querySelectorAll('#fisc-seg button').forEach(b => b.classList.toggle('active', b.dataset.fisc === STATE.fiscMode));
      }
      if (saved.customSliders && typeof saved.customSliders === 'object') {
        const cs = saved.customSliders;
        document.getElementById('p-sau').value = clampNum(cs.pSau, 60, 320, 160);
        document.getElementById('p-rdt-ble').value = clampNum(cs.pRdtBle, 6.0, 11.0, 8.5);
        document.getElementById('p-px-ble').value = clampNum(cs.pPxBle, 160, 280, 205);
        document.getElementById('p-px-n').value = clampNum(cs.pPxN, 1.0, 2.5, 1.55);
        document.getElementById('b-sau').value = clampNum(cs.bSau, 50, 240, 120);
        document.getElementById('b-lait').value = clampNum(cs.bLait, 350, 1200, 680);
        document.getElementById('b-haies').value = clampNum(cs.bHaies, 0, 18, 8);
        document.getElementById('b-px-lait').value = clampNum(cs.bPxLait, 380, 580, 460);
        document.getElementById('b-px-soja').value = clampNum(cs.bPxSoja, 342, 622, 462);
        document.getElementById('b-px-n').value = clampNum(cs.bPxN, 1.0, 2.5, 1.55);
      }
      STATE.isCustomized = true;
    }
  } catch (_) {}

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
  document.getElementById('f-associes').addEventListener('input', e => {
    STATE.isCustomized = true;
    STATE.farmProfiles[STATE.farm].associes = clampNum(e.target.value, 1, 4, 1);
    recalcAll();
  });
  document.getElementById('f-annuites').addEventListener('input', e => {
    STATE.isCustomized = true;
    STATE.farmProfiles[STATE.farm].annuites = clampNum(e.target.value, 15000, 120000, 52000);
    recalcAll();
  });
  document.getElementById('f-prelev').addEventListener('input', e => {
    STATE.isCustomized = true;
    STATE.farmProfiles[STATE.farm].prelevements = clampNum(e.target.value, 18000, 96000, 34000);
    recalcAll();
  });
  document.getElementById('t-start').addEventListener('input', e => {
    STATE.startCash = clampNum(e.target.value, 0, 60000, 15000);
    recalcAll();
  });
  const tDelay = document.getElementById('t-delay');
  if (tDelay) {
    tDelay.addEventListener('change', e => {
      STATE.pacDelay = !!e.target.checked;
      recalcAll();
    });
  }

  const markCustom = () => {
    STATE.preset = 'custom';
    STATE.isCustomized = true;
    ['s0', 's1', 's2'].forEach(k => document.getElementById('btn-' + k).classList.remove('active'));
    document.querySelectorAll('[data-ms]').forEach(b => b.classList.remove('active'));
    recalcAll();
  };
  ['p-sau', 'p-leg', 'p-azote', 'p-ift', 'p-rdt-ble', 'p-px-ble', 'p-px-n', 'b-sau', 'b-lait', 'b-haies', 'b-soja', 'b-azote', 'b-px-lait', 'b-px-soja', 'b-px-n'].forEach(id => {
    document.getElementById(id).addEventListener('input', markCustom);
  });
  ['p-eco', 'p-pse', 'p-filiere', 'p-lbc', 'p-mrc', 'p-pret', 'p-diff', 'b-eco', 'b-bonushaies', 'b-pse', 'b-filiere', 'b-lbc', 'b-mrc', 'b-pret', 'b-diff'].forEach(id => {
    document.getElementById(id).addEventListener('change', markCustom);
  });

  document.querySelectorAll('#mkt-seg button').forEach(b => b.addEventListener('click', () => setMarket(b.dataset.mkt)));
  document.getElementById('r-couv').addEventListener('input', e => {
    STATE.radarCouv = clampNum(e.target.value, 0, 80, 60);
    document.getElementById('v-r-couv').textContent = `${STATE.radarCouv} %`;
    recalcAll();
  });
  document.getElementById('r-prix').addEventListener('input', e => {
    const v = Number(e.target.value);
    if (STATE.farm === 'plaine') {
      STATE.radarPrixPlaine = clampNum(v, 150, 280, 213);
      document.getElementById('v-r-prix').textContent = `${STATE.radarPrixPlaine} €/t`;
    } else {
      STATE.radarPrixBocage = clampNum(v, 370, 540, 460);
      document.getElementById('v-r-prix').textContent = `${STATE.radarPrixBocage} €/kL`;
    }
    recalcAll();
  });

  document.querySelectorAll('#choc-seg button').forEach(b => b.addEventListener('click', () => selectChoc(b.dataset.choc)));
  const onSt = () => {
    STATE.chocPreset = 'custom';
    document.querySelectorAll('#choc-seg button').forEach(b => b.classList.remove('active'));
    STATE.stressPrix = clampNum(document.getElementById('st-prix').value, -35, 15, 0);
    STATE.stressRdt = clampNum(document.getElementById('st-rdt').value, -35, 10, 0);
    STATE.stressIntr = clampNum(document.getElementById('st-intr').value, -15, 60, 0);
    document.getElementById('v-st-prix').textContent = `${STATE.stressPrix} %`;
    document.getElementById('v-st-rdt').textContent = `${STATE.stressRdt} %`;
    document.getElementById('v-st-intr').textContent = `${STATE.stressIntr} %`;
    paintSliders();
    if (STATE.lastCalc) renderStress(STATE.lastCalc, getS0Calc(STATE.lastCalc));
  };
  ['st-prix', 'st-rdt', 'st-intr'].forEach(id => document.getElementById(id).addEventListener('input', onSt));

  document.getElementById('inv-montant').addEventListener('input', e => {
    STATE.invest.amount = clampNum(e.target.value, 0, 150000, 0);
    recalcAll();
  });
  document.getElementById('inv-taux').addEventListener('input', e => {
    STATE.invest.rate = clampNum(e.target.value, 2.5, 6.0, 4.1);
    recalcAll();
  });
  document.getElementById('inv-diff').addEventListener('change', e => {
    STATE.invest.differe = !!e.target.checked;
    recalcAll();
  });
  document.querySelectorAll('#inv-dur-seg button').forEach(b => b.addEventListener('click', () => {
    STATE.invest.years = clampNum(b.dataset.dur, 5, 12, 7);
    document.querySelectorAll('#inv-dur-seg button').forEach(x => x.classList.toggle('active', Number(x.dataset.dur) === STATE.invest.years));
    recalcAll();
  }));
  document.querySelectorAll('#inv-subv-seg button').forEach(b => b.addEventListener('click', () => {
    STATE.invest.subvPct = clampNum(b.dataset.subv, 0, 50, 0);
    document.querySelectorAll('#inv-subv-seg button').forEach(x => x.classList.toggle('active', Number(x.dataset.subv) === STATE.invest.subvPct));
    recalcAll();
  }));
  document.querySelectorAll('#inv-share-seg button').forEach(b => b.addEventListener('click', () => {
    const sh = [25, 50, 100].includes(Number(b.dataset.share)) ? Number(b.dataset.share) : 100;
    STATE.invest.sharePct = sh;
    document.querySelectorAll('#inv-share-seg button').forEach(x => x.classList.toggle('active', Number(x.dataset.share) === STATE.invest.sharePct));
    recalcAll();
  }));
  document.querySelectorAll('#fisc-seg button').forEach(b => b.addEventListener('click', () => {
    STATE.fiscMode = b.dataset.fisc || 'std';
    document.querySelectorAll('#fisc-seg button').forEach(x => x.classList.toggle('active', x.dataset.fisc === STATE.fiscMode));
    syncSegAria();
    if (STATE.lastCalc) renderStress(STATE.lastCalc, getS0Calc(STATE.lastCalc));
    if (STATE.isCustomized) saveLocalState();
  }));

  if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const params = new URLSearchParams(window.location.search);
  const f = params.get('farm');
  const v = params.get('view');
  const targetF = f === 'bocage' ? 'bocage' : 'plaine';
  setFarm(targetF);

  let fromShare = false;
  if (params.has('assoc') || params.has('ann') || params.has('prel') || params.has('sau') || params.has('inv')) {
    fromShare = true;
    const p = STATE.farmProfiles[targetF];
    if (params.has('assoc')) { p.associes = clampNum(params.get('assoc'), 1, 4, p.associes); document.getElementById('f-associes').value = p.associes; }
    if (params.has('ann')) { p.annuites = clampNum(params.get('ann'), 15000, 120000, p.annuites); document.getElementById('f-annuites').value = p.annuites; }
    if (params.has('prel')) { p.prelevements = clampNum(params.get('prel'), 18000, 96000, p.prelevements); document.getElementById('f-prelev').value = p.prelevements; }
    if (params.has('start')) { STATE.startCash = clampNum(params.get('start'), 0, 60000, 15000); document.getElementById('t-start').value = STATE.startCash; }
    if (targetF === 'plaine') {
      if (params.has('sau')) document.getElementById('p-sau').value = clampNum(params.get('sau'), 60, 320, 160);
      if (params.has('leg')) document.getElementById('p-leg').value = clampNum(params.get('leg'), 0, 25, 17.5);
      if (params.has('rn')) document.getElementById('p-azote').value = clampNum(params.get('rn'), 0, 35, 25);
      if (params.has('rift')) document.getElementById('p-ift').value = clampNum(params.get('rift'), 0, 40, 25);
    } else {
      if (params.has('sau')) document.getElementById('b-sau').value = clampNum(params.get('sau'), 50, 240, 120);
      if (params.has('lait')) document.getElementById('b-lait').value = clampNum(params.get('lait'), 350, 1200, 680);
      if (params.has('haies')) document.getElementById('b-haies').value = clampNum(params.get('haies'), 0, 18, 8);
      if (params.has('soja')) document.getElementById('b-soja').value = clampNum(params.get('soja'), 0, 75, 60);
      if (params.has('rn')) document.getElementById('b-azote').value = clampNum(params.get('rn'), 0, 45, 35);
    }
    if (params.has('inv')) {
      STATE.invest.amount = clampNum(params.get('inv'), 0, 150000, 0);
      STATE.invest.years = clampNum(params.get('dur'), 5, 12, 7);
      STATE.invest.subvPct = clampNum(params.get('subv'), 0, 50, 0);
      const shUrl = Number(params.get('share'));
      STATE.invest.sharePct = [25, 50, 100].includes(shUrl) ? shUrl : 100;
      STATE.invest.differe = params.get('diff') === '1';
      document.getElementById('inv-montant').value = STATE.invest.amount;
      document.getElementById('inv-diff').checked = STATE.invest.differe;
      document.querySelectorAll('#inv-dur-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.dur) === STATE.invest.years));
      document.querySelectorAll('#inv-subv-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.subv) === STATE.invest.subvPct));
      document.querySelectorAll('#inv-share-seg button').forEach(b => b.classList.toggle('active', Number(b.dataset.share) === STATE.invest.sharePct));
    }
    if (['std', 'ja', 'cert'].includes(params.get('fisc'))) {
      STATE.fiscMode = params.get('fisc');
      document.querySelectorAll('#fisc-seg button').forEach(b => b.classList.toggle('active', b.dataset.fisc === STATE.fiscMode));
    }
    if (params.get('phase') === 'an4_plus') setPhase('an4_plus');
    STATE.isCustomized = true;
    recalcAll();
  }
  if (v && VIEW_NAMES[v]) switchView(v);
  else if (fromShare) switchView('overview');
});
