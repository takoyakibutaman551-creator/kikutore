// はい・いいえ たんてい の プリント（tantei_mondai / tantei_kotae / tantei_cards）を つくる
// つかい方：node docs_src/gen_tantei.js <リポジトリの パス> [出力先]（Playwright が 必要）
// カードの 絵と しつもんは index.html の TT-DATA（アプリと 同じ もの）を つかう
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const block = src.slice(src.indexOf('/*TT-DATA-BEGIN*/'), src.indexOf('/*TT-DATA-END*/'));
const {TT_COL, TT_THEMES, TT_SHAPE, ttSvg, ttHas, ttYes, ttPick, ttOpt, ttBest, ttLog} = new Function(block + '\nreturn {TT_COL, TT_THEMES, TT_SHAPE, ttSvg, ttHas, ttYes, ttPick, ttOpt, ttBest, ttLog};')();

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261226; const R = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const THS = ['katachi', 'mochimono', 'kudamono'];
const plan = [[0,6],[1,6],[2,6],[0,8],[1,8],[2,8]], rvPlan = [[0,6],[1,6]];
const mkBest = ([t,n]) => { const th = THS[t]; return Object.assign(ttBest(ttPick(th, n, R), th, R), {th}); };
const mkLog = ([t,n]) => { const th = THS[t], S = ttPick(th, n, R), sec = S[Math.floor(R()*S.length)]; return {th, S, sec, log:ttLog(S, sec, th, R)}; };
const mkHalf = ([t,n]) => { const th = THS[t], S = ttPick(th, n, R), qs = TT_THEMES[th].qs.filter(q=>{ const y = ttYes(S, q).length; return y && y < S.length; });
  const m0 = Math.min(...qs.map(q=>Math.max(ttYes(S, q).length, S.length - ttYes(S, q).length))); return {th, S, good:qs.filter(q=>Math.max(ttYes(S, q).length, S.length - ttYes(S, q).length)===m0)}; };
const P1 = plan.map(mkBest), P1r = rvPlan.map(mkBest);
const P2 = plan.map(mkLog), P2r = rvPlan.map(mkLog);
const P3 = [[0,6],[1,6],[2,6],[0,8]].map(mkHalf), P3r = [[1,8],[2,8]].map(mkHalf);

const css = `@page{size:A4;margin:11mm 12mm 9mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:5px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nm{font-size:12px}.hd .nm span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.55;margin:3px 0 6px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.q{border:1.5px solid #f1c4d4;border-radius:9px;padding:2mm 2.5mm;height:58mm;display:flex;flex-direction:column;break-inside:avoid}.q.rv{border-color:#ffcc80;background:#fffaf0}
.q .no{font-weight:800;color:#c2185b;font-size:14px}.q.rv .no{color:#e65100}
.cs{display:grid;grid-template-columns:repeat(4,1fr);gap:1mm;margin:1mm 0}.cs.s6{grid-template-columns:repeat(3,1fr)}
.c{border:1px solid #ccc;border-radius:5px;text-align:center;padding:.5mm 0;font-size:7.5px;line-height:1.15;position:relative}.c svg{width:8mm;height:8mm;display:block;margin:0 auto}
.c.y{border:1.6px solid #43a047;background:#e8f5e9}.c.hit{border:2.2px solid #e53935;background:#ffebee}.c.off{opacity:.35}
.ch{margin-top:auto;display:flex;flex-wrap:wrap;gap:1mm}.ch span{border:1.3px solid #999;border-radius:12px;padding:.3mm 6px;font-size:11px;font-weight:700}
.ch span.a{border-color:#e53935;color:#e53935;background:#ffebee}.ch span small{font-weight:400;color:#555;margin-left:4px;font-size:9px}
.lg{font-size:11px;line-height:1.45;margin:.5mm 0;padding-left:16px}.lg b{display:inline-block;min-width:24mm}.lg i{font-style:normal;font-weight:800;border-radius:8px;padding:0 5px}.lg i.y{background:#e8f5e9;color:#2e7d32}.lg i.n{background:#eceff1;color:#455a64}
.ab{margin-top:auto;border:1.5px solid #999;border-radius:6px;height:10mm;position:relative;font-size:12px;padding:1mm 2mm}.ab i{position:absolute;left:3px;top:1px;font-size:8.5px;color:#999;font-style:normal}
.ans{margin-top:auto;color:#e53935;font-weight:800;font-size:12.5px;line-height:1.4}.tip{font-size:9.5px;color:#555;line-height:1.4}
.ft{font-size:9px;color:#999;text-align:right;margin-top:3px}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:9mm}.kt th{background:#fde7ef}
.cards{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.card{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;height:62mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2mm}
.card svg{width:30mm;height:30mm}.card b{font-size:13px}
.qcards{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa;margin-top:3mm}
.qcard{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;height:15mm;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nm">なまえ<span></span></div>':''}</div>`;
const cardsHTML = (S, cls) => `<div class="cs ${S.length<=6?'s6':''}">${S.map(c=>`<div class="c ${cls?cls(c):''}">${ttSvg(c, 'x')}${c.n}</div>`).join('')}</div>`;
const ansYN = a => a ? 'はい' : 'いいえ';
// ① どの しつもんが いい？
const cell1 = (P, label, rv, key) => { const A = P.opts.find(o=>o.good);
  return `<div class="q ${rv?'rv':''}"><div><span class="no">${label}</span>　いちばん いい しつもんに ○</div>${cardsHTML(P.S, key ? c=>A.yes.includes(c)?'y':'' : null)}
  <div class="ch">${P.opts.map(o=>`<span class="${key&&o.good?'a':''}">${o.q}${key?`<small>はい ${o.yes.length}まい／いいえ ${P.S.length-o.yes.length}まい</small>`:''}</span>`).join('')}</div></div>`; };
