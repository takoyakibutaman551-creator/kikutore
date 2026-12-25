// おひさまと かげ の プリント（ohisama_mondai / ohisama_kotae / ohisama_hidokei）を つくる
// つかい方：node docs_src/gen_ohisama.js <リポジトリの パス> [出力先]（Playwright が 必要）
// 問題と 地図の 絵は index.html の OH-DATA（アプリと 同じ もの）を つかう
const fs = require('fs'), path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2], OUT = process.argv[3] || REPO;
const src = fs.readFileSync(path.join(REPO, 'index.html'), 'utf8');
const block = src.slice(src.indexOf('/*OH-DATA-BEGIN*/'), src.indexOf('/*OH-DATA-END*/'));
const {OH_D8, OH_YOMI, OH_T, OH_REL, ohScene, ohSeasonSVG, ohMake} = new Function(block + '\nreturn {OH_D8, OH_YOMI, OH_T, OH_REL, ohScene, ohSeasonSVG, ohMake};')();

// きまった 乱数（毎回 おなじ 問題に なる）
let seed = 20261225; const R = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const PAGES = [
  {m:'A', t:'① かげは どっち？', lead:'地図は 北が 上。おひさまの いちを 見て、かげが のびる 方位を 書こう（かげから おひさまを 考える 問題も あるよ）。'},
  {m:'B', t:'② なんじごろ？', lead:'かげの 向きと 長さを 見て、なんじごろかを えらんで ○を つけよう。'},
  {m:'C', t:'③ くるっと 方位', lead:'▲が 脳くんの「まえ」。おひさまや かげは、脳くんの 前・うしろ・右・左の どこ？ 紙を まわしても いいよ。'},
  {m:'D', t:'④ あたまで 1日', lead:'かげを 見て、いまが なんじごろか 考えよう。時間が 進むと、かげは どっちに のびる？'},
];
const LVS = [1,1,2,2,3,3], RVL = [2,3];
const used = new Set();
const mk = (m, lv) => { let q; for (let i=0;i<60;i++){ q = ohMake(m, lv, R); if (!used.has(q.key)) break; } used.add(q.key); return q; };
PAGES.forEach(P=>{ P.qs = LVS.map(l=>mk(P.m, l)); P.rv = RVL.map(l=>mk(P.m, l)); });

const css = `@page{size:A4;margin:11mm 12mm 9mm}*{box-sizing:border-box}body{font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif;color:#3c3236;margin:0}
.pg{page-break-after:always;position:relative}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:4px;margin-bottom:5px}
.hd h1{font-size:19px;margin:0;font-weight:800;letter-spacing:.04em}.hd .nm{font-size:12px}.hd .nm span{display:inline-block;width:46mm;border-bottom:1px solid #333;margin-left:4px}
.lead{font-size:12.5px;line-height:1.55;margin:3px 0 6px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:3mm}
.q{border:1.5px solid #f1c4d4;border-radius:9px;padding:2mm 2.5mm;display:flex;gap:2mm;height:57mm;break-inside:avoid}.q.rv{border-color:#ffcc80;background:#fffaf0}
.q .pic{width:50mm;flex:none;display:flex;align-items:center;justify-content:center}.q .pic svg{width:50mm;height:auto}.q .pic.two svg{width:40mm}.q .pic.two{flex-direction:column;gap:1mm}
.q .tx{flex:1;display:flex;flex-direction:column;font-size:11.5px;line-height:1.5}
.q .no{font-weight:800;color:#c2185b;font-size:14px}.q.rv .no{color:#e65100}.q .lv{font-size:9px;color:#888;margin-left:4px}
.ab{margin-top:auto;border:1.5px solid #999;border-radius:6px;height:11mm;position:relative}.ab i{position:absolute;left:3px;top:1px;font-size:8.5px;color:#999;font-style:normal}
.ch{margin-top:auto;display:flex;flex-wrap:wrap;gap:3px}.ch span{border:1.5px solid #999;border-radius:14px;padding:1px 7px;font-size:11.5px;font-weight:700}
.ch span.a{border-color:#e53935;color:#e53935;background:#ffebee}
.ans{margin-top:auto;color:#e53935;font-weight:800;font-size:15px}.tip{font-size:10px;color:#555;line-height:1.45;margin-top:2px}
.ft{font-size:9px;color:#999;text-align:right;margin-top:3px}
.note{font-size:12px;line-height:1.65;background:#f6f6f6;border-radius:8px;padding:6px 10px;margin:6px 0}
h2{font-size:15px;margin:8px 0 4px;color:#c2185b}ol,ul{font-size:12.5px;line-height:1.7;margin:2px 0 4px;padding-left:22px}
.kt{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.kt td,.kt th{border:1px solid #999;padding:4px;text-align:center;height:9mm}.kt th{background:#fde7ef}
.cards{display:grid;grid-template-columns:1fr 1fr;border-top:1px dashed #aaa;border-left:1px dashed #aaa}
.card{border-right:1px dashed #aaa;border-bottom:1px dashed #aaa;height:62mm;display:flex;flex-direction:column;align-items:center;justify-content:center}
.card b{font-size:64px;line-height:1}.card small{font-size:18px;color:#666}.card em{font-style:normal;font-size:13px;margin-top:3mm;color:#c2185b;font-weight:700}
.small{font-size:9px;color:#888}`;
const hd = (t, nm=true) => `<div class="hd"><h1>${t}</h1>${nm?'<div class="nm">なまえ<span></span></div>':''}</div>`;
const strip = s => s.replace(/<[^>]+>/g, '');
const ansTxt = q => q.ask==='pick' ? q.ans : q.ask==='rel' ? OH_REL[q.ans] : OH_D8[q.ans];
const optTxt = (q, v) => q.ask==='pick' ? v : q.ask==='rel' ? OH_REL[v] : OH_D8[v];
const picOf = (q, after, hands) => q.sc2 ? `<div class="pic two">${q.sc2.map(([s,mk])=>ohSeasonSVG(s, mk, 150)).join('')}</div>`
  : `<div class="pic">${ohScene(Object.assign({}, after ? q.after : q.sc, {hands: hands || after, w:166}))}</div>`;
