/* ==========================================================================
   TerraRisk v2 — Moteur SaaS Interactif (100 % autonome, zéro dépendance JS)
   Formules vérifiées Phases 2, 3 & 4 · Graphiques SVG interactifs + Tooltips
   ========================================================================== */

const REF = {
  fc: {
    nTotal: 9.2,
    gnr: 3.16,
    stockProg: 0.35,
    stockAvance: 0.50,
    haiePgdh: 3.5,
    haieBois: 1.3
  },
  px: { azoteKgN: 1.25, gnrL: 1.15 },
  aides: {
    ecoBase: 46, ecoSup: 63,
    bonusHaies: 20,
    legGraines: 122, legFourr: 124,
    psePlaine: 45, pseBocage: 70,
    lbcT: 32,
    primeBle: 12, primeColza: 18, primeLait1000: 15,
    bonifPretPct: 0.60
  },
  cultures: {
    ble:     { nom: 'Blé tendre', rdt: 8.0, px: 205, n: 185, ift: 5.2, op: 420, str: 960, leg: false },
    colza:   { nom: 'Colza',      rdt: 3.8, px: 465, n: 165, ift: 6.4, op: 485, str: 960, leg: false },
    orge:    { nom: 'Orge',       rdt: 7.5, px: 190, n: 150, ift: 4.5, op: 380, str: 950, leg: false },
    mais:    { nom: 'Maïs grain', rdt: 9.5, px: 200, n: 155, ift: 2.6, op: 520, str: 990, leg: false },
    pois:    { nom: 'Pois',       rdt: 4.4, px: 245, n: 0,   ift: 4.1, op: 345, str: 920, leg: true  },
    feverole:{ nom: 'Féverole',   rdt: 4.2, px: 240, n: 0,   ift: 3.4, op: 325, str: 920, leg: true  }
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
  lastCalc: null,
  lastScore: null
};

const SVG_ICO = {
  shield: '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>',
  scale:  '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',
  bell:   '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  alert:  '<svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>',
  check:  '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>',
  trend:  '<svg class="icon icon-sm" viewBox="0 0 24 24"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>'
};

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

function percentile36m(key, val) {
  const arr = REF.hist.slice(-12).map(x => x[key]).sort((a, b) => a - b);
  const below = arr.filter(v => v <= val).length;
  return { pct: Math.round((below / arr.length) * 100), min: arr[0], max: arr[arr.length - 1] };
}

function paintAllSliders() {
  document.querySelectorAll('input[type="range"]').forEach(el => {
    const min = Number(el.min || 0);
    const max = Number(el.max || 100);
    const val = Number(el.value || 0);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    el.style.setProperty('--pct', `${Math.max(0, Math.min(100, pct))}%`);
  });
}

/* ---------- CALCUL PLAINE (Formule certifiée Phase 2) ---------- */
function readPlaineInputs() {
  return {
    sau: Number(document.getElementById('p-sau').value),
    legPct: Number(document.getElementById('p-leg').value),
    redN: Number(document.getElementById('p-azote').value),
    redIft: Number(document.getElementById('p-ift').value),
    ecoSup: document.getElementById('p-eco').checked,
    pse: document.getElementById('p-pse').checked,
    filiere: document.getElementById('p-filiere').checked,
    lbc: document.getElementById('p-lbc').checked,
    pret: document.getElementById('p-pret').checked
  };
}

function calcPlaine(inp, phase) {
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
  const rdtChocPct = phase === 'an1_3' ? (-7 * intensite) : (-1 * intensite);
  const rdtFactor = 1 + rdtChocPct / 100;
  const surcoutCouvertsHa = Math.round(45 * intensite);
  const econGnrHa = Math.round(22 * intensite);
  const couvertsHa = sau * (0.125 + 0.5625 * intensite);

  let ca = 0, charges = 0, nTotal = 0, nRef = 0, iftTot = 0, iftRef = 0, tBle = 0, tColza = 0, haLeg = 0;
  for (const [k, ha] of Object.entries(asso)) {
    const c = REF.cultures[k];
    const rdt = c.rdt * rdtFactor;
    const prod = ha * rdt;
    ca += prod * c.px;
    if (k === 'ble') tBle += prod;
    if (k === 'colza') tColza += prod;
    if (c.leg) haLeg += ha;
    const nHa = c.n * (1 - inp.redN / 100);
    nTotal += ha * nHa;
    const econPhyto = (inp.redIft / 100) * (c.ift * 28);
    const econGnr = econGnrHa * REF.px.gnrL;
    charges += ha * (nHa * REF.px.azoteKgN + c.op - econPhyto - econGnr + surcoutCouvertsHa + c.str);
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
      filiere = filBrut;
      lbc = lbcSolSeul;
      arbCarbone = `Anti-double-comptage Scope 3 : Prime filière immédiate (${fmtEur(filiere)}) sur blé/colza + LBC cantonné au stockage sols indépendant (${fmtEur(lbc)} sur ${fmtDec(co2Stock)} tCO₂).`;
    } else {
      filiere = 0;
      lbc = lbcBrut;
      arbCarbone = `LBC intégral retenu (${fmtEur(lbc)}) car supérieur à la prime filière.`;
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

  return {
    type: 'plaine', sau, ca, charges, margeHors, margeAvec, totalAides,
    bonusOverridden: false,
    aidesDetail: [
      { nom: inp.ecoSup ? 'Éco-régime' : 'Éco-régime', val: eco, tag: inp.ecoSup ? 'PAC Sup.' : 'PAC Base' },
      { nom: 'Aide Lég.', val: legAide, tag: 'PAC Couplée' },
      { nom: 'PSE Eau', val: pse, tag: 'AESN' },
      { nom: 'Scope 3', val: filiere, tag: 'Filière' },
      { nom: 'LBC Sols', val: lbc, tag: 'Carbone' },
      { nom: 'Prêt Vert', val: bonif, tag: 'Banque' }
    ],
    pmAvant, pmApres, pmRefS0: 195.7,
    unitePM: '€/t blé',
    nTotal, nBaissePct: nRef > 0 ? ((nRef - nTotal) / nRef) * 100 : 0,
    iftBaissePct: iftRef > 0 ? ((iftRef - iftTot) / iftRef) * 100 : 0,
    co2Total, co2Detail: { n: co2N, gnr: co2Gnr, stock: co2Stock },
    arbitrages: [arbCarbone].filter(Boolean),
    chargesAzote: nTotal * REF.px.azoteKgN,
    chargesGnr: sau * (95 - econGnrHa) * REF.px.gnrL,
    dpb: sau * 130,
    amortPourEBE: 48000 * (sau / 160),
    annuites: 42000 * (sau / 160)
  };
}

/* ---------- CALCUL BOCAGE (Formule certifiée Phase 2) ---------- */
function readBocageInputs() {
  return {
    sau: Number(document.getElementById('b-sau').value),
    laitKL: Number(document.getElementById('b-lait').value),
    haiesKm: Number(document.getElementById('b-haies').value),
    redSoja: Number(document.getElementById('b-soja').value),
    redN: Number(document.getElementById('b-azote').value),
    ecoSup: document.getElementById('b-eco').checked,
    bonusHaies: document.getElementById('b-bonushaies').checked,
    pse: document.getElementById('b-pse').checked,
    filiere: document.getElementById('b-filiere').checked,
    lbc: document.getElementById('b-lbc').checked,
    pret: document.getElementById('b-pret').checked
  };
}

function calcBocage(inp, phase) {
  const sau = inp.sau;
  const scaleLait = inp.laitKL / 700;
  const scaleSau = sau / 110;
  const intensite = Math.min(1, (inp.redSoja / 60 + inp.redN / 35) / 2);

  const volChocPct = phase === 'an1_3' ? (-5 * intensite) : (-2 * intensite);
  const volKL = inp.laitKL * (1 + volChocPct / 100);
  const prixLaitRef = 475;
  const caLait = volKL * prixLaitRef;

  const haLegFourr = Math.round(15 * scaleSau * (inp.redSoja / 60));
  const ratioCer = Math.max(0.4, 1 - (haLegFourr / (30 * scaleSau)));
  const caCer = 95 * scaleSau * ratioCer * 200;
  const caViande = 42000 * scaleLait;
  const ca = caLait + caCer + caViande;

  const chargesRef = inp.laitKL * 495 + (95 * scaleSau * 175) + (32000 * scaleLait);
  const econAlimParKL = (phase === 'an1_3' ? 14 : 26) * (inp.redSoja / 60);
  const econAlim = volKL * econAlimParKL;
  const chargesEngraisRef = 16500 * scaleSau;
  const econEngrais = chargesEngraisRef * (inp.redN / 100);
  const econCerSurf = (1 - ratioCer) * (95 * scaleSau * 110);
  const surcoutImpl = 5800 * scaleSau * (inp.redSoja / 60);
  const charges = chargesRef - econAlim - econEngrais - econCerSurf + surcoutImpl;

  const nEvite = 13200 * scaleSau * (inp.redN / 100);
  const co2N = (nEvite * REF.fc.nTotal) / 1000;
  const redEmprLait = 0.13 * (inp.redSoja / 60);
  const co2Troupeau = (volKL * 1000 * redEmprLait) / 1000;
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
      arbHaies = `Non-cumul PAC / PSE appliqué : PSE Herbe & Bocage AESN retenu (${fmtEur(mPse)}) car supérieur au Bonus Haies PAC (${fmtEur(mBonus)} bloqué).`;
    } else {
      pseRet = 0; bonusRet = mBonus;
      arbHaies = `Non-cumul PAC / PSE appliqué : Bonus Haies PAC retenu (${fmtEur(mBonus)}) > PSE (${fmtEur(mPse)}).`;
    }
  }

  const lbcBrut = inp.lbc ? co2Total * REF.aides.lbcT : 0;
  const filBrut = inp.filiere ? volKL * REF.aides.primeLait1000 : 0;
  let lbc = lbcBrut, filiere = filBrut, arbCarbone = null;
  if (inp.lbc && inp.filiere) {
    const lbcHaiesSeul = (co2Haies + co2Bois) * REF.aides.lbcT;
    if (filBrut + lbcHaiesSeul >= lbcBrut) {
      filiere = filBrut; lbc = lbcHaiesSeul;
      arbCarbone = `Anti-double-comptage Scope 3 : Prime lait immédiate (${fmtEur(filiere)}) + LBC Méthode Haies SYMBIOSE conservé séparément (${fmtEur(lbc)} sur ${fmtDec(co2Haies + co2Bois)} tCO₂ haies).`;
    } else {
      filiere = 0; lbc = lbcBrut;
      arbCarbone = `LBC CarbonAgri + Haies retenu (${fmtEur(lbc)}) > Prime lait.`;
    }
  }

  const encours = 130000 * scaleLait;
  const bonif = inp.pret ? encours * (REF.aides.bonifPretPct / 100) : 0;
  const totalAides = eco + legAide + bonusRet + pseRet + filiere + lbc + bonif;

  const margeHors = ca - charges;
  const margeAvec = margeHors + totalAides;
  const pmAvant = (charges - caCer - caViande) / volKL;
  const pmApres = (charges - caCer - caViande - totalAides) / volKL;

  return {
    type: 'bocage', sau, volKL, ca, caLait, caAutres: caCer + caViande, charges, margeHors, margeAvec, totalAides,
    bonusOverridden,
    aidesDetail: [
      { nom: 'Éco-régime', val: eco, tag: inp.ecoSup ? 'PAC Sup.' : 'PAC Base' },
      { nom: 'Méteils', val: legAide, tag: 'PAC Fourr.' },
      { nom: pseRet > 0 ? 'PSE Bocage' : 'Bonus Haies', val: pseRet > 0 ? pseRet : bonusRet, tag: pseRet > 0 ? 'AESN' : 'PAC' },
      { nom: 'Prime Lait', val: filiere, tag: 'Scope 3' },
      { nom: 'LBC Haies', val: lbc, tag: 'SYMBIOSE' },
      { nom: 'Prêt Vert', val: bonif, tag: 'Banque' }
    ],
    pmAvant, pmApres, pmRefS0: 470.1,
    unitePM: '€/1 000 L',
    sojaEviteT: 48 * scaleLait * (inp.redSoja / 100),
    nBaissePct: inp.redN,
    haiesKm: inp.haiesKm,
    co2Total, co2Detail: { n: co2N, troupeau: co2Troupeau, haies: co2Haies + co2Bois },
    arbitrages: [arbHaies, arbCarbone].filter(Boolean),
    chargesAlim: volKL * Math.max(60, 125 - econAlimParKL),
    chargesEngrais: chargesEngraisRef * (1 - inp.redN / 100),
    autonomieFactor: Math.max(0.55, 1 - 0.45 * intensite),
    dpb: sau * 130,
    amortPourEBE: 46000 * scaleLait,
    annuites: 44000 * scaleLait
  };
}

