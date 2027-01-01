// うく？ しずむ？ の プリント（uku_mondai / uku_kotae / uku_kiroku）を つくる
// つかい方：node docs_src/gen_uku.js <リポジトリの パス> [出力先]（Playwright が 必要）
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const D = new Function(cut('/*PD-DATA-BEGIN*/', '/*PD-DATA-END*/') + cut('/*UK-DATA-BEGIN*/', '/*UK-DATA-END*/')
  + '\nreturn {UK_R, UK_IT, UK_OMOSA, UK_KATA, UK_NAKA, ukPic, ukWhy, ukBaText};')();
const {UK_R, UK_IT, UK_OMOSA, UK_KATA, UK_NAKA, ukPic, ukWhy, ukBaText} = D;

// きまった 乱数（毎回 おなじ 並びに なる）
let seed = 20270101; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const shuf = a => { const b = a.slice(); for (let i=b.length-1;i>0;i--){ const j = Math.floor(rnd()*(i+1)); [b[i],b[j]] = [b[j],b[i]]; } return b; };

// 問題
const P1 = ['tsumiki','juuen','koori','ringo','keshigomu','booru','tamago','rousoku'].map(id=>({t:'one', id, r:UK_IT[id].r}));
const P2 = [UK_OMOSA[0], UK_OMOSA[1], UK_OMOSA[6], UK_OMOSA[3]].map(([f,s,big])=>({t:'two', f, s, big, r:'zai', lr: rnd()<.5 ? [f,s] : [s,f]}));
const P3 = [['nendoT','nendoF'],['alumiF','alumiT'],['spoon','bowl']].map(([a,b])=>({t:'ba', a, b, r:UK_IT[b].r}));
const P4 = [['mikan','mikanM'],['pettoS','petto'],['bin','binW']].map(([a,b])=>({t:'ba', a, b, r:UK_IT[b].r}));
[...P1, ...P2, ...P3, ...P4].forEach(q=>{ const [r, w] = ukWhy(q); q.right = r; q.opts = shuf([r, w]); });
// にた問題（こたえ用）
const RV = {
  1: [{t:'one', id:'kugi'}, {t:'one', id:'mikan'}],
  2: [{t:'two', f:'koruku', s:'ishi', big:'s'}, {t:'two', f:'rousoku', s:'juuen', big:'f'}],
  3: [{t:'ba', a:'nendoF', b:'nendoT'}],
  4: [{t:'ba', a:'mikanM', b:'mikan'}],
};
const ans = q => q.t==='one' ? (UK_IT[q.id].f ? 'うく' : 'しずむ') : q.t==='two' ? `${UK_IT[q.f].n}（うく）` : (UK_IT[q.b].f ? 'うく' : 'しずむ');
const qtext = q => q.t==='one' ? `${UK_IT[q.id].n}は？` : q.t==='two' ? `${UK_IT[q.f].n}と ${UK_IT[q.s].n}、うくのは どっち？` : ukBaText(q.a, q.b);

const css = `@page{size:A4;margin:11mm 12mm 9mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:6px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nmf{font-size:12px}.hd .nmf span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.6;margin:4px 0 6px}
.keys{display:flex;gap:3mm;font-size:11.5px;margin:0 0 5px}.keys span{border:1.5px solid;border-radius:8px;padding:1px 8px;font-weight:700}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.q{border:1.5px solid #b3e5fc;border-radius:10px;padding:2.5mm 3mm;break-inside:avoid;background:#fff}
.q .top{display:flex;align-items:center;gap:3mm}.q .no{font-weight:800;color:#0277bd;font-size:16px;width:6mm}
.q .it{width:20mm;text-align:center}.q .it svg{width:18mm;height:18mm}.q .nm{font-size:12.5px;font-weight:800;line-height:1.35;flex:1}
.ch{display:flex;gap:4mm;margin:2mm 0 1.5mm 6mm;font-size:13px;font-weight:800}.ch span{border:1.5px solid #999;border-radius:20px;padding:1px 12px}
.why{margin:1mm 0 0 6mm;font-size:11px;line-height:1.5}.why b{color:#c2185b}.why div{margin:1mm 0}.why div::before{content:"（　）";margin-right:2px;color:#777}
.wide .top{gap:5mm}.pair{display:flex;gap:5mm;align-items:flex-end}.pair .it{width:auto}.pair small{display:block;font-size:10px;color:#777}
.tank{display:flex;align-items:center;gap:2mm;font-size:12px;font-weight:700;background:#e1f5fe;border-radius:8px;padding:1.5mm 3mm;margin:1mm 0 0 6mm}
.ft{font-size:9px;color:#999;text-align:right;margin-top:4px}
.ok{outline:2.5px solid #e53935;outline-offset:1px;border-radius:20px}.why div.okw{color:#e53935;font-weight:700}.why div.okw::before{content:"（○）";color:#e53935}
.k{border:1.5px solid #ddd;border-radius:8px;padding:4px 8px;margin-bottom:5px;font-size:12px;break-inside:avoid;line-height:1.55}.k.rv{background:#fff8e1;border-color:#ffcc80}
.k b{color:#0277bd}.k .a{color:#e53935;font-weight:800}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#0277bd}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:10mm}.kt th{background:#e1f5fe}
.cards{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.card{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;padding:3mm;text-align:center;height:50mm;display:flex;flex-direction:column;align-items:center;justify-content:center}
.card svg{width:30mm;height:30mm}.card span{font-size:12.5px;font-weight:800;margin-top:1.5mm;line-height:1.3}
.mat{display:grid;grid-template-columns:1fr 1fr;gap:4mm;height:215mm}.mat div{border:3px solid;border-radius:14px;padding:4mm;font-size:22px;font-weight:900;text-align:center}
.mat .u{border-color:#42a5f5;background:#e3f2fd;color:#1565c0}.mat .s{border-color:#8d6e63;background:#efebe9;color:#5d4037}.mat small{display:block;font-size:12px;font-weight:700;margin-top:2mm}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nmf">なまえ<span></span></div>':''}</div>`;
const KEYS = `<div class="keys">わけの 見かた：${Object.values(UK_R).map(R=>`<span style="border-color:${R.c};color:${R.c}">${R.n}</span>`).join('')}</div>`;
const why = (q, key) => `<div class="why"><b>なぜ？</b>（1つに ○）${q.opts.map(o=>`<div class="${key && o===q.right?'okw':''}">${o}</div>`).join('')}</div>`;
const fu = (f, key) => `<div class="ch"><span class="${key && f?'ok':''}">⬆ うく</span><span class="${key && f===false?'ok':''}">⬇ しずむ</span></div>`;

