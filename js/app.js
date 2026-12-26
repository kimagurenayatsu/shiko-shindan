'use strict';
const URL_PUBLIC = 'https://kimagurenayatsu.github.io/shiko-shindan/';
const app = document.getElementById('app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'neguse-1';
const fresh = () => ({ order: null, answers: [], tie: null, tieOrder: null });
let st = fresh(), locked = false, shareFile = null;
try { st = Object.assign(fresh(), JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) { /* 保存がなければ最初から */ }
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* 保存できなくても使える */ } };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const N = QUESTIONS.length;
const lines = s => s.replace('|', '<br>');

// ---------- 採点 ----------
function judge(answers, tie) {
  const c = Object.fromEntries(TYPE_ORDER.map(k => [k, 0]));
  answers.forEach((i, n) => { if (typeof QUESTIONS[n].a[i] === 'string') c[TYPE_ORDER[i]]++; });
  const max = Math.max(...Object.values(c)), tops = TYPE_ORDER.filter(k => c[k] === max);
  if (max <= 2) return { type: 'mix', subs: tops.length <= 3 ? tops : [] };
  if (tops.length > 1 && !tops.includes(tie)) return { tied: tops };
  const type = tops.length > 1 ? tie : tops[0];
  const rest = TYPE_ORDER.filter(k => k !== type), m2 = Math.max(...rest.map(k => c[k]));
  const subs = m2 >= 2 ? rest.filter(k => c[k] === m2) : [];
  return { type, subs: subs.length <= 2 ? subs : [] };
}
const done = () => st.answers.length === N && !judge(st.answers, st.tie).tied;

// ---------- 部品 ----------
const topBar = right => `<div class="top"><a href="#">思考の癖診断</a><span>${right}</span></div>`;
const wordItem = w => `<div><dt>${w}</dt><dd>${WORDS[w]}</dd></div>`;
const care = '<p class="fine">この診断は楽しみながら自分をふり返るためのもので、病気や性格を判定するものではありません。つらい気持ちが続く時は、一人で抱えず、身近な人や医療機関、相談窓口に話してみてください。</p>';
const links = `<nav class="links"><a href="#types">7つの型を見る</a><a href="#words">心理学用語の一覧</a></nav>`;
const typeBody = t => `<h3>いいところ</h3><p>${t.good}</p><h3>疲れやすい時</h3><p>${t.tired}</p>`;