/* ---------- STRESS-TESTS & SCORE ---------- */
function evalStress(calc, tauxCouvPct, choc) {
  const couv = tauxCouvPct / 100;
  let margeChoc = 0;
  if (calc.type === 'plaine') {
    const volF = 1 + choc.dRdt;
    const partCouv = Math.min(couv, volF);
    const partSpot = Math.max(0, volF - partCouv);
    const caChoc = calc.ca * (partCouv * 1.0 + partSpot * (1 + choc.dPrix));
    const surN = calc.chargesAzote * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const surG = calc.chargesGnr * (choc.dIntr * 0.625);
    margeChoc = (caChoc - (calc.charges + surN + surG)) + calc.totalAides;
  } else {
    const caLaitChoc = calc.caLait * (1 + choc.dPrix) * (1 + choc.dRdt);
    const surAlim = calc.chargesAlim * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const surEng = calc.chargesEngrais * (1 - Math.min(0.5, couv)) * choc.dIntr;
    const fourrage = (choc.fourrage || 0) * calc.autonomieFactor;
    margeChoc = (caLaitChoc + calc.caAutres - (calc.charges + surAlim + surEng + fourrage)) + calc.totalAides;
  }
  const ebe = margeChoc + calc.dpb + calc.amortPourEBE;
  const dscr = Number((ebe / calc.annuites).toFixed(2));
  const statut = dscr >= 1.25 ? 'green' : (dscr >= 1.0 ? 'orange' : 'red');
  const label = dscr >= 1.25 ? 'Bancable' : (dscr >= 1.0 ? 'Vigilance' : 'Ligne trésorerie');
  return { margeChoc, ebe, dscr, statut, label };
}

function getStandardChocs(type) {
  if (type === 'plaine') {
    return [
      { id: 'base', short: 'Situation de base', nom: 'Situation de base', dPrix: 0, dRdt: 0, dIntr: 0, fourrage: 0 },
      { id: 'prix', short: 'Choc Prix (-25 %)', nom: 'Choc 1 : Chute prix grains (-25 %)', dPrix: -0.25, dRdt: 0, dIntr: 0, fourrage: 0 },
      { id: 'climat', short: 'Choc Climat (-20 % rdt)', nom: 'Choc 2 : Aléa climatique (-20 % rendement)', dPrix: 0, dRdt: -0.20, dIntr: 0, fourrage: 0 },
      { id: 'intrants', short: 'Choc Intrants (+40 % N)', nom: 'Choc 3 : Tension intrants (+40 % azote)', dPrix: 0, dRdt: 0, dIntr: 0.40, fourrage: 0 },
      { id: 'double', short: 'Double Crise', nom: 'Choc 4 : Double crise (-15 % px, -15 % rdt, +15 % intr.)', dPrix: -0.15, dRdt: -0.15, dIntr: 0.15, fourrage: 0 }
    ];
  }
  return [
    { id: 'base', short: 'Situation de base', nom: 'Situation de base', dPrix: 0, dRdt: 0, dIntr: 0, fourrage: 0 },
    { id: 'prix', short: 'Choc Lait (-15 %)', nom: 'Choc 1 : Chute prix lait (-15 %, -71 €/kL)', dPrix: -0.15, dRdt: 0, dIntr: 0, fourrage: 0 },
    { id: 'climat', short: 'Sécheresse (-8 % + 12 k€)', nom: 'Choc 2 : Sécheresse (-8 % lait + 12 k€ fourrage)', dPrix: 0, dRdt: -0.08, dIntr: 0.10, fourrage: 12000 },
    { id: 'intrants', short: 'Effet ciseaux (+35 %)', nom: 'Choc 3 : Effet ciseaux (+35 % soja & azote)', dPrix: 0, dRdt: 0, dIntr: 0.35, fourrage: 0 },
    { id: 'double', short: 'Crise combinée', nom: 'Choc 4 : Crise combinée (-10 % lait, +25 % alim, +8 k€)', dPrix: -0.10, dRdt: -0.04, dIntr: 0.25, fourrage: 8000 }
  ];
}

function computeScore(calc, tauxCouvPct) {
  const chocs = getStandardChocs(calc.type).slice(1);
  const dscrs = chocs.map(c => evalStress(calc, tauxCouvPct, c).dscr);
  const moyDscr = dscrs.reduce((s, v) => s + v, 0) / dscrs.length;

  let scoreMarge = 0;
  if (calc.type === 'plaine') {
    scoreMarge = Math.min(40, Math.max(0, Math.round(((220 - calc.pmApres) / 45) * 40)));
  } else {
    scoreMarge = Math.min(40, Math.max(0, Math.round(((510 - calc.pmApres) / 80) * 40)));
  }
  const scoreStress = Math.min(35, Math.max(0, Math.round((moyDscr / 1.5) * 35)));
  const scoreImpact = Math.min(25, Math.round((calc.co2Total / 160) * 25));
  return { total: scoreMarge + scoreStress + scoreImpact, scoreMarge, scoreStress, scoreImpact, moyDscr };
}

