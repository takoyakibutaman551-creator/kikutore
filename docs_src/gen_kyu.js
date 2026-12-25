// 漢字 級チャレンジ の 級別プリント（kyu10〜kyu5 の _mondai / _kotae）を つくる
// 出題分野は 日本漢字能力検定の「級別の 主な 出題内容」に そろえる（アプリの KK_FIELDS と 同じ）。問題は アプリの しくみ（KK_DEV）で 作る
// つかい方：リポジトリで `python3 -m http.server 8765` を うごかして → node docs_src/gen_kyu.js <リポジトリの パス> [出力先]（Playwright が 必要）
const path = require('path'), {chromium} = require('playwright');
const REPO = process.argv[2] || '.', OUT = process.argv[3] || REPO, URL = process.env.KK_URL || 'http://localhost:8765/index.html';

// 級ごとの 大問：[分野, 見出し, 問題の しゅるい, 問題数]
const PLAN = {
  10:[['yomi','読み','yomi',15],['jun','筆順・画数','jun,kaku',10],['kaki','書取','kaki',15]],
  9:[['yomi','読み','yomi',15],['jun','筆順・画数','jun,kaku',10],['kaki','書取','kaki',15]],
  8:[['yomi','読み','yomi',10],['jun','筆順・画数','jun,kaku',6],['bu','部首・部首名','bu,bumei',5],['oku','送りがな','oku',5],['tai','対義語','tai',5],['onaji','同じ漢字の 読み','onaji',5],['kaki','書取','kaki',10]],
  7:[['yomi','読み','yomi',10],['jun','筆順・画数','jun,kaku',6],['bu','部首・部首名','bu,bumei',5],['oku','送りがな','oku',5],['tai','対義語','tai',5],['doon','同音異字','doon',5],['san','三字熟語','san',5],['kaki','書取','kaki',10]],
  6:[['yomi','読み','yomi',10],['jun','筆順・画数','jun,kaku',4],['bu','部首・部首名','bu,bumei',4],['oku','送りがな','oku',4],['tai','対義語・類義語','tai,rui',6],['doon','同音・同訓異字','doon,dokun',6],['san','三字熟語','san',4],['kosei','熟語の 構成','kosei',5],['kaki','書取','kaki',10]],
  5:[['yomi','読み','yomi',10],['jun','筆順・画数','jun,kaku',4],['bu','部首・部首名','bu,bumei',4],['oku','送りがな','oku',4],['tai','対義語・類義語','tai,rui',6],['doon','同音・同訓異字','doon,dokun',6],['kosei','熟語の 構成','kosei',5],['goji','誤字訂正','goji',4],['yoji','四字熟語','yoji',5],['kaki','書取','kaki',10]],
};
const LEAD = {
  yomi:'線の ところの 読みを ひらがなで 書こう', jun:'赤い 線は 何画め？ この 字は 何画？ 数字で 書こう',
  bu:'部首は どれ？ 部首の 名前は どれ？ ア・イ・ウに ○を つけよう', oku:'上の 読みに なるように、送りがなを 書こう',
  tai:'□に 漢字を 書いて、上の ことばと 反対の 意味（⇔）や にた 意味（＝）の ことばに しよう', onaji:'線の 漢字の 読みを ひらがなで 書こう（同じ 字でも 読みが ちがうよ）',
  doon:'〔 〕の 読みに 合う 漢字を 書こう', san:'□に 漢字を 書いて、3字の ことばに しよう', kosei:'2字の ことばの くみたては 下の ア〜オの どれ？ 記号を 書こう',
  goji:'まちがって 使われて いる 漢字が 1字 あるよ。上に まちがった 字、下に 正しい 字を 書こう', yoji:'□に 漢字を 書いて、4字の ことばに しよう', kaki:'□に 漢字を 書こう（小さな 字は 読み）',
};
const KYU_GR = {10:1, 9:2, 8:3, 7:4, 6:5, 5:6};
const NUM = ['一','二','三','四','五','六','七','八','九','十','十一','十二'];

