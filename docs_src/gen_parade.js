// パレード メモ の プリント（parade_mondai / parade_kotae / parade_cards）を つくる
// つかい方：node docs_src/gen_parade.js <リポジトリの パス> [出力先]（Playwright が 必要）
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const block = src.slice(src.indexOf('/*PD-DATA-BEGIN*/'), src.indexOf('/*PD-DATA-END*/'));
const D = new Function(block + '\nreturn {PD_ITEMS, PD_GRP, PD_GKEYS, PD_KEYS, pdName, pdG, pdPic};')();
const {PD_ITEMS, PD_GRP, PD_GKEYS, PD_KEYS, pdName, pdG, pdPic} = D;

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261224; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const shuf = a => { const b = a.slice(); for (let i=b.length-1;i>0;i--){ const j = Math.floor(rnd()*(i+1)); [b[i],b[j]] = [b[j],b[i]]; } return b; };
const lastQ = (n, len) => { const seq = shuf(PD_KEYS).slice(0, len); return {type:'last', n, seq, ans:seq.slice(-n)}; };
const grpQ = (n, len) => { const pk = shuf(PD_GKEYS).slice(0,n), gs = PD_GKEYS.filter(g=>pk.includes(g)), pool = PD_KEYS.filter(k=>gs.includes(pdG(k)));
  let seq; do { seq = shuf(pool).slice(0, len); } while (!gs.every(g=>seq.some(k=>pdG(k)===g)) || !gs.some(g=>seq.filter(k=>pdG(k)===g).length>=2));
  const ans = {}; seq.forEach(k=>{ ans[pdG(k)] = k; }); return {type:'grp', n, gs, seq, ans}; };
// 長さは だんだん のびる（止まる ところが わからない ように ばらつかせる）
const PAGES = [
  {t:'① さいごの 2つ', lead:'読む 人が ことばを 1つずつ 読みます。「ピタッ」と 止まったら、さいごの 2つを 読んだ じゅんに 書こう（下の 絵を ゆびさしても よい）。', qs:[4,5,4,6,5,7].map(l=>lastQ(2,l)), rv:[5,6].map(l=>lastQ(2,l))},
  {t:'② さいごの 3つ', lead:'こんどは さいごの 3つ。あたらしい ことばが 来たら、いちばん ふるいのを すてて 入れかえよう。', qs:[5,6,5,7,6,8].map(l=>lastQ(3,l)), rv:[6,7].map(l=>lastQ(3,l))},
  {t:'③ さいごの 4つ', lead:'さいごの 4つ。口の 中で 4つを くりかえしながら 聞こう。', qs:[6,7,6,8,7,9].map(l=>lastQ(4,l)), rv:[7,8].map(l=>lastQ(4,l))},
  {t:'④ なかまごとの さいご', lead:'くだもの・どうぶつ・のりもの、それぞれ いちばん さいごに 聞こえたのは どれ？ なかまの 絵に ○を つけよう。', qs:[[2,5],[2,6],[2,7],[3,6],[3,7],[3,8]].map(([n,l])=>grpQ(n,l)), rv:[[2,6],[3,7]].map(([n,l])=>grpQ(n,l))},
];

