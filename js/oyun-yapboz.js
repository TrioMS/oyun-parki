'use strict';
// Yapboz: resim karışık parçalara bölünür; iki parçaya dokun (ya da birini diğerinin üstüne sürükle) yer değiştirsinler.
// Resimler: kodla çizilen sahneler + Çizim galerisindeki kendi resimleri.
(function () {
  const B = 600; // resim boyu
  const SAHNE = [
    { ad: 'Orman', ust: '#74b9ff', alt: '#55efc4', e: [['☀️', 500, 90, 110], ['🌳', 110, 330, 200], ['🌳', 470, 360, 170], ['🦁', 300, 440, 210], ['🦋', 250, 160, 80], ['🌼', 80, 540, 70], ['🍄', 520, 540, 80]] },
    { ad: 'Deniz', ust: '#0984e3', alt: '#00cec9', e: [['🐳', 400, 150, 200], ['🐠', 140, 300, 130], ['🐙', 330, 420, 170], ['🐚', 90, 530, 90], ['🦀', 520, 530, 100], ['🫧', 160, 110, 80]] },
    { ad: 'Uzay', ust: '#2d3436', alt: '#6c5ce7', e: [['🚀', 170, 360, 210], ['🪐', 440, 160, 190], ['🌙', 110, 100, 110], ['⭐', 300, 80, 60], ['⭐', 540, 380, 50], ['👽', 450, 470, 140]] },
    { ad: 'Çiftlik', ust: '#81ecec', alt: '#78e08f', e: [['🏠', 150, 250, 210], ['☀️', 500, 90, 100], ['🐄', 420, 330, 170], ['🐔', 120, 500, 110], ['🚜', 330, 500, 140], ['🌻', 540, 500, 90]] },
    { ad: 'Dinozor', ust: '#fab1a0', alt: '#e17055', e: [['🌋', 450, 170, 200], ['🦖', 190, 380, 230], ['🦕', 460, 450, 170], ['🌴', 70, 160, 140], ['🥚', 320, 540, 70]] },
    { ad: 'Şehir', ust: '#a29bfe', alt: '#636e72', e: [['🏢', 120, 220, 200], ['🏢', 470, 200, 190], ['🌈', 300, 90, 150], ['🚌', 170, 470, 160], ['🚗', 440, 480, 140], ['🚦', 300, 330, 100]] },
  ];
  const BOYUT = [{ n: 2, ad: '4 parça', yildiz: 1 }, { n: 3, ad: '9 parça', yildiz: 2 }, { n: 4, ad: '16 parça', yildiz: 3 }];
  let st, gozcu;

  function sahneCiz(s) {
    const c = document.createElement('canvas');
    c.width = c.height = B;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, B);
    g.addColorStop(0, s.ust);
    g.addColorStop(1, s.alt);
    x.fillStyle = g;
    x.fillRect(0, 0, B, B);
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    for (const [em, ex, ey, boy] of s.e) {
      x.font = `${boy}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      x.fillText(em, ex, ey);
    }
    return c.toDataURL('image/jpeg', 0.9);
  }

  // Galeri resimleri 4:3; ortadan kare kesilir
  function kareKes(src) {
    return new Promise(coz => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = B;
        const k = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - k) / 2, (img.height - k) / 2, k, k, 0, 0, B, B);
        coz(c.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => coz(null);
      img.src = src;
    });
  }

  function baslat(el) {
    st = { el, n: parseInt(localStorage.getItem('op_yapboz_n') || '3', 10), zamanlar: [] };
    st.sahneler = SAHNE.map(s => ({ ad: s.ad, src: sahneCiz(s) }));
    menu();
    return () => {
      st.kapali = true;
      st.zamanlar.forEach(clearTimeout);
      if (gozcu) gozcu.disconnect();
      gozcu = null;
    };
  }

  async function menu() {
    if (gozcu) { gozcu.disconnect(); gozcu = null; }
    let galeri = [];
    try { galeri = JSON.parse(localStorage.getItem('op_galeri') || '[]'); } catch (e) { /* bozuk kayıt */ }
    const kendi = (await Promise.all(galeri.slice(-6).reverse().map(kareKes))).filter(Boolean)
      .map(src => ({ ad: 'Benim resmim', src }));
    if (st.kapali) return; // resimler hazırlanırken oyundan çıkıldıysa başka ekranı ezme
    const resimler = [...st.sahneler, ...kendi];

    st.el.innerHTML = `<div class="secim">
      <h2>Bir resim seç</h2>
      <div class="segment">${BOYUT.map(b =>
        `<button data-n="${b.n}" class="${b.n === st.n ? 'secili' : ''}">${b.ad}</button>`).join('')}</div>
      <div class="resim-izgara">${resimler.map((r, i) =>
        `<button class="resim-sec bas" data-r="${i}"><img src="${r.src}" alt=""><span>${r.ad}</span></button>`).join('')}</div>
    </div>`;
    st.el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.n = +b.dataset.n;
      localStorage.setItem('op_yapboz_n', st.n);
      st.el.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('secili', x === b));
    });
    st.el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { Ses.tik(); oyna(resimler[+b.dataset.r].src); });
  }

  function oyna(src) {
    const n = st.n, adet = n * n;
    let dizi;
    // Çözülmüş ya da neredeyse çözülmüş başlamasın
    do { dizi = OP.karistir([...Array(adet).keys()]); } while (dizi.filter((p, i) => p === i).length > Math.floor(adet / 4));
    st.dizi = dizi;
    st.secili = null;

    st.el.innerHTML = `<div class="yapboz">
      <div class="yapboz-tahta" style="--n:${n}"></div>
      <div class="yapboz-yan"><img src="${src}" alt="" class="yapboz-ornek"><button class="buyuk-btn bas" id="yb-menu">🔄 Başka resim</button></div>
    </div>`;
    const tahta = st.el.querySelector('.yapboz-tahta');
    st.parcalar = dizi.map(() => {
      const d = document.createElement('div');
      d.className = 'yb-parca';
      d.style.backgroundImage = `url(${src})`;
      d.style.backgroundSize = `${n * 100}% ${n * 100}%`;
      tahta.appendChild(d);
      return d;
    });
    yerlestir();

    const kok = st.el.querySelector('.yapboz');
    const boyutla = () => {
      const r = kok.getBoundingClientRect();
      const yatay = r.width >= r.height;
      kok.classList.toggle('dikey', !yatay);
      const s = yatay ? Math.min(r.height, r.width - 220) : Math.min(r.width, r.height - 180);
      tahta.style.width = tahta.style.height = Math.max(200, Math.floor(s)) + 'px';
    };
    boyutla();
    gozcu = new ResizeObserver(boyutla);
    gozcu.observe(kok);

    st.el.querySelector('#yb-menu').onclick = () => { Ses.tik(); menu(); };

    let basilan = null;
    tahta.addEventListener('pointerdown', e => {
      const p = e.target.closest('.yb-parca');
      if (!p || p.classList.contains('yerinde')) return;
      e.preventDefault();
      basilan = p;
    });
    tahta.addEventListener('pointerup', e => {
      if (!basilan) return;
      const alt = document.elementFromPoint(e.clientX, e.clientY);
      const hedef = alt && alt.closest('.yb-parca');
      const a = basilan;
      basilan = null;
      if (hedef && hedef !== a && !hedef.classList.contains('yerinde')) return degistir(a, hedef);
      // Dokunma: seç / ikinci dokunuşta değiştir
      if (hedef === a) {
        if (st.secili && st.secili !== a) return degistir(st.secili, a);
        if (st.secili === a) { a.classList.remove('secili'); st.secili = null; return; }
        if (st.secili) st.secili.classList.remove('secili');
        st.secili = a;
        a.classList.add('secili');
        Ses.tik();
      }
    });
  }

  // dizi[i] = i. yuvadaki parçanın asıl yeri
  function yerlestir() {
    const n = st.n;
    st.parcalar.forEach((d, i) => {
      const p = st.dizi[i];
      d.style.backgroundPosition = `${(p % n) * 100 / (n - 1)}% ${Math.floor(p / n) * 100 / (n - 1)}%`;
      d.classList.toggle('yerinde', p === i);
    });
  }

  function degistir(a, b) {
    if (st.secili) st.secili.classList.remove('secili');
    st.secili = null;
    const i = st.parcalar.indexOf(a), j = st.parcalar.indexOf(b);
    [st.dizi[i], st.dizi[j]] = [st.dizi[j], st.dizi[i]];
    yerlestir();
    const yeni = [a, b].filter(d => d.classList.contains('yerinde'));
    if (yeni.length) { Ses.dogru(); yeni.forEach(d => { d.classList.remove('zipla'); void d.offsetWidth; d.classList.add('zipla'); }); } else Ses.tik();
    if (st.dizi.every((p, k) => p === k)) {
      st.el.querySelector('.yapboz-tahta').classList.add('tamam');
      const y = BOYUT.find(x => x.n === st.n).yildiz;
      st.zamanlar.push(setTimeout(() => OP.kutla('Yapbozu tamamladın! 🧩', y, menu), 900));
    }
  }

  OP.kaydet({ id: 'yapboz', ad: 'Yapboz', emoji: '🧩', renk: '#20bf6b', baslat });
})();
