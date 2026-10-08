'use strict';
// Şekil Eşleştirme: renkli şekli gölgesine sürükle (ya da şekle dokun, sonra gölgeye dokun).
(function () {
  function cokgen(n, r, bas = -90, ic = 0) {
    const k = ic ? n * 2 : n;
    return Array.from({ length: k }, (_, i) => {
      const rr = ic && i % 2 ? ic : r;
      const a = (bas + i * 360 / k) * Math.PI / 180;
      return `${(50 + rr * Math.cos(a)).toFixed(1)},${(52 + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  }

  const SEKIL = {
    daire: { ad: 'Daire', svg: '<circle cx="50" cy="50" r="44"/>' },
    oval: { ad: 'Oval', svg: '<ellipse cx="50" cy="50" rx="46" ry="30"/>' },
    kare: { ad: 'Kare', svg: '<rect x="10" y="10" width="80" height="80" rx="4"/>' },
    dikdortgen: { ad: 'Dikdörtgen', svg: '<rect x="4" y="24" width="92" height="52" rx="4"/>' },
    baklava: { ad: 'Baklava dilimi', svg: '<polygon points="50,4 88,50 50,96 12,50"/>' },
    ucgen: { ad: 'Üçgen', svg: '<polygon points="50,8 95,88 5,88"/>' },
    besgen: { ad: 'Beşgen', svg: `<polygon points="${cokgen(5, 46)}"/>` },
    altigen: { ad: 'Altıgen', svg: `<polygon points="${cokgen(6, 46, 0)}"/>` },
    yildiz: { ad: 'Yıldız', svg: `<polygon points="${cokgen(5, 48, -90, 20)}"/>` },
    kalp: { ad: 'Kalp', svg: '<path d="M50 90 C20 70 4 50 14 28 C24 8 46 10 50 30 C54 10 76 8 86 28 C96 50 80 70 50 90 Z"/>' },
    hilal: { ad: 'Hilal', svg: '<path d="M80 10 A44 44 0 1 0 80 90 A50 50 0 0 1 80 10 Z"/>' },
  };
  const KOLAY = ['daire', 'kare', 'ucgen', 'yildiz', 'kalp', 'hilal'];
  const BENZER_GRUP = [['kare', 'dikdortgen', 'baklava'], ['daire', 'oval', 'hilal'], ['besgen', 'altigen', 'yildiz']];
  const RENK = ['#e74c3c', '#ff8c1a', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6', '#e84393', '#16a085'];
  const ZORLUK = [
    { ad: 'Kolay', adet: 3, renk: '#00b894', em: '🟢' },
    { ad: 'Orta', adet: 4, renk: '#fdcb6e', em: '🔷' },
    { ad: 'Zor', adet: 5, renk: '#e17055', em: '⭐' },
  ];
  const TUR = 5;
  let st, gozcu;

  const svg = (tip, renk) => renk
    ? `<svg viewBox="0 0 100 100"><g fill="${renk}" stroke="#fff" stroke-width="3">${SEKIL[tip].svg}</g></svg>`
    : `<svg viewBox="0 0 100 100"><g fill="#2d3436" fill-opacity=".18" stroke="#2d3436" stroke-opacity=".45" stroke-width="3" stroke-dasharray="7 5">${SEKIL[tip].svg}</g></svg>`;

  function baslat(el) {
    st = { el, zamanlar: [] };
    menu();
    return () => {
      st.zamanlar.forEach(clearTimeout);
      if (gozcu) gozcu.disconnect();
      gozcu = null;
      hayaletSil();
    };
  }

  function menu() {
    if (gozcu) { gozcu.disconnect(); gozcu = null; }
    st.el.innerHTML = `<div class="secim">
      <h2>Şekilleri gölgelerine taşı!</h2>
      <div class="secim-izgara">${ZORLUK.map((z, i) => `
        <button class="kutucuk bas" style="--r:${z.renk}" data-i="${i}">
          <span class="em">${z.em}</span>${z.ad}<small>${z.adet} şekil</small>
        </button>`).join('')}
      </div>
    </div>`;
    st.el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.z = ZORLUK[+b.dataset.i];
      st.no = 0;
      st.puan = 0;
      tur();
    });
  }

  function tipSec(adet) {
    if (adet <= 3) return OP.karistir(KOLAY.slice()).slice(0, adet);
    let tipler = [];
    // Zor seviyede birbirine benzeyen şekiller bir arada gelir
    if (adet >= 5) tipler = OP.sec(BENZER_GRUP).slice();
    const kalan = OP.karistir(Object.keys(SEKIL).filter(t => !tipler.includes(t)));
    return OP.karistir([...tipler, ...kalan].slice(0, adet));
  }

  function tur() {
    if (st.no >= TUR) {
      return OP.kutla(st.puan === TUR ? 'Şekil ustası oldun! 🔷' : 'Bütün şekilleri yerleştirdin!', Math.max(1, st.puan), menu);
    }
    const tipler = tipSec(st.z.adet);
    const renkler = OP.karistir(RENK.slice());
    st.kalan = tipler.length;
    st.hata = false;
    st.secili = null;

    st.el.innerHTML = `<div class="sekil-oyun">
      <div class="ilerleme">${Array.from({ length: TUR }, (_, i) =>
        `<i class="${i < st.no ? 'tamam' : i === st.no ? 'simdi' : ''}"></i>`).join('')}</div>
      <div class="golgeler">${OP.karistir(tipler.slice()).map(t =>
        `<div class="golge" data-t="${t}">${svg(t)}<span class="etiket"></span></div>`).join('')}</div>
      <div class="tepsi">${tipler.map((t, i) =>
        `<div class="parca" data-t="${t}" data-r="${renkler[i]}">${svg(t, renkler[i])}</div>`).join('')}</div>
    </div>`;

    const kok = st.el.querySelector('.sekil-oyun');
    const boyutla = () => {
      const r = kok.getBoundingClientRect();
      const n = tipler.length;
      const s = Math.floor(Math.min(170, (r.width - 24 * n) / n, (r.height - 90) / 2.7));
      kok.style.setProperty('--s', Math.max(60, s) + 'px');
    };
    boyutla();
    gozcu = new ResizeObserver(boyutla);
    gozcu.observe(kok);

    st.el.querySelectorAll('.parca').forEach(p => p.addEventListener('pointerdown', e => tut(e, p)));
    st.el.querySelectorAll('.golge').forEach(g => g.onclick = () => {
      if (st.secili) birak(st.secili, g);
    });
  }

  // ---------- Sürükle / dokun ----------
  function tut(e, parca) {
    if (st.surukle) return;
    e.preventDefault();
    const r = parca.getBoundingClientRect();
    st.surukle = { parca, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, tasindi: false };
    parca.setPointerCapture(e.pointerId);
    parca.onpointermove = hareket;
    parca.onpointerup = parca.onpointercancel = birakildi;
  }

  function hareket(e) {
    const s = st.surukle;
    if (!s || e.pointerId !== s.id) return;
    if (!s.tasindi) {
      if (Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 10) return;
      s.tasindi = true;
      secimKaldir();
      s.hayalet = s.parca.cloneNode(true);
      s.hayalet.className = 'parca hayalet';
      s.hayalet.style.width = s.hayalet.style.height = s.w + 'px';
      document.body.appendChild(s.hayalet);
      s.parca.classList.add('tutuldu');
      Ses.soyle(SEKIL[s.parca.dataset.t].ad);
    }
    s.hayalet.style.left = (e.clientX - s.dx) + 'px';
    s.hayalet.style.top = (e.clientY - s.dy) + 'px';
  }

  function birakildi(e) {
    const s = st.surukle;
    if (!s || e.pointerId !== s.id) return;
    s.parca.onpointermove = s.parca.onpointerup = s.parca.onpointercancel = null;
    st.surukle = null;

    if (!s.tasindi) { // dokunma: seç, sonra gölgeye dokununca yerleşir
      const ayni = st.secili === s.parca;
      secimKaldir();
      if (!ayni) {
        st.secili = s.parca;
        s.parca.classList.add('secili');
        Ses.tik();
        Ses.soyle(SEKIL[s.parca.dataset.t].ad);
      }
      return;
    }

    const hr = s.hayalet.getBoundingClientRect();
    const cx = hr.left + hr.width / 2, cy = hr.top + hr.height / 2;
    hayaletSil();
    s.parca.classList.remove('tutuldu');
    const golge = [...st.el.querySelectorAll('.golge:not(.dolu)')].find(g => {
      const r = g.getBoundingClientRect();
      const pay = r.width * 0.25;
      return cx > r.left - pay && cx < r.right + pay && cy > r.top - pay && cy < r.bottom + pay;
    });
    if (golge) birak(s.parca, golge);
  }

  function hayaletSil() {
    document.querySelectorAll('.parca.hayalet').forEach(h => h.remove());
  }

  function secimKaldir() {
    if (st.secili) st.secili.classList.remove('secili');
    st.secili = null;
  }

  function birak(parca, golge) {
    secimKaldir();
    const t = parca.dataset.t;
    if (golge.dataset.t !== t) {
      st.hata = true;
      Ses.yanlis();
      golge.classList.remove('salla');
      void golge.offsetWidth;
      golge.classList.add('salla');
      return;
    }
    golge.classList.add('dolu');
    golge.innerHTML = `${svg(t, parca.dataset.r)}<span class="etiket">${SEKIL[t].ad}</span>`;
    parca.classList.add('yerlesti');
    Ses.dogru();
    st.kalan--;
    if (st.kalan === 0) {
      if (!st.hata) st.puan++;
      st.no++;
      st.zamanlar.push(setTimeout(tur, 1100));
    }
  }

  OP.kaydet({ id: 'sekil', ad: 'Şekiller', emoji: '🔷', renk: '#00b894', baslat });
})();
