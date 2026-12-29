// とけいと 時間 の プリント（hari_mondai / hari_kotae / hari_tokei）を つくる
// つかい方：node docs_src/gen_hari.js <リポジトリの パス> [出力先]（Playwright が 必要）
// 問題と とけい・ものさしの 絵は index.html の HR-DATA（アプリと 同じ もの）を つかう
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const block = src.slice(src.indexOf('/*HR-DATA-BEGIN*/'), src.indexOf('/*HR-DATA-END*/'));
const {hrMake, hrClock, hrRuler, hrFmt, hrDur, hrFun} = new Function(block + '\nreturn {hrMake, hrClock, hrRuler, hrFmt, hrDur, hrFun};')();

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261229; const R = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const PAGES = [
  {m:'A', t:'① みじかい はりだけ', lead:'ながい はりが ない とけいです。みじかい はり（青）だけを 見て、だいたい なんじかを えらんで ○を つけよう。'},
  {m:'B', t:'② なんじ なんぷん？', lead:'とけいを よんで 書こう。白い とけいには、言われた 時こくの はりを かこう（みじかい はりは 短く、ながい はりは 長く）。'},
  {m:'C', t:'③ あたまで すすめる', lead:'まず 頭の中で はりを うごかして こたえを 書こう。ものさしに「ちょうどの 時」と ぴょんを かきこむと たしかめられるよ。'},
  {m:'D', t:'④ どれだけ たった？', lead:'はじめと おわりの とけいを 見て、何分 たったかを 書こう。ものさしで「ちょうどの 時」まで ぴょん、そこから ぴょん。'},
];
const LVS = [1,1,2,2,3,3], RVL = [2,3];
const used = new Set();
const mk = (m, lv, i) => { let q; for (let k=0;k<80;k++){ q = hrMake(m, lv, R, {set: m==='B' && i%2===1, back: m==='C' && lv===3 && i%2===1, sc: i}); if (!used.has(q.key)) break; } used.add(q.key); return q; };
PAGES.forEach(P=>{ P.qs = LVS.map((l,i)=>mk(P.m, l, i)); P.rv = RVL.map((l,i)=>mk(P.m, l, i+1)); });