function getS0Calc(calc) {
  return calc.type === 'plaine'
    ? calcPlaine({ sau: calc.sau, legPct: 0, redN: 0, redIft: 0, ecoSup: false, pse: false, filiere: false, lbc: false, pret: false }, STATE.phase)
    : calcBocage({ sau: calc.sau, laitKL: Number(document.getElementById('b-lait').value), haiesKm: calc.haiesKm, redSoja: 0, redN: 0, ecoSup: false, bonusHaies: false, pse: false, filiere: false, lbc: false, pret: false }, STATE.phase);
}

/* ---------- GRAPHIQUE 1 : CASCADE WATERFALL INTERACTIF ---------- */
function renderWaterfallInto(calc, containerId, tooltipId) {
  const container = document.getElementById(containerId);
  const tooltip = document.getElementById(tooltipId);
  if (!container) return;

  const items = [
    { lbl: 'Marge brute', val: calc.margeHors, type: 'start', tag: 'Hors aides' },
    ...calc.aidesDetail.filter(a => Math.round(a.val) > 0).map(a => ({ lbl: a.nom, val: a.val, type: 'add', tag: a.tag })),
    { lbl: 'Marge Nette', val: calc.margeAvec, type: 'total', tag: 'TerraRisk' }
  ];

  let running = 0;
  const bars = items.map(it => {
    if (it.type === 'start') {
      running = it.val;
      return { ...it, y0: Math.min(0, it.val), y1: Math.max(0, it.val), endLevel: running };
    }
    if (it.type === 'total') {
      return { ...it, y0: Math.min(0, it.val), y1: Math.max(0, it.val), endLevel: it.val };
    }
    const prev = running;
    running += it.val;
    return { ...it, y0: prev, y1: running, endLevel: running };
  });

  const allY = bars.flatMap(b => [b.y0, b.y1, 0]);
  const rawMax = Math.max(...allY, 15000);
  const rawMin = Math.min(...allY, -5000);
  const span = rawMax - rawMin;
  const tickStep = span > 45000 ? 15000 : (span > 24000 ? 10000 : 5000);
  const maxVal = Math.ceil((rawMax * 1.12) / tickStep) * tickStep;
  const minVal = Math.floor((rawMin * 1.15) / tickStep) * tickStep;
  const W = 740, H = 262, padL = 52, padR = 16, padT = 24, padB = 38;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const yScale = v => padT + ((maxVal - v) / (maxVal - minVal)) * plotH;
  const yZero = yScale(0);
  const step = plotW / bars.length;
  const barW = Math.min(58, step * 0.56);

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  for (let tv = minVal; tv <= maxVal; tv += tickStep) {
    const ty = yScale(tv);
    const isZero = tv === 0;
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="${isZero ? 'rgba(13,31,25,0.5)' : 'rgba(13,31,25,0.08)'}" stroke-width="${isZero ? '1.3' : '1'}"/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 4).toFixed(1)}" text-anchor="end" font-size="10.5" font-family="Plus Jakarta Sans, sans-serif" font-weight="${isZero ? '700' : '600'}" fill="${isZero ? '#0D1F19' : '#6C7D77'}">${tv === 0 ? '0' : (tv / 1000) + 'k'}</text>`;
  }

  // Bridge connector lines
  for (let idx = 0; idx < bars.length - 1; idx++) {
    const b = bars[idx];
    const x1 = padL + idx * step + step / 2 + barW / 2;
    const x2 = padL + (idx + 1) * step + step / 2 - barW / 2;
    const yConn = yScale(b.endLevel);
    svg += `<line x1="${x1.toFixed(1)}" y1="${yConn.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${yConn.toFixed(1)}" stroke="rgba(13,31,25,0.22)" stroke-width="1" stroke-dasharray="3 3"/>`;
  }

  bars.forEach((b, idx) => {
    const cx = padL + idx * step + step / 2;
    const x = cx - barW / 2;
    const top = yScale(Math.max(b.y0, b.y1));
    const bot = yScale(Math.min(b.y0, b.y1));
    const h = Math.max(4, bot - top);
    let fill = '#1E824C';
    if (b.type === 'start') fill = b.val < 0 ? '#C83232' : '#10253A';
    if (b.type === 'total') fill = b.val >= 0 ? '#0C231B' : '#C83232';

    svg += `<g class="wf-bar" data-idx="${idx}" style="cursor:pointer;">`;
    svg += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="6" fill="${fill}" opacity="0.94" />`;
    const valTxt = b.type === 'add' ? `+${(b.val / 1000).toFixed(1)}k` : `${(b.val / 1000).toFixed(1)}k`;
    const lblY = b.val < 0 && b.type !== 'add' ? bot + 14 : top - 7;
    svg += `<text x="${cx.toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif" fill="${fill}">${valTxt}</text>`;
    svg += `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.2" font-weight="600" fill="#465751">${b.lbl}</text>`;
    svg += `</g>`;
  });

  svg += `</svg>`;
  container.innerHTML = svg;

  // Bind interactive hover tooltips
  const wrap = container.parentElement;
  container.querySelectorAll('.wf-bar').forEach(g => {
    g.addEventListener('mouseenter', () => {
      const b = bars[Number(g.dataset.idx)];
      g.querySelector('rect').setAttribute('opacity', '1');
      const perUnit = calc.type === 'plaine'
        ? `${Math.round(b.val / calc.sau)} €/ha`
        : `${Math.round(b.val / calc.volKL)} €/1 000 L`;
      const share = (b.type === 'add' && calc.totalAides > 0)
        ? ` · ${Math.round((b.val / calc.totalAides) * 100)} % des aides`
        : '';
      tooltip.innerHTML = `<strong>${b.lbl} (${b.tag})</strong><div class="tt-val">${fmtSigned(b.val)} / an</div><div style="opacity:0.78;margin-top:2px;">${perUnit}${share}</div>`;
      tooltip.classList.add('show');
    });
    g.addEventListener('mousemove', (e) => {
      const rect = wrap.getBoundingClientRect();
      tooltip.style.left = `${Math.max(85, Math.min(rect.width - 85, e.clientX - rect.left))}px`;
      tooltip.style.top = `${Math.max(46, e.clientY - rect.top - 8)}px`;
    });
    g.addEventListener('mouseleave', () => {
      g.querySelector('rect').setAttribute('opacity', '0.94');
      tooltip.classList.remove('show');
    });
  });
}

