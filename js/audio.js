/* Gentle Web Audio API music-box & cute SFX (zero external audio dependencies) */
(function () {
  let ctx = null;
  let playing = false;
  let timer = null;
  let step = 0;

  // Gentle music-box variation of "Happy Birthday" in F major
  const melody = [
    [261.63, 0.35], [261.63, 0.25], [293.66, 0.6], [261.63, 0.6], [349.23, 0.6], [329.63, 1.1],
    [261.63, 0.35], [261.63, 0.25], [293.66, 0.6], [261.63, 0.6], [392.00, 0.6], [349.23, 1.1],
    [261.63, 0.35], [261.63, 0.25], [523.25, 0.6], [440.00, 0.6], [349.23, 0.6], [329.63, 0.6], [293.66, 1.0],
    [466.16, 0.35], [466.16, 0.25], [440.00, 0.6], [349.23, 0.6], [392.00, 0.6], [349.23, 1.3]
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, dur = 0.25, type = 'sine', vol = 0.05) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function scheduleNextNote() {
    if (!playing) return;
    const [freq, beats] = melody[step % melody.length];
    playTone(freq, Math.max(0.35, beats * 0.85), 'triangle', 0.035);
    if (step % 3 === 0) {
      playTone(freq * 0.5, 0.9, 'sine', 0.015);
    }
    step++;
    timer = setTimeout(scheduleNextNote, beats * 650);
  }

  function updateToggleUI() {
    const btn = document.getElementById('soundToggle');
    const lbl = document.getElementById('soundLabel');
    if (!btn || !lbl) return;
    btn.classList.toggle('playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
    lbl.textContent = playing ? 'Sound: On' : 'Sound: Off';
  }

  window.SanaAudio = {
    isPlaying() {
      return playing;
    },
    startMusic() {
      if (playing) return;
      if (!ensureCtx()) return;
      playing = true;
      updateToggleUI();
      scheduleNextNote();
    },
    stopMusic() {
      playing = false;
      clearTimeout(timer);
      updateToggleUI();
    },
    toggleMusic() {
      if (playing) this.stopMusic();
      else this.startMusic();
    },
    playPop() {
      if (!playing) return;
      playTone(520 + Math.random() * 240, 0.14, 'sine', 0.055);
      setTimeout(() => playTone(780 + Math.random() * 180, 0.16, 'triangle', 0.035), 40);
    },
    playDing() {
      if (!playing) return;
      playTone(659.25, 0.22, 'triangle', 0.045);
      setTimeout(() => playTone(880, 0.3, 'sine', 0.04), 70);
    },
    playBonk() {
      if (!playing) return;
      playTone(170, 0.2, 'sawtooth', 0.03);
    },
    playFanfare() {
      if (!playing) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => playTone(f, 0.45, 'triangle', 0.05), idx * 90);
      });
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('soundToggle');
    if (btn) btn.addEventListener('click', () => window.SanaAudio.toggleMusic());
  });
})();
