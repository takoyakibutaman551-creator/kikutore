// 耳で まちがいさがし の プリント（machigai_mondai / machigai_kotae）を つくる
// つかい方：node docs_src/gen_machigai.js <リポジトリの パス> [出力先]（Playwright が 必要）
// お話と 問題の つくり方は index.html の MC-DATA（アプリと 同じ もの）を つかう
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const block = src.slice(src.indexOf('/*MC-DATA-BEGIN*/'), src.indexOf('/*MC-DATA-END*/'));
const {MC_TYPE, MC_TYPES, MC_STORY, mcMake, mcMark, mcWordLabel} = new Function(block + '\nreturn {MC_TYPE, MC_TYPES, MC_STORY, mcMake, mcMark, mcWordLabel};')();

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261228; const R = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const used = [], usedS = [];
const mk = (kind, nS, o) => { const q = mcMake(kind, nS, Object.assign({ban: kind==='silly' ? usedS : used}, o), R); (kind==='silly' ? usedS : used).push(q.story); return q; };
// ① どこが かわった？ 6問（2つの 文×3・3つの 文×3。1問は かわっていない）
const P1 = [[2,1],[2,1],[2,0],[3,1],[3,1],[3,1]].map(([n,w])=>mk('where', n, {want:w}));
// ② なにが かわった？ 6問（しゅるいを ばらばらに。1問は かわっていない）
const P2 = [['c',1],['n',1],['o',1],['w',1],[null,0],['p',1]].map(([t,w])=>mk('what', 3, t ? {type:t, want:w} : {want:w}));
// ③ いくつ かわった？ 3問
const P3 = [2,0,1].map(w=>mk('count', 4, {want:w}));
used.length = 0; // にた問題は べつに
// ④ いいまちがい 6問（1問は おかしくない）
const P4 = [1,1,0,1,1,1].map(w=>mk('silly', 1, {want:w}));
// にた問題（台本だけ）：①と②から 2問ずつ
const NR = [mk('where', 2, {want:1}), mk('where', 3, {want:1}), mk('what', 3, {type:'n', want:1}), mk('what', 3, {type:'o', want:1})];

const css = `@page{size:A4;margin:11mm 12mm 9mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:5px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nm{font-size:12px}.hd .nm span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.6;margin:3px 0 6px}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.q{border:1.5px solid #f1c4d4;border-radius:9px;padding:2mm 3mm;min-height:27mm;break-inside:avoid}
.q .no{font-weight:800;color:#c2185b;font-size:15px;margin-right:4px}.q .lv{font-size:10.5px;color:#888}
.ops{display:flex;flex-wrap:wrap;gap:1.5mm;margin-top:1.5mm}.op{border:1.3px solid #bbb;border-radius:999px;padding:1mm 3.5mm;font-size:13.5px;font-weight:700}.op.none{background:#f3f3f3}
.op.a{border:2.2px solid #e53935;color:#e53935;background:#ffebee}
.ans{font-size:11px;color:#e53935;margin-top:1.5mm;line-height:1.5}
.sc{width:100%;border-collapse:collapse;font-size:12px}.sc td{border:1px solid #bbb;padding:3px 6px;vertical-align:top;line-height:1.55}.sc td:first-child{width:11mm;text-align:center;font-weight:800;color:#c2185b}
.sc b.mcchg{color:#e53935;text-decoration:underline}.sc .k{display:inline-block;width:12mm;font-size:10.5px;font-weight:800;color:#888}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:9mm}.kt th{background:#fde7ef}
.pg.k .q{padding:1.5mm 2.5mm;min-height:0}.pg.k .op{padding:.5mm 3mm;font-size:12.5px}.pg.k .ans{margin-top:1mm}.pg.k .lead{margin:2px 0 4px}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nm">なまえ<span></span></div>':''}</div>`;
const A = ans => ans ? '<b style="color:#e53935">こたえ</b>　' : '';
const op = (t, a, none) => `<span class="op ${none?'none':''} ${a?'a':''}">${t}</span>`;
const chg = (q, k) => k[0]==='o' ? 'じゅんばんが 入れかわった' : `${q.v1[k]} → ${q.v2[k]}`;

