/**
 * CASE / BOARD viewer from design CAD (GLB).
 * Drag orbit + optional phone tilt (DeviceOrientation).
 */
(() => {
  const el = document.querySelector('[data-viewer]');
  if (!el) return;

  const wait = el.querySelector('.wait');
  const labelEl = el.querySelector('[data-viewer-label]');
  const hintEl = el.querySelector('.hint');
  const motionBtn = document.querySelector('[data-motion]');
  const tabs = [...document.querySelectorAll('[data-model-tab]')];

  const models = {};
  tabs.forEach((t) => {
    models[t.dataset.modelTab] = {
      url: t.dataset.modelUrl,
      label: t.dataset.modelLabel || t.dataset.modelTab,
    };
  });
  if (!Object.keys(models).length && el.dataset.model) {
    models.CASE = { url: el.dataset.model, label: 'CASE' };
  }

  let active = tabs.find((t) => t.classList.contains('on'))?.dataset.modelTab || Object.keys(models)[0];
  let started = false;
  let motionOn = false;
  let baseOrient = null;
  let THREE, scene, camera, renderer, controls, root;
  let matCase, matBoard, matCopper;
  const targetRot = { x: 0, y: 0, z: 0 };
  const smoothRot = { x: 0, y: 0, z: 0 };

  const setWait = (msg) => {
    if (!wait) return;
    wait.hidden = !msg;
    wait.textContent = msg || '';
  };
  const setHint = (t) => { if (hintEl) hintEl.textContent = t; };

  const clearRoot = () => {
    if (!root || !scene) return;
    scene.remove(root);
    root.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (Array.isArray(o.material)) o.material.forEach((m) => m.dispose());
        else o.material.dispose();
      }
    });
    root = null;
  };

  const fit = (obj) => {
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const max = Math.max(size.x, size.y, size.z) || 1;
    obj.position.sub(center);
    obj.scale.setScalar(1.35 / max);
    obj.rotation.set(0, 0, 0);
    smoothRot.x = smoothRot.y = smoothRot.z = 0;
    targetRot.x = targetRot.y = targetRot.z = 0;
    baseOrient = null;
  };

  const paint = (obj, kind) => {
    obj.traverse((o) => {
      if (!o.isMesh) return;
      const n = (o.name || '').toLowerCase();
      if (kind === 'board') {
        if (/pad|copper|track|via|zone|f\.cu|b\.cu|edge/i.test(n)) o.material = matCopper;
        else if (/silk|legend/i.test(n)) o.material = matCase;
        else o.material = matBoard;
      } else {
        o.material = matCase;
      }
    });
  };

  const loadModel = async (key) => {
    const entry = models[key];
    if (!entry?.url || !THREE) return;
    active = key;
    tabs.forEach((t) => t.classList.toggle('on', t.dataset.modelTab === key));
    if (labelEl) labelEl.textContent = entry.label;
    setWait('LOADING');
    clearRoot();
    try {
      const { GLTFLoader } = await import(
        'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js'
      );
      const gltf = await new GLTFLoader().loadAsync(entry.url);
      root = gltf.scene;
      paint(root, key === 'BOARD' ? 'board' : 'case');
      fit(root);
      scene.add(root);
      setWait('');
      if (controls) {
        controls.autoRotate = !motionOn;
        controls.target.set(0, 0, 0);
      }
    } catch (err) {
      setWait('UNAVAILABLE');
      console.warn('[k-viewer]', key, err);
    }
  };

  const onOrient = (e) => {
    if (!motionOn || e.beta == null || e.gamma == null) return;
    if (!baseOrient) {
      baseOrient = { beta: e.beta, gamma: e.gamma, alpha: e.alpha || 0 };
    }
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    const db = clamp(e.beta - baseOrient.beta, 50);
    const dg = clamp(e.gamma - baseOrient.gamma, 50);
    let da = 0;
    if (e.alpha != null) {
      da = e.alpha - baseOrient.alpha;
      if (da > 180) da -= 360;
      if (da < -180) da += 360;
      da = clamp(da, 60);
    }
    targetRot.x = (db * Math.PI) / 180;
    targetRot.y = (dg * Math.PI) / 180;
    targetRot.z = (-da * Math.PI) / 180 * 0.35;
  };

  const enableMotion = async () => {
    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          setHint('MOTION BLOCKED · DRAG INSTEAD');
          return false;
        }
      } else if (typeof DeviceOrientationEvent === 'undefined') {
        setHint('NO GYRO · DRAG INSTEAD');
        return false;
      }
    } catch {
      setHint('MOTION UNAVAILABLE · DRAG');
      return false;
    }

    baseOrient = null;
    motionOn = true;
    if (controls) controls.autoRotate = false;
    window.addEventListener('deviceorientation', onOrient, true);
    setHint('TILT YOUR PHONE');
    if (motionBtn) {
      motionBtn.classList.add('on');
      motionBtn.textContent = 'MOTION ON · TAP TO STOP';
    }
    return true;
  };

  const disableMotion = () => {
    motionOn = false;
    baseOrient = null;
    window.removeEventListener('deviceorientation', onOrient, true);
    targetRot.x = targetRot.y = targetRot.z = 0;
    if (root) root.rotation.set(0, 0, 0);
    if (controls) controls.autoRotate = true;
    setHint('DRAG TO ORBIT');
    if (motionBtn) {
      motionBtn.classList.remove('on');
      motionBtn.textContent = 'MOVE WITH PHONE';
    }
  };

  const boot = async () => {
    if (started) return;
    started = true;
    setWait('LOADING');

    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
    const { OrbitControls } = await import(
      'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js'
    );

    const size = () => {
      const w = el.clientWidth || 360;
      const h = el.clientHeight || 360;
      return { w, h };
    };
    let { w, h } = size();

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020302);

    camera = new THREE.PerspectiveCamera(34, w / h, 0.01, 100);
    camera.position.set(1.4, 1.05, 1.6);

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x7de87d, 0.32));
    const keyL = new THREE.DirectionalLight(0xeef7ee, 1.1);
    keyL.position.set(2.2, 3, 2);
    scene.add(keyL);
    const fill = new THREE.DirectionalLight(0x7de87d, 0.48);
    fill.position.set(-2, 0.5, -1.2);
    scene.add(fill);

    matCase = new THREE.MeshStandardMaterial({
      color: 0x1a2a1a, metalness: 0.35, roughness: 0.45,
      emissive: 0x0a1a0a, emissiveIntensity: 0.12,
    });
    matBoard = new THREE.MeshStandardMaterial({
      color: 0x0d1f12, metalness: 0.2, roughness: 0.55,
      emissive: 0x061208, emissiveIntensity: 0.08,
    });
    matCopper = new THREE.MeshStandardMaterial({
      color: 0xb87333, metalness: 0.85, roughness: 0.28,
      emissive: 0x3a1808, emissiveIntensity: 0.1,
    });

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 0.55;
    controls.maxDistance = 4.2;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;

    renderer.domElement.addEventListener('pointerdown', () => {
      if (!motionOn) controls.autoRotate = false;
    });

    window.addEventListener('resize', () => {
      ({ w, h } = size());
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }, { passive: true });

    // if parent stage panel was hidden, fix size when shown
    const ro = new ResizeObserver(() => {
      ({ w, h } = size());
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(el);

    const tick = () => {
      requestAnimationFrame(tick);
      if (root && motionOn) {
        const k = 0.14;
        smoothRot.x += (targetRot.x - smoothRot.x) * k;
        smoothRot.y += (targetRot.y - smoothRot.y) * k;
        smoothRot.z += (targetRot.z - smoothRot.z) * k;
        root.rotation.x = smoothRot.x;
        root.rotation.y = smoothRot.y;
        root.rotation.z = smoothRot.z;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    tick();

    tabs.forEach((t) => {
      t.addEventListener('click', () => {
        if (t.dataset.modelTab !== active) loadModel(t.dataset.modelTab);
      });
    });

    if (motionBtn) {
      motionBtn.addEventListener('click', async () => {
        if (motionOn) disableMotion();
        else await enableMotion();
      });
    }

    const coarse = matchMedia('(pointer: coarse)').matches;
    setHint(coarse ? 'TAP MOVE WITH PHONE · OR DRAG' : 'DRAG TO ORBIT');

    await loadModel(active);
  };

  window.__kViewerBoot = boot;

  // Boot when 3D stage becomes visible
  const panel = el.closest('[data-stage-panel="3d"]') || el.closest('.stage-panel') || el;
  const tryBoot = () => {
    const visible = panel.offsetParent !== null || panel.classList?.contains('on');
    if (visible) boot();
  };

  document.querySelectorAll('[data-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.stage === '3d') {
        // allow layout to show panel first
        requestAnimationFrame(() => boot());
      }
    });
  });

  if (panel.classList?.contains('on') || !el.closest('[data-stage-panel]')) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          boot();
        }
      }, { rootMargin: '40px' });
      io.observe(el);
    } else {
      boot();
    }
  }

  // also listen custom event
  window.addEventListener('k-stage-3d', () => boot());
})();