const css = `@page{size:A4;margin:10mm 11mm 8mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:5px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nm{font-size:12px}.hd .nm span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.55;margin:3px 0 5px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:2.6mm}
.q{border:1.5px solid #f1c4d4;border-radius:9px;padding:2mm 2.5mm;display:flex;flex-direction:column;height:60mm;break-inside:avoid;overflow:hidden}.q.rv{border-color:#ffcc80;background:#fffaf0}
.top{display:flex;gap:2mm;align-items:flex-start}.pic{flex:none;display:flex;gap:1mm}.pic svg{width:36mm;height:auto}.pic.two svg{width:27mm}
.tx{flex:1;font-size:11.5px;line-height:1.5}.no{font-weight:800;color:#c2185b;font-size:14px}.q.rv .no{color:#e65100}.lv{font-size:9px;color:#888;margin-left:4px}
.q.cd .pic svg{width:30mm}.q.cd .pic.two svg{width:24mm}.q.cd .tx{display:flex;flex-direction:column;min-height:30mm;font-size:10.5px;line-height:1.4}.q.cd .wr{white-space:nowrap;font-size:11.5px;gap:1mm}.q.cd .wr i{width:8.5mm;height:8mm}.q.cd .pic.two svg{width:23mm}.q.cd .wr,.q.cd .ans{margin-top:auto}.rul{margin-top:auto}.rul svg{width:100%;height:auto;max-width:none}
.wr{margin-top:auto;font-size:14px;font-weight:700;display:flex;gap:2mm;align-items:center;justify-content:flex-end}.wr i{display:inline-block;width:13mm;height:9mm;border:1.5px solid #999;border-radius:5px}
.ch{margin-top:auto;display:flex;flex-wrap:wrap;gap:4px}.ch span{border:1.5px solid #999;border-radius:14px;padding:2px 8px;font-size:12px;font-weight:700}.ch span.a{border-color:#e53935;color:#e53935;background:#ffebee}
.ans{margin-top:auto;color:#e53935;font-weight:800;font-size:15px}.tip{font-size:9.5px;color:#555;line-height:1.45;margin-top:1px}
.ft{font-size:9px;color:#999;text-align:right;margin-top:3px}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:8.5mm}.kt th{background:#fde7ef}
.blank{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm 3mm;margin-top:2mm}.blank div{text-align:center;font-size:13px;font-weight:700}.blank svg{width:44mm;height:auto}
.rrow{border:1.5px solid #ddd;border-radius:8px;padding:2mm 3mm;margin-bottom:2.5mm;font-size:12.5px;font-weight:700}.rrow svg{width:100%;height:auto;display:block}
.small{font-size:9px;color:#888}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nm">なまえ<span></span></div>':''}</div>`;
const W = '<i></i>';
const crop = svg => svg.replace(/viewBox="0 0 (\d+) 112"/, 'viewBox="0 8 $1 102"');
const ruler = (q, key) => crop(q.m==='C' ? (q.back ? hrRuler(q.end, q.t, {back:true, blank:!key}) : hrRuler(q.t, q.end, {blank:!key})) : hrRuler(q.t, q.t2, {blank:!key}));
function cell(q, label, rv, key){
  const nums = q.lv===1 || key;
  let pic, body = `<div><span class="no">${label}</span><span class="lv">Lv${q.lv}</span></div>`, bottom = '', rul = '';
  if (q.m==='A'){ pic = hrClock(q.t, {min: !!key, sect: !!key, nums: !!key}); body += `<div>${q.say}</div>`;
    bottom = key ? `<div class="ans">こたえ：${q.ans}</div><div class="tip">${q.tip}</div>` : `<div class="ch">${q.opts.map(v=>`<span>${v}</span>`).join('')}</div>`; }
  else if (q.m==='B'){
    if (q.ask==='set'){ pic = hrClock(q.ans, {blank: !key, nums: true}); body += `<div style="font-size:13px;font-weight:800">${hrFmt(q.ans, q.lv===1)}の はりを かこう</div>`;
      bottom = key ? `<div class="tip">${q.tip}</div>` : `<div class="tip">みじかい はりは どの 数字と どの 数字の あいだ？</div>`; }
    else { pic = hrClock(q.t, {nums}); body += `<div>この とけいは なんじ なんぷん？</div>`;
      bottom = key ? `<div class="ans">こたえ：${q.ans}</div><div class="tip">${q.tip}</div>` : `<div class="wr">${W}じ ${W}ふん</div>`; } }
  else if (q.m==='C'){ pic = hrClock(q.t, {nums}); body += `<div>${q.say}</div>`; rul = `<div class="rul">${ruler(q, key)}</div>`;
    bottom = key ? `<div class="ans">こたえ：${hrFmt(q.ans)}</div>` : `<div class="wr">${W}じ ${W}ふん</div>`; }
  else { pic = hrClock(q.t, {nums, lab:'はじめ'}) + hrClock(q.t2, {nums, lab:'おわり'}); body += `<div>${q.say}</div>`; rul = `<div class="rul">${ruler(q, key)}</div>`;
    bottom = key ? `<div class="ans">こたえ：${hrDur(q.ans)}</div>` : q.lv===3 ? `<div class="wr">${W}じかん ${W}ふん</div>` : `<div class="wr">${W}ふん</div>`; }
  const cd = q.m==='C' || q.m==='D';
  return `<div class="q ${rv?'rv':''} ${cd?'cd':''}"><div class="top"><div class="pic ${q.m==='D'?'two':''}">${pic}</div><div class="tx">${body}${cd?bottom:''}</div></div>${rul}${cd?'':bottom}</div>`;
}
const page = (P, key) => `<div class="pg">${hd('とけいと 時間　' + P.t + (key?'　こたえ':''), !key)}<p class="lead">${key ? '赤が こたえ。ものさしは「ちょうどの 時」で 区切った 考え方の れいです。' : P.lead}</p>
  <div class="grid">${P.qs.map((q,i)=>cell(q, String(i+1), false, key)).join('')}${P.rv.map((q,i)=>cell(q, 'にた問題'+(i+1), true, key)).join('')}</div>
  <div class="ft">${key ? 'にた問題（オレンジ）は、まちがえた ときに 出します。' : 'まちがえたら、オレンジの にた問題も やろう。日を あけて（1日→3日→7日）もう一度。4回 できたら 定着'}</div></div>`;
const mondai = PAGES.map(P=>page(P, false)).join('');
const kotae = `<div class="pg">${hd('とけいと 時間　こたえと 考え方', false)}<div class="note">
<b>みじかい はり（青）は「なんじ」、ながい はり（赤）は「なんぷん」</b><br>
① まず みじかい はりを 見る。2つの 数字の あいだに あるときは、<b>まだ 大きい ほうの 数字に なって いない</b>ので、小さい ほうの 数字が「なんじ」。<br>
② ながい はりは 数字 1つで 5ふん。12は 0ぷん（ちょうど）、6は 30ぷん（はん）。こまかい 目もり 1つが 1ぷん。<br>
③ ながい はりが 1まわり（60ぷん）すると 1じかん。その あいだに みじかい はりは つぎの 数字まで すすむ。<br>
<b>時間の 計算は「ちょうどの 時」で 区切る</b>：3じ45ふんの 30ぷん後 → 4じまで 15ふん、のこり 15ふん → 4じ15ふん。何分前は 右から 左へ もどる。<br>
<b>よく ある まちがい</b>：2じ50ぷんを「3じ50ぷん」と よむ（みじかい はりが 3に ちかいので）／ながい はりの 数字を そのまま「4ふん」と よむ／2つの はりを 取りちがえる。プリントの えらぶ 問題には、わざと この まちがいを 入れて あります。<br>
<b>まちがえたら</b>：その場で オレンジの にた問題を します。点数より「どう 考えたか」を 言えたら ほめます。</div></div>`
  + PAGES.map(P=>page(P, true)).join('');

