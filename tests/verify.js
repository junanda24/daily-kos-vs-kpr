/* Independent verification harness for KOS vs KPR! (2026-12-03-kos-vs-kpr).
 * Loads the exported artifact HTML in jsdom, drives the full flow through
 * real DOM events, and cross-checks every money figure against an
 * independently written reimplementation of the simulation spec.
 * Asserts zero console/jsdom errors throughout.
 */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/tagihkandulu/node_modules/jsdom');

const HTML_PATH = '/home/hatch/workspace/daily-webs/2026-12-03-kos-vs-kpr/src/index.html';
const raw = fs.readFileSync(HTML_PATH, 'utf8');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---- independent reimplementation of the simulation (from spec) ---- */
function refSimulate(inp) {
  const totalMonths = inp.horizon * 12, tenorMonths = inp.tenor * 12;
  const dpAmount = inp.harga * inp.dp / 100;
  let balance = inp.harga - dpAmount;
  let kprPort = inp.tabungan < dpAmount ? 0 : inp.tabungan - dpAmount;
  let kosPort = inp.tabungan;
  const pmtOf = (bal, ar, n) => {
    if (n <= 0 || bal <= 0) return 0;
    const r = ar / 100 / 12;
    if (r <= 0) return bal / n;
    return bal * r / (1 - Math.pow(1 + r, -n));
  };
  let rate = inp.bungaFix;
  let pmt = pmtOf(balance, rate, tenorMonths);
  const firstPmt = pmt;
  const rInv = inp.returnInv / 100 / 12;
  const yearly = [{ year: 0, kpr: (inp.harga - balance) + kprPort, kos: kosPort }];
  let totalOutKpr = dpAmount, totalSewa = 0;
  for (let m = 0; m < totalMonths; m++) {
    if (m === 36 && balance > 0 && tenorMonths > m) {
      rate = inp.bungaFloat; pmt = pmtOf(balance, rate, tenorMonths - m);
    }
    const income = inp.gaji * Math.pow(1 + inp.naikGaji / 100, m / 12);
    const hv = inp.harga * Math.pow(1 + inp.naikRumah / 100, m / 12);
    const rent = inp.sewa * Math.pow(1 + inp.naikSewa / 100, m / 12);
    let pay = 0;
    if (balance > 0 && m < tenorMonths) {
      const interest = balance * (rate / 100 / 12);
      let principal = pmt - interest;
      if (principal > balance) principal = balance;
      if (principal < 0) principal = 0;
      pay = interest + principal;
      balance -= principal;
      if (balance < 0.01) balance = 0;
    }
    const maint = hv * (inp.perawatan / 100) / 12;
    const tax = hv * (inp.pbb / 100) / 12;
    totalOutKpr += pay + maint + tax;
    totalSewa += rent;
    kprPort = kprPort * (1 + rInv) + (income - (pay + maint + tax));
    kosPort = kosPort * (1 + rInv) + (income - rent);
    if ((m + 1) % 12 === 0) {
      const yr = (m + 1) / 12;
      const hvEnd = inp.harga * Math.pow(1 + inp.naikRumah / 100, yr);
      yearly.push({ year: yr, kpr: (hvEnd - balance) + kprPort, kos: kosPort });
    }
  }
  return { yearly, firstPmt, totalOutKpr, totalSewa, dpAmount };
}

const DEFAULTS = {
  gaji: 8000000, naikGaji: 5, tabungan: 120000000,
  harga: 600000000, naikRumah: 3, dp: 20, tenor: 20,
  bungaFix: 4, bungaFloat: 10,
  sewa: 1500000, naikSewa: 5, returnInv: 8,
  perawatan: 1, pbb: 0.3, horizon: 20
};

function parseRp(str) {
  const neg = /−/.test(str);
  const d = String(str).replace(/[^\d]/g, '');
  const n = d === '' ? 0 : parseInt(d, 10);
  return neg ? -n : n;
}
function approx(a, b, tol) { return Math.abs(a - b) <= tol; }

function makeDom(url, seedStorage) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail || e.message || e)));
  vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
  let copied = null;
  const dom = new JSDOM(raw, {
    url: url || 'https://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      let ts = 0;
      window.requestAnimationFrame = cb => setTimeout(() => cb(ts += 16), 16);
      window.cancelAnimationFrame = id => clearTimeout(id);
      window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {}, removeEventListener() {}, removeListener() {} });
      window.navigator.clipboard = { writeText: t => { copied = t; return Promise.resolve(); } };
      window.document.execCommand = () => true;
      if (seedStorage) {
        for (const k of Object.keys(seedStorage)) {
          try { window.localStorage.setItem(k, seedStorage[k]); } catch (e) {}
        }
      }
    }
  });
  return { dom, errors, getCopied: () => copied };
}

