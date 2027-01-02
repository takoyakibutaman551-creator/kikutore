// ぎゃくも いえる？ の プリント（gyaku_mondai / gyaku_kotae / gyaku_card）を つくる
// つかい方：node docs_src/gen_gyaku.js <リポジトリの パス> [出力先]（Playwright が 必要）
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b));
const D = new Function(cut('/*PD-DATA-BEGIN*/', '/*PD-DATA-END*/') + cut('/*GY-DATA-BEGIN*/', '/*GY-DATA-END*/')
  + '\nreturn {GY_COL, GY_A, GY_B, GY_KIND, gyName, gyPic, gyZSent, gyZMake, gyZWhy, GY_GY, gyGWhy, gyGFig, GY_MARU, gyRgName, GY_DK, GY_ANS, gyFig};')();
const {GY_A, GY_B, gyName, gyPic, gyZSent, gyZMake, gyZWhy, GY_GY, gyGWhy, gyGFig, GY_MARU, gyRgName, GY_DK, GY_ANS, gyFig} = D;

// きまった 乱数（毎回 おなじ 並びに なる）
let seed = 20270102; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const shuf = a => { const b = a.slice(); for (let i=b.length-1;i>0;i--){ const j = Math.floor(rnd()*(i+1)); [b[i],b[j]] = [b[j],b[i]]; } return b; };

// 問題
const P1 = [['fusen','aka','some'],['hana','ki','all'],['hoshi','ao','none'],['fusen','ki','all'],['hana','aka','some'],['hoshi','aka','some']]
  .map(([k,c,f])=>{ const q = gyZMake(k, c, f, rnd); const S = gyZSent(k, c); q.opts = shuf(['all','some','none']).map(x=>[x, S[x]]); return q; });
const P2 = [0, 9, 3, 10, 6, 13, 8, 14].map(i=>GY_GY[i]);
const P3 = [GY_MARU[0], GY_MARU[4]].map(m=>({m, items: shuf([...m.AB.slice(0,2).map(id=>[id,'AB']), ...m.a.slice(0,2).map(id=>[id,'a']), ...m.b.slice(0,2).map(id=>[id,'b']), ...m.o.slice(0,2).map(id=>[id,'O'])])}));
const P4 = [0, 1, 2, 6, 7, 10, 11, 14].map(i=>GY_DK[i]);
// にた問題（こたえ用）
const RV1 = [gyZMake('fusen','ao','some', rnd), gyZMake('hana','ao','none', rnd)];
const RV2 = [GY_GY[1], GY_GY[11]];
const RV4 = [GY_DK[3], GY_DK[4], GY_DK[12]];

