import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const canvas = document.getElementById('stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch {
  document.documentElement.classList.add('nogl');
}
if (renderer) document.fonts.load('40px Amiri', 'ليلى').finally(start);

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function start() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 2.2));
  const key = new THREE.DirectionalLight(0xfff1dc, 1.1);
  key.position.set(2, 3, 5);
  scene.add(key);

  const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const poly = (pts, material, z = 0) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))), material);
    m.position.z = z;
    return m;
  };

  // envelope: back, three pocket folds in front, hinged top flap
  const envelope = new THREE.Group();
  scene.add(envelope);
  envelope.add(poly([[-2, -1.35], [2, -1.35], [2, 1.35], [-2, 1.35]], mat(0xcdbb99), -0.05));
  envelope.add(poly([[-2, -1.35], [0, -0.1], [-2, 1.35]], mat(0xe6d8bc), 0.03));
  envelope.add(poly([[2, -1.35], [2, 1.35], [0, -0.1]], mat(0xe6d8bc), 0.03));
  envelope.add(poly([[-2, -1.35], [2, -1.35], [0, 0.15]], mat(0xefe3ca), 0.04));

  const flap = new THREE.Group();
  flap.position.set(0, 1.35, 0.06);
  const flapShape = [[-2, 0], [0, -1.65], [2, 0]];
  flap.add(poly(flapShape, mat(0xe9dbbf)));
  flap.add(poly(flapShape, mat(0x8f3f55, { side: THREE.BackSide }), -0.002));
  flap.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(flapShape.map(([x, y]) => new THREE.Vector3(x, y, 0.004))),
    new THREE.LineBasicMaterial({ color: 0xc9a56a })));
  envelope.add(flap);

  // wax seal
  const seal = new THREE.Group();
  const wax = new THREE.Shape();
  for (let i = 0; i <= 64; i++) {
    const a = i / 64 * Math.PI * 2, r = 0.38 + Math.sin(a * 7) * 0.018 + Math.sin(a * 3) * 0.012;
    wax[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  seal.add(new THREE.Mesh(
    new THREE.ExtrudeGeometry(wax, { depth: 0.07, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }),
    mat(0x7d2238, { roughness: 0.4 })));
  const stamp = canvasTexture(256, 256, (g) => {
    g.strokeStyle = '#e3c48b'; g.lineWidth = 6;
    g.beginPath(); g.arc(128, 128, 105, 0, 7); g.stroke();
    g.fillStyle = '#e3c48b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 100px Amiri'; g.fillText('ل ك', 128, 122);
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: stamp, transparent: true }));
  face.position.z = 0.102;
  seal.add(face);
  seal.position.set(0, -0.3, 0.09);
  envelope.add(seal);

  // invitation card
  const cardTex = canvasTexture(1440, 1000, (g, w, h) => {
    g.fillStyle = '#FFFDF8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#C9A56A'; g.lineWidth = 8; g.strokeRect(40, 40, w - 80, h - 80);
    g.lineWidth = 2; g.strokeRect(62, 62, w - 124, h - 124);
    g.textAlign = 'center'; g.direction = 'rtl';
    const line = (t, y, size, color, weight = '') => {
      g.fillStyle = color; g.font = `${weight} ${size}px Amiri`; g.fillText(t, w / 2, y);
    };
    line('بكل الحب ندعوكم لحضور زفاف', 250, 66, '#5C544A');
    line('ليلى و كريم', 500, 190, '#7A5C26', 'bold');
    line('السبت ١٢ حزيران · الساعة السابعة مساءً', 700, 58, '#1E1C1A');
    line('حضوركم يكمل فرحتنا', 840, 52, '#5C544A');
  });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.5), new THREE.MeshBasicMaterial({ map: cardTex }));
  scene.add(card);

  // lanterns for the night part
  const glow = canvasTexture(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,236,190,1)');
    r.addColorStop(0.25, 'rgba(255,180,90,.8)');
    r.addColorStop(1, 'rgba(255,140,60,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  });
  const lanternMat = new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, opacity: 0 });
  const lanterns = Array.from({ length: 46 }, (_, i) => {
    const s = new THREE.Sprite(lanternMat);
    const rnd = (n) => THREE.MathUtils.seededRandom(i * 7 + n);
    s.position.set((rnd(1) - 0.5) * 11, 0, -1.5 - rnd(2) * 6);
    s.scale.setScalar(0.25 + rnd(3) * 0.45);
    s.userData = { offset: rnd(4) * 11, speed: 0.15 + rnd(5) * 0.25 };
    scene.add(s);
    return s;
  });

  // scroll drives one timeline; the render loop reads its values
  const s = { seal: 0, flap: 0, rise: 0, front: 0, night: 0 };
  gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: '#track', start: 'top top', end: 'bottom bottom', scrub: calm ? true : 0.8 },
  })
    .to(s, { seal: 1, duration: 1 })
    .to(s, { flap: 1, duration: 1.3 })
    .to(s, { rise: 1, duration: 1.3 })
    .to(s, { front: 1, duration: 1.2 })
    .to(s, { night: 1, duration: 1.2 }, '-=0.8')
    .to({}, { duration: 0.6 });

  const night = document.getElementById('night');
  const hint = document.getElementById('hint');

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the 4-unit envelope inside narrow phone screens
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.z = Math.max(4.6 / 2 / (tan * camera.aspect), 6.5 / 2 / tan);
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const { lerp, clamp } = THREE.MathUtils;

  // guest interaction: a tap on the seal opens the invitation, taps at night release lanterns
  const act = document.getElementById('act');
  const count = document.getElementById('count');
  const ray = new THREE.Raycaster();
  const released = [];
  const releasedMat = new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false });
  let total = 0;

  const open = () => gsap.to(window, {
    scrollTo: { y: 'max', autoKill: true }, duration: calm ? 0 : 6, ease: 'none', overwrite: true,
  });
  const pointAt = (e) => ray.setFromCamera(
    new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  const hitsSeal = () => s.seal < 0.05 && ray.intersectObject(seal, true).length > 0;

  function release(e) {
    if (e) pointAt(e);
    else ray.setFromCamera(new THREE.Vector2(Math.random() * 1.4 - 0.7, -0.6), camera);
    const l = new THREE.Sprite(releasedMat);
    // on the plane z = 1, just in front of the card
    ray.ray.at((1 - ray.ray.origin.z) / ray.ray.direction.z, l.position);
    l.scale.setScalar(0.55);
    scene.add(l);
    released.push(l);
    if (released.length > 30) scene.remove(released.shift());
    count.textContent = `فوانيسك في السماء: ${++total}`;
  }

  canvas.addEventListener('click', (e) => {
    pointAt(e);
    if (s.night > 0.6) release(e);
    else if (hitsSeal()) open();
  });
  canvas.addEventListener('pointermove', (e) => {
    pointAt(e);
    canvas.style.cursor = s.night > 0.6 || hitsSeal() ? 'pointer' : '';
  });
  act.addEventListener('click', () => (s.night > 0.6 ? release() : open()));

  const timer = new THREE.Timer();
  timer.connect(document);
  renderer.setAnimationLoop((now) => {
    timer.update(now);
    const t = calm ? 0 : timer.getElapsed();

    seal.position.set(s.seal * 1.2, -0.3 - s.seal ** 2 * 5, 0.09 + Math.sin(s.seal * Math.PI) * 1.2);
    seal.rotation.set(s.seal * 1.5, 0, -s.seal * 2);
    seal.visible = s.seal < 0.99;

    flap.rotation.x = -Math.PI * s.flap;
    flap.position.z = lerp(0.06, -0.045, clamp(s.flap * 2 - 1, 0, 1));

    envelope.position.y = -0.5 * s.rise - 7.2 * s.front + Math.sin(t * 1.1) * 0.04 * (1 - s.flap);
    envelope.rotation.y = Math.sin(t * 0.7) * 0.07 * (1 - s.flap);

    // card climbs out of the pocket first, then comes forward
    card.position.set(0, lerp(envelope.position.y + 2.7 * s.rise, 0, s.front), lerp(-0.01, 0.8, s.front));
    card.rotation.y = envelope.rotation.y * (1 - s.front);
    const fit = lerp(0.97, 1.08, s.front);
    card.scale.set(fit, fit, 1);

    night.style.opacity = s.night;
    lanternMat.opacity = s.night;
    for (const l of lanterns) l.position.y = ((l.userData.offset + t * l.userData.speed) % 11) - 5.5;
    const dt = timer.getDelta();
    for (let i = released.length - 1; i >= 0; i--) {
      const l = released[i];
      l.position.y += dt * 0.9;
      l.position.x += Math.sin(t * 1.5 + l.id) * dt * 0.15;
      if (l.position.y > 6) { scene.remove(l); released.splice(i, 1); }
    }
    releasedMat.opacity = s.night;

    const isNight = s.night > 0.6;
    const label = isNight ? 'أطلق فانوساً للعروسين' : 'افتح الدعوة';
    if (act.textContent !== label) act.textContent = label;
    act.hidden = !isNight && s.seal > 0.05;
    count.style.opacity = s.night;
    hint.textContent = isNight ? 'أو المس السماء' : 'المس الختم أو مرّر للأسفل ↓';
    hint.style.color = isNight ? '#F4EFE6' : '';
    hint.style.opacity = isNight ? 1 : 1 - clamp(s.seal * 3, 0, 1);

    renderer.render(scene, camera);
  });
}