function setInput(win, id, value) {
  const el = win.document.getElementById(id);
  el.value = value;
  el.dispatchEvent(new win.Event('input', { bubbles: true }));
}
function setInputChange(win, id, value) {
  const el = win.document.getElementById(id);
  el.value = value;
  el.dispatchEvent(new win.Event('change', { bubbles: true }));
}
function click(win, id) {
  win.document.getElementById(id).click();
}

(async () => {
  /* ---------- 1. default load ---------- */
  const { dom, errors, getCopied } = makeDom();
  const win = dom.window, doc = win.document;
  await sleep(1200); // let count-up finish

  check('no jsdom/console errors on load', errors.length === 0, errors.join(' | '));
  check('masthead present', /KOS vs KPR/.test(doc.body.textContent));
  check('no lorem ipsum', !/lorem/i.test(doc.body.textContent));
  check('no placeholder text', !/placeholder|contoh teks/i.test(doc.body.textContent));

  const ref = refSimulate(DEFAULTS);
  const fin = ref.yearly[ref.yearly.length - 1];
  const domKpr = parseRp(doc.getElementById('nwKpr2').textContent);
  const domKos = parseRp(doc.getElementById('nwKos2').textContent);
  check('default: Tim Ngekos net worth matches independent sim (tol Rp 10)',
    approx(domKpr, fin.kpr, 10) && approx(domKos, fin.kos, 10),
    `DOM kpr=${domKpr} kos=${domKos} | ref kpr=${Math.round(fin.kpr)} kos=${Math.round(fin.kos)}`);
  check('default verdict is TIM NGEKOS MENANG (ref diff negative)',
    doc.getElementById('verdictTitle').textContent === 'TIM NGEKOS MENANG' && fin.kpr < fin.kos,
    `title=${doc.getElementById('verdictTitle').textContent} diff=${Math.round(fin.kpr - fin.kos)}`);
  const diffTxt = doc.getElementById('verdictDiff').textContent;
  const diffMatch = diffTxt.match(/Rp ([\d.]+)/);
  check('default diff text shows |diff| ≈ Rp 1.028.623.183',
    diffMatch && approx(parseRp(diffMatch[0]), Math.abs(fin.kpr - fin.kos), 10), diffTxt);
  check('default: affordability warning visible (firstPmt 36,4% > 35%)',
    !doc.getElementById('warnAff').hidden && /36,4%/.test(doc.getElementById('warnAffText').textContent),
    doc.getElementById('warnAffText').textContent);
  check('default: firstPmt ≈ Rp 2.908.706 (independent annuity)',
    approx(ref.firstPmt, 2908706, 5), 'firstPmt=' + ref.firstPmt);
  check('default: DP warning hidden (tabungan 120jt = DP 120jt)',
    doc.getElementById('warnDp').hidden);
  check('default: breakeven line says never overtakes',
    /tidak pernah menyalip/.test(doc.getElementById('breakevenLine').textContent),
    doc.getElementById('breakevenLine').textContent);
  check('default: total out KPR matches independent sim',
    approx(parseRp(doc.getElementById('outKpr').textContent), ref.totalOutKpr, 10),
    `DOM=${doc.getElementById('outKpr').textContent} ref=${Math.round(ref.totalOutKpr)}`);
  check('default: total sewa matches independent sim',
    approx(parseRp(doc.getElementById('outKos').textContent), ref.totalSewa, 10),
    `DOM=${doc.getElementById('outKos').textContent} ref=${Math.round(ref.totalSewa)}`);
  check('count-up finished at final values',
    parseRp(doc.getElementById('nwKpr').textContent) === domKpr &&
    parseRp(doc.getElementById('nwKos').textContent) === domKos,
    `nwKpr=${doc.getElementById('nwKpr').textContent} nwKos=${doc.getElementById('nwKos').textContent}`);
  check('chart paths drawn (non-empty d)',
    doc.getElementById('lineKpr').getAttribute('d').length > 50 &&
    doc.getElementById('lineKos').getAttribute('d').length > 50);
  check('6 city presets rendered',
    doc.querySelectorAll('#presetStrip .preset').length === 6);
  check('footer has sources + disclaimer',
    /Bank Mega Syariah|BI SHPR/.test(doc.body.textContent) &&
    /Bukan nasihat keuangan/.test(doc.body.textContent));

  /* ---------- 2. money formatting on typing ---------- */
  setInput(win, 'inGaji', '9000000');
  check('money input formats with thousand separators',
    doc.getElementById('inGaji').value === '9.000.000',
    'value=' + doc.getElementById('inGaji').value);
  const refGaji9 = refSimulate({ ...DEFAULTS, gaji: 9000000 });
  const fin9 = refGaji9.yearly[refGaji9.yearly.length - 1];
  check('typing gaji 9jt recomputes verdict (independent sim)',
    approx(parseRp(doc.getElementById('nwKos2').textContent), fin9.kos, 10),
    `DOM kos=${doc.getElementById('nwKos2').textContent} ref=${Math.round(fin9.kos)}`);

  /* ---------- 3. preset Batam ---------- */
  const presets = doc.querySelectorAll('#presetStrip .preset');
  presets[4].click(); // Batam
  await sleep(100);
  check('preset Batam sets harga 400jt + sewa 1jt',
    doc.getElementById('inHarga').value === '400.000.000' &&
    doc.getElementById('inSewa').value === '1.000.000',
    `harga=${doc.getElementById('inHarga').value} sewa=${doc.getElementById('inSewa').value}`);
  const refBatam = refSimulate({ ...DEFAULTS, gaji: 9000000, harga: 400000000, sewa: 1000000 });
  const finBatam = refBatam.yearly[refBatam.yearly.length - 1];
  check('preset Batam verdict matches independent sim',
    approx(parseRp(doc.getElementById('nwKpr2').textContent), finBatam.kpr, 10) &&
    approx(parseRp(doc.getElementById('nwKos2').textContent), finBatam.kos, 10),
    `DOM kpr=${doc.getElementById('nwKpr2').textContent} ref=${Math.round(finBatam.kpr)}`);

  /* ---------- 4. what-if chip Investasi 12% ---------- */
  click(win, 'chipInv');
  await sleep(100);
  check('chip Investasi sets returnInv=12 + marked applied',
    doc.getElementById('inReturn').value === '12' &&
    doc.getElementById('chipInv').classList.contains('applied'),
    'returnInv=' + doc.getElementById('inReturn').value);
  const refInv = refSimulate({ ...DEFAULTS, gaji: 9000000, harga: 400000000, sewa: 1000000, returnInv: 12 });
  check('chip Investasi verdict matches independent sim',
    approx(parseRp(doc.getElementById('nwKos2').textContent), refInv.yearly[20].kos, 10),
    `DOM kos=${doc.getElementById('nwKos2').textContent} ref=${Math.round(refInv.yearly[20].kos)}`);

  /* ---------- 5. yearly table ---------- */
  click(win, 'btnTable');
  check('table opens with 21 rows (year 0..20)',
    !doc.getElementById('tableWrap').hidden &&
    doc.querySelectorAll('#tableBody tr').length === 21,
    'rows=' + doc.querySelectorAll('#tableBody tr').length);

  /* ---------- 6. save scenario + reload persistence ---------- */
  doc.getElementById('scenName').value = 'Uji Batam';
  click(win, 'btnSave');
  const saved = JSON.parse(win.localStorage.getItem('kosvskpr.skenario.v1'));
  check('scenario saved to localStorage with name + inputs',
    Array.isArray(saved) && saved.length === 1 && saved[0].nama === 'Uji Batam' &&
    saved[0].input.harga === 400000000,
    JSON.stringify(saved).slice(0, 160));
  check('scenario list shows item with Muat + Hapus',
    doc.querySelectorAll('#scenList li').length === 1 &&
    /Muat/.test(doc.getElementById('scenList').textContent) &&
    /Hapus/.test(doc.getElementById('scenList').textContent));
  const autoJson = win.localStorage.getItem('kosvskpr.terakhir.v1');
  const { dom: dom2, errors: err2 } = makeDom('https://localhost/', {
    'kosvskpr.skenario.v1': win.localStorage.getItem('kosvskpr.skenario.v1'),
    'kosvskpr.terakhir.v1': autoJson
  });
  await sleep(1200);
  const doc2 = dom2.window.document;
  check('reload: saved scenario survives (localStorage restore)',
    doc2.querySelectorAll('#scenList li').length === 1 &&
    /Uji Batam/.test(doc2.getElementById('scenList').textContent));
  check('reload: autosave restores last inputs (harga Batam)',
    doc2.getElementById('inHarga').value === '400.000.000',
    'harga=' + doc2.getElementById('inHarga').value);
  check('reload: no jsdom/console errors', err2.length === 0, err2.join(' | '));

  /* ---------- 7. copy code + hash restore ---------- */
  click(win, 'btnCopy');
  await sleep(50);
  const code = getCopied();
  check('copy produces #s= base64url code',
    typeof code === 'string' && code.startsWith('#s=') && code.length > 20,
    String(code).slice(0, 40));
  check('copy message confirms',
    /Kode tersalin/.test(doc.getElementById('copyMsg').textContent));
  const { dom: dom3, errors: err3 } = makeDom('https://localhost/' + code);
  await sleep(1200);
  const doc3 = dom3.window.document;
  check('hash restore: inputs recovered from #s= code',
    doc3.getElementById('inHarga').value === '400.000.000' &&
    doc3.getElementById('inReturn').value === '12',
    `harga=${doc3.getElementById('inHarga').value} return=${doc3.getElementById('inReturn').value}`);
  check('hash restore: verdict matches Batam+12% sim',
    approx(parseRp(doc3.getElementById('nwKos2').textContent), refInv.yearly[20].kos, 10));
  check('hash restore: no errors', err3.length === 0, err3.join(' | '));

  /* ---------- 8. load + delete scenario ---------- */
  const loadBtn = [...doc.querySelectorAll('#scenList button')].find(b => b.textContent === 'Muat');
  setInput(win, 'inHarga', '999000000'); // disturb first
  loadBtn.click();
  await sleep(100);
  check('Muat restores saved scenario inputs',
    doc.getElementById('inHarga').value === '400.000.000',
    'harga=' + doc.getElementById('inHarga').value);
  const delBtn = [...doc.querySelectorAll('#scenList button')].find(b => b.textContent === 'Hapus');
  delBtn.click();
  check('Hapus removes scenario from list + storage',
    doc.querySelectorAll('#scenList li').length === 0 &&
    JSON.parse(win.localStorage.getItem('kosvskpr.skenario.v1')).length === 0);

  /* ---------- 9. reset ---------- */
  click(win, 'btnReset');
  await sleep(100);
  check('Reset restores all defaults',
    doc.getElementById('inGaji').value === '8.000.000' &&
    doc.getElementById('inHarga').value === '600.000.000' &&
    doc.getElementById('inReturn').value === '8' &&
    !doc.getElementById('chipInv').classList.contains('applied'),
    `gaji=${doc.getElementById('inGaji').value} harga=${doc.getElementById('inHarga').value}`);

  /* ---------- 10. edge cases (fresh dom) ---------- */
  const e = makeDom();
  const ew = e.dom.window, ed = e.dom.window.document;
  await sleep(1200);
  // DP > tabungan
  setInput(ew, 'inTabungan', '50000000');
  await sleep(50);
  check('edge: DP > tabungan shows DP warning',
    !ed.getElementById('warnDp').hidden && /lebih kecil dari DP/.test(ed.getElementById('warnDpText').textContent));
  // clamp DP 150 -> 100
  setInputChange(ew, 'inDp', '150');
  check('edge: DP clamped to 100 on change',
    ed.getElementById('inDp').value === '100', 'dp=' + ed.getElementById('inDp').value);
  setInputChange(ew, 'inDp', '20');
  // horizon 5 -> 6 rows
  setInputChange(ew, 'inHorizon', '5');
  check('edge: horizon 5 gives 6 table rows',
    ed.querySelectorAll('#tableBody tr').length === 6,
    'rows=' + ed.querySelectorAll('#tableBody tr').length);
  // tenor 5 < horizon 20: loan ends, no NaN
  setInputChange(ew, 'inHorizon', '20');
  setInputChange(ew, 'inTenor', '5');
  await sleep(50);
  const t5 = ed.getElementById('nwKpr2').textContent;
  const visibleText = ['verdictTitle', 'verdictDiff', 'nwKpr2', 'nwKos2', 'outKpr', 'outKos', 'breakevenLine']
    .map(id => ed.getElementById(id).textContent).join(' ') + ed.getElementById('tableBody').textContent;
  check('edge: tenor 5 < horizon 20 renders finite values',
    !/NaN|Infinity/.test(visibleText) && parseRp(t5) > 0, 'nwKpr2=' + t5);
  // sewa > gaji: kos portfolio can go negative, no crash
  setInput(ew, 'inSewa', '10000000');
  await sleep(50);
  const visibleText2 = ['verdictTitle', 'verdictDiff', 'nwKpr2', 'nwKos2', 'outKpr', 'outKos', 'breakevenLine']
    .map(id => ed.getElementById(id).textContent).join(' ') + ed.getElementById('tableBody').textContent;
  check('edge: sewa > gaji renders without NaN/crash',
    !/NaN|Infinity/.test(visibleText2) &&
    ed.getElementById('verdictTitle').textContent.length > 0);
  check('edge cases: no jsdom/console errors', e.errors.length === 0, e.errors.join(' | '));

  /* ---------- 11. tooltip element + quotes rotate ---------- */
  check('chart tooltip element exists', !!doc.getElementById('chartTip'));
  const qBefore = doc.getElementById('quoteKpr').textContent;
  click(win, 'btnAdu');
  await sleep(100);
  check('quotes rotate on Adu Sekarang',
    doc.getElementById('quoteKpr').textContent !== qBefore,
    `before="${qBefore}" after="${doc.getElementById('quoteKpr').textContent}"`);
  check('no jsdom/console errors at end', errors.length === 0, errors.join(' | '));

  console.log(`\n==== ${pass} passed, ${fail} failed ====`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