const css = `@page{size:A4;margin:11mm 12mm 9mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:6px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nmf{font-size:12px}.hd .nmf span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.6;margin:4px 0 6px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.q{border:1.5px solid #f1c4d4;border-radius:10px;padding:2.5mm 3mm;break-inside:avoid;background:#fff;margin-bottom:2.5mm}
.no{font-weight:800;color:#c2185b;font-size:15px;margin-right:2mm}
.scene{display:flex;gap:1.5mm;flex-wrap:wrap;margin:1mm 0 1.5mm}.scene svg{width:12mm;height:12mm}
.op{font-size:12.5px;margin:1.2mm 0 0 2mm;line-height:1.45}.op::before{content:"（　）";color:#777;margin-right:2px}
.op.ok{color:#e53935;font-weight:800}.op.ok::before{content:"（○）";color:#e53935}
.gs{display:grid;grid-template-columns:7mm 1fr 1fr;gap:2mm;align-items:center;font-size:13px;font-weight:700}
.gs .a{background:#ffeef4;border:1.5px solid ${GY_A};border-radius:8px;padding:1.5mm 2.5mm}.gs .b{background:#e3f2fd;border:1.5px solid ${GY_B};border-radius:8px;padding:1.5mm 2.5mm}
.ch{display:flex;gap:4mm;margin:2mm 0 0 9mm;font-size:12.5px;font-weight:700;align-items:center;flex-wrap:wrap}.ch span{border:1.5px solid #999;border-radius:20px;padding:1px 10px}.ch span.ok{border-color:#e53935;color:#e53935;outline:1.5px solid #e53935}
.ex{font-size:12px;margin-left:2mm}.ex i{display:inline-block;width:30mm;border-bottom:1px solid #777;font-style:normal;color:#e53935;font-weight:700;text-align:center}
.fig svg{display:block;width:auto;height:62mm;margin:0 auto}.fig{border:1.5px solid #ddd;border-radius:10px;padding:2mm;margin-bottom:2mm}
.items{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;font-size:12px;text-align:center}.items div{border:1px solid #ddd;border-radius:8px;padding:1mm}.items svg{width:12mm;height:12mm;display:block;margin:0 auto}
.items b{display:block;color:#e53935;font-size:11px}
.prem{font-size:12.5px;line-height:1.55;font-weight:700}.prem div{margin:.4mm 0}.conc{font-size:12.5px;margin:1mm 0}.conc b{color:#c2185b}
.ft{font-size:9px;color:#999;text-align:right;margin-top:4px}
.k{border:1.5px solid #ddd;border-radius:8px;padding:3px 8px;margin-bottom:4px;font-size:11.5px;break-inside:avoid;line-height:1.55}.k.rv{background:#fff8e1;border-color:#ffcc80}
.k b{color:#c2185b}.k .a{color:#e53935;font-weight:800}.k .fg{float:right;width:30mm;margin:-1mm 0 -1mm 3mm}.k .fg svg{width:100%;height:auto}.k::after{content:"";display:block;clear:both}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:10mm}.kt th{background:#ffeef4}
.cards{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.card{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;padding:3mm;text-align:center;height:44mm;display:flex;flex-direction:column;align-items:center;justify-content:center}
.card svg{width:27mm;height:27mm}.card span{font-size:12.5px;font-weight:800;margin-top:1.5mm;line-height:1.3}
.tcards{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.tc{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;height:42mm;padding:4mm;display:flex;flex-direction:column;justify-content:center;text-align:center}
.tc b{font-size:17px;color:#c2185b;line-height:1.4}.tc small{font-size:11px;color:#666;margin-top:2mm;line-height:1.45}
.mat svg{width:100%;height:auto}.lab{display:flex;justify-content:space-between;font-size:14px;font-weight:800;margin:2mm 0}.lab span{border:2px solid;border-radius:8px;padding:2mm 4mm;min-width:70mm}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nmf">なまえ<span></span></div>':''}</div>`;
const FT = `<div class="ft">日を あけて（1日→3日→7日）もう一度。4回 できたら 定着</div>`;
const TTL = ['','① ぜんぶ？ いくつか？','② ぎゃくも いえる？','③ まるに いれよう','④ だから いえる？'];