const cell1 = (q, i, ans) => `<div class="q"><span class="no">${i+1}</span><span class="lv">${q.ss.length}つの 文</span>
  <div class="ops">${q.opts.map(k=>op(mcWordLabel(q,k), ans && q.ch[0]===k)).join('')}${op('かわっていない', ans && q.want===0, true)}</div>
  ${ans ? `<div class="ans">${q.want ? chg(q, q.ch[0]) : 'かわっていない'}</div>` : ''}</div>`;
const cell2 = (q, i, ans) => `<div class="q"><span class="no">${i+1}</span>
  <div class="ops">${MC_TYPES.map(t=>op(MC_TYPE[t], ans && q.type===t)).join('')}${op('かわっていない', ans && q.want===0, true)}</div>
  ${ans ? `<div class="ans">${q.want ? `${MC_TYPE[q.type]}：${chg(q, q.ch[0])}` : 'かわっていない'}</div>` : ''}</div>`;
const cell3 = (q, i, ans) => `<div class="q" style="min-height:24mm"><span class="no">${i+1}</span><span class="lv">4つの 文</span>
  <div class="ops">${[0,1,2].map(n=>op(`${n}こ`, ans && q.want===n)).join('')}</div>
  ${ans ? `<div class="ans">${q.want ? q.ch.map(k=>chg(q,k)).join('・') : 'かわっていない'}</div>` : ''}</div>`;
const cell4 = (q, i, ans) => `<div class="q" style="min-height:26mm"><span class="no">${i+1}</span>
  <div class="ops">${q.chunks.map((c,k)=>op(c, ans && q.ans===k)).join('')}${op('おかしな ところは ない', ans && !q.odd, true)}</div>
  ${ans ? `<div class="ans">${q.odd ? `ほんとうは「${q.fixW}」` : 'おかしくない'}</div>` : ''}</div>`;

const page1 = ans => `<div class="pg ${ans?'k':''}">${hd('耳で まちがいさがし　① どこが かわった？')}
  <p class="lead">${A(ans)}読む 人が 同じ お話を <b>2回</b> 読みます。2回目で かわった ことばに ○を つけよう。ことばは <b>1回目の ことば</b>です。かわっていない ときは「かわっていない」に ○。</p>
  <div class="grid">${P1.map((q,i)=>cell1(q,i,ans)).join('')}</div>
  <h2>② なにが かわった？</h2><p class="lead">2回目で かわったのは どれかな。1つに ○を つけよう。</p>
  <div class="grid">${P2.map((q,i)=>cell2(q,i,ans)).join('')}</div></div>`;
const page2 = ans => `<div class="pg">${hd('耳で まちがいさがし　③ いくつ かわった？')}
  <p class="lead">${A(ans)}こんどは 少し 長い お話です。2回目で かわった ところは いくつ？ 0こ・1こ・2こ から えらんで ○。</p>
  <div class="grid" style="grid-template-columns:1fr 1fr 1fr">${P3.map((q,i)=>cell3(q,i,ans)).join('')}</div>
  <h2>④ いいまちがい さがし</h2><p class="lead">読む 人は <b>1回だけ</b> 読みます。おかしな ところに ○を つけよう。おかしくない 文も あるよ。</p>
  <div class="grid">${P4.map((q,i)=>cell4(q,i,ans)).join('')}</div></div>`;