function page(no, key){
  if (no===1) return `<div class="pg">${hd('うく？ しずむ？　① よそう して たしかめ' + (key?'（こたえ）':''), !key)}
    <p class="lead">水に 入れたら うく？ しずむ？ よそうして ○を つけよう。つぎに「なぜ？」を 2つから えらぼう。洗面器で 本当に ためせる ものは、ためして みよう。</p>${KEYS}
    <div class="grid">${P1.map((q,i)=>`<div class="q"><div class="top"><span class="no">${i+1}</span><div class="it">${ukPic(q.id, 60)}</div><span class="nm">${UK_IT[q.id].n}</span></div>${fu(UK_IT[q.id].f, key)}${why(q, key)}</div>`).join('')}</div>
    <div class="ft">日を あけて（1日→3日→7日）もう一度。4回 できたら 定着</div></div>`;
  if (no===2) return `<div class="pg">${hd('うく？ しずむ？　② おもさの わな' + (key?'（こたえ）':''), !key)}
    <p class="lead">2つを いっしょに 水に 入れます。うくのは どっち？ うく ほうの 絵に ○を つけよう。「おもい ものは しずむ」は ほんとうかな？</p>${KEYS}
    ${P2.map((q,i)=>`<div class="q wide" style="margin-bottom:3mm"><div class="top"><span class="no">${i+1}</span><div class="pair">${q.lr.map(id=>{ const big = (q.big==='f')===(id===q.f);
      return `<div class="it ${key && id===q.f?'ok':''}" style="padding:1mm 3mm">${ukPic(id, big?86:44)}<span class="nm" style="display:block;font-size:12px">${UK_IT[id].n}</span><small>${big?'大きくて おもい':'小さくて かるい'}</small></div>`; }).join('')}</div></div>${why(q, key)}</div>`).join('')}
    <div class="ft">日を あけて（1日→3日→7日）もう一度。4回 できたら 定着</div></div>`;
  const P = no===3 ? P3 : P4, t = no===3 ? '③ かたちで へんしん' : '④ なか みて みよう';
  const lead = no===3 ? '同じ ねんど・同じ アルミはくでも、かたちを かえると どう なる？ 上の けっかを 見てから、下の ものを よそうしよう。（金ぞくの スプーンと ボウルは 同じ 金ぞく）'
    : 'みかんの 皮・ペットボトル・びんの 中に ちゅうもく。中の 空気が かわると どう なる？ 上の けっかを 見てから よそうしよう。';
  return `<div class="pg">${hd('うく？ しずむ？　' + t + (key?'（こたえ）':''), !key)}<p class="lead">${lead}</p>${KEYS}
    ${P.map((q,i)=>`<div class="q wide" style="margin-bottom:3mm"><div class="top"><span class="no">${i+1}</span><div class="pair"><div class="it">${ukPic(q.a, 56)}</div><span style="font-size:22px;color:#0277bd">➜</span><div class="it">${ukPic(q.b, 56)}</div></div><span class="nm">${ukBaText(q.a, q.b)}</span></div>
      <div class="tank">まえ：${UK_IT[q.a].n}は <b style="margin-left:2mm">${UK_IT[q.a].f?'⬆ ういた':'⬇ しずんだ'}</b></div>${fu(UK_IT[q.b].f, key)}${why(q, key)}</div>`).join('')}
    <div class="ft">日を あけて（1日→3日→7日）もう一度。4回 できたら 定着</div></div>`;
}
const mondai = [1,2,3,4].map(n=>page(n, false)).join('');
const kotae = [1,2,3,4].map(n=>page(n, true)).join('') + `<div class="pg">${hd('うく？ しずむ？ ワーク　わけと にた問題', false)}
<div class="note"><b>見かたの まとめ</b><br>${Object.values(UK_R).map(R=>`<b style="color:${R.c}">${R.n}</b>：${R.tip}。`).join('<br>')}</div>
<div class="note"><b>まちがえたら</b>　その場で 同じ 見かたの 黄色の「にた問題」を 口で 出します。よそうが はずれた ときは「あれ？と 思えたのが 発見」と つたえ、できれば 洗面器で ためします。<br>
<b>ほめる ところ</b>　あたった かず よりも「わけを ことばで 言えた」「よそうと ちがった ことに 気づいた」ことを ほめます。</div>
${[1,2,3,4].map(n=>`<h2>${['','① よそう して たしかめ','② おもさの わな','③ かたちで へんしん','④ なか みて みよう'][n]}</h2>`
  + [P1,P2,P3,P4][n-1].map((q,i)=>`<div class="k"><b>${i+1}</b>　${qtext(q)}　→　<span class="a">${ans(q)}</span>　わけ：${q.right}（${UK_R[q.r||'zai'].n}）</div>`).join('')
  + RV[n].map(q=>{ const [r] = ukWhy(q); return `<div class="k rv"><b>にた問題</b>　${qtext(q)}　→　<span class="a">${ans(q)}</span>　わけ：${r}</div>`; }).join('')).join('')}</div>`;