function vStart() {
  const mid = st.answers.length > 0 && !done();
  return `<div class="cover"><h1>思考の<br>癖診断</h1><div class="crew">${['saki', 'fuka', 'tori'].map(k => headSvg(HAIR[k], MOUTH[k])).join('')}</div>
  <p class="lead">考え方にも、寝ぐせがあります。<br>ふだんの場面で最初に浮かぶことを選んで、自分の癖と、少し楽になるひと言を見つけます。</p>
  ${mid ? `<button class="btn" data-do="resume">続きから（${Math.min(st.answers.length + 1, N)}問目）</button><button class="btn sub" data-do="start">最初から始める</button>` : '<button class="btn" data-do="start">診断を始める</button>'}
  <p class="meta">10問、約3分。無料、登録なし。</p></div>
  <p class="hintline">一覧は、診断の後に見るのがおすすめです。</p>${links}
  <p class="fine">答えと結果は、どこにも送りません。使われた回数や、どのサイトから来たかだけを、個人がわからない形で数えています。</p>${care}`;
}
function vQuiz() {
  const n = st.answers.length < N && st.at == null ? st.answers.length : st.at ?? N;
  const isTie = n >= N;
  let title, opts, picked;
  if (isTie) {
    const { tied } = judge(st.answers, null);
    if (!st.tieOrder || st.tieOrder.slice().sort().join() !== tied.slice().sort().join()) { st.tieOrder = shuffle(tied); save(); }
    title = '最近の自分に、<br>いちばん近いのは？'; opts = st.tieOrder.map(k => [k, TYPES[k].tie]); picked = st.tie;
  } else {
    title = lines(QUESTIONS[n].q); opts = st.order[n].map(i => [i, QUESTIONS[n].a[i].none || QUESTIONS[n].a[i]]); picked = st.answers[n];
  }
  return `${topBar(isTie ? '最後の決め手' : `${n + 1} / ${N}`)}<div class="bar" aria-hidden="true"><i style="width:${Math.min(n + 1, N) * 10}%"></i></div>
  <div class="scene">${headSvg(GROW.slice(0, Math.min(n + 1, N)), MOUTH.saki)}<h1 tabindex="-1">${title}</h1></div>
  <p class="ask">${isTie ? '同じくらいの癖がありました' : '最初に浮かぶのは？'}</p>
  <div class="opts">${opts.map(([v, t]) => `<button class="o${picked === v ? ' on' : ''}" data-pick="${v}">${t}</button>`).join('')}</div>
  ${n > 0 ? '<button class="back" data-do="back">ひとつ戻る</button>' : ''}`;
}
function vResult() {
  const r = judge(st.answers, st.tie), t = TYPES[r.type];
  const subs = r.subs.map(k => TYPES[k].name).join('と、');
  return `${topBar('結果')}<section class="hero">${headSvg(HAIR[r.type], MOUTH[r.type], 'big')}<p>あなたの考えの寝ぐせは</p><h1 tabindex="-1">${t.name}</h1><p>${t.about}</p>
  ${subs ? `<p class="subs">${r.type === 'mix' ? '多めだったのは、' : '少しだけ、'}${subs}${r.type === 'mix' ? '' : 'も'}</p>` : ''}</section>
  <section class="card">${typeBody(t)}</section>
  <section class="card yellow"><div class="comb"><div><h2>寝ぐせをととのえるひと言</h2><strong>${t.word.split(/(?<=、)/).map(w => `<span>${w}</span>`).join('')}</strong></div>${headSvg(HAIR[r.type], MOUTH[r.type], 'small')}</div><p>${t.try}</p><button class="btn" data-do="comb">くしを通す</button></section>
  <section class="card">${t.habit.length ? `<h2>癖を知る言葉</h2><dl>${t.habit.map(wordItem).join('')}</dl>` : ''}<h2>楽になるヒント</h2><dl>${t.hint.map(wordItem).join('')}</dl></section>
  <h2 class="out">結果を伝える</h2><button class="btn" data-do="share">結果を共有する</button><button class="btn sub" data-do="image">画像を保存する</button>
  <h2 class="out">ほかの型も見る</h2><div class="six">${[...TYPE_ORDER, 'mix'].filter(k => k !== r.type).map(k => `<a href="#types" data-open="${k}">${headSvg(HAIR[k], MOUTH[k])}<span>${TYPES[k].name}</span></a>`).join('')}</div>
  <nav class="links"><a href="#words">心理学用語の一覧</a></nav><button class="back" data-do="start">もう一度診断する</button>${care}`;
}
let openType = null;
function vTypes() {
  const mine = done() ? judge(st.answers, st.tie).type : null;
  return `${topBar('7つの型')}<h1 class="page" tabindex="-1">7つの型</h1><p>押すと、くわしく見られます。どの型にも、いいところがあります。</p>
  ${[...TYPE_ORDER, 'mix'].map(k => { const t = TYPES[k]; return `<details class="card type" id="t-${k}"${openType === k ? ' open' : ''}><summary>${headSvg(HAIR[k], MOUTH[k])}<span><b>${t.name}</b>${mine === k ? '<em>あなたの型</em>' : ''}<small>${t.about}</small></span></summary>${typeBody(t)}<h3>ととのえるひと言</h3><p><mark>${t.word}</mark><br>${t.try}</p><h3>関係する心理学用語</h3><p>${[...t.habit, ...t.hint].join('、')}</p></details>`; }).join('')}
  ${foot('<a href="#words">心理学用語の一覧</a>')}`;
}
function vWords() {
  const g = (h, ws) => `<h2 class="out">${h}</h2><dl class="card words">${ws.map(w => `<div><dt>${w}</dt><dd>${WORDS[w]}</dd><dd class="tag">${[...TYPE_ORDER, 'mix'].filter(k => TYPES[k].habit.includes(w) || TYPES[k].hint.includes(w)).map(k => TYPES[k].name).join('、')}</dd></div>`).join('')}</dl>`;
  return `${topBar('用語一覧')}<h1 class="page" tabindex="-1">心理学用語の一覧</h1><p>結果に出てくる言葉を、短くまとめました。</p>${g('癖を知る言葉', HABIT_WORDS)}${g('楽になるヒント', HINT_WORDS)}
  <p class="fine">わかりやすさを優先した短い説明です。経済学や文学など、ほかの分野から広まった言葉も入っています。くわしい意味は、専門の本などで確かめてください。</p>${foot('<a href="#types">7つの型を見る</a>')}`;
}
const foot = other => `<nav class="links">${other}${done() ? '<a href="#result">自分の結果に戻る</a>' : '<a href="#">診断の最初の画面へ</a>'}</nav>`;

