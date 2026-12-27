// ひざぽん リズム の プリント（hiza_mondai / hiza_kotae / hiza_cards）を つくる
// つかい方：node docs_src/gen_hiza.js <リポジトリの パス> [出力先]（Playwright が 必要）
// 記号と リズムの つくり方は index.html の HZ-DATA（アプリと 同じ もの）を つかう
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const block = src.slice(src.indexOf('/*HZ-DATA-BEGIN*/'), src.indexOf('/*HZ-DATA-END*/'));
const {HZ_SND, hzGlyph, hzPat, hzNear} = new Function(block + '\nreturn {HZ_SND, hzGlyph, hzPat, hzNear};')();

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261227; const R = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const K2 = ['h','t'], K3 = ['h','t','k'];
const mk = (n, ks) => ({p:hzPat(n, ks, R), ks});
const nearOf = q => ({p:hzNear(q.p, q.ks, R), ks:q.ks});
// ① まねっこ：Lv1×2・Lv2×2・Lv3×2、にた リズム×2
const P1 = [mk(3,K2), mk(3,K2), mk(4,K3), mk(4,K3), mk(5,K3), mk(5,K3)]; const P1r = [nearOf(P1[2]), nearOf(P1[4])];
// ② さかさ：3つ×2・4つ×4、にた リズム×2
const P2 = [mk(3,K2), mk(3,K3), mk(4,K3), mk(4,K3), mk(4,K3), mk(4,K3)]; const P2r = [nearOf(P2[2]), nearOf(P2[4])];
// ③ どの リズム？（聞く）：4つ×6。こたえ＋にた リズム1つ＋べつの リズム1つ
const P3 = Array.from({length:6}, () => { const q = mk(4,K3), o = [q.p, hzNear(q.p, K3, R)];
  let c; do { c = R()<.5 ? hzNear(q.p, K3, R) : hzPat(4, K3, R); } while (o.some(x=>x.join('')===c.join(''))); o.push(c);
  const opts = o.map(x=>[R(), x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); return {p:q.p, opts, a:opts.indexOf(q.p)}; });
// カード：Lv1 8まい・Lv2 8まい・Lv3 8まい
const CARDS = [].concat(Array.from({length:8},()=>[1,mk(3,K2).p]), Array.from({length:8},()=>[2,mk(4,K3).p]), Array.from({length:8},()=>[3,mk(5,K3).p]));

const css = `@page{size:A4;margin:11mm 12mm 9mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:5px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nm{font-size:12px}.hd .nm span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.55;margin:3px 0 6px}.key{display:flex;gap:6mm;align-items:center;font-size:11.5px;margin:2px 0 5px}.key span{display:flex;align-items:center;gap:1.5mm}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.q{border:1.5px solid #f1c4d4;border-radius:9px;padding:2mm 2.5mm;height:52mm;display:flex;flex-direction:column;break-inside:avoid}.q.rv{border-color:#ffcc80;background:#fffaf0}
.q .no{font-weight:800;color:#c2185b;font-size:14px}.q.rv .no{color:#e65100}.q .lv{font-size:10px;color:#888;margin-left:4px}
.row{display:flex;gap:1.5mm;justify-content:center;margin:1.5mm 0}.row svg{width:13mm;height:13mm}
.fold{border-top:1.5px dashed #aaa;margin:1.5mm 0;font-size:9px;color:#999;text-align:center;line-height:1}.fold span{background:#fff;padding:0 4px;position:relative;top:-6px}.q.rv .fold span{background:#fffaf0}
.bx{display:flex;gap:1.5mm;justify-content:center;margin-top:auto;align-items:center}.bx i{width:12mm;height:12mm;border:1.5px solid #888;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:15px}
.bx i.a{border-color:#e53935;color:#e53935}.bx b{font-size:11px;color:#888;font-weight:400}
.op{display:flex;align-items:center;gap:1mm;border:1.3px solid #ccc;border-radius:8px;padding:.5mm 2mm;margin:.7mm 0}.op b{width:6mm;font-size:13px}.op svg{width:9.5mm;height:9.5mm}.op.a{border:2px solid #e53935;background:#ffebee}
.tip{font-size:9.5px;color:#555;line-height:1.4;margin-top:auto}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:9mm}.kt th{background:#fde7ef}
.sc{width:100%;border-collapse:collapse;font-size:12.5px}.sc td{border:1px solid #bbb;padding:5px 7px;vertical-align:top}.sc td:first-child{width:12mm;text-align:center;font-weight:800;color:#c2185b}
.cards{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.card{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;height:62mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3mm;position:relative}
.card .row svg{width:${'11.5mm'};height:11.5mm}.card .lv{position:absolute;top:2mm;left:3mm;font-size:10px;font-weight:800;color:#c2185b}.card .w{font-size:11px;color:#6d5a50;letter-spacing:.06em}
.mood{display:flex;gap:5mm;justify-content:center;font-size:30px;margin:2mm 0}.mood span{display:flex;flex-direction:column;align-items:center;font-size:11px}.mood span b{font-size:30px}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nm">なまえ<span></span></div>':''}</div>`;
const G = (s, o) => hzGlyph(s, 48, o);
const key = `<div class="key"><span>${G('h')}ひざを 両手で ぽん</span><span>${G('t')}手を あわせて ぱち</span><span>${G('k')}両手を 交差して かたに とん（むねに 手を あてても よい）</span></div>`;
const kana = s => ({h:'ひ', t:'て', k:'か'})[s];
const rowOf = p => `<div class="row">${p.map(s=>G(s)).join('')}</div>`;
// ① まねっこ／② さかさ
const cellCopy = (q, label, rv, ans, rev) => { const right = rev ? q.p.slice().reverse() : q.p;
  return `<div class="q ${rv?'rv':''}"><div><span class="no">${label}</span><span class="lv">${q.p.length}つ${rev?'・反対の 順':''}</span></div>${rowOf(q.p)}
  <div class="fold"><span>✂ ここで 折って かくす</span></div>
  <div class="bx">${rev?'<b>さいごから →</b>':''}${right.map(s=>`<i class="${ans?'a':''}">${ans?kana(s):''}</i>`).join('')}</div>
  ${ans && rv ? `<div class="tip">上の 問題と 1か所だけ ちがう にた リズム。</div>` : ''}</div>`; };
const pageCopy = (P, Pr, rev, ans) => `<div class="pg">${hd(rev ? 'ひざぽん リズム　さかさ' : 'ひざぽん リズム　まねっこ')}
  <p class="lead">${ans ? '<b style="color:#e53935">こたえ</b>　' : ''}${rev ? '上の リズムを 見て、体で 2回 やります。紙を 折って 上を かくしたら、<b>さいごの 音から 反対の 順に</b> 体で やって、□に「ひ・て・か」を 書こう。' : '上の リズムを 見て、体で 2回 やります。紙を 折って 上を かくしたら、もう一度 体で やって、□に「ひ・て・か」を 書こう。'}</p>${key}
  <div class="grid">${P.map((q,i)=>cellCopy(q, `${i+1}`, false, ans, rev)).join('')}${Pr.map((q,i)=>cellCopy(q, `にた ${i+1}`, true, ans, rev)).join('')}</div></div>`;
// ③ どの リズム？
const cellWhich = (q, i, ans) => `<div class="q" style="height:48mm"><div><span class="no">${i+1}</span>　聞いた リズムに ○</div>
  ${q.opts.map((o,k)=>`<div class="op ${ans&&k===q.a?'a':''}"><b>${'ABC'[k]}</b>${o.map(s=>G(s)).join('')}</div>`).join('')}</div>`;
const pageWhich = ans => `<div class="pg">${hd('ひざぽん リズム　どの リズム？（聞く 人）')}
  <p class="lead">${ans ? '<b style="color:#e53935">こたえ</b>　' : ''}読む 人が 体で 音を 出します（または 「ぽん・ぱち・とん」と 声で 言います）。目を とじて 聞いたら、A・B・C から 同じ リズムを えらんで ○を つけよう。</p>${key}
  <div class="grid">${P3.map((q,i)=>cellWhich(q, i, ans)).join('')}</div></div>`;
const word = s => HZ_SND[s][1];
const script = `<div class="pg">${hd('どの リズム？　読み上げ台本（読む 人）', false)}
  <p class="lead">1つの 音は 1びょうくらい。同じ はやさで 2回 くりかえします。聞く 人が 目を とじているか 見てから はじめましょう。</p>
  <table class="sc">${P3.map((q,i)=>`<tr><td>${i+1}</td><td><b style="font-size:15px">${q.p.map(word).join('・')}</b>　（${q.p.map(s=>HZ_SND[s][0]).join('・')}）<br><span style="color:#e53935">こたえ ${'ABC'[q.a]}</span>　<small>にた リズム：${'ABC'[q.opts.findIndex((o,k)=>k!==q.a && o.filter((s,j)=>s!==q.p[j]).length===1)]||'—'}（1か所だけ ちがう）</small></td></tr>`).join('')}</table>
  <h2>まちがえた ときの「にた リズム」</h2>
  <ul><li>まちがえた 問題と <b>同じ 長さで、1か所だけ</b> 音を かえて、もう1問 出します（例：ぽん・ぱち・ぽん・とん → ぽん・ぱち・<b>ぱち</b>・とん）。</li>
  <li>「にた」の 問題は、問題の 紙の オレンジの わくにも あります。</li>
  <li>2回 つづけて むずかしい ときは、長さを 1つ へらすか、ゆっくりに します。</li></ul>
  <h2>見とりの ポイント</h2>
  <ul><li>はじめの 2つは 合うのに うしろが ちがう → 長さを へらして、2つずつ 区切って 言う 作戦を つたえる。</li>
  <li>体では できるのに 書けない → 書く 前に もう一度 体で やってから 書く。</li>
  <li>「ぱち」と「とん」が 入れかわる → 音の 高さの ちがいに 気づけるよう、1つずつ 聞きくらべる。</li></ul></div>`;
const mondai = pageCopy(P1, P1r, false, false) + pageCopy(P2, P2r, true, false) + pageWhich(false);
const kotae = pageCopy(P1, P1r, false, true) + pageCopy(P2, P2r, true, true) + pageWhich(true) + script;
const cardPg = (cs, k) => `<div class="pg">${hd(`ひざぽん リズム　リズムカード ${k}`, false)}<p class="lead" style="margin:0 0 3mm">点線で 切って つかいます。Lv1＝ひざと て・3つ　Lv2＝3しゅるい・4つ　Lv3＝5つ</p>
  <div class="cards">${cs.map(([lv,p])=>`<div class="card"><span class="lv">Lv${lv}</span>${rowOf(p)}<div class="w">${p.map(word).join('・')}</div></div>`).join('')}</div></div>`;
const cards = cardPg(CARDS.slice(0,12), 1) + cardPg(CARDS.slice(12), 2) + `<div class="pg">${hd('ひざぽん リズム　進め方', false)}
${key}
<h2>ひとりで（5分）</h2>
<ol><li>カードを うらがえして 1まい ひきます。</li><li>カードを 見て、声に 出しながら 体で 2回 やります（「ぽん・ぽん・ぱち」）。</li>
<li>カードを ふせて、見ないで もう一度。できたら カードを めくって たしかめます。</li><li>できたら「さかさ」にも ちょうせん（さいごの 音から）。</li></ol>
<h2>2人で（出しあいっこ）</h2>
<ol><li>1人が カードを 1まい ひいて、見せないで 体で リズムを 出します。</li><li>もう1人は 聞いて 見て、同じ リズムを まねします。</li>
<li>合っていたら、カードを 見せて「せいかい！」。役を かわります。</li><li>なれたら、聞く 人は 目を とじて 音だけで まねします。</li></ol>
<h2>グループ・高齢者の 集まり・回復の グループでは</h2>
<ul><li>先生が 前で カードの リズムを 出し、みんなで まねします。はじめは ゆっくり、2回 くりかえして。</li>
<li><b>ことばも いっしょ</b>：「ぱち」の ときだけ、なかまの ことば（どうぶつ・花・のりもの など）を 1つずつ 言います。言えなくても「ぱち」だけで OK。</li>
<li>はじめと おわりに 気もちメーターに ○を つけると、変化に 気づけます。さいごは「ゆっくり ぽん 4回 ＋ 深呼吸」で しめましょう。</li>
<li>かたが 上がりにくい 人は「むねに 手を あてる」に かえます。手首・かたが いたい ときは すぐに やめます。音は 小さくて かまいません。</li></ul>
<h2>気もちメーター（はじめ・おわりに ○）</h2>
<div class="mood">${['😣','😕','😐','🙂','😄'].map((f,i)=>`<span><b>${f}</b>${i+1}</span>`).join('')}</div></div>
<div class="pg">${hd('ひざぽん リズム　きろく用紙')}
<h2>アプリ・ワークの きろく（日を あけて 1日→3日→7日、4回 合格で 定着）</h2>
<table class="kt"><tr><th>モード</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
${['まねっこ（3つ）','まねっこ（4つ）','まねっこ（5つ）','どの リズム？','さかさ リズム','ことばも いっしょ','まぜて 5分'].map(t=>`<tr><td style="text-align:left">${t}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
<h2>カードの きろく</h2>
<table class="kt"><tr><th>月/日</th><th>Lv</th><th>見ないで できた まい数</th><th>さかさで できた まい数</th><th>気もち はじめ→おわり</th></tr>
${[1,2,3,4,5,6].map(()=>`<tr><td></td><td></td><td></td><td></td><td>　→　</td></tr>`).join('')}</table></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['hiza_mondai.pdf', mondai], ['hiza_kotae.pdf', kotae], ['hiza_cards.pdf', cards]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
