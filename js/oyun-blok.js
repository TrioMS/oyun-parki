'use strict';
// Bloklar: yandan görünüşlü tuğla yapı oyunu. Serbest yapım ya da örnek modele göre dizme.
// Parça: { tur, renk, x, y, w, h } — x,y sol-üst hücre; tahta SUT x SAT hücre.
(function () {
  const SUT = 16, SAT = 12, K = 10;
  const R = {
    kirmizi: '#e74c3c', mavi: '#3498db', sari: '#f1c40f', yesil: '#2ecc71', beyaz: '#ecf0f1',
    kahve: '#8e5a2b', gri: '#95a5a6', turuncu: '#ff8c1a', siyah: '#2d3436', pembe: '#fd79a8',
  };
  const RENKLER = Object.values(R);
  // Rengi sabit parçalar (rengi seçilmez, eşleştirmede renk karşılaştırılmaz)
  const SABIT = { teker: true, goz: true, cicek: true };
  const PARCALAR = [
    { tur: 'tugla', w: 1, h: 1 }, { tur: 'tugla', w: 2, h: 1 }, { tur: 'tugla', w: 3, h: 1 }, { tur: 'tugla', w: 4, h: 1 },
    { tur: 'cati-sol', w: 1, h: 1 }, { tur: 'cati-sag', w: 1, h: 1 }, { tur: 'pencere', w: 1, h: 1 },
    { tur: 'kapi', w: 1, h: 2 }, { tur: 'teker', w: 1, h: 1 }, { tur: 'goz', w: 1, h: 1 }, { tur: 'cicek', w: 1, h: 1 },
  ];

  // ---------- Örnek modeller (her karakter bir hücre) ----------
  const LEJ = {
    k: ['tugla', R.kirmizi], m: ['tugla', R.mavi], s: ['tugla', R.sari], y: ['tugla', R.yesil],
    b: ['tugla', R.beyaz], t: ['tugla', R.kahve], g: ['tugla', R.gri], o: ['tugla', R.turuncu],
    '<': ['cati-sol', R.kirmizi], '>': ['cati-sag', R.kirmizi], p: ['pencere', R.beyaz],
    D: ['kapi', R.kahve], w: ['teker', null], e: ['goz', null], f: ['cicek', null],
  };
  const MODELLER = [
    { ad: 'Ev', s: ['...<>...', '..<kk>..', '.<kkkk>.', '<kkkkkk>', 'ssssssss', 'spssssps', 'sssDssss', 'sssDssss'] },
    { ad: 'Araba', s: ['..mmmm..', '.mppppm.', 'mmmmmmmm', 'oommmmoo', '.w....w.'] },
    { ad: 'Robot', s: ['...k...', '.ggggg.', '.gegeg.', '.ggggg.', 'mmmmmmm', 'm.mmm.m', '..mmm..', '..m.m..', '.ss.ss.'] },
    { ad: 'Ağaç', s: ['..yyy..', '.yyfyy.', 'yyyyyyy', '.yfyyy.', '...t...', '...t...', '...t...'] },
    { ad: 'Kale', s: ['g.g.g.g', 'ggggggg', 'gpgggpg', 'ggggggg', 'gggDggg', 'gggDggg'] },
    { ad: 'Gemi', s: ['...k....', '..btb...', '.bbtbb..', '...t....', 'tttttttt', '.tpttpt.', '..tttt..'] },
  ];

  // Model satırlarını tahtanın alt-ortasına yerleşmiş hedef hücrelere çevir: "x,y" -> {tur, renk}
  function hedefHucreler(model) {
    const gen = Math.max(...model.s.map(r => r.length));
    const ox = Math.floor((SUT - gen) / 2), oy = SAT - model.s.length;
    const h = {};
    model.s.forEach((satir, y) => [...satir].forEach((c, x) => {
      if (LEJ[c]) h[`${x + ox},${y + oy}`] = { tur: LEJ[c][0], renk: LEJ[c][1] };
    }));
    return h;
  }

  // Hücrelerden güzel görünen parçalar: yan yana aynı renk tuğlalar 4'e kadar birleşir, kapı 2 boy
  function hucrelerdenParca(h) {
    const p = [], kullanildi = new Set();
    for (let y = 0; y < SAT; y++) {
      for (let x = 0; x < SUT; x++) {
        const a = `${x},${y}`, c = h[a];
        if (!c || kullanildi.has(a)) continue;
        if (c.tur === 'tugla') {
          let w = 1;
          while (w < 4 && h[`${x + w},${y}`] && h[`${x + w},${y}`].tur === 'tugla' && h[`${x + w},${y}`].renk === c.renk && !kullanildi.has(`${x + w},${y}`)) w++;
          for (let i = 0; i < w; i++) kullanildi.add(`${x + i},${y}`);
          p.push({ tur: 'tugla', renk: c.renk, x, y, w, h: 1 });
        } else if (c.tur === 'kapi') {
          kullanildi.add(a);
          kullanildi.add(`${x},${y + 1}`);
          p.push({ tur: 'kapi', renk: c.renk, x, y, w: 1, h: 2 });
        } else {
          kullanildi.add(a);
          p.push({ tur: c.tur, renk: c.renk, x, y, w: 1, h: 1 });
        }
      }
    }
    return p;
  }

  function hucreHaritasi(parcalar) {
    const h = {};
    for (const p of parcalar) {
      for (let i = 0; i < p.w; i++) for (let j = 0; j < p.h; j++) h[`${p.x + i},${p.y + j}`] = { tur: p.tur, renk: p.renk };
    }
    return h;
  }

  // ---------- Çizim ----------
  function koyu(hex) {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.round(v * 0.72).toString(16).padStart(2, '0');
    return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
  }

  function parcaSvg(p, ek = '') {
    const X = p.x * K, Y = p.y * K, W = p.w * K, H = p.h * K;
    const r = p.renk || R.gri, c = koyu(r);
    const civi = () => Array.from({ length: p.w }, (_, i) =>
      `<rect x="${X + i * K + 2.5}" y="${Y - 2.2}" width="5" height="2.6" rx="0.8" fill="${r}" stroke="${c}" stroke-width="0.5"/>`).join('');
    const govde = (yy = Y, hh = H) =>
      `<rect x="${X + 0.25}" y="${yy + 0.25}" width="${W - 0.5}" height="${hh - 0.5}" rx="1" fill="${r}" stroke="${c}" stroke-width="0.6"/>` +
      `<rect x="${X + 1.2}" y="${yy + 1.2}" width="${W - 2.4}" height="1.2" rx="0.6" fill="#fff" opacity=".35"/>`;
    let ic = '';
    switch (p.tur) {
      case 'tugla': ic = civi() + govde(); break;
      case 'cati-sol': ic = `<polygon points="${X},${Y + H} ${X + W},${Y + H} ${X + W},${Y}" fill="${r}" stroke="${c}" stroke-width="0.6" stroke-linejoin="round"/>`; break;
      case 'cati-sag': ic = `<polygon points="${X},${Y} ${X},${Y + H} ${X + W},${Y + H}" fill="${r}" stroke="${c}" stroke-width="0.6" stroke-linejoin="round"/>`; break;
      case 'pencere':
        ic = civi() + govde() + `<rect x="${X + 2}" y="${Y + 2}" width="6" height="6" fill="#aee3ff" stroke="${c}" stroke-width="0.5"/>` +
          `<path d="M${X + 5} ${Y + 2}v6M${X + 2} ${Y + 5}h6" stroke="${c}" stroke-width="0.5"/>`;
        break;
      case 'kapi':
        ic = civi() + govde() + `<path d="M${X + 2} ${Y + H - 0.5}V${Y + 5}a3 3 0 0 1 6 0V${Y + H - 0.5}" fill="${c}" opacity=".55"/>` +
          `<circle cx="${X + 6.5}" cy="${Y + 12}" r="0.8" fill="#f1c40f"/>`;
        break;
      case 'teker':
        ic = `<circle cx="${X + 5}" cy="${Y + 5}" r="4.7" fill="#2d3436"/><circle cx="${X + 5}" cy="${Y + 5}" r="2.1" fill="#b2bec3"/>`;
        break;
      case 'goz':
        ic = civi() + govde() + `<circle cx="${X + 5}" cy="${Y + 5}" r="3.3" fill="#fff" stroke="#636e72" stroke-width="0.4"/><circle cx="${X + 5.6}" cy="${Y + 5.4}" r="1.6" fill="#2d3436"/>`;
        break;
      case 'cicek':
        ic = `<path d="M${X + 5} ${Y + 10}V${Y + 5}" stroke="#27ae60" stroke-width="1"/>` +
          [0, 72, 144, 216, 288].map(a => `<circle cx="${(X + 5 + 2.2 * Math.cos(a * Math.PI / 180)).toFixed(2)}" cy="${(Y + 4 + 2.2 * Math.sin(a * Math.PI / 180)).toFixed(2)}" r="1.7" fill="#fd79a8"/>`).join('') +
          `<circle cx="${X + 5}" cy="${Y + 4}" r="1.3" fill="#f1c40f"/>`;
        break;
    }
    return `<g ${ek}>${ic}</g>`;
  }

  // Alttaki parça önce: üstteki parça alttakinin çivilerinin üstüne biner
  const sirala = parcalar => parcalar.slice().sort((a, b) => (b.y + b.h) - (a.y + a.h) || a.x - b.x);

  function kucukResim(parcalar) {
    let x0 = SUT, y0 = SAT, x1 = 0, y1 = 0;
    parcalar.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + p.w); y1 = Math.max(y1, p.y + p.h); });
    if (!parcalar.length) { x0 = 0; y0 = 0; x1 = SUT; y1 = SAT; }
    const pay = 1;
    return `<svg viewBox="${(x0 - pay) * K} ${(y0 - pay) * K} ${(x1 - x0 + 2 * pay) * K} ${(y1 - y0 + 2 * pay) * K}" preserveAspectRatio="xMidYMid meet">${sirala(parcalar).map(p => parcaSvg(p)).join('')}</svg>`;
  }

  // ---------- Oyun ----------
  let st;

  function baslat(el) {
    st = { el, golgeli: localStorage.getItem('op_blok_golge') !== '0' };
    menu();
    return () => { if (st.mod === 'serbest') taslakKaydet(); };
  }

  function menu() {
    st.mod = null;
    st.el.innerHTML = `<div class="secim">
      <h2>Ne yapalım?</h2>
      <div class="secim-izgara">
        <button class="kutucuk bas" style="--r:#e74c3c" data-mod="serbest"><span class="em">🎨</span>Serbest yap<small>Aklına geleni yap</small></button>
        <button class="kutucuk bas" style="--r:#3498db" data-mod="ornek"><span class="em">📋</span>Örneğe göre<small>Modeli kur</small></button>
        <button class="kutucuk bas" style="--r:#f39c12" data-mod="yapilarim"><span class="em">🏛️</span>Yapılarım<small>Kaydettiklerin</small></button>
      </div>
    </div>`;
    st.el.querySelector('[data-mod="serbest"]').onclick = () => { Ses.tik(); serbest(); };
    st.el.querySelector('[data-mod="ornek"]').onclick = () => { Ses.tik(); modelSec(); };
    st.el.querySelector('[data-mod="yapilarim"]').onclick = () => { Ses.tik(); yapilarim(); };
  }

  function modelSec() {
    st.el.innerHTML = `<div class="secim">
      <h2>Hangisini yapalım?</h2>
      <div class="segment">
        <button data-golge="1" class="${st.golgeli ? 'secili' : ''}">👻 Gölgeli</button>
        <button data-golge="0" class="${st.golgeli ? '' : 'secili'}">🔍 Gölgesiz</button>
      </div>
      <div class="resim-izgara">${MODELLER.map((m, i) =>
        `<button class="resim-sec bas" data-m="${i}"><div class="blok-onizleme">${kucukResim(hucrelerdenParca(hedefHucreler(m)))}</div><span>${m.ad}</span></button>`).join('')}</div>
    </div>`;
    st.el.querySelectorAll('[data-golge]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.golgeli = b.dataset.golge === '1';
      localStorage.setItem('op_blok_golge', st.golgeli ? '1' : '0');
      st.el.querySelectorAll('[data-golge]').forEach(x => x.classList.toggle('secili', x === b));
    });
    st.el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { Ses.tik(); ornek(MODELLER[+b.dataset.m]); });
  }

  function serbest(parcalar) {
    st.mod = 'serbest';
    st.hedef = null;
    if (!parcalar) {
      try { parcalar = JSON.parse(localStorage.getItem('op_blok_taslak') || '[]'); } catch (e) { parcalar = []; }
    }
    st.degisti = false;
    kur(parcalar);
  }

  function ornek(model) {
    st.mod = 'ornek';
    st.model = model;
    st.hedef = hedefHucreler(model);
    st.bitti = false;
    kur([]);
  }

  function kur(parcalar) {
    st.parcalar = parcalar;
    st.geri = [];
    st.secim = st.secim || { i: 1, renk: R.kirmizi };
    st.silgi = false;
    const ornekMi = st.mod === 'ornek';

    st.el.innerHTML = `<div class="blok">
      <div class="blok-ust">
        <button class="arac" id="b-silgi" aria-label="Sil">🧽</button>
        <button class="arac" id="b-geri" aria-label="Geri al">↩️</button>
        <button class="arac" id="b-temizle" aria-label="Temizle">🗑️</button>
        ${ornekMi
          ? `<span class="rozet">🧱 <b id="b-ilerleme">0</b> / ${Object.keys(st.hedef).length}</span>
             <div class="blok-model" aria-label="Model">${kucukResim(hucrelerdenParca(st.hedef))}</div>`
          : `<button class="arac" id="b-kaydet" aria-label="Kaydet">💾</button>`}
      </div>
      <div class="blok-tahta-alan">
        <svg class="blok-tahta" viewBox="-2 -4 ${SUT * K + 4} ${SAT * K + 10}" preserveAspectRatio="xMidYMid meet">
          <rect x="0" y="0" width="${SUT * K}" height="${SAT * K}" rx="2" fill="#fff" opacity=".55"/>
          <g class="noktalar">${Array.from({ length: (SUT + 1) * (SAT + 1) }, (_, i) =>
            `<circle cx="${(i % (SUT + 1)) * K}" cy="${Math.floor(i / (SUT + 1)) * K}" r="0.5"/>`).join('')}</g>
          <rect x="-2" y="${SAT * K}" width="${SUT * K + 4}" height="5" rx="1.5" fill="#27ae60"/>
          <g class="b-golge"></g><g class="b-parcalar"></g><g class="b-hayalet"></g>
        </svg>
      </div>
      <div class="blok-parcalar">${PARCALAR.map((p, i) =>
        `<button class="blok-parca ${i === st.secim.i ? 'secili' : ''}" data-i="${i}">${parcaDugme(p, st.secim.renk)}</button>`).join('')}</div>
      <div class="renkler">${RENKLER.map(r =>
        `<button class="renk ${r === st.secim.renk ? 'secili' : ''}" data-renk="${r}" style="--c:${r}"></button>`).join('')}</div>
    </div>`;

    st.svg = st.el.querySelector('.blok-tahta');
    if (ornekMi && st.golgeli) golgeCiz();
    ciz();

    st.el.querySelector('#b-silgi').onclick = () => {
      Ses.tik();
      st.silgi = !st.silgi;
      st.el.querySelector('#b-silgi').classList.toggle('secili', st.silgi);
    };
    st.el.querySelector('#b-geri').onclick = () => {
      const onceki = st.geri.pop();
      if (!onceki) return Ses.yanlis();
      Ses.tik();
      st.parcalar = onceki;
      degisti();
    };
    st.el.querySelector('#b-temizle').onclick = () => {
      if (!st.parcalar.length) return;
      Ses.tik();
      st.geri.push(st.parcalar);
      st.parcalar = [];
      degisti();
    };
    const kaydetBtn = st.el.querySelector('#b-kaydet');
    if (kaydetBtn) kaydetBtn.onclick = kaydet;

    st.el.querySelectorAll('.blok-parca').forEach(b => b.addEventListener('pointerdown', e => paletBas(e, b)));
    st.el.querySelectorAll('[data-renk]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.secim.renk = b.dataset.renk;
      st.el.querySelectorAll('[data-renk]').forEach(x => x.classList.toggle('secili', x === b));
      st.el.querySelectorAll('.blok-parca').forEach(x => { x.innerHTML = parcaDugme(PARCALAR[+x.dataset.i], st.secim.renk); });
    });

    // Tahtada: bas, kaydırarak yerini ayarla, bırakınca yerleşir
    st.svg.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (st.silgi) return sil(e);
      try { st.svg.setPointerCapture(e.pointerId); } catch (h) { /* bazı tarayıcılar reddeder */ }
      st.surukle = { id: e.pointerId };
      hayalet(e);
    });
    st.svg.addEventListener('pointermove', e => { if (st.surukle && e.pointerId === st.surukle.id) hayalet(e); });
    st.svg.addEventListener('pointerup', e => { if (st.surukle && e.pointerId === st.surukle.id) birak(e); });
    st.svg.addEventListener('pointercancel', () => { st.surukle = null; hayaletTemizle(); });
  }

  function parcaDugme(p, renk) {
    const ornekP = { ...p, x: 0, y: 0, renk: SABIT[p.tur] ? null : renk };
    return `<svg viewBox="-1 -3.5 ${p.w * K + 2} ${p.h * K + 5}">${parcaSvg(ornekP)}</svg>`;
  }

  // Paletten tahtaya sürükleme (ya da sadece seçme)
  function paletBas(e, b) {
    e.preventDefault();
    st.secim.i = +b.dataset.i;
    st.silgi = false;
    st.el.querySelector('#b-silgi').classList.remove('secili');
    st.el.querySelectorAll('.blok-parca').forEach(x => x.classList.toggle('secili', x === b));
    Ses.tik();
    try { b.setPointerCapture(e.pointerId); } catch (h) { /* bazı tarayıcılar reddeder */ }
    st.surukle = { id: e.pointerId };
    b.onpointermove = ev => { if (ev.pointerId === st.surukle?.id) hayalet(ev); };
    b.onpointerup = b.onpointercancel = ev => {
      b.onpointermove = b.onpointerup = b.onpointercancel = null;
      if (ev.type === 'pointerup' && st.surukle && hucre(ev)) birak(ev);
      else { st.surukle = null; hayaletTemizle(); }
    };
  }

  function hucre(e) {
    const m = st.svg.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const x = Math.floor(p.x / K), y = Math.floor(p.y / K);
    if (x < 0 || y < 0 || x >= SUT || y >= SAT) return null;
    return { x, y };
  }

  // Dokunulan hücre parçanın sol-alt hücresi olur; taşarsa içeri kaydırılır
  function aday(e) {
    const h = hucre(e);
    if (!h) return null;
    const t = PARCALAR[st.secim.i];
    const x = Math.min(h.x, SUT - t.w), y = Math.max(0, h.y - (t.h - 1));
    const p = { tur: t.tur, w: t.w, h: t.h, x, y, renk: SABIT[t.tur] ? null : st.secim.renk };
    const dolu = hucreHaritasi(st.parcalar);
    let bos = true;
    for (let i = 0; i < p.w; i++) for (let j = 0; j < p.h; j++) if (dolu[`${p.x + i},${p.y + j}`]) bos = false;
    return { p, bos };
  }

  function hayalet(e) {
    const a = aday(e);
    const g = st.svg.querySelector('.b-hayalet');
    if (!a) { g.innerHTML = ''; return; }
    g.innerHTML = parcaSvg(a.p, `opacity="${a.bos ? 0.6 : 0.3}"`) +
      (a.bos ? '' : `<rect x="${a.p.x * K}" y="${a.p.y * K}" width="${a.p.w * K}" height="${a.p.h * K}" fill="#d63031" opacity=".35"/>`);
  }

  function hayaletTemizle() { st.svg.querySelector('.b-hayalet').innerHTML = ''; }

  function birak(e) {
    st.surukle = null;
    const a = aday(e);
    hayaletTemizle();
    if (!a) return;
    if (!a.bos) return Ses.yanlis();
    st.geri.push(st.parcalar);
    if (st.geri.length > 40) st.geri.shift();
    st.parcalar = [...st.parcalar, a.p];
    Ses.nota(OP.sec([523, 587, 659, 784]), 0.25);
    degisti();
  }

  function sil(e) {
    const h = hucre(e);
    if (!h) return;
    const p = st.parcalar.find(q => h.x >= q.x && h.x < q.x + q.w && h.y >= q.y && h.y < q.y + q.h);
    if (!p) return;
    st.geri.push(st.parcalar);
    st.parcalar = st.parcalar.filter(q => q !== p);
    Ses.tik();
    degisti();
  }

  function degisti() {
    st.degisti = true;
    ciz();
    if (st.mod === 'serbest') taslakKaydet();
    if (st.mod === 'ornek') kontrol();
  }

  function ciz() {
    st.svg.querySelector('.b-parcalar').innerHTML = sirala(st.parcalar).map(p => parcaSvg(p)).join('');
  }

  // Gölgeli modda modelin hücreleri silik ve kesik çizgili görünür
  function golgeCiz() {
    st.svg.querySelector('.b-golge').innerHTML = Object.entries(st.hedef).map(([a, c]) => {
      const [x, y] = a.split(',').map(Number);
      const p = { tur: c.tur === 'kapi' ? 'tugla' : c.tur, renk: c.renk, x, y, w: 1, h: 1 };
      return parcaSvg(p, 'opacity=".28"') +
        `<rect x="${x * K + 0.4}" y="${y * K + 0.4}" width="${K - 0.8}" height="${K - 0.8}" fill="none" stroke="#636e72" stroke-width="0.4" stroke-dasharray="1.5 1.2"/>`;
    }).join('');
  }

  function kontrol() {
    if (st.bitti) return;
    const dolu = hucreHaritasi(st.parcalar);
    const hedefler = Object.entries(st.hedef);
    const dogru = hedefler.filter(([a, c]) => {
      const d = dolu[a];
      return d && d.tur === c.tur && (SABIT[c.tur] || d.renk === c.renk);
    }).length;
    st.el.querySelector('#b-ilerleme').textContent = dogru;
    if (dogru === hedefler.length && Object.keys(dolu).length === hedefler.length) {
      st.bitti = true;
      setTimeout(() => OP.kutla(`${st.model.ad} hazır! 🧱`, st.golgeli ? 2 : 3, modelSec), 400);
    }
  }

  // ---------- Kayıt ----------
  function taslakKaydet() {
    try { localStorage.setItem('op_blok_taslak', JSON.stringify(st.parcalar)); } catch (e) { /* yer yok */ }
  }

  function kayitlar() {
    try { return JSON.parse(localStorage.getItem('op_bloklar') || '[]'); } catch (e) { return []; }
  }

  function kaydet() {
    if (!st.parcalar.length) return Ses.yanlis();
    const liste = kayitlar();
    liste.push(st.parcalar);
    while (liste.length > 12) liste.shift();
    try { localStorage.setItem('op_bloklar', JSON.stringify(liste)); } catch (e) { return Ses.yanlis(); }
    if (st.degisti) {
      st.degisti = false;
      OP.kutla('Yapın kaydedildi! 🏛️', 1);
    } else {
      Ses.dogru();
    }
  }

  function yapilarim() {
    const liste = kayitlar();
    st.el.innerHTML = `<div class="secim">
      <h2>Yapılarım</h2>
      ${liste.length
        ? `<div class="resim-izgara">${liste.map((p, i) =>
          `<div class="resim-sec galeri-ogesi"><button class="blok-onizleme bas" data-y="${i}">${kucukResim(p)}</button><button class="sil" data-sil="${i}">🗑️</button></div>`).reverse().join('')}</div>`
        : '<p class="bos beyaz-yazi">Henüz kayıtlı yapın yok. Serbest yap ve 💾 ile kaydet!</p>'}
    </div>`;
    st.el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { Ses.tik(); serbest(JSON.parse(JSON.stringify(liste[+b.dataset.y]))); });
    st.el.querySelectorAll('[data-sil]').forEach(b => b.onclick = () => {
      if (!confirm('Bu yapı silinsin mi?')) return;
      const l = kayitlar();
      l.splice(+b.dataset.sil, 1);
      localStorage.setItem('op_bloklar', JSON.stringify(l));
      yapilarim();
    });
  }

  OP.kaydet({ id: 'blok', ad: 'Bloklar', emoji: '🧱', renk: '#eb3b5a', baslat });
})();