// ---------- 画面の切りかえ ----------
function render(focus = true) {
  let v = location.hash.slice(1);
  if (v === 'result' && !done()) v = '';
  if (v === 'q' && !st.order) v = '';
  app.className = v || 'start';
  app.innerHTML = ({ q: vQuiz, result: vResult, types: vTypes, words: vWords }[v] || vStart)();
  const t = v === 'types' && openType ? document.getElementById('t-' + openType) : null;
  openType = null;
  if (t) t.scrollIntoView(); else scrollTo(0, 0);
  if (focus && v) (t ? t.querySelector('summary') : app.querySelector('h1')).focus({ preventScroll: true });
  if (v === 'result') { shareFile = null; makeImage().then(f => { shareFile = f; }).catch(() => {}); }
}
const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
addEventListener('hashchange', () => { locked = false; render(); });

function pick(v) {
  if (locked) return;
  const n = st.at ?? st.answers.length;
  if (n >= N) st.tie = v; else { const i = Number(v); if (st.answers[n] !== i) st.tie = null; st.answers[n] = i; }
  const next = n + 1; st.at = next < N ? next : null;
  let end = false;
  if (next >= N) { if (judge(st.answers, st.tie).tied) st.at = N; else end = true; }
  save(); locked = true;
  setTimeout(() => {
    locked = false;
    if (location.hash !== '#q') return; // 待つ間に画面を移った時は、そのまま
    if (end) { countEvent('shiko-finish', '思考の癖診断：最後まで終えた'); history.replaceState(null, '', '#result'); render(); } else render();
  }, reduce ? 0 : 200);
}
function comb(btn) {
  const k = judge(st.answers, st.tie).type, from = HAIR[k], to = from.map(combed);
  const svg = app.querySelector('.head.small'), hair = svg.querySelector('.hair'), was = btn.dataset.on === '1';
  btn.dataset.on = was ? '' : '1'; btn.textContent = was ? 'くしを通す' : '寝ぐせに戻す';
  svg.querySelector('.mouth').setAttribute('d', was ? MOUTH[k] : MOUTH.maa);
  const t0 = performance.now(), run = ++comb.id;
  const step = now => { if (run !== comb.id) return; const p = reduce ? 1 : Math.min(1, Math.max(0, now - t0) / 500), e = 1 - (1 - p) ** 3; hair.setAttribute('d', hairPath(blend(from, to, was ? 1 - e : e))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
comb.id = 0;

// ---------- 共有 ----------
const shareText = () => { const t = TYPES[judge(st.answers, st.tie).type]; return `私の考えの寝ぐせは「${t.name}」でした。\nととのえるひと言：${t.word}\n#思考の癖診断\n${URL_PUBLIC}`; };
async function makeImage() {
  const k = judge(st.answers, st.tie).type, t = TYPES[k];
  await document.fonts.load('500 40px "Kiwi Maru Sub"', t.name + t.word);
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), ink = '#1D2B53', f = s => { x.font = `500 ${s}px "Kiwi Maru Sub", sans-serif`; };
  x.fillStyle = '#BFE0EE'; x.fillRect(0, 0, 1080, 1350);
  x.save(); x.translate(540, 470); x.scale(3.7, 3.7); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = ink;
  x.lineWidth = 5; x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill(); x.stroke();
  x.lineWidth = 8; x.stroke(new Path2D(hairPath(HAIR[k]))); x.lineWidth = 4; x.stroke(new Path2D(MOUTH[k]));
  x.fillStyle = ink; for (const ex of [-15, 15]) { x.beginPath(); x.arc(ex, -3, 4, 0, 7); x.fill(); } x.restore();
  x.fillStyle = ink; x.textAlign = 'center';
  f(42); x.fillText('私の考えの寝ぐせは', 540, 755); f(112); x.fillText(t.name, 540, 885); f(38); x.fillText(t.about, 540, 955);
  x.fillStyle = '#FFE24A'; x.beginPath(); x.moveTo(140, 1010); x.arcTo(1000, 1010, 1000, 1210, 50); x.arcTo(1000, 1210, 80, 1210, 50); x.arcTo(80, 1210, 80, 1010, 50); x.arcTo(80, 1010, 1000, 1010, 50); x.fill();
  x.fillStyle = ink; f(34); x.fillText('ととのえるひと言', 540, 1075); let s = 56; do f(s--); while (x.measureText(t.word).width > 840); x.fillText(t.word, 540, 1155);
  f(30); x.fillText('思考の癖診断　kimagurenayatsu.github.io/shiko-shindan', 540, 1285);
  const b = await new Promise(r => c.toBlob(r, 'image/png'));
  return new File([b], 'shiko-shindan.png', { type: 'image/png' });
}
const win = document.getElementById('picwin');
const getImage = async () => shareFile || (shareFile = await makeImage());
async function share() {
  const text = shareText();
  if (navigator.share) {
    let file = null;
    try { file = await getImage(); } catch (e) { /* 画像を作れない時は、文章だけ送る */ }
    const d = file && navigator.canShare?.({ files: [file] }) ? { text, files: [file] } : { text };
    try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  let copied = false;
  try { await navigator.clipboard.writeText(text); copied = true; } catch (e) { /* 下の案内で伝える */ }
  showImage(copied ? '共有の画面を開けなかったので、結果の文章をコピーしました。画像は長押しで保存できます。' : '共有の画面を開けませんでした。画像を長押しで保存して、送ってください。');
}
async function showImage(note) {
  const img = win.querySelector('img'), p = win.querySelector('p');
  p.textContent = typeof note === 'string' ? note : '画像を長押しすると保存できます。';
  img.removeAttribute('src');
  if (!win.open) win.showModal();
  try {
    const f = await getImage();
    img.src = await new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ng; r.readAsDataURL(f); });
  } catch (e) { p.textContent = '画像を作れませんでした。結果の画面のスクリーンショットをお使いください。'; }
}
win.addEventListener('click', e => { if (e.target === win || e.target.closest('[data-win=close]')) win.close(); else if (e.target.closest('[data-win=share]')) share(); });
addEventListener('hashchange', () => { if (win.open) win.close(); });
app.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) openType = o.dataset.open;
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.pick != null) { if (locked) return; app.querySelectorAll('.o').forEach(x => x.classList.toggle('on', x === b)); pick(b.dataset.pick); return; }
  ({ start() { st = fresh(); st.order = QUESTIONS.map(q => shuffle(q.a.map((_, i) => i))); save(); countEvent('shiko-start', '思考の癖診断：始めた'); go('q'); },
    resume() { go('q'); },
    back() { if (locked) return; st.at = Math.max(0, (st.at ?? st.answers.length) - 1); save(); render(); },
    comb() { comb(b); }, share() { share(); }, image() { showImage(); } })[b.dataset.do]?.();
});
render(false);