const css = `@page{size:A4;margin:11mm 11mm 14mm}*{box-sizing:border-box}
body{font-family:"Noto Sans CJK JP",sans-serif;color:#3c3236;margin:0;font-size:11px}
.serif,.w,.big,.sent,.ch b{font-family:"Noto Serif CJK JP",serif}
.hd{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #3c3236;padding-bottom:3px;margin-bottom:4px}
.hd h1{font-size:17px;margin:0;font-weight:800}.hd h1 em{font-style:normal;color:#e53935;margin-left:8px}.hd .nm{font-size:11px}.hd .nm span{display:inline-block;width:44mm;border-bottom:1px solid #333;margin-left:4px}
.rv{font-size:10px;margin:2px 0 6px;display:flex;gap:6px;align-items:center}.rv span{border:1px solid #bbb;border-radius:4px;padding:1px 8px}.rv .p{margin-left:auto;color:#777}
.sec{margin-top:6px}.sec h2,.legend{break-after:avoid}.sec h2{background:#fde7ef;border-radius:5px;font-size:13px;margin:0 0 4px;padding:3px 8px}.sec h2 small{font-weight:400;font-size:10px;margin-left:8px}
.grid{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}
.c{grid-column:span 2;border:1.2px solid #f1c4d4;border-radius:7px;padding:3px 4px 5px;position:relative;break-inside:avoid;min-height:27mm;display:flex;flex-direction:column;align-items:center;justify-content:center}
.c.wide{grid-column:span 5;min-height:21mm}.c.full{grid-column:span 10}
.c .no{position:absolute;left:4px;top:2px;font-size:9px;font-weight:800;color:#c2185b}
.w{font-size:25px;line-height:1.25;margin-top:6px}.w u{text-decoration:none;border-bottom:1.6px solid #3c3236}
.ln{width:85%;border-bottom:1px solid #777;height:17px;margin-top:5px;text-align:center;color:#e53935;font-weight:800;font-size:13px}
.ln2{display:flex;gap:6px;width:92%}.ln2 .ln{flex:1}
.k .ln{border-bottom-color:#ddd}
.bx{display:inline-block;width:26px;height:28px;border:1.6px solid #3c3236;vertical-align:-5px;margin:0 1px;position:relative;text-align:center;line-height:25px;color:#e53935;font-size:22px}
.bx i{position:absolute;left:50%;transform:translateX(-50%);top:-14px;font-style:normal;font-size:9px;color:#1f6fb2;white-space:nowrap;line-height:1;font-family:"Noto Sans CJK JP",sans-serif}
.rd{font-size:9.5px;color:#1f6fb2;margin-top:3px}
.svg{width:19mm;height:19mm;margin-top:7px}.svg svg{width:100%;height:100%}
.q{font-size:9px;color:#555;margin-top:7px}
.big{font-size:28px;line-height:1.1;margin-top:5px}
.chs{display:flex;gap:4px;margin-top:3px}.ch{display:flex;flex-direction:column;align-items:center;font-size:8px;color:#777}.ch b{font-size:16px;color:#3c3236;font-weight:400;border:1px solid #ccc;border-radius:4px;min-width:22px;text-align:center;padding:0 2px}
.ch.sm b{white-space:nowrap;font-size:8.5px;font-family:"Noto Sans CJK JP",sans-serif;padding:2px 3px}.ch.ok b{border:2px solid #e53935;border-radius:50%;color:#e53935}
.sent{font-size:16px;line-height:2.2;margin-top:6px;text-align:center}
.pair{font-size:22px;margin-top:8px}.pair i{font-style:normal;color:#999;margin:0 5px;font-size:15px}
.gj{display:flex;gap:16px;font-size:11px;margin-top:3px}.gj .bx{width:26px}
.legend{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;font-size:10px;margin-bottom:4px}.legend div{border:1px dashed #c2185b;border-radius:5px;padding:2px 4px}.legend b{color:#c2185b}
.svg .kjgrid rect{fill:#fff;stroke:#e5a0b8;stroke-width:1}.svg .kjgrid line{stroke:#f3c9d7;stroke-width:.7;stroke-dasharray:2 2}
.svg .kjp path{fill:none;stroke:#3c2832;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.svg .kjp path.gray{stroke:#c8c0c4}.svg .kjp path.red{stroke:#e53935;stroke-width:5}
.svg .kjnum text{font-size:8px;fill:#e53935;font-weight:700;text-anchor:middle}
.score{margin-top:8px;border:1.5px solid #3c3236;border-radius:6px;padding:5px 10px;display:flex;justify-content:space-between;font-size:11px;break-inside:avoid}`;