const css = `@page{size:A4;margin:12mm 12mm 10mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:6px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nm{font-size:12px}.hd .nm span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.6;margin:4px 0 8px}
.bank{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;border:1.5px dashed #ccc;border-radius:8px;padding:4px;margin-bottom:8px}
.bank div{width:15.5mm;text-align:center;font-size:9.5px;border:1.5px solid var(--c);background:var(--b);border-radius:5px;padding:1px}.bank svg{width:100%;height:auto;display:block}
.q{display:flex;align-items:center;gap:8px;border:1.5px solid #f1c4d4;border-radius:10px;padding:8px 10px;margin-bottom:9px}
.q .no{font-weight:800;color:#c2185b;font-size:16px;width:22px}
.box{flex:1;height:19mm;border:1.5px solid #999;border-radius:6px;position:relative}.box i{position:absolute;left:4px;top:1px;font-style:normal;font-size:9px;color:#c2185b}
.arr{color:#bbb;font-size:12px}
.gq{border:1.5px solid #f1c4d4;border-radius:10px;padding:3px 10px;margin-bottom:4px;display:flex;align-items:center}.gq .rows{flex:1}.gq .no{font-weight:800;color:#c2185b;font-size:15px;margin-right:6px}
.gr{display:flex;align-items:center;gap:5px;margin:2px 0}.chip{width:20mm;text-align:center;font-weight:800;font-size:12px;color:var(--c);background:var(--b);border:1.5px solid var(--c);border-radius:20px;padding:2px}
.gr .p{width:10.5mm;border:1.5px solid var(--c);background:var(--b);border-radius:5px;padding:1px;text-align:center;font-size:8.5px}.gr .p svg{width:100%;height:auto;display:block}
.p.ok{outline:2.5px solid #e53935;outline-offset:1px;border-radius:50%}
.ft{font-size:9px;color:#999;text-align:right;margin-top:4px}
/* こたえ */
.k{border:1.5px solid #ddd;border-radius:8px;padding:4px 8px;margin-bottom:4px;font-size:12px;break-inside:avoid}.k.rv{background:#fff8e1;border-color:#ffcc80}
.k .t{font-weight:800;margin-bottom:3px}.k .t b{color:#c2185b}.k .t em{font-style:normal;color:#e53935;font-weight:800;margin-left:6px}
.seq{display:flex;flex-wrap:wrap;gap:4px;align-items:center}.seq span{border:1.5px solid #ccc;border-radius:14px;padding:1px 8px;background:#fff}.seq span.a{border-color:#e53935;color:#e53935;font-weight:800;background:#ffebee}
.seq .stop{border:none;background:none;color:#e2668f;font-weight:900}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
/* カード */
.cards{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.card{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;padding:2.5mm 4mm;text-align:center}.card .in{border:3px solid var(--c);background:var(--b);border-radius:10px;padding:2mm}.card svg{width:27mm;height:auto;display:block;margin:0 auto}
.card b{display:block;font-size:15px;margin-top:1mm}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:5px;text-align:center;height:9mm}.kt th{background:#fde7ef}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}`;
const gv = id => `--c:${PD_GRP[pdG(id)].c};--b:${PD_GRP[pdG(id)].bg}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nm">なまえ<span></span></div>':''}</div>`;
const bank = `<div class="bank">${PD_KEYS.map(id=>`<div style="${gv(id)}">${pdPic(id)}${pdName(id)}</div>`).join('')}</div>`;
const lab = (i,n) => i===n-1 ? 'さいご' : String(i+1);

// 答える 用紙
let mondai = PAGES.map((P, pi)=>{
  const qs = P.qs.map((q, i)=>{
    if (q.type==='last') return `<div class="q"><span class="no">${i+1}</span>${Array.from({length:q.n},(_,j)=>`<div class="box"><i>${lab(j,q.n)}</i></div>`).join('<span class="arr">→</span>')}</div>`;
    return `<div class="gq"><span class="no">${i+1}</span><div class="rows">${q.gs.map(g=>`<div class="gr"><span class="chip" style="--c:${PD_GRP[g].c};--b:${PD_GRP[g].bg}">${PD_GRP[g].n}</span>${PD_KEYS.filter(k=>pdG(k)===g).map(id=>`<span class="p" style="${gv(id)}">${pdPic(id)}${pdName(id)}</span>`).join('')}</div>`).join('')}</div></div>`;
  }).join('');
  return `<div class="pg">${hd('パレード メモ　' + P.t)}<p class="lead">${P.lead}</p>${pi<3?bank:''}${qs}<div class="ft">日を あけて（1日→3日→7日）もう一度。4回 できたら 定着</div></div>`;
}).join('');

