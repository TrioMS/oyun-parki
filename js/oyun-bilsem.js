'use strict';
// BİLSEM hazırlık: hazırlık kaynaklarının 1. sınıf için saydığı görsel soru tipleri.
// MEB tablet sınavının resmî biçimi yayımlanmıyor; prova, kaynakların ortak anlattığı kurallara göre kuruldu:
// ekranda yazı yok, soru üstte / seçenekler altta, dokunmak cevaplar, geri dönüş yok,
// soru süreli (son 10 sn sağ üstte), süre bitince otomatik geçiş, başta örnek sorular.
// Her soru üreteçle oluşturulur: { soru: html, secenek: [svg], dogru: sıra }
(function () {
  const RENK = ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6', '#ff8c1a'];
  const SEKILLER = ['daire', 'kare', 'ucgen', 'yildiz', 'kalp', 'arti'];
  const TIPLER = {
    oruntu: { ad: 'Sıradaki Ne?', em: '🔁', yonerge: 'Sıradaki şekil hangisi?' },
    matris: { ad: 'Kare Bulmaca', em: '🔲', yonerge: 'Soru işaretinin yerine hangisi gelmeli?' },
    benzesim: { ad: 'Sihirli Değişim', em: '🪄', yonerge: 'İlk iki şekil nasıl değiştiyse, soru işaretinin yerine hangisi gelir?' },
    farkli: { ad: 'Farklıyı Bul', em: '👀', yonerge: 'Diğerlerinden farklı olan hangisi?' },
    yansima: { ad: 'Sihirli Ayna', em: '🪞', yonerge: 'Şeklin aynadaki görüntüsü hangisi?' },
    golge: { ad: 'Gölge Avı', em: '🌑', yonerge: 'Bu şeklin gölgesi hangisi?' },
    kup: { ad: 'Küp Kulesi', em: '🧊', yonerge: 'Burada kaç küp var? Arkada saklananları da say.' },
    desen: { ad: 'Eksik Parça', em: '🧩', yonerge: 'Boşluğa hangi parça gelmeli?' },
    sifre: { ad: 'Şifre Çöz', em: '🔐', yonerge: 'Her şeklin bir sayısı var. Alttaki şekillerin şifresi hangisi?' },
    denge: { ad: 'Meyve Terazisi', em: '⚖️', yonerge: 'Teraziler dengede. Soru işaretinin yerine hangisi gelmeli?' },
    gorunum: { ad: 'Kuş Bakışı', em: '🦅', yonerge: 'Bu yapıya tam yukarıdan bakınca nasıl görünür?' },
    dondurme: { ad: 'Dönen Küpler', em: '🔄', yonerge: 'Bu küp yapısını döndürürsek hangisine benzer?' },
    katlama: { ad: 'Kâğıt Katlama', em: '📄', yonerge: 'Kâğıt katlandı ve delindi. Kâğıdı açınca nasıl görünür?' },
    parca: { ad: 'Parça Birleştir', em: '🔗', yonerge: 'Bu parçaları birleştirirsek hangi şekli yaparız?' },
    sayi: { ad: 'Sayı Treni', em: '🚂', yonerge: 'Vagonlardaki sayılar bir kurala göre dizilmiş. Soru işaretinin yerine hangi sayı gelir?' },
    hafiza: { ad: 'Aklında Tut', em: '🃏', yonerge: 'Az önce ne gördün?' },
    sinif: { ad: 'Grubunu Bul', em: '🧺', yonerge: 'Sepettekiler aynı gruptan. Hangisi bu sepete girer?' },
    dikkat: { ad: 'Dikkat Avı', em: '🔍', yonerge: 'Resimlere dikkatle bak.' },
    sayimat: { ad: 'Sayı Tablosu', em: '🔢', yonerge: 'Tablodaki şekillerin sayısı bir kurala göre değişiyor. Soru işaretinin yerine hangisi gelir?' },
    saat: { ad: 'Saat Dizisi', em: '⏰', yonerge: 'Saatler bir kurala göre ilerliyor. Sıradaki saat hangisi?' },
    yuruyen: { ad: 'Yürüyen Yıldız', em: '🌟', yonerge: 'Yıldız her adımda yer değiştiriyor. Sıradaki resim hangisi?' },
    ustuste: { ad: 'Üst Üste', em: '🪟', yonerge: 'İki şeffaf kartı üst üste koyarsak nasıl görünür?' },
  };
  const SINAV_SURE = 45; // saniye; resmî süre açıklanmıyor
  // Prova uzunluğu oyun türü sayısına bağlı: kısa = her tür bir kez, uzun = her tür iki kez
  const TUR_K = Object.keys(TIPLER).length, TUR_U = 2 * TUR_K;
  const yonerge = s => s.yonerge || TIPLER[s.tip].yonerge; // bazı turlar kendi yönergesini getirir

  // Yanlış cevapta doğrunun mantığını anlatmak için adlar
  const RENK_AD = { '#e74c3c': 'kırmızı', '#3498db': 'mavi', '#f1c40f': 'sarı', '#2ecc71': 'yeşil', '#9b59b6': 'mor', '#ff8c1a': 'turuncu' };
  const SEKIL_AD = { daire: 'daire', kare: 'kare', ucgen: 'üçgen', yildiz: 'yıldız', kalp: 'kalp', arti: 'artı', ok: 'ok' };
  const YON_AD = { 0: 'yukarıyı', 45: 'sağ üstü', 90: 'sağı', 135: 'sağ altı', 180: 'aşağıyı', 225: 'sol altı', 270: 'solu', 315: 'sol üstü' };
  const BOY_AD = { 0.55: 'küçük', 0.8: 'orta boy', 1.05: 'büyük' };
  const MEYVE_AD = { '🍉': 'karpuz', '🍍': 'ananas', '🍌': 'muz', '🍎': 'elma', '🍓': 'çilek', '🥕': 'havuç', '🍒': 'kiraz' };
  const donus = a => (a === 180 ? 'yarım tur' : a === 90 ? 'çeyrek tur saat yönünde' : a === 270 ? 'çeyrek tur saatin tersine' : `${a} derece`);
  function ad(f) {
    if (f.n) return `${f.n} nokta`;
    if (f.s === 'ok') return `${RENK_AD[f.r]}, ${YON_AD[(f.d || 0) % 360]} gösteren ok`;
    return `${f.b ? BOY_AD[f.b] + ' ' : ''}${RENK_AD[f.r]} ${SEKIL_AD[f.s]}${f.ic ? `, içinde ${RENK_AD[f.ic.r]} ${SEKIL_AD[f.ic.s]}` : ''}`;
  }

  // ---------- Çizim yardımcıları ----------
  function cokgen(n, r, bas = -90, ic = 0) {
    const k = ic ? n * 2 : n;
    return Array.from({ length: k }, (_, i) => {
      const rr = ic && i % 2 ? ic : r, a = (bas + i * 360 / k) * Math.PI / 180;
      return `${(50 + rr * Math.cos(a)).toFixed(1)},${(52 + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  }
  function sekil(s, r) {
    const f = `fill="${r}" stroke="#2d3436" stroke-width="2.5" stroke-linejoin="round"`;
    switch (s) {
      case 'daire': return `<circle cx="50" cy="50" r="31" ${f}/>`;
      case 'kare': return `<rect x="21" y="21" width="58" height="58" rx="3" ${f}/>`;
      case 'ucgen': return `<polygon points="50,16 85,80 15,80" ${f}/>`;
      case 'yildiz': return `<polygon points="${cokgen(5, 35, -90, 15)}" ${f}/>`;
      case 'kalp': return `<path d="M50 81C26 65 13 49 21 32C29 18 46 20 50 34C54 20 71 18 79 32C87 49 74 65 50 81Z" ${f}/>`;
      case 'arti': return `<path d="M40 18h20v22h22v20h-22v22h-20v-22h-22v-20h22z" ${f}/>`;
      case 'ok': return `<path d="M50 14L80 46H61V86H39V46H20Z" ${f}/>`;
    }
    return '';
  }
  const NOKTA_YER = {
    1: [[50, 50]], 2: [[32, 32], [68, 68]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]],
    5: [[30, 30], [70, 30], [50, 50], [30, 70], [70, 70]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]],
    7: [[30, 26], [70, 26], [30, 50], [50, 50], [70, 50], [30, 74], [70, 74]],
    8: [[26, 26], [50, 26], [74, 26], [26, 50], [74, 50], [26, 74], [50, 74], [74, 74]],
    9: [[26, 26], [50, 26], [74, 26], [26, 50], [50, 50], [74, 50], [26, 74], [50, 74], [74, 74]],
  };

  // Figür: { s, r, d(dönüş), b(boy), ic:{s,r} } | { n(nokta sayısı), r } | { p(poliomino), siluet }
  function fig(f) {
    if (f.p) return poliSvg(f.p, f.siluet);
    if (f.n) return `<rect x="10" y="10" width="80" height="80" rx="10" fill="#fff" stroke="#2d3436" stroke-width="2"/>` +
      NOKTA_YER[f.n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${f.r}" stroke="#2d3436" stroke-width="1.5"/>`).join('');
    let ic = sekil(f.s, f.r);
    if (f.ic) ic += `<g transform="translate(50 52) scale(.42) translate(-50 -50)">${sekil(f.ic.s, f.ic.r)}</g>`;
    return `<g transform="rotate(${f.d || 0} 50 50) translate(50 50) scale(${f.b || 1}) translate(-50 -50)">${ic}</g>`;
  }
  function anahtar(f) {
    if (f.p) return 'P' + pAnahtar(f.p) + (f.siluet ? 's' : '');
    if (f.n) return 'N' + f.n + f.r;
    return [f.s, f.r, (f.d || 0) % 360, f.b || 1, f.ic ? f.ic.s + f.ic.r : ''].join('|');
  }
  const svg = (ic, vb = '0 0 100 100') => `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${ic}</svg>`;
  const kutu = (ic, vb) => `<div class="bs-kutu">${svg(ic, vb)}</div>`;
  const BOS = '<div class="bs-kutu bs-bos">?</div>';
  const OK = '<div class="bs-ok">➜</div>';

  // Doğru + aday listesinden (sırayla öncelikli gruplar) birbirinden farklı n seçenek
  function secenekKur(dogru, gruplar, n = 4) {
    const gorulen = new Set([anahtar(dogru)]), yanlis = [];
    for (const g of gruplar) {
      for (const a of OP.karistir(g.slice())) {
        if (yanlis.length >= n - 1) break;
        const k = anahtar(a);
        if (!gorulen.has(k)) { gorulen.add(k); yanlis.push(a); }
      }
    }
    if (yanlis.length < n - 1) return null;
    const hepsi = OP.karistir([dogru, ...yanlis]);
    return { secenek: hepsi.map(f => svg(fig(f))), dogru: hepsi.indexOf(dogru) };
  }

  function varyant(f) {
    const v = [];
    if (f.n) {
      [f.n - 1, f.n + 1, f.n + 2, f.n - 2].filter(x => x >= 1 && x <= 9).forEach(n => v.push({ ...f, n }));
      return v;
    }
    RENK.forEach(r => v.push({ ...f, r }));
    SEKILLER.forEach(s => v.push({ ...f, s }));
    if (f.s === 'ok') [45, 90, 135, 180, 270].forEach(a => v.push({ ...f, d: ((f.d || 0) + a) % 360 }));
    if (f.b) [0.55, 0.8, 1.05].forEach(b => v.push({ ...f, b }));
    if (f.ic) RENK.forEach(r => v.push({ ...f, ic: { ...f.ic, r } }));
    return v;
  }

  // ---------- Poliomino (yansıma, döndürme, gölge) ----------
  function pDonustur(p, fn) { return { ...p, h: p.h.map(([x, y]) => fn(x, y, p.N)) }; }
  const pDon = p => pDonustur(p, (x, y, N) => [N - 1 - y, x]);
  const pAyna = p => pDonustur(p, (x, y, N) => [N - 1 - x, y]);
  const pDikey = p => pDonustur(p, (x, y, N) => [x, N - 1 - y]);
  function pAnahtar(p) {
    const mx = Math.min(...p.h.map(c => c[0])), my = Math.min(...p.h.map(c => c[1]));
    return p.h.map(([x, y], i) => `${x - mx},${y - my}${i === p.nokta ? '*' : ''}`).sort().join(';');
  }
  function pUret(N, n, noktali) {
    for (let t = 0; t < 400; t++) {
      const h = [[Math.floor(N / 2), Math.floor(N / 2)]];
      while (h.length < n) {
        const [x, y] = OP.sec(h), [dx, dy] = OP.sec([[1, 0], [-1, 0], [0, 1], [0, -1]]);
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= N || ny >= N || h.some(c => c[0] === nx && c[1] === ny)) continue;
        h.push([nx, ny]);
      }
      const p = { N, h, nokta: noktali ? OP.rastgele(0, n - 1) : -1, r: OP.sec(RENK) };
      const donler = [p, pDon(p), pDon(pDon(p)), pDon(pDon(pDon(p)))].map(pAnahtar);
      // Dönünce kendine benzemeyen ve aynası hiçbir dönüşüne denk gelmeyen şekil
      if (new Set(donler).size === 4 && !donler.includes(pAnahtar(pAyna(p)))) return p;
    }
    return null;
  }
  function poliSvg(p, siluet) {
    const xs = p.h.map(c => c[0]), ys = p.h.map(c => c[1]);
    const mx = Math.min(...xs), my = Math.min(...ys);
    const w = Math.max(...xs) - mx + 1, hh = Math.max(...ys) - my + 1;
    const c = Math.min(26, 80 / Math.max(w, hh));
    const ox = 50 - w * c / 2, oy = 50 - hh * c / 2;
    return p.h.map(([x, y], i) => {
      const X = ox + (x - mx) * c, Y = oy + (y - my) * c;
      if (siluet) return `<rect x="${X - 0.3}" y="${Y - 0.3}" width="${c + 0.6}" height="${c + 0.6}" fill="#2d3436"/>`;
      const renk = p.renkler ? p.renkler[i] : p.r;
      return `<rect x="${X}" y="${Y}" width="${c}" height="${c}" rx="2" fill="${renk}" stroke="#2d3436" stroke-width="1.8"/>` +
        (i === p.nokta ? `<circle cx="${X + c / 2}" cy="${Y + c / 2}" r="${c * 0.22}" fill="#fff" stroke="#2d3436" stroke-width="1.5"/>` : '');
    }).join('');
  }

  // ---------- Küpler ----------
  const KS = 14, KA = KS * 0.866, KB = KS * 0.5;
  function izoNokta(i, j, k) { return [(i - j) * KA, (i + j) * KB - k * KS]; }
  function cerceve(noktalar) {
    const xs = noktalar.map(p => p[0]), ys = noktalar.map(p => p[1]);
    const x0 = Math.min(...xs) - 4, y0 = Math.min(...ys) - 4;
    return `${x0.toFixed(1)} ${y0.toFixed(1)} ${(Math.max(...xs) - x0 + 4).toFixed(1)} ${(Math.max(...ys) - y0 + 4).toFixed(1)}`;
  }
  const yuz = (pts, renk) => `<polygon points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${renk}" stroke="#1e3799" stroke-width="0.7" stroke-linejoin="round"/>`;
  function kupSvg(H) {
    const G = H.length, parca = [], tum = [];
    // Arkadan öne çiz: önde kalan küp arkadakinin üstüne biner
    for (let t = 0; t <= 2 * G - 2; t++) {
      for (let i = 0; i < G; i++) {
        const j = t - i;
        if (j < 0 || j >= G) continue;
        for (let k = 0; k < H[i][j]; k++) {
          const [X, Y] = izoNokta(i, j, k + 1);
          const ust = [[X, Y], [X + KA, Y + KB], [X, Y + 2 * KB], [X - KA, Y + KB]];
          const sol = [[X - KA, Y + KB], [X, Y + 2 * KB], [X, Y + 2 * KB + KS], [X - KA, Y + KB + KS]];
          const sag = [[X, Y + 2 * KB], [X + KA, Y + KB], [X + KA, Y + KB + KS], [X, Y + 2 * KB + KS]];
          parca.push(yuz(ust, '#a5d8ff') + yuz(sol, '#4dabf7') + yuz(sag, '#1c7ed6'));
          tum.push(...ust, ...sol, ...sag);
        }
      }
    }
    return { ic: parca.join(''), vb: cerceve(tum) };
  }
  // Yukarıdan görünüm, küplerle aynı açıda baklava ızgara
  function ustGorunumSvg(dolu, G) {
    const parca = [], tum = [];
    for (let i = 0; i < G; i++) {
      for (let j = 0; j < G; j++) {
        const [X, Y] = izoNokta(i, j, 0);
        const ust = [[X, Y], [X + KA, Y + KB], [X, Y + 2 * KB], [X - KA, Y + KB]];
        tum.push(...ust);
        parca.push(dolu.has(`${i},${j}`) ? yuz(ust, '#1c7ed6') : `<polygon points="${ust.map(p => p.join(',')).join(' ')}" fill="#f1f3f5" stroke="#ced4da" stroke-width="0.6"/>`);
      }
    }
    return svg(parca.join(''), cerceve(tum));
  }

  // ---------- Üreteçler (L = 1 kolay, 2 orta, 3 zor) ----------
  const U = {};

  U.oruntu = L => {
    const S = OP.karistir(SEKILLER.slice()).slice(0, 3), R = OP.karistir(RENK.slice()).slice(0, 3);
    const kur = OP.sec(L === 1 ? ['renk2', 'sekil2', 'sayi'] : L === 2 ? ['sekil3', 'don90', 'azal', 'renk3'] : ['iki', 'don45', 'boy']);
    const yon = OP.sec([1, -1]), bas = OP.rastgele(1, 3);
    const dizi = {
      renk2: i => ({ s: S[0], r: R[i % 2] }),
      sekil2: i => ({ s: S[i % 2], r: R[0] }),
      sayi: i => ({ n: bas + i, r: R[0] }),
      sekil3: i => ({ s: S[i % 3], r: R[i % 3] }),
      renk3: i => ({ s: S[0], r: R[i % 3] }),
      don90: i => ({ s: 'ok', r: R[0], d: (i * 90 * yon + 720) % 360 }),
      azal: i => ({ n: 9 - i, r: R[0] }),
      iki: i => ({ s: S[i % 2], r: R[i % 3] }),
      don45: i => ({ s: 'ok', r: R[i % 2], d: (i * 45 * yon + 720) % 360 }),
      boy: i => ({ s: S[0], r: R[i % 3], b: [0.55, 0.8, 1.05][i % 3] }),
    }[kur];
    const dogru = dizi(5);
    const s = secenekKur(dogru, [[0, 1, 2, 3, 4].map(dizi), varyant(dogru)]);
    if (!s) return null;
    const yonAd = yon > 0 ? 'saat yönünde' : 'saatin tersine';
    const kural = {
      renk2: `Renkler sırayla tekrar ediyor: ${RENK_AD[R[0]]}, ${RENK_AD[R[1]]}, ${RENK_AD[R[0]]}, ${RENK_AD[R[1]]}…`,
      sekil2: `Şekiller sırayla tekrar ediyor: ${SEKIL_AD[S[0]]}, ${SEKIL_AD[S[1]]}, ${SEKIL_AD[S[0]]}, ${SEKIL_AD[S[1]]}…`,
      sayi: 'Her kutuda bir nokta fazla var.',
      sekil3: `Üç şekil hep aynı sırayla tekrar ediyor: ${S.map(x => SEKIL_AD[x]).join(', ')}…`,
      renk3: `Üç renk hep aynı sırayla tekrar ediyor: ${R.map(x => RENK_AD[x]).join(', ')}…`,
      don90: `Ok her adımda çeyrek tur ${yonAd} dönüyor.`,
      azal: 'Her kutuda bir nokta eksiliyor.',
      iki: 'Şekiller ikişerli, renkler üçerli sırayla tekrar ediyor. Şekle ve renge ayrı ayrı bak.',
      don45: `Ok her adımda biraz, yarım çeyrek tur ${yonAd} dönüyor. Renkler de sırayla değişiyor.`,
      boy: 'Şekil küçük, orta, büyük diye sırayla büyüyor; renkler de sırayla değişiyor.',
    }[kur];
    return { soru: `<div class="bs-dizi">${[0, 1, 2, 3, 4].map(i => kutu(fig(dizi(i)))).join('')}${BOS}</div>`, ...s, aciklama: `${kural} Sıradaki: ${ad(dogru)}.` };
  };

  U.matris = L => {
    const N = L === 1 ? 2 : 3;
    const S = OP.karistir(SEKILLER.slice()).slice(0, N), R = OP.karistir(RENK.slice()).slice(0, N);
    const tur = L === 3 ? 'latin' : L === 2 && Math.random() < 0.5 ? 'sutun' : 'duz';
    const hucre = {
      latin: (y, x) => ({ s: S[(y + x) % 3], r: R[(y + 2 * x) % 3] }),
      sutun: (y, x) => ({ s: S[(y + x) % 3], r: R[x] }),
      duz: (y, x) => ({ s: S[y], r: R[x] }),
    }[tur];
    const kural = {
      latin: 'Her satırda ve her sütunda her şekil de her renk de yalnız bir kez var. Eksik olanı bul.',
      sutun: 'Her sütunda renk aynı; her satırda üç şekil de birer kez var.',
      duz: 'Her satırda şekil aynı, her sütunda renk aynı.',
    }[tur];
    const dogru = hucre(N - 1, N - 1);
    const kombin = [];
    S.forEach(s => R.forEach(r => kombin.push({ s, r })));
    const sec = secenekKur(dogru, [kombin, varyant(dogru)]);
    if (!sec) return null;
    const izgara = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) izgara.push(y === N - 1 && x === N - 1 ? BOS : kutu(fig(hucre(y, x))));
    return { soru: `<div class="bs-matris" style="--n:${N}">${izgara.join('')}</div>`, ...sec, aciklama: `${kural} Soru işaretine ${ad(dogru)} gelir.` };
  };

  U.benzesim = L => {
    const R = OP.karistir(RENK.slice()), S = OP.karistir(SEKILLER.slice());
    let A, B, C, D, adaylar;
    const tur = OP.sec(L === 1 ? ['renk', 'boy'] : L === 2 ? ['don', 'icdis', 'sayi'] : ['ayna', 'cift']);
    if (tur === 'renk') { A = { s: S[0], r: R[0] }; B = { s: S[0], r: R[1] }; C = { s: S[1], r: R[0] }; D = { s: S[1], r: R[1] }; }
    if (tur === 'boy') { A = { s: S[0], r: R[0], b: 0.55 }; B = { s: S[0], r: R[0], b: 1.05 }; C = { s: S[1], r: R[1], b: 0.55 }; D = { s: S[1], r: R[1], b: 1.05 }; }
    if (tur === 'don') {
      const a = OP.sec([90, 180, 270]);
      A = { s: 'ok', r: R[0], d: 0 }; B = { s: 'ok', r: R[0], d: a }; C = { s: 'ok', r: R[1], d: 90 }; D = { s: 'ok', r: R[1], d: (90 + a) % 360 };
    }
    if (tur === 'icdis') {
      A = { s: S[0], r: R[0], ic: { s: S[1], r: R[1] } }; B = { s: S[0], r: R[1], ic: { s: S[1], r: R[0] } };
      C = { s: S[2], r: R[2], ic: { s: S[3], r: R[3] } }; D = { s: S[2], r: R[3], ic: { s: S[3], r: R[2] } };
    }
    if (tur === 'sayi') { const k = OP.sec([1, 2]); A = { n: 2, r: R[0] }; B = { n: 2 + k, r: R[0] }; C = { n: 4, r: R[1] }; D = { n: 4 + k, r: R[1] }; }
    if (tur === 'ayna') {
      const p = pUret(3, 4, true), q = pUret(3, 4, true);
      if (!p || !q) return null;
      A = { p }; B = { p: pAyna(p) }; C = { p: q }; D = { p: pAyna(q) };
      adaylar = [[{ p: q }, { p: pDon(q) }, { p: pDon(pDon(q)) }, { p: pDikey(q) }]];
    }
    if (tur === 'cift') {
      const a = OP.sec([90, 180]);
      A = { s: 'ok', r: R[0], d: 0 }; B = { s: 'ok', r: R[1], d: a }; C = { s: 'ok', r: R[2], d: 90 }; D = { s: 'ok', r: R[3], d: (90 + a) % 360 };
      adaylar = [[{ ...D, r: R[2] }, { ...C, r: R[3] }, { ...D, d: 90 + 270 - a }]];
    }
    const sec = secenekKur(D, [...(adaylar || []), [C], varyant(D)]);
    if (!sec) return null;
    const fark = ((B.d || 0) - (A.d || 0) + 360) % 360;
    const neden = {
      renk: `Şekil aynı kalıyor, yalnız rengi değişiyor: ${RENK_AD[R[0]]} olan ${RENK_AD[R[1]]} oluyor.`,
      boy: 'Şekil de rengi de aynı kalıyor, yalnız büyüyor.',
      don: `Rengi aynı kalıyor, ok ${donus(fark)} dönüyor.`,
      icdis: 'İçteki şeklin rengiyle dıştaki şeklin rengi yer değiştiriyor.',
      sayi: `Renk aynı kalıyor, nokta sayısı ${(B.n || 0) - (A.n || 0)} artıyor.`,
      ayna: 'Şekil aynadaki görüntüsü gibi sağ-sol ters çevriliyor.',
      cift: `İki şey birden değişiyor: ok ${donus(fark)} dönüyor ve rengi değişiyor. Üçüncü okun rengi de ${RENK_AD[R[2]]} olandan ${RENK_AD[R[3]]} olana geçiyor.`,
    }[tur];
    const sonuc = D.p ? ' Üçüncü şekli de aynı biçimde ters çevir.' : ` Aynı değişikliği üçüncü şekle yapınca: ${ad(D)}.`;
    return { soru: `<div class="bs-dizi">${kutu(fig(A))}${OK}${kutu(fig(B))}<div class="bs-ara"></div>${kutu(fig(C))}${OK}${BOS}</div>`, ...sec, aciklama: neden + sonuc };
  };

  U.farkli = L => {
    let ayni, farkli, aciklama;
    if (L === 1) {
      const f = { s: OP.sec(SEKILLER), r: OP.sec(RENK) };
      ayni = [f, f, f];
      farkli = OP.sec(varyant(f).filter(v => anahtar(v) !== anahtar(f)));
      aciklama = `Üç tanesi aynı: ${ad(f)}. Farklı olan ${farkli.s !== f.s ? `bir ${SEKIL_AD[farkli.s]}; şekli değişik` : `${RENK_AD[farkli.r]}; rengi değişik`}.`;
    } else {
      aciklama = L === 2
        ? 'Üç şekil tıpatıp aynı. Farklı olan, aynadaki görüntüsü gibi sağ-sol ters çevrilmiş. Beyaz noktanın yerine bak.'
        : 'Üç şekil aynı şeklin döndürülmüş hâli; çevirince üst üste gelirler. Farklı olan ters çevrilmiş; nasıl döndürsen de uymaz.';
      const p = pUret(3, L === 2 ? 4 : 5, true);
      if (!p) return null;
      const donler = [p, pDon(p), pDon(pDon(p)), pDon(pDon(pDon(p)))];
      // Orta: aynı duruşta üç kopya; zor: farklı dönmüş üç kopya. Farklı olan hep aynası.
      ayni = L === 2 ? [p, p, p] : OP.karistir(donler.slice()).slice(0, 3);
      farkli = L === 2 ? pAyna(p) : OP.sec(donler.map(pAyna));
      ayni = ayni.map(q => ({ p: q }));
      farkli = { p: farkli };
    }
    const hepsi = OP.karistir([...ayni, farkli]);
    return { soru: '', secenek: hepsi.map(f => svg(fig(f))), dogru: hepsi.indexOf(farkli), aciklama };
  };

  U.yansima = L => {
    const p = pUret(L === 3 ? 4 : 3, L === 1 ? 3 : L === 2 ? 4 : 6, true);
    if (!p) return null;
    const dogru = { p: pAyna(p) };
    const sec = secenekKur(dogru, [[{ p }, { p: pDikey(p) }, { p: pDon(pDon(p)) }], [{ p: pDon(p) }, { p: pDon(pDon(pDon(p))) }]]);
    if (!sec) return null;
    const ayna = '<div class="bs-ayna"></div>';
    return {
      soru: `<div class="bs-dizi">${kutu(fig({ p }))}${ayna}${BOS}</div>`, ...sec,
      aciklama: 'Aynada sağ ile sol yer değiştirir, üst ile alt aynı kalır. Sağdaki kareler sola, soldakiler sağa geçer; beyaz noktalı kare de karşı tarafa geçer.',
    };
  };

  U.golge = L => {
    const p = pUret(L === 3 ? 4 : 3, L === 1 ? 4 : L === 2 ? 5 : 6, false);
    if (!p) return null;
    p.renkler = p.h.map(() => OP.sec(RENK));
    const siluet = q => ({ p: q, siluet: true });
    const dogru = siluet(p);
    // Kolayda başka şekillerin gölgeleri, zorlaştıkça aynı şeklin ters/dönmüş gölgeleri
    const baska = [1, 2, 3].map(() => pUret(p.N, p.h.length, false)).filter(Boolean).map(siluet);
    const ters = [pAyna(p), pDon(p), pDikey(p), pDon(pDon(p))].map(siluet);
    const sec = secenekKur(dogru, L === 1 ? [baska, ters] : L === 2 ? [[ters[0]], baska, ters] : [ters, baska]);
    if (!sec) return null;
    return {
      soru: `<div class="bs-dizi">${kutu(fig({ p }))}</div>`, ...sec,
      aciklama: `Gölge, şeklin renksiz, simsiyah hâlidir; biçimi hiç değişmez. Şekil ${p.h.length} kareden oluşuyor. Karelerin yerine bak: ters çevrilmiş ya da döndürülmüş gölge uymaz.`,
    };
  };

  U.kup = L => {
    const G = L === 1 ? 2 : 3, maks = L === 1 ? 1 : L === 2 ? 2 : 3;
    let H, top;
    do {
      H = Array.from({ length: G }, () => Array.from({ length: G }, () => OP.rastgele(0, maks)));
      top = H.flat().reduce((a, b) => a + b, 0);
    } while (top < (L === 1 ? 2 : 4) || top > (L === 1 ? 4 : L === 2 ? 8 : 12) || (L > 1 && Math.max(...H.flat()) < 2));
    const k = kupSvg(H);
    const sayilar = OP.karistir([top + 1, top - 1, top + 2, top - 2].filter(n => n > 0)).slice(0, 3);
    const hepsi = OP.karistir([top, ...sayilar]);
    return {
      soru: `<div class="bs-dizi"><div class="bs-kutu bs-genis">${svg(k.ic, k.vb)}</div></div>`,
      secenek: hepsi.map(n => svg(`<text x="50" y="52" class="bs-rakam">${n}</text>`)), dogru: hepsi.indexOf(top),
      aciklama: `Küpleri kule kule say: ${H.flat().filter(Boolean).join(' + ')} = ${top}. Üstteki küpün altında mutlaka bir küp vardır; görünmese de onu da say.`,
    };
  };

  U.desen = L => {
    const R = OP.karistir(RENK.slice()), S = OP.karistir(SEKILLER.slice());
    const W = 6;
    const kural = OP.sec(L === 1 ? ['yatay', 'dikey'] : L === 2 ? ['dama', 'capraz'] : ['capraz3', 'karo']);
    const hucre = {
      yatay: (x, y) => ({ r: R[y % 2] }), dikey: (x, y) => ({ r: R[x % 2] }),
      dama: (x, y) => ({ r: R[(x + y) % 2] }), capraz: (x, y) => ({ r: R[(x + y) % 3] }),
      capraz3: (x, y) => ({ r: R[(x + 2 * y) % 3] }),
      karo: (x, y) => ({ r: '#fff', s: S[(x % 2) + 2 * (y % 2)], sr: R[(x % 2) + 2 * (y % 2)] }),
    }[kural];
    const C = 16;
    const hc = (h, X, Y, c) => `<rect x="${X}" y="${Y}" width="${c}" height="${c}" fill="${h.r}" stroke="#fff" stroke-width="1"/>` +
      (h.s ? `<g transform="translate(${X} ${Y}) scale(${c / 100})">${sekil(h.s, h.sr)}</g>` : '');
    const hx = OP.rastgele(0, W - 2), hy = OP.rastgele(0, W - 2);
    let ic = '';
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      if (x >= hx && x < hx + 2 && y >= hy && y < hy + 2) continue;
      ic += hc(hucre(x, y), 2 + x * C, 2 + y * C, C);
    }
    ic += `<rect x="${2 + hx * C}" y="${2 + hy * C}" width="${2 * C}" height="${2 * C}" fill="#fff" stroke="#2d3436" stroke-width="1.5" stroke-dasharray="3 2"/>` +
      `<text x="${2 + hx * C + C}" y="${2 + hy * C + C + 1}" class="bs-soru-isaret">?</text>`;
    // Parça: 2x2 hücre dizisi
    const parca = (fx, fy, donus) => {
      const h = [];
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) h.push(donus ? donus(hucre(fx + x, fy + y), x, y) : hucre(fx + x, fy + y));
      return h;
    };
    const pAnah = h => h.map(c => c.r + (c.s || '') + (c.sr || '')).join('|');
    const pSvg = h => svg(h.map((c, i) => hc(c, 10 + (i % 2) * 40, 10 + Math.floor(i / 2) * 40, 40)).join(''));
    const dogru = parca(hx, hy);
    const adaylar = [parca(hx + 1, hy), parca(hx, hy + 1), parca(hx + 1, hy + 1), parca(hx + 2, hy),
      [dogru[1], dogru[0], dogru[3], dogru[2]], [dogru[2], dogru[3], dogru[0], dogru[1]],
      dogru.map(c => ({ ...c, r: c.r === '#fff' ? c.r : R[(R.indexOf(c.r) + 1) % 3] })),
      // Çeyrek döndürülmüş parça ve tek renk parçalar (iki renkli kolay desenlerde yeterli yanlış çıksın)
      [dogru[2], dogru[0], dogru[3], dogru[1]], dogru.map(() => dogru[0]), dogru.map(() => dogru[3]),
      [dogru[0], dogru[3], dogru[3], dogru[0]]];
    const gorulen = new Set([pAnah(dogru)]), yanlis = [];
    for (const a of OP.karistir(adaylar)) {
      if (yanlis.length < 3 && !gorulen.has(pAnah(a))) { gorulen.add(pAnah(a)); yanlis.push(a); }
    }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([dogru, ...yanlis]);
    const kuralAd = {
      yatay: 'Her satır tek renk ve satırlar sırayla değişiyor.',
      dikey: 'Her sütun tek renk ve sütunlar sırayla değişiyor.',
      dama: 'Renkler dama tahtası gibi: bir o renk, bir bu renk.',
      capraz: 'Renkler çapraz şeritler hâlinde sırayla gidiyor.',
      capraz3: 'Renkler eğik şeritler hâlinde sırayla gidiyor.',
      karo: 'Aynı dört şekilli kare tekrar tekrar diziliyor.',
    }[kural];
    return {
      soru: `<div class="bs-dizi"><div class="bs-kutu bs-genis">${svg(ic, `0 0 ${W * C + 4} ${W * C + 4}`)}</div></div>`, secenek: hepsi.map(pSvg), dogru: hepsi.indexOf(dogru),
      aciklama: `${kuralAd} Boşluğun sağındaki, solundaki, üstündeki ve altındaki karelere bakıp deseni devam ettir.`,
    };
  };

  U.sifre = L => {
    const k = L === 1 ? 2 : L === 2 ? 3 : 4, uzun = L === 1 ? 2 : L === 2 ? 3 : 4;
    const S = OP.karistir(SEKILLER.slice()).slice(0, k), R = OP.karistir(RENK.slice());
    const rakam = OP.karistir([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
    let dizi;
    do { dizi = Array.from({ length: uzun }, () => OP.rastgele(0, k - 1)); } while (new Set(dizi).size < Math.min(k, uzun));
    const kod = dizi.map(i => rakam[i]).join('');
    const kucuk = (i, x, y) => `<g transform="translate(${x} ${y}) scale(.36)">${sekil(S[i], R[i])}</g>`;
    const anah = S.map((s, i) => `${kucuk(i, i * 60 + 2, 2)}<text x="${i * 60 + 46}" y="20" class="bs-kod">${rakam[i]}</text>`).join('');
    const altSira = dizi.map((i, n) => kucuk(i, n * 40 + 2, 58)).join('');
    const vb = `0 0 ${Math.max(k * 60, uzun * 40) + 4} 98`;
    const ayrac = `<line x1="0" y1="50" x2="${Math.max(k * 60, uzun * 40) + 4}" y2="50" stroke="#ced4da" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    // Yanlışlar: rakamların yeri değişmiş ya da bir rakam başkası
    const adaylar = new Set();
    for (let t = 0; t < 60 && adaylar.size < 6; t++) {
      const d = [...kod];
      if (Math.random() < 0.5 && d.length > 1) { const a = OP.rastgele(0, d.length - 1), b = (a + 1) % d.length; [d[a], d[b]] = [d[b], d[a]]; }
      else d[OP.rastgele(0, d.length - 1)] = String(OP.sec(rakam.concat([OP.rastgele(1, 9)])));
      const s = d.join('');
      if (s !== kod) adaylar.add(s);
    }
    const yanlis = OP.karistir([...adaylar]).slice(0, 3);
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([kod, ...yanlis]);
    return {
      soru: `<div class="bs-dizi"><div class="bs-kutu bs-genis">${svg(anah + ayrac + altSira, vb)}</div></div>`,
      secenek: hepsi.map(s => svg(`<text x="50" y="52" class="bs-rakam ${s.length > 2 ? 'uzun' : ''}">${s}</text>`)), dogru: hepsi.indexOf(kod),
      aciklama: `Alttaki şekilleri soldan sağa tek tek oku ve her birinin sayısını üstten bul: ${dizi.map(i => `${RENK_AD[R[i]]} ${SEKIL_AD[S[i]]} ${rakam[i]}`).join(', ')}. Sırayla yazınca şifre ${kod.split('').join(' ')} olur.`,
    };
  };

  U.denge = L => {
    const [A, B, C] = OP.karistir(['🍉', '🍍', '🍌', '🍎', '🍓', '🥕', '🍒']).slice(0, 3);
    const teraziler = [], k1 = OP.sec([2, 3]);
    let soruSol, cevapEm, cevap;
    const a = MEYVE_AD[A], b = MEYVE_AD[B], c = MEYVE_AD[C];
    let aciklama;
    if (L === 1 || L === 2) {
      const k = L === 1 ? 2 : k1;
      teraziler.push([[A], Array(k).fill(B)]); soruSol = [A, A]; cevapEm = B; cevap = 2 * k;
      aciklama = `Bir ${a}, ${k} ${b} ile dengede. İki ${a} için iki katı gerekir: ${k} + ${k} = ${cevap} ${b}.`;
    } else {
      teraziler.push([[A], [B, B]], [[B], [C, C]]); soruSol = [A]; cevapEm = C; cevap = 4;
      aciklama = `Bir ${a}, 2 ${b} ediyor. Bir ${b} ise 2 ${c} ediyor. Yani bir ${a}: 2 + 2 = 4 ${c}.`;
    }
    const yaz = (ems, cx, y) => {
      const sira = Math.ceil(ems.length / 4);
      return ems.map((e, i) => {
        const r = Math.floor(i / 4), n = Math.min(4, ems.length - r * 4), c = i % 4;
        return `<text x="${cx + (c - (n - 1) / 2) * 15}" y="${y - (sira - 1 - r) * 15}" class="bs-em">${e}</text>`;
      }).join('');
    };
    const terazi = (sol, sag) => svg(
      `<polygon points="100,52 88,92 112,92" fill="#adb5bd"/><rect x="18" y="48" width="164" height="5" rx="2" fill="#495057"/>` +
      `<path d="M22 53L50 80M78 53L50 80M122 53L150 80M178 53L150 80" stroke="#adb5bd" stroke-width="1.2" fill="none"/>` +
      `<ellipse cx="50" cy="80" rx="30" ry="5" fill="#868e96"/><ellipse cx="150" cy="80" rx="30" ry="5" fill="#868e96"/>` +
      yaz(sol, 50, 70) + (sag === '?' ? `<text x="150" y="70" class="bs-soru-isaret">?</text>` : yaz(sag, 150, 70)), '0 0 200 96');
    const grup = n => svg(yaz(Array(n).fill(cevapEm), 50, 50 + (Math.ceil(n / 4) - 1) * 8).replace(/class="bs-em"/g, 'class="bs-em buyuk"'));
    const sayilar = OP.karistir([cevap - 1, cevap + 1, cevap - 2, cevap + 2].filter(n => n > 0)).slice(0, 3);
    const hepsi = OP.karistir([cevap, ...sayilar]);
    return {
      soru: `<div class="bs-dizi">${teraziler.map(([s, g]) => `<div class="bs-kutu bs-genis">${terazi(s, g)}</div>`).join('')}<div class="bs-kutu bs-genis bs-vurgu">${terazi(soruSol, '?')}</div></div>`,
      secenek: hepsi.map(grup), dogru: hepsi.indexOf(cevap), aciklama,
    };
  };

  U.gorunum = L => {
    const G = L === 1 ? 2 : 3, maks = L === 1 ? 2 : 3;
    const anah = s => [...s].sort().join(';');
    for (let t = 0; t < 200; t++) {
      const H = Array.from({ length: G }, () => Array.from({ length: G }, () => (Math.random() < 0.55 ? OP.rastgele(1, maks) : 0)));
      const dolu = new Set();
      H.forEach((sat, i) => sat.forEach((h, j) => { if (h) dolu.add(`${i},${j}`); }));
      if (dolu.size < 2 || dolu.size === G * G) continue;
      const cevir = fn => new Set([...dolu].map(a => { const [i, j] = a.split(',').map(Number); return fn(i, j).join(','); }));
      const adaylar = [cevir((i, j) => [j, i]), cevir((i, j) => [G - 1 - j, i]), cevir((i, j) => [G - 1 - i, G - 1 - j])];
      // Bir hücre eksik ya da fazla olan görünüm
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
        const s = new Set(dolu), a = `${i},${j}`;
        if (s.has(a)) s.delete(a); else s.add(a);
        if (s.size) adaylar.push(s);
      }
      const gorulen = new Set([anah(dolu)]), yanlis = [];
      for (const a of [...OP.karistir(adaylar.slice(0, 3)), ...OP.karistir(adaylar.slice(3))]) {
        if (yanlis.length < 3 && !gorulen.has(anah(a))) { gorulen.add(anah(a)); yanlis.push(a); }
      }
      if (yanlis.length < 3) continue;
      const k = kupSvg(H), hepsi = OP.karistir([dolu, ...yanlis]);
      return {
        soru: `<div class="bs-dizi"><div class="bs-kutu bs-genis bs-goz">${svg(k.ic, k.vb)}<span>👁️</span></div></div>`,
        secenek: hepsi.map(s => ustGorunumSvg(s, G)), dogru: hepsi.indexOf(dolu),
        aciklama: `Tam yukarıdan bakınca her kulenin yalnız tepesi görünür; kaç katlı olduğu fark etmez. Yapıda ${dolu.size} kule var, yani ${dolu.size} kare boyalı olmalı. Boş yerler beyaz kalır.`,
      };
    }
    return null;
  };

  // Küp döndürme: renkli küplerden yapı, dikey eksen etrafında döndürülür.
  // Yanlışlar: aynadaki hâli, bir küpü yer değiştirmiş hâli, iki rengi yer değiştirmiş hâli (hepsi de döndürülmüş gösterilir)
  const DG = 3;
  function tonla(hex, f) {
    const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    return '#' + c.map(v => Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)).toString(16).padStart(2, '0')).join('');
  }
  const vDon = v => v.map(c => ({ ...c, i: c.j, j: DG - 1 - c.i }));
  const vAyna = v => v.map(c => ({ ...c, i: DG - 1 - c.i }));
  function vAnahtar(v) {
    const mi = Math.min(...v.map(c => c.i)), mj = Math.min(...v.map(c => c.j));
    return v.map(c => `${c.i - mi},${c.j - mj},${c.k},${c.r}`).sort().join(';');
  }
  const vDonler = v => { const d = [v]; for (let t = 1; t < 4; t++) d.push(vDon(d[t - 1])); return d; };
  const dolu = (v, i, j, k) => v.some(c => c.i === i && c.j === j && c.k === k);
  function vBagli(v) {
    const g = new Set([0]), kuyruk = [0];
    while (kuyruk.length) {
      const a = v[kuyruk.pop()];
      v.forEach((b, n) => {
        if (!g.has(n) && Math.abs(a.i - b.i) + Math.abs(a.j - b.j) + Math.abs(a.k - b.k) === 1) { g.add(n); kuyruk.push(n); }
      });
    }
    return g.size === v.length;
  }
  // Boş ve desteği olan (yerde ya da altı dolu) komşu yerler
  function vBosYerler(v) {
    const yer = [];
    v.forEach(c => [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1]].forEach(([a, b, d]) => {
      const i = c.i + a, j = c.j + b, k = c.k + d;
      if (i < 0 || j < 0 || i >= DG || j >= DG || k > 2 || dolu(v, i, j, k)) return;
      if (k === 0 || dolu(v, i, j, k - 1)) yer.push({ i, j, k });
    }));
    return yer;
  }
  function vSvg(v) {
    const parca = [], tum = [];
    [...v].sort((a, b) => (a.i + a.j + a.k) - (b.i + b.j + b.k) || a.k - b.k).forEach(c => {
      const [X, Y] = izoNokta(c.i, c.j, c.k + 1);
      const ust = [[X, Y], [X + KA, Y + KB], [X, Y + 2 * KB], [X - KA, Y + KB]];
      const sol = [[X - KA, Y + KB], [X, Y + 2 * KB], [X, Y + 2 * KB + KS], [X - KA, Y + KB + KS]];
      const sag = [[X, Y + 2 * KB], [X + KA, Y + KB], [X + KA, Y + KB + KS], [X, Y + 2 * KB + KS]];
      parca.push(yuz(ust, tonla(c.r, 0.35)) + yuz(sol, c.r) + yuz(sag, tonla(c.r, -0.3)));
    });
    // Çerçeve en az 2x2x2 boyunda ve yapıya ortalı: küçük yapılar da aynı ölçekte, büyükse sığacak kadar
    v.forEach(c => { for (const a of [0, 1]) for (const b of [0, 1]) for (const d of [0, 1]) tum.push(izoNokta(c.i + a, c.j + b, c.k + d)); });
    const xs = tum.map(p => p[0]), ys = tum.map(p => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const w = Math.max(Math.max(...xs) - Math.min(...xs), 4 * KA) + 6, h = Math.max(Math.max(...ys) - Math.min(...ys), 4 * KB + 2 * KS) + 6;
    return svg(parca.join(''), `${(cx - w / 2).toFixed(1)} ${(cy - h / 2).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  }

  U.dondurme = L => {
    const n = L === 1 ? 3 : L === 2 ? 4 : 5;
    const renkler = L === 3 ? OP.karistir(RENK.slice()).slice(0, 3) : OP.karistir(RENK.slice());
    let v = [{ i: 1, j: 1, k: 0 }];
    while (v.length < n) v.push(OP.sec(vBosYerler(v)));
    v = v.map((c, x) => ({ ...c, r: L === 3 ? OP.sec(renkler) : renkler[x] }));
    const donler = vDonler(v), donAnah = new Set(donler.map(vAnahtar));
    if (donAnah.size < 4) return null; // döndürünce kendine benzeyen yapı soru olmaz
    const dogruV = donler[OP.rastgele(1, 3)];
    const rastgeleDon = w => vDonler(w)[OP.rastgele(0, 3)];
    const adaylar = [vAyna(v)];
    for (let t = 0; t < 12; t++) {
      // Bir küpü (üstü boş olanı) başka yere taşı
      const ustBos = v.filter(c => !dolu(v, c.i, c.j, c.k + 1));
      const tasinan = OP.sec(ustBos), kalan = v.filter(c => c !== tasinan);
      const yer = vBosYerler(kalan).filter(y => !(y.i === tasinan.i && y.j === tasinan.j && y.k === tasinan.k));
      if (yer.length) { const w = [...kalan, { ...OP.sec(yer), r: tasinan.r }]; if (vBagli(w)) adaylar.push(w); }
      // İki küpün rengini değiştir
      const [a, b] = OP.karistir(v.slice()).slice(0, 2);
      if (a.r !== b.r) adaylar.push(v.map(c => (c === a ? { ...c, r: b.r } : c === b ? { ...c, r: a.r } : c)));
    }
    const gorulen = new Set([vAnahtar(dogruV)]), yanlis = [];
    // Önce ayna (en öğretici yanlış), sonra diğerleri
    for (const w of [adaylar[0], ...OP.karistir(adaylar.slice(1))]) {
      if (yanlis.length >= 3) break;
      if (vDonler(w).some(d => donAnah.has(vAnahtar(d)))) continue; // aslında doğru olanın döndürülmüşü
      const g = rastgeleDon(w), k = vAnahtar(g);
      if (!gorulen.has(k)) { gorulen.add(k); yanlis.push(g); }
    }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([dogruV, ...yanlis]);
    const ilk = v.find(c => c.k === 0);
    return {
      soru: `<div class="bs-dizi"><div class="bs-kutu bs-genis">${vSvg(v)}</div><div class="bs-ok">🔄</div>${BOS}</div>`,
      secenek: hepsi.map(vSvg), dogru: hepsi.indexOf(dogruV),
      aciklama: `Yapıyı döndürünce küpler birbirinden ayrılmaz; yalnız baktığımız yön değişir. ${L < 3 ? `Önce ${RENK_AD[ilk.r]} küpü bul, yanında ve üstünde hangi renkler var bak; döndürünce de aynı renkler onun yanında olmalı.` : 'Bir küpü seç, komşularına bak; döndürünce de komşuları aynı olmalı.'} Aynadaki gibi ters dönmüş ya da küpü yer değiştirmiş yapılar uymaz.`,
    };
  };

  // Kâğıt katlama: 4x4 hücreli kare kâğıt bir ya da iki kez katlanır, katlı hâlde delinir; açılınca delikler katlama çizgisine göre aynalanır
  const KH = 20, KX = 10; // hücre boyu, kâğıdın kenar boşluğu
  const hMerkez = (c, r) => [KX + c * KH + KH / 2, KX + r * KH + KH / 2];
  function okEgri(x1, y1, x2, y2) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1;
    const qx = mx - dy * 0.6, qy = my + dx * 0.6; // kontrol noktası: dik yönde kavis
    const a = Math.atan2(y2 - qy, x2 - qx), u = 9;
    const uc = [[x2, y2], [x2 - u * Math.cos(a - 0.45), y2 - u * Math.sin(a - 0.45)], [x2 - u * Math.cos(a + 0.45), y2 - u * Math.sin(a + 0.45)]];
    return `<path d="M${x1} ${y1}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x2} ${y2}" fill="none" stroke="#e17055" stroke-width="4" stroke-linecap="round"/>` +
      `<polygon points="${uc.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="#e17055"/>`;
  }
  // bolge: {c0,c1,r0,r1} kâğıdın görünen kısmı (hücre aralığı, dahil)
  function kagit(bolge, delikler, cizgi, ok) {
    const { c0, c1, r0, r1 } = bolge;
    let s = `<rect x="${KX}" y="${KX}" width="${4 * KH}" height="${4 * KH}" fill="none" stroke="#dfe4ea" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    s += `<rect x="${KX + c0 * KH}" y="${KX + r0 * KH}" width="${(c1 - c0 + 1) * KH}" height="${(r1 - r0 + 1) * KH}" fill="#fff6d5" stroke="#2d3436" stroke-width="2"/>`;
    if (cizgi) s += `<line x1="${cizgi[0]}" y1="${cizgi[1]}" x2="${cizgi[2]}" y2="${cizgi[3]}" stroke="#2d3436" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    delikler.forEach(k => { const [x, y] = hMerkez(...k.split(',').map(Number)); s += `<circle cx="${x}" cy="${y}" r="5.5" fill="#2d3436"/>`; });
    if (ok) s += okEgri(...ok);
    return svg(s);
  }
  const TAM = { c0: 0, c1: 3, r0: 0, r1: 3 };
  const dikAyna = k => { const [c, r] = k.split(',').map(Number); return `${3 - c},${r}`; };
  const yatAyna = k => { const [c, r] = k.split(',').map(Number); return `${c},${3 - r}`; };
  const ortaAyna = k => dikAyna(yatAyna(k));

  U.katlama = L => {
    const dikSag = Math.random() < 0.5, yatAlt = Math.random() < 0.5;
    const ilkDikey = L === 3 || Math.random() < 0.5;
    const yariDik = dikSag ? { c0: 2, c1: 3, r0: 0, r1: 3 } : { c0: 0, c1: 1, r0: 0, r1: 3 };
    const yariYat = yatAlt ? { c0: 0, c1: 3, r0: 2, r1: 3 } : { c0: 0, c1: 3, r0: 0, r1: 1 };
    const DIK = [50, 8, 50, 92], YAT = [8, 50, 92, 50];
    const okDik = dikSag ? [30, 50, 70, 50] : [70, 50, 30, 50], okYat = yatAlt ? [50, 30, 50, 70] : [50, 70, 50, 30];
    let son, paneller, ac, adim;
    if (L < 3) {
      son = ilkDikey ? yariDik : yariYat;
      paneller = [kagit(TAM, [], ilkDikey ? DIK : YAT, ilkDikey ? okDik : okYat)];
      ac = s => [...new Set([...s, ...s.map(ilkDikey ? dikAyna : yatAyna)])];
    } else {
      son = { c0: yariDik.c0, c1: yariDik.c1, r0: yariYat.r0, r1: yariYat.r1 };
      const ikinciOk = [(yariDik.c0 + 1) * KH + KX, okYat[1], (yariDik.c0 + 1) * KH + KX, okYat[3]];
      paneller = [kagit(TAM, [], DIK, okDik), kagit(yariDik, [], [KX + yariDik.c0 * KH - 2, 50, KX + (yariDik.c1 + 1) * KH + 2, 50], ikinciOk)];
      ac = s => [...new Set([...s, ...s.map(dikAyna), ...s.map(yatAyna), ...s.map(ortaAyna)])];
    }
    // Delik(ler) katlı kâğıdın üstünde
    const yerler = [];
    for (let c = son.c0; c <= son.c1; c++) for (let r = son.r0; r <= son.r1; r++) yerler.push(`${c},${r}`);
    const delik = OP.karistir(yerler).slice(0, L === 2 ? 2 : 1);
    paneller.push(kagit(son, delik));
    const dogru = ac(delik);
    const yanlisAday = [
      delik, // hiç açılmamış gibi
      [...new Set([...delik, ...delik.map(ilkDikey && L < 3 ? yatAyna : dikAyna)])], // yanlış çizgiye göre aynalanmış
      [...new Set([...delik, ...delik.map(ortaAyna)])], // çapraz karşıya
      delik.map(ilkDikey && L < 3 ? dikAyna : ortaAyna), // yalnız karşı taraf
      L === 3 ? [...new Set([...delik, ...delik.map(dikAyna)])] : [...new Set([...dogru, ...delik.map(ortaAyna)])],
      L === 3 ? [...new Set([...delik, ...delik.map(yatAyna)])] : dogru.map(k => { const [c, r] = k.split(',').map(Number); return `${c},${(r + 1) % 4}`; }),
      L === 3 ? dogru.slice(0, 3) : dogru.slice(0, 1),
    ];
    const anah = s => [...s].sort().join(';');
    const gorulen = new Set([anah(dogru)]), yanlis = [];
    for (const a of [yanlisAday[0], ...OP.karistir(yanlisAday.slice(1))]) {
      if (yanlis.length < 3 && a.length && !gorulen.has(anah(a))) { gorulen.add(anah(a)); yanlis.push(a); }
    }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([dogru, ...yanlis]);
    adim = L < 3
      ? `Kâğıt ikiye katlandı, delik iki kattan birden geçti. Açınca her deliğin, katlama çizgisinin öbür yanında aynadaki gibi bir eşi olur. Yani ${dogru.length} delik olur.`
      : 'Kâğıt iki kez katlandı, dört kat oldu. Tek delik dört kattan birden geçti. Açınca 4 delik olur: iki katlama çizgisine göre de aynadaki gibi.';
    return {
      soru: `<div class="bs-dizi">${paneller.map(p => `<div class="bs-kutu">${p}</div>`).join(OK)}${OK}${BOS}</div>`,
      secenek: hepsi.map(s => kagit(TAM, s)), dogru: hepsi.indexOf(dogru), aciklama: adim,
    };
  };

  // Parça-bütün: bir şekil parçalara bölünür; parçalar gösterilir, hangi bütünü yaptıkları sorulur.
  // Yanlış seçenekler aynı sayıda kareden oluşur ama parçalar onlara boşluksuz oturmaz (kontrol edilir).
  const PN = 4;
  const hk = (x, y) => `${x},${y}`;
  const komsu = ([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
  const icinde = ([x, y]) => x >= 0 && y >= 0 && x < PN && y < PN;
  function hNormal(h) {
    const mx = Math.min(...h.map(c => c[0])), my = Math.min(...h.map(c => c[1]));
    return h.map(([x, y]) => [x - mx, y - my]);
  }
  const hAnah = h => hNormal(h).map(c => hk(...c)).sort().join(';');
  const hDon = h => hNormal(h.map(([x, y]) => [-y, x]));
  const hDonler = h => { const d = [hNormal(h)]; for (let t = 1; t < 4; t++) d.push(hDon(d[t - 1])); return d; };
  const hKanon = h => hDonler(h).map(hAnah).sort()[0];
  function hBagli(h) {
    const s = new Set(h.map(c => hk(...c))), g = new Set([hk(...h[0])]), kuyruk = [h[0]];
    while (kuyruk.length) komsu(kuyruk.pop()).forEach(c => { const k = hk(...c); if (s.has(k) && !g.has(k)) { g.add(k); kuyruk.push(c); } });
    return g.size === h.length;
  }
  function hBuyut(n) {
    const h = [[1, 1]];
    while (h.length < n) {
      const c = OP.sec(komsu(OP.sec(h)));
      if (icinde(c) && !h.some(d => d[0] === c[0] && d[1] === c[1])) h.push(c);
    }
    return h;
  }
  // Parçalar (döndürülebilir) şekle boşluksuz ve taşmadan oturuyor mu?
  function oturur(sekil, parcalar) {
    const bos = new Set(hNormal(sekil).map(c => hk(...c)));
    const dene = i => {
      if (i === parcalar.length) return bos.size === 0;
      for (const d of hDonler(parcalar[i])) {
        for (const yer of [...bos]) {
          const [bx, by] = yer.split(',').map(Number), [ax, ay] = d[0];
          const hucreler = d.map(([x, y]) => hk(x - ax + bx, y - ay + by));
          if (hucreler.every(k => bos.has(k))) {
            hucreler.forEach(k => bos.delete(k));
            if (dene(i + 1)) return true;
            hucreler.forEach(k => bos.add(k));
          }
        }
      }
      return false;
    };
    return dene(0);
  }
  // Sabit kare boyuyla çiz: parçalar ve bütünler aynı ölçekte görünsün
  function hSvg(h, renkler, c) {
    const n = hNormal(h), w = Math.max(...n.map(p => p[0])) + 1, y = Math.max(...n.map(p => p[1])) + 1;
    const ox = 50 - w * c / 2, oy = 50 - y * c / 2;
    return svg(n.map(([x, yy], i) => `<rect x="${(ox + x * c).toFixed(1)}" y="${(oy + yy * c).toFixed(1)}" width="${c}" height="${c}" rx="2" fill="${Array.isArray(renkler) ? renkler[i] : renkler}" stroke="#2d3436" stroke-width="1.8"/>`).join(''));
  }

  U.parca = L => {
    const n = L === 1 ? OP.rastgele(4, 5) : L === 2 ? 6 : OP.rastgele(7, 8), k = L === 3 ? 3 : 2;
    const butun = hBuyut(n);
    // Bütünü k parçaya böl: tohumlardan büyüt (her parça bağlı kalır)
    const sahip = new Map(), tohum = OP.karistir(butun.slice()).slice(0, k);
    tohum.forEach((c, i) => sahip.set(hk(...c), i));
    const bs = new Set(butun.map(c => hk(...c)));
    for (let t = 0; t < 500 && sahip.size < n; t++) {
      const [a, i] = OP.sec([...sahip.entries()]);
      const c = OP.sec(komsu(a.split(',').map(Number))), kk = hk(...c);
      if (bs.has(kk) && !sahip.has(kk)) sahip.set(kk, i);
    }
    if (sahip.size < n) return null;
    const parcalar = Array.from({ length: k }, (_, i) => butun.filter(c => sahip.get(hk(...c)) === i));
    if (parcalar.some(p => p.length < 2)) return null;
    // Yanlışlar: bir karesi yer değiştirmiş bütünler ve aynı boyda başka şekiller
    const kanonD = hKanon(butun), adaylar = [];
    for (let t = 0; t < 40; t++) {
      const h = butun.slice(), cik = OP.rastgele(0, n - 1);
      h.splice(cik, 1);
      const yeni = OP.sec(komsu(OP.sec(h)));
      if (!icinde(yeni) || h.some(d => d[0] === yeni[0] && d[1] === yeni[1])) continue;
      h.push(yeni);
      if (hBagli(h)) adaylar.push(h);
    }
    for (let t = 0; t < 10; t++) adaylar.push(hBuyut(n));
    // Yedek: bir karesi fazla ya da eksik bütünler (aynı boyda yeterli yanlış çıkmazsa)
    const yedek = [];
    for (let t = 0; t < 20; t++) {
      const fazla = butun.slice(), yeni = OP.sec(komsu(OP.sec(butun)));
      if (icinde(yeni) && !butun.some(d => d[0] === yeni[0] && d[1] === yeni[1])) { fazla.push(yeni); yedek.push(fazla); }
      const eksik = butun.slice();
      eksik.splice(OP.rastgele(0, n - 1), 1);
      if (hBagli(eksik)) yedek.push(eksik);
    }
    const gorulen = new Set([kanonD]), yanlis = [];
    for (const a of [...OP.karistir(adaylar), ...OP.karistir(yedek)]) {
      if (yanlis.length >= 3) break;
      const kn = hKanon(a);
      if (gorulen.has(kn) || oturur(a, parcalar)) continue;
      gorulen.add(kn);
      yanlis.push(a);
    }
    if (yanlis.length < 3) return null;
    const c = 80 / PN;
    const goster = h => (L === 3 ? hDonler(h)[OP.rastgele(0, 3)] : h);
    const hepsi = OP.karistir([butun, ...yanlis]);
    const renkler = OP.karistir(RENK.slice());
    const arti = '<div class="bs-ok">+</div>';
    return {
      soru: `<div class="bs-dizi">${parcalar.map((p, i) => `<div class="bs-kutu">${hSvg(goster(p), renkler[i], c)}</div>`).join(arti)}${OK}${BOS}</div>`,
      secenek: hepsi.map(h => hSvg(goster(h), '#b2bec3', c)), dogru: hepsi.indexOf(butun),
      aciklama: `Önce kareleri say: ${parcalar.map(p => p.length).join(' + ')} = ${n} kare. Doğru şekil de ${n} kareden oluşur ve parçalar ona boşluk kalmadan, taşmadan oturur.${L === 3 ? ' Parçaları döndürerek yerleştirmeyi dene.' : ' Parçaları kafanda yan yana koyup şekle yerleştir.'} Diğer şekillerde ya boşluk kalır ya da parça dışarı taşar.`,
    };
  };

  // Sayı örüntüsü (1. sınıf: 20'ye kadar). Sayılar tren vagonlarında gösterilir.
  function vagon(metin, renk, bos) {
    return svg(`<rect x="8" y="18" width="84" height="56" rx="10" fill="${bos ? '#fff' : renk}" stroke="${bos ? '#6c5ce7' : '#2d3436'}" stroke-width="3" ${bos ? 'stroke-dasharray="6 4"' : ''}/>` +
      `<circle cx="28" cy="82" r="9" fill="#2d3436"/><circle cx="72" cy="82" r="9" fill="#2d3436"/>` +
      `<text x="50" y="47" class="bs-rakam" ${bos ? 'style="fill:#6c5ce7"' : 'style="fill:#fff;stroke:#2d3436;stroke-width:4;paint-order:stroke"'}>${metin}</text>`);
  }
  U.sayi = L => {
    let dizi, kural, eksik = 5;
    const tur = OP.sec(L === 1 ? ['art1', 'art2', 'azal1'] : L === 2 ? ['art', 'azal', 'tekrar'] : ['buyuyen', 'iniCik', 'ortada']);
    if (tur === 'art1') { const b = OP.rastgele(1, 12); dizi = [0, 1, 2, 3, 4, 5].map(i => b + i); kural = 'Her vagonda sayı 1 artıyor.'; }
    if (tur === 'art2') { const b = OP.rastgele(0, 8); dizi = [0, 1, 2, 3, 4, 5].map(i => b + 2 * i); kural = 'Her vagonda sayı 2 artıyor.'; }
    if (tur === 'azal1') { const b = OP.rastgele(8, 20); dizi = [0, 1, 2, 3, 4, 5].map(i => b - i); kural = 'Her vagonda sayı 1 azalıyor.'; }
    if (tur === 'art') { const a = OP.sec([3, 4]), b = OP.rastgele(0, 20 - 5 * a); dizi = [0, 1, 2, 3, 4, 5].map(i => b + a * i); kural = `Her vagonda sayı ${a} artıyor.`; }
    if (tur === 'azal') { const a = OP.sec([2, 3]), b = OP.rastgele(5 * a, 20); dizi = [0, 1, 2, 3, 4, 5].map(i => b - a * i); kural = `Her vagonda sayı ${a} azalıyor.`; }
    if (tur === 'tekrar') { const p = OP.karistir([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3); dizi = [0, 1, 2, 3, 4, 5].map(i => p[i % 3]); kural = `Üç sayı hep aynı sırayla tekrar ediyor: ${p.join(', ')}.`; }
    if (tur === 'buyuyen') { const b = OP.rastgele(1, 4); dizi = [b]; for (let i = 1; i < 6; i++) dizi.push(dizi[i - 1] + i); kural = 'Artış her seferinde 1 fazla oluyor: önce 1, sonra 2, sonra 3 artıyor.'; }
    if (tur === 'iniCik') { const b = OP.rastgele(1, 8); dizi = [b]; for (let i = 1; i < 6; i++) dizi.push(dizi[i - 1] + (i % 2 ? 3 : -1)); kural = 'Sayılar bir 3 artıyor, bir 1 azalıyor.'; }
    if (tur === 'ortada') { const a = OP.sec([2, 3, 4]), b = OP.rastgele(0, 20 - 5 * a); dizi = [0, 1, 2, 3, 4, 5].map(i => b + a * i); eksik = OP.rastgele(1, 4); kural = `Her vagonda sayı ${a} artıyor; eksik vagon ortada.`; }
    const cevap = dizi[eksik];
    const adaylar = OP.karistir([cevap - 1, cevap + 1, cevap - 2, cevap + 2, dizi[eksik - 1], cevap + 10].filter(n => n >= 0 && n <= 30 && n !== cevap));
    const yanlis = [...new Set(adaylar)].slice(0, 3);
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([cevap, ...yanlis]), renk = OP.karistir(RENK.slice());
    const onceki = eksik > 0 ? dizi[eksik - 1] : null, fark = onceki !== null ? cevap - onceki : 0;
    const hesap = tur === 'tekrar' ? `Sıradaki ${cevap}.`
      : onceki !== null ? `${onceki} ${fark >= 0 ? '+' : '−'} ${Math.abs(fark)} = ${cevap}.` : `Eksik sayı ${cevap}.`;
    return {
      soru: `<div class="bs-dizi bs-tren">${dizi.map((n, i) => `<div class="bs-kutu">${i === eksik ? vagon('?', '', true) : vagon(n, renk[i % renk.length])}</div>`).join('')}<div class="bs-lokomotif">🚂</div></div>`,
      secenek: hepsi.map(n => svg(`<text x="50" y="52" class="bs-rakam">${n}</text>`)), dogru: hepsi.indexOf(cevap),
      aciklama: `${kural} ${hesap}`,
    };
  };

  // Hafıza (sıra hafızası + görsel hafıza): önce ezber ekranı gösterilir, süre bitince kapanır, sonra soru gelir
  const KART = { '🐶': 'köpek', '🐱': 'kedi', '🐰': 'tavşan', '🐻': 'ayı', '🦊': 'tilki', '🐸': 'kurbağa', '🐵': 'maymun', '🐔': 'tavuk', '🐟': 'balık', '🦋': 'kelebek', '🍎': 'elma', '🍌': 'muz', '⭐': 'yıldız', '🚗': 'araba', '⚽': 'top', '🎈': 'balon' };
  const YER_AD = ['sol üstte', 'üst ortada', 'sağ üstte', 'sol ortada', 'ortada', 'sağ ortada', 'sol altta', 'alt ortada', 'sağ altta'];
  const kartlar = (d, kapali) => `<div class="bs-dizi bs-kartlar">${d.map(e => `<div class="bs-kart ${kapali ? 'kapali' : ''}">${kapali ? '?' : e}</div>`).join('')}</div>`;
  const siraSvg = d => svg(d.map((e, i) => `<text x="${i * 24 + 12}" y="15" class="bs-em-sira">${e}</text>`).join(''), `0 0 ${d.length * 24} 30`);

  function siraHafiza(L) {
    const n = L + 3; // 1. sınıf dört kartla başlar
    const tum = OP.karistir(Object.keys(KART)), d = tum.slice(0, n), yeni = tum[n];
    const degis = (a, b) => { const x = d.slice(); [x[a], x[b]] = [x[b], x[a]]; return x; };
    const i = OP.rastgele(0, n - 2), j = OP.rastgele(0, n - 1);
    const adaylar = [degis(i, i + 1), degis(0, n - 1), d.map((e, k) => (k === j ? yeni : e)), d.slice().reverse(), [...d.slice(1), d[0]], degis(OP.rastgele(0, n - 1), OP.rastgele(0, n - 1))];
    const gorulen = new Set([d.join('')]), yanlis = [];
    for (const a of OP.karistir(adaylar)) if (yanlis.length < 3 && !gorulen.has(a.join(''))) { gorulen.add(a.join('')); yanlis.push(a); }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([d, ...yanlis]);
    return {
      ezber: kartlar(d), ezberSure: 2000 + n * 1000, ezberSoz: 'Bu kartlara iyi bak, sırasını aklında tut!',
      soru: kartlar(d, true), yonerge: 'Kartlar kapandı. Hangi sırayla dizilmişlerdi?', genis: true,
      secenek: hepsi.map(siraSvg), dogru: hepsi.indexOf(d),
      aciklama: `Kartlar şu sırayla dizilmişti: ${d.map(e => KART[e]).join(', ')}. Aklında tutmak için adlarını içinden sırayla söyleyebilirsin.`,
    };
  }

  function gorselHafiza(L) {
    const k = L + 2, yerler = OP.karistir([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    const S = OP.karistir(SEKILLER.slice()), R = OP.karistir(RENK.slice());
    const resim = yerler.slice(0, k).map((y, i) => ({ y, s: S[i % S.length], r: R[i % R.length] }));
    const tahta = r => svg(`<rect x="3" y="3" width="94" height="94" rx="8" fill="#fff" stroke="#ced4da" stroke-width="2"/>` +
      r.map(o => `<g transform="translate(${5 + (o.y % 3) * 30} ${5 + Math.floor(o.y / 3) * 30}) scale(.3)">${sekil(o.s, o.r)}</g>`).join(''));
    const anah = r => r.map(o => `${o.y}${o.s}${o.r}`).sort().join('|');
    const bosYer = yerler.slice(k);
    const adaylar = [];
    for (let t = 0; t < 6; t++) {
      const n = OP.rastgele(0, k - 1);
      adaylar.push(resim.map((o, x) => (x === n ? { ...o, y: OP.sec(bosYer) } : o)));                       // yeri değişmiş
      adaylar.push(resim.map((o, x) => (x === n ? { ...o, r: OP.sec(R.slice(k)) } : o)));                   // rengi değişmiş
      adaylar.push(resim.map((o, x) => (x === n ? { ...o, s: OP.sec(S.filter(s => s !== o.s)) } : o)));     // şekli değişmiş
    }
    const gorulen = new Set([anah(resim)]), yanlis = [];
    for (const a of OP.karistir(adaylar)) if (yanlis.length < 3 && !gorulen.has(anah(a))) { gorulen.add(anah(a)); yanlis.push(a); }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([resim, ...yanlis]);
    return {
      ezber: `<div class="bs-dizi"><div class="bs-kutu bs-genis">${tahta(resim)}</div></div>`, ezberSure: 6000 + L * 1000,
      ezberSoz: 'Bu resme iyi bak, hangi şekil nerede, aklında tut!',
      soru: '<div class="bs-dizi"><div class="bs-kutu bs-genis bs-kapali-resim">🙈</div></div>', yonerge: 'Resim kapandı. Az önce gördüğün resim hangisiydi?',
      secenek: hepsi.map(tahta), dogru: hepsi.indexOf(resim),
      aciklama: `Resimde şunlar vardı: ${resim.slice().sort((a, b) => a.y - b.y).map(o => `${YER_AD[o.y]} ${RENK_AD[o.r]} ${SEKIL_AD[o.s]}`).join(', ')}. Diğer resimlerde bir şeklin yeri, rengi ya da kendisi değişmiş.`,
    };
  }

  U.hafiza = L => (Math.random() < 0.6 ? siraHafiza(L) : gorselHafiza(L));

  // Sınıflama: sepetteki üç şey ortak bir özellikte buluşur; o özelliği taşıyan seçeneği bul
  const GRUPLAR = {
    hayvan: { ad: 'hayvan', o: { '🐶': 'köpek', '🐱': 'kedi', '🐰': 'tavşan', '🐻': 'ayı', '🦊': 'tilki', '🐸': 'kurbağa', '🐵': 'maymun', '🐔': 'tavuk' } },
    meyve: { ad: 'meyve', o: { '🍎': 'elma', '🍌': 'muz', '🍇': 'üzüm', '🍓': 'çilek', '🍒': 'kiraz', '🍐': 'armut', '🍉': 'karpuz', '🍍': 'ananas' } },
    tasit: { ad: 'taşıt', o: { '🚗': 'araba', '🚌': 'otobüs', '🚲': 'bisiklet', '✈️': 'uçak', '🚂': 'tren', '🚢': 'gemi', '🚁': 'helikopter', '🛵': 'motosiklet' } },
    giysi: { ad: 'giysi', o: { '👕': 'tişört', '👖': 'pantolon', '👗': 'elbise', '🧦': 'çorap', '🧢': 'şapka', '👟': 'ayakkabı', '🧤': 'eldiven', '🧣': 'atkı' } },
  };
  const emSvg = e => svg(`<text x="50" y="54" class="bs-em-buyuk">${e}</text>`);
  const sepet = icerik => `<div class="bs-sepet">${icerik.map(x => `<div class="bs-kutu">${x}</div>`).join('')}</div>`;

  U.sinif = L => {
    let grup, dogru, yanlis, aciklama;
    if (L === 1) {
      const [g, ...digerleri] = OP.karistir(Object.keys(GRUPLAR));
      const uyeler = OP.karistir(Object.keys(GRUPLAR[g].o)).slice(0, 4);
      grup = uyeler.slice(0, 3).map(emSvg);
      dogru = uyeler[3];
      yanlis = digerleri.map(d => OP.sec(Object.keys(GRUPLAR[d].o)));
      const hepsi = OP.karistir([dogru, ...yanlis]);
      aciklama = `Sepettekilerin hepsi ${GRUPLAR[g].ad}: ${uyeler.slice(0, 3).map(e => GRUPLAR[g].o[e]).join(', ')}. Seçeneklerden yalnız ${GRUPLAR[g].o[dogru]} ${GRUPLAR[g].ad}; ötekiler ${digerleri.map(d => GRUPLAR[d].ad).join(', ')}.`;
      return { soru: sepet(grup), secenek: hepsi.map(emSvg), dogru: hepsi.indexOf(dogru), aciklama };
    }
    const S = OP.karistir(SEKILLER.slice()), R = OP.karistir(RENK.slice());
    let uyeler;
    if (L === 2) {
      const kural = OP.sec(['renk', 'sekil', 'sayi']);
      if (kural === 'renk') {
        uyeler = [0, 1, 2, 3].map(i => ({ s: S[i], r: R[0] }));
        yanlis = [{ s: S[4], r: R[1] }, { s: S[0], r: R[2] }, { s: S[5], r: R[3] }];
        aciklama = `Sepettekilerin hepsi ${RENK_AD[R[0]]}; şekilleri farklı. Seçeneklerden ${RENK_AD[R[0]]} olan yalnız ${SEKIL_AD[uyeler[3].s]}.`;
      } else if (kural === 'sekil') {
        uyeler = [0, 1, 2, 3].map(i => ({ s: S[0], r: R[i] }));
        yanlis = [{ s: S[1], r: R[4] }, { s: S[2], r: R[0] }, { s: S[3], r: R[5] }];
        aciklama = `Sepettekilerin hepsi ${SEKIL_AD[S[0]]}; renkleri farklı. Seçeneklerdeki tek ${SEKIL_AD[S[0]]}, ${RENK_AD[uyeler[3].r]} olan.`;
      } else {
        const n = OP.rastgele(2, 7);
        uyeler = [0, 1, 2, 3].map(i => ({ n, r: R[i] }));
        yanlis = OP.karistir([n - 1, n + 1, n + 2, n - 2].filter(x => x >= 1 && x <= 9)).slice(0, 3).map((x, i) => ({ n: x, r: R[(i + 4) % 6] }));
        aciklama = `Sepetteki kartların hepsinde ${n} nokta var; renkleri farklı. Seçeneklerden yalnız birinde ${n} nokta var.`;
      }
    } else {
      // İki kural birden: dış rengi aynı VE içinde aynı küçük şekil var; yanlışlar kurallardan yalnız birine uyar
      const ic = { s: S[5], r: '#fff' };
      uyeler = [0, 1, 2, 3].map(i => ({ s: S[i], r: R[0], ic }));
      yanlis = [{ s: S[4], r: R[0], ic: { s: S[5] === 'daire' ? 'kare' : 'daire', r: '#fff' } }, { s: S[1], r: R[1], ic }, { s: S[2], r: R[2], ic: { s: S[3], r: '#fff' } }];
      aciklama = `Sepettekilerin hepsi ${RENK_AD[R[0]]} ve hepsinin içinde ${SEKIL_AD[S[5]]} var. İki kurala birden uyan yalnız ${RENK_AD[R[0]]} ${SEKIL_AD[uyeler[3].s]}. Ötekiler kurallardan birine uymuyor.`;
    }
    const sec = [uyeler[3], ...yanlis];
    if (new Set(sec.map(anahtar)).size < 4) return null;
    const hepsi = OP.karistir(sec);
    return { soru: sepet(uyeler.slice(0, 3).map(f => svg(fig(f)))), secenek: hepsi.map(f => svg(fig(f))), dogru: hepsi.indexOf(uyeler[3]), aciklama };
  };

  // Görsel dikkat: (a) iki resim arasındaki farkı bul, (b) tıpatıp aynısını bul
  function sahne(N, k, okVar) {
    // Resimdeki her şekil (biçim + renk) tek olsun: "hangisi değişti" sorusu karışmasın
    const sek = okVar ? [...SEKILLER, 'ok'] : SEKILLER;
    const ciftler = OP.karistir(sek.flatMap(s => RENK.map(r => ({ s, r })))).slice(0, k);
    return OP.karistir([...Array(N * N).keys()]).slice(0, k).map((y, i) => ({ y, ...ciftler[i], d: ciftler[i].s === 'ok' ? OP.sec([0, 90, 180, 270]) : 0 }));
  }
  function tahtaN(items, N) {
    const c = 94 / N;
    return svg(`<rect x="2" y="2" width="96" height="96" rx="8" fill="#fff" stroke="#ced4da" stroke-width="2"/>` +
      items.map(o => `<g transform="translate(${(3 + (o.y % N) * c).toFixed(1)} ${(3 + Math.floor(o.y / N) * c).toFixed(1)}) scale(${(c / 100).toFixed(3)})">${fig({ s: o.s, r: o.r, d: o.d })}</g>`).join(''));
  }
  // Bir şekilde küçük bir değişiklik: renk, biçim ya da (ok ise) yön
  function kucukDegisim(o, L) {
    const turler = ['r', 's'];
    if (o.s === 'ok' && L > 1) turler.push('d', 'd');
    const t = OP.sec(turler);
    if (t === 'r') return { ...o, r: OP.sec(RENK.filter(x => x !== o.r)) };
    if (t === 's') { const s = OP.sec(SEKILLER.filter(x => x !== o.s)); return { ...o, s, d: 0 }; }
    return { ...o, d: (o.d + OP.sec([90, 180, 270])) % 360 };
  }
  function degisimAd(eski, yeni) {
    if (eski.r !== yeni.r) return `${ad(eski)} ${RENK_AD[yeni.r]} olmuş`;
    if (eski.s !== yeni.s) return `${ad(eski)} yerine ${ad(yeni)} var`;
    return `${ad(eski)} dönmüş, artık ${YON_AD[yeni.d]} gösteriyor`;
  }

  U.dikkat = L => {
    const N = L === 3 ? 4 : 3, k = L === 1 ? 4 : L === 2 ? 6 : 8;
    const items = sahne(N, k, L > 1);
    const anah = its => its.map(o => `${o.y}${o.s}${o.r}${o.d}`).sort().join('|');
    if (Math.random() < 0.5) {
      // Farkı bul: sağdaki resimde bir şekil değişti; seçenekler resimdeki şekiller
      const j = OP.rastgele(0, k - 1), yeni = kucukDegisim(items[j], L);
      if (items.some((o, i) => i !== j && o.s === yeni.s && o.r === yeni.r)) return null; // değişen şekil başka bir şekle benzemesin
      const sag = items.map((o, i) => (i === j ? yeni : o));
      const digerleri = OP.karistir(items.filter((_, i) => i !== j)).slice(0, 3);
      const hepsi = OP.karistir([items[j], ...digerleri]);
      if (new Set(hepsi.map(o => `${o.s}${o.r}${o.d}`)).size < 4) return null; // aynı görünen iki seçenek olmasın
      return {
        soru: `<div class="bs-dizi"><div class="bs-kutu bs-genis bs-buyuk">${tahtaN(items, N)}</div><div class="bs-ok">↔</div><div class="bs-kutu bs-genis bs-buyuk">${tahtaN(sag, N)}</div></div>`,
        yonerge: 'İki resim arasında bir fark var. Hangi şekil değişti?',
        secenek: hepsi.map(o => svg(fig({ s: o.s, r: o.r, d: o.d }))), dogru: hepsi.indexOf(items[j]),
        aciklama: `Soldaki resimde ${ad(items[j])} vardı; sağdakinde ${degisimAd(items[j], yeni)}. Resimleri yan yana tarayıp her şekli eşiyle karşılaştır.`,
      };
    }
    // Aynısını bul: seçeneklerden yalnız biri hedefin tıpatıp aynısı
    const gorulen = new Set([anah(items)]), yanlis = [], notlar = [];
    for (let t = 0; t < 30 && yanlis.length < 3; t++) {
      const j = OP.rastgele(0, k - 1), yeni = kucukDegisim(items[j], L);
      const w = items.map((o, i) => (i === j ? yeni : o));
      if (!gorulen.has(anah(w))) { gorulen.add(anah(w)); yanlis.push(w); notlar.push(degisimAd(items[j], yeni)); }
    }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([items, ...yanlis]);
    return {
      soru: `<div class="bs-dizi"><div class="bs-kutu bs-genis bs-vurgu bs-buyuk">${tahtaN(items, N)}</div></div>`,
      yonerge: 'Üstteki resmin tıpatıp aynısı hangisi?',
      secenek: hepsi.map(w => tahtaN(w, N)), dogru: hepsi.indexOf(items),
      aciklama: `Doğru resimde her şekil aynı yerde, aynı renkte ve aynı biçimde. Ötekilerde birer küçük fark var: birinde ${notlar[0]}, birinde ${notlar[1]}, birinde de ${notlar[2]}.`,
    };
  };

  // ---------- Sayı tablosu: hücredeki şekil SAYISI kurala göre değişir (sayma, sabit artış, toplama) ----------
  const cokluSekil = (n, s, r) => svg(NOKTA_YER[n].map(([x, y]) => `<g transform="translate(${x - 10} ${y - 10}) scale(.2)">${sekil(s, r)}</g>`).join(''));
  U.sayimat = L => {
    const S = OP.karistir(SEKILLER.slice()).slice(0, 3), R = OP.karistir(RENK.slice()).slice(0, 3);
    let say, kural;
    if (L === 1) { const a = [1, 2, 3].map(() => OP.rastgele(1, 4)); say = (y, x) => a[y] + x; kural = 'Her satırda şekil sayısı birer artıyor.'; }
    else if (L === 2) { say = (y, x) => (y + 1) * (x + 1); kural = 'Her satırda sayı, satırın ilk sayısı kadar artıyor: ilk satır birer, ikinci satır ikişer, üçüncü satır üçer.'; }
    else { const a = [0, 1, 2].map(() => OP.rastgele(1, 4)), b = [0, 1, 2].map(() => OP.rastgele(1, 5)); say = (y, x) => (x === 0 ? a[y] : x === 1 ? b[y] : a[y] + b[y]); kural = 'Her satırda ilk iki kutudaki şekiller toplanınca üçüncü kutu çıkıyor.'; }
    for (let y = 0; y < 3; y++) if (say(y, 2) > 9) return null;
    const cevap = say(2, 2);
    const izgara = [];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) izgara.push(y === 2 && x === 2 ? BOS : `<div class="bs-kutu">${cokluSekil(say(y, x), S[y], R[y])}</div>`);
    const adaylar = [[cevap - 1, S[2]], [cevap + 1, S[2]], [cevap - 2, S[2]], [cevap + 2, S[2]], [cevap, S[1]], [cevap, S[0]]].filter(([n]) => n >= 1 && n <= 9);
    const gorulen = new Set([cevap + S[2]]), yanlis = [];
    for (const a of OP.karistir(adaylar)) if (yanlis.length < 3 && !gorulen.has(a[0] + a[1])) { gorulen.add(a[0] + a[1]); yanlis.push(a); }
    if (yanlis.length < 3) return null;
    const dogruA = [cevap, S[2]], hepsi = OP.karistir([dogruA, ...yanlis]);
    const son = L === 3 ? `${say(2, 0)} + ${say(2, 1)} = ${cevap}` : `${say(2, 0)}, ${say(2, 1)}, sonra ${cevap}`;
    return {
      soru: `<div class="bs-matris" style="--n:3">${izgara.join('')}</div>`,
      secenek: hepsi.map(([n, s]) => cokluSekil(n, s, R[S.indexOf(s)])), dogru: hepsi.indexOf(dogruA),
      aciklama: `${kural} Son satırda: ${son}. Şekil de satırdaki gibi ${RENK_AD[R[2]]} ${SEKIL_AD[S[2]]} olmalı.`,
    };
  };

  // ---------- Saat dizisi (1. sınıf: tam ve yarım saatler) ----------
  function saatSvg(dk) {
    const h = Math.floor(dk / 60) % 12, m = dk % 60;
    const ha = (h * 30 + m * 0.5 - 90) * Math.PI / 180, ma = (m * 6 - 90) * Math.PI / 180;
    let s = `<circle cx="50" cy="50" r="44" fill="#fff" stroke="#2d3436" stroke-width="4"/>`;
    for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; s += `<line x1="${(50 + 36 * Math.sin(a)).toFixed(1)}" y1="${(50 - 36 * Math.cos(a)).toFixed(1)}" x2="${(50 + 40 * Math.sin(a)).toFixed(1)}" y2="${(50 - 40 * Math.cos(a)).toFixed(1)}" stroke="#2d3436" stroke-width="${i % 3 ? 1.5 : 3}"/>`; }
    [[12, 50, 22], [3, 79, 51], [6, 50, 80], [9, 21, 51]].forEach(([t, x, y]) => { s += `<text x="${x}" y="${y}" class="bs-saat-sayi">${t}</text>`; });
    s += `<line x1="50" y1="50" x2="${(50 + 20 * Math.cos(ha)).toFixed(1)}" y2="${(50 + 20 * Math.sin(ha)).toFixed(1)}" stroke="#e74c3c" stroke-width="6" stroke-linecap="round"/>`;
    s += `<line x1="50" y1="50" x2="${(50 + 32 * Math.cos(ma)).toFixed(1)}" y2="${(50 + 32 * Math.sin(ma)).toFixed(1)}" stroke="#2d3436" stroke-width="3.5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#2d3436"/>`;
    return svg(s);
  }
  const saatAd = dk => { const h = Math.floor(dk / 60) % 12 || 12, m = dk % 60; return m ? `${h} buçuk` : `${h}`; };
  U.saat = L => {
    const adim = L === 1 ? 60 : L === 2 ? 30 : OP.sec([120, -60, 90]);
    const bas = OP.rastgele(1, 11) * 60 + (L > 1 && Math.random() < 0.5 ? 30 : 0);
    const dizi = [0, 1, 2, 3].map(i => (bas + adim * i + 1440) % 720), cevap = (bas + adim * 4 + 1440) % 720;
    const adaylar = [cevap + 60, cevap - 60, cevap + 30, cevap - 30, dizi[3], cevap + 360].map(x => (x + 720) % 720);
    const yanlis = [...new Set(adaylar)].filter(x => x !== cevap);
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([cevap, ...OP.karistir(yanlis).slice(0, 3)]);
    const adimAd = adim === 60 ? 'bir saat ileri' : adim === 30 ? 'yarım saat ileri' : adim === 120 ? 'iki saat ileri' : adim === 90 ? 'bir buçuk saat ileri' : 'bir saat geri';
    return {
      soru: `<div class="bs-dizi">${dizi.map(d => `<div class="bs-kutu">${saatSvg(d)}</div>`).join('')}${BOS}</div>`,
      secenek: hepsi.map(saatSvg), dogru: hepsi.indexOf(cevap),
      aciklama: `Her saatte zaman ${adimAd} gidiyor: ${dizi.map(saatAd).join(', ')}. Sıradaki saat ${saatAd(cevap)}. Kısa kırmızı akrep saati, uzun siyah yelkovan dakikayı gösterir.`,
    };
  };

  // ---------- Yürüyen yıldız: konum örüntüsü (kenar boyunca dönme) ----------
  const KENAR3 = [0, 1, 2, 5, 8, 7, 6, 3];
  function konumSvg(N, isaret) {
    const c = 94 / N;
    let s = `<rect x="2" y="2" width="96" height="96" rx="6" fill="#fff" stroke="#2d3436" stroke-width="2"/>`;
    for (let i = 1; i < N; i++) s += `<line x1="${(3 + i * c).toFixed(1)}" y1="3" x2="${(3 + i * c).toFixed(1)}" y2="97" stroke="#ced4da" stroke-width="1.5"/><line x1="3" y1="${(3 + i * c).toFixed(1)}" x2="97" y2="${(3 + i * c).toFixed(1)}" stroke="#ced4da" stroke-width="1.5"/>`;
    const sayac = {};
    isaret.forEach(([y, sek, r]) => {
      const ayni = isaret.filter(x => x[0] === y).length > 1;
      const k = sayac[y] = (sayac[y] || 0) + 1, kay = ayni ? (k === 1 ? -0.18 : 0.18) * c : 0, olc = ayni ? 0.5 : 0.7;
      const ofs = c * (1 - olc) / 2;
      s += `<g transform="translate(${(3 + (y % N) * c + ofs + kay).toFixed(1)} ${(3 + Math.floor(y / N) * c + ofs).toFixed(1)}) scale(${(c * olc / 100).toFixed(3)})">${sekil(sek, r)}</g>`;
    });
    return svg(s);
  }
  U.yuruyen = L => {
    const yon = OP.sec([1, -1]), bas = OP.rastgele(0, 7), adim = L === 1 ? 1 : OP.sec([1, 2]);
    const yer = (i, b, a, y) => KENAR3[((b + a * y * i) % 8 + 8) % 8];
    const iki = L === 3, bas2 = (bas + 4) % 8;
    const kare = i => [[yer(i, bas, adim, yon), 'yildiz', '#f1c40f'], ...(iki ? [[yer(i, bas2, 1, -yon), 'daire', '#e74c3c']] : [])];
    const dogruK = kare(4);
    const adaylar = [kare(3), kare(5), [[yer(4, bas, adim, -yon), 'yildiz', '#f1c40f'], ...(iki ? [dogruK[1]] : [])]];
    if (iki) adaylar.push([dogruK[0], [yer(4, bas2, 1, yon), 'daire', '#e74c3c']], [[yer(5, bas, adim, yon), 'yildiz', '#f1c40f'], dogruK[1]], [[4, 'yildiz', '#f1c40f'], dogruK[1]]);
    else adaylar.push([[4, 'yildiz', '#f1c40f']], [[yer(4, bas, adim + 1, yon), 'yildiz', '#f1c40f']]);
    const anah = k => k.map(x => x.join()).join('|');
    const gorulen = new Set([anah(dogruK)]), yanlis = [];
    for (const a of OP.karistir(adaylar)) if (yanlis.length < 3 && !gorulen.has(anah(a))) { gorulen.add(anah(a)); yanlis.push(a); }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([dogruK, ...yanlis]);
    const yonAd = yon > 0 ? 'saat yönünde' : 'saatin tersine';
    return {
      soru: `<div class="bs-dizi">${[0, 1, 2, 3].map(i => `<div class="bs-kutu">${konumSvg(3, kare(i))}</div>`).join('')}${BOS}</div>`,
      secenek: hepsi.map(k => konumSvg(3, k)), dogru: hepsi.indexOf(dogruK),
      aciklama: `Yıldız kenar boyunca ${yonAd} her adımda ${adim === 1 ? 'bir' : 'iki'} kare ilerliyor.${iki ? ' Kırmızı daire de ters yönde bir kare ilerliyor; ikisine ayrı ayrı bak.' : ''} Son resimden bir adım daha ilerlet.`,
    };
  };

  // ---------- Üst üste (küme işlemi): şeffaf kartlar üst üste konur ----------
  function cizgiKart(set, nokta) {
    let s = `<rect x="4" y="4" width="92" height="92" rx="8" fill="#f8fbff" stroke="#74b9ff" stroke-width="3"/>`;
    if (nokta) set.forEach(i => { s += `<circle cx="${22 + (i % 3) * 28}" cy="${22 + Math.floor(i / 3) * 28}" r="9" fill="#2d3436"/>`; });
    else set.forEach(i => { const a = i * 45 * Math.PI / 180; s += `<line x1="50" y1="50" x2="${(50 + 38 * Math.sin(a)).toFixed(1)}" y2="${(50 - 38 * Math.cos(a)).toFixed(1)}" stroke="#2d3436" stroke-width="6" stroke-linecap="round"/>`; });
    return svg(s);
  }
  U.ustuste = L => {
    const nokta = L === 1, M = nokta ? 9 : 8;
    const yerler = OP.karistir([...Array(M).keys()]);
    const A = yerler.slice(0, 3), B = L === 3 ? [yerler[0], ...yerler.slice(3, 5)] : yerler.slice(3, nokta ? 5 : 6);
    const birlesim = [...new Set([...A, ...B])], ortak = A.filter(x => B.includes(x));
    const cevap = L === 3 ? birlesim.filter(x => !ortak.includes(x)) : birlesim;
    const bosYer = [...Array(M).keys()].filter(x => !birlesim.includes(x));
    const adaylar = [A, B, L === 3 ? birlesim : cevap.slice(1), [...cevap, bosYer[0]], cevap.filter((_, i) => i !== 1), ortak.length ? ortak : [bosYer[1], bosYer[2]]];
    const anah = s => [...s].sort((a, b) => a - b).join(',');
    const gorulen = new Set([anah(cevap)]), yanlis = [];
    for (const a of OP.karistir(adaylar)) if (yanlis.length < 3 && a.length && a.every(x => x !== undefined) && !gorulen.has(anah(a))) { gorulen.add(anah(a)); yanlis.push(a); }
    if (yanlis.length < 3) return null;
    const hepsi = OP.karistir([cevap, ...yanlis]);
    return {
      soru: `<div class="bs-dizi"><div class="bs-kutu">${cizgiKart(A, nokta)}</div><div class="bs-ok">+</div><div class="bs-kutu">${cizgiKart(B, nokta)}</div>${OK}${BOS}</div>`,
      yonerge: L === 3 ? 'İki şeffaf kartı üst üste koyuyoruz. Aynı yerdeki çizgiler birbirini siler. Sonuç hangisi?' : undefined,
      secenek: hepsi.map(s => cizgiKart(s, nokta)), dogru: hepsi.indexOf(cevap),
      aciklama: L === 3
        ? `İki kartta aynı yerde olan ${ortak.length} çizgi birbirini siliyor; geri kalan ${cevap.length} çizgi görünür.`
        : `Kartlar şeffaf olduğu için üst üste koyunca ikisindeki her şey birlikte görünür: ${A.length} + ${B.length} = ${cevap.length} ${nokta ? 'nokta' : 'çizgi'}. Hepsi kendi yerinde kalır.`,
    };
  };

  function uret(tip, L) {
    for (let t = 0; t < 30; t++) {
      const s = U[tip](L);
      if (s) return { ...s, tip, L };
    }
    return uret('oruntu', 1);
  }

  // ---------- Ekranlar ----------
  let st;

  function bekle(fn, ms) { st.zamanlar.push(setTimeout(fn, ms)); }
  function durdur() {
    st.zamanlar.forEach(clearTimeout);
    st.zamanlar = [];
    clearInterval(st.sayac);
    if (window.speechSynthesis) speechSynthesis.cancel();
  }

  // Ezber ekranı (hafıza turları): içerik ezberSure kadar görünür, alttaki çubuk erir, sonra soru açılır
  function ezberGoster(s, ust, sonra) {
    if (!s.ezber) return sonra();
    st.el.innerHTML = `<div class="bs ${st.sinav ? 'bs-sinav' : ''} bs-ezber">
      <div class="bs-ust">${ust}<div class="bs-ezber-cubuk"><i style="animation-duration:${s.ezberSure}ms"></i></div></div>
      <div class="bs-soru">${s.ezber}</div>
    </div>`;
    Ses.soyle(s.ezberSoz);
    bekle(sonra, s.ezberSure);
  }

  function soruEkrani(s, ust) {
    return `<div class="bs ${st.sinav ? 'bs-sinav' : ''}">
      <div class="bs-ust">${ust}<button class="yuvarlak oku" aria-label="Oku">🔈</button><div class="bs-sure gizli"></div></div>
      ${s.soru ? `<div class="bs-soru">${s.soru}</div>` : ''}
      <div class="bs-secenekler ${s.soru ? '' : 'yalniz'} ${s.genis ? 'genis' : ''}">${s.secenek.map((x, i) => `<button class="bs-secenek" data-i="${i}">${x}</button>`).join('')}</div>
    </div>`;
  }

  // Yanlışta doğruyu yak, mantığını yaz ve sesli oku; Devam'a basınca sürdür
  function aciklamaGoster(s, secilen, devam, onEk = '') {
    st.el.querySelectorAll('.bs-secenek').forEach(x => {
      x.disabled = true;
      if (+x.dataset.i === s.dogru) x.classList.add('dogru');
      else if (+x.dataset.i === secilen) x.classList.add('yanlis');
    });
    const metin = onEk + s.aciklama;
    const kutuEl = document.createElement('div');
    kutuEl.className = 'bs-aciklama';
    kutuEl.innerHTML = `<p>💡 ${metin}</p><div><button class="yuvarlak" aria-label="Tekrar oku">🔈</button><button class="buyuk-btn bas">Devam ▶</button></div>`;
    st.el.querySelector('.bs').appendChild(kutuEl);
    kutuEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    kutuEl.querySelector('.yuvarlak').onclick = () => Ses.soyle(metin);
    kutuEl.querySelector('.buyuk-btn').onclick = () => { Ses.tik(); devam(); };
    Ses.soyle(metin);
  }

  // ---- Alıştırma: tip seç, 8 soru, anında geri bildirim ----
  function alistirmaMenu() {
    durdur();
    const sev = st.seviye;
    st.el.innerHTML = `<div class="secim">
      <h2>Hangi oyunu oynayalım?</h2>
      ${VELI_BTN}
      <div class="segment">${['Kolay', 'Orta', 'Zor'].map((a, i) =>
        `<button data-l="${i + 1}" class="${sev === i + 1 ? 'secili' : ''}">${a}</button>`).join('')}</div>
      <div class="bs-tipler">${Object.entries(TIPLER).map(([k, t]) =>
        `<button class="bs-tip bas" data-tip="${k}"><span>${t.em}</span>${t.ad}</button>`).join('')}</div>
    </div>`;
    st.el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.seviye = +b.dataset.l;
      localStorage.setItem('op_bilsem_seviye', st.seviye);
      st.el.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('secili', x === b));
    });
    st.el.querySelectorAll('[data-tip]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.tip = b.dataset.tip;
      st.no = 0;
      st.puan = 0;
      alistirmaSoru();
    });
    veliBagla(alistirmaMenu);
  }

  function alistirmaSoru() {
    const TOPLAM = 8;
    if (st.no >= TOPLAM) {
      return OP.kutla(st.puan === TOPLAM ? 'Hepsini bildin! 🧠' : `${TOPLAM} turdan ${st.puan} tanesini bildin!`, Math.max(1, st.puan), alistirmaMenu);
    }
    const s = uret(st.tip, st.seviye);
    const ilerleme = `<div class="ilerleme">${Array.from({ length: TOPLAM }, (_, i) => `<i class="${i < st.no ? 'tamam' : i === st.no ? 'simdi' : ''}"></i>`).join('')}</div>`;
    ezberGoster(s, ilerleme, () => {
      st.el.innerHTML = soruEkrani(s, ilerleme);
      const bas = Date.now();
      const oku = () => Ses.soyle(yonerge(s));
      st.el.querySelector('.oku').onclick = oku;
      oku();
      st.el.querySelectorAll('.bs-secenek').forEach(b => b.onclick = () => {
        st.no++;
        kayitEkle('a', s, st.seviye, +b.dataset.i === s.dogru ? 1 : 0, bas);
        if (+b.dataset.i === s.dogru) {
          b.classList.add('dogru');
          Ses.dogru();
          st.puan++;
          st.el.querySelectorAll('.bs-secenek').forEach(x => x.disabled = true);
          bekle(alistirmaSoru, 1000);
        } else {
          Ses.yanlis();
          aciklamaGoster(s, +b.dataset.i, alistirmaSoru);
        }
      });
    });
  }

  // ---- Sınav provası ----
  function gecmis() {
    try { return JSON.parse(localStorage.getItem('op_bilsem_gecmis') || '[]'); } catch (e) { return []; }
  }

  function provaMenu() {
    durdur();
    st.sinav = false;
    const g = gecmis().slice(-5).reverse();
    st.el.innerHTML = `<div class="secim">
      <h2>🦉 Bilge Baykuş'la Prova</h2>
      ${VELI_BTN}
      <div class="segment">
        <button data-adet="${TUR_K}" class="${st.adet === TUR_K ? 'secili' : ''}">Kısa · ${TUR_K} tur</button>
        <button data-adet="${TUR_U}" class="${st.adet === TUR_U ? 'secili' : ''}">Uzun · ${TUR_U} tur</button>
      </div>
      <button class="buyuk-btn bas" id="bs-basla">Oyna ▶</button>
      ${g.length ? `<div class="bs-gecmis"><b>Son provalar</b>${g.map(x =>
        `<div>${x.tarih} — <b>${x.dogru}/${x.toplam}</b>${x.zayif ? ` · Zorlandığı: ${x.zayif}` : ''}</div>`).join('')}</div>` : ''}
    </div>`;
    st.el.querySelectorAll('[data-adet]').forEach(b => b.onclick = () => {
      Ses.tik();
      st.adet = +b.dataset.adet;
      localStorage.setItem('op_bilsem_adet', st.adet);
      st.el.querySelectorAll('[data-adet]').forEach(x => x.classList.toggle('secili', x === b));
    });
    st.el.querySelector('#bs-basla').onclick = () => { Ses.tik(); tanisma(); };
    veliBagla(provaMenu);
  }

  // Sesli rehber ekranı: baykuş konuşur, konuşma bitince düğme belirir (dokununca hemen de geçilebilir)
  function rehber(baslik, metin, dugme, sonra) {
    durdur();
    st.el.innerHTML = `<div class="secim bs-rehber">
      <div class="bs-baykus konusuyor">🦉</div>
      <h2>${baslik}</h2>
      <p class="bs-bilgi">${metin}</p>
      <div class="bs-butonlar"><button class="yuvarlak oku" aria-label="Tekrar dinle">🔈</button><button class="buyuk-btn bas" id="bs-devam">${dugme}</button></div>
    </div>`;
    const baykus = st.el.querySelector('.bs-baykus');
    const konus = () => { baykus.classList.add('konusuyor'); Ses.soyle(metin.replace(/<br>/g, ' '), () => baykus.classList.remove('konusuyor')); };
    st.el.querySelector('.oku').onclick = konus;
    st.el.querySelector('#bs-devam').onclick = () => { Ses.tik(); sonra(); };
    konus();
  }

  function tanisma() {
    rehber(`Merhaba ${OP.isim}!`,
      `Ben Bilge Baykuş. Seninle şekillerle, renklerle, sayılarla, saatlerle ve küplerle dolu bir zeka oyunu oynayacağız.<br>
      Her turda sana ne yapacağını ben söyleyeceğim. Önce beni dikkatle dinle, sonra aşağıdaki dört resimden doğru olana dokun.<br>
      Sözümü kaçırırsan hoparlöre dokun, tekrar söylerim. Hadi önce üç deneme turu yapalım!`,
      'Deneme turlarına başla ▶', ornekler);
  }

  // Başta deneme turları: yanlışta doğrusu ve mantığı gösterilir
  function ornekler() {
    // Deneme turları: kolay türlerden her seferinde farklı üçü
    const tipler = OP.karistir(['oruntu', 'farkli', 'matris', 'sayimat', 'yuruyen', 'ustuste', 'saat', 'sinif']).slice(0, 3);
    let i = 0;
    const sonraki = () => {
      if (i >= tipler.length) return hazirMi();
      durdur();
      const s = uret(tipler[i], 1);
      st.el.innerHTML = soruEkrani(s, `<span class="rozet">🦉 Deneme ${i + 1} / ${tipler.length}</span>`);
      const oku = () => Ses.soyle(`Deneme turu. ${yonerge(s)}`);
      st.el.querySelector('.oku').onclick = oku;
      oku();
      st.el.querySelectorAll('.bs-secenek').forEach(b => b.onclick = () => {
        i++;
        if (+b.dataset.i === s.dogru) {
          b.classList.add('dogru');
          Ses.dogru();
          st.el.querySelectorAll('.bs-secenek').forEach(x => x.disabled = true);
          bekle(sonraki, 1000);
        } else {
          Ses.yanlis();
          aciklamaGoster(s, +b.dataset.i, sonraki);
        }
      });
    };
    sonraki();
  }

  function hazirMi() {
    rehber('Deneme turları bitti!',
      `Şimdi asıl oyun başlıyor. Artık sana doğru mu yanlış mı olduğunu söylemeyeceğim, bunu en sonda birlikte göreceğiz.<br>
      Her turda düşünmek için zamanın var. Sağ üstte kırmızı sayılar çıkarsa zaman bitiyor demektir, hemen seçimini yap.<br>
      Hazır olunca oyna düğmesine dokun.`,
      'Oyna ▶', sinavBasla);
  }

  function sinavBasla() {
    st.sinav = true;
    const tipler = Object.keys(TIPLER);
    // Her tipten dengeli dağılım; zorluk ilerledikçe artar
    const sira = [];
    while (sira.length < st.adet) sira.push(...OP.karistir(tipler.slice()));
    st.sorular = sira.slice(0, st.adet).map((tip, n) => ({ tip, L: n < st.adet / 3 ? 1 : n < 2 * st.adet / 3 ? 2 : 3 }));
    st.no = 0;
    st.cevaplar = [];
    st.basla = Date.now();
    sinavSoru();
  }

  function sinavSoru() {
    clearInterval(st.sayac);
    if (st.no >= st.sorular.length) return sinavBitti();
    const { tip, L } = st.sorular[st.no];
    const s = uret(tip, L), buTur = st.no, rozet = `<span class="rozet">${st.no + 1} / ${st.sorular.length}</span>`;
    // Hafıza turlarında önce ezber ekranı; tur süresi ezberden sonra, yönerge okununca başlar
    ezberGoster(s, rozet, () => sinavSoruGoster(s, buTur, rozet));
  }

  function sinavSoruGoster(s, buTur, rozet) {
    st.el.innerHTML = soruEkrani(s, rozet);
    const bas = Date.now(), seviyeL = st.sorular[buTur].L;

    let kalan = SINAV_SURE, bitti = false, sureBasladi = false;
    const sureEl = st.el.querySelector('.bs-sure');
    const gec = (secilen) => {
      if (bitti) return;
      bitti = true;
      clearInterval(st.sayac);
      st.cevaplar.push({ tip: s.tip, s, secilen, sonuc: secilen === null ? 'bos' : secilen === s.dogru ? 'dogru' : 'yanlis' });
      kayitEkle('p', s, seviyeL, secilen === null ? 2 : secilen === s.dogru ? 1 : 0, bas);
      st.no++;
      bekle(sinavSoru, secilen === null ? 300 : 450);
    };
    // Süre, yönerge sesli okunup bitince başlar (dinlerken zaman kaybetmesin)
    const sureyiBaslat = () => {
      if (sureBasladi || bitti || st.no !== buTur) return;
      sureBasladi = true;
      st.sayac = setInterval(() => {
        kalan--;
        if (kalan <= 10) {
          sureEl.classList.remove('gizli');
          sureEl.textContent = kalan;
        }
        if (kalan <= 0) gec(null);
      }, 1000);
    };
    const oku = () => Ses.soyle(yonerge(s), sureyiBaslat);
    st.el.querySelector('.oku').onclick = oku;
    oku();
    // Doğru/yanlış gösterilmez; seçim kısa bir an işaretlenip geçilir
    st.el.querySelectorAll('.bs-secenek').forEach(b => b.onclick = () => {
      if (bitti) return;
      b.classList.add('isaretli');
      Ses.tik();
      gec(+b.dataset.i);
    });
  }

  function sinavBitti() {
    st.sinav = false;
    const toplam = st.cevaplar.length, dogru = st.cevaplar.filter(c => c.sonuc === 'dogru').length;
    const bos = st.cevaplar.filter(c => c.sonuc === 'bos').length;
    const tipSonuc = {};
    st.cevaplar.forEach(c => {
      const t = tipSonuc[c.tip] || (tipSonuc[c.tip] = { d: 0, n: 0 });
      t.n++;
      if (c.sonuc === 'dogru') t.d++;
    });
    const sirali = Object.entries(tipSonuc).sort((a, b) => a[1].d / a[1].n - b[1].d / b[1].n);
    const zayif = sirali.filter(([, t]) => t.d / t.n < 0.5).slice(0, 3).map(([k]) => TIPLER[k].ad).join(', ');
    const dk = Math.round((Date.now() - st.basla) / 60000);
    const g = gecmis();
    g.push({ tarih: new Date().toLocaleDateString('tr-TR'), dogru, toplam, zayif });
    localStorage.setItem('op_bilsem_gecmis', JSON.stringify(g.slice(-20)));
    st.sonuc = { dogru, toplam, bos, dk, sirali, hatalar: st.cevaplar.filter(c => c.sonuc !== 'dogru') };
    sonucGoster();
    Ses.soyle(`Tebrikler ${OP.isim}, oyunu bitirdin! ${toplam} turun ${dogru} tanesini bildin. Kaçırdıklarına birlikte bakabiliriz.`);
  }

  function sonucGoster() {
    durdur();
    const { dogru, toplam, bos, dk, sirali, hatalar } = st.sonuc;
    st.el.innerHTML = `<div class="secim">
      <h2>Prova bitti! ${dogru} / ${toplam}</h2>
      <p class="bs-bilgi">${bos ? `${bos} turda zaman bitti · ` : ''}Süre: ${dk} dk</p>
      <div class="bs-sonuc">${sirali.map(([k, t]) => `<div class="bs-satir">
        <span>${TIPLER[k].em} ${TIPLER[k].ad}</span><span class="bs-cubuk"><i style="width:${Math.round(100 * t.d / t.n)}%"></i></span><b>${t.d}/${t.n}</b></div>`).join('')}</div>
      <div class="bs-butonlar">
        ${hatalar.length ? `<button class="buyuk-btn bas bs-ikincil" id="bs-incele">Kaçırdıklarıma bak 🔍</button>` : ''}
        <button class="buyuk-btn bas" id="bs-tamam">Tamam</button>
      </div>
    </div>`;
    const incele = st.el.querySelector('#bs-incele');
    if (incele) incele.onclick = () => { Ses.tik(); inceleme(0); };
    st.el.querySelector('#bs-tamam').onclick = () => {
      Ses.tik();
      OP.kutla(dogru >= toplam * 0.75 ? 'Harika bir prova! 🎓' : 'Prova tamam, aferin! 🎓', Math.max(1, Math.floor(dogru / 2)), provaMenu);
    };
  }

  // Provadaki yanlış ve boş soruları tek tek, doğrusu ve mantığıyla göster
  function inceleme(j) {
    const hatalar = st.sonuc.hatalar;
    if (j >= hatalar.length) return sonucGoster();
    const c = hatalar[j];
    st.el.innerHTML = soruEkrani(c.s.ezber ? { ...c.s, soru: c.s.ezber } : c.s, `<span class="rozet">Bir daha bakalım ${j + 1} / ${hatalar.length}</span>`);
    st.el.querySelector('.oku').onclick = () => Ses.soyle(yonerge(c.s));
    aciklamaGoster(c.s, c.secilen, () => inceleme(j + 1), c.secilen === null ? 'Bu turda zaman bitti. ' : '');
  }

  // ---- Veli raporu: her cevaplanan tur cihazda kaydedilir (internete gitmez) ----
  // Kayıt: { t: zaman, m: 'p' prova | 'a' zeka oyunları, tip, L, r: 1 doğru | 0 yanlış | 2 süre bitti, sn }
  const KAYIT = 'op_bilsem_kayit';
  function kayitlar() { try { return JSON.parse(localStorage.getItem(KAYIT) || '[]'); } catch (e) { return []; } }
  function kayitEkle(m, s, L, r, bas) {
    try {
      const k = kayitlar();
      k.push({ t: Date.now(), m, tip: s.tip, L, r, sn: Math.max(0, Math.round((Date.now() - bas) / 1000)) });
      localStorage.setItem(KAYIT, JSON.stringify(k.slice(-4000)));
    } catch (e) { /* depo doluysa oyun bozulmasın */ }
  }

  // Veli düğmesi: normal dokunuşla açılır; çocuk açmasın diye önce bir çarpma işlemi sorar
  const VELI_BTN = '<button class="bs-veli-btn bas">📊 Veli</button>';
  function veliBagla(geri) {
    st.el.querySelector('.bs-veli-btn').onclick = () => { Ses.tik(); veliKapisi(geri); };
  }
  function veliKapisi(geri) {
    durdur();
    const a = OP.rastgele(6, 9), b = OP.rastgele(6, 9), c = a * b;
    const sec = OP.karistir([c, c + a, c - b, c + 10]);
    st.el.innerHTML = `<div class="secim">
      <h2>Büyükler için 🔒</h2>
      <p class="bs-bilgi bs-kapi-islem">${a} × ${b} = ?</p>
      <div class="bs-butonlar">${sec.map(x => `<button class="buyuk-btn bas" data-c="${x}">${x}</button>`).join('')}</div>
      <button class="buyuk-btn bas bs-ikincil" id="bs-vazgec">Geri</button>
    </div>`;
    st.el.querySelectorAll('[data-c]').forEach(x => x.onclick = () => {
      Ses.tik();
      if (+x.dataset.c === c) veliRaporu(geri); else geri();
    });
    st.el.querySelector('#bs-vazgec').onclick = () => { Ses.tik(); geri(); };
  }

  const yuzde = (d, n) => (n ? Math.round(100 * d / n) : 0);
  const gunAd = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  function ozet(liste) {
    const n = liste.length, d = liste.filter(x => x.r === 1).length, b = liste.filter(x => x.r === 2).length;
    const sn = n ? Math.round(liste.reduce((a, x) => a + x.sn, 0) / n) : 0;
    return { n, d, y: n - d - b, b, sn, p: yuzde(d, n) };
  }

  function veliRaporu(geri, filtre = { m: '', gun: 0 }) {
    durdur();
    const tum = kayitlar();
    const sinir = filtre.gun ? Date.now() - filtre.gun * 86400000 : 0;
    const L = tum.filter(x => (!filtre.m || x.m === filtre.m) && x.t >= sinir && TIPLER[x.tip]);
    const g = ozet(L);
    // Alanlar: en zayıftan en güçlüye
    const alan = Object.keys(TIPLER).map(k => ({ k, ...ozet(L.filter(x => x.tip === k)) })).filter(a => a.n);
    alan.sort((a, b) => a.p - b.p || b.n - a.n);
    const hic = Object.keys(TIPLER).filter(k => !alan.some(a => a.k === k));
    const seviye = [1, 2, 3].map(l => ({ l, ...ozet(L.filter(x => x.L === l)) }));
    // Günlere göre (son 10 oynanan gün)
    const gunler = {};
    L.forEach(x => { const a = new Date(x.t).toDateString(); (gunler[a] = gunler[a] || []).push(x); });
    const gunListe = Object.values(gunler).map(v => ({ t: v[0].t, ...ozet(v) })).sort((a, b) => b.t - a.t).slice(0, 10);
    const etiket = p => (p >= 80 ? '<em class="bs-v-iyi">güçlü</em>' : p < 50 ? '<em class="bs-v-zayif">zorlanıyor</em>' : '');
    const segBtn = (ad, val, sec, ozellik) => `<button data-${ozellik}="${val}" class="${sec ? 'secili' : ''}">${ad}</button>`;
    const eski = gecmis().slice(-10).reverse();

    st.el.innerHTML = `<div class="secim bs-veli">
      <h2>📊 Veli Raporu</h2>
      <div class="segment">${segBtn('Hepsi', '', !filtre.m, 'm')}${segBtn('Prova', 'p', filtre.m === 'p', 'm')}${segBtn('Zeka Oyunları', 'a', filtre.m === 'a', 'm')}</div>
      <div class="segment">${segBtn('Tüm zamanlar', 0, !filtre.gun, 'gun')}${segBtn('Son 7 gün', 7, filtre.gun === 7, 'gun')}${segBtn('Son 30 gün', 30, filtre.gun === 30, 'gun')}</div>
      ${g.n ? `
      <div class="bs-v-kartlar">
        <div><b>${g.n}</b>tur</div><div><b>${g.d}</b>doğru</div><div><b>${g.y}</b>yanlış</div>
        ${g.b ? `<div><b>${g.b}</b>süre bitti</div>` : ''}<div><b>%${g.p}</b>başarı</div><div><b>${g.sn} sn</b>tur başına</div>
      </div>
      <h3>Alanlar (en zayıftan güçlüye)</h3>
      <div class="bs-sonuc">${alan.map(a => `<div class="bs-satir">
        <span>${TIPLER[a.k].em} ${TIPLER[a.k].ad} ${etiket(a.p)}</span><span class="bs-cubuk"><i style="width:${a.p}%"></i></span>
        <b>${a.d}/${a.n}</b><small>${a.y} yanlış${a.b ? ` · ${a.b} süre` : ''} · ${a.sn} sn</small></div>`).join('')}</div>
      ${hic.length ? `<p class="bs-bilgi">Henüz oynanmayan: ${hic.map(k => TIPLER[k].ad).join(', ')}</p>` : ''}
      <h3>Zorluk seviyesine göre</h3>
      <div class="bs-v-kartlar">${seviye.map(s => `<div><b>${s.n ? '%' + s.p : '—'}</b>${['Kolay', 'Orta', 'Zor'][s.l - 1]}${s.n ? ` · ${s.n} tur` : ''}</div>`).join('')}</div>
      <h3>Günlere göre</h3>
      <div class="bs-sonuc">${gunListe.map(x => `<div class="bs-satir"><span>${gunAd(x.t)}</span><span class="bs-cubuk"><i style="width:${x.p}%"></i></span><b>%${x.p}</b><small>${x.n} tur</small></div>`).join('')}</div>`
      : '<p class="bs-bilgi">Bu seçimde henüz kayıt yok. Kayıt, rapor eklendikten sonra oynanan turlarla birikir.</p>'}
      ${eski.length && filtre.m !== 'a' ? `<h3>Prova geçmişi</h3><div class="bs-gecmis">${eski.map(x =>
        `<div>${x.tarih} — <b>${x.dogru}/${x.toplam}</b>${x.zayif ? ` · Zorlandığı: ${x.zayif}` : ''}</div>`).join('')}</div>` : ''}
      <div class="bs-butonlar">
        ${g.n ? '<button class="buyuk-btn bas bs-ikincil" id="bs-paylas">Raporu paylaş 📤</button>' : ''}
        <button class="buyuk-btn bas" id="bs-kapat">Kapat</button>
      </div>
    </div>`;

    st.el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => veliRaporu(geri, { ...filtre, m: b.dataset.m }));
    st.el.querySelectorAll('[data-gun]').forEach(b => b.onclick = () => veliRaporu(geri, { ...filtre, gun: +b.dataset.gun }));
    st.el.querySelector('#bs-kapat').onclick = geri;
    const paylas = st.el.querySelector('#bs-paylas');
    if (paylas) paylas.onclick = () => {
      const kapsam = [filtre.m === 'p' ? 'Prova' : filtre.m === 'a' ? 'Zeka Oyunları' : 'Prova + Zeka Oyunları',
        filtre.gun ? `son ${filtre.gun} gün` : 'tüm zamanlar'].join(', ');
      const metin = [`🦉 ${OP.isim} - Bilge Baykuş raporu (${kapsam}), ${gunAd(Date.now())}`,
        `${g.n} tur: ${g.d} doğru, ${g.y} yanlış${g.b ? `, ${g.b} süre bitti` : ''} → %${g.p} başarı, tur başına ${g.sn} sn`,
        '', 'Alanlar (zayıftan güçlüye):',
        ...alan.map(a => `${TIPLER[a.k].em} ${TIPLER[a.k].ad}: ${a.d}/${a.n} (%${a.p})${a.p < 50 ? ' ⚠️' : ''}`),
        '', `Seviye: ${seviye.filter(s => s.n).map(s => `${['Kolay', 'Orta', 'Zor'][s.l - 1]} %${s.p}`).join(', ')}`,
        ...(hic.length ? [`Henüz oynanmayan: ${hic.map(k => TIPLER[k].ad).join(', ')}`] : [])].join('\n');
      if (navigator.share) navigator.share({ text: metin }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(metin).then(() => { paylas.textContent = 'Kopyalandı ✓'; }, () => {});
    };
  }

  function baslat(el, mod) {
    st = {
      el, zamanlar: [],
      seviye: Math.min(3, Math.max(1, parseInt(localStorage.getItem('op_bilsem_seviye'), 10) || 1)),
      adet: +localStorage.getItem('op_bilsem_adet') > TUR_K ? TUR_U : TUR_K,
    };
    if (mod === 'prova') provaMenu(); else alistirmaMenu();
    return durdur;
  }

  OP.kaydet({ id: 'bilsem-prova', ad: 'Prova', emoji: '🚀', renk: '#1e3799', bolum: 'bilsem', baslat: el => baslat(el, 'prova') });
  OP.kaydet({ id: 'bilsem-alistirma', ad: 'Zeka Oyunları', emoji: '🧠', renk: '#0c2461', bolum: 'bilsem', baslat: el => baslat(el, 'alistirma') });
})();
