'use strict';
// Ses efektleri dosyasız: WebAudio ile üretilir. Okuma: tarayıcının Türkçe sesi.
const Ses = (() => {
  let ctx = null;

  function al() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function ton(frekans, bas, sure, tip = 'sine', guc = 0.2) {
    const c = al();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    const t = c.currentTime + bas;
    o.type = tip;
    o.frequency.value = frekans;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(guc, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + sure + 0.05);
  }

  return {
    acik() { return localStorage.getItem('op_ses') !== '0'; },
    degistir() { localStorage.setItem('op_ses', this.acik() ? '0' : '1'); return this.acik(); },
    tik() { if (this.acik()) ton(660, 0, 0.08, 'triangle', 0.15); },
    dogru() {
      if (!this.acik()) return;
      ton(523, 0, 0.15);
      ton(784, 0.12, 0.25);
    },
    yanlis() { if (this.acik()) ton(200, 0, 0.25, 'square', 0.06); },
    // Ksilofon tınısı: temel ton + hafif üst ses, hızlı sönüm
    nota(frekans, sure = 0.6) {
      if (!this.acik()) return;
      ton(frekans, 0, sure, 'sine', 0.3);
      ton(frekans * 4, 0, sure * 0.3, 'sine', 0.05);
    },
    kazan() {
      if (!this.acik()) return;
      [523, 659, 784, 1047].forEach((f, i) => ton(f, i * 0.12, 0.3));
    },
    // bitince: okuma bitince (ses kapalıysa hemen) bir kez çağrılır; onend gelmeyen tarayıcılar için süre tahmini yedek
    soyle(metin, bitince) {
      let bitti = false;
      const son = () => { if (!bitti) { bitti = true; if (bitince) bitince(); } };
      if (!this.acik() || !window.speechSynthesis) { if (bitince) setTimeout(son, 0); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(metin);
      if (bitince) { u.onend = son; u.onerror = son; setTimeout(son, 1500 + metin.length * 90); }
      u.lang = 'tr-TR';
      u.rate = 0.9;
      const v = speechSynthesis.getVoices().find(s => (s.lang || '').toLowerCase().startsWith('tr'));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    },
  };
})();
