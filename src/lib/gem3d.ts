// Permata 3D yang berputar, dirender kecil lalu di-dither ke 4 warna supaya tetap terlihat pixel-art.
// Kalau WebGL tidak tersedia, pakai gambar 2D statis dari gem.ts.
import * as THREE from 'three';
import { drawGem, hashStr } from './gem';
import type { TierKey } from './site';

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform vec3 p0; uniform vec3 p1; uniform vec3 p2; uniform vec3 p3;
uniform vec2 res; uniform float time; uniform float rays; uniform float seed;
varying vec2 vUv;

float bayer2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + seed) * 43758.5453); }
vec3 pal(float i) { return i < 0.5 ? p0 : i < 1.5 ? p1 : i < 2.5 ? p2 : p3; }

void main() {
  vec2 px = floor(gl_FragCoord.xy);
  vec2 texel = 1.0 / res;
  float th = bayer4(px) + 0.5 / 16.0;
  vec4 s = texture2D(tScene, vUv);
  vec3 col;
  if (s.a > 0.5) {
    float edge = min(min(texture2D(tScene, vUv + vec2(texel.x, 0.0)).a, texture2D(tScene, vUv - vec2(texel.x, 0.0)).a),
                     min(texture2D(tScene, vUv + vec2(0.0, texel.y)).a, texture2D(tScene, vUv - vec2(0.0, texel.y)).a));
    if (edge < 0.5) { col = p0; }
    else {
      float lum = pow(clamp(dot(s.rgb, vec3(0.299, 0.587, 0.114)), 0.0, 1.0), 0.75);
      float lv = lum * 3.0; float b = floor(lv);
      col = pal(min(3.0, b + (fract(lv) > th ? 1.0 : 0.0)));
    }
  } else {
    vec2 uv = px / res;
    vec2 d2 = uv - vec2(0.5, 0.52);
    float d = length(d2);
    vec3 bgDark = vec3(0.043, 0.047, 0.063);
    vec3 bgTint = mix(bgDark, p1, 0.35);
    vec3 glow = mix(bgTint, p2, 0.45);
    float v = max(0.0, 0.42 - d * 1.25) * 0.55;
    v += rays * max(0.0, cos(atan(d2.y, d2.x) * 7.0 + time * 0.35 + seed)) * max(0.0, 0.5 - d) * 0.9;
    col = v > th ? glow : mix(bgDark, bgTint, 0.35 + 0.65 * (1.0 - uv.y));
    if (mod(px.x, 6.0) < 0.5 && mod(px.y, 6.0) < 0.5) col = mix(col, p2, 0.25);
    // Kilau bintang yang berkedip
    vec2 cell = floor(px / 14.0);
    float h = hash(cell);
    if (h > 0.82) {
      vec2 c = cell * 14.0 + 3.0 + floor(vec2(hash(cell + 7.1), hash(cell + 3.7)) * 8.0);
      vec2 o = abs(px - c);
      float tw = sin(time * 2.2 + h * 40.0);
      if (tw > -0.2) {
        if (o.x < 0.5 && o.y < 0.5) col = p3;
        else if (o.x + o.y < 1.5) col = p2;
        else if (tw > 0.6 && ((o.x < 0.5 && o.y < 2.5) || (o.y < 0.5 && o.x < 2.5))) col = p1;
      }
    }
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

const hexVec = (h: string) => {
  h = h.replace('#', '');
  return new THREE.Vector3(parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255);
};

function lathe(profile: [number, number][], segments: number) {
  return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), segments);
}

