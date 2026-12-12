/* Interactive Three.js 3D Scenes for Episode 22: Sana */
(function () {
  if (typeof THREE === 'undefined') {
    window.Sana3D = {
      available: false,
      triggerHeroBurst() {},
      focusGalleryIndex() {},
      resizeGallery() {},
      resetBalloons() {},
      resizeBalloons() {},
      blowOutCake() {},
      relightCake() {}
    };
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  function makeCircleTexture(innerColor, outerColor) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.45, outerColor);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function createRenderer(canvas) {
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      return renderer;
    } catch (err) {
      return null;
    }
  }

  function observeVisibility(el, onChange) {
    if (!('IntersectionObserver' in window)) {
      onChange(true);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => onChange(entry.isIntersecting));
    }, { threshold: 0.05 });
    io.observe(el);
  }

  /* =========================================================
     1. GLOBAL AMBIENT STARFIELD & CINEMA DUST (#three-bg)
     ========================================================= */
  function initGlobalBg() {
    const canvas = document.getElementById('three-bg');
    if (!canvas) return;
    const renderer = createRenderer(canvas);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 18;

    const count = 360;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#cfa15a'),
      new THREE.Color('#e6cfa0'),
      new THREE.Color('#d99a90'),
      new THREE.Color('#f4ead9')
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.42,
      map: makeCircleTexture('rgba(255,245,220,1)', 'rgba(207,161,90,0.35)'),
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const stars = new THREE.Points(geo, mat);
    scene.add(stars);

    function resize() {
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!reducedMotion) {
        stars.rotation.y = t * 0.025 + pointer.x * 0.08;
        stars.rotation.x = pointer.y * 0.05 + (window.scrollY * 0.00025);
        stars.position.y = Math.sin(t * 0.4) * 0.35;
      }
      renderer.render(scene, camera);
    }
    animate();
  }

  /* =========================================================
     2. HERO STAGE (#three-hero)
     ========================================================= */
  let heroBurstFn = () => {};
  function initHeroStage() {
    const canvas = document.getElementById('three-hero');
    const section = document.getElementById('title');
    if (!canvas || !section) return;
    const renderer = createRenderer(canvas);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 60);
    camera.position.z = 9;

    scene.add(new THREE.AmbientLight(0xffe6c7, 0.6));
    const keyLight = new THREE.PointLight(0xffcf87, 2.2, 30);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0xd99a90, 1.5, 25);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    const group = new THREE.Group();
    scene.add(group);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd8ab63,
      metalness: 0.85,
      roughness: 0.22,
      emissive: 0x3b2108,
      emissiveIntensity: 0.35
    });

    const roseMat = new THREE.MeshStandardMaterial({
      color: 0xd99a90,
      metalness: 0.65,
      roughness: 0.28,
      emissive: 0x2a0c12,
      emissiveIntensity: 0.3
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.045, 16, 96), goldMat);
    outerRing.rotation.x = 0.65;
    outerRing.rotation.y = 0.35;
    group.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.032, 16, 80), roseMat);
    innerRing.rotation.x = -0.5;
    innerRing.rotation.z = 0.4;
    group.add(innerRing);

    // Floating orbiting golden gems
    const orbs = [];
    const orbGeo = new THREE.OctahedronGeometry(0.14, 0);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(orbGeo, i % 2 === 0 ? goldMat : roseMat);
      const ang = (i / 14) * Math.PI * 2;
      const rad = 2.6 + (i % 3) * 0.38;
      m.userData = { ang, rad, speed: 0.35 + (i % 4) * 0.08, yAmp: 0.45 + (i % 3) * 0.2 };
      group.add(m);
      orbs.push(m);
    }

    // Burst particle system on "Press Play"
    const burstCount = 90;
    const burstPos = new Float32Array(burstCount * 3);
    const burstVel = [];
    for (let i = 0; i < burstCount; i++) {
      burstVel.push(new THREE.Vector3());
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      size: 0.25,
      color: 0xffe0a3,
      map: makeCircleTexture('rgba(255,250,235,1)', 'rgba(207,161,90,0.4)'),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    scene.add(burstPoints);

    let burstLife = 0;
    heroBurstFn = () => {
      burstLife = 1.0;
      burstMat.opacity = 1;
      for (let i = 0; i < burstCount; i++) {
        burstPos[i * 3] = 0;
        burstPos[i * 3 + 1] = -0.3;
        burstPos[i * 3 + 2] = 1;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const speed = 0.06 + Math.random() * 0.14;
        burstVel[i].set(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed + 0.03,
          Math.sin(phi) * Math.sin(theta) * speed
        );
      }
      burstGeo.attributes.position.needsUpdate = true;
    };

    function resize() {
      const w = section.clientWidth || window.innerWidth;
      const h = section.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    let visible = true;
    observeVisibility(section, (v) => { visible = v; });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();

      if (!reducedMotion) {
        group.rotation.y += (pointer.x * 0.45 - group.rotation.y) * 0.04;
        group.rotation.x += (-pointer.y * 0.25 - group.rotation.x) * 0.04;
        outerRing.rotation.z = t * 0.16;
        innerRing.rotation.y = -t * 0.24;
        orbs.forEach((o) => {
          const a = o.userData.ang + t * o.userData.speed;
          o.position.set(
            Math.cos(a) * o.userData.rad,
            Math.sin(a * 1.4) * o.userData.yAmp,
            Math.sin(a) * o.userData.rad * 0.5
          );
          o.rotation.y = t * 1.2;
        });
      }

      if (burstLife > 0) {
        burstLife -= 0.018;
        burstMat.opacity = Math.max(0, burstLife);
        for (let i = 0; i < burstCount; i++) {
          burstPos[i * 3] += burstVel[i].x;
          burstPos[i * 3 + 1] += burstVel[i].y;
          burstPos[i * 3 + 2] += burstVel[i].z;
          burstVel[i].multiplyScalar(0.97);
        }
        burstGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  /* =========================================================
     3. 3D PHOTO CAROUSEL RING (#three-gallery)
     ========================================================= */
  let galleryFocusFn = () => {};
  let galleryResizeFn = () => {};
  function init3DGallery() {
    const stage = document.getElementById('threeGalleryStage');
    const canvas = document.getElementById('three-gallery');
    const capEl = document.getElementById('threeCaption');
    if (!stage || !canvas || !window.SANA_PHOTOS) return;

    const renderer = createRenderer(canvas);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 50);
    camera.position.set(0, 0.25, 7.6);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const spot = new THREE.PointLight(0xffd394, 1.4, 25);
    spot.position.set(0, 4, 7);
    scene.add(spot);

    const ring = new THREE.Group();
    scene.add(ring);

    const photos = window.SANA_PHOTOS;
    const total = photos.length;
    const radius = 3.9;
    const cardMeshes = [];
    const loader = new THREE.TextureLoader();

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xcfa15a,
      metalness: 0.72,
      roughness: 0.28
    });

    photos.forEach((p, idx) => {
      const ang = (idx / total) * Math.PI * 2;
      const cardGroup = new THREE.Group();
      cardGroup.position.set(Math.sin(ang) * radius, 0, Math.cos(ang) * radius);
      cardGroup.rotation.y = ang;

      const backing = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.92, 0.05), frameMat);
      cardGroup.add(backing);

      const photoMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      loader.load(
        p.src,
        (tex) => {
          tex.encoding = THREE.sRGBEncoding;
          photoMat.map = tex;
          photoMat.needsUpdate = true;
        },
        undefined,
        () => {
          // Graceful tint if opened over restricted file:// origin
          photoMat.color.setHex(0x5a2430);
        }
      );

      const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.82), photoMat);
      photoPlane.position.z = 0.03;
      photoPlane.userData = { index: idx };
      cardGroup.add(photoPlane);

      cardMeshes.push(photoPlane);
      ring.add(cardGroup);
    });

    let targetAngle = 0;
    let currentAngle = 0;
    let selectedIndex = 0;

    function updateCaption(idx) {
      if (capEl && photos[idx]) {
        capEl.textContent = `${String(idx + 1).padStart(2, '0')} · ${photos[idx].cap}`;
      }
    }

    galleryFocusFn = (idx) => {
      selectedIndex = ((idx % total) + total) % total;
      const step = (Math.PI * 2) / total;
      const desired = -selectedIndex * step;
      // Shortest angular path
      let diff = (desired - targetAngle) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      targetAngle += diff;
      updateCaption(selectedIndex);
    };

    // Drag to spin + click raycasting
    let dragging = false;
    let startX = 0;
    let dragMoved = false;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      dragMoved = false;
      startX = e.clientX;
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) dragMoved = true;
      targetAngle += dx * 0.008;
      startX = e.clientX;
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;

      if (!dragMoved) {
        const rect = canvas.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(ndc, camera);
          const hits = raycaster.intersectObjects(cardMeshes);
          if (hits.length > 0) {
            const idx = hits[0].object.userData.index;
            if (typeof window.setGalleryIndex === 'function') {
              window.setGalleryIndex(idx);
            } else {
              galleryFocusFn(idx);
            }
            if (window.SanaAudio) window.SanaAudio.playDing();
          }
        }
      } else {
        // Snap nearest front card
        const step = (Math.PI * 2) / total;
        const norm = ((-targetAngle / step) % total + total) % total;
        const nearest = Math.round(norm) % total;
        if (typeof window.setGalleryIndex === 'function') {
          window.setGalleryIndex(nearest);
        } else {
          galleryFocusFn(nearest);
        }
      }
    });

    galleryResizeFn = () => {
      const w = stage.clientWidth || 600;
      const h = stage.clientHeight || 420;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    galleryResizeFn();
    window.addEventListener('resize', galleryResizeFn);

    let visible = false;
    observeVisibility(stage, (v) => { visible = v; });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();
      currentAngle += (targetAngle - currentAngle) * 0.1;
      ring.rotation.y = currentAngle;
      if (!reducedMotion) {
        ring.position.y = Math.sin(t * 1.1) * 0.08;
      }
      renderer.render(scene, camera);
    }
    animate();
  }

  /* =========================================================
     4. MINI-GAME 1: THREE.JS 3D WISH BALLOON POP (#three-balloons)
     ========================================================= */
  let balloonResetFn = () => {};
  let balloonResizeFn = () => {};
  function init3DBalloons() {
    const canvas = document.getElementById('three-balloons');
    if (!canvas) return;
    const stage = canvas.parentElement;
    const renderer = createRenderer(canvas);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 40);
    camera.position.z = 8.5;

    scene.add(new THREE.AmbientLight(0xfff0dd, 0.75));
    const dir = new THREE.DirectionalLight(0xffe1b0, 1.3);
    dir.position.set(3, 6, 5);
    scene.add(dir);
    const fill = new THREE.PointLight(0xd99a90, 1.0, 20);
    fill.position.set(-4, -2, 4);
    scene.add(fill);

    const balloonPalette = [0xcfa15a, 0xd99a90, 0x9a4255, 0xe6cfa0, 0xb85b6f];
    const sphereGeo = new THREE.SphereGeometry(0.48, 24, 20);
    const knotGeo = new THREE.ConeGeometry(0.08, 0.14, 12);
    const stringGeo = new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6);
    const stringMat = new THREE.MeshBasicMaterial({ color: 0xe6cfa0, transparent: true, opacity: 0.55 });

    const balloons = [];
    const pops = [];
    const sparkGeo = new THREE.BoxGeometry(0.07, 0.07, 0.07);

    function spawnBalloon(yOverride) {
      const g = new THREE.Group();
      const col = balloonPalette[Math.floor(Math.random() * balloonPalette.length)];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.22,
        metalness: 0.25,
        emissive: col,
        emissiveIntensity: 0.14
      });

      const body = new THREE.Mesh(sphereGeo, mat);
      body.scale.set(0.95, 1.18, 0.95);
      g.add(body);

      const knot = new THREE.Mesh(knotGeo, mat);
      knot.position.y = -0.58;
      g.add(knot);

      const str = new THREE.Mesh(stringGeo, stringMat);
      str.position.y = -1.1;
      g.add(str);

      g.position.set(
        (Math.random() - 0.5) * 6.2,
        typeof yOverride === 'number' ? yOverride : -3.8 - Math.random() * 1.5,
        (Math.random() - 0.5) * 1.8
      );

      g.userData = {
        speed: 0.012 + Math.random() * 0.012,
        swaySeed: Math.random() * Math.PI * 2,
        swayAmp: 0.006 + Math.random() * 0.006,
        color: col,
        body
      };

      scene.add(g);
      balloons.push(g);
    }

    function populate(count) {
      while (balloons.length) {
        scene.remove(balloons.pop());
      }
      for (let i = 0; i < count; i++) {
        spawnBalloon(-2.8 + (i / count) * 5.2);
      }
    }
    populate(8);

    balloonResetFn = () => populate(8);

    function spawnPopBurst(pos, hexColor) {
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(
          sparkGeo,
          new THREE.MeshBasicMaterial({ color: hexColor, transparent: true, opacity: 1 })
        );
        m.position.copy(pos);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const sp = 0.05 + Math.random() * 0.08;
        m.userData = {
          vx: Math.sin(phi) * Math.cos(theta) * sp,
          vy: Math.cos(phi) * sp + 0.02,
          vz: Math.sin(phi) * Math.sin(theta) * sp,
          life: 1.0
        };
        scene.add(m);
        pops.push(m);
      }
    }

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const targets = balloons.map((b) => b.userData.body);
      const hits = raycaster.intersectObjects(targets);
      if (hits.length > 0) {
        const hitBody = hits[0].object;
        const idx = balloons.findIndex((b) => b.userData.body === hitBody);
        if (idx !== -1) {
          const b = balloons[idx];
          spawnPopBurst(b.position, b.userData.color);
          scene.remove(b);
          balloons.splice(idx, 1);
          spawnBalloon(-4.0);
          if (typeof window.onBalloonPopped === 'function') {
            window.onBalloonPopped();
          }
        }
      }
    });

    balloonResizeFn = () => {
      const w = stage.clientWidth || 560;
      const h = stage.clientHeight || 360;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    balloonResizeFn();
    window.addEventListener('resize', balloonResizeFn);

    let visible = false;
    observeVisibility(stage, (v) => { visible = v; });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();

      balloons.forEach((b) => {
        if (!reducedMotion) {
          b.position.y += b.userData.speed;
          b.position.x += Math.sin(t * 1.4 + b.userData.swaySeed) * b.userData.swayAmp;
          b.rotation.z = Math.sin(t * 1.6 + b.userData.swaySeed) * 0.08;
        }
        if (b.position.y > 4.2) {
          b.position.y = -4.0;
          b.position.x = (Math.random() - 0.5) * 6.2;
        }
      });

      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.position.x += p.userData.vx;
        p.position.y += p.userData.vy;
        p.position.z += p.userData.vz;
        p.userData.vy -= 0.0025;
        p.rotation.x += 0.12;
        p.rotation.y += 0.14;
        p.userData.life -= 0.032;
        p.material.opacity = Math.max(0, p.userData.life);
        if (p.userData.life <= 0) {
          scene.remove(p);
          p.material.dispose();
          pops.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  /* =========================================================
     5. FINALE: 3D BIRTHDAY CAKE & CANDLES (#three-cake)
     ========================================================= */
  let blowOutCakeFn = () => {};
  let relightCakeFn = () => {};
  function init3DCake() {
    const stage = document.getElementById('cakeStage');
    const canvas = document.getElementById('three-cake');
    if (!stage || !canvas) return;
    const renderer = createRenderer(canvas);
    if (!renderer) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    camera.position.set(0, 2.2, 6.2);
    camera.lookAt(0, 0.4, 0);

    scene.add(new THREE.AmbientLight(0xffe6cc, 0.72));
    const key = new THREE.DirectionalLight(0xffe2b6, 1.15);
    key.position.set(3, 6, 4);
    scene.add(key);

    const candleLight = new THREE.PointLight(0xffaa44, 1.8, 12);
    candleLight.position.set(0, 2.2, 0.6);
    scene.add(candleLight);

    const cakeGroup = new THREE.Group();
    cakeGroup.position.y = -0.55;
    scene.add(cakeGroup);

    const goldMat = new THREE.MeshStandardMaterial({ color: 0xcfa15a, metalness: 0.78, roughness: 0.25 });
    const maroonMat = new THREE.MeshStandardMaterial({ color: 0x6b2232, roughness: 0.55 });
    const roseMat = new THREE.MeshStandardMaterial({ color: 0x9a4255, roughness: 0.5 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xf4ead9, roughness: 0.42 });

    // Golden pedestal plate
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.75, 0.14, 40), goldMat);
    plate.position.y = 0;
    cakeGroup.add(plate);

    // Tier 1 (bottom)
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.72, 40), maroonMat);
    tier1.position.y = 0.43;
    cakeGroup.add(tier1);
    const frost1 = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.075, 12, 48), creamMat);
    frost1.rotation.x = Math.PI / 2;
    frost1.position.y = 0.78;
    cakeGroup.add(frost1);

    // Tier 2 (middle)
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.64, 36), roseMat);
    tier2.position.y = 1.11;
    cakeGroup.add(tier2);
    const frost2 = new THREE.Mesh(new THREE.TorusGeometry(1.13, 0.065, 12, 44), creamMat);
    frost2.rotation.x = Math.PI / 2;
    frost2.position.y = 1.42;
    cakeGroup.add(frost2);

    // Tier 3 (top)
    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.54, 32), maroonMat);
    tier3.position.y = 1.7;
    cakeGroup.add(tier3);
    const topFrost = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.09, 32), creamMat);
    topFrost.position.y = 1.98;
    cakeGroup.add(topFrost);

    // Golden pearl dots around tier 1
    const pearlGeo = new THREE.SphereGeometry(0.06, 10, 10);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const p = new THREE.Mesh(pearlGeo, goldMat);
      p.position.set(Math.cos(a) * 1.56, 0.16, Math.sin(a) * 1.56);
      cakeGroup.add(p);
    }

    // 5 Candles on top tier
    const flames = [];
    const smokeParticles = [];
    const candleGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.48, 12);
    const flameGeo = new THREE.ConeGeometry(0.065, 0.19, 12);
    const candleOffsets = [
      [0, 0],
      [-0.4, 0.2],
      [0.4, 0.2],
      [-0.32, -0.32],
      [0.32, -0.32]
    ];

    candleOffsets.forEach(([cx, cz], idx) => {
      const c = new THREE.Mesh(candleGeo, idx === 0 ? goldMat : creamMat);
      c.position.set(cx, 2.24, cz);
      cakeGroup.add(c);

      const fMat = new THREE.MeshBasicMaterial({ color: 0xffc65c, transparent: true, opacity: 0.95 });
      const flame = new THREE.Mesh(flameGeo, fMat);
      flame.position.set(cx, 2.57, cz);
      flame.userData = { seed: idx * 1.7, baseY: 2.57 };
      cakeGroup.add(flame);
      flames.push(flame);
    });

    // 3D Celebration Fireworks/Confetti Particles
    const fwParticles = [];
    const fwGeo = new THREE.OctahedronGeometry(0.06, 0);
    const fwColors = [0xcfa15a, 0xd99a90, 0xf4ead9, 0xffe08a, 0xb85b6f];
    function launch3DFireworks() {
      for (let i = 0; i < 55; i++) {
        const m = new THREE.Mesh(
          fwGeo,
          new THREE.MeshBasicMaterial({
            color: fwColors[i % fwColors.length],
            transparent: true,
            opacity: 1
          })
        );
        m.position.set(0, 2.5, 0);
        const theta = Math.random() * Math.PI * 2;
        const speed = 0.03 + Math.random() * 0.075;
        m.userData = {
          vx: Math.cos(theta) * speed,
          vy: 0.05 + Math.random() * 0.09,
          vz: Math.sin(theta) * speed,
          life: 1.0
        };
        cakeGroup.add(m);
        fwParticles.push(m);
      }
    }

    const smokeGeo = new THREE.SphereGeometry(0.055, 8, 8);
    function spawnSmoke() {
      candleOffsets.forEach(([cx, cz]) => {
        for (let k = 0; k < 4; k++) {
          const s = new THREE.Mesh(
            smokeGeo,
            new THREE.MeshBasicMaterial({ color: 0xd8cec4, transparent: true, opacity: 0.55 })
          );
          s.position.set(cx + (Math.random() - 0.5) * 0.05, 2.55 + k * 0.08, cz);
          s.userData = { vy: 0.015 + Math.random() * 0.012, vx: (Math.random() - 0.5) * 0.008, life: 1.0 };
          cakeGroup.add(s);
          smokeParticles.push(s);
        }
      });
    }

    let lit = true;
    blowOutCakeFn = () => {
      if (!lit) return;
      lit = false;
      flames.forEach((f) => { f.visible = false; });
      candleLight.intensity = 0;
      spawnSmoke();
      launch3DFireworks();
    };

    relightCakeFn = () => {
      lit = true;
      flames.forEach((f) => { f.visible = true; });
      candleLight.intensity = 1.8;
    };

    // Drag to spin cake + tap cake to blow out
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let rotVel = 0.005;

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      lastX = e.clientX;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) > 4) moved = true;
      cakeGroup.rotation.y += dx * 0.012;
      rotVel = dx * 0.003;
      lastX = e.clientX;
    });
    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      if (!moved && e.target === canvas && typeof window.triggerBlowCandle === 'function') {
        window.triggerBlowCandle();
      }
    });

    function resize() {
      const w = stage.clientWidth || 360;
      const h = stage.clientHeight || 330;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    let visible = false;
    observeVisibility(stage, (v) => { visible = v; });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      if (!visible) return;
      const t = clock.getElapsedTime();

      if (!dragging && !reducedMotion) {
        cakeGroup.rotation.y += rotVel;
        rotVel += (0.0045 - rotVel) * 0.04;
      }

      if (lit) {
        flames.forEach((f) => {
          const s = 1 + Math.sin(t * 14 + f.userData.seed) * 0.14;
          f.scale.set(1, s, 1);
          f.position.y = f.userData.baseY + Math.sin(t * 10 + f.userData.seed) * 0.012;
        });
        candleLight.intensity = 1.65 + Math.sin(t * 12) * 0.25;
      }

      for (let i = smokeParticles.length - 1; i >= 0; i--) {
        const s = smokeParticles[i];
        s.position.y += s.userData.vy;
        s.position.x += s.userData.vx;
        s.scale.multiplyScalar(1.018);
        s.userData.life -= 0.02;
        s.material.opacity = Math.max(0, s.userData.life * 0.55);
        if (s.userData.life <= 0) {
          cakeGroup.remove(s);
          s.material.dispose();
          smokeParticles.splice(i, 1);
        }
      }

      for (let i = fwParticles.length - 1; i >= 0; i--) {
        const p = fwParticles[i];
        p.position.x += p.userData.vx;
        p.position.y += p.userData.vy;
        p.position.z += p.userData.vz;
        p.userData.vy -= 0.0022;
        p.rotation.x += 0.1;
        p.rotation.y += 0.12;
        p.userData.life -= 0.015;
        p.material.opacity = Math.max(0, p.userData.life);
        if (p.userData.life <= 0) {
          cakeGroup.remove(p);
          p.material.dispose();
          fwParticles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  window.Sana3D = {
    available: true,
    triggerHeroBurst: () => heroBurstFn(),
    focusGalleryIndex: (idx) => galleryFocusFn(idx),
    resizeGallery: () => galleryResizeFn(),
    resetBalloons: () => balloonResetFn(),
    resizeBalloons: () => balloonResizeFn(),
    blowOutCake: () => blowOutCakeFn(),
    relightCake: () => relightCakeFn()
  };

  document.addEventListener('DOMContentLoaded', () => {
    initGlobalBg();
    initHeroStage();
    init3DGallery();
    init3DBalloons();
    init3DCake();
  });
})();
