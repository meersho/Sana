/* Interactive Logic & Cute Birthday Mini-Games for Episode 22: Sana */
(function () {
  const photos = [
    { src: 'assets/photos/01.jpg', cap: 'garden era' },
    { src: 'assets/photos/02.jpg', cap: 'festive glow' },
    { src: 'assets/photos/03.jpg', cap: 'night out, dressed down' },
    { src: 'assets/photos/04.jpg', cap: 'full glam day' },
    { src: 'assets/photos/05.jpg', cap: 'evening walk' },
    { src: 'assets/photos/06.jpg', cap: 'soft selfie' },
    { src: 'assets/photos/07.jpg', cap: 'close up, no filter needed' },
    { src: 'assets/photos/08.jpg', cap: 'thinking pose, main character' },
    { src: 'assets/photos/09.jpg', cap: 'lazy afternoon' },
    { src: 'assets/photos/10.jpg', cap: 'just existing, still iconic' },
    { src: 'assets/photos/11.jpg', cap: 'back in the garden, full circle' }
  ];
  window.SANA_PHOTOS = photos;

  /* ---------- CINEMA NAV & PRESS PLAY ---------- */
  const navPills = document.querySelectorAll('.nav-pill');
  navPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const target = document.getElementById(pill.dataset.target);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const sections = document.querySelectorAll('section[data-scene]');
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navPills.forEach((p) => p.classList.toggle('active', p.dataset.target === id));
        }
      });
    }, { threshold: 0.45 });
    sections.forEach((sec) => navObserver.observe(sec));
  }

  const pressPlayBtn = document.getElementById('pressPlayBtn');
  if (pressPlayBtn) {
    pressPlayBtn.addEventListener('click', () => {
      if (window.Sana3D) window.Sana3D.triggerHeroBurst();
      if (window.SanaAudio && !window.SanaAudio.isPlaying()) {
        window.SanaAudio.startMusic();
      }
      setTimeout(() => {
        const ep1 = document.getElementById('ep1');
        if (ep1) ep1.scrollIntoView({ behavior: 'smooth' });
      }, 260);
    });
  }

  /* ---------- EP1: POLAROID FLIP & TILT ---------- */
  const polaroidCard = document.getElementById('polaroidCard');
  if (polaroidCard) {
    const toggleFlip = () => {
      polaroidCard.classList.toggle('flipped');
      if (window.SanaAudio) window.SanaAudio.playDing();
    };
    polaroidCard.addEventListener('click', toggleFlip);
    polaroidCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleFlip();
      }
    });
    polaroidCard.addEventListener('pointermove', (e) => {
      if (polaroidCard.classList.contains('flipped')) return;
      const r = polaroidCard.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      polaroidCard.style.transform = `rotateY(${nx * 14}deg) rotateX(${-ny * 14}deg)`;
    });
    polaroidCard.addEventListener('pointerleave', () => {
      if (!polaroidCard.classList.contains('flipped')) {
        polaroidCard.style.transform = '';
      }
    });
  }

  /* ---------- EP2: GALLERY (3D CAROUSEL + SMOOTH CARD DECK) ---------- */
  let current = 0;
  let galleryMode = '3d';
  const deck = document.getElementById('deck');
  const counter = document.getElementById('deckCounter');
  const mode3dBtn = document.getElementById('mode3dBtn');
  const modeDeckBtn = document.getElementById('modeDeckBtn');
  const view3d = document.getElementById('view3d');
  const viewDeck = document.getElementById('viewDeck');

  const cardEls = [];
  if (deck) {
    photos.forEach((p, i) => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `<img src="${p.src}" alt="${p.cap}" loading="lazy"><div class="cap">${p.cap}</div>`;
      deck.appendChild(card);
      cardEls.push(card);
    });
  }

  function updateDeckTransforms(dragDx = 0) {
    const total = photos.length;
    cardEls.forEach((card, i) => {
      // Shortest signed cyclic offset so wrapping feels seamless
      let offset = i - current;
      if (offset > total / 2) offset -= total;
      if (offset < -total / 2) offset += total;
      const abs = Math.abs(offset);

      if (abs > 2) {
        card.style.opacity = 0;
        card.style.pointerEvents = 'none';
        card.style.zIndex = 1;
        card.style.transform = `translateX(${offset > 0 ? 70 : -70}px) scale(0.75)`;
      } else {
        const extraX = offset === 0 ? dragDx : 0;
        const extraRot = offset === 0 ? dragDx * 0.04 : 0;
        card.style.transform = `translateX(${offset * 20 + extraX}px) translateY(${abs * 10}px) scale(${1 - abs * 0.08}) rotate(${offset * 3 + extraRot}deg)`;
        card.style.zIndex = 10 - abs;
        card.style.opacity = abs === 0 ? 1 : 0.55;
        card.style.pointerEvents = abs === 0 ? 'auto' : 'none';
      }
    });
    if (counter) {
      counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(photos.length).padStart(2, '0');
    }
    if (window.Sana3D) {
      window.Sana3D.focusGalleryIndex(current);
    }
  }

  function setGalleryIndex(idx) {
    current = ((idx % photos.length) + photos.length) % photos.length;
    updateDeckTransforms(0);
  }
  window.setGalleryIndex = setGalleryIndex;

  function moveCard(dir) {
    setGalleryIndex(current + dir);
    if (window.SanaAudio) window.SanaAudio.playDing();
  }
  window.moveCard = moveCard;

  document.getElementById('prevCardBtn')?.addEventListener('click', () => moveCard(-1));
  document.getElementById('nextCardBtn')?.addEventListener('click', () => moveCard(1));

  // Mouse + Touch drag for Deck
  if (deck) {
    let dragging = false;
    let startX = 0;
    let deltaX = 0;

    deck.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      deltaX = 0;
      const topCard = cardEls[current];
      if (topCard) topCard.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      deltaX = e.clientX - startX;
      updateDeckTransforms(deltaX);
    });

    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      const topCard = cardEls[current];
      if (topCard) topCard.classList.remove('dragging');
      if (Math.abs(deltaX) > 45) {
        moveCard(deltaX < 0 ? 1 : -1);
      } else if (Math.abs(deltaX) < 6) {
        moveCard(1);
      } else {
        updateDeckTransforms(0);
      }
      deltaX = 0;
    });
  }

  function setGalleryMode(mode) {
    galleryMode = mode;
    const is3d = mode === '3d';
    mode3dBtn?.classList.toggle('active', is3d);
    mode3dBtn?.setAttribute('aria-selected', String(is3d));
    modeDeckBtn?.classList.toggle('active', !is3d);
    modeDeckBtn?.setAttribute('aria-selected', String(!is3d));
    if (view3d) view3d.hidden = !is3d;
    if (viewDeck) viewDeck.hidden = is3d;
    if (is3d && window.Sana3D) {
      window.Sana3D.resizeGallery();
      window.Sana3D.focusGalleryIndex(current);
    }
  }

  mode3dBtn?.addEventListener('click', () => setGalleryMode('3d'));
  modeDeckBtn?.addEventListener('click', () => setGalleryMode('deck'));

  // If opened directly from local file:// where WebGL textures may be tainted, default cleanly to Card Stack
  if (window.location.protocol === 'file:' || !window.Sana3D?.available) {
    setGalleryMode('deck');
  } else {
    updateDeckTransforms(0);
  }

  /* ---------- EP3: QUIZ ---------- */
  const qCards = document.querySelectorAll('.q-card');
  const dots = document.getElementById('qProgress');
  if (dots) {
    qCards.forEach((_, i) => {
      const d = document.createElement('div');
      d.className = 'dot' + (i === 0 ? ' on' : '');
      dots.appendChild(d);
    });
  }
  let qIndex = 0;
  let quizLocked = false;
  const scores = [0, 0, 0, 0];

  document.querySelectorAll('.q-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (quizLocked) return;
      quizLocked = true;
      btn.classList.add('selected');
      if (window.SanaAudio) window.SanaAudio.playDing();

      const bucket = parseInt(btn.dataset.s, 10);
      scores[bucket]++;

      setTimeout(() => {
        btn.classList.remove('selected');
        qCards[qIndex].classList.remove('active');
        qIndex++;
        if (qIndex < qCards.length) {
          qCards[qIndex].classList.add('active');
          dots?.children[qIndex]?.classList.add('on');
        } else {
          const maxScore = Math.max(...scores);
          const topCandidates = scores
            .map((v, idx) => (v === maxScore ? idx : -1))
            .filter((idx) => idx !== -1);
          const chosen = topCandidates[topCandidates.length - 1];
          document.querySelector(`.result[data-r="${chosen}"]`)?.classList.add('active');
        }
        quizLocked = false;
      }, 220);
    });
  });

  window.resetQuiz = function () {
    document.querySelectorAll('.result').forEach((r) => r.classList.remove('active'));
    qCards.forEach((c) => c.classList.remove('active'));
    qIndex = 0;
    qCards[0]?.classList.add('active');
    if (dots) {
      Array.from(dots.children).forEach((d, i) => d.classList.toggle('on', i === 0));
    }
    scores.fill(0);
  };

  /* ---------- BONUS ARCADE TABS ---------- */
  const arcadeTabs = document.querySelectorAll('.arcade-tab');
  const gamePanels = document.querySelectorAll('.game-panel');
  arcadeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const g = tab.dataset.game;
      arcadeTabs.forEach((t) => t.classList.toggle('active', t === tab));
      gamePanels.forEach((p) => p.classList.toggle('active', p.id === `panel-${g}`));
      if (g === 'balloons' && window.Sana3D) {
        setTimeout(() => window.Sana3D.resizeBalloons(), 30);
      }
    });
  });

  /* ---------- MINI-GAME 1: 3D WISH BALLOON POP ---------- */
  const wishNotes = [
    'Certified 11pm drama consultant',
    'Forever my shorty (arm-rest privileges active)',
    'Chai always tastes better when you are rambling',
    'Main character energy: 1000%',
    '22 looks iconic on you already',
    'Best dramatic gasp in the neighborhood',
    'Still my favorite two-doors-away human',
    'May every cliffhanger this year land in your favor',
    'Zero bad angles, zero skips',
    'Secret Unlock: Unlimited 2am voice-note pass!'
  ];
  let poppedCount = 0;
  const balloonScoreEl = document.getElementById('balloonScore');
  const wishToastEl = document.getElementById('wishToast');

  window.onBalloonPopped = function () {
    const note = wishNotes[poppedCount % wishNotes.length];
    poppedCount++;
    if (balloonScoreEl) balloonScoreEl.textContent = String(poppedCount);
    if (wishToastEl) {
      wishToastEl.textContent = poppedCount === 10
        ? 'All 10 wishes unlocked! Happy 22st, Twin!'
        : `"${note}"`;
    }
    if (window.SanaAudio) window.SanaAudio.playPop();
    if (poppedCount === 10) {
      launchConfetti(90);
      if (window.SanaAudio) window.SanaAudio.playFanfare();
    }
  };

  document.getElementById('resetBalloonsBtn')?.addEventListener('click', () => {
    poppedCount = 0;
    if (balloonScoreEl) balloonScoreEl.textContent = '0';
    if (wishToastEl) wishToastEl.textContent = 'Tap floating 3D balloons to pop open tiny birthday notes';
    if (window.Sana3D) window.Sana3D.resetBalloons();
  });

  /* ---------- MINI-GAME 2: PHOTO MEMORY MATCH ---------- */
  const memoryGrid = document.getElementById('memoryGrid');
  const memMatchesEl = document.getElementById('memMatches');
  const memMovesEl = document.getElementById('memMoves');
  const memToastEl = document.getElementById('memoryToast');
  let memFirst = null;
  let memLock = false;
  let memMatches = 0;
  let memMoves = 0;

  function initMemoryGame() {
    if (!memoryGrid) return;
    const chosen = photos.slice(0, 6);
    const deckCards = [...chosen, ...chosen]
      .map((item, idx) => ({ ...item, uid: idx, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort);

    memFirst = null;
    memLock = false;
    memMatches = 0;
    memMoves = 0;
    if (memMatchesEl) memMatchesEl.textContent = '0';
    if (memMovesEl) memMovesEl.textContent = '0';
    if (memToastEl) memToastEl.textContent = "Match Sana's eras in pairs";

    memoryGrid.innerHTML = '';
    deckCards.forEach((cardData) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mem-card';
      btn.dataset.cap = cardData.cap;
      btn.setAttribute('aria-label', 'Hidden photo card');
      btn.innerHTML = `
        <div class="mem-inner">
          <div class="mem-front">22<span>SANA</span></div>
          <div class="mem-back"><img src="${cardData.src}" alt="${cardData.cap}"></div>
        </div>
      `;
      btn.addEventListener('click', () => onMemCardClick(btn));
      memoryGrid.appendChild(btn);
    });
  }

  function onMemCardClick(card) {
    if (memLock || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    card.classList.add('flipped');
    if (window.SanaAudio) window.SanaAudio.playDing();

    if (!memFirst) {
      memFirst = card;
      return;
    }

    memMoves++;
    if (memMovesEl) memMovesEl.textContent = String(memMoves);

    if (memFirst.dataset.cap === card.dataset.cap) {
      memFirst.classList.add('matched');
      card.classList.add('matched');
      memMatches++;
      if (memMatchesEl) memMatchesEl.textContent = String(memMatches);
      if (memToastEl) {
        memToastEl.textContent = memMatches === 6
          ? `All 6 eras matched in ${memMoves} moves! Certified Twin Memory.`
          : `Matched: "${card.dataset.cap}"`;
      }
      memFirst = null;
      if (memMatches === 6) {
        launchConfetti(90);
        if (window.SanaAudio) window.SanaAudio.playFanfare();
      }
    } else {
      memLock = true;
      const prev = memFirst;
      memFirst = null;
      setTimeout(() => {
        prev.classList.remove('flipped');
        card.classList.remove('flipped');
        memLock = false;
      }, 680);
    }
  }

  document.getElementById('resetMemoryBtn')?.addEventListener('click', initMemoryGame);
  initMemoryGame();

  /* ---------- MINI-GAME 3: CHAI & CAKE CATCHER ---------- */
  const catcherCanvas = document.getElementById('catcher-canvas');
  const catcherOverlay = document.getElementById('catcherOverlay');
  const startCatcherBtn = document.getElementById('startCatcherBtn');
  const restartCatcherBtn = document.getElementById('restartCatcherBtn');
  const catcherScoreEl = document.getElementById('catcherScore');
  const catcherTimeEl = document.getElementById('catcherTime');

  if (catcherCanvas) {
    const cctx = catcherCanvas.getContext('2d');
    let running = false;
    let score = 0;
    let timeLeft = 30;
    let basketX = catcherCanvas.width / 2;
    const basketW = 76;
    let items = [];
    let popups = [];
    let spawnTimer = 0;
    let timerInterval = null;
    let keys = { left: false, right: false };

    const dropTypes = [
      { emoji: '☕', pts: 1, weight: 0.48 },
      { emoji: '🍰', pts: 2, weight: 0.25 },
      { emoji: '⭐', pts: 3, weight: 0.12 },
      { emoji: '⏰', pts: -2, weight: 0.15 }
    ];

    function pickDrop() {
      const r = Math.random();
      let acc = 0;
      for (const d of dropTypes) {
        acc += d.weight;
        if (r <= acc) return d;
      }
      return dropTypes[0];
    }

    function startCatcher() {
      running = true;
      score = 0;
      timeLeft = 30;
      items = [];
      popups = [];
      spawnTimer = 0;
      if (catcherScoreEl) catcherScoreEl.textContent = '0';
      if (catcherTimeEl) catcherTimeEl.textContent = '30';
      if (catcherOverlay) catcherOverlay.hidden = true;

      clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        if (!running) return;
        timeLeft--;
        if (catcherTimeEl) catcherTimeEl.textContent = String(timeLeft);
        if (timeLeft <= 0) {
          endCatcher();
        }
      }, 1000);
      requestAnimationFrame(catcherLoop);
    }

    function endCatcher() {
      running = false;
      clearInterval(timerInterval);
      const won = score >= 22;
      if (won) {
        launchConfetti(90);
        if (window.SanaAudio) window.SanaAudio.playFanfare();
      }
      if (catcherOverlay) {
        catcherOverlay.hidden = false;
        const h4 = catcherOverlay.querySelector('h4');
        const p = catcherOverlay.querySelector('p');
        const btn = catcherOverlay.querySelector('button');
        if (h4) h4.textContent = won ? '22nd Birthday Queen!' : `Nice Try! Score: ${score}`;
        if (p) p.textContent = won
          ? `You scored ${score} points! Certified chai & cake champion.`
          : `You caught ${score} points — get 22+ to unlock the birthday crown!`;
        if (btn) btn.textContent = 'Play Again';
      }
    }

    function setBasketFromClientX(clientX) {
      const rect = catcherCanvas.getBoundingClientRect();
      const rel = ((clientX - rect.left) / rect.width) * catcherCanvas.width;
      basketX = Math.max(basketW / 2, Math.min(catcherCanvas.width - basketW / 2, rel));
    }

    catcherCanvas.addEventListener('pointermove', (e) => {
      if (running) setBasketFromClientX(e.clientX);
    });
    catcherCanvas.addEventListener('pointerdown', (e) => {
      if (running) setBasketFromClientX(e.clientX);
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') keys.left = true;
      if (e.key === 'ArrowRight') keys.right = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.key === 'ArrowLeft') keys.left = false;
      if (e.key === 'ArrowRight') keys.right = false;
    });

    function catcherLoop() {
      if (!running) return;
      if (keys.left) basketX = Math.max(basketW / 2, basketX - 6);
      if (keys.right) basketX = Math.min(catcherCanvas.width - basketW / 2, basketX + 6);

      cctx.clearRect(0, 0, catcherCanvas.width, catcherCanvas.height);

      spawnTimer++;
      if (spawnTimer % 26 === 0) {
        const t = pickDrop();
        items.push({
          x: 24 + Math.random() * (catcherCanvas.width - 48),
          y: -18,
          vy: 2.3 + Math.random() * 1.8,
          emoji: t.emoji,
          pts: t.pts
        });
      }

      // Draw basket
      const by = catcherCanvas.height - 32;
      cctx.fillStyle = '#cfa15a';
      if (typeof cctx.roundRect === 'function') {
        cctx.beginPath();
        cctx.roundRect(basketX - basketW / 2, by, basketW, 18, 9);
        cctx.fill();
      } else {
        cctx.fillRect(basketX - basketW / 2, by, basketW, 18);
      }
      cctx.fillStyle = '#2b0f16';
      cctx.font = 'bold 10px Poppins, sans-serif';
      cctx.textAlign = 'center';
      cctx.fillText('SANA 22', basketX, by + 13);

      // Items
      cctx.font = '24px serif';
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy;
        cctx.fillText(it.emoji, it.x, it.y);

        if (it.y >= by - 8 && it.y <= by + 22 && Math.abs(it.x - basketX) < basketW / 2 + 12) {
          score = Math.max(0, score + it.pts);
          if (catcherScoreEl) catcherScoreEl.textContent = String(score);
          popups.push({
            x: it.x,
            y: by - 10,
            txt: it.pts > 0 ? `+${it.pts}` : `${it.pts}`,
            color: it.pts > 0 ? '#e6cfa0' : '#ff8a80',
            life: 32
          });
          if (window.SanaAudio) {
            if (it.pts > 0) window.SanaAudio.playDing();
            else window.SanaAudio.playBonk();
          }
          items.splice(i, 1);
          continue;
        }
        if (it.y > catcherCanvas.height + 24) {
          items.splice(i, 1);
        }
      }

      // Floating score popups
      cctx.font = 'bold 14px Poppins, sans-serif';
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        cctx.fillStyle = p.color;
        cctx.globalAlpha = p.life / 32;
        cctx.fillText(p.txt, p.x, p.y);
        cctx.globalAlpha = 1;
        p.y -= 1;
        p.life--;
        if (p.life <= 0) popups.splice(i, 1);
      }

      requestAnimationFrame(catcherLoop);
    }

    startCatcherBtn?.addEventListener('click', startCatcher);
    restartCatcherBtn?.addEventListener('click', startCatcher);
  }

  /* ---------- EP4: LETTER & VIRTUAL HUG ---------- */
  const envelopeBtn = document.getElementById('envelopeBtn');
  const letterModal = document.getElementById('letterModal');
  const closeLetterBtn = document.getElementById('closeLetterBtn');
  const hugBtn = document.getElementById('hugBtn');

  function openLetter() {
    envelopeBtn?.classList.add('opening');
    setTimeout(() => {
      letterModal?.classList.add('open');
      if (window.SanaAudio) window.SanaAudio.playDing();
    }, 180);
  }
  function closeLetter() {
    letterModal?.classList.remove('open');
    envelopeBtn?.classList.remove('opening');
  }

  envelopeBtn?.addEventListener('click', openLetter);
  closeLetterBtn?.addEventListener('click', closeLetter);
  letterModal?.addEventListener('click', (e) => {
    if (e.target === letterModal) closeLetter();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && letterModal?.classList.contains('open')) {
      closeLetter();
    }
  });

  hugBtn?.addEventListener('click', (e) => {
    if (window.SanaAudio) window.SanaAudio.playFanfare();
    const icons = ['🤍', '✨', '💛', '🎂'];
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('div');
      el.className = 'floating-heart';
      el.textContent = icons[i % icons.length];
      el.style.left = `${e.clientX + (Math.random() - 0.5) * 180}px`;
      el.style.top = `${e.clientY + (Math.random() - 0.5) * 40}px`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
    hugBtn.textContent = '🤍 Hug Delivered!';
  });

  /* ---------- EP5: FINALE CAKE BLOW & CONFETTI ---------- */
  let blown = false;
  const finaleMsg = document.getElementById('finaleMsg');
  const blowBtn = document.getElementById('blowBtn');
  const micBlowBtn = document.getElementById('micBlowBtn');
  const relightBtn = document.getElementById('relightBtn');

  function blowCandle() {
    if (blown) return;
    blown = true;
    if (window.Sana3D) window.Sana3D.blowOutCake();
    if (finaleMsg) finaleMsg.textContent = 'Happy 22st, Twin 🎂';
    if (relightBtn) relightBtn.hidden = false;
    if (window.SanaAudio) window.SanaAudio.playFanfare();
    launchConfetti(160);
  }
  window.triggerBlowCandle = blowCandle;

  function relightCandle() {
    blown = false;
    if (window.Sana3D) window.Sana3D.relightCake();
    if (finaleMsg) finaleMsg.textContent = 'make another wish & blow!';
    if (relightBtn) relightBtn.hidden = true;
  }

  blowBtn?.addEventListener('click', blowCandle);
  relightBtn?.addEventListener('click', relightCandle);

  micBlowBtn?.addEventListener('click', async () => {
    if (blown) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      if (finaleMsg) finaleMsg.textContent = 'Mic unavailable here — tap Blow Out Candles!';
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC();
      const src = ac.createMediaStreamSource(stream);
      const analyser = ac.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      if (finaleMsg) finaleMsg.textContent = 'Listening... blow into your mic!';

      let checks = 0;
      const poll = () => {
        if (blown || checks > 240) {
          stream.getTracks().forEach((t) => t.stop());
          ac.close().catch(() => {});
          return;
        }
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        if (avg > 48) {
          blowCandle();
          stream.getTracks().forEach((t) => t.stop());
          ac.close().catch(() => {});
          return;
        }
        checks++;
        requestAnimationFrame(poll);
      };
      poll();
    } catch (err) {
      if (finaleMsg) finaleMsg.textContent = 'Mic blocked — tap Blow Out Candles instead!';
    }
  });

  /* ---------- 2D CONFETTI OVERLAY ---------- */
  const confettiCanvas = document.getElementById('confetti');
  const ctx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  function resizeConfetti() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  let confettiAnimId = null;
  function launchConfetti(amount = 140) {
    if (!confettiCanvas || !ctx) return;
    cancelAnimationFrame(confettiAnimId);
    const colors = ['#cfa15a', '#d99a90', '#f4ead9', '#e6cfa0', '#9a4255'];
    const pieces = Array.from({ length: amount }, () => ({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * confettiCanvas.height * 0.3,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 10,
      color: colors[Math.floor(Math.random() * colors.length)],
      vy: 2.2 + Math.random() * 3.2,
      vx: -1.6 + Math.random() * 3.2,
      rot: Math.random() * 360,
      vr: -6 + Math.random() * 12
    }));
    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frame < 210) confettiAnimId = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
    tick();
  }
})();