/* ---------- GRAPHIQUE 2 : HISTORIQUE MARCHÉS 2021-2026 + CROSSHAIR ---------- */
function renderMarketChart(calc) {
  const sKey = STATE.marketSeries;
  const metaMap = {
    ble:   { titre: 'Blé tendre MATIF vs Net Ferme Calvados', unite: '€/t', color: '#0C231B', base: -22, pm: calc.type === 'plaine' ? calc.pmApres : null },
    colza: { titre: 'Colza Euronext / MATIF', unite: '€/t', color: '#10492E', base: -20, pm: null },
    azote: { titre: 'Ammonitrate 33,5 % (effet MACF 2026)', unite: '€/t', color: '#C83232', base: 0, pm: null },
    lait:  { titre: 'Prix du lait standard 38-32 France', unite: '€/1 000 L', color: '#16794B', base: 0, pm: calc.type === 'bocage' ? calc.pmApres : null },
    soja:  { titre: 'Tourteau de soja Montoir', unite: '€/t', color: '#C88A2B', base: 0, pm: null }
  };
  const m = metaMap[sKey];
  const vals = REF.hist.map(x => x[sKey]);
  const netVals = m.base !== 0 ? vals.map(v => v + m.base) : null;
  const all = [...vals, ...(netVals || []), ...(m.pm ? [m.pm, m.pm + 25] : [])];
  const maxV = Math.max(...all) * 1.08;
  const minV = Math.min(...all) * 0.90;

  const W = 620, H = 266, padL = 52, padR = 18, padT = 22, padB = 34;
  const pW = W - padL - padR, pH = H - padT - padB;
  const xS = i => padL + (i / (REF.hist.length - 1)) * pW;
  const yS = v => padT + ((maxV - v) / (maxV - minV)) * pH;

  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mktGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${m.color}" stop-opacity="0.16" />
        <stop offset="100%" stop-color="${m.color}" stop-opacity="0.01" />
      </linearGradient>
    </defs>`;

  for (let i = 0; i <= 4; i++) {
    const tv = minV + (i / 4) * (maxV - minV);
    const ty = yS(tv);
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${W - padR}" y2="${ty.toFixed(1)}" stroke="rgba(13,31,25,0.08)" stroke-width="1"/>`;
    svg += `<text x="${padL - 8}" y="${(ty + 4).toFixed(1)}" text-anchor="end" font-size="10" font-family="JetBrains Mono, monospace" fill="#6C7D77">${Math.round(tv)}</text>`;
  }

  if (m.pm) {
    const yPm = yS(m.pm);
    svg += `<rect x="${padL}" y="${padT}" width="${pW}" height="${Math.max(0, yPm - padT).toFixed(1)}" fill="#ECFDF5" opacity="0.6"/>`;
    svg += `<line x1="${padL}" y1="${yPm.toFixed(1)}" x2="${W - padR}" y2="${yPm.toFixed(1)}" stroke="#C88A2B" stroke-width="1.8" stroke-dasharray="6 4"/>`;
  }

  const linePts = vals.map((v, i) => `${xS(i).toFixed(1)},${yS(v).toFixed(1)}`);
  const areaD = `M${xS(0).toFixed(1)},${(padT + pH).toFixed(1)} L${linePts.join(' L')} L${xS(vals.length - 1).toFixed(1)},${(padT + pH).toFixed(1)} Z`;
  svg += `<path d="${areaD}" fill="url(#mktGrad)" />`;
  svg += `<path d="M${linePts.join(' L')}" fill="none" stroke="${m.color}" stroke-width="2.4" stroke-linejoin="round"/>`;

  if (netVals) {
    const netPts = netVals.map((v, i) => `${xS(i).toFixed(1)},${yS(v).toFixed(1)}`);
    svg += `<path d="M${netPts.join(' L')}" fill="none" stroke="#16794B" stroke-width="2" stroke-dasharray="4 3"/>`;
  }

  // Opaque pill badge for Point mort placed cleanly in top-left open space (zero curve touch)
  if (m.pm) {
    const yPm = yS(m.pm);
    const pillTxt = `Point mort : ${fmtDec(m.pm)} ${m.unite}`;
    const pillW = Math.max(154, pillTxt.length * 6.5);
    const pillY = Math.max(padT + 2, yPm - 24);
    svg += `<rect x="${(padL + 6).toFixed(1)}" y="${pillY.toFixed(1)}" width="${pillW.toFixed(1)}" height="20" rx="6" fill="#FFFBEB" stroke="#D97706" stroke-width="1"/>`;
    svg += `<text x="${(padL + 13).toFixed(1)}" y="${(pillY + 13.5).toFixed(1)}" font-size="10" font-weight="700" font-family="Plus Jakarta Sans, sans-serif" fill="#9A6516">${pillTxt}</text>`;
  }

  REF.hist.forEach((h, i) => {
    if (i % 4 === 0 || i === REF.hist.length - 1) {
      svg += `<text x="${xS(i).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono, monospace" fill="#6C7D77">${h.p}</text>`;
    }
  });

  // Crosshair elements (hidden by default)
  svg += `<line id="mkt-ch-line" x1="0" y1="${padT}" x2="0" y2="${padT + pH}" stroke="#0C231B" stroke-width="1" stroke-dasharray="3 3" opacity="0"/>`;
  svg += `<circle id="mkt-ch-dot" cx="0" cy="0" r="5" fill="#FFFFFF" stroke="${m.color}" stroke-width="2.5" opacity="0"/>`;

  // End marker
  const lastI = REF.hist.length - 1;
  const lastV = netVals ? netVals[lastI] : vals[lastI];
  svg += `<circle cx="${xS(lastI).toFixed(1)}" cy="${yS(lastV).toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="#16794B" stroke-width="2.5"/>`;

  // Interactive hover zone
  svg += `<rect id="mkt-hit" x="${padL}" y="${padT}" width="${pW}" height="${pH}" fill="transparent" style="cursor:crosshair;"/>`;
  svg += `</svg>`;

  const box = document.getElementById('chart-market');
  const tt = document.getElementById('tt-market');
  const wrap = document.getElementById('chart-market-wrap');
  box.innerHTML = svg;

  document.getElementById('chart-market-legend').innerHTML = `
    <span class="legend-item"><i class="legend-swatch" style="background:${m.color}"></i>${m.titre}</span>
    ${netVals ? `<span class="legend-item"><i class="legend-swatch" style="background:#16794B"></i>Net ferme Calvados (base ${m.base} €/t)</span>` : ''}
    ${m.pm ? `<span class="legend-item"><i class="legend-swatch" style="background:#C88A2B"></i>Point mort TerraRisk (${fmtDec(m.pm)} ${m.unite})</span>` : ''}
  `;

  // Crosshair interaction
  const hit = document.getElementById('mkt-hit');
  const chLine = document.getElementById('mkt-ch-line');
  const chDot = document.getElementById('mkt-ch-dot');
  const svgEl = box.querySelector('svg');

  hit.addEventListener('mousemove', (e) => {
    const svgRect = svgEl.getBoundingClientRect();
    const relX = ((e.clientX - svgRect.left) / svgRect.width) * W;
    const idx = Math.max(0, Math.min(REF.hist.length - 1, Math.round(((relX - padL) / pW) * (REF.hist.length - 1))));
    const cx = xS(idx);
    const val = vals[idx];
    const netV = netVals ? netVals[idx] : val;
    const cy = yS(val);

    chLine.setAttribute('x1', cx);
    chLine.setAttribute('x2', cx);
    chLine.setAttribute('opacity', '0.55');
    chDot.setAttribute('cx', cx);
    chDot.setAttribute('cy', cy);
    chDot.setAttribute('opacity', '1');

    const deltaPm = m.pm ? (netV - m.pm) : null;
    tt.innerHTML = `
      <strong>Trimestre ${REF.hist[idx].p}</strong>
      <div class="tt-val">${val} ${m.unite}</div>
      ${netVals ? `<div style="opacity:0.85;">Net ferme 14 : <strong>${netV} ${m.unite}</strong></div>` : ''}
      ${deltaPm !== null ? `<div style="margin-top:2px;color:${deltaPm >= 0 ? '#6EE7B7' : '#FCA5A5'};">${deltaPm >= 0 ? '+' : ''}${fmtDec(deltaPm)} vs point mort</div>` : ''}
    `;
    const wRect = wrap.getBoundingClientRect();
    tt.style.left = `${Math.max(85, Math.min(wRect.width - 85, e.clientX - wRect.left))}px`;
    tt.style.top = `${Math.max(46, e.clientY - wRect.top - 10)}px`;
    tt.classList.add('show');
  });

  hit.addEventListener('mouseleave', () => {
    chLine.setAttribute('opacity', '0');
    chDot.setAttribute('opacity', '0');
    tt.classList.remove('show');
  });
}