function page(no, key){
  const K = key ? '（こたえ）' : '';
  if (no===1) return `<div class="pg">${hd('ぎゃくも いえる？ ワーク　' + TTL[1] + K, !key)}
    <p class="lead">絵を 見て、いちばん ぴったりな 文に ○を つけよう。「ぜんぶ」は のこらず みんな。「いくつか」は みんな では ないけれど ある。「ひとつも ない」は 0こ。</p>
    <div class="grid">${P1.map((q,i)=>`<div class="q"><span class="no">${i+1}</span><div class="scene">${q.list.map(c=>gyPic(q.kind+':'+c, 46)).join('')}</div>
      ${q.opts.map(([f,t])=>`<div class="op ${key && f===q.form?'ok':''}">${t}</div>`).join('')}</div>`).join('')}</div>${FT}</div>`;
  if (no===2) return `<div class="pg">${hd('ぎゃくも いえる？ ワーク　' + TTL[2] + K, !key)}
    <p class="lead">左の 文は ほんとう。ひっくりかえした 右の 文は いつも いえる？ どちらかに ○を つけよう。「いえない ときも ある」なら、れいを 1つ 書こう。</p>
    ${P2.map((g,i)=>`<div class="q"><div class="gs"><span class="no">${i+1}</span><span class="a">${g[0]}</span><span class="b">➜ ${g[1]}</span></div>
      <div class="ch"><span class="${key && g[2]?'ok':''}">いつも いえる</span><span class="${key && !g[2]?'ok':''}">いえない ときも ある</span><span class="ex">れい：<i>${key && !g[2] ? g[5] : ''}</i></span></div></div>`).join('')}${FT}</div>`;
  if (no===3) return `<div class="pg">${hd('ぎゃくも いえる？ ワーク　' + TTL[3] + K, !key)}
    <p class="lead">下の ものは、まるの どこに 入る？ 名前を まるの 中（かさなった ところ・まるの 外も ある）に 書こう。</p>
    ${P3.map((P,i)=>`<div class="q"><span class="no">${i+1}</span><div class="fig">${gyFig({t:'cross', A:P.m.A, B:P.m.B}, key ? P.items.map(([id,r])=>({id, r})) : null)}</div>
      <div class="items">${P.items.map(([id,r])=>`<div>${gyPic(id, 46)}${id.startsWith('num:')?'':gyName(id)}${key?`<b>${r==='AB'?'りょうほう':r==='O'?'どちらでも ない':(r==='a'?P.m.A:P.m.B)+' だけ'}</b>`:''}</div>`).join('')}</div></div>`).join('')}${FT}</div>`;
  return `<div class="pg">${hd('ぎゃくも いえる？ ワーク　' + TTL[4] + K, !key)}
    <p class="lead">①と ②が ほんとう だと すると、さいごの 文は いえる？ 1つに ○を つけよう。「お話の きまり」の 問題は、知って いる ことより、きまりどおりに 考えよう。</p>
    <div class="grid">${P4.map((d,i)=>`<div class="q"><span class="no">${i+1}</span><div class="prem"><div>① ${d.p[0]}</div><div>② ${d.p[1]}</div></div><div class="conc">だから「<b>${d.c}</b>」と いえる？</div>
      ${['i','w','n'].map(a=>`<div class="op ${key && a===d.a?'ok':''}">${GY_ANS[a].replace(/^\S+\s/,'')}</div>`).join('')}</div>`).join('')}</div>${FT}</div>`;
}
const mondai = [1,2,3,4].map(n=>page(n, false)).join('');
const kotae = [1,2,3,4].map(n=>page(n, true)).join('') + `<div class="pg">${hd('ぎゃくも いえる？ ワーク　わけと にた問題', false)}
<div class="note"><b>まちがえたら</b>　その場で 黄色の「にた問題」を 口で 出し、まるの 図を いっしょに かきます。図を 指で なぞりながら「この まるの 中に ほかに なにが ある？」と たずねると、ぎゃくが いえない わけに 気づきやすく なります。<br>
<b>ほめる ところ</b>　あたった かず よりも「れいを 見つけた」「これだけでは わからない と 言えた」「きまりどおりに 考えた」ことを ほめます。</div>
<h2>${TTL[1]}</h2>${P1.map((q,i)=>`<div class="k"><b>${i+1}</b>　<span class="a">${gyZSent(q.kind, q.col)[q.form]}</span>　${gyZWhy(q)}</div>`).join('')}
${RV1.map(q=>`<div class="k rv"><b>にた問題</b>　${q.list.map(c=>D.GY_COL[c][0].replace(/い$|の$/,'')).join('・')} の ${D.GY_KIND[q.kind]} → <span class="a">${gyZSent(q.kind, q.col)[q.form]}</span></div>`).join('')}
<h2>${TTL[2]}</h2>${P2.map((g,i)=>`<div class="k"><div class="fg">${gyFig(gyGFig(g))}</div><b>${i+1}</b>　${g[0]} → ${g[1]}　<span class="a">${g[2]?'いつも いえる':'いえない ときも ある'}</span><br>${gyGWhy(g)}</div>`).join('')}
${RV2.map(g=>`<div class="k rv"><b>にた問題</b>　${g[0]} → ${g[1]}　<span class="a">${g[2]?'いつも いえる':'いえない ときも ある'}</span>　${gyGWhy(g)}</div>`).join('')}
</div><div class="pg">${hd('ぎゃくも いえる？ ワーク　わけと にた問題（つづき）', false)}
<h2>${TTL[3]}</h2><div class="note">かさなった ところは「りょうほう」。まるの 外は「どちらでも ない」。こたえは 問題の ページの 図の 中に あります。<br><b>にた問題</b>　みどりの もの と のりもの：でんしゃ（りょうほう）・みどりの ふうせん（みどりの もの だけ）・バス（のりもの だけ）・いぬ（どちらでも ない）</div>
<h2>${TTL[4]}</h2>${P4.map((d,i)=>`<div class="k"><div class="fg">${gyFig(d.fig)}</div><b>${i+1}</b>　${d.p.join(' ')} → 「${d.c}」　<span class="a">${GY_ANS[d.a].replace(/^\S+\s/,'')}</span><br>${d.why}</div>`).join('')}
${RV4.map(d=>`<div class="k rv"><b>にた問題</b>　${d.p.join(' ')} → 「${d.c}」　<span class="a">${GY_ANS[d.a].replace(/^\S+\s/,'')}</span>　${d.why}</div>`).join('')}</div>`;