// こたえ方：方位は 書く。えらぶ 問題・前うしろ右左は ○を つける
const answerPart = (q, key) => {
  if (key) return `<div class="ans">こたえ：${ansTxt(q)}</div><div class="tip">${q.tip}</div>`;
  if (q.ask==='dir') return `<div class="ab"><i>方位</i></div>`;
  return `<div class="ch">${q.opts.map(v=>`<span>${optTxt(q, v)}</span>`).join('')}</div>`;
};
const cell = (q, label, rv, key, hands) => `<div class="q ${rv?'rv':''}">${picOf(q, key, hands)}<div class="tx"><div><span class="no">${label}</span><span class="lv">Lv${q.lv}</span></div><div>${q.say}</div>${answerPart(q, key)}</div></div>`;
const page = (P, key) => `<div class="pg">${hd('おひさまと かげ　' + P.t + (key?'　こたえ':''), !key)}<p class="lead">${key ? '赤が こたえ。下の ひとことで、どう 考えるかを いっしょに たしかめます。' : P.lead}</p>
  <div class="grid">${P.qs.map((q,i)=>cell(q, String(i+1), false, key, P.m==='C' && i<3)).join('')}${P.rv.map((q,i)=>cell(q, 'にた問題'+(i+1), true, key, false)).join('')}</div>
  <div class="ft">${key ? 'にた問題（オレンジ）は、まちがえた ときに 出します。' : 'まちがえたら、オレンジの にた問題も やろう。日を あけて（1日→3日→7日）もう一度。4回 できたら 定着'}</div></div>`;
const mondai = PAGES.map(P=>page(P, false)).join('');
const kotae = `<div class="pg">${hd('おひさまと かげ　こたえと 考え方', false)}<div class="note">
<b>きまりは 3つ</b>（日本・北半球の だいたい）<br>① おひさまは 朝は <b>東</b>、昼（12時ごろ）は <b>南</b>、夕方は <b>西</b>。9時ごろは 南東、15時ごろは 南西。<br>
② かげは おひさまの <b>はんたいがわ</b>に できる（朝は 西・昼は 北・夕方は 東）。<br>
③ かげは おひさまが 高い ほど <b>みじかい</b>。昼が いちばん みじかく、朝・夕方は 長い。夏の 昼は みじかく、冬の 昼は 長い。<br>
<b>くるっと 方位</b>：脳くんが 北むきなら 右が 東・左が 西。南むきなら 右が 西・左が 東。紙を まわして 脳くんの まえを 上に すると わかりやすい。<br>
<b>まちがえたら</b>：その場で オレンジの にた問題を します。点数より「どう 考えたか」を 言えたら ほめます。</div></div>`
  + PAGES.map(P=>page(P, true)).join('');