// 読み上げ台本と こたえ
const kq = (q, label, rv) => {
  const a = new Set(q.type==='grp' ? Object.values(q.ans) : q.ans);
  const ans = q.type==='grp' ? q.gs.map(g=>`${PD_GRP[g].n}＝${pdName(q.ans[g])}`).join('・') : q.ans.map(pdName).join(' → ');
  return `<div class="k ${rv?'rv':''}"><div class="t"><b>${label}</b>　${q.seq.length}こ<em>こたえ：${ans}</em></div><div class="seq">${q.seq.map(id=>`<span class="${a.has(id)?'a':''}">${pdName(id)}</span>`).join('')}<span class="stop">ピタッ！</span></div></div>`;
};
let kotae = `<div class="pg">${hd('パレード メモ　読み上げ台本と こたえ', false)}
<div class="note"><b>読み方</b>　ことばを 1つずつ、2びょうくらいの 間を あけて 同じ 調子で 読みます（ゆっくりの ときは 3びょう）。さいごに「ピタッ！」と言うか、手を 1回 たたきます。<b>何こ 読むかは 言いません</b>。<br>
<b>こたえの 見かた</b>　赤い ことばが こたえ。①〜③は 赤い ことばを 読んだ じゅんに 書けば せいかい。④は なかまごとに、いちばん あとに 読んだ ものが こたえ。<br>
<b>まちがえたら</b>　その場で 黄色の「にた問題」を 読みます。点数より「入れかえながら おぼえられた」ことを ほめます。</div>
${PAGES.map(P=>`<h2>${P.t}</h2>${P.qs.map((q,i)=>kq(q, '問題'+(i+1))).join('')}${P.rv.map((q,i)=>kq(q, 'にた問題'+(i+1), true)).join('')}`).join('')}</div>`;

// カードと 進め方・きろく
const order = [...PD_GKEYS.flatMap(g=>PD_KEYS.filter(k=>pdG(k)===g))];
let cards = `<div class="pg">${hd('パレード メモ　絵カード')}<p class="lead">点線で 切って つかいます。くだもの（赤）・どうぶつ（茶）・のりもの（青）の 15まい。</p>
<div class="cards">${order.map(id=>`<div class="card"><div class="in" style="${gv(id)}">${pdPic(id)}</div><b>${pdName(id)}</b></div>`).join('')}</div></div>
<div class="pg">${hd('パレード メモ　2人で する 進め方・きろく用紙')}
<h2>2人で する 進め方（1回 5分）</h2>
<ol><li>見せる 人は カードを まぜて、うらにして 1つの 山に します。</li>
<li>1まいずつ おもてにして 見せ、名前を 言って（2びょう）、すぐ うらにして 横に ならべます。</li>
<li>どこで 止めるかは 見せる 人が きめます。止めるときは「ピタッ！」。</li>
<li>答える 人は「さいごの 3つ」なら、読んだ じゅんに 言います（見本の 絵カードを もう1組 ならべて ゆびさしても よい）。</li>
<li>ふせた カードを うしろから めくって こたえあわせ。</li>
<li>まちがえたら、すぐに 同じ 数で もう1回（にた問題）。</li>
<li>なかまごとの さいご：止まったら「くだものは？」「どうぶつは？」と 聞きます。</li></ol>
<h2>じょうずに なる コツ</h2>
<ul><li>あたらしい カードが 来たら、いちばん ふるいのを すてて、口の 中で くりかえす。</li>
<li>なかまごとに「くだものは りんご」と きめて おき、同じ なかまが 来たら 入れかえる。</li>
<li>2回 つづけて できたら、出す まい数を 1まい ふやす。むずかしい ときは 1まい へらす。</li></ul>
<h2>きろく用紙（日を あけて 1日→3日→7日、4回 できたら 定着）</h2>
<table class="kt"><tr><th>レベル</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th><th>いちばん 長かった パレード</th></tr>
${['さいごの 2つ','さいごの 3つ','さいごの 4つ','なかまごとの さいご（2なかま）','なかまごとの さいご（3なかま）','声だけで（目を とじて）'].map(t=>`<tr><td style="text-align:left">${t}</td><td></td><td></td><td></td><td></td><td>　　こ</td></tr>`).join('')}</table>
<p class="lead" style="margin-top:8px">くらしの 中で：かいものの とき、さいごに かごに 入れた 3つを 言って みよう。</p></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['parade_mondai.pdf', mondai], ['parade_kotae.pdf', kotae], ['parade_cards.pdf', cards]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