// はりなし とけい用紙・ものさし用紙・紙の とけい・きろく用紙
const blanks = Array.from({length:12}, ()=>`<div>${hrClock(0, {blank:true, nums:true})}<br>（　　）じ（　　）ふん</div>`).join('');
const rrows = Array.from({length:6}, ()=>`<div class="rrow">はじめ（　　）じ（　　）ふん　→　おわり（　　）じ（　　）ふん　　ぜんぶで（　　　　　　）<svg viewBox="0 0 360 40"><line x1="8" y1="28" x2="352" y2="28" stroke="#4a3a48" stroke-width="2.5" stroke-linecap="round"/></svg></div>`).join('');
const face = (()=>{ const svg = hrClock(0, {blank:true, nums:true}).replace(/width="220"/, ''); return svg.replace('style="', 'style="width:150mm;'); })();
const hands = `<svg viewBox="-14 0 214 44" style="width:150mm;display:block;margin:2mm auto">
  <path d="M12 8 H52 a6 6 0 0 1 0 12 H12 a6 6 0 0 1 0 -12z" fill="#bbdefb" stroke="#1565c0" stroke-width="1" stroke-dasharray="3 2"/><circle cx="14" cy="14" r="2.2" fill="#fff" stroke="#1565c0"/>
  <text x="34" y="34" text-anchor="middle" font-size="6.5" fill="#1565c0" font-weight="700">みじかい はり（なんじ）</text>
  <path d="M90 9 H158 a5 5 0 0 1 0 10 H90 a5 5 0 0 1 0 -10z" fill="#ffcdd2" stroke="#c62828" stroke-width="1" stroke-dasharray="3 2"/><circle cx="92" cy="14" r="2.2" fill="#fff" stroke="#c62828"/>
  <text x="125" y="34" text-anchor="middle" font-size="6.5" fill="#c62828" font-weight="700">ながい はり（なんぷん）</text>
  <text x="185" y="16" text-anchor="middle" font-size="5" fill="#888">✂ 点線で 切る</text></svg>`;
const tokei = `<div class="pg">${hd('はりなし とけい用紙')}
<p class="lead">先生や おうちの 人が 言った 時こくの はりを かこう（みじかい はりは 短く、ながい はりは 長く）。また、自分で はりを かいて、となりの 人に よんで もらおう。</p>
<div class="blank">${blanks}</div></div>
<div class="pg">${hd('時間の ものさし用紙')}
<p class="lead">はじめと おわりの 時こくを 書いて、線の 上に「ちょうどの 時」の 目もりを かこう。はじめ → ちょうどの 時 → おわり と ぴょんを かいて、ぴょんの 上に 何分かを 書き、たし算します。</p>
<div class="rrow" style="border-color:#ffcc80;background:#fffaf0">れい：はじめ 1じ50ぷん → おわり 2じ35ふん　ぜんぶで 45ふん（10ぷん＋35ふん）${hrRuler(110, 155, {})}</div>
${rrows}</div>
<div class="pg">${hd('紙の とけいを 作ろう', false)}
<p class="lead">① 文字ばんと 2本の はりを 切りとり、あつ紙に はります。② 文字ばんの まん中と、はりの 白い 丸に 穴を あけ（おとなが します）、割りピンで とめます。③ ながい はりを まわすと きは、みじかい はりも すこしずつ すすめよう（ながい はりが 1まわりで、みじかい はりは 数字 1つ ぶん）。</p>
${face}${hands}
<div class="note">あそび方：「4じはん に して」「そこから 20ぷん すすめて」と 出しあいます。ながい はりを ゆっくり まわしながら「5ふん、10ぷん、15ふん…」と 声に 出して かぞえると、何分後の 計算が 体で わかります。</div></div>
<div class="pg">${hd('とけいと 時間　きろく用紙')}
<h2>アプリ・ワークの きろく（日を あけて 1日→3日→7日、4回 合格で 定着）</h2>
<table class="kt"><tr><th>モード・レベル</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
${['みじかい はりだけ','なんじ なんぷん？','あたまで すすめる','どれだけ たった？'].flatMap(t=>[1,2,3].map(l=>`<tr><td style="text-align:left">${t}　Lv${l}</td><td></td><td></td><td></td><td></td></tr>`)).join('')}</table>
<h2>くらしの 時こく しらべ</h2>
<table class="kt"><tr><th>月/日</th><th>なにを した？</th><th>はじめ</th><th>おわり</th><th>なんぷん？</th></tr>
${[1,2,3,4,5].map(()=>`<tr><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['hari_mondai.pdf', mondai], ['hari_kotae.pdf', kotae], ['hari_tokei.pdf', tokei]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
