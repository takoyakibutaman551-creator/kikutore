// 文の のびちぢみ の プリント（nobi_mondai / nobi_kotae / nobi_cards）を つくる
// つかい方：node docs_src/gen_nobi.js <リポジトリの パス> [出力先]（Playwright が 必要）
// 問題と 絵は index.html の NC-DATA（アプリと 同じ もの）を つかう
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const block = src.slice(src.indexOf('/*NC-DATA-BEGIN*/'), src.indexOf('/*NC-DATA-END*/'));
const {ncMake, ncScene, ncSceneD, ncRb, NC_KIND, NC_B, NC_C} = new Function(block + '\nreturn {ncMake, ncScene, ncSceneD, ncRb, NC_KIND, NC_B, NC_C};')();

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261230; const R = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const rb = s => ncRb(s, true);
const LVS = [1,1,2,2,3,3], RVL = [2,3];
const used = new Set();
const mk = (m, lv, i) => { let q; for (let k=0;k<80;k++){ q = ncMake(m, lv, R, {typ: (i%2)+1, idx: (m==='B'||m==='C') ? (i*5+k) : null}); if (!used.has(q.key)) break; } used.add(q.key); return q; };
const PAGES = [
  {m:'A', t:'① 絵と あう 文は？', lead:'文を ゆっくり 読んで、文の とおりの 絵を えらび、ア・イ・ウ に ○を つけよう。「どんな ○○」の ○○ は どれかな？'},
  {m:'B', t:'② どれを くわしく してる？', lead:'――線の ことばは、どの ことばを くわしく して いるかな？ その ことばを ○で かこんで、――線から 矢印（→）を かこう。'},
  {m:'C', t:'③ ちぢめよう', lead:'長い 文を ちぢめよう。「だれが（なにが）」に 青で ――線、「どうした（どんなだ）」に 赤で ～～線を ひいて、下に 書こう。'},
  {m:'D', t:'④ のばそう', lead:'カードの ことばを ぜんぶ つかって 文を 書こう。「どうする」は さいご、「どんな」は すぐ うしろの ことばの まえ。'},
];
PAGES.forEach(P=>{ P.qs = LVS.map((l,i)=>mk(P.m, l, i)); P.rv = RVL.map((l,i)=>mk(P.m, l, i+7)); });

