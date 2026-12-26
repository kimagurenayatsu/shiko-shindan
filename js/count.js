'use strict';
// アクセス計測（GoatCounter / Cookieなし）。個人がわかる情報は送らない
// 送るのは、ページ名・来た元のサイト・Xなどの目印（ref、campaign）・診断を始めたか・最後まで終えたか、だけ（答えと結果は送らない）
const COUNT_URL = 'https://kimagurenayatsu.goatcounter.com/count';
const counted = new Set();
function sendCount(params) {
  try {
    if (location.hostname !== 'kimagurenayatsu.github.io' || navigator.webdriver) return;
    let off = false; // 作者の端末は数えない（AI道具箱の ?count=off で印を付ける）
    try { off = localStorage.getItem('skipgc') === 't'; } catch (e) { /* 読めないときは、ふつうに数える */ }
    if (off) return;
    const u = new URL(COUNT_URL);
    for (const [k, v] of Object.entries(params)) if (v) u.searchParams.set(k, v);
    u.searchParams.set('rnd', Math.random().toString(36).slice(2));
    const img = new Image(); img.referrerPolicy = 'no-referrer'; img.src = u.toString();
  } catch (e) { /* 計測できなくても、そのまま使えるようにする */ }
}
function countVisit() {
  const now = new URLSearchParams(location.search), tags = new URLSearchParams();
  for (const k of ['ref', 'campaign']) if (now.get(k)) tags.set(k, now.get(k));
  let from = '';
  try { const r = new URL(document.referrer); if (r.origin !== location.origin) from = r.origin + r.pathname; } catch (e) { /* 来た元なし */ }
  sendCount({ p: '/shiko-shindan', t: '思考の癖診断', r: from, q: tags.toString() ? '?' + tags : '' });
}
function countEvent(name, title) {
  if (counted.has(name)) return;
  counted.add(name); sendCount({ p: name, t: title, e: 'true' });
}
countVisit();