/* ---------- ALERTES & PALIERS COOPÉRATIVES ---------- */
function buildAlertsData(calc) {
  const azStats = percentile36m('azote', 560);
  const sjStats = percentile36m('soja', 462);
  const alerts = [];
  let tableHtml = '';

  if (calc.type === 'plaine') {
    const px = STATE.radarPrixPlaine;
    const pm = calc.pmApres;
    const paliers = [
      { tr: 'Palier 1 (20 %)', cum: 20, s: pm + 15, out: 'Contrat prix ferme coopérative (ex. Agrial)' },
      { tr: 'Palier 2 (+20 %)', cum: 40, s: pm + 30, out: 'Prix ferme ou prix moyen coopérative' },
      { tr: 'Palier 3 (+20 %)', cum: 60, s: pm + 45, out: 'Prix ferme ou Prix Minimum Garanti (PMG)' },
      { tr: 'Palier 4 (+20 %)', cum: 80, s: pm + 65, out: 'Plafond 80 % avant moisson (tampon rendement)' }
    ];
    const atteints = paliers.filter(p => px >= p.s);
    const cible = atteints.length ? atteints[atteints.length - 1].cum : 0;

    if (cible > STATE.radarCouv) {
      alerts.push({ cls: 'success', ico: 'bell', title: 'Action sécurisation recommandée', body: `Le blé net ferme (${px} €/t) dépasse votre Palier ${atteints.length} (${fmtDec(atteints[atteints.length - 1].s)} €/t). Passer la couverture de <strong>${STATE.radarCouv} % à ${cible} % (+${cible - STATE.radarCouv} %)</strong> via contrat coopérative.` });
    } else if (px < pm) {
      alerts.push({ cls: 'danger', ico: 'alert', title: `Cours sous le point mort (${px} €/t < ${fmtDec(pm)} €/t)`, body: `Éviter toute vente à perte sur le spot ; votre couverture déjà prise (${STATE.radarCouv} %) protège votre trésorerie.` });
    } else {
      alerts.push({ cls: 'info', ico: 'check', title: 'Plan de vente maîtrisé', body: `Couverture actuelle (${STATE.radarCouv} %) alignée avec le cours (${px} €/t). Marge unitaire actuelle : <strong>+${fmtDec(px - pm)} €/t</strong> au-dessus du point mort.` });
    }
    alerts.push({ cls: 'warn', ico: 'trend', title: `Radar Engrais Azoté — ${azStats.pct}e percentile (560 €/t · MACF 2026)`, body: `Fractionner les achats d'ammonitrate et capitaliser sur la réduction structurelle de -${Math.round(calc.nBaissePct)} % d'azote minéral.` });

    tableHtml = `<table><thead><tr><th>Tranche</th><th class="num">Seuil net ferme</th><th class="num">Cumul</th><th>Statut</th><th>Outil coopérative</th></tr></thead><tbody>`;
    paliers.forEach(p => {
      const done = STATE.radarCouv >= p.cum;
      const hit = px >= p.s;
      const badge = done ? `<span class="pill green"><span class="dot"></span>Couvert</span>`
        : (hit ? `<span class="pill orange"><span class="dot"></span>À sécuriser</span>`
          : `<span class="pill neutral"><span class="dot"></span>En veille</span>`);
      tableHtml += `<tr><td><strong>${p.tr}</strong></td><td class="num">${fmtDec(p.s)} €/t</td><td class="num">${p.cum} %</td><td>${badge}</td><td>${p.out}</td></tr>`;
    });
    tableHtml += `</tbody></table>`;
  } else {
    const pxL = STATE.radarPrixBocage;
    const pmL = calc.pmApres;
    const diff = pxL - pmL;
    if (diff >= 20) {
      alerts.push({ cls: 'success', ico: 'check', title: `Marge lait sécurisée (+${fmtDec(diff)} €/1 000 L)`, body: `Provisionner 10 €/1 000 L en réserve sécheresse fourragère pour lisser l'année suivante.` });
    } else if (diff >= -3) {
      alerts.push({ cls: 'warn', ico: 'scale', title: `Équilibre maintenu en tension lait 2026 (${diff >= 0 ? '+' : ''}${fmtDec(diff)} €/kL)`, body: `Là où le conventionnel S0 perd -18 €/1 000 L (PM 470,1 €), TerraRisk maintient l'équilibre dès les Années 1–3.` });
    } else {
      alerts.push({ cls: 'danger', ico: 'alert', title: `Alerte effet ciseaux (${fmtDec(diff)} €/1 000 L sous point mort)`, body: `Activer les aides PSE/Filière et sécuriser un contrat lait pluriannuel indexé IPAMPA (Loi EGalim).` });
    }
    alerts.push({ cls: 'warn', ico: 'trend', title: `Tourteau Soja ${sjStats.pct}e percentile (462 €/t) & Azote ${azStats.pct}e perc.`, body: `Vos méteils/prairies (-${fmtDec(calc.sojaEviteT)} t de soja/an) agissent comme une couverture physique immédiate. Bloquer 50 % des concentrés résiduels sous 410 €/t.` });

    tableHtml = `<table><thead><tr><th>Levier Bocage</th><th>Indicateur Déc. 2026</th><th>Action recommandée TerraRisk</th></tr></thead><tbody>
      <tr><td><strong>Lait livré (${Math.round(calc.volKL)} kL)</strong></td><td class="mono">${pxL} €/kL vs PM ${fmtDec(pmL)} €</td><td>Contrat pluriannuel EGalim indexé IPAMPA + Prime Scope 3</td></tr>
      <tr><td><strong>Tourteau de soja</strong></td><td class="mono">462 €/t (${sjStats.pct}e perc.)</td><td>Substitué par autonomie protéique (-${fmtDec(calc.sojaEviteT)} t/an)</td></tr>
      <tr><td><strong>Aléa sécheresse</strong></td><td>Risque fourrage estival</td><td>Ligne bancaire verte 15 k€ + valorisation ${calc.haiesKm} km de haies (SYMBIOSE)</td></tr>
    </tbody></table>`;
  }
  return { alerts, tableHtml };
}

function renderAlertsMarkup(alerts) {
  return alerts.map(a => `
    <div class="callout ${a.cls}">
      <div class="callout-ico">${SVG_ICO[a.ico] || SVG_ICO.shield}</div>
      <div><strong>${a.title}</strong><br/>${a.body}</div>
    </div>
  `).join('');
}

/* ---------- STRESS-TESTS BANCAIRES ---------- */
function renderStressTests(calc) {
  const s0Calc = getS0Calc(calc);
  const liveChoc = {
    dPrix: STATE.stressPrix / 100,
    dRdt: STATE.stressRdt / 100,
    dIntr: STATE.stressIntr / 100,
    fourrage: (calc.type === 'bocage' && STATE.stressRdt < 0) ? Math.round(Math.abs(STATE.stressRdt) * 1500) : 0
  };

  const liveS0 = evalStress(s0Calc, 0, liveChoc);
  const liveUser = evalStress(calc, STATE.radarCouv, liveChoc);
  const gainEBE = liveUser.ebe - liveS0.ebe;

  const bCls = liveUser.statut === 'green' ? 'success' : (liveUser.statut === 'orange' ? 'warn' : 'danger');
  let recoBanque = '';
  if (liveUser.dscr < 1.0) {
    const besoinLigne = Math.max(5000, Math.ceil((calc.annuites - liveUser.ebe) / 5000) * 5000);
    recoBanque = ` Recommandation bancaire transparente : calibrer une ligne de trésorerie verte de <strong>${fmtEur(besoinLigne)}</strong> (vous préservez déjà <strong>${fmtSigned(gainEBE)} d'EBE</strong> face au conventionnel S0).`;
  } else {
    recoBanque = ` Annuités bancaires (${fmtEur(calc.annuites)}) <strong>100 % couvertes</strong> (+${fmtEur(gainEBE)} d'EBE préservé face au conventionnel S0).`;
  }

  document.getElementById('stress-live-banner').innerHTML = `
    <div class="callout ${bCls}" style="margin:0;">
      <div class="callout-ico">${liveUser.statut === 'green' ? SVG_ICO.check : SVG_ICO.alert}</div>
      <div><strong>Simulation active : DSCR = ${fmtDec(liveUser.dscr, 2)}×</strong> (EBE ${fmtEur(liveUser.ebe)} vs S0 ${fmtEur(liveS0.ebe)}).${recoBanque}</div>
    </div>`;

  const chocs = getStandardChocs(calc.type);
  let html = `<table><thead><tr><th>Scénario de coup dur</th><th class="num">S0 Conventionnel</th><th class="num">Votre Ferme TerraRisk (${STATE.radarCouv} % couv.)</th><th class="num">EBE préservé</th><th>Verdict bancaire</th></tr></thead><tbody>`;
  let barsHtml = '';

  chocs.forEach(c => {
    const r0 = evalStress(s0Calc, 0, c);
    const rU = evalStress(calc, STATE.radarCouv, c);
    const diff = rU.ebe - r0.ebe;
    html += `<tr class="${c.id === STATE.chocPreset ? 'highlight' : ''}">
      <td><strong>${c.nom}</strong></td>
      <td class="num">${fmtEur(r0.ebe)} · <span class="pill ${r0.statut}">${fmtDec(r0.dscr, 2)}×</span></td>
      <td class="num"><strong>${fmtEur(rU.ebe)}</strong> · <span class="pill ${rU.statut}">${fmtDec(rU.dscr, 2)}×</span></td>
      <td class="num" style="color:var(--forest);font-weight:700;">${fmtSigned(diff)}</td>
      <td><span class="pill ${rU.statut}"><span class="dot"></span>${rU.label}</span></td>
    </tr>`;

    if (c.id !== 'base') {
      const pct = Math.max(4, Math.min(100, (rU.dscr / 2.2) * 100));
      barsHtml += `
        <div class="dscr-row">
          <div class="dscr-row-top">
            <strong>${c.short}</strong>
            <span class="mono" style="font-size:0.78rem;">S0 ${fmtDec(r0.dscr, 2)}× → <span class="pill ${rU.statut}" style="padding:2px 7px;">${fmtDec(rU.dscr, 2)}×</span></span>
          </div>
          <div class="dscr-track">
            <div class="dscr-fill ${rU.statut}" style="width:${pct.toFixed(1)}%;"></div>
            <div class="dscr-marker" style="left:45.45%;" data-lbl="1,0×"></div>
            <div class="dscr-marker" style="left:56.82%;" data-lbl="1,25×"></div>
          </div>
        </div>`;
    }
  });
  html += `</tbody></table>`;
  document.getElementById('stress-table-wrap').innerHTML = html;
  document.getElementById('ov-dscr-bars').innerHTML = barsHtml;

  // Update top status pill
  const allStresses = chocs.slice(1).map(c => evalStress(calc, STATE.radarCouv, c));
  const minDscr = Math.min(...allStresses.map(s => s.dscr));
  const topPill = document.getElementById('top-status-pill');
  if (minDscr >= 1.0) {
    topPill.className = 'pill green btn-hide-sm';
    topPill.innerHTML = `<span class="dot"></span> 0 défaut sur 4 stress-tests (min ${fmtDec(minDscr, 2)}×)`;
  } else {
    topPill.className = 'pill orange btn-hide-sm';
    topPill.innerHTML = `<span class="dot"></span> Choc extrême : ligne verte 15 k€ reco.`;
  }
}

