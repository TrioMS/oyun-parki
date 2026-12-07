'use strict';
// Kabuk: ana ekran, gezinme, yıldızlar, kutlama. Her oyun OP.kaydet() ile eklenir:
//   { id, ad, emoji, renk, baslat(el) -> temizle() }
const OP = {
  isim: 'Ilgaz',
  oyunlar: [],
  temizle: null,
  acikId: '',

  kaydet(oyun) { this.oyunlar.push(oyun); },

  yildiz() { return parseInt(localStorage.getItem('op_yildiz') || '0', 10); },
  yildizEkle(n) {
    if (!n) return;
    localStorage.setItem('op_yildiz', this.yildiz() + n);
    this.yildizYaz(true);
  },
  yildizYaz(zipla) {
    document.getElementById('yildiz').textContent = this.yildiz();
    if (zipla) {
      const k = document.getElementById('yildiz-kutu');
      k.classList.remove('zipla');
      void k.offsetWidth;
      k.classList.add('zipla');
    }
  },

  karistir(dizi) {
    for (let i = dizi.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [dizi[i], dizi[j]] = [dizi[j], dizi[i]];
    }
    return dizi;
  },
  rastgele(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  sec(dizi) { return dizi[Math.floor(Math.random() * dizi.length)]; },

  kutla(mesaj, yildiz, sonra) {
    const k = document.getElementById('kutlama');
    const konfeti = Array.from({ length: 30 }, () =>
      `<span style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 1.2).toFixed(2)}s;` +
      `animation-duration:${(2 + Math.random() * 1.5).toFixed(2)}s">${OP.sec(['🎉', '⭐', '🎈', '✨', '🌟'])}</span>`
    ).join('');
    k.innerHTML = `<div class="konfeti">${konfeti}</div>
      <div class="kutlama-kart">
        <div class="kutlama-em">🏆</div>
        <div class="kutlama-isim">Bravo ${OP.isim}!</div>
        <div class="kutlama-yazi">${mesaj}</div>
        ${yildiz ? `<div class="kutlama-yildiz">+${yildiz} ⭐</div>` : ''}
        <button class="buyuk-btn bas" id="k-tamam">Tamam</button>
      </div>`;
    k.classList.remove('gizli');
    Ses.kazan();
    setTimeout(() => Ses.soyle(`Bravo ${OP.isim}!`), 600);
    if (yildiz) OP.yildizEkle(yildiz);
    document.getElementById('k-tamam').onclick = () => {
      Ses.tik();
      kutlamaKapat();
      if (sonra) sonra();
    };
  },
};

function kutlamaKapat() {
  const k = document.getElementById('kutlama');
  k.classList.add('gizli');
  k.innerHTML = '';
}

function oyunuKapat() {
  if (OP.temizle) {
    try { OP.temizle(); } catch (e) { console.error(e); }
    OP.temizle = null;
  }
  kutlamaKapat();
}

function evAc() {
  oyunuKapat();
  OP.acikId = '';
  document.getElementById('baslik').textContent = `Merhaba ${OP.isim}! 👋`;
  document.getElementById('geri').classList.add('gizli');
  const ekran = document.getElementById('ekran');
  // Bölümler: bolum'u olmayanlar Oyunlar, bolum: 'bilsem' olanlar BİLSEM başlığı altında
  const kutucuk = o => `<button class="kutucuk bas" style="--r:${o.renk}" data-id="${o.id}"><span class="em">${o.emoji}</span>${o.ad}</button>`;
  const BOLUMLER = [['', '🎮 Oyunlar'], ['bilsem', '🦉 Bilge Baykuş']];
  ekran.innerHTML = `<div class="ana">${BOLUMLER.map(([b, baslik]) => {
    const liste = OP.oyunlar.filter(o => (o.bolum || '') === b);
    return liste.length ? `<h3 class="bolum-baslik">${baslik}</h3>${liste.map(kutucuk).join('')}` : '';
  }).join('')}</div>`;
  ekran.querySelectorAll('.kutucuk').forEach(b => b.onclick = () => {
    if (OP.geriBekliyor) return;
    Ses.tik();
    history.pushState({ oyun: b.dataset.id }, '', '#' + b.dataset.id);
    oyunAc(b.dataset.id);
  });
}

function oyunAc(id) {
  const oyun = OP.oyunlar.find(o => o.id === id);
  if (!oyun) return evAc();
  oyunuKapat();
  document.getElementById('baslik').textContent = oyun.ad;
  document.getElementById('geri').classList.remove('gizli');
  const ekran = document.getElementById('ekran');
  ekran.innerHTML = '';
  OP.acikId = id;
  OP.temizle = oyun.baslat(ekran) || null;
}

// Ekran zaten adresle uyumluysa yeniden kurma (geri tuşu + hızlı dokunma yarışı)
window.addEventListener('popstate', () => {
  OP.geriBekliyor = false;
  const id = location.hash.slice(1);
  if (id === OP.acikId) return;
  if (id) oyunAc(id); else evAc();
});

document.addEventListener('DOMContentLoaded', () => {
  OP.yildizYaz(false);

  const sesBtn = document.getElementById('ses-btn');
  sesBtn.textContent = Ses.acik() ? '🔊' : '🔇';
  sesBtn.onclick = () => {
    sesBtn.textContent = Ses.degistir() ? '🔊' : '🔇';
    Ses.tik();
  };

  document.getElementById('geri').onclick = () => {
    Ses.tik();
    const gecmisVar = history.state && history.state.oyun;
    evAc();
    if (gecmisVar) {
      // Geri gidiş bitmeden açılan oyun, gelen popstate ile kapanmasın
      OP.geriBekliyor = true;
      setTimeout(() => { OP.geriBekliyor = false; }, 1000);
      history.back();
    }
    else history.replaceState(null, '', location.pathname);
  };

  // Çift dokunma / iki parmak yakınlaştırma uygulama hissini bozmasın
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('contextmenu', e => e.preventDefault());

  // Doğrudan #oyun ile açılırsa geri tuşu ana ekrana dönsün
  const id = location.hash.slice(1);
  if (id && OP.oyunlar.some(o => o.id === id)) {
    history.replaceState(null, '', location.pathname);
    history.pushState({ oyun: id }, '', '#' + id);
    oyunAc(id);
  } else {
    evAc();
  }

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});
