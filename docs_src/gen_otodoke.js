// おとどけ ペア の プリント（otodoke_mondai / otodoke_kotae / otodoke_cards）を つくる
// つかい方：node docs_src/gen_otodoke.js <リポジトリの パス> [出力先]（Playwright が 必要）
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const D = new Function(cut('/*PD-DATA-BEGIN*/', '/*PD-DATA-END*/') + cut('/*TD-DATA-BEGIN*/', '/*TD-DATA-END*/')
  + '\nreturn {TD_GUEST, TD_GIFT, TD_FACE, TD_NAME, TD_ROOMS, TD_GKEYS, TD_FKEYS, TD_PKEYS, tdGuestPic, tdGiftPic, tdFacePic, tdLine};')();
const {TD_GUEST, TD_GIFT, TD_FACE, TD_NAME, TD_ROOMS, TD_GKEYS, TD_FKEYS, TD_PKEYS, tdGuestPic, tdGiftPic, tdFacePic, tdLine} = D;

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261231; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const shuf = a => { const b = a.slice(); for (let i=b.length-1;i>0;i--){ const j = Math.floor(rnd()*(i+1)); [b[i],b[j]] = [b[j],b[i]]; } return b; };

// 1まい分の 組と しつもん
function make(kind, n){
  const aPool = shuf(kind==='face' ? TD_PKEYS : TD_GKEYS);
  let bPool = kind==='gift' ? shuf(TD_FKEYS) : kind==='room' ? shuf(TD_ROOMS) : shuf(TD_NAME.map((_,i)=>i));
  if (kind==='gift' && n>=4){ const lk = bPool.find(x=>TD_GIFT[x].like); const l2 = TD_GIFT[lk].like; bPool = [lk, l2, ...bPool.filter(x=>x!==lk && x!==l2)]; }
  const pairs = Array.from({length:n}, ()=>({kind, a:aPool.shift(), b:bPool.shift()}));
  const order = shuf(pairs.map((_,i)=>i));
  order.forEach((ix, j)=>{ pairs[ix].dir = j % 2 ? 'a' : 'b'; });
  const asks = shuf(pairs.slice());
  asks.forEach(p=>{
    if (p.dir==='a'){ const own = pairs.map(x=>x.a), pool = (kind==='face' ? TD_PKEYS : TD_GKEYS).filter(x=>!own.includes(x)); p.opts = shuf([...own, shuf(pool)[0]]); }
    else { const own = pairs.map(x=>x.b); let ex;
      if (kind==='gift'){ const lk = TD_GIFT[p.b].like; ex = lk && !own.includes(lk) ? lk : shuf(TD_FKEYS.filter(x=>!own.includes(x)))[0]; }
      else if (kind==='room'){ ex = [p.b-1, p.b+1].find(x=>TD_ROOMS.includes(x) && !own.includes(x)) || shuf(TD_ROOMS.filter(x=>!own.includes(x)))[0]; }
      else ex = shuf(TD_NAME.map((_,i)=>i).filter(x=>!own.includes(x)))[0];
      p.opts = shuf([...own, ex]); }
  });
  return {kind, pairs, asks};
}
const PAGES = [
  {t:'① おとどけ 2くみ', kind:'gift', n:2}, {t:'② おとどけ 3くみ', kind:'gift', n:3}, {t:'③ おとどけ 4くみ', kind:'gift', n:4},
  {t:'④ へやばんごう 3くみ', kind:'room', n:3}, {t:'⑤ なまえと かお 3人', kind:'face', n:3}, {t:'⑥ なまえと かお 4人', kind:'face', n:4},
].map(P=>Object.assign(P, make(P.kind, P.n)));