// かげぼう 記録用紙
const rec = (()=>{ const C = 90; let g = `<rect x="0" y="0" width="180" height="180" fill="#fff"/>`;
  [20,40,60,80].forEach(r=> g += `<circle cx="${C}" cy="${C}" r="${r}" fill="none" stroke="#bbb" stroke-width=".4" stroke-dasharray="${r===80?'':'2 2'}"/>`);
  for (let d=0; d<16; d++){ const a = d*Math.PI/8; g += `<path d="M${C+Math.sin(a)*82} ${C-Math.cos(a)*82} L${C+Math.sin(a)*86} ${C-Math.cos(a)*86}" stroke="#999" stroke-width=".5"/>`; }
  [['北',0],['東',90],['南',180],['西',270]].forEach(([t,deg])=>{ const a = deg*Math.PI/180; g += `<text x="${C+Math.sin(a)*92}" y="${C-Math.cos(a)*92+3}" text-anchor="middle" font-size="8" font-weight="700" fill="${t==='北'?'#c62828':'#333'}">${t}</text>`; });
  g += `<path d="M${C} 4 l-3 7 h6z" fill="#c62828"/><circle cx="${C}" cy="${C}" r="2.2" fill="#333"/><text x="${C+4}" y="${C+9}" font-size="4" fill="#666">ここに ぼうを 立てる</text>`;
  return `<svg viewBox="-12 -12 204 204" style="width:150mm;display:block;margin:0 auto">${g}</svg>`; })();
// 紙の 日時計（北緯35度）：時こく線の 角度 θ = atan(sin35°・tan(15°×(h−12)))
const dial = (()=>{ const phi = 35*Math.PI/180, C = [90, 96], L = 84; let g = '';
  g += `<path d="M${C[0]-L-4} ${C[1]} A${L+4} ${L+4} 0 0 1 ${C[0]+L+4} ${C[1]} Z" fill="#fffde7" stroke="#f9a825" stroke-width=".6"/>`;
  for (let h=6; h<=18; h+=0.5){ const th = Math.abs(h-12)===6 ? Math.sign(h-12)*Math.PI/2 : Math.atan(Math.sin(phi)*Math.tan((h-12)*15*Math.PI/180));
    const x = Math.sin(th), y = -Math.cos(th), full = h%1===0, r0 = full ? 10 : L-8;
    g += `<path d="M${C[0]+x*r0} ${C[1]+y*r0} L${C[0]+x*L} ${C[1]+y*L}" stroke="${h===12?'#c62828':'#555'}" stroke-width="${full?(h===12?.9:.6):.35}"/>`;
    if (full) g += `<text x="${C[0]+x*(L-6)}" y="${C[1]+y*(L-6)+2.5}" text-anchor="middle" font-size="6.5" font-weight="700" fill="#333">${h}</text>`; }
  g += `<text x="${C[0]}" y="${C[1]-L-7}" text-anchor="middle" font-size="6" font-weight="800" fill="#c62828">↑ 北（12の 線を 北に むける）</text>`;
  g += `<text x="${C[0]-L+6}" y="${C[1]+7}" font-size="5" fill="#666">← 西（朝の かげ）</text><text x="${C[0]+L-6}" y="${C[1]+7}" text-anchor="end" font-size="5" fill="#666">東（夕方の かげ）→</text>`;
  g += `<circle cx="${C[0]}" cy="${C[1]}" r="1.4" fill="#c62828"/><text x="${C[0]}" y="${C[1]+7}" text-anchor="middle" font-size="4.2" fill="#c62828">▲の 角を ここに</text>`;
  return `<svg viewBox="0 0 180 106" style="width:170mm;display:block;margin:0 auto">${g}</svg>`; })();
const gnomon = (()=>{ const b = 60, h = b*Math.tan(35*Math.PI/180); // 底辺 60mm・角度 35°
  return `<svg viewBox="-2 -${h+4} ${b+30} ${h+18}" style="width:${b+30}mm;display:block"><path d="M0 0 L${b} 0 L${b} ${-h} Z" fill="#fff3e0" stroke="#333" stroke-width=".5" stroke-dasharray="1.5 1"/>
    <path d="M0 0 L${b} 0 L${b-4} 8 L4 8 Z" fill="#eee" stroke="#333" stroke-width=".4" stroke-dasharray="1.5 1"/><text x="${b/2}" y="5.5" text-anchor="middle" font-size="3.6">のりしろ（山おり）</text>
    <text x="4" y="-2" font-size="4" fill="#c62828">▲35°</text><text x="${b+2}" y="${-h/2}" font-size="3.6">← この 辺を 北へ</text><text x="${b*0.42}" y="${-h*0.25}" font-size="3.6" fill="#555">かげを つくる 三角</text></svg>`; })();