function buildGem(tier: TierKey, mat: THREE.Material): THREE.Object3D {
  const g = new THREE.Group();
  if (tier === 'diamond') {
    const m = new THREE.Mesh(lathe([[0, -0.95], [1, 0.12], [0.98, 0.24], [0.58, 0.5], [0, 0.5]], 8), mat);
    m.position.y = 0.2;
    g.add(m);
  } else if (tier === 'ruby') {
    const m = new THREE.Mesh(lathe([[0, -0.8], [0.88, -0.05], [0.88, 0.12], [0.5, 0.42], [0, 0.42]], 6), mat);
    m.position.y = 0.15;
    g.add(m);
  } else if (tier === 'sapphire') {
    const m = new THREE.Mesh(lathe([[0, -0.75], [0.85, -0.02], [0.85, 0.1], [0.48, 0.38], [0, 0.38]], 12), mat);
    m.scale.set(0.78, 1, 1.05);
    m.position.y = 0.12;
    g.add(m);
  } else if (tier === 'emerald') {
    const m = new THREE.Mesh(lathe([[0, -0.55], [0.55, -0.32], [0.92, 0], [0.92, 0.14], [0.7, 0.34], [0, 0.34]], 8), mat);
    m.rotation.y = Math.PI / 8;
    m.scale.set(0.75, 1.15, 1.15);
    g.add(m);
  } else {
    const crystal = (h: number, r: number) => {
      const c = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 6), mat);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(r, r * 1.6, 6), mat);
      tip.position.y = h / 2 + r * 0.8;
      c.add(body, tip);
      return c;
    };
    const a = crystal(1.0, 0.26); a.position.set(0, -0.05, 0);
    const b = crystal(0.62, 0.2); b.position.set(-0.42, -0.25, 0.1); b.rotation.z = 0.5;
    const c = crystal(0.55, 0.18); c.position.set(0.4, -0.28, -0.05); c.rotation.z = -0.45;
    g.add(a, b, c);
  }
  return g;
}

export interface GemView { setTier(tier: TierKey, pal: string[], seed: string): void; destroy(): void }

export function mountGem(canvas: HTMLCanvasElement, opts: { tier: TierKey; pal: string[]; seed: string; w?: number; h?: number }): GemView {
  const W = opts.w ?? 152, H = opts.h ?? 125;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' });
  } catch {
    // Tanpa WebGL: gambar statis.
    drawGem(canvas, opts);
    return { setTier: (tier, pal, seed) => drawGem(canvas, { tier, pal, seed, w: W, h: H }), destroy() {} };
  }
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.setClearColor(0x000000, 0);

  const rt = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 20);
  camera.position.set(0, 0.55, 4.1);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 3, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(3, -1, -2); scene.add(rim);
  const mat = new THREE.MeshPhongMaterial({ color: 0xffffff, flatShading: true, shininess: 90, specular: 0xffffff });

  const post = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: {
      tScene: { value: rt.texture },
      p0: { value: new THREE.Vector3() }, p1: { value: new THREE.Vector3() }, p2: { value: new THREE.Vector3() }, p3: { value: new THREE.Vector3() },
      res: { value: new THREE.Vector2(W, H) }, time: { value: 0 }, rays: { value: 0 }, seed: { value: 0 },
    },
  });
  const postScene = new THREE.Scene();
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let gem: THREE.Object3D | null = null;
  let phase = 0;
  function setTier(tier: TierKey, pal: string[], seed: string) {
    if (gem) scene.remove(gem);
    gem = buildGem(tier, mat);
    scene.add(gem);
    (['p0', 'p1', 'p2', 'p3'] as const).forEach((k, i) => post.uniforms[k].value.copy(hexVec(pal[i])));
    post.uniforms.rays.value = tier === 'ruby' || tier === 'emerald' ? 1 : 0;
    const h = hashStr(seed);
    post.uniforms.seed.value = (h % 1000) / 100;
    phase = (h % 628) / 100;
    frame(performance.now());
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, raf = 0, last = 0;
  function frame(now: number) {
    const t = now / 1000;
    if (gem) {
      gem.rotation.y = phase + (reduce ? 0.6 : t * 0.7);
      gem.rotation.x = 0.28 + Math.sin(t * 0.9 + phase) * (reduce ? 0 : 0.06);
      gem.position.y = reduce ? 0 : Math.sin(t * 1.4 + phase) * 0.05;
    }
    post.uniforms.time.value = reduce ? 0 : t;
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  }
  function loop(now: number) {
    raf = requestAnimationFrame(loop);
    if (!visible || now - last < 1000 / 24) return; // 24 fps cukup untuk gaya pixel
    last = now;
    frame(now);
  }
  setTier(opts.tier, opts.pal, opts.seed);
  if (!reduce) raf = requestAnimationFrame(loop);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(canvas);

  return {
    setTier,
    destroy() { cancelAnimationFrame(raf); io.disconnect(); renderer.dispose(); rt.dispose(); },
  };
}