const aName = p => p.kind==='face' ? TD_FACE[p.a].f + 'の 人' : TD_GUEST[p.a].n + 'さん';
const bName = (kind, b) => kind==='gift' ? TD_GIFT[b].n : kind==='room' ? b + 'ばん' : TD_NAME[b][0] + 'さん';
const aView = (kind, a, lab) => kind==='face' ? `${tdFacePic(a)}${lab?`<span>${TD_FACE[a].f}</span>`:''}` : `${tdGuestPic(a)}<span>${TD_GUEST[a].n}</span>`;
const bView = (kind, b) => kind==='gift' ? `${tdGiftPic(b)}<span>${TD_GIFT[b].n}</span>` : kind==='room' ? `<em class="num">${b}</em><span>ばん</span>` : `<em class="nm">${TD_NAME[b][0]}</em><span>さん</span>`;
const COL = {guest:'--c:#8d6e63;--b:#f3ece8', gift:'--c:#e2668f;--b:#fff0f5', face:'--c:#1e88e5;--b:#e3f2fd', room:'--c:#2e7d32;--b:#e8f5e9', name:'--c:#6a1b9a;--b:#f3e5f5'};
const aCol = k => k==='face' ? COL.face : COL.guest, bCol = k => k==='gift' ? COL.gift : k==='room' ? COL.room : COL.name;
const qText = (kind, p) => p.dir==='b'
  ? (kind==='face' ? 'この 人の なまえは？' : kind==='room' ? `${TD_GUEST[p.a].n}さんの へやは なんばん？` : `${TD_GUEST[p.a].n}さんには なにを とどける？`)
  : (kind==='face' ? `${TD_NAME[p.b][0]}さんは どの 人？` : kind==='room' ? `${p.b}ばんの へやは だれ？` : `${TD_GIFT[p.b].n}は だれに とどける？`);

const css = `@page{size:A4;margin:11mm 12mm 9mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:6px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nmf{font-size:12px}.hd .nmf span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.6;margin:4px 0 6px}
.sec{font-weight:800;font-size:13px;color:#c2185b;margin:2px 0 4px}
.pairs{display:flex;flex-wrap:wrap;gap:4mm;justify-content:center;border:2px solid #f1c4d4;border-radius:12px;padding:3mm;background:#fffafc}
.pair{display:flex;align-items:center;gap:2mm;width:84mm;border:1px solid #f6d6e2;border-radius:10px;padding:2mm;background:#fff}
.c{border:2px solid var(--c);background:var(--b);border-radius:8px;text-align:center;padding:1mm;color:#5a4a42}.c svg{width:100%;height:auto;display:block}
.c span{display:block;font-size:10.5px;font-weight:700;line-height:1.2}.c .num{display:block;font-style:normal;font-weight:900;color:var(--c);font-size:22px;line-height:1.5}
.c .nm{display:block;font-style:normal;font-weight:900;color:var(--c);font-size:15px;line-height:2.1;white-space:nowrap}
.pair .c{width:21mm}.pair i{font-style:normal;font-weight:800;color:#c2185b;font-size:12px}.pair p{flex:1;margin:0;font-size:10.5px;line-height:1.45;color:#5a4a42}
.fold{border-top:2px dashed #999;margin:5mm 0 3mm;text-align:center;font-size:11px;color:#777;line-height:0}.fold span{background:#fff;padding:0 8px;position:relative;top:-1px}
.q{display:flex;align-items:center;gap:3mm;border:1.5px solid #f1c4d4;border-radius:10px;padding:2mm 3mm;margin-bottom:2.5mm;break-inside:avoid}
.q .no{font-weight:800;color:#c2185b;font-size:16px;width:6mm}.q .qt{width:52mm;font-size:12.5px;font-weight:700;line-height:1.4}
.q .show{width:17mm}.q .opts{flex:1;display:flex;gap:2mm;flex-wrap:wrap}.q .opts .c{width:16mm}.q .opts .c span{font-size:9.5px}.q .opts .c .num{font-size:17px}.q .opts .c .nm{font-size:12px;line-height:1.9}
.c.ok{outline:3px solid #e53935;outline-offset:1.5px;border-radius:50%}
.my{border:1.5px dashed #ce93d8;border-radius:10px;padding:2mm 3mm;font-size:11.5px;margin-top:2mm;min-height:16mm;background:#fdf7ff}
.ft{font-size:9px;color:#999;text-align:right;margin-top:3px}
.k{border:1.5px solid #ddd;border-radius:8px;padding:4px 8px;margin-bottom:5px;font-size:12px;break-inside:avoid}.k.rv{background:#fff8e1;border-color:#ffcc80}
.k b{color:#c2185b}.k .a{color:#e53935;font-weight:800}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.cards{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.card{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;padding:2mm 3mm;text-align:center}.card .c{border-width:3px;border-radius:10px;padding:1.5mm}.card .c svg{width:30mm;margin:0 auto}
.card .c span{font-size:14px;margin-top:1mm}.card .c .nm{font-size:22px;line-height:1.6}.card .c .nmc{height:30mm;display:flex;flex-direction:column;justify-content:center}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:5px;text-align:center;height:9mm}.kt th{background:#fde7ef}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nmf">なまえ<span></span></div>':''}</div>`;

