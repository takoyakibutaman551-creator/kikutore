// 指導の手引き（tebiki.md → tebiki.pdf）と 講師用テキスト（koushi.md → koushi_text.pdf）を つくる
//
// つかい方（docs_src フォルダで）：
//   npm i marked@12.0.2 pdf-lib@1.17.1     ← 最初の1回だけ（node_modules は コミットしない）
//   node build_docs.js            … 2冊とも つくる
//   node build_docs.js tebiki     … 手引きだけ
//
// 原稿（.md）の きまり：
//   # 章の名前            … 「序章 …」「第N章 …」「付録」。章の番号は 名前から とる
//   ## 項目の名前          … 項目番号（例 5-3）は 自動で つく
//   <!-- id: xxx -->       … 項目の id（教材は index.html の NAV_TOPICS の id と同じ）
//   さくいん: よみ|表記, …  … 五十音さくいんに のせる ことば（よみは ひらがな）
//   [[xxx]]                … ほかの項目への参照。「→ 5-3 名前」に 自動で かわる
//   ### 小見出し・表・箇条書き … ふつうの Markdown
// できあがり：表紙・もくじ（ページ番号つき）→ 章ごとの とびら → 1項目 1ページから →
//   五十音さくいん。各ページの 右はしに 章の つめ見出し、上に 章の名前、下に ページ番号。
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');
const {marked} = require('marked'), {PDFDocument, StandardFonts, rgb} = require('pdf-lib'), {chromium} = require('playwright');
const DIR = __dirname, ROOT = path.join(DIR, '..'), TMP = path.join(DIR, '.build');
const BOOKS = {
  tebiki: {src: 'tebiki.md', out: 'tebiki.pdf', short: '指導の手引き'},
  koushi: {src: 'koushi.md', out: 'koushi_text.pdf', short: '講師用テキスト'},
};
const COLORS = ['#8d6e63', '#7e57c2', '#e2668f', '#ef6c00', '#2e7d32', '#00838f', '#1565c0', '#ad1457', '#558b2f', '#6d4c41', '#455a64', '#5d4037'];
const ver = (fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/VERSION = "([\d.]+)"/) || [])[1] || '';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function parse(file){
  const txt = fs.readFileSync(path.join(DIR, file), 'utf8');
  const fm = {}; let body = txt;
  const m = txt.match(/^---\n([\s\S]*?)\n---\n/); if (m){ m[1].split('\n').forEach(l => { const i = l.indexOf(':'); if (i > 0) fm[l.slice(0, i).trim()] = l.slice(i + 1).trim(); }); body = txt.slice(m[0].length); }
  const chapters = []; let ch = null, it = null, n = 0;
  for (const line of body.split('\n')){
    if (/^# /.test(line)){
      const name = line.slice(2).trim(); const mm = name.match(/^第(\d+)章\s*(.*)$/);
      const num = /^序章/.test(name) ? '0' : mm ? mm[1] : /^付録/.test(name) ? '付' : String(++n);
      ch = {name, num, label: /^序章/.test(name) ? '序章' : mm ? `第${mm[1]}章` : name.split(/\s/)[0], title: /^序章/.test(name) ? name.replace(/^序章\s*/, '') : mm ? mm[2] : name.replace(/^付録\s*/, '') || '付録', items: []};
      chapters.push(ch); it = null; continue;
    }
    if (/^## /.test(line)){ it = {name: line.slice(3).trim(), id: '', terms: [], lines: []}; ch.items.push(it); it.num = `${ch.num}-${ch.items.length}`; it.ch = ch; continue; }
    if (!it){ continue; }
    const idm = line.match(/^<!-- id: ([\w-]+) -->/); if (idm){ it.id = idm[1]; continue; }
    if (/^さくいん[:：]/.test(line)){ it.terms = line.replace(/^さくいん[:：]\s*/, '').split(/[,、，]\s*/).map(t => t.trim()).filter(Boolean).map(t => { const [y, w] = t.split('|'); return {y: (y || '').trim(), w: (w || y || '').trim()}; }); continue; }
    it.lines.push(line);
  }
  const byId = {}; chapters.forEach(c => c.items.forEach(i => { if (i.id) byId[i.id] = i; }));
  return {fm, chapters, byId};
}
const refHTML = (B, id) => { const t = B.byId[id]; return t ? `<span class="ref">→ <b>${t.num}</b> ${esc(t.name)}</span>` : `<span class="ref">${esc(id)}</span>`; };
function itemHTML(B, it){
  let md = it.lines.join('\n').replace(/\[\[([\w-]+)\]\]/g, (_, id) => `@@REF:${id}@@`);
  let h = marked.parse(md).replace(/@@REF:([\w-]+)@@/g, (_, id) => refHTML(B, id));
  return `<section class="item"><div class="mk">QMK${it.num}QMK</div><header class="ih"><span class="no">${it.num}</span><h2>${esc(it.name)}</h2></header>${h}</section>`;
}
const CSS = `@page{size:A4;margin:17mm 5mm 15mm 15mm}
*{box-sizing:border-box}body{margin:0;padding-right:17mm;font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3e3238;font-size:9.6pt;line-height:1.62}
.mk{color:#fff;font-size:1pt;line-height:1;height:0;overflow:visible}
.tab{position:fixed;right:0;width:12mm;height:24mm;border-radius:2.5mm 0 0 2.5mm;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;line-height:1.1;text-align:center}
.tab b{font-size:12pt}.tab small{font-size:6.2pt;writing-mode:vertical-rl;letter-spacing:.05em;margin-top:.8mm;max-height:15mm;overflow:hidden}
.opener{page-break-after:always;padding-top:35mm}.opener .cl{font-size:13pt;font-weight:800}.opener h1{font-size:30pt;margin:2mm 0 8mm;line-height:1.2}
.opener ol{list-style:none;padding:0;margin:0;font-size:12pt;columns:1}.opener li{padding:2.2mm 0;border-bottom:1px dotted #cbbfc5}.opener li b{display:inline-block;min-width:16mm}
.item{page-break-before:always}.item:first-of-type{page-break-before:auto}
.ih{display:flex;align-items:center;gap:4mm;border-bottom:2.4px solid var(--c);padding-bottom:2mm;margin-bottom:3mm}
.ih .no{background:var(--c);color:#fff;font-weight:800;font-size:15pt;border-radius:2mm;padding:.5mm 3mm;min-width:16mm;text-align:center}.ih h2{font-size:16pt;margin:0;line-height:1.3}
h3{font-size:11pt;margin:4.2mm 0 1.4mm;padding:.6mm 0 .6mm 2.4mm;border-left:4px solid var(--c);background:#faf6f8;page-break-after:avoid}
ul,ol{margin:1mm 0 1.5mm;padding-left:5.5mm}li{margin:.4mm 0}p{margin:1mm 0}
table{border-collapse:collapse;width:100%;margin:1.5mm 0;font-size:9pt;page-break-inside:auto}tr{page-break-inside:avoid}
th,td{border:.6px solid #bfb1b8;padding:1.2mm 1.8mm;vertical-align:top;text-align:left}th{background:#f6eef2}
code{font-family:"Noto Sans Mono CJK JP",monospace;background:#f4eef1;padding:0 1mm;border-radius:1mm;font-size:8.6pt}
.ref{white-space:nowrap;color:#5a3f4d}.ref b{color:var(--c)}
strong{color:#2f2429}`;
const run = (l, r) => `@page{@top-left{content:"${l}";font-size:7.5pt;color:#8a7a82;vertical-align:bottom;padding-bottom:2.5mm;border-bottom:.6px solid #d8cdd2}@top-right{content:"${r}";font-size:7.5pt;color:#8a7a82;vertical-align:bottom;padding-bottom:2.5mm;margin-right:17mm;border-bottom:.6px solid #d8cdd2}}`;
function chapterDoc(B, ch, ci, n){
  const c = COLORS[ci % COLORS.length], top = 4 + (ci % 11) * 24;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}${run('脳力開発アプリ　' + B.fm.title, ch.label === ch.title ? ch.label : ch.label + '　' + ch.title)}:root{--c:${c}}.tab{top:${top}mm;background:${c}}</style></head><body>
  <div class="tab"><b>${ch.num === '0' ? '序' : ch.num === '付' ? '付' : ch.num}</b><small>${esc(ch.title)}</small></div>
  <div class="opener"><div class="cl" style="color:${c}">${ch.label !== ch.title ? esc(ch.label) : ''}</div><h1>${esc(ch.title)}</h1>
  <ol>${ch.items.map(i => `<li><b style="color:${c}">${i.num}</b>${esc(i.name)}　<span style="color:#9a8a92">p.@@P:${i.num}@@</span></li>`).join('')}</ol></div>
  ${ch.items.map(i => itemHTML(B, i)).join('')}</body></html>`;
}
function frontDoc(B, P){
  const pg = k => P ? P[k] : '000';
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}
  .cover{height:262mm;display:flex;flex-direction:column;justify-content:center;page-break-after:always}
  .cover .app{font-size:13pt;color:#e2668f;font-weight:800}.cover h1{font-size:40pt;margin:3mm 0;line-height:1.15}.cover .sub{font-size:13pt}
  .cover .meta{margin-top:20mm;font-size:10pt;color:#7a6a72;line-height:1.9}
  .toc h1{font-size:20pt;border-bottom:2.4px solid #e2668f;margin:0 0 4mm}.toc .c{margin:3.2mm 0 1mm;font-weight:800;font-size:11pt;display:flex;align-items:center;gap:2mm;page-break-after:avoid}
  .toc .c i{display:inline-block;width:3.5mm;height:3.5mm;border-radius:1mm}
  .toc .r{display:flex;font-size:9.4pt;padding:.35mm 0 .35mm 5.5mm}.toc .r b{min-width:12mm}.toc .r .d{flex:1;border-bottom:1px dotted #c9bcc3;margin:0 2mm 1.4mm}
  </style></head><body>
  <div class="cover"><div class="app">脳力開発アプリ</div><h1>${esc(B.fm.title)}</h1><div class="sub">${esc(B.fm.subtitle || '')}</div>
  <div class="meta">アプリ ver ${ver} 対応　｜　${new Date().getFullYear()}年${new Date().getMonth() + 1}月<br>収録：${B.chapters.reduce((a, c) => a + c.items.length, 0)}項目　｜　さがし方は 序章（0-1）と 巻末の 五十音さくいん</div></div>
  <div class="toc"><h1>もくじ</h1>${B.chapters.map((c, ci) => `<div class="c"><i style="background:${COLORS[ci % COLORS.length]}"></i>${esc(c.label)}${c.title !== c.label ? '　' + esc(c.title) : ''}</div>${c.items.map(i => `<div class="r"><b>${i.num}</b>${esc(i.name)}<span class="d"></span>${pg(i.num)}</div>`).join('')}`).join('')}
  <div class="c"><i style="background:#9e9e9e"></i>五十音さくいん</div><div class="r"><b></b>ことばから さがす<span class="d"></span>${pg('idx')}</div></div></body></html>`;
}
const ROWS = [['あ', 'あいうえおぁぃぅぇぉゔ'], ['か', 'かきくけこがぎぐげご'], ['さ', 'さしすせそざじずぜぞ'], ['た', 'たちつてとだぢづでどっ'], ['な', 'なにぬねの'], ['は', 'はひふへほばびぶべぼぱぴぷぺぽ'], ['ま', 'まみむめも'], ['や', 'やゆよゃゅょ'], ['ら', 'らりるれろ'], ['わ', 'わをんゎ']];
const hira = s => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
function indexDoc(B, P){
  const m = new Map();
  B.chapters.forEach(c => c.items.forEach(i => i.terms.forEach(t => { const k = t.w + '\u0000' + t.y; if (!m.has(k)) m.set(k, {w: t.w, y: hira(t.y), at: []}); if (!m.get(k).at.includes(i)) m.get(k).at.push(i); })));
  const col = new Intl.Collator('ja'), list = [...m.values()].sort((a, b) => col.compare(a.y, b.y) || col.compare(a.w, b.w));
  const rowOf = y => { const f = (y || '')[0] || ''; const r = ROWS.find(([, s]) => s.includes(f)); return r ? r[0] : '英数'; };
  const groups = {}; list.forEach(e => (groups[rowOf(e.y)] = groups[rowOf(e.y)] || []).push(e));
  const order = ROWS.map(r => r[0]).concat(['英数']).filter(k => groups[k]);
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}${run('脳力開発アプリ　' + B.fm.title, '五十音さくいん')}:root{--c:#757575}.tab{top:244mm;background:#757575}
  h1{font-size:20pt;border-bottom:2.4px solid #757575;margin:0 0 2mm}.note{font-size:8.6pt;color:#7a6a72;margin-bottom:3mm}
  .ix{columns:3;column-gap:6mm;font-size:8.4pt;line-height:1.45}.g{break-inside:avoid;font-weight:800;font-size:11pt;color:#fff;background:#757575;border-radius:1.5mm;padding:.2mm 2mm;margin:2mm 0 1mm;display:inline-block}
  .e{break-inside:avoid;padding:.25mm 0}.e small{color:#9a8a92}.e span{color:#5a3f4d;white-space:nowrap}</style></head><body>
  <div class="tab"><b>索</b><small>さくいん</small></div>
  <h1>五十音さくいん</h1><p class="note">ことば（読み）→ 項目番号（ページ）。教材の項目番号（第2〜9章）は、手引きと講師用テキストで 同じです。</p>
  <div class="ix">${order.map(g => `<div class="g">${g}</div>` + groups[g].map(e => `<div class="e">${esc(e.w)} <small>（${esc(e.y)}）</small>　${e.at.map(i => `<span>${i.num}<small> p.${P ? P[i.num] : '0'}</small></span>`).join('、')}</div>`).join('')).join('')}</div></body></html>`;
}
async function pdf(page, html, file){ await page.setContent(html, {waitUntil: 'load'}); await page.pdf({path: file, preferCSSPageSize: true, printBackground: true}); return file; }
const pages = f => parseInt((execFileSync('pdfinfo', [f]).toString().match(/Pages:\s+(\d+)/) || [])[1]);
async function build(key, browser){
  const C = BOOKS[key], B = parse(C.src); fs.mkdirSync(TMP, {recursive: true});
  const page = await browser.newPage();
  // 1回め：章ごとに 刷って、各項目が 章の 何ページめから はじまるかを しらべる
  const chFiles = [], local = {};
  for (let ci = 0; ci < B.chapters.length; ci++){
    const f = await pdf(page, chapterDoc(B, B.chapters[ci], ci).replace(/@@P:[^@]+@@/g, '000'), path.join(TMP, `${key}_ch${ci}.pdf`)); chFiles.push(f);
    const txt = execFileSync('pdftotext', [f, '-']).toString().split('\f');
    B.chapters[ci].items.forEach(i => { const k = txt.findIndex(t => t.includes(`QMK${i.num}QMK`)); local[i.num] = [ci, k < 0 ? 0 : k]; });
  }
  const front0 = await pdf(page, frontDoc(B, null), path.join(TMP, `${key}_front.pdf`)), F = pages(front0);
  const start = []; let p = F + 1; chFiles.forEach((f, ci) => { start[ci] = p; p += pages(f); });
  const P = {idx: p}; Object.entries(local).forEach(([num, [ci, k]]) => { P[num] = start[ci] + k; });
  // 2回め：ページ番号を 入れて 刷りなおす
  for (let ci = 0; ci < B.chapters.length; ci++){ const before = pages(chFiles[ci]); await pdf(page, chapterDoc(B, B.chapters[ci], ci).replace(/@@P:([^@]+)@@/g, (_, n) => P[n]).replace(/<div class="mk">QMK[^<]*QMK<\/div>/g, ''), chFiles[ci]); if (pages(chFiles[ci]) !== before) throw new Error('ページ数が かわりました：' + chFiles[ci]); }
  const front = await pdf(page, frontDoc(B, P), front0); if (pages(front) !== F) throw new Error('もくじの ページ数が かわりました');
  const idx = await pdf(page, indexDoc(B, P), path.join(TMP, `${key}_index.pdf`));
  // まとめて、ページ番号を 入れる（表紙は なし）
  const out = await PDFDocument.create(), font = await out.embedFont(StandardFonts.Helvetica);
  for (const f of [front, ...chFiles, idx]){ const d = await PDFDocument.load(fs.readFileSync(f)); (await out.copyPages(d, d.getPageIndices())).forEach(pg => out.addPage(pg)); }
  out.getPages().forEach((pg, i) => { if (i === 0) return; const s = String(i + 1), w = font.widthOfTextAtSize(s, 9); pg.drawText(s, {x: pg.getWidth() / 2 - w / 2, y: 22, size: 9, font, color: rgb(.45, .4, .43)}); });
  out.setTitle(`脳力開発アプリ ${B.fm.title}`); fs.writeFileSync(path.join(ROOT, C.out), await out.save());
  await page.close();
  const n = B.chapters.reduce((a, c) => a + c.items.length, 0);
  console.log(`${C.out}：${out.getPageCount()}ページ・${n}項目・さくいん ${new Set(B.chapters.flatMap(c => c.items.flatMap(i => i.terms.map(t => t.w + t.y)))).size}語`);
  // 参照の まちがい（ない id）を しらせる
  const bad = []; B.chapters.forEach(c => c.items.forEach(i => (i.lines.join('\n').match(/\[\[([\w-]+)\]\]/g) || []).forEach(r => { const id = r.slice(2, -2); if (!B.byId[id]) bad.push(`${i.num}:${id}`); })));
  if (bad.length) console.log('  ⚠ 見つからない 参照：' + bad.join(' '));
}
(async () => {
  const keys = process.argv[2] ? [process.argv[2]] : Object.keys(BOOKS), browser = await chromium.launch();
  for (const k of keys) await build(k, browser);
  await browser.close(); fs.rmSync(TMP, {recursive: true, force: true});
})();
