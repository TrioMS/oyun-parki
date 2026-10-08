'use strict';
// Saat: 1. sınıf düzeyi — tam ve yarım saatler. "Saat kaç?" (oku) ve "Saati kur" (akrep/yelkovanı çevir).
(function () {
  const SORU = 8;
  let st;

  function saatSvg(h, m) {
    const sayilar = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1, a = (n * 30 - 90) * Math.PI / 180;
      return `<text x="${(100 + 72 * Math.cos(a)).toFixed(1)}" y="${(100 + 72 * Math.sin(a)).toFixed(1)}">${n}</text>`;
    }).join('');
    const cizgiler = Array.from({ length: 60 }, (_, i) => {
      const a = i * 6 * Math.PI / 180, uzun = i % 5 === 0;
      const r1 = uzun ? 84 : 88;
      return `<line x1="${(100 + r1 * Math.sin(a)).toFixed(1)}" y1="${(100 - r1 * Math.cos(a)).toFixed(1)}" x2="${(100 + 93 * Math.sin(a)).toFixed(1)}" y2="${(100 - 93 * Math.cos(a)).toFixed(1)}" stroke-width="${uzun ? 3 : 1.2}"/>`;
    }).join('');
    return `<svg class="saat-yuz" viewBox="0 0 200 200">
      <circle cx="100" cy="100" r="96" fill="#fff" stroke="#6c5ce7" stroke-width="6"/>
      <g stroke="#636e72">${cizgiler}</g>
      <g class="sayilar">${sayilar}</g>
      <line class="akrep" x1="100" y1="100" x2="100" y2="52" stroke="#e17055" stroke-width="9" stroke-linecap="round" style="transform:rotate(${akrepAci(h, m)}deg)"/>
      <line class="yelkovan" x1="100" y1="100" x2="100" y2="26" stroke="#0984e3" stroke-width="6" stroke-linecap="round" style="transform:rotate(${m * 6}deg)"/>
      <circle cx="100" cy="100" r="7" fill="#2d3436"/>
    </svg>`;
  }

  const akrepAci = (h, m) => (h % 12) * 30 + m / 2;
  const dijital = (h, m) => `${h}:${m ? '30' : '00'}`;
  const sozlu = (h, m) => m ? `${h} buçuk` : `Saat ${h}`;
  const okunus = (h, m) => m ? `Saat ${h} buçuk` : `Saat ${h}`;
  const sonraki = h => h % 12 + 1;
  const onceki = h => (h + 10) % 12 + 1;

  function baslat(el) {
    st = { el, yarim: localStorage.getItem('op_saat_yarim') === '1', zamanlar: [] };
    menu();
    return () => {
      st.zamanlar.forEach(clearTimeout);
      if (window.speechSynthesis) speechSynthesis.cancel();
    };
  }

  function menu() {
    st.el.innerHTML = `<div class="secim">
      <h2>Saat oyunu</h2>
      <div class="secim-izgara">
        <button class="kutucuk bas" style="--r:#6c5ce7" data-mod="kac"><span class="em">🕒</span>Saat kaç?</button>
        <button class="kutucuk bas" style="--r:#e17055" data-mod="kur"><span class="em">🔧</span>Saati kur</button>
      </div>
      <div class="segment">
        <button data-yarim="0" class="${st.yarim ? '' : 'secili'}">Tam saatler</button>
        <button data-yarim="1" class="${st.yarim ? 'secili' : ''}">+ Buçuklar</button>
      </div>
    </div>`;
    st.el.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.mod = b.dataset.mod;
      st.no = 0;
      st.puan = 0;
      st.son = '';
      soru();
    });
    st.el.querySelectorAll('[data-yarim]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.yarim = b.dataset.yarim === '1';
      localStorage.setItem('op_saat_yarim', st.yarim ? '1' : '0');
      st.el.querySelectorAll('[data-yarim]').forEach(x => x.classList.toggle('secili', x === b));
    });
  }

  function hedefSec() {
    let h, m;
    do {
      h = OP.rastgele(1, 12);
      m = st.yarim && Math.random() < 0.6 ? 30 : 0;
    } while (dijital(h, m) === st.son);
    st.son = dijital(h, m);
    return [h, m];
  }

  function soru() {
    if (st.no >= SORU) {
      return OP.kutla(st.puan === SORU ? 'Saati çok iyi biliyorsun! ⏰' : 'Aferin, saatleri öğreniyorsun!', Math.max(1, st.puan), menu);
    }
    const [h, m] = hedefSec();
    st.h = h;
    st.m = m;
    st.ilkDeneme = true;
    if (st.mod === 'kac') kacSoru(); else kurSoru();
  }

  const ilerleme = () => `<div class="ilerleme">${Array.from({ length: SORU }, (_, i) =>
    `<i class="${i < st.no ? 'tamam' : i === st.no ? 'simdi' : ''}"></i>`).join('')}</div>`;

  function dogruBildi() {
    Ses.dogru();
    if (st.ilkDeneme) st.puan++;
    st.no++;
    Ses.soyle(okunus(st.h, st.m));
    st.zamanlar.push(setTimeout(soru, 1500));
  }

  // ---------- Saat kaç? ----------
  function kacSoru() {
    const { h, m } = st;
    const aday = [[h, m]];
    const ekle = (a, b) => { if (!aday.some(x => x[0] === a && x[1] === b)) aday.push([a, b]); };
    // Sık yapılan hatalar: buçukta akrebin geçtiği/gideceği saat, ters okunan saat
    if (m) { ekle(h, 0); ekle(sonraki(h), 30); ekle(sonraki(h), 0); }
    ekle(12 - h || 12, m);
    for (let i = 0; aday.length < 3 && i < 30; i++) ekle(OP.rastgele(1, 12), st.yarim ? OP.sec([0, 30]) : 0);
    const secenek = OP.karistir([aday[0], ...OP.karistir(aday.slice(1)).slice(0, 2)]);

    st.el.innerHTML = `<div class="saat-oyun">
      ${ilerleme()}
      <div class="saat-govde">
        <div class="saat-kutu">${saatSvg(h, m)}</div>
        <div class="saat-sag">
          <div class="saat-soru">Saat kaç? <button class="yuvarlak oku" aria-label="Oku">🔈</button></div>
          <div class="saat-secenek">${secenek.map(([a, b]) =>
            `<button class="saat-cevap bas" data-h="${a}" data-m="${b}"><b>${dijital(a, b)}</b><small>${sozlu(a, b)}</small></button>`).join('')}</div>
        </div>
      </div>
    </div>`;
    st.el.querySelector('.oku').onclick = () => Ses.soyle('Saat kaç?');
    st.el.querySelectorAll('.saat-cevap').forEach(b => b.onclick = () => {
      if (+b.dataset.h === h && +b.dataset.m === m) {
        b.classList.add('dogru');
        st.el.querySelectorAll('.saat-cevap').forEach(x => x.disabled = true);
        dogruBildi();
      } else {
        st.ilkDeneme = false;
        b.classList.add('yanlis');
        b.disabled = true;
        Ses.yanlis();
      }
    });
  }

  // ---------- Saati kur ----------
  function kurSoru() {
    st.kh = 12;
    st.km = 0;
    st.el.innerHTML = `<div class="saat-oyun">
      ${ilerleme()}
      <div class="saat-govde">
        <div class="saat-kutu">${saatSvg(st.kh, st.km)}</div>
        <div class="saat-sag">
          <div class="saat-hedef"><b>${dijital(st.h, st.m)}</b><small>${sozlu(st.h, st.m)}</small>
            <button class="yuvarlak oku" aria-label="Oku">🔈</button></div>
          <div class="kol-satir"><span class="kol-ad akrep-renk">Akrep</span>
            <button class="arac bas" data-kol="h-">⟲</button><button class="arac bas" data-kol="h+">⟳</button></div>
          ${st.yarim ? `<div class="kol-satir"><span class="kol-ad yelkovan-renk">Yelkovan</span>
            <button class="arac bas" data-kol="m-">⟲</button><button class="arac bas" data-kol="m+">⟳</button></div>` : ''}
          <button class="buyuk-btn bas" id="kontrol">Tamam ✔</button>
        </div>
      </div>
    </div>`;
    const oku = () => Ses.soyle(`${okunus(st.h, st.m)}. Saati kur!`);
    st.el.querySelector('.oku').onclick = oku;
    oku();

    const akrep = st.el.querySelector('.akrep'), yelkovan = st.el.querySelector('.yelkovan');
    // Açılar birikimli tutulur ki 12'den 1'e geçerken kol ters yöne dönmesin
    let aAci = akrepAci(st.kh, st.km), yAci = 0;
    st.el.querySelectorAll('[data-kol]').forEach(b => b.onclick = () => {
      Ses.tik();
      const k = b.dataset.kol;
      if (k === 'h+') { st.kh = sonraki(st.kh); aAci += 30; }
      if (k === 'h-') { st.kh = onceki(st.kh); aAci -= 30; }
      if (k === 'm+' || k === 'm-') {
        const ileri = k === 'm+';
        yAci += ileri ? 180 : -180;
        aAci += ileri ? 15 : -15;
        // Yelkovan 12'yi geçince akrep de bir sonraki saate geçer
        if (ileri && st.km === 30) st.kh = sonraki(st.kh);
        if (!ileri && st.km === 0) st.kh = onceki(st.kh);
        st.km = st.km ? 0 : 30;
      }
      akrep.style.transform = `rotate(${aAci}deg)`;
      yelkovan.style.transform = `rotate(${yAci}deg)`;
    });
    st.el.querySelector('#kontrol').onclick = () => {
      if (st.kh === st.h && st.km === st.m) {
        st.el.querySelector('#kontrol').disabled = true;
        st.el.querySelector('.saat-kutu').classList.add('zipla');
        dogruBildi();
      } else {
        st.ilkDeneme = false;
        Ses.yanlis();
        const k = st.el.querySelector('.saat-kutu');
        k.classList.remove('salla');
        void k.offsetWidth;
        k.classList.add('salla');
      }
    };
  }

  OP.kaydet({ id: 'saat', ad: 'Saat', emoji: '⏰', renk: '#fc5c65', baslat });
})();