/* ---------- PASSEPORT TRANSITION BANKABLE ---------- */
function renderPassport(calc, score) {
  const s0Calc = getS0Calc(calc);
  const chocs = getStandardChocs(calc.type);
  const rowsStress = chocs.map(c => {
    const r0 = evalStress(s0Calc, 0, c);
    const rU = evalStress(calc, STATE.radarCouv, c);
    return `<tr><td>${c.nom}</td><td class="num">${fmtEur(r0.ebe)} (${fmtDec(r0.dscr, 2)}×)</td><td class="num"><strong>${fmtEur(rU.ebe)} (${fmtDec(rU.dscr, 2)}×)</strong></td><td><span class="pill ${rU.statut}">${rU.label}</span></td></tr>`;
  }).join('');

  const rowsAides = calc.aidesDetail.filter(a => Math.round(a.val) > 0)
    .map(a => `<tr><td><strong>${a.nom}</strong> <span class="pill neutral" style="margin-left:6px;">${a.tag}</span></td><td class="num"><strong>${fmtEur(a.val)} / an</strong></td></tr>`).join('');

  const farmLabel = calc.type === 'plaine'
    ? `Exploitation type Plaine de Caen / Falaise — ${calc.sau} ha Grandes Cultures`
    : `Exploitation type Bocage Calvadosien — ${calc.sau} ha · ${Math.round(calc.volKL)} kL livrés (base ${document.getElementById('b-lait').value} kL) · ${calc.haiesKm} km de haies`;

  const verdictTxt = score.total >= 80
    ? 'DOSSIER TRÈS BANCABLE — Éligible Prêt Transition Vert à taux bonifié'
    : score.total >= 65
      ? 'DOSSIER BANCABLE — Recommandation : associer une ligne de trésorerie verte de 15 k€ (aléa marché lait)'
      : 'DOSSIER À SÉCURISER — Activer l\'empilement des aides environnementales et la couverture par paliers';

  document.getElementById('passport-content').innerHTML = `
    <div class="passport-head">
      <img src="assets/logo_terrarisk_officiel.png" alt="TerraRisk AgriFinTech" />
      <div class="passport-title-block">
        <h2>PASSEPORT « TRANSITION BANKABLE »</h2>
        <p>Réf. TR-14-2027-001 · Territoire pilote : Calvados (Normandie) · Horizon : ${STATE.phase === 'an1_3' ? 'Années 1–3 (Transition prudente)' : 'Années 4+ (Régime stabilisé)'}</p>
        <p><strong>${farmLabel}</strong></p>
      </div>
    </div>

    <div class="callout ${score.total >= 65 ? 'success' : 'warn'}">
      <div class="callout-ico">${SVG_ICO.shield}</div>
      <div><strong>VERDICT SYNTHÉTIQUE : Score de Résilience TerraRisk ${score.total} / 100</strong> — ${verdictTxt}.<br/>
      <span style="font-size:0.78rem;">Détail du score : Marge &amp; Point Mort ${score.scoreMarge}/40 · Résistance Stress-Tests ${score.scoreStress}/35 · Impact Carbone/Agroécologie ${score.scoreImpact}/25.</span></div>
    </div>

    <div class="passport-section">
      <h4>1. Synthèse Financière &amp; Impact Environnemental Mesurable</h4>
      <div class="kpi-grid" style="margin-bottom:0;">
        <div class="kpi-card is-red"><div class="kpi-top"><span class="kpi-label">Marge hors aides</span></div><div class="kpi-value ${calc.margeHors < 0 ? 'neg' : ''}">${fmtSigned(calc.margeHors)}</div><div class="kpi-foot">Effet brut transition</div></div>
        <div class="kpi-card is-green"><div class="kpi-top"><span class="kpi-label">Aides arbitrées</span></div><div class="kpi-value pos">${fmtEur(calc.totalAides)}</div><div class="kpi-foot">Zéro double comptage</div></div>
        <div class="kpi-card is-green"><div class="kpi-top"><span class="kpi-label">Marge TerraRisk</span></div><div class="kpi-value pos">${fmtSigned(calc.margeAvec)}</div><div class="kpi-foot">Hors DPB de base</div></div>
        <div class="kpi-card is-gold"><div class="kpi-top"><span class="kpi-label">Point Mort abaissé</span></div><div class="kpi-value" style="font-size:1.25rem;">${fmtDec(calc.pmApres)} ${calc.unitePM}</div><div class="kpi-foot">vs ${fmtDec(calc.pmRefS0)} en S0</div></div>
      </div>
    </div>

    <div class="passport-section">
      <h4>2. Empilement des Revenus Environnementaux &amp; Arbitrages Réglementaires</h4>
      <div class="grid-2">
        <div class="table-wrap">
          <table><thead><tr><th>Levier financé</th><th class="num">Montant annuel</th></tr></thead><tbody>${rowsAides}<tr class="highlight"><td>Total Revenus Environnementaux</td><td class="num">${fmtEur(calc.totalAides)} / an</td></tr></tbody></table>
        </div>
        <div style="font-size:0.83rem;color:var(--text-secondary);">
          <p style="margin-top:0;"><strong>Impact Carbone &amp; Intrants certifiable :</strong></p>
          <ul style="padding-left:18px;margin:6px 0;">
            <li><strong>${fmtDec(calc.co2Total)} tCO₂eq / an</strong> évitées ou stockées</li>
            <li><strong>-${Math.round(calc.nBaissePct)} %</strong> d'engrais azoté minéral (bouclier MACF 2026)</li>
            ${calc.type === 'plaine' ? `<li><strong>-${Math.round(calc.iftBaissePct)} %</strong> d'IFT (protection qualité eau / captages)</li>` : `<li><strong>-${fmtDec(calc.sojaEviteT)} t/an</strong> de soja importé · <strong>${calc.haiesKm} km</strong> de haies gérées (SYMBIOSE)</li>`}
          </ul>
          ${calc.arbitrages.length ? `<div class="callout info" style="margin:8px 0 0;padding:8px 10px;font-size:0.78rem;"><div class="callout-ico">${SVG_ICO.scale}</div><div><strong>Arbitrages appliqués :</strong><br/>${calc.arbitrages.join('<br/>')}</div></div>` : ''}
        </div>
      </div>
    </div>

    <div class="passport-section page-break">
      <h4>3. Stress-Tests Bancaires (Capacité de Remboursement — Annuités : ${fmtEur(calc.annuites)} / an)</h4>
      <p style="font-size:0.8rem;color:var(--text-muted);margin:0 0 10px;">EBE disponible incluant les DPB de base (${fmtEur(calc.dpb)}). Couverture active dans la simulation : <strong>${STATE.radarCouv} %</strong>. Seuils : DSCR ≥ 1,25× (Bancable) · 1,00–1,24× (Vigilance) · &lt; 1,00× (Ligne de trésorerie verte).</p>
      <div class="table-wrap"><table><thead><tr><th>Scénario de coup dur</th><th class="num">Référence S0 (non couvert)</th><th class="num">Trajectoire TerraRisk</th><th>Statut</th></tr></thead><tbody>${rowsStress}</tbody></table></div>
    </div>

    <div class="passport-legal">
      <strong>Sources &amp; Transparence :</strong> Arvalis (ImpactCoutProduction, Gestim+), Terres Inovia, Idele INOSYS &amp; CAP'2ER, ADEME Base Empreinte, Arrêtés PAC 2025, Agence de l'Eau Seine-Normandie, SYMBIOSE Normandie, Euronext/FranceAgriMer.<br/>
      <strong>Clause réglementaire (OAD analytique) :</strong> Document généré par TerraRisk à titre informatif et d'aide à la décision sur la base des paramètres déclarés par l'exploitant. TerraRisk ne fournit aucun conseil en investissement financier (MIFID II / CIF), n'exécute aucun ordre de marché, ne distribue aucun produit d'assurance/crédit (ORIAS) et ne se substitue pas à l'analyse crédit de l'établissement bancaire. Données 100 % propriété de l'exploitant (RGPD &amp; Charte Data-Agri, partage volontaire opt-in).
    </div>
  `;
}

/* ---------- ORCHESTRATION PRINCIPALE ---------- */
function recalcAll() {
  paintAllSliders();

  const calc = STATE.farm === 'plaine'
    ? calcPlaine(readPlaineInputs(), STATE.phase)
    : calcBocage(readBocageInputs(), STATE.phase);
  STATE.lastCalc = calc;

  // Toggle card active/overridden classes
  ['p-eco','p-pse','p-filiere','p-lbc','p-pret','b-eco','b-bonushaies','b-pse','b-filiere','b-lbc','b-pret'].forEach(id => {
    const inp = document.getElementById(id);
    const card = document.getElementById('lc-' + id);
    if (inp && card) {
      card.classList.toggle('is-on', inp.checked);
      card.classList.remove('is-overridden');
    }
  });
  if (calc.type === 'bocage' && calc.bonusOverridden) {
    const bhCard = document.getElementById('lc-b-bonushaies');
    if (bhCard) bhCard.classList.add('is-overridden');
  }

  const isNarrow = window.innerWidth < 560;
  if (STATE.farm === 'plaine') {
    document.getElementById('v-p-sau').textContent = `${calc.sau} ha`;
    document.getElementById('v-p-leg').textContent = `${fmtDec(document.getElementById('p-leg').value)} %`;
    document.getElementById('v-p-azote').textContent = `-${document.getElementById('p-azote').value} %`;
    document.getElementById('v-p-ift').textContent = `-${document.getElementById('p-ift').value} %`;
    document.getElementById('farm-headline').textContent = isNarrow
      ? `Plaine · ${calc.sau} ha GC`
      : `Plaine de Caen / Falaise · ${calc.sau} ha Grandes Cultures`;
    document.getElementById('tag-mode').textContent = 'Calvados · Plaine';
  } else {
    const baseLait = Number(document.getElementById('b-lait').value);
    document.getElementById('v-b-sau').textContent = `${calc.sau} ha`;
    document.getElementById('v-b-lait').textContent = `${fmtInt(baseLait)}\u00A0000\u00A0L`;
    document.getElementById('v-b-haies').textContent = `${fmtDec(calc.haiesKm)} km`;
    document.getElementById('v-b-soja').textContent = `-${document.getElementById('b-soja').value} %`;
    document.getElementById('v-b-azote').textContent = `-${document.getElementById('b-azote').value} %`;
    document.getElementById('farm-headline').textContent = isNarrow
      ? `Bocage · ${calc.sau} ha · ${Math.round(calc.volKL)} kL`
      : `Bocage Calvados · ${calc.sau} ha · ${Math.round(calc.volKL)} kL livrés (base ${baseLait} kL) · ${calc.haiesKm} km haies`;
    document.getElementById('tag-mode').textContent = 'Calvados · Bocage';
  }
  document.getElementById('tag-horizon').textContent = STATE.phase === 'an1_3' ? 'Horizon An 1–3 (Transition)' : 'Horizon An 4+ (Stabilisé)';

  // Arbitrage badges & callouts
  const arbBadge = document.getElementById('nav-arb-badge');
  arbBadge.textContent = `${calc.arbitrages.length} arb.`;
  arbBadge.style.display = calc.arbitrages.length ? 'inline-block' : 'none';

  const arbMarkup = calc.arbitrages.map(txt => `
    <div class="callout info">
      <div class="callout-ico">${SVG_ICO.scale}</div>
      <div><strong>Arbitrage réglementaire automatique :</strong> ${txt}</div>
    </div>`).join('');
  document.getElementById('arbitrage-banners').innerHTML = arbMarkup;
  document.getElementById('ov-arbitrage-box').innerHTML = arbMarkup;

  // Sync KPIs across Overview & Simulator
  const margeHorsSub = calc.margeHors < 0 ? 'Trou de trésorerie sans aides' : `${Math.round(calc.margeHors / calc.sau)} €/ha avant aides`;
  const aidesSub = calc.type === 'plaine' ? `${Math.round(calc.totalAides / calc.sau)} €/ha (arbitré)` : `${Math.round(calc.totalAides / calc.volKL)} €/1 000 L (arbitré)`;
  const margeAvecSub = `${Math.round(calc.margeAvec / calc.sau)} €/ha · hors DPB`;
  const pmLabel = calc.type === 'plaine' ? 'Point mort Blé Tendre' : 'Point mort Lait';
  const deltaPM = calc.pmApres - calc.pmRefS0;
  const pmSub = `${deltaPM <= 0 ? '' : '+'}${fmtDec(deltaPM)} vs S0 (${fmtDec(calc.pmRefS0)})`;

  [['ov-marge-hors','ov-card-hors','ov-marge-hors-sub','ov-aides','ov-aides-sub','ov-marge-avec','ov-marge-avec-sub','ov-pm-label','ov-pm','ov-pm-sub'],
   ['kpi-marge-hors','card-marge-hors','kpi-marge-hors-sub','kpi-aides','kpi-aides-sub','kpi-marge-avec','kpi-marge-avec-sub','kpi-pm-label','kpi-pm','kpi-pm-sub']
  ].forEach(([idMH, idCard, idMHs, idA, idAs, idMA, idMAs, idPML, idPM, idPMs]) => {
    const elMH = document.getElementById(idMH);
    elMH.textContent = fmtSigned(calc.margeHors);
    elMH.className = 'kpi-value ' + (calc.margeHors < 0 ? 'neg' : 'pos');
    document.getElementById(idCard).className = 'kpi-card ' + (calc.margeHors < 0 ? 'is-red' : 'is-green');
    document.getElementById(idMHs).textContent = margeHorsSub;

    document.getElementById(idA).textContent = fmtEur(calc.totalAides);
    document.getElementById(idAs).textContent = aidesSub;

    const elMA = document.getElementById(idMA);
    elMA.textContent = fmtSigned(calc.margeAvec);
    elMA.className = 'kpi-value ' + (calc.margeAvec >= 0 ? 'pos' : 'neg');
    document.getElementById(idMAs).textContent = margeAvecSub;

    document.getElementById(idPML).textContent = pmLabel;
    document.getElementById(idPM).textContent = `${fmtDec(calc.pmApres)} ${calc.unitePM}`;
    document.getElementById(idPMs).textContent = pmSub;
  });

  // Impact strip
  document.getElementById('ov-co2').textContent = `${fmtDec(calc.co2Total)} tCO₂eq / an`;
  if (calc.type === 'plaine') {
    document.getElementById('ov-l2').textContent = `-${Math.round(calc.nBaissePct)} % d'azote minéral`;
    document.getElementById('ov-l2-lbl').textContent = 'Bouclier structurel face à la MACF 2026';
    document.getElementById('ov-l3').textContent = `-${Math.round(calc.iftBaissePct)} % d'IFT`;
    document.getElementById('ov-l3-lbl').textContent = 'Protection captages eau AESN';
  } else {
    document.getElementById('ov-l2').textContent = `-${fmtDec(calc.sojaEviteT)} t soja / an`;
    document.getElementById('ov-l2-lbl').textContent = 'Autonomie protéique (méteils & prairies)';
    document.getElementById('ov-l3').textContent = `${calc.haiesKm} km de haies`;
    document.getElementById('ov-l3-lbl').textContent = `Valorisées (SYMBIOSE) · -${Math.round(calc.nBaissePct)} % azote`;
  }

  // Aides detail table in simulator
  const rowsA = calc.aidesDetail.filter(a => Math.round(a.val) > 0)
    .map(a => `<tr><td><strong>${a.nom}</strong></td><td><span class="pill neutral">${a.tag}</span></td><td class="num">${fmtEur(a.val)}</td><td class="num">${Math.round((a.val / Math.max(1, calc.totalAides)) * 100)} %</td></tr>`).join('');
  document.getElementById('sim-aides-table').innerHTML = `
    <table>
      <thead><tr><th>Dispositif</th><th>Cadre</th><th class="num">Montant / an</th><th class="num">Part</th></tr></thead>
      <tbody>${rowsA}<tr class="highlight"><td colspan="2">Total revenus environnementaux arbitrés</td><td class="num">${fmtEur(calc.totalAides)}</td><td class="num">100 %</td></tr></tbody>
    </table>`;

  // Score Ring in Sidebar
  const score = computeScore(calc, STATE.radarCouv);
  STATE.lastScore = score;
  const circ = 163.36;
  const arc = document.getElementById('score-ring-arc');
  arc.setAttribute('stroke-dashoffset', (circ * (1 - score.total / 100)).toFixed(1));
  arc.setAttribute('stroke', score.total >= 80 ? '#34D399' : (score.total >= 65 ? '#FBBF24' : '#F87171'));
  document.getElementById('hdr-score').textContent = score.total;
  document.getElementById('hdr-score-verdict').textContent = score.total >= 80 ? 'Très bancable' : (score.total >= 65 ? 'Bancable · Vigilance' : 'À sécuriser');
  document.getElementById('ss-marge').textContent = `${score.scoreMarge}/40`;
  document.getElementById('ss-stress').textContent = `${score.scoreStress}/35`;
  document.getElementById('ss-impact').textContent = `${score.scoreImpact}/25`;

  // Charts & Modules
  renderWaterfallInto(calc, 'chart-waterfall-ov', 'tt-waterfall-ov');
  renderWaterfallInto(calc, 'chart-waterfall', 'tt-waterfall');
  renderMarketChart(calc);

  const { alerts, tableHtml } = buildAlertsData(calc);
  const alertsHtml = renderAlertsMarkup(alerts);
  document.getElementById('radar-alerts').innerHTML = alertsHtml;
  document.getElementById('ov-alerts-mini').innerHTML = alertsHtml;
  document.getElementById('paliers-table-wrap').innerHTML = tableHtml;

  renderStressTests(calc);
  renderPassport(calc, score);
}