(async()=>{
  const b = await chromium.launch(), p = await b.newPage(), errs = [];
  p.on('pageerror', e=>errs.push(e.message));
  await p.goto(URL); await p.waitForFunction(()=>window.KK_DEV);
  for (const kyu of [10,9,8,7,6,5]){
    const res = await p.evaluate(async ({kyu, gr, plan, LEAD, NUM})=>{
      const D = window.KK_DEV, data = await D.kkLoadAll(gr), ctx = D.kkCtx(gr, data, D.B);
      let seed = 20261225 + kyu*7919; D.setRnd(()=>{ seed = (seed*1103515245 + 12345) % 2147483648; return seed/2147483648; });
      const kana = ['ア','イ','ウ','エ','オ'];
      const svg = (q, num)=>{ const box = document.createElement('div'); document.body.appendChild(box);
        box.innerHTML = D.kjSVG(q.e, q.t==='jun' && !num ? {cls:i=>i===q.m-1?'red':'gray'} : {num:!!num}); const s = box.querySelector('svg');
        if (num) D.kjNumbers(s, q.e); const h = s.outerHTML; box.remove(); return h; };
      const wordU = (w, i)=>[...w].map((c,j)=>j===i?`<u>${c}</u>`:c).join('');
      const boxW = (w, i, K, rb)=>[...w].map((c,j)=>j===i?`<span class="bx">${rb!=null?`<i>${rb}</i>`:''}${K?c:''}</span>`:c).join('');
      const three = q=>{ let ch = q.ch.slice(); const i = ch.indexOf(q.a); if (ch.length>3){ const rest = ch.filter(x=>x!==q.a).slice(0,2); ch = [q.a, ...rest]; ch.sort((x,y)=>q.ch.indexOf(x)-q.ch.indexOf(y)); } return ch; };
      function card(q, n, K){
        const no = `<span class="no">${n}</span>`, A = x=>K?x:'';
        switch(q.t){
          case 'yomi': return `<div class="c">${no}<div class="w">${wordU(q.w, q.i)}</div><div class="ln">${A(q.a)}</div></div>`;
          case 'kaki': return `<div class="c">${no}<div class="w">${boxW(q.w, q.i, K, q.ruby)}</div></div>`;
          case 'jun': return `<div class="c">${no}<div class="q">赤い 線は 何画め？</div><div class="svg">${svg(q, K)}</div><div class="ln">${A(q.a+'画め')}</div></div>`;
          case 'kaku': return `<div class="c">${no}<div class="q">何画？</div><div class="svg">${svg(q, K)}</div><div class="ln">${A(q.a+'画')}</div></div>`;
          case 'bu': return `<div class="c">${no}<div class="big">${q.k}</div><div class="chs">${three(q).map((c,i)=>`<div class="ch ${K&&c===q.a?'ok':''}">${kana[i]}<b>${c}</b></div>`).join('')}</div></div>`;
          case 'bumei': return `<div class="c">${no}<div class="big">${q.k}</div><div class="q" style="margin-top:2px">部首「${q.r}」の 名前</div><div class="chs">${three(q).map((c,i)=>`<div class="ch sm ${K&&c===q.a?'ok':''}">${kana[i]}<b>${c}</b></div>`).join('')}</div></div>`;
          case 'oku': return `<div class="c">${no}<div class="rd">${q.r}</div><div class="w">${q.k}<span style="display:inline-block;min-width:42px;border-bottom:1px solid #777;color:#e53935;font-size:20px">${A(q.o)}</span></div></div>`;
          case 'tai': case 'rui': return `<div class="c wide">${no}<div class="pair serif">${q.A}<i>${q.t==='tai'?'⇔':'＝'}</i>${boxW(q.w, q.i, K, null)}</div><div class="rd">（${q.read}）</div></div>`;
          case 'onaji': return `<div class="c wide">${no}<div class="pair serif">${wordU(q.A.w, q.A.i)}<i>・</i>${wordU(q.B.w, q.B.i)}</div><div class="ln2"><div class="ln">${A(q.A.a)}</div><div class="ln">${A(q.B.a)}</div></div></div>`;
          case 'doon': case 'dokun': return `<div class="c wide">${no}<div class="sent">${q.s.replace('〔〕', `<span class="bx"><i>${q.r}</i>${A(q.a)}</span>`)}</div></div>`;
          case 'san': case 'yoji': return `<div class="c">${no}<div class="w">${boxW(q.w, q.i, K, null)}</div><div class="rd">（${q.read}）</div></div>`;
          case 'kosei': return `<div class="c">${no}<div class="w">${q.w}</div><div class="ln" style="width:40%">${A(kana['aiueo'.indexOf(q.a)])}</div></div>`;
          case 'goji': return `<div class="c wide">${no}<div class="sent" style="font-size:14px;line-height:1.8">${K?q.s.replace(q.bad, `<span style="border-bottom:2px solid #e53935">${q.bad}</span>`):q.s}</div><div class="gj"><span>まちがい <span class="bx">${A(q.bad)}</span></span><span>→ 正しい <span class="bx">${A(q.good)}</span></span></div></div>`;
        }
        return '';
      }
      const secs = []; let total = 0;
      plan.forEach(([f, title, types, n])=>{ const qs = D.kkSet(ctx, types.split(','), n); if (types==='jun,kaku' || types==='bu,bumei' || types==='tai,rui' || types==='doon,dokun') qs.sort((x,y)=>types.split(',').indexOf(x.t)-types.split(',').indexOf(y.t)); secs.push({f, title, qs}); total += qs.length; });
      const html = K=>{ let n = 0;
        return secs.map((S, si)=>{
          const legend = S.f==='kosei' ? `<div class="legend">${['a','i','u','e','o'].map((c,i)=>`<div><b>${kana[i]}</b> ${D.KK_KOSEI_LAB[c]}<br>（${D.KK_KOSEI_EX[c]}）</div>`).join('')}</div>` : '';
          const lead = S.f==='tai' && S.title==='対義語' ? '□に 漢字を 書いて、上の ことばと 反対の 意味の ことばに しよう' : LEAD[S.f];
          return `<div class="sec"><h2>${NUM[si]}　${S.title}<small>${lead}</small></h2>${legend}<div class="grid">${S.qs.map(q=>card(q, ++n, K)).join('')}</div></div>`; }).join(''); };
      return {mondai:html(false), kotae:html(true), total, counts:secs.map(S=>S.title+S.qs.length+':'+S.qs.map(q=>q.t).join(''))};
    }, {kyu, gr:KYU_GR[kyu], plan:PLAN[kyu], LEAD, NUM});
    const pass = Math.ceil(res.total*0.8);
    const head = K=>`<div class="hd"><h1>漢字 れんしゅう　${kyu}級（${KYU_GR[kyu]}年の 漢字）${K?'<em>こたえ</em>':''}</h1>${K?'':'<div class="nm">なまえ<span></span></div>'}</div>
      <div class="rv">${K?'<span style="border:none;padding:0">こたえは 赤。筆順は 番号つきの お手本です。</span>':'くりかえし：<span>きょう　/</span><span>1日後　/</span><span>3日後　/</span><span>7日後　/</span>'}<span class="p">${res.total}問・8わり（${pass}問）で 合格の 目安。まちがえた 字は もう一度 練習しよう</span></div>`;
    const tail = K=>K?'':`<div class="score"><b>せいかい（　　　）／ ${res.total}問</b><b>合格の 目安：${pass}問</b><b>にがての 字：　　　　　　　　　　</b></div>`;
    const foot = `<div style="font-size:7px;color:#999;width:100%;padding:0 11mm;display:flex;justify-content:space-between;font-family:'Noto Sans CJK JP'"><span>練習用です（出題分野は 漢字検定の 級別の 出題内容に あわせて いますが、検定の 公式問題では ありません）。読み・用例：常用漢字表　筆順・部首：KanjiVG（CC BY-SA 3.0）</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
    for (const K of [false, true]){
      const q = await b.newPage();
      await q.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body class="${K?'k':''}">${head(K)}${K?res.kotae:res.mondai}${tail(K)}</body></html>`, {waitUntil:'load'});
      await q.pdf({path:path.join(OUT, `kyu${kyu}_${K?'kotae':'mondai'}.pdf`), format:'A4', printBackground:true, displayHeaderFooter:true, headerTemplate:'<div></div>', footerTemplate:foot, margin:{top:'11mm', bottom:'14mm', left:'11mm', right:'11mm'}});
      await q.close();
    }
    console.log(kyu, res.total, res.counts.join(' | '));
  }
  if (errs.length) console.log('ERR', errs);
  await b.close();
})();