// 問題
const mondai = PAGES.map((P, pi)=>{
  const join = P.kind==='face' ? 'は' : 'に';
  const pairs = P.pairs.map(p=>`<div class="pair"><div class="c" style="${aCol(P.kind)}">${aView(P.kind, p.a, P.kind==='face')}</div><i>${join}</i><div class="c" style="${bCol(P.kind)}">${bView(P.kind, p.b)}</div><p>${tdLine(p)}</p></div>`).join('');
  const qs = P.asks.map((p, i)=>{
    const show = p.dir==='b' ? `<div class="c show" style="${aCol(P.kind)}">${aView(P.kind, p.a, false)}</div>` : `<div class="c show" style="${bCol(P.kind)}">${bView(P.kind, p.b)}</div>`;
    const opts = p.opts.map(x=>p.dir==='a' ? `<div class="c" style="${aCol(P.kind)}">${aView(P.kind, x, false)}</div>` : `<div class="c" style="${bCol(P.kind)}">${bView(P.kind, x)}</div>`).join('');
    return `<div class="q"><span class="no">${i+1}</span><span class="qt">${qText(P.kind, p)}</span>${show}<div class="opts">${opts}</div></div>`;
  }).join('');
  const lead = pi===0 ? '上の「だれに・なにを」を、ひと言を 声に 出して 読みながら おぼえよう。おぼえたら 点線で うしろに 折って かくし、10 かぞえてから 下の しつもんに 答えよう。こたえの 絵に ○を つけます。'
    : P.kind==='room' ? 'お客さんと へやばんごうを おぼえよう。「うさぎさん、103」と リズムよく 2かい 言うと のこりやすいよ。'
    : P.kind==='face' ? 'まず 見た目の とくちょうを 1つ 見つけて、名前の「もの」を そこに のせて 思いうかべよう。顔を 見て 名前、名前を 見て 顔。両方から たずねます。'
    : '上を おぼえて、折って かくしてから 答えよう。にて いる もの（りんごと トマト など）に 気を つけて。';
  return `<div class="pg">${hd('おとどけ ペア　' + P.t)}<p class="lead">${lead}</p><div class="sec">おぼえる</div><div class="pairs">${pairs}</div>
    <div class="fold"><span>✂ ここで うしろに 折って かくそう</span></div><div class="sec">こたえる（○を つけよう）</div>${qs}
    <div class="my">✍ じぶんで つくった むすびの ひと言（1つ 書こう）</div><div class="ft">日を あけて（1日→3日→7日）もう一度。4回 できたら 定着</div></div>`;
}).join('');

// こたえ
const kotae = `<div class="pg">${hd('おとどけ ペア ワーク　こたえ', false)}
<div class="note"><b>こたえの 見かた</b>　赤い 字が こたえ。1つずつ「〇〇さんに 〇〇」と 声に 出して たしかめます。<br>
<b>まちがえたら</b>　その場で 上の 組を もう一度 見せて、ひと言を いっしょに 言います。つぎに 黄色の「にた問題」（同じ 組を 逆の 向きから）を 口で たずねます。<br>
<b>ほめる ところ</b>　点数よりも「ひと言を じぶんで つくれた」「逆からも 思い出せた」ことを ほめます。</div>
${PAGES.map(P=>{
  const ans = P.asks.map((p,i)=>`<div class="k"><b>${i+1}</b>　${qText(P.kind, p)}　→　<span class="a">${p.dir==='a' ? aName(p) : bName(P.kind, p.b)}</span></div>`).join('');
  const rv = P.asks.slice(0, 2).map(p=>{ const r = Object.assign({}, p, {dir: p.dir==='a' ? 'b' : 'a'});
    return `<div class="k rv"><b>にた問題</b>　${qText(P.kind, r)}　→　<span class="a">${r.dir==='a' ? aName(r) : bName(P.kind, r.b)}</span></div>`; }).join('');
  return `<h2>${P.t}</h2>${ans}${rv}`;
}).join('')}</div>`;