const css = `@page{size:A4;margin:10mm 11mm 8mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:5px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nm{font-size:12px}.hd .nm span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.55;margin:3px 0 5px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:2.6mm}
.q{border:1.5px solid #f1c4d4;border-radius:9px;padding:2mm 2.5mm;display:flex;flex-direction:column;height:60mm;break-inside:avoid;overflow:hidden}.q.rv{border-color:#ffcc80;background:#fffaf0}
.no{font-weight:800;color:#c2185b;font-size:14px}.q.rv .no{color:#e65100}.lv{font-size:9px;color:#888;margin-left:4px}
.sent{font-size:13.5px;font-weight:700;line-height:1.9;margin:1mm 0}
.pics{display:flex;gap:1.5mm;margin-top:auto}.pics div{flex:1;text-align:center;font-weight:800;font-size:12px;border:1px solid #eee;border-radius:6px;padding:1px}.pics div.a{border:2.5px solid #e53935;color:#e53935}.pics svg{width:100%;height:auto}
.toks{display:flex;flex-wrap:wrap;gap:2.2mm 1.6mm;margin:3mm 0 1mm;align-items:flex-end}.toks span{font-size:15px;font-weight:700;border:1.3px solid #bbb;border-radius:6px;padding:0 4px 1px;line-height:1.9}
.toks span.mod{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px;border-color:#8e24aa}.toks span.tgt{border:2.5px solid #e53935;color:#e53935;border-radius:50%/40%}
.toks span.who{border:2.5px solid #1e88e5;color:#1565c0}.toks span.act{border:2.5px solid #e53935;color:#c62828}
.wr{margin-top:auto;font-size:12.5px;font-weight:700;line-height:2.4}.wr i{display:inline-block;width:30mm;border-bottom:1.3px solid #555;margin:0 2mm 0 1mm;font-style:normal;color:#e53935;text-align:center}
.cards{display:flex;flex-wrap:wrap;gap:1.6mm;margin:2mm 0}.cards span{font-size:13.5px;font-weight:700;border:2px solid #bbb;border-radius:7px;padding:0 4px 1px;line-height:1.8;text-align:center}.cards small{display:block;font-size:8px;line-height:1.2;font-weight:700}
.line{margin-top:auto;border-bottom:1.3px solid #555;height:9mm}.line+.line{margin-top:0}
.ans{margin-top:auto;color:#e53935;font-weight:800;font-size:13px;line-height:1.7}.tip{font-size:9.5px;color:#555;line-height:1.45;margin-top:1px}
.drow{margin-top:auto;display:flex;gap:2mm;align-items:flex-end}.drow .ans{margin-top:0;font-size:12px;line-height:1.6}.dpic{flex:none}.dpic svg{width:30mm;height:auto}
.ft{font-size:9px;color:#999;text-align:right;margin-top:3px}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:8.5mm}.kt th{background:#fde7ef}
.cg{display:grid;grid-template-columns:repeat(4,1fr);gap:0;margin-top:2mm}.cg div{border:1px dashed #999;height:23mm;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:19px;font-weight:800}.cg small{font-size:10px;font-weight:700;margin-bottom:1mm}
.small{font-size:9px;color:#888}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nm">なまえ<span></span></div>':''}</div>`;
const kst = k => `style="border-color:${NC_KIND[k][1]};color:${NC_KIND[k][1]}"`;
function cell(q, label, rv, key){
  let h = `<div><span class="no">${label}</span><span class="lv">Lv${q.lv}</span></div>`;
  if (q.m==='A'){ const ok = q.opts.findIndex(o=>o.ok);
    h += `<div class="sent">${rb(q.t)}</div><div class="pics">${q.opts.map((o,i)=>`<div class="${key&&i===ok?'a':''}">${'アイウ'[i]}${ncScene(o.sc, {w:200})}</div>`).join('')}</div>`;
    if (key) h += `<div class="tip">${q.tip}</div>`; }
  else if (q.m==='B'){
    h += `<div class="toks">${q.toks.map((t,i)=>`<span class="${i===q.a?'mod':key&&i===q.b?'tgt':''}">${rb(t)}</span>`).join('')}</div>`;
    h += key ? `<div class="ans">${rb(q.toks[q.a])} → ${rb(q.toks[q.b])}</div><div class="tip">${q.note || '2つを つなげて 読むと 意味が 通るね。'}</div>` : `<div class="wr">――線の ことば → <i></i></div>`; }
  else if (q.m==='C'){
    h += `<div class="toks">${q.toks.map((t,i)=>`<span class="${key&&i===q.a?'who':key&&i===q.b?'act':''}">${rb(t)}</span>`).join('')}</div>`;
    h += `<div class="wr">だれが（なにが）<i>${key?rb(q.toks[q.a]):''}</i><br>どうした（どんなだ）<i>${key?rb(q.toks[q.b]):''}</i></div>`;
    if (key && q.note) h += `<div class="tip">${q.note}</div>`; }
  else {
    h += `<div class="cards">${q.toks.map(t=>`<span ${kst(t.k)}><small>${NC_KIND[t.k][0]}</small>${rb(t.w)}</span>`).join('')}</div>`;
    if (key) h += `<div class="drow"><div class="dpic">${ncSceneD(q, q.toks.map(t=>t.id), 200)}</div><div class="ans">れい：${rb(q.canon.map(t=>t.w).join(' '))}<br>または：${rb(q.alt.map(t=>t.w).join(' '))}</div></div>`;
    else h += `<div class="line"></div>${q.lv===3?'<div class="line"></div>':''}`; }
  return `<div class="q ${rv?'rv':''}">${h}</div>`;
}
const page = (P, key) => `<div class="pg">${hd('文の のびちぢみ　' + P.t + (key?'　こたえ':''), !key)}<p class="lead">${key ? '赤が こたえ。ひとことを 読んで、どうして そう なるかを いっしょに たしかめよう。' : P.lead}</p>
  <div class="grid">${P.qs.map((q,i)=>cell(q, String(i+1), false, key)).join('')}${P.rv.map((q,i)=>cell(q, 'にた問題'+(i+1), true, key)).join('')}</div>
  <div class="ft">${key ? 'にた問題（オレンジ）は、まちがえた ときに 出します。' : 'まちがえたら、オレンジの にた問題も やろう。日を あけて（1日→3日→7日）もう一度。4回 できたら 定着'}</div></div>`;