// ② こたえから しぼる
const cell2 = (P, label, rv, key) => `<div class="q ${rv?'rv':''}"><div><span class="no">${label}</span>　脳くんの カードに ○</div>
  <ol class="lg">${P.log.map(l=>`<li><b>${l.q.q}</b><i class="${l.a?'y':'n'}">${ansYN(l.a)}</i></li>`).join('')}</ol>${cardsHTML(P.S, key ? c=>c===P.sec?'hit':'off' : null)}
  ${key?`<div class="tip">${P.log.map(l=>`${l.a?l.q.y:l.q.n}`).join(' → ')} → 「${P.sec.n}」</div>`:''}</div>`;
// ③ 半分に わける しつもんを 書こう
const cell3 = (P, label, rv, key) => `<div class="q ${rv?'rv':''}"><div><span class="no">${label}</span>　半分に わける しつもんを 書こう</div>${cardsHTML(P.S)}
  ${key ? `<div class="ans">れい：${P.good.slice(0,3).map(q=>q.q).join('　')}</div><div class="tip">はい ${ttYes(P.S, P.good[0]).length}まい／いいえ ${P.S.length-ttYes(P.S, P.good[0]).length}まい。ほかの しつもんでも、半分に 近ければ ○</div>` : `<div class="ab"><i>しつもん</i></div>`}</div>`;
const pages = key => [
  ['① どの しつもんが いい？', 'カードの 中から 脳くんが 1まい えらびました。「はい」でも「いいえ」でも のこりが 半分に なる しつもんに ○を つけよう。', P1, P1r, cell1],
  ['② こたえから しぼる', 'しつもんと こたえを 上から じゅんに 読んで、あてはまらない カードに ×を つけていこう。のこった カードに ○。', P2, P2r, cell2],
  ['③ 半分に わける しつもん', '色・形・大きさ・なまえの 文字の 数など、見て わかる ことで しつもんを つくろう。「はい」で こたえる カードの 数も 数えよう。', P3, P3r, cell3],
].map(([t, lead, qs, rvs, cell])=>`<div class="pg">${hd('はい・いいえ たんてい　' + t + (key?'　こたえ':''), !key)}<p class="lead">${key ? '赤が こたえ（①は みどりの カードが「はい」）。' : lead}</p>
  <div class="grid">${qs.map((q,i)=>cell(q, String(i+1), false, key)).join('')}${rvs.map((q,i)=>cell(q, 'にた問題'+(i+1), true, key)).join('')}</div>
  <div class="ft">${key ? 'にた問題（オレンジ）は、まちがえた ときに 出します。' : 'まちがえたら、オレンジの にた問題も やろう。日を あけて（1日→3日→7日）もう一度。4回 できたら 定着'}</div></div>`).join('');
