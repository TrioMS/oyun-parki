'use strict';
// Hafıza: eş kartları bul. Az hamle = çok yıldız (en fazla 3).
(function () {
  const HAYVAN = ['🐶', '🐱', '🦁', '🐸', '🐵', '🐼', '🐰', '🦊', '🐯', '🐨', '🐷', '🐮', '🐔', '🐧', '🦄', '🐙'];
  const ZORLUK = [
    { ad: 'Kolay', cift: 4, renk: '#00b894', em: '🐣' },
    { ad: 'Orta', cift: 6, renk: '#fdcb6e', em: '🐥' },
    { ad: 'Zor', cift: 8, renk: '#e17055', em: '🦅' },
  ];
  let st, gozcu;

  function baslat(el) {
    st = { el, zamanlar: [] };
    menu();
    return () => {
      st.zamanlar.forEach(clearTimeout);
      if (gozcu) gozcu.disconnect();
      gozcu = null;
    };
  }

  const sonra = (fn, ms) => st.zamanlar.push(setTimeout(fn, ms));
  const enIyi = cift => parseInt(localStorage.getItem('op_hafiza_en_' + cift) || '0', 10);

  function menu() {
    if (gozcu) { gozcu.disconnect(); gozcu = null; }
    st.el.innerHTML = `<div class="secim">
      <h2>Kaç kartla oynayalım?</h2>
      <div class="secim-izgara">${ZORLUK.map((z, i) => `
        <button class="kutucuk bas" style="--r:${z.renk}" data-i="${i}">
          <span class="em">${z.em}</span>${z.ad}
          <small>${z.cift * 2} kart${enIyi(z.cift) ? ` · En iyi: ${enIyi(z.cift)} hamle` : ''}</small>
        </button>`).join('')}
      </div>
    </div>`;
    st.el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { Ses.tik(); oyna(ZORLUK[+b.dataset.i]); });
  }

  function oyna(z) {
    const secilen = OP.karistir(HAYVAN.slice()).slice(0, z.cift);
    const kartlar = OP.karistir([...secilen, ...secilen]);
    Object.assign(st, { z, acik: [], bulunan: 0, hamle: 0, kilit: false });

    st.el.innerHTML = `<div class="hafiza">
      <div class="hafiza-bilgi">
        <span class="rozet">👆 Hamle: <b id="h-hamle">0</b></span>
        <span class="rozet">✅ <b id="h-bulunan">0</b> / ${z.cift}</span>
      </div>
      <div class="kart-alan"><div class="kartlar">${kartlar.map(e =>
        `<button class="kart" data-e="${e}"><div class="ic"><div class="yuz on">❓</div><div class="yuz arka">${e}</div></div></button>`
      ).join('')}</div></div>
    </div>`;

    const alan = st.el.querySelector('.kart-alan');
    const izgara = st.el.querySelector('.kartlar');
    boyutla(alan, izgara, kartlar.length);
    gozcu = new ResizeObserver(() => boyutla(alan, izgara, kartlar.length));
    gozcu.observe(alan);
    izgara.addEventListener('click', e => {
      const k = e.target.closest('.kart');
      if (k) cevir(k);
    });
  }

  // Ekran yönüne göre en büyük kartı veren sütun sayısını seç
  function boyutla(alan, izgara, n) {
    const r = alan.getBoundingClientRect();
    const bosluk = 12;
    let en = { s: 0, c: 4 };
    for (let c = 2; c <= n; c++) {
      if (n % c) continue;
      const sat = n / c;
      const s = Math.min((r.width - bosluk * (c - 1)) / c, (r.height - bosluk * (sat - 1)) / sat);
      if (s > en.s) en = { s, c };
    }
    const s = Math.max(40, Math.floor(Math.min(en.s, 190)));
    izgara.style.gridTemplateColumns = `repeat(${en.c}, ${s}px)`;
    izgara.style.setProperty('--k', s + 'px');
  }

  function cevir(k) {
    if (st.kilit || k.classList.contains('acik')) return;
    k.classList.add('acik');
    Ses.tik();
    st.acik.push(k);
    if (st.acik.length < 2) return;

    st.hamle++;
    st.el.querySelector('#h-hamle').textContent = st.hamle;
    const [a, b] = st.acik;
    st.acik = [];

    if (a.dataset.e === b.dataset.e) {
      st.bulunan++;
      st.el.querySelector('#h-bulunan').textContent = st.bulunan;
      sonra(() => { a.classList.add('bulundu'); b.classList.add('bulundu'); Ses.dogru(); }, 300);
      if (st.bulunan === st.z.cift) sonra(bitti, 1000);
    } else {
      st.kilit = true;
      sonra(() => {
        a.classList.remove('acik');
        b.classList.remove('acik');
        st.kilit = false;
      }, 1000);
    }
  }

  function bitti() {
    const n = st.z.cift;
    const yildiz = st.hamle <= n * 1.5 ? 3 : st.hamle <= n * 2.2 ? 2 : 1;
    const onceki = enIyi(n);
    const rekor = !onceki || st.hamle < onceki;
    if (rekor) localStorage.setItem('op_hafiza_en_' + n, st.hamle);
    const mesaj = `Hepsini buldun! ${st.hamle} hamle` + (rekor && onceki ? '<br>Yeni rekor! 🥇' : '');
    OP.kutla(mesaj, yildiz, menu);
  }

  OP.kaydet({ id: 'hafiza', ad: 'Hafıza', emoji: '🧠', renk: '#e17055', baslat });
})();