/* ---------- NAVIGATION & CONTROLS ---------- */
const VIEW_TITLES = {
  overview: "Vue d'ensemble",
  sim: "Simulateur de Marge & Arbitrage Aides",
  radar: "Radar Marchés & Stress-Tests Bancaires",
  passport: "Passeport « Transition Bankable »"
};

function switchView(v) {
  STATE.view = v;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === v));
  document.querySelectorAll('.view-panel').forEach(p => p.classList.toggle('active', p.id === 'view-' + v));
  document.getElementById('top-view-title').textContent = VIEW_TITLES[v] || "TerraRisk";
  toggleSidebar(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (STATE.lastCalc) recalcAll();
}

function toggleSidebar(open) {
  document.getElementById('sidebar').classList.toggle('open', open);
  document.getElementById('sidebar-overlay').classList.toggle('open', open);
}

function openAndPrintPassport() {
  switchView('passport');
  setTimeout(() => window.print(), 180);
}

function setFarmType(type) {
  STATE.farm = type;
  document.getElementById('btn-plaine').classList.toggle('active', type === 'plaine');
  document.getElementById('btn-bocage').classList.toggle('active', type === 'bocage');
  document.getElementById('controls-plaine').style.display = type === 'plaine' ? 'block' : 'none';
  document.getElementById('controls-bocage').style.display = type === 'bocage' ? 'block' : 'none';

  const slPrix = document.getElementById('r-prix');
  if (type === 'plaine') {
    document.getElementById('lbl-r-couv').textContent = 'Part récolte déjà sécurisée';
    document.getElementById('lbl-r-prix').textContent = 'Prix blé net ferme simulé';
    slPrix.min = 150; slPrix.max = 280; slPrix.step = 2; slPrix.value = STATE.radarPrixPlaine;
    document.getElementById('v-r-prix').textContent = `${STATE.radarPrixPlaine} €/t`;
    STATE.radarCouv = 60;
    document.getElementById('r-couv').value = 60;
    document.getElementById('v-r-couv').textContent = '60 %';
    setMarketSeries('ble');
  } else {
    document.getElementById('lbl-r-couv').textContent = 'Part aliments/intrants bloqués';
    document.getElementById('lbl-r-prix').textContent = 'Prix lait standard simulé';
    slPrix.min = 370; slPrix.max = 530; slPrix.step = 5; slPrix.value = STATE.radarPrixBocage;
    document.getElementById('v-r-prix').textContent = `${STATE.radarPrixBocage} €/kL`;
    STATE.radarCouv = 50;
    document.getElementById('r-couv').value = 50;
    document.getElementById('v-r-couv').textContent = '50 %';
    setMarketSeries('lait');
  }
  selectChocPreset('base');
  applyPreset(STATE.preset === 'custom' ? 'S2' : STATE.preset);
}