// まるの 用紙・絵カード・問いカード・進め方と きろく
const CARD_IDS = ['ringo','ichigo','banana','budou','mikan','inu','neko','usagi','kuma','zou','bus','densha','hikouki','fune','post',
  'fusen:aka','fusen:ao','fusen:ki','fusen:mi','hana:aka','hana:ao','hana:ki','hoshi:ao','hoshi:mi'];
const TOI = [
  ['ほんとに ぜんぶ？','「みんな」「いつも」と きいたら、のこらず そうか たしかめよう'],
  ['いくつか？ ひとつも ない？','どれくらい？ かずで 言いかえて みよう'],
  ['ぎゃくも いえる？','ひっくりかえしても ほんとうか 考えよう'],
  ['れいは ある？','「いえない」と 思ったら、れいを 1つ 見つけよう'],
  ['これだけで わかる？','文に 書いて ある ことだけで きめられるかな'],
  ['どの まるに 入る？','まるの 図を かいて たしかめよう'],
  ['かさなる ところは？','りょうほうに 入る ものは あるかな'],
  ['お話の きまりでは？','知って いる ことより、きまりで 考えよう'],
  ['ほかの 見かたは？','べつの まるで 分けると どう なる？'],
];
const bigFig = gyFig({t:'cross', A:'　', B:'　'}, null, true);
const card = `<div class="pg">${hd('ぎゃくも いえる？　進め方と きろく用紙', false)}
<h2>じゅんび</h2><ul><li>この あとの「まるの 用紙」（A3に 拡大すると つかいやすい）・絵カード・問いカード（点線で 切る）。</li>
<li>からだを つかう ときは、ひも 2本か フラフープ 2つで 床に まるを 2つ つくり、すこし かさねます。</li></ul>
<h2>進め方（1回 5分）</h2><ol><li>まるの 名前を きめて 書きます（れい：あかい もの／くだもの）。</li>
<li>絵カードを 1まいずつ ひいて、どこに 入るか 言ってから おきます（床の まるなら、カードを もって その 場所に 立ちます）。</li>
<li>ぜんぶ おいたら「くだものの まるの 中は ぜんぶ あかい？」「ぎゃくも いえる？」と たずねます。</li>
<li>さいごに 問いカードを 1まい ひいて、その 問いで 話しあいます（哲学対話の はじめや おわりにも）。</li></ol>
<div class="note">こたえが 2つ ある ことも あります（りんごは あかい？ みどりの りんごも あるね）。そんな ときは「どちらの 考えも わけが ある」と みとめて、まるの 名前を はっきり させる（「この 絵の りんご」）ことを 話しあいます。</div>
<h2>定着の きろく（日を あけて 1日→3日→7日、4回 できたら 定着）</h2>
<table class="kt"><tr><th>ワーク</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
${TTL.slice(1).map(t=>`<tr><td style="text-align:left">${t}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>
<div class="pg">${hd('まるの 用紙', false)}<p class="lead">まるの 名前を 書いて、カードを おこう。かさなった ところは「りょうほう」、まるの 外は「どちらでも ない」。</p>
<div class="lab"><span style="border-color:${GY_A};color:${GY_A}">ピンクの まる：</span><span style="border-color:${GY_B};color:${GY_B}">あおの まる：</span></div>
<div class="mat">${bigFig}</div></div>
${[0,1].map(i=>`<div class="pg">${hd('絵カード（' + (i+1) + '/2）', false)}<p class="lead">点線で 切って つかいます。</p>
<div class="cards">${CARD_IDS.slice(i*12, i*12+12).map(id=>`<div class="card">${gyPic(id, 100)}<span>${gyName(id)}</span></div>`).join('')}</div></div>`).join('')}
<div class="pg">${hd('「ほんとに ぜんぶ？」問いカード', false)}<p class="lead">点線で 切って つかいます。話しあいの とちゅうで 1まい ひいて、その 問いを みんなに たずねます。</p>
<div class="tcards">${TOI.map(([a,b])=>`<div class="tc"><b>${a}</b><small>${b}</small></div>`).join('')}</div></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['gyaku_mondai.pdf', mondai], ['gyaku_kotae.pdf', kotae], ['gyaku_card.pdf', card]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
