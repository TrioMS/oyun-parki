'use strict';
// Müzik: "Tekrarla" (yanan notaları sırayla tekrar et, her turda bir nota eklenir) ve
// "Ksilofon" (serbest çal ya da ışığı takip ederek bir şarkı çal).
(function () {
  const NOTA = [
    { ad: 'Do', f: 523.25, renk: '#e74c3c' }, { ad: 'Re', f: 587.33, renk: '#ff8c1a' },
    { ad: 'Mi', f: 659.25, renk: '#f1c40f' }, { ad: 'Fa', f: 698.46, renk: '#2ecc71' },
    { ad: 'Sol', f: 783.99, renk: '#1abc9c' }, { ad: 'La', f: 880.0, renk: '#3498db' },
    { ad: 'Si', f: 987.77, renk: '#6c5ce7' }, { ad: 'Do', f: 1046.5, renk: '#e84393' },
  ];
  const TEKRAR_TUS = [0, 2, 4, 7]; // Do Mi Sol Do: kulağa hoş gelen dört nota
  // Geleneksel çocuk ezgileri (telifsiz); sayılar NOTA dizisindeki sıra
  const SARKI = [
    { ad: 'Küçük Yıldız', n: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0, 4, 4, 3, 3, 2, 2, 1, 4, 4, 3, 3, 2, 2, 1, 0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0] },
    { ad: "Ali Baba'nın Çiftliği", n: [0, 0, 0, 4, 5, 5, 4, 2, 2, 1, 1, 0] },
  ];
  let st;

  function baslat(el) {
    st = { el, zamanlar: [] };
    menu();
    return durdur;
  }

  function durdur() {
    st.zamanlar.forEach(clearTimeout);
    st.zamanlar = [];
  }

  const sonra = (fn, ms) => st.zamanlar.push(setTimeout(fn, ms));
  const enIyi = () => parseInt(localStorage.getItem('op_muzik_en') || '0', 10);

  function menu() {
    durdur();
    st.el.innerHTML = `<div class="secim">
      <h2>Müzik zamanı!</h2>
      <div class="secim-izgara">
        <button class="kutucuk bas" style="--r:#e84393" data-mod="tekrar"><span class="em">🎶</span>Tekrarla
          <small>${enIyi() ? `Rekor: ${enIyi()} nota` : 'Işıkları hatırla'}</small></button>
        <button class="kutucuk bas" style="--r:#0984e3" data-mod="ksilofon"><span class="em">🎹</span>Ksilofon
          <small>Çal ve şarkı öğren</small></button>
      </div>
    </div>`;
    st.el.querySelector('[data-mod="tekrar"]').onclick = () => { Ses.tik(); tekrarBasla(); };
    st.el.querySelector('[data-mod="ksilofon"]').onclick = () => { Ses.tik(); ksilofon(); };
  }

  function yak(tus, i, ms = 380) {
    Ses.nota(NOTA[i].f);
    tus.classList.add('yanik');
    sonra(() => tus.classList.remove('yanik'), ms);
  }

  // ---------- Tekrarla ----------
  function tekrarBasla() {
    st.dizi = [];
    st.el.innerHTML = `<div class="muzik">
      <div class="muzik-durum"><span class="rozet">🎵 <b id="m-uzun">0</b></span><span id="m-mesaj" class="muzik-mesaj"></span></div>
      <div class="pedlar">${TEKRAR_TUS.map((n, i) =>
        `<button class="ped" data-i="${i}" style="--c:${NOTA[n].renk}">${NOTA[n].ad}</button>`).join('')}</div>
    </div>`;
    st.pedlar = [...st.el.querySelectorAll('.ped')];
    st.pedlar.forEach(p => p.addEventListener('pointerdown', e => { e.preventDefault(); pedBas(+p.dataset.i); }));
    sonra(yeniTur, 600);
  }

  function mesaj(m) { st.el.querySelector('#m-mesaj').textContent = m; }

  function yeniTur() {
    st.dizi.push(OP.rastgele(0, 3));
    st.sira = 0;
    st.dinliyor = false;
    st.el.querySelector('#m-uzun').textContent = st.dizi.length;
    mesaj('👀 Dinle ve izle...');
    const hiz = Math.max(320, 650 - st.dizi.length * 30);
    st.dizi.forEach((p, i) => sonra(() => yak(st.pedlar[p], TEKRAR_TUS[p], hiz * 0.7), 300 + i * hiz));
    sonra(() => { st.dinliyor = true; mesaj('👆 Şimdi sen çal!'); }, 300 + st.dizi.length * hiz);
  }

  function pedBas(p) {
    if (!st.dinliyor) return;
    yak(st.pedlar[p], TEKRAR_TUS[p]);
    if (p !== st.dizi[st.sira]) {
      st.dinliyor = false;
      Ses.yanlis();
      const bilinen = st.dizi.length - 1;
      if (bilinen > enIyi()) localStorage.setItem('op_muzik_en', bilinen);
      sonra(() => OP.kutla(bilinen ? `${bilinen} notalık melodiyi hatırladın!` : 'Bir daha deneyelim!',
        Math.max(1, Math.floor(bilinen / 2)), menu), 500);
      return;
    }
    st.sira++;
    if (st.sira === st.dizi.length) {
      st.dinliyor = false;
      mesaj('🌟 Süper!');
      sonra(yeniTur, 1000);
    }
  }

  // ---------- Ksilofon ----------
  function ksilofon() {
    durdur();
    st.sarki = null;
    st.el.innerHTML = `<div class="muzik">
      <div class="muzik-durum">${SARKI.map((s, i) =>
        `<button class="segment-btn bas" data-s="${i}">🎵 ${s.ad}</button>`).join('')}
        <span id="m-mesaj" class="muzik-mesaj">Serbest çal!</span></div>
      <div class="ksilofon">${NOTA.map((n, i) =>
        `<button class="cubuk" data-i="${i}" style="--c:${n.renk};--b:${100 - i * 6}%">${n.ad}</button>`).join('')}</div>
    </div>`;
    const cubuklar = [...st.el.querySelectorAll('.cubuk')];
    cubuklar.forEach(c => c.addEventListener('pointerdown', e => {
      e.preventDefault();
      const i = +c.dataset.i;
      yak(c, i, 200);
      if (st.sarki) sarkiAdim(cubuklar, i);
    }));
    st.el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.sarki = SARKI[+b.dataset.s];
      st.adim = 0;
      mesaj(`Parlayan çubuğa vur: ${st.sarki.ad}`);
      isaretle(cubuklar);
    });
  }

  function isaretle(cubuklar) {
    cubuklar.forEach(c => c.classList.remove('sirada'));
    if (st.sarki) cubuklar[st.sarki.n[st.adim]].classList.add('sirada');
  }

  function sarkiAdim(cubuklar, i) {
    if (i !== st.sarki.n[st.adim]) return; // yanlış çubuk sadece çalar, şarkı beklemeye devam eder
    st.adim++;
    if (st.adim === st.sarki.n.length) {
      const ad = st.sarki.ad;
      st.sarki = null;
      isaretle(cubuklar);
      mesaj('Serbest çal!');
      sonra(() => OP.kutla(`${ad} şarkısını çaldın! 🎶`, 2), 500);
      return;
    }
    isaretle(cubuklar);
  }

  OP.kaydet({ id: 'muzik', ad: 'Müzik', emoji: '🎵', renk: '#a55eea', baslat });
})();
