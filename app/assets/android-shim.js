// PDAAC 手機版轉接（Android App 與網頁版 /app/ 共用）
//  - 台語：優先播放內建音檔 assets/taigi/（離線），沒有才上網取得
//  - Android App：國語用手機內建 TTS（WebView 沒有 speechSynthesis 語音）
(function () {
  const C = window.Capacitor;
  const native = !!(C && C.isNativePlatform && C.isNativePlatform());
  const TTS = native && C.Plugins && C.Plugins.TextToSpeech;
  const normKip = s => String(s || '').normalize('NFC').replace(/\s+/g, ' ').trim();
  async function kipHash(s) {
    const d = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(normKip(s)));
    return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 20);
  }
  window.PDAAC_ANDROID = {
    native,
    hasTTS: !!TTS,
    speak(text, rate) {
      return Promise.race([
        TTS.speak({ text, lang: 'zh-TW', rate: Math.max(0.5, Math.min(1.5, rate || 1)), pitch: 1, volume: 1 }).catch(() => {}),
        new Promise(r => setTimeout(r, 3000 + text.length * 600))
      ]);
    },
    stop() { try { TTS && TTS.stop(); } catch (e) {} },
    async taigiLocal(kip) {
      try {
        if (!window.crypto || !crypto.subtle) return null;
        const url = './assets/taigi/' + (await kipHash(kip)) + '.wav';
        const r = await fetch(url, { method: 'HEAD' });
        return r.ok ? url : null;
      } catch (e) { return null; }
    }
  };
})();
