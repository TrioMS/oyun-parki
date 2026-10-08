'use strict';
// Matematik: toplama / çıkarma, 10 soruluk tur. İlk denemede doğru = 1 yıldız.
(function () {
  const NESNE = ['🍎', '🍓', '⭐', '🐟', '🎈', '🍪', '🌸', '🚗', '🐞', '🍌'];
  const SORU_SAYISI = 10;
  let st;

  function baslat(el) {
    st = { el, max: parseInt(localStorage.getItem('op_mat_max') || '10', 10), zamanlar: [] };
    menu();
    return () => {
      st.zamanlar.forEach(clearTimeout);
      if (window.speechSynthesis) speechSynthesis.cancel();
    };
  }

  function menu() {
    st.el.innerHTML = `<div class="secim">
      <h2>Ne çalışalım?</h2>
      <div class="secim-izgara">
        <button class="kutucuk bas" style="--r:#ff7675" data-mod="toplama"><span class="em">➕</span>Toplama</button>
        <button class="kutucuk bas" style="--r:#0984e3" data-mod="cikarma"><span class="em">➖</span>Çıkarma</button>
        <button class="kutucuk bas" style="--r:#00b894" data-mod="karisik"><span class="em">🎲</span>Karışık</button>
      </div>
      <div class="segment">
        <button data-max="10" class="${st.max === 10 ? 'secili' : ''}">10'a kadar</button>
        <button data-max="20" class="${st.max === 20 ? 'secili' : ''}">20'ye kadar</button>
      </div>
    </div>`;
    st.el.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { Ses.tik(); oyna(b.dataset.mod); });
    st.el.querySelectorAll('[data-max]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.max = +b.dataset.max;
      localStorage.setItem('op_mat_max', st.max);
      st.el.querySelectorAll('[data-max]').forEach(x => x.classList.toggle('secili', x === b));
    });
  }

  function oyna(mod) {
    st.mod = mod;
    st.no = 0;
    st.puan = 0;
    st.son = '';
    yeniSoru();
  }

  function yeniSoru() {
    if (st.no >= SORU_SAYISI) return bitti();

    let a, b, op, anahtar;
    do {
      op = st.mod === 'karisik' ? (Math.random() < 0.5 ? '+' : '-') : (st.mod === 'toplama' ? '+' : '-');
      if (op === '+') {
        const toplam = OP.rastgele(2, st.max);
        a = OP.rastgele(1, toplam - 1);
        b = toplam - a;
      } else {
        a = OP.rastgele(2, st.max);
        b = OP.rastgele(1, a - 1);
      }
      anahtar = a + op + b;
    } while (anahtar === st.son);
    st.son = anahtar;

    const cevap = op === '+' ? a + b : a - b;
    const secenek = new Set([cevap]);
    for (let i = 0; secenek.size < 3 && i < 50; i++) {
      const d = cevap + OP.sec([-3, -2, -1, 1, 2, 3]);
      if (d >= 0 && d <= st.max + 3) secenek.add(d);
    }
    st.cevap = cevap;
    st.ilkDeneme = true;
    st.okuma = `${a} ${op === '+' ? 'artı' : 'eksi'} ${b} kaç eder?`;

    st.el.innerHTML = `<div class="mat">
      <div class="ilerleme">${Array.from({ length: SORU_SAYISI }, (_, i) =>
        `<i class="${i < st.no ? 'tamam' : i === st.no ? 'simdi' : ''}"></i>`).join('')}</div>
      ${st.max <= 10 ? gorsel(a, b, op, OP.sec(NESNE)) : ''}
      <div class="soru">
        <span>${a}</span><span class="op">${op === '+' ? '+' : '−'}</span><span>${b}</span>
        <span class="op">=</span><span class="soru-isaret">?</span>
        <button class="yuvarlak oku" aria-label="Oku">🔈</button>
      </div>
      <div class="cevaplar">${OP.karistir([...secenek]).map(s =>
        `<button class="cevap bas" data-c="${s}">${s}</button>`).join('')}</div>
    </div>`;

    st.el.querySelector('.oku').onclick = () => Ses.soyle(st.okuma);
    st.el.querySelectorAll('.cevap').forEach(btn => btn.onclick = () => cevapla(btn));
  }

  // Küçük sayılarda saymaya yardım: nesneleri göster; çıkarmada gidenlerin üstü çizili
  function gorsel(a, b, op, em) {
    const tane = (n, sinif = '') => Array.from({ length: n }, () => `<span class="${sinif}">${em}</span>`).join('');
    if (op === '+') {
      return `<div class="gorsel"><span class="grup">${tane(a)}</span><span class="arti">+</span><span class="grup">${tane(b)}</span></div>`;
    }
    return `<div class="gorsel"><span class="grup">${tane(a - b)}${tane(b, 'gitti')}</span></div>`;
  }

  function cevapla(btn) {
    const c = +btn.dataset.c;
    if (c === st.cevap) {
      btn.classList.add('dogru');
      Ses.dogru();
      if (st.ilkDeneme) st.puan++;
      st.el.querySelector('.soru-isaret').textContent = c;
      st.el.querySelectorAll('.cevap').forEach(x => x.disabled = true);
      st.no++;
      st.zamanlar.push(setTimeout(yeniSoru, 900));
    } else {
      st.ilkDeneme = false;
      btn.classList.add('yanlis');
      btn.disabled = true;
      Ses.yanlis();
    }
  }

  function bitti() {
    const mesaj = st.puan === SORU_SAYISI ? 'Mükemmel! Hepsi doğru!'
      : st.puan >= 7 ? 'Harika iş çıkardın!'
      : 'Aferin! Devam edelim mi?';
    OP.kutla(mesaj, st.puan, menu);
  }

  OP.kaydet({ id: 'matematik', ad: 'Matematik', emoji: '🔢', renk: '#0984e3', baslat });
})();