const mondai = PAGES.map(P=>page(P, false)).join('');
const kotae = `<div class="pg">${hd('文の のびちぢみ　こたえと 考え方', false)}<div class="note">
<b>くわしく する ことば は、すぐ うしろの ことばに かかる ことが 多い</b>：「ちいさな ねこが おおきな ボールで あそぶ」→ ちいさい のは ねこ、おおきい のは ボール。ことばの 場所が かわると、絵（意味）が かわります。<br>
<b>うごきの ようす（ゆっくり・げんきに・しずかに）は、うごきの ことばに かかる</b>：「ゆっくり おちゃを のむ」→ ゆっくり のむ。<br>
<b>たしかめ方</b>：2つの ことばを つなげて 声に 出して 読み、意味が 通るか ためす（「ゆっくり おちゃ」？ →「ゆっくり のむ」）。<br>
<b>ちぢめる</b>：「どうした（どんなだ）」は たいてい 文の さいご。それを する のは だれ（なに）かを さがす。「〜は」「〜も」も だれが に なる。「おじいさんが そだてた トマトが あかく なった」の ように、文の 中に「だれが」が 2つ ある ときは、さいごの「どうした」と つながる ほうが 答え。<br>
<b>のばす</b>：いつ・どこで は 文の はじめの ほうに おくと 読みやすい。ならべ方は 1つでは ないので、きまり（どうする は さいご、どんな は すぐ まえ）を まもって いれば ○。<br>
<b>まちがえたら</b>：その場で オレンジの にた問題を します。点数より、声に 出して「つなげて 読む」ことを ほめます。</div></div>`
  + PAGES.map(P=>page(P, true)).join('');

// のばそう カード・あそび方・きろく用紙
const CARDS = [
  ['when', ['あさ','ひる','ゆうがた','よる','きのう','にちようびに','はるに','あした']],
  ['where', ['こうえんで','うみで','にわで','へやで','がっこうで','えきで','かわで','やまで']],
  ['adj', ['おおきな','ちいさな','あかい','あおい','しろい','やさしい','げんきな','かわいい']],
  ['who', ['ねこが','いぬが','うさぎが','くまが','おばあちゃんが','いもうとが','ともだちが','せんせいが']],
  ['how', ['たのしそうに','ゆっくり','げんきに','しずかに','にこにこ','すやすや','そっと','ていねいに']],
  ['what', ['ほんを','ケーキを','はなを','うたを','えを','ボールで','おちゃを','てがみを']],
  ['act', ['うたう','おどる','ねむる','よむ','たべる','あそぶ','かく','わらう']],
];
const cg = list => `<div class="cg">${list.map(([k,w])=>`<div ${kst(k)}><small>${NC_KIND[k][0]}</small>${w}</div>`).join('')}</div>`;
const flat = CARDS.flatMap(([k, ws])=>ws.map(w=>[k,w]));
const cards = `<div class="pg">${hd('のばそう カード　1', false)}<p class="lead">点線で 切って つかいます。色は ことばの なかま（だれが＝青・どうする＝赤・いつ＝緑・どこで＝オレンジ・どんな＝むらさき・どんなふうに＝青みどり・なにを＝茶）。あつ紙に はると 長く つかえます。</p>${cg(flat.slice(0,28))}</div>
<div class="pg">${hd('のばそう カード　2', false)}${cg(flat.slice(28))}
<h2>あそび方</h2><div class="note">
<b>1人で のばそう</b>：「だれが」と「どうする」を 1まいずつ ひいて ならべ（れい：ねこが ねむる）、いつ・どこで・どんな を 足して 文を のばす。声に 出して 読み、絵に かいて みよう。<br>
<b>2人で のばしっこ</b>：かわりばんこに 1まいずつ 足して いき、文が へんに なったら おしまい。いちばん 長く できた 文を 書いて おこう。<br>
<b>ちぢめっこ</b>：長い 文から カードを 1まいずつ ぬいて、さいごに「だれが」「どうする」の 2まいだけ のこす。<br>
<b>入れかえ クイズ</b>：「ちいさな ねこが おおきな ボールで あそぶ」の「ちいさな」と「おおきな」を 入れかえると、絵は どう かわる？<br>
<b>大人・高齢の 方の グループで</b>：新聞の みだしや 季節の ことばを カードに 足して、思い出の 場面を 1文で つくり、紹介しあう。</div></div>
<div class="pg">${hd('文の のびちぢみ　きろく用紙')}
<h2>アプリ・ワークの きろく（日を あけて 1日→3日→7日、4回 合格で 定着）</h2>
<table class="kt"><tr><th>モード・レベル</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
${['絵と あう 文は？','どれを くわしく してる？','ちぢめよう','のばそう'].flatMap(t=>[1,2,3].map(l=>`<tr><td style="text-align:left">${t}　Lv${l}</td><td></td><td></td><td></td><td></td></tr>`)).join('')}</table>
<h2>いちばん 長く のばした 文</h2>
<table class="kt"><tr><th style="width:18mm">月/日</th><th>文</th><th style="width:20mm">カードの 数</th></tr>
${[1,2,3,4,5].map(()=>`<tr><td></td><td></td><td></td></tr>`).join('')}</table></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['nobi_mondai.pdf', mondai], ['nobi_kotae.pdf', kotae], ['nobi_cards.pdf', cards]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
