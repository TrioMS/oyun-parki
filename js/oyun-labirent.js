'use strict';
// Labirent: her seferinde yeni labirent üretilir. Parmakla yol boyunca kaydır ya da ok tuşlarına bas.
(function () {
  const ZORLUK = [
    { ad: 'Kolay', c: 6, r: 4, renk: '#00b894', em: '🐣', yildiz: 1 },
    { ad: 'Orta', c: 9, r: 6, renk: '#fdcb6e', em: '🐥', yildiz: 2 },
    { ad: 'Zor', c: 13, r: 9, renk: '#e17055', em: '🦅', yildiz: 3 },
  ];
  const IKILI = [['🐭', '🧀'], ['🐰', '🥕'], ['🐶', '🦴'], ['🐝', '🌸'], ['🐵', '🍌'], ['🚗', '🏁'], ['🐧', '🐟']];
  const K = 10; // hücre boyu (SVG birimi)
  const YON = { K: [0, -1, 1, 4], D: [1, 0, 2, 8], G: [0, 1, 4, 1], B: [-1, 0, 8, 2] }; // dx, dy, bu bit, karşı bit
  let st;

  function baslat(el) {
    st = { el };
    menu();
    const tus = e => {
      const y = { ArrowUp: 'K', ArrowRight: 'D', ArrowDown: 'G', ArrowLeft: 'B' }[e.key];
      if (y && st.acik) { e.preventDefault(); adim(y); }
    };
    document.addEventListener('keydown', tus);
    return () => document.removeEventListener('keydown', tus);
  }

  function menu() {
    st.acik = null;
    st.el.innerHTML = `<div class="secim">
      <h2>Yolu bul!</h2>
      <div class="secim-izgara">${ZORLUK.map((z, i) => `
        <button class="kutucuk bas" style="--r:${z.renk}" data-i="${i}"><span class="em">${z.em}</span>${z.ad}</button>`).join('')}
      </div>
    </div>`;
    st.el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { Ses.tik(); st.z = ZORLUK[+b.dataset.i]; oyna(); });
  }

  // Derinlik öncelikli geri izleme: her hücreye tek yol, döngüsüz labirent
  function uret(c, r) {
    const acik = new Uint8Array(c * r);
    const gezildi = new Uint8Array(c * r);
    const yigin = [0];
    gezildi[0] = 1;
    while (yigin.length) {
      const h = yigin[yigin.length - 1], x = h % c, y = Math.floor(h / c);
      const komsu = Object.values(YON).filter(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        return nx >= 0 && ny >= 0 && nx < c && ny < r && !gezildi[ny * c + nx];
      });
      if (!komsu.length) { yigin.pop(); continue; }
      const [dx, dy, bit, karsi] = OP.sec(komsu);
      const n = (y + dy) * c + x + dx;
      acik[h] |= bit;
      acik[n] |= karsi;
      gezildi[n] = 1;
      yigin.push(n);
    }
    return acik;
  }

  function oyna() {
    const alan = st.el.getBoundingClientRect();
    let { c, r } = st.z;
    if (alan.height > alan.width) [c, r] = [r, c]; // dikey tablette labirent de dik
    st.c = c;
    st.r = r;
    st.acik = uret(c, r);
    st.yol = [0];
    [st.kahraman, st.hedef] = OP.sec(IKILI);

    let duvar = '';
    for (let y = 0; y < r; y++) {
      for (let x = 0; x < c; x++) {
        const a = st.acik[y * c + x], X = x * K, Y = y * K;
        if (!(a & 1)) duvar += `M${X} ${Y}h${K}`;
        if (!(a & 8)) duvar += `M${X} ${Y}v${K}`;
      }
    }
    duvar += `M${c * K} 0v${r * K}M0 ${r * K}h${c * K}`;

    st.el.innerHTML = `<div class="labirent">
      <div class="lab-alan">
        <svg viewBox="-1.5 -1.5 ${c * K + 3} ${r * K + 3}" preserveAspectRatio="xMidYMid meet">
          <rect x="0" y="0" width="${c * K}" height="${r * K}" rx="2" fill="#fff"/>
          <text x="${(c - 0.5) * K}" y="${(r - 0.5) * K}" class="lab-em">${st.hedef}</text>
          <polyline class="lab-iz" fill="none" stroke="#ffd32a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" points=""/>
          <path d="${duvar}" stroke="#6c5ce7" stroke-width="1.6" stroke-linecap="round" fill="none"/>
          <text class="lab-em lab-kahraman">${st.kahraman}</text>
        </svg>
      </div>
      <div class="lab-oklar">
        <button class="arac bas" data-y="B">⬅️</button>
        <div class="lab-orta"><button class="arac bas" data-y="K">⬆️</button><button class="arac bas" data-y="G">⬇️</button></div>
        <button class="arac bas" data-y="D">➡️</button>
        <button class="arac bas" id="lab-yeni" aria-label="Yeni labirent">🔄</button>
      </div>
    </div>`;
    st.svg = st.el.querySelector('svg');
    ciz();

    st.el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => adim(b.dataset.y));
    st.el.querySelector('#lab-yeni').onclick = () => { Ses.tik(); oyna(); };

    let surukle = null;
    st.svg.addEventListener('pointerdown', e => {
      e.preventDefault();
      surukle = e.pointerId;
      st.svg.setPointerCapture(e.pointerId);
      dokun(e);
    });
    st.svg.addEventListener('pointermove', e => {
      if (e.pointerId !== surukle) return;
      const olaylar = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      (olaylar.length ? olaylar : [e]).forEach(dokun);
    });
    const birak = e => { if (e.pointerId === surukle) surukle = null; };
    st.svg.addEventListener('pointerup', birak);
    st.svg.addEventListener('pointercancel', birak);
  }

  // Parmağın altındaki hücre, kahramanın bir komşusuysa ve arada duvar yoksa ilerle
  function dokun(e) {
    const m = st.svg.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const x = Math.floor(p.x / K), y = Math.floor(p.y / K);
    if (x < 0 || y < 0 || x >= st.c || y >= st.r) return;
    const h = st.yol[st.yol.length - 1], hx = h % st.c, hy = Math.floor(h / st.c);
    const yon = Object.keys(YON).find(k => YON[k][0] === x - hx && YON[k][1] === y - hy);
    if (yon) adim(yon, true);
  }

  function adim(yon, sessizDuvar) {
    if (!st.acik) return;
    const h = st.yol[st.yol.length - 1];
    const [dx, dy, bit] = YON[yon];
    if (!(st.acik[h] & bit)) { if (!sessizDuvar) Ses.yanlis(); return; }
    const n = h + dy * st.c + dx;
    // Geldiği yere dönerse iz geri sarılır
    if (st.yol.length > 1 && st.yol[st.yol.length - 2] === n) st.yol.pop();
    else st.yol.push(n);
    Ses.tik();
    ciz();
    if (n === st.c * st.r - 1) {
      st.acik = null;
      Ses.soyle(`${st.kahraman === '🚗' ? 'Bitiş çizgisi' : 'Buldun'}!`);
      setTimeout(() => OP.kutla('Yolu buldun! 🎉', st.z.yildiz, oyna), 400);
    }
  }

  function ciz() {
    const merkez = h => `${(h % st.c + 0.5) * K},${(Math.floor(h / st.c) + 0.5) * K}`;
    st.svg.querySelector('.lab-iz').setAttribute('points', st.yol.map(merkez).join(' '));
    const [x, y] = merkez(st.yol[st.yol.length - 1]).split(',');
    const k = st.svg.querySelector('.lab-kahraman');
    k.setAttribute('x', x);
    k.setAttribute('y', y);
  }

  OP.kaydet({ id: 'labirent', ad: 'Labirent', emoji: '🌀', renk: '#fdcb6e', baslat });
})();
