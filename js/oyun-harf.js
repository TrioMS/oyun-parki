'use strict';
// Harf Avı: (1) balonlar arasında söylenen harfi bul, (2) resmin ilk harfini seç.
// Büyük harfe çevirirken 'tr-TR' şart: i -> İ, ı -> I.
(function () {
  const ALFABE = [...'abcçdefgğhıijklmnoöprsştuüvyz'];
  const AD = {
    a: 'a', b: 'be', c: 'ce', 'ç': 'çe', d: 'de', e: 'e', f: 'fe', g: 'ge', 'ğ': 'yumuşak ge', h: 'he',
    'ı': 'ı', i: 'i', j: 'je', k: 'ke', l: 'le', m: 'me', n: 'ne', o: 'o', 'ö': 'ö', p: 'pe', r: 're',
    s: 'se', 'ş': 'şe', t: 'te', u: 'u', 'ü': 'ü', v: 've', y: 'ye', z: 'ze',
  };
  // Çocukların karıştırdığı harfler; çeldirici olarak öncelikle bunlar konur
  const BENZER = {
    b: 'dp', d: 'bp', p: 'bd', c: 'ç', 'ç': 'c', g: 'ğ', 'ğ': 'g', 'ı': 'i', i: 'ı',
    o: 'ö', 'ö': 'o', s: 'ş', 'ş': 's', u: 'ü', 'ü': 'u', m: 'n', n: 'm',
  };
  const KELIME = [
    ['arı', '🐝'], ['araba', '🚗'], ['ayı', '🐻'], ['ağaç', '🌳'],
    ['balık', '🐟'], ['balon', '🎈'], ['bebek', '👶'], ['bulut', '☁️'],
    ['civciv', '🐥'], ['ceket', '🧥'],
    ['çilek', '🍓'], ['çiçek', '🌸'], ['çanta', '👜'],
    ['dondurma', '🍦'], ['dinozor', '🦖'], ['domates', '🍅'],
    ['elma', '🍎'], ['ev', '🏠'], ['ekmek', '🍞'],
    ['fil', '🐘'], ['fare', '🐭'],
    ['güneş', '☀️'], ['gemi', '🚢'], ['gözlük', '👓'],
    ['havuç', '🥕'], ['horoz', '🐓'], ['hediye', '🎁'],
    ['ıspanak', '🥬'],
    ['inek', '🐄'], ['istakoz', '🦞'],
    ['kedi', '🐱'], ['kalem', '✏️'], ['kurbağa', '🐸'], ['kitap', '📖'],
    ['limon', '🍋'], ['lale', '🌷'],
    ['muz', '🍌'], ['maymun', '🐵'], ['mantar', '🍄'],
    ['nota', '🎵'],
    ['otobüs', '🚌'], ['olta', '🎣'],
    ['ördek', '🦆'], ['örümcek', '🕷️'],
    ['peynir', '🧀'], ['pasta', '🎂'], ['penguen', '🐧'],
    ['roket', '🚀'], ['robot', '🤖'],
    ['saat', '⏰'], ['salyangoz', '🐌'], ['süt', '🥛'],
    ['şemsiye', '☂️'], ['şapka', '👒'], ['şeker', '🍬'],
    ['tavşan', '🐰'], ['top', '⚽'], ['tren', '🚂'],
    ['uçak', '✈️'], ['uğur böceği', '🐞'],
    ['üzüm', '🍇'],
    ['vapur', '⛴️'],
    ['yıldız', '⭐'], ['yumurta', '🥚'], ['yılan', '🐍'],
    ['zürafa', '🦒'], ['zebra', '🦓'],
  ];
  const BALON_RENK = ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fd79a8', '#fab1a0', '#81ecec'];
  const BUL_TUR = 6, ILK_SORU = 8, BALON = 12;
  let st;

  function baslat(el) {
    st = { el, buyuk: localStorage.getItem('op_harf_buyuk') === '1', zamanlar: [] };
    menu();
    return () => {
      st.zamanlar.forEach(clearTimeout);
      if (window.speechSynthesis) speechSynthesis.cancel();
    };
  }

  const sonra = (fn, ms) => st.zamanlar.push(setTimeout(fn, ms));
  const yaz = h => st.buyuk ? h.toLocaleUpperCase('tr-TR') : h;

  // Hedef dışındaki harflerden n tane; varsa karıştırılan harfler önce
  function celdirici(hedef, n, haric = []) {
    const benzer = [...(BENZER[hedef] || '')].filter(h => !haric.includes(h));
    const diger = OP.karistir(ALFABE.filter(h => h !== hedef && !benzer.includes(h) && !haric.includes(h)));
    return [...benzer, ...diger].slice(0, n);
  }

  function menu() {
    st.el.innerHTML = `<div class="secim">
      <h2>Hangi harf oyunu?</h2>
      <div class="secim-izgara">
        <button class="kutucuk bas" style="--r:#fd79a8" data-mod="bul"><span class="em">🎈</span>Harfi Bul</button>
        <button class="kutucuk bas" style="--r:#00b894" data-mod="ilk"><span class="em">🍎</span>İlk Harf</button>
      </div>
      <div class="segment">
        <button data-buyuk="0" class="${st.buyuk ? '' : 'secili'}">abc</button>
        <button data-buyuk="1" class="${st.buyuk ? 'secili' : ''}">ABC</button>
      </div>
    </div>`;
    st.el.querySelector('[data-mod="bul"]').onclick = () => { Ses.tik(); st.no = 0; st.puan = 0; st.son = ''; bulTuru(); };
    st.el.querySelector('[data-mod="ilk"]').onclick = () => { Ses.tik(); st.no = 0; st.puan = 0; st.kullanilan = []; ilkSoru(); };
    st.el.querySelectorAll('[data-buyuk]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.buyuk = b.dataset.buyuk === '1';
      localStorage.setItem('op_harf_buyuk', st.buyuk ? '1' : '0');
      st.el.querySelectorAll('[data-buyuk]').forEach(x => x.classList.toggle('secili', x === b));
    });
  }

  const ilerleme = (toplam) => `<div class="ilerleme">${Array.from({ length: toplam }, (_, i) =>
    `<i class="${i < st.no ? 'tamam' : i === st.no ? 'simdi' : ''}"></i>`).join('')}</div>`;

  // ---------- Harfi Bul ----------
  function bulTuru() {
    if (st.no >= BUL_TUR) {
      return OP.kutla(st.puan === BUL_TUR ? 'Harf avcısı oldun! 🎯' : 'Aferin, harfleri buldun!', Math.max(1, st.puan), menu);
    }
    let hedef;
    do { hedef = OP.sec(ALFABE.filter(h => h !== 'ğ')); } while (hedef === st.son);
    st.son = hedef;
    st.hedef = hedef;
    st.hata = false;
    const adet = OP.rastgele(3, 4);
    st.kalan = adet;
    const harfler = OP.karistir([...Array(adet).fill(hedef), ...celdirici(hedef, BALON - adet)]);

    st.el.innerHTML = `<div class="harf-oyun">
      ${ilerleme(BUL_TUR)}
      <div class="harf-gorev">
        <span class="harf-hedef">${yaz(hedef)}</span>
        <span>harfini bul!</span>
        <span class="rozet">🎈 <b id="kalan">${adet}</b></span>
        <button class="yuvarlak oku" aria-label="Oku">🔈</button>
      </div>
      <div class="balonlar">${harfler.map((h, i) =>
        `<button class="balon bas" data-h="${h}" style="--c:${BALON_RENK[i % BALON_RENK.length]};--g:${(i % 4) * 0.4}s">${yaz(h)}</button>`).join('')}</div>
    </div>`;

    const oku = () => Ses.soyle(`${AD[hedef]} harfini bul`);
    st.el.querySelector('.oku').onclick = oku;
    oku();
    st.el.querySelectorAll('.balon').forEach(b => b.onclick = () => balonDokun(b));
  }

  function balonDokun(b) {
    if (b.classList.contains('patladi')) return;
    if (b.dataset.h === st.hedef) {
      b.classList.add('patladi');
      Ses.dogru();
      st.kalan--;
      st.el.querySelector('#kalan').textContent = st.kalan;
      if (st.kalan === 0) {
        if (!st.hata) st.puan++;
        st.no++;
        sonra(bulTuru, 900);
      }
    } else {
      st.hata = true;
      Ses.yanlis();
      b.classList.remove('salla');
      void b.offsetWidth;
      b.classList.add('salla');
    }
  }

  // ---------- İlk Harf ----------
  function ilkSoru() {
    if (st.no >= ILK_SORU) {
      return OP.kutla(st.puan === ILK_SORU ? 'Hepsini bildin! 📚' : 'Harika okuyorsun!', Math.max(1, st.puan), menu);
    }
    const [kelime, em] = OP.sec(KELIME.filter(k => !st.kullanilan.includes(k[0])));
    st.kullanilan.push(kelime);
    const ilk = kelime[0];
    st.cevap = ilk;
    st.ilkDeneme = true;
    const secenek = OP.karistir([ilk, ...celdirici(ilk, 3, ['ğ'])]);

    st.el.innerHTML = `<div class="harf-oyun">
      ${ilerleme(ILK_SORU)}
      <div class="ilk-kart">
        <div class="ilk-em">${em}</div>
        <div class="ilk-kelime"><span class="bosluk">?</span>${yaz(kelime.slice(1))}</div>
        <button class="yuvarlak oku" aria-label="Oku">🔈</button>
      </div>
      <div class="cevaplar">${secenek.map(h =>
        `<button class="cevap bas" data-h="${h}">${yaz(h)}</button>`).join('')}</div>
    </div>`;

    st.kelime = kelime;
    const oku = () => Ses.soyle(`${kelime}. ${kelime} hangi harfle başlar?`);
    st.el.querySelector('.oku').onclick = oku;
    oku();
    st.el.querySelectorAll('.cevap').forEach(b => b.onclick = () => ilkCevap(b));
  }

  function ilkCevap(b) {
    if (b.dataset.h === st.cevap) {
      b.classList.add('dogru');
      Ses.dogru();
      if (st.ilkDeneme) st.puan++;
      const bosluk = st.el.querySelector('.bosluk');
      bosluk.textContent = yaz(st.cevap);
      bosluk.classList.add('bulundu');
      st.el.querySelectorAll('.cevap').forEach(x => x.disabled = true);
      Ses.soyle(st.kelime);
      st.no++;
      sonra(ilkSoru, 1400);
    } else {
      st.ilkDeneme = false;
      b.classList.add('yanlis');
      b.disabled = true;
      Ses.yanlis();
    }
  }

  OP.kaydet({ id: 'harf', ad: 'Harf Avı', emoji: '🔤', renk: '#fd79a8', baslat });
})();