const mondai = pages(false);
const kotae = `<div class="pg">${hd('はい・いいえ たんてい　こたえと 考え方', false)}<div class="note">
<b>いい しつもん</b>は、「はい」でも「いいえ」でも のこりが <b>半分</b>くらいに なる しつもんです。8まいなら 4まいと 4まい。<br>
「それは ◯◯？」と 1まいを 当てる しつもんは、はずれると 1まいしか へりません。<br>
<b>「いいえ」も ヒント</b>：「あかい？」→ いいえ なら、あかい カードは ぜんぶ ちがいます。<br>
いつも ちょうど 半分に わけられると、8まいは 3回、16まいは 4回で わかります（2→4→8→16 と 2ばいずつ）。半分に わけられない ときは、半分に いちばん 近い しつもんを えらびます。<br>
<b>まちがえたら</b>：その場で オレンジの にた問題を します。「なぜ その しつもんが いいの？」「はいなら 何まい のこる？」と 数を 言えたら ほめます。</div></div>` + pages(true);

// カード：いろと かたち 16まい（大きい）・くだもの 9まい・もちもの 3まい
const big = TT_THEMES.katachi.cards.filter(c=>c.t[2]==='big');
const fruit = TT_THEMES.kudamono.cards, items = ['fusen_aka','kasa_ao','boushi_ki'].map(k=>TT_THEMES.mochimono.cards.find(c=>c.k===k));
const cardPage = (t, cs) => `<div class="pg">${hd(t, false)}<div class="cards">${cs.map(c=>`<div class="card">${ttSvg(c, 'x')}<b>${c.n}</b></div>`).join('')}</div></div>`;
const qs = ['あかい？','あおい？','きいろい？','みどりいろ？','まる？','さんかく？','しかく？','ほし？','大きい？','まるい かたち？','なまえが 2もじ？','なまえが 3もじ？'];
const cards = cardPage('たんてい カード　いろと かたち（16まい）', big)
  + cardPage('たんてい カード　くだもの・もちもの（12まい）', fruit.concat(items))
  + `<div class="pg">${hd('しつもんカード・あそび方', false)}
<p class="lead">しつもんカードを 切って つかいます。じぶんで 考えた しつもんは 白い カードに 書きます。しつもんは「はい」か「いいえ」で こたえられる ものだけ。</p>
<div class="qcards">${qs.concat(['','','','']).map(q=>`<div class="qcard">${q}</div>`).join('')}</div>
<h2>2人で あそぶ（5分）</h2>
<ol><li>カードを 6〜8まい ならべます（はじめは 6まい）。</li>
<li>出題する 人は、その 中から 1まいを 心の中で きめて、紙に こっそり 書きます。</li>
<li>当てる 人は「はい・いいえ」で こたえられる しつもんを 1つ します。</li>
<li>こたえを 聞いたら、あてはまらない カードを うらがえします（「いいえ」でも うらがえせる カードが あるよ）。</li>
<li>1まいに なったら、「◯◯だから この カード」と 理由を 言って こたえあわせ。しつもんの 回数を 数えます。</li>
<li>役を かわります。少ない 回数で 当てたら 勝ち…では なく、「いい しつもん」を 言えた 人に 拍手。</li></ol>
<h2>グループ・高齢者の 集まりでは</h2>
<ul><li>ホワイトボードに カードを はり、先生が 出題。みんなで しつもんを 考えて、1つずつ 聞きます。</li>
<li>「はいなら 何まい のこる？」を みんなで 数えてから しつもんすると、半分に わける 考え方が 身に つきます。</li>
<li>くだものは 名前を 声に 出して 読みます（「なまえが 3もじ？」の しつもんに つかえます）。</li></ul></div>
<div class="pg">${hd('はい・いいえ たんてい　きろく用紙')}
<h2>アプリ・ワークの きろく（日を あけて 1日→3日→7日、4回 合格で 定着）</h2>
<table class="kt"><tr><th>モード</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
${['どの しつもんが いい？','こたえから しぼる','あてよう（少ない 回数で）','声だけで しぼる','まぜて 5分'].map(t=>`<tr><td style="text-align:left">${t}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
<h2>2人で あそんだ きろく</h2>
<table class="kt"><tr><th>月/日</th><th>カードの まい数</th><th>当てた カード</th><th>しつもんの 回数</th><th>いちばん よかった しつもん</th></tr>
${[1,2,3,4,5,6].map(()=>`<tr><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['tantei_mondai.pdf', mondai], ['tantei_kotae.pdf', kotae], ['tantei_cards.pdf', cards]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