const kiroku = `<div class="pg">${hd('耳で まちがいさがし　きろく用紙')}
  <h2>アプリ・ワークの きろく（日を あけて 1日→3日→7日、4回 合格で 定着）</h2>
  <p class="lead">合格＝5問中 まちがい 1つまで（ワークは ①〜④ それぞれで、まちがい 1つまで）。合格した 日に 月/日を 書こう。</p>
  <table class="kt"><tr><th>モード</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
  ${['① どこが かわった？（2つの 文）','① どこが かわった？（3つの 文）','② なにが かわった？','③ いくつ かわった？','④ いいまちがい','⭐ まぜて 5分'].map(t=>`<tr><td style="text-align:left">${t}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
  <h2>くらべて 聞く コツ（声に 出して いっしょに 読もう）</h2>
  <ul><li>1回目は、<b>色・数・ひと</b> を 心の 中で 小さく くりかえしながら 聞く。</li><li>2回目は「1回目と おなじ？」と くらべながら 聞く。</li>
  <li>お話を 絵に して 頭の 中に うかべる。</li><li>かわっていない ことも ある。じしんを もって えらぶ。</li></ul>
  <h2>ふりかえり</h2><table class="kt"><tr><th>月/日</th><th>いちばん 気づきやすかった もの（色・数・ばしょ・ひと・もの・じゅんばん）</th><th>気づきにくかった もの</th></tr>
  ${[1,2,3,4].map(()=>'<tr><td></td><td></td><td></td></tr>').join('')}</table></div>`;

const row2 = (no, q) => `<tr><td>${no}</td><td><span class="k">1回目</span>${mcMark(q,1).replace(/<b class="mcchg">|<\/b>/g,'')}<br><span class="k">2回目</span>${mcMark(q,2)}<br><span class="k"></span><span style="color:#e53935">こたえ：${q.want ? q.ch.map(k=>`${MC_TYPE[k[0]]}（${chg(q,k)}）`).join('・') : 'かわっていない'}</span></td></tr>`;
const script1 = `<div class="pg">${hd('読み上げ台本（読む 人）　①', false)}
  <p class="lead">1回目を ふつうの はやさで 読み、<b>2〜4びょう</b> あけて「2回目」と 言ってから 2回目を 読みます。かわる ところ（<b style="color:#e53935;text-decoration:underline">赤い 線</b>）を 強めたり、ゆっくり したり しないで、同じ 調子で 読みましょう。</p>
  <h2>① どこが かわった？</h2><table class="sc">${P1.map((q,i)=>row2(i+1,q)).join('')}</table>
</div>
<div class="pg">${hd('読み上げ台本（読む 人）　② ③', false)}
  <h2>② なにが かわった？</h2><table class="sc">${P2.map((q,i)=>row2(i+1,q)).join('')}</table>
  <h2>③ いくつ かわった？</h2><table class="sc">${P3.map((q,i)=>row2(i+1,q)).join('')}</table></div>
<div class="pg">${hd('読み上げ台本（読む 人）　④・にた問題', false)}
  <h2>④ いいまちがい（1回だけ 読む）</h2><table class="sc">${P4.map((q,i)=>`<tr><td>${i+1}</td><td>${q.odd ? q.text.replace(q.oddW, `<b class="mcchg">${q.oddW}</b>`) : q.text}<br><span style="color:#e53935">こたえ：${q.odd ? `「${q.oddW}」が おかしい（ほんとうは「${q.fixW}」）` : 'おかしくない'}</span></td></tr>`).join('')}</table>
  <h2>まちがえた ときの「にた問題」</h2>
  <p class="lead">まちがえた 問題と <b>同じ しゅるいの かわり方</b>で、ちがう お話を もう1問 読みます（例：数で まちがえたら 数が かわる お話）。</p>
  <table class="sc">${NR.map((q,i)=>row2(`にた ${i+1}`,q)).join('')}</table>
  <div class="note"><b>見とりの ポイント</b>　1回目の ことばを 言えるのに 2回目で 気づかない → 2回目は「くらべながら」聞く 作戦を つたえる。 ／ いつも「かわっていない」を えらぶ → 2びょうに もどす・2つの 文に もどす。 ／ じゅんばんに 気づきにくい → 1回目の 動きを 指で 1・2と 数えながら 聞く。<br>
  <b>お話を じぶんで つくる とき</b>　かえる ところは 1か所。色・数・ばしょ・ひと・もの・じゅんばん の どれか。おだやかな くらしの 場面に しましょう。</div></div>`;

const mondai = page1(false) + page2(false) + kiroku;
const kotae = page1(true) + page2(true) + script1;
(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['machigai_mondai.pdf', mondai], ['machigai_kotae.pdf', kotae]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
