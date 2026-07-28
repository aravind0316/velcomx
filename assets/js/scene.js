/* =========================================================
   VELCOMX — 3D background scene (Three.js r128, global THREE)
   A glowing wireframe core + particle starfield that reacts
   to mouse movement and scroll.
   ========================================================= */
(function () {
  if (typeof THREE === "undefined") return;
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040a1f, 0.06);

  const camera = new THREE.PerspectiveCamera(
    62,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 9);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));

  /* ---------- Lights ---------- */
  scene.add(new THREE.AmbientLight(0x5a86ff, 0.6));
  const key = new THREE.PointLight(0x3b82f6, 2.4, 60);
  key.position.set(6, 6, 8);
  scene.add(key);
  const rim = new THREE.PointLight(0x93c5fd, 1.6, 60);
  rim.position.set(-8, -4, 4);
  scene.add(rim);

  /* ---------- Central core group ---------- */
  const core = new THREE.Group();
  scene.add(core);

  // Glowing solid inner icosahedron
  const innerGeo = new THREE.IcosahedronGeometry(1.55, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x1e40af,
    emissiveIntensity: 0.5,
    metalness: 0.7,
    roughness: 0.25,
    flatShading: true,
    transparent: true,
    opacity: 0.92,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  core.add(innerMesh);

  // Wireframe shell
  const wireGeo = new THREE.IcosahedronGeometry(2.25, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x60a5fa,
    wireframe: true,
    transparent: true,
    opacity: 0.32,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  core.add(wireMesh);

  // Vertices as glowing dots on the shell
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute("position", wireGeo.getAttribute("position").clone());
  const dotMat = new THREE.PointsMaterial({
    color: 0xbfdbfe,
    size: 0.07,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  core.add(new THREE.Points(dotGeo, dotMat));

  /* ---------- Particle starfield ---------- */
  const COUNT = isMobile ? 1400 : 3200;
  const positions = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  const palette = [0xffffff, 0x93c5fd, 0x60a5fa, 0x3b82f6];
  const colors = new Float32Array(COUNT * 3);
  const col = new THREE.Color();

  for (let i = 0; i < COUNT; i++) {
    const r = 6 + Math.pow(Math.random(), 0.5) * 26;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    speeds[i] = 0.2 + Math.random() * 0.8;
    col.setHex(palette[(Math.random() * palette.length) | 0]);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const starMat = new THREE.PointsMaterial({
    size: isMobile ? 0.05 : 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ---------- Floating accent rings ---------- */
  const rings = new THREE.Group();
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4 + i * 0.9, 0.012, 12, 120), ringMat);
    ring.rotation.x = Math.PI / 2 + i * 0.4;
    ring.rotation.y = i * 0.5;
    rings.add(ring);
  }
  scene.add(rings);

  /* ---------- Interaction state ---------- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let scrollY = 0;

  window.addEventListener(
    "mousemove",
    (e) => {
      mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );
  window.addEventListener(
    "scroll",
    () => {
      scrollY = window.scrollY || 0;
    },
    { passive: true }
  );

  /* ---------- Animation loop ---------- */
  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    // Efficiency: do no work while the tab is hidden.
    if (document.hidden) return;
    t += reduced ? 0.0015 : 0.005;

    // Smooth mouse easing
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    const scrollNorm = scrollY / window.innerHeight; // ~0 at top

    // Core motion
    core.rotation.y = t * 0.6 + mouse.x * 0.4;
    core.rotation.x = t * 0.25 + mouse.y * 0.3;
    core.position.y = Math.sin(t * 1.4) * 0.18 - scrollNorm * 1.2;
    const pulse = 1 + Math.sin(t * 2.2) * 0.04;
    innerMesh.scale.setScalar(pulse);
    wireMesh.rotation.y = -t * 0.4;
    wireMesh.rotation.z = t * 0.18;

    // Rings
    rings.rotation.y = t * 0.3;
    rings.rotation.x = mouse.y * 0.2;

    // Stars drift + parallax
    stars.rotation.y = t * 0.04 + mouse.x * 0.12;
    stars.rotation.x = mouse.y * 0.08;

    // Camera parallax + gentle scroll dolly
    camera.position.x += (mouse.x * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (-mouse.y * 0.9 - camera.position.y) * 0.04;
    camera.position.z = 9 + scrollNorm * 1.5;
    camera.lookAt(0, 0, 0);

    // Fade the core out as you scroll past the hero
    const fade = Math.max(0, 1 - scrollNorm * 0.65);
    innerMat.opacity = 0.92 * fade;
    wireMat.opacity = 0.32 * fade;
    ringMat.opacity = 0.18 * fade;

    // Efficiency: only paint while the hero canvas is actually on screen.
    if (scrollY < window.innerHeight * 1.5) renderer.render(scene, camera);
  }
  animate();

  /* ---------- Resize ---------- */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, 150);
  });
})();