const hidokei = `<div class="pg">${hd('かげぼう 記録用紙')}
<p class="lead">晴れた 日に、平らな ところに この 紙を おき、方位磁針で <b>北</b>を 合わせます（風で とばないように 四すみを とめる）。まん中に えんぴつや わりばしを まっすぐ 立てて、1時間ごとに <b>かげの 先</b>に ●を つけ、時こくを 書きます。<b>おひさまは 直接 見ない</b>で、かげだけを 見ましょう。</p>
${rec}
<table class="kt"><tr><th>時こく</th><th>9時</th><th>10時</th><th>11時</th><th>12時</th><th>13時</th><th>14時</th><th>15時</th></tr>
<tr><td>かげの 向き</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr><tr><td>長さ（cm）</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr></table>
<p class="lead">気づいた こと：かげは どっちから どっちへ うごいた？ いちばん みじかかったのは 何時？</p></div>
<div class="pg">${hd('紙の 日時計（北緯 35度 用）')}
<p class="lead">東京・名古屋・大阪・広島 などの あたり（北緯 35度 くらい）で つかえます。① 下の 文字ばんと 三角を 切りとり、あつ紙に はります。② 三角の のりしろを おり、▲（35°の 角）を 文字ばんの まん中の 赤い点に 合わせて、12の 線の 上に 立てて はります。③ 平らで 日の あたる ところに おき、方位磁針で <b>12の 線を 北</b>に むけます。三角の かげが さす 数字が、だいたいの 時こくです。</p>
${dial}
<div style="display:flex;gap:6mm;align-items:center;margin-top:3mm">${gnomon}<div class="note" style="flex:1">日時計は「おひさまの 時こく」を しめすので、時計と 少し ずれます。東京では 20分ほど 早く、福岡では 20分ほど おそく 出ます（きせつでも 前後 15分ほど かわります）。ずれを しらべるのも 自由研究に なります。</div></div></div>
<div class="pg">${hd('方位カード（からだで たしかめよう）', false)}
<p class="lead">切って、へやの 北・東・南・西の かべに はります（方位磁針で たしかめて）。「北を むいて 立とう。朝の おひさまは どっち？ ゆびさして！」「こんどは 南を むいて。夕方の おひさまは 右？ 左？」のように、からだを まわしながら 答えます。</p>
<div class="cards">${[['北','きた','昼の かげが のびる'],['東','ひがし','朝の おひさまが のぼる'],['南','みなみ','昼の おひさまが 高い'],['西','にし','夕方の おひさまが しずむ']].map(([a,b,c])=>`<div class="card"><b style="${a==='北'?'color:#c62828':''}">${a}</b><small>${b}</small><em>${c}</em></div>`).join('')}</div>
<h2>からだで する 進め方（2人〜グループ・5分）</h2>
<ol><li>まず 4まいの カードを みんなで 声に 出して 読み、朝・昼・夕方の おひさまの 方位を 言います。</li>
<li>先生が「◯を むいて」と 言い、みんなで その カードの 方を むきます。</li>
<li>「朝の おひさまは？」で、右・左・前・うしろを ことばで 言ってから ゆびさします。</li>
<li>なれたら「かげは どっちに できる？」も 聞きます（おひさまの はんたいがわ）。</li>
<li>すわった ままでも できます（いすの 向きを かえる・頭の中で まわる）。</li></ol></div>
<div class="pg">${hd('おひさまと かげ　きろく用紙')}
<h2>アプリ・ワークの きろく（日を あけて 1日→3日→7日、4回 合格で 定着）</h2>
<table class="kt"><tr><th>モード・レベル</th><th>1回め（月/日）</th><th>2回め（1日あと）</th><th>3回め（3日あと）</th><th>4回め（7日あと）</th></tr>
${['かげは どっち？','なんじごろ？','くるっと 方位','あたまで 1日'].flatMap(t=>[1,2,3].map(l=>`<tr><td style="text-align:left">${t}　Lv${l}</td><td></td><td></td><td></td><td></td></tr>`)).join('')}</table>
<h2>外で 見つけた かげ</h2>
<table class="kt"><tr><th>月/日</th><th>時こく</th><th>どこで・何の かげ</th><th>かげの 向き</th><th>長い？ みじかい？</th></tr>
${[1,2,3,4].map(()=>`<tr><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</table></div>`;

(async()=>{
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [f, body] of [['ohisama_mondai.pdf', mondai], ['ohisama_kotae.pdf', kotae], ['ohisama_hidokei.pdf', hidokei]]){
    await p.setContent(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await p.pdf({path:path.join(OUT, f), format:'A4', printBackground:true, preferCSSPageSize:true});
    console.log('wrote', f);
  }
  await b.close();
})();
