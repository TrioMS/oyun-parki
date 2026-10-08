'use strict';
// Çizim: kalem, boya kovası, damga, silgi, boyama sayfaları, galeri.
// Tuval sabit 1600x1200 (4:3); ekrana sığacak şekilde ölçeklenir, yön değişince resim bozulmaz.
(function () {
  const W = 1600, H = 1200;
  const RENKLER = ['#e74c3c', '#ff8c1a', '#ffd32a', '#2ecc71', '#16a085', '#3498db', '#1e3799',
    '#6c5ce7', '#e84393', '#f5c6a5', '#8b5a2b', '#95a5a6', '#222222'];
  const KALEM = [10, 24, 50];
  const DAMGA_BOY = [90, 150, 230];
  const DAMGALAR = ['⭐', '❤️', '🌸', '🐱', '🐶', '🚗', '🌈', '☀️', '🦋', '🍎', '⚽', '🦖'];
  const GERI_SINIR = 8;
  const GALERI_SINIR = 10;

  let el, tuval, ctx, gozcu;
  let arac = 'kalem', renk = RENKLER[0], kal = 1, damga = 0;
  let geriYigin = [], degisti = false, cizen = null, son = null;

  // ---------- Boyama sayfaları (1600x1200 koordinatında, yalnız çizgi) ----------
  const SAYFALAR = [
    { ad: 'Boş', ciz() {} },
    { ad: 'Güneş', ciz(c) {
      daire(c, 800, 600, 230);
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        cizgi(c, 800 + Math.cos(a) * 290, 600 + Math.sin(a) * 290, 800 + Math.cos(a) * 430, 600 + Math.sin(a) * 430);
      }
      daire(c, 720, 540, 28); daire(c, 880, 540, 28);
      c.beginPath(); c.arc(800, 620, 110, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    } },
    { ad: 'Ev', ciz(c) {
      c.strokeRect(500, 560, 600, 440);
      c.beginPath(); c.moveTo(440, 560); c.lineTo(800, 270); c.lineTo(1160, 560); c.closePath(); c.stroke();
      c.strokeRect(740, 780, 130, 220);
      c.strokeRect(560, 640, 120, 120); c.strokeRect(940, 640, 120, 120);
      cizgi(c, 100, 1000, 1500, 1000);
      daire(c, 1350, 200, 90);
      c.strokeRect(960, 330, 70, 140);
    } },
    { ad: 'Balık', ciz(c) {
      c.beginPath(); c.ellipse(720, 600, 380, 220, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(1090, 600); c.lineTo(1380, 400); c.lineTo(1380, 800); c.closePath(); c.stroke();
      daire(c, 500, 540, 40);
      c.beginPath(); c.moveTo(700, 390); c.quadraticCurveTo(820, 250, 900, 400); c.stroke();
      c.beginPath(); c.arc(720, 600, 160, -0.4 * Math.PI, 0.4 * Math.PI); c.stroke();
      daire(c, 300, 300, 40); daire(c, 230, 180, 28); daire(c, 300, 80, 20);
    } },
    { ad: 'Çiçek', ciz(c) {
      cizgi(c, 800, 560, 800, 1150);
      c.beginPath(); c.ellipse(650, 900, 140, 55, -0.5, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(950, 820, 140, 55, 0.5, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        daire(c, 800 + Math.cos(a) * 200, 400 + Math.sin(a) * 200, 105);
      }
      daire(c, 800, 400, 110);
    } },
    { ad: 'Araba', ciz(c) {
      c.beginPath(); c.roundRect(300, 600, 1000, 260, 60); c.stroke();
      c.beginPath(); c.moveTo(500, 600); c.lineTo(620, 400); c.lineTo(1000, 400); c.lineTo(1120, 600); c.stroke();
      c.beginPath(); c.moveTo(650, 430); c.lineTo(790, 430); c.lineTo(790, 580); c.lineTo(560, 580); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(830, 430); c.lineTo(980, 430); c.lineTo(1070, 580); c.lineTo(830, 580); c.closePath(); c.stroke();
      daire(c, 550, 870, 110); daire(c, 550, 870, 45);
      daire(c, 1050, 870, 110); daire(c, 1050, 870, 45);
      cizgi(c, 100, 980, 1500, 980);
    } },
    { ad: 'Kedi', ciz(c) {
      c.beginPath(); c.moveTo(560, 470); c.lineTo(540, 180); c.lineTo(740, 340); c.stroke();
      c.beginPath(); c.moveTo(1040, 470); c.lineTo(1060, 180); c.lineTo(860, 340); c.stroke();
      daire(c, 800, 640, 320);
      c.beginPath(); c.ellipse(680, 580, 50, 70, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(920, 580, 50, 70, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(760, 700); c.lineTo(840, 700); c.lineTo(800, 750); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(800, 750); c.quadraticCurveTo(760, 820, 710, 790); c.stroke();
      c.beginPath(); c.moveTo(800, 750); c.quadraticCurveTo(840, 820, 890, 790); c.stroke();
      cizgi(c, 640, 720, 420, 680); cizgi(c, 640, 750, 420, 780);
      cizgi(c, 960, 720, 1180, 680); cizgi(c, 960, 750, 1180, 780);
    } },
  ];

  function daire(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); }
  function cizgi(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function cizgiStili(c) { c.strokeStyle = '#222'; c.lineWidth = 12; c.lineCap = 'round'; c.lineJoin = 'round'; }

  // ---------- Kurulum ----------
  function baslat(kap) {
    el = kap;
    el.innerHTML = `<div class="cizim">
      <div class="araclar">
        <button class="arac secili" data-arac="kalem" aria-label="Kalem">✏️</button>
        <button class="arac" data-arac="kova" aria-label="Boya kovası">🪣</button>
        <button class="arac" data-arac="damga" id="damga-btn" aria-label="Damga">${DAMGALAR[damga]}</button>
        <button class="arac" data-arac="silgi" aria-label="Silgi">🧽</button>
        <span class="ayrac"></span>
        ${KALEM.map((k, i) => `<button class="arac kal ${i === kal ? 'secili' : ''}" data-kal="${i}"><i style="--d:${8 + i * 10}px"></i></button>`).join('')}
        <span class="ayrac"></span>
        <button class="arac" id="c-geri" aria-label="Geri al">↩️</button>
        <button class="arac" id="c-sayfa" aria-label="Boyama sayfası">🖼️</button>
        <button class="arac" id="c-temizle" aria-label="Temizle">🗑️</button>
        <button class="arac" id="c-kaydet" aria-label="Kaydet">💾</button>
        <button class="arac" id="c-galeri" aria-label="Galeri">📁</button>
      </div>
      <div class="tuval-alan"><canvas width="${W}" height="${H}"></canvas></div>
      <div class="renkler">${RENKLER.map(r =>
        `<button class="renk ${r === renk ? 'secili' : ''}" data-renk="${r}" style="--c:${r}"></button>`).join('')}</div>
      <div class="cizim-pencere gizli"></div>
    </div>`;

    tuval = el.querySelector('canvas');
    ctx = tuval.getContext('2d', { willReadFrequently: true });
    geriYigin = [];
    beyaz();
    taslakYukle();

    const alan = el.querySelector('.tuval-alan');
    gozcu = new ResizeObserver(() => sigdir(alan));
    gozcu.observe(alan);

    // Oyuna geri dönüldüğünde son seçilen araç seçili görünsün
    el.querySelectorAll('[data-arac]').forEach(b => {
      b.classList.toggle('secili', b.dataset.arac === arac);
      b.onclick = () => aracSec(b);
    });
    el.querySelectorAll('[data-kal]').forEach(b => b.onclick = () => {
      Ses.tik();
      kal = +b.dataset.kal;
      el.querySelectorAll('[data-kal]').forEach(x => x.classList.toggle('secili', x === b));
    });
    el.querySelectorAll('[data-renk]').forEach(b => b.onclick = () => {
      Ses.tik();
      renk = b.dataset.renk;
      el.querySelectorAll('[data-renk]').forEach(x => x.classList.toggle('secili', x === b));
      if (arac === 'silgi') aracSec(el.querySelector('[data-arac="kalem"]'));
    });
    el.querySelector('#c-geri').onclick = geriAl;
    el.querySelector('#c-temizle').onclick = () => { Ses.tik(); geriKaydet(); beyaz(); degisti = true; };
    el.querySelector('#c-sayfa').onclick = sayfaPenceresi;
    el.querySelector('#c-kaydet').onclick = kaydet;
    el.querySelector('#c-galeri').onclick = galeriPenceresi;

    tuval.addEventListener('pointerdown', basla);
    tuval.addEventListener('pointermove', hareket);
    tuval.addEventListener('pointerup', bitir);
    tuval.addEventListener('pointercancel', bitir);

    return () => {
      taslakKaydet();
      if (gozcu) gozcu.disconnect();
      gozcu = null;
      geriYigin = [];
    };
  }

  function sigdir(alan) {
    const r = alan.getBoundingClientRect();
    const o = Math.min(r.width / W, r.height / H);
    tuval.style.width = Math.floor(W * o) + 'px';
    tuval.style.height = Math.floor(H * o) + 'px';
  }

  function aracSec(b) {
    Ses.tik();
    // Damga zaten seçiliyse tekrar dokunmak sonraki damgaya geçer
    if (b.dataset.arac === 'damga' && arac === 'damga') {
      damga = (damga + 1) % DAMGALAR.length;
      b.textContent = DAMGALAR[damga];
    }
    arac = b.dataset.arac;
    el.querySelectorAll('[data-arac]').forEach(x => x.classList.toggle('secili', x === b));
  }

  function beyaz() {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
  }

  // ---------- Çizim ----------
  function nokta(e) {
    const r = tuval.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }

  function basla(e) {
    if (cizen !== null) return; // ikinci parmak / avuç yok sayılır
    e.preventDefault();
    const p = nokta(e);

    if (arac === 'kova') {
      geriKaydet();
      doldur(Math.floor(p.x), Math.floor(p.y), renk);
      degisti = true;
      Ses.tik();
      return;
    }
    if (arac === 'damga') {
      geriKaydet();
      ctx.font = `${DAMGA_BOY[kal]}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000';
      ctx.fillText(DAMGALAR[damga], p.x, p.y);
      degisti = true;
      Ses.tik();
      return;
    }

    geriKaydet();
    cizen = e.pointerId;
    tuval.setPointerCapture(e.pointerId);
    son = p;
    ctx.fillStyle = arac === 'silgi' ? '#fff' : renk;
    ctx.beginPath();
    ctx.arc(p.x, p.y, kalinlik() / 2, 0, Math.PI * 2);
    ctx.fill();
    degisti = true;
  }

  function kalinlik() { return arac === 'silgi' ? KALEM[kal] * 2 : KALEM[kal]; }

  function hareket(e) {
    if (e.pointerId !== cizen) return;
    const olaylar = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    ctx.strokeStyle = arac === 'silgi' ? '#fff' : renk;
    ctx.lineWidth = kalinlik();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(son.x, son.y);
    for (const ev of (olaylar.length ? olaylar : [e])) {
      const p = nokta(ev);
      ctx.lineTo(p.x, p.y);
      son = p;
    }
    ctx.stroke();
  }

  function bitir(e) {
    if (e.pointerId === cizen) cizen = null;
  }

  // Satır taramalı doldurma; çizgi kenarındaki yumuşatma halesini 1 piksel genişleterek kapatır
  function doldur(x, y, hex) {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    const i0 = (y * W + x) * 4;
    const tr = d[i0], tg = d[i0 + 1], tb = d[i0 + 2];
    if (Math.abs(tr - r) + Math.abs(tg - g) + Math.abs(tb - b) < 10) return;

    const TOL = 100;
    const benzer = p => {
      const i = p * 4;
      return Math.abs(d[i] - tr) + Math.abs(d[i + 1] - tg) + Math.abs(d[i + 2] - tb) <= TOL;
    };
    const dolu = new Uint8Array(W * H);
    const yigin = [x, y];

    while (yigin.length) {
      const cy = yigin.pop();
      const cx = yigin.pop();
      let lx = cx;
      while (lx >= 0 && !dolu[cy * W + lx] && benzer(cy * W + lx)) lx--;
      lx++;
      let ust = false, alt = false;
      for (let px = lx; px < W; px++) {
        const p = cy * W + px;
        if (dolu[p] || !benzer(p)) break;
        dolu[p] = 1;
        if (cy > 0) {
          const q = p - W;
          if (!dolu[q] && benzer(q)) { if (!ust) { yigin.push(px, cy - 1); ust = true; } } else ust = false;
        }
        if (cy < H - 1) {
          const q = p + W;
          if (!dolu[q] && benzer(q)) { if (!alt) { yigin.push(px, cy + 1); alt = true; } } else alt = false;
        }
      }
    }

    for (let p = W; p < W * H - W; p++) {
      const i = p * 4;
      if (dolu[p]) {
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
      } else if (dolu[p - 1] || dolu[p + 1] || dolu[p - W] || dolu[p + W]) {
        const parlaklik = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
        if (parlaklik > 70) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }
      }
    }
    // İlk ve son satır döngü dışında kaldı
    for (const p0 of [0, W * H - W]) {
      for (let p = p0; p < p0 + W; p++) {
        if (dolu[p]) { const i = p * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // ---------- Geri al ----------
  function geriKaydet() {
    geriYigin.push(ctx.getImageData(0, 0, W, H));
    if (geriYigin.length > GERI_SINIR) geriYigin.shift();
  }

  function geriAl() {
    const img = geriYigin.pop();
    if (!img) { Ses.yanlis(); return; }
    Ses.tik();
    ctx.putImageData(img, 0, 0);
    degisti = true;
  }

  // ---------- Pencereler ----------
  function pencere(baslik, icerik) {
    const p = el.querySelector('.cizim-pencere');
    p.innerHTML = `<div class="pencere-kutu">
      <div class="pencere-ust"><h2>${baslik}</h2><button class="yuvarlak" data-kapat>✖️</button></div>
      <div class="pencere-icerik">${icerik}</div>
    </div>`;
    p.classList.remove('gizli');
    p.querySelector('[data-kapat]').onclick = () => { Ses.tik(); pencereKapat(); };
    return p;
  }

  function pencereKapat() {
    const p = el.querySelector('.cizim-pencere');
    p.classList.add('gizli');
    p.innerHTML = '';
  }

  function sayfaPenceresi() {
    Ses.tik();
    const p = pencere('Boyama sayfası seç', `<div class="sayfa-izgara">${SAYFALAR.map((s, i) =>
      `<button class="sayfa bas" data-s="${i}"><canvas width="320" height="240"></canvas><span>${s.ad}</span></button>`).join('')}</div>`);
    p.querySelectorAll('.sayfa').forEach(b => {
      const k = b.querySelector('canvas').getContext('2d');
      k.fillStyle = '#fff';
      k.fillRect(0, 0, 320, 240);
      k.scale(0.2, 0.2);
      cizgiStili(k);
      SAYFALAR[+b.dataset.s].ciz(k);
      b.onclick = () => {
        Ses.tik();
        geriKaydet();
        beyaz();
        cizgiStili(ctx);
        SAYFALAR[+b.dataset.s].ciz(ctx);
        degisti = true;
        pencereKapat();
        aracSec(el.querySelector('[data-arac="kova"]'));
      };
    });
  }

  function galeri() {
    try { return JSON.parse(localStorage.getItem('op_galeri') || '[]'); } catch (e) { return []; }
  }

  function galeriYaz(liste) {
    // Depo dolarsa en eski resimden başlayarak yer aç
    while (liste.length) {
      try { localStorage.setItem('op_galeri', JSON.stringify(liste)); return true; } catch (e) { liste.shift(); }
    }
    localStorage.removeItem('op_galeri');
    return false;
  }

  function kaydet() {
    const liste = galeri();
    liste.push(tuval.toDataURL('image/jpeg', 0.8));
    while (liste.length > GALERI_SINIR) liste.shift();
    if (!galeriYaz(liste)) { Ses.yanlis(); return; }
    if (degisti) {
      degisti = false;
      OP.kutla('Resmin galeriye kondu! 🖼️', 1);
    } else {
      Ses.dogru();
    }
  }

  function galeriPenceresi() {
    Ses.tik();
    const liste = galeri();
    const p = pencere('Galerim', liste.length
      ? `<div class="sayfa-izgara">${liste.map((src, i) =>
        `<div class="sayfa galeri-ogesi"><img src="${src}" data-g="${i}" alt=""><button class="sil" data-sil="${i}">🗑️</button></div>`).reverse().join('')}</div>`
      : '<p class="bos">Henüz resim yok. Bir resim çiz ve 💾 ile kaydet!</p>');
    p.querySelectorAll('[data-g]').forEach(img => img.onclick = () => {
      Ses.tik();
      geriKaydet();
      ctx.drawImage(img, 0, 0, W, H);
      pencereKapat();
    });
    p.querySelectorAll('[data-sil]').forEach(b => b.onclick = () => {
      if (!confirm('Bu resim silinsin mi?')) return;
      const l = galeri();
      l.splice(+b.dataset.sil, 1);
      galeriYaz(l);
      galeriPenceresi();
    });
  }

  // ---------- Taslak: oyundan çıkıp girince resim kaybolmasın ----------
  function taslakKaydet() {
    try { localStorage.setItem('op_cizim_taslak', tuval.toDataURL('image/jpeg', 0.85)); } catch (e) { /* yer yok */ }
  }

  function taslakYukle() {
    const src = localStorage.getItem('op_cizim_taslak');
    if (!src) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0, W, H);
    img.src = src;
  }

  OP.kaydet({ id: 'cizim', ad: 'Çizim', emoji: '🎨', renk: '#e84393', baslat });
})();