function setPhase(ph) {
  STATE.phase = ph;
  document.getElementById('btn-an13').classList.toggle('active', ph === 'an1_3');
  document.getElementById('btn-an4').classList.toggle('active', ph === 'an4_plus');
  recalcAll();
}

function applyPreset(p) {
  STATE.preset = p;
  ['S0', 'S1', 'S2'].forEach(k => document.getElementById('btn-' + k.toLowerCase()).classList.toggle('active', k === p));
  if (STATE.farm === 'plaine') {
    const map = {
      S0: { leg: 0, n: 0, ift: 0, eco: false, pse: false, fil: false, lbc: false, pret: false },
      S1: { leg: 10, n: 15, ift: 15, eco: true, pse: false, fil: false, lbc: true, pret: true },
      S2: { leg: 17.5, n: 25, ift: 25, eco: true, pse: true, fil: true, lbc: true, pret: true }
    }[p];
    document.getElementById('p-leg').value = map.leg;
    document.getElementById('p-azote').value = map.n;
    document.getElementById('p-ift').value = map.ift;
    document.getElementById('p-eco').checked = map.eco;
    document.getElementById('p-pse').checked = map.pse;
    document.getElementById('p-filiere').checked = map.fil;
    document.getElementById('p-lbc').checked = map.lbc;
    document.getElementById('p-pret').checked = map.pret;
  } else {
    const map = {
      S0: { soja: 0, n: 0, eco: false, bh: false, pse: false, fil: false, lbc: false, pret: false },
      S1: { soja: 30, n: 20, eco: true, bh: true, pse: false, fil: false, lbc: true, pret: true },
      S2: { soja: 60, n: 35, eco: true, bh: true, pse: true, fil: true, lbc: true, pret: true }
    }[p];
    document.getElementById('b-soja').value = map.soja;
    document.getElementById('b-azote').value = map.n;
    document.getElementById('b-eco').checked = map.eco;
    document.getElementById('b-bonushaies').checked = map.bh;
    document.getElementById('b-pse').checked = map.pse;
    document.getElementById('b-filiere').checked = map.fil;
    document.getElementById('b-lbc').checked = map.lbc;
    document.getElementById('b-pret').checked = map.pret;
  }
  recalcAll();
}

function onInputChange() {
  STATE.preset = 'custom';
  ['s0', 's1', 's2'].forEach(k => document.getElementById('btn-' + k).classList.remove('active'));
  recalcAll();
}

function setMarketSeries(k) {
  STATE.marketSeries = k;
  ['ble', 'colza', 'azote', 'lait', 'soja'].forEach(x => {
    const el = document.getElementById('mkt-btn-' + x);
    if (el) el.classList.toggle('active', x === k);
  });
  if (STATE.lastCalc) renderMarketChart(STATE.lastCalc);
}

function onRadarChange() {
  STATE.radarCouv = Number(document.getElementById('r-couv').value);
  document.getElementById('v-r-couv').textContent = `${STATE.radarCouv} %`;
  const valPx = Number(document.getElementById('r-prix').value);
  if (STATE.farm === 'plaine') {
    STATE.radarPrixPlaine = valPx;
    document.getElementById('v-r-prix').textContent = `${valPx} €/t`;
  } else {
    STATE.radarPrixBocage = valPx;
    document.getElementById('v-r-prix').textContent = `${valPx} €/kL`;
  }
  recalcAll();
}

function selectChocPreset(id) {
  STATE.chocPreset = id;
  document.querySelectorAll('#choc-presets button').forEach(b => b.classList.toggle('active', b.dataset.choc === id));
  const c = getStandardChocs(STATE.farm).find(x => x.id === id) || getStandardChocs(STATE.farm)[0];
  STATE.stressPrix = Math.round(c.dPrix * 100);
  STATE.stressRdt = Math.round(c.dRdt * 100);
  STATE.stressIntr = Math.round(c.dIntr * 100);
  document.getElementById('st-prix').value = STATE.stressPrix;
  document.getElementById('st-rdt').value = STATE.stressRdt;
  document.getElementById('st-intr').value = STATE.stressIntr;
  document.getElementById('v-st-prix').textContent = `${STATE.stressPrix} %`;
  document.getElementById('v-st-rdt').textContent = `${STATE.stressRdt} %`;
  document.getElementById('v-st-intr').textContent = `${STATE.stressIntr} %`;
  paintAllSliders();
  if (STATE.lastCalc) renderStressTests(STATE.lastCalc);
}

function onStressSlider() {
  STATE.chocPreset = 'custom';
  document.querySelectorAll('#choc-presets button').forEach(b => b.classList.remove('active'));
  STATE.stressPrix = Number(document.getElementById('st-prix').value);
  STATE.stressRdt = Number(document.getElementById('st-rdt').value);
  STATE.stressIntr = Number(document.getElementById('st-intr').value);
  document.getElementById('v-st-prix').textContent = `${STATE.stressPrix} %`;
  document.getElementById('v-st-rdt').textContent = `${STATE.stressRdt} %`;
  document.getElementById('v-st-intr').textContent = `${STATE.stressIntr} %`;
  paintAllSliders();
  if (STATE.lastCalc) renderStressTests(STATE.lastCalc);
}

function exportJSON() {
  const payload = {
    export_date: new Date().toISOString(),
    norme: 'TerraRisk Portabilité Data-Agri / RGPD',
    territoire: 'Calvados (14) - Normandie',
    mode: STATE.farm,
    horizon: STATE.phase,
    taux_couverture_pct: STATE.radarCouv,
    simulation: STATE.lastCalc,
    score_resilience: STATE.lastScore
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `TerraRisk_Simulation_${STATE.farm}_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
}

function toggleModal(open) {
  document.getElementById('legal-modal').classList.toggle('open', open);
}

window.addEventListener('resize', () => {
  if (STATE.lastCalc) recalcAll();
});

window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const f = params.get('farm');
  const v = params.get('view');
  if (f === 'bocage') {
    setFarmType('bocage');
  } else {
    applyPreset('S2');
  }
  if (v && VIEW_TITLES[v]) {
    switchView(v);
  }
});