// 実験きろく・カード・なかま分け
const ids = Object.keys(UK_IT).filter(id=>!['bin','binW'].includes(id));
const cardPages = [];
for (let i=0; i<ids.length; i+=20) cardPages.push(ids.slice(i, i+20));
const kiroku = `<div class="pg">${hd('うく？ しずむ？　実験の 進め方と きろく用紙')}
<h2>じゅんび</h2>
<ul><li>洗面器か 大きめの ボウル（水は 5〜8cmくらい、浅めに）・タオル・ぞうきん。</li>
<li>ためす もの：木の つみき・スプーン・10円玉・消しゴム・みかん・からの ペットボトル（ふたを しめる）・アルミはく・ねんど など。</li></ul>
<h2>進め方（1回 5分）</h2>
<ol><li>もの カードを 1まい 見せて「うく？ しずむ？」と よそうし、下の 表に ○を 書きます（みんなで 手を あげても よい）。</li>
<li>そっと 水に 入れて たしかめ、けっかを 書きます。</li>
<li>「なぜ？」を ざいりょう・なかの 空気・かたち の どれかで 話しあい、わけの らんに 書きます。</li>
<li>アルミはくは、ぎゅっと まるめた ものと ふねの かたちの ものを くらべます。みかんは 皮つきと 皮を むいた ものを くらべます。</li>
<li>さいごに、カードを「うく／しずむ」の なかま分け シートに ならべて、わけごとに まとめます。</li></ol>
<div class="note">⚠ 安全：水あそびは かならず おとなと いっしょに。こぼれた 水は すぐ ふきます。小さい 子には ビー玉・10円玉 など 口に 入る 大きさの ものを わたしません。電気の 近くでは しません。つかった 食べものは 食べずに かたづけます。</div>
<table class="kt"><tr><th style="width:32%">ためした もの</th><th>よそう<br>（うく・しずむ）</th><th>けっか<br>（うく・しずむ）</th><th style="width:34%">わけ（ざいりょう・空気・かたち）</th></tr>
${Array.from({length:8}, ()=>'<tr><td></td><td></td><td></td><td></td></tr>').join('')}</table>
<h2>定着の きろく（日を あけて 1日→3日→7日、4回 できたら 定着）</h2>
<table class="kt"><tr><th>ワーク</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
${['① よそう して たしかめ','② おもさの わな','③ かたちで へんしん','④ なか みて みよう'].map(t=>`<tr><td style="text-align:left">${t}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>`
+ cardPages.map((cs, i)=>`<div class="pg">${hd('もの カード（' + (i+1) + '/' + cardPages.length + '）', false)}<p class="lead">点線で 切って つかいます。うらに こたえ（うく・しずむ）を 書いて おくと、ひとりでも たしかめられます。</p>
  <div class="cards">${cs.map(id=>`<div class="card">${ukPic(id, 110)}<span>${UK_IT[id].n}</span></div>`).join('')}</div></div>`).join('')
+ `<div class="pg">${hd('うく／しずむ　なかま分け シート', false)}<p class="lead">カードを ならべよう。ならべたら、それぞれ「わけ」の 見かた（ざいりょう・なかの 空気・かたち）を 話そう。</p>
<div class="mat"><div class="u">⬆ うく<small>なぜ うく？</small></div><div class="s">⬇ しずむ<small>なぜ しずむ？</small></div></div></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['uku_mondai.pdf', mondai], ['uku_kotae.pdf', kotae], ['uku_kiroku.pdf', kiroku]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