// カードと 進め方・きろく
const card = (sty, inner) => `<div class="card"><div class="c" style="${sty}">${inner}</div></div>`;
const allCards = [
  ...TD_GKEYS.map(id=>card(COL.guest, `${tdGuestPic(id)}<span>${TD_GUEST[id].n}</span>`)),
  ...TD_FKEYS.map(id=>card(COL.gift, `${tdGiftPic(id)}<span>${TD_GIFT[id].n}</span>`)),
  ...TD_PKEYS.map(id=>card(COL.face, `${tdFacePic(id)}<span>${TD_FACE[id].f}</span>`)),
  ...TD_NAME.map(n=>card(COL.name, `<div class="nmc"><em class="nm">${n[0]}</em><span>さん</span></div>`)),
];
const per = 20, cpages = [];
for (let i=0; i<allCards.length; i+=per) cpages.push(allCards.slice(i, i+per));
const cards = cpages.map((cs, i)=>`<div class="pg">${hd('おとどけ カード（' + (i+1) + '/' + cpages.length + '）', false)}<p class="lead">点線で 切って つかいます。茶色＝お客さん（8まい）、ピンク＝とどけもの（14まい）、青＝かお（8まい）、むらさき＝なまえ（8まい）。</p><div class="cards">${cs.join('')}</div></div>`).join('')
+ `<div class="pg">${hd('おとどけ ペア　2人で する 進め方・きろく用紙')}
<h2>2人で する 進め方（1回 5分）</h2>
<ol><li>出す 人は、お客さんカードと とどけものカードを 3組（はじめは 2組）えらび、1組ずつ ならべて 見せます。</li>
<li>「くまさんが 大きな 手で、はちみつを なめて にっこり」の ように、むすびの ひと言を 2人で 声に 出します（なれたら 答える 人が じぶんで つくる）。</li>
<li>カードを うらに して、10 かぞえる あいだ べつの 話を します（ひとやすみ）。</li>
<li>出す 人は 1まいだけ おもてに して「はちみつは だれに？」「ねこさんには なに？」と、ばらばらの 順に、両方の 向きから たずねます。</li>
<li>まちがえたら、その 組を もう一度 見せて ひと言を 言いなおし、すこし あとで 逆の 向きから もう一度 たずねます（にた問題）。</li>
<li>なまえと かお：かおカードと なまえカードで 同じように します。「めがねの 中に 小さな やま → やまださん」の ように、とくちょうに 名前の「もの」を のせて 思いうかべます。</li>
<li>グループでは、はじめに 1人ずつ「〇〇の △△です」と じこしょうかいを して、さいごに みんなで 名前を 当てあいます。</li></ol>
<h2>じょうずに なる コツ</h2>
<ul><li>2つを べつべつに おぼえないで、いっしょに うごいて いる 1まいの 絵に する。</li>
<li>ひと言は へんな ほど、たのしい ほど のこる。じぶんで つくった ひと言が いちばん のこる。</li>
<li>2回 つづけて できたら 1組 ふやす。むずかしい ときは 1組 へらす。</li></ul>
<h2>きろく用紙（日を あけて 1日→3日→7日、4回 できたら 定着）</h2>
<table class="kt"><tr><th>レベル</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th><th>じぶんの ひと言</th></tr>
${['おとどけ 2くみ','おとどけ 3くみ','おとどけ 4くみ','おとどけ 6くみ','へやばんごう 3くみ','なまえと かお 3人','なまえと かお 4人'].map(t=>`<tr><td style="text-align:left">${t}</td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
<p class="lead" style="margin-top:8px">くらしの 中で：はじめて あった 人の 名前を、見た目の とくちょうと いっしょに 心の 中で 2かい 言って みよう。</p></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['otodoke_mondai.pdf', mondai], ['otodoke_kotae.pdf', kotae], ['otodoke_cards.pdf', cards]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
