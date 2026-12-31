import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RECAP_SLIDES } from '../data/recapSlides';

interface RibbonCanvas3DProps {
  /** Whether the 3D ribbon scene is active */
  active: boolean;
  /** Scroll-driven progress (0 -> 1) moving the ribbon from bottom-left up-right */
  progress: number;
}

// Scroll-driven 3D S-loop ribbon along the hero track:
//   0.00–0.20: Thin strip enters bottom-left and sweeps smoothly rightward along the lower third
//   0.20–0.45: Curves forward on the right & sweeps HUGE (~40% height, 2.5 panels wide) right -> left
//   0.45–0.65: Wraps behind on the left & reveals the sleek 6-panel diagonal upper-right back arc
//   0.65–0.85: Asymmetrical foreground + diagonal back frame
//   0.85–1.00: Sweeps cleanly off the top-right corner

// Exact 16:9 image dimensions matching all 12 assets (1344 x 756)
// At camera z = 12.0, FOV = 42°, foreground apex z = 4.45 (dist = 7.55):
//   visible height = 2 * 7.55 * tan(21°) = 5.80 units
//   2.34 / 5.80 = 40.3% viewport height, ~2.5 panels wide on 16:9!
// At back diagonal leg z = -12.2 (dist = 24.2):
//   visible height = 2 * 24.2 * tan(21°) = 18.58 units
//   2.34 / 18.58 = 12.6% viewport height (~6 crisp panels sloping up-right!)
const RIBBON_HEIGHT = 2.34;
const PANEL_WIDTH = RIBBON_HEIGHT * (16 / 9); // 4.16 units
const PANEL_GAP = 0.025; // Ultra-tight seamless filmstrip seam matching reference
const PANEL_PITCH = PANEL_WIDTH + PANEL_GAP; // 4.185 units

// 18 panel slots cycling seamlessly through the 12 unique images so there is never an abrupt void
// during either the wide center pass or the iconic left-card + diagonal upper-right hold frame.
const TOTAL_PANELS = 18;
const TRAIN_LENGTH = TOTAL_PANELS * PANEL_PITCH;

// Mesh subdivision per panel for silky smooth 3D bending around both turns
const SEG_X = 32;
const VERTS_PER_PANEL = (SEG_X + 1) * 2;
const SAMPLES = 900;

// Single continuous 3D S-loop ribbon track verified against reference NDC coordinates
function createRibbonCurve(): THREE.CatmullRomCurve3 {
  const pts = [
    new THREE.Vector3(-19.0, -17.0, -21.0), // Off bottom-left edge
    new THREE.Vector3(-13.0, -10.5, -19.5), // Steep upward bottom-left entrance
    new THREE.Vector3( -6.5,  -7.9, -18.5), // Smooth convex lower-left arch
    new THREE.Vector3(  3.5,  -7.4, -17.5), // Sweeping rightward across lower third
    new THREE.Vector3( 14.2,  -6.5, -15.5), // Reaching lower-right edge
    new THREE.Vector3( 15.2,  -4.2,  -7.8), // Tight forward bend on the right
    new THREE.Vector3(  9.4,  -0.5,   1.8), // Entering foreground right
    new THREE.Vector3(  4.0,   0.05,  4.25),// Foreground right-center
    new THREE.Vector3(  0.0,  -0.14,  4.45),// Foreground apex (gentle smiling dip)
    new THREE.Vector3( -4.0,   0.10,  4.25),// Foreground left-center
    new THREE.Vector3( -8.4,   0.62,  1.2), // Exiting foreground left
    new THREE.Vector3(-10.6,   1.85, -7.2), // Tight backward bend on the left
    new THREE.Vector3( -5.8,   3.05,-12.0), // Back diagonal arc emerges behind foreground
    new THREE.Vector3(  2.5,   4.60,-12.2), // Sloping cleanly up-right
    new THREE.Vector3( 11.5,   6.35,-12.4), // Upper right diagonal train
    new THREE.Vector3( 21.5,   8.30,-12.6), // Crossing top-right corner
    new THREE.Vector3( 36.0,  11.15,-12.9), // Straight off-screen exit extension
    new THREE.Vector3( 52.0,  14.30,-13.2), // Clean off-screen clearance
  ];
  return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
}

interface CurveSample {
  p: THREE.Vector3;
  t: THREE.Vector3;
  b: THREE.Vector3;
  n: THREE.Vector3;
}

function buildCurveLUT(curve: THREE.CatmullRomCurve3) {
  const worldUp = new THREE.Vector3(0, 1, 0);
  const length = curve.getLength();
  const table: CurveSample[] = new Array(SAMPLES + 1);

  for (let i = 0; i <= SAMPLES; i++) {
    const u = i / SAMPLES;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u).normalize();
    const n = new THREE.Vector3().crossVectors(worldUp, t);
    if (n.lengthSq() < 1e-6) {
      n.set(0, 0, 1);
    } else {
      n.normalize();
    }
    const b = new THREE.Vector3().crossVectors(t, n).normalize();
    table[i] = { p, t, b, n };
  }

  return { table, length };
}

function sampleLUT(
  table: CurveSample[],
  length: number,
  s: number,
  outP: THREE.Vector3,
  outB: THREE.Vector3,
  outN: THREE.Vector3
) {
  if (s <= 0) {
    const first = table[0];
    outP.copy(first.p).addScaledVector(first.t, s);
    outB.copy(first.b);
    outN.copy(first.n);
    return;
  }
  if (s >= length) {
    const last = table[SAMPLES];
    outP.copy(last.p).addScaledVector(last.t, s - length);
    outB.copy(last.b);
    outN.copy(last.n);
    return;
  }

  const f = (s / length) * SAMPLES;
  const idx = Math.floor(f);
  const frac = f - idx;
  const a = table[idx];
  const b = table[Math.min(idx + 1, SAMPLES)];

  outP.lerpVectors(a.p, b.p, frac);
  outB.lerpVectors(a.b, b.b, frac).normalize();
  outN.lerpVectors(a.n, b.n, frac).normalize();
}

// Smooth monotonic spline-keyframe progression for the ribbon head position (arc-length units)
const HEAD_KEYFRAMES: Array<[number, number]> = [
  [0.00,   4.0], // Bottom-left tip enters frame
  [0.20,  40.0], // Thin strip reaches lower-right edge (video ~00:05.10)
  [0.42,  74.0], // Huge hero pass sweeping right -> left across center (video ~00:05.50)
  [0.54,  98.0], // Back diagonal arc peeks up-right behind foreground (video ~00:06.00)
  [0.66, 141.5], // Iconic resting composition: left foreground + 6-panel diagonal back arc (video ~00:06.50)
  [0.82, 145.0], // Subtle silky cinematic hold drift across left-third
  [1.00, 145.0 + TRAIN_LENGTH + 8.0], // Clean sweep off top-right edge
];

function smoothstep(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
}

function sampleHeadS(t: number): number {
  if (t <= HEAD_KEYFRAMES[0][0]) return HEAD_KEYFRAMES[0][1];
  const last = HEAD_KEYFRAMES[HEAD_KEYFRAMES.length - 1];
  if (t >= last[0]) return last[1];

  for (let i = 0; i < HEAD_KEYFRAMES.length - 1; i++) {
    const [t0, v0] = HEAD_KEYFRAMES[i];
    const [t1, v1] = HEAD_KEYFRAMES[i + 1];
    if (t >= t0 && t <= t1) {
      const k = (t - t0) / (t1 - t0);
      // Blend linear + smoothstep so velocity flows fluidly between phases without abrupt stops
      const e = i === 4 ? smoothstep(k) : k * 0.45 + smoothstep(k) * 0.55;
      return v0 + (v1 - v0) * e;
    }
  }
  return last[1];
}

function createPanelGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array(VERTS_PER_PANEL * 3);
  const normals = new Float32Array(VERTS_PER_PANEL * 3);
  const uvs = new Float32Array(VERTS_PER_PANEL * 2);
  const indices: number[] = [];

  for (let i = 0; i <= SEG_X; i++) {
    const u = i / SEG_X;
    const vi = i * 2;
    // Bottom vertex
    uvs[vi * 2] = u;
    uvs[vi * 2 + 1] = 0;
    // Top vertex
    uvs[(vi + 1) * 2] = u;
    uvs[(vi + 1) * 2 + 1] = 1;

    if (i < SEG_X) {
      const b0 = i * 2;
      const t0 = b0 + 1;
      const b1 = b0 + 2;
      const t1 = b0 + 3;
      // CCW facing +Z when moving left -> right (front-facing true on back/lower legs,
      // false on right -> left foreground leg; fragment shader flips X cleanly so images never mirror)
      indices.push(b0, b1, t0, t0, b1, t1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

function createTextTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  width: number,
  height: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;

  float roundedBoxMask(vec2 uv, vec2 size, float radius) {
    vec2 p = (uv - 0.5) * size;
    vec2 q = abs(p) - (size * 0.5 - vec2(radius));
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    return 1.0 - smoothstep(-0.002, 0.004, d);
  }

  void main() {
    // Razor-sharp filmstrip corners matching the video (only subtle anti-aliased edge)
    float mask = roundedBoxMask(vUv, vec2(1.778, 1.0), 0.008);
    if (mask < 0.01) discard;

    // Keep every image upright and un-mirrored on both right->left and left->right legs
    vec2 sampleUv = gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y);
    vec3 color = texture2D(uMap, sampleUv).rgb;

    // Subtle cinema depth polish: crisp vivid foreground, very gentle sheen along curved turns
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 normal = gl_FrontFacing ? normalize(vWorldNormal) : -normalize(vWorldNormal);
    vec3 keyLight = normalize(vec3(sin(uTime * 0.65) * 0.6, 0.25, 1.0));
    float spec = pow(max(dot(normal, normalize(keyLight + viewDir)), 0.0), 32.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);

    vec3 lit = color + vec3(1.0) * (spec * 0.14 + fresnel * 0.04);

    // Subtle dark hairline edge solely for separation against pure #FFFFFF gallery background
    float inner = roundedBoxMask(vUv, vec2(1.772, 0.994), 0.006);
    float edge = max(mask - inner, 0.0);
    lit = mix(lit, vec3(0.06, 0.06, 0.08), edge * 0.14);

    gl_FragColor = vec4(lit, mask * uOpacity);
  }
`;

export function RibbonCanvas3D({ active, progress }: RibbonCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const targetProgressRef = useRef(progress);
  targetProgressRef.current = progress;

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(0, 0, 12.0);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const curve = createRibbonCurve();
    const { table, length: curveLength } = buildCurveLUT(curve);

    // High-DPI center headline sitting at z = 0.0 inside the SAME Three.js scene.
    // Exact scale, vertical spacing, and stair-step alignment matched to reference photo:
    //   Line 1 ("2026 — The Year"): centered slightly left (x = -0.32, y = +1.42), ~15% viewport cap height
    //   Subtitle: tucked neatly inside the gap (x = -0.30, y = +0.16)
    //   Line 2 ("We Built"): right-shifted underneath (x = +2.25, y = -1.06), matching cap height & right edge (~82%)
    const PX_TO_WORLD = 1.9 / 320; // identical em-height = 1.90 world units for both headline lines

    const buildTextTextures = () => {
      const topTex = createTextTexture((ctx, w, h) => {
        const font = '500 320px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
        const dashFont = '300 304px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';

        // Subtle tight editorial tracking matching the reference screenshot
        const hasLetterSpacing = 'letterSpacing' in ctx;
        const setTracking = (val: string) => {
          if (hasLetterSpacing) {
            (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = val;
          }
        };

        const part1 = '2026';
        const gap1 = 38;
        const dash = '-';
        const gap2 = 38;
        const part2 = 'The Year';

        ctx.font = font;
        setTracking('-14px');
        const w1 = ctx.measureText(part1).width;
        const w2 = ctx.measureText(part2).width;
        ctx.font = dashFont;
        setTracking('0px');
        const wd = ctx.measureText(dash).width;

        const totalW = w1 + gap1 + wd + gap2 + w2;
        let x = (w - totalW) * 0.5;
        const y = h * 0.5 + 10;

        ctx.font = font;
        setTracking('-14px');
        ctx.fillStyle = '#0d0d0f';
        ctx.fillText(part1, x, y);
        x += w1 + gap1;

        ctx.font = dashFont;
        setTracking('0px');
        ctx.fillStyle = 'rgba(13, 13, 15, 0.46)';
        ctx.fillText(dash, x, y - 6);
        x += wd + gap2;

        ctx.font = font;
        setTracking('-14px');
        ctx.fillStyle = '#0d0d0f';
        ctx.fillText(part2, x, y);
      }, 2800, 520);

      const bottomTex = createTextTexture((ctx, w, h) => {
        ctx.font = '500 320px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
        if ('letterSpacing' in ctx) {
          (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '-14px';
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#0d0d0f';
        ctx.fillText('We Built', w * 0.5, h * 0.5 + 10);
      }, 1600, 520);

      const subTex = createTextTexture((ctx, w, h) => {
        // Subtle luminous white feather behind subtitle so it stays crisp over dark back panels
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 16, w * 0.5, h * 0.5, w * 0.42);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.88)');
        grad.addColorStop(0.55, 'rgba(255, 255, 255, 0.50)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.font = '400 38px "Inter", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(13, 13, 15, 0.66)';
        ctx.fillText('365 days of imagination, innovation,', w * 0.5, h * 0.36);
        ctx.fillText('collaboration and creation.', w * 0.5, h * 0.68);
      }, 1200, 220);

      return { topTex, bottomTex, subTex };
    };

    const { topTex, bottomTex, subTex } = buildTextTextures();

    const makeTextMesh = (texture: THREE.CanvasTexture, w: number, h: number) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        depthTest: true,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 0;
      scene.add(mesh);
      return { mesh, geo, mat };
    };

    // Exact proportions mapped from px -> world units (camZ = 12, FOV = 42° -> visW=16.38, visH=9.21)
    const topTargetX = -0.32;
    const bottomTargetX = 2.25;
    const topText = makeTextMesh(topTex, 2800 * PX_TO_WORLD, 520 * PX_TO_WORLD);
    const bottomText = makeTextMesh(bottomTex, 1600 * PX_TO_WORLD, 520 * PX_TO_WORLD);
    const subText = makeTextMesh(subTex, 4.6, 0.84);

    topText.mesh.position.set(topTargetX, 1.05, 0);
    subText.mesh.position.set(-0.30, 0.16, 0);
    bottomText.mesh.position.set(bottomTargetX, -0.82, 0);

    const maxAnisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    const textureLoader = new THREE.TextureLoader();

    // Load all 12 unique textures once and share across the 18 seamless panel slots
    const textures = RECAP_SLIDES.map((slide) => {
      const tex = textureLoader.load(slide.src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    });

    interface PanelEntry {
      mesh: THREE.Mesh;
      geo: THREE.BufferGeometry;
      mat: THREE.ShaderMaterial;
      index: number;
    }

    const panels: PanelEntry[] = [];
    for (let i = 0; i < TOTAL_PANELS; i++) {
      const geo = createPanelGeometry();
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: textures[i % textures.length] },
          uOpacity: { value: 1 },
          uTime: { value: 0 },
        },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: true,
        depthTest: true,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      scene.add(mesh);
      panels.push({ mesh, geo, mat, index: i });
    }

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const getResponsiveCamZ = () => {
      const aspect = camera.aspect;
      if (aspect < 0.72) return 18.2;
      if (aspect < 1.0) return 15.0;
      if (aspect < 1.35) return 13.0;
      return 12.0;
    };

    const tmpP = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const tmpN = new THREE.Vector3();
    const halfH = RIBBON_HEIGHT * 0.5;

    let rafId = 0;
    let sceneStartTime = 0;
    let smoothedT = targetProgressRef.current;

    let isVisible = true;
    const animate = (now: number) => {
      if (disposed || !isVisible) {
        rafId = 0;
        return;
      }
      if (sceneStartTime === 0) sceneStartTime = now;

      const targetT = Math.min(1, Math.max(0, targetProgressRef.current));
      smoothedT += (targetT - smoothedT) * 0.14;
      const t = smoothedT;
      const timeSec = now * 0.001;

      camera.position.z = getResponsiveCamZ();
      camera.position.x = 0;
      camera.position.y = 0;
      camera.lookAt(0, 0, 0);

      const headS = sampleHeadS(t);
      const globalFade = 1 - smoothstep((t - 0.94) / 0.06);

      // Headline slides in automatically on scene start and stays cleanly in place
      // (no handoff swap to a second card).
      const enterP = smoothstep((now - sceneStartTime) / 650);
      topText.mesh.position.x = topTargetX - (1 - enterP) * 10;
      bottomText.mesh.position.x = bottomTargetX + (1 - enterP) * 10;
      const textAlpha = Math.min(1, enterP * 1.2);
      topText.mat.opacity = textAlpha;
      bottomText.mat.opacity = textAlpha;
      subText.mat.opacity = 0;

      for (let pIdx = 0; pIdx < panels.length; pIdx++) {
        const entry = panels[pIdx];
        const panelHeadS = headS - entry.index * PANEL_PITCH;
        const panelTailS = panelHeadS - PANEL_WIDTH;

        // Skip drawing panels completely outside the visible spline span
        if (panelHeadS < -2.0 || panelTailS > curveLength + 2.0) {
          entry.mesh.visible = false;
          continue;
        }
        entry.mesh.visible = true;

        // True front-vs-back interleaving against z = 0 headline planes:
        // lower strip & upper-right diagonal arc (z < 0) render BEHIND (renderOrder = -2),
        // hero foreground sweep & left card (z >= 0) render IN FRONT (renderOrder = +2).
        const panelMidS = panelTailS + PANEL_WIDTH * 0.5;
        sampleLUT(table, curveLength, panelMidS, tmpP, tmpB, tmpN);
        entry.mesh.renderOrder = tmpP.z >= 0 ? 2 : -2;

        const posAttr = entry.geo.getAttribute('position') as THREE.BufferAttribute;
        const normAttr = entry.geo.getAttribute('normal') as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;
        const normArr = normAttr.array as Float32Array;

        for (let i = 0; i <= SEG_X; i++) {
          const u = i / SEG_X;
          const s = panelTailS + u * PANEL_WIDTH;
          sampleLUT(table, curveLength, s, tmpP, tmpB, tmpN);

          const vi = i * 2 * 3;
          // Bottom vertex
          posArr[vi] = tmpP.x - tmpB.x * halfH;
          posArr[vi + 1] = tmpP.y - tmpB.y * halfH;
          posArr[vi + 2] = tmpP.z - tmpB.z * halfH;
          // Top vertex
          posArr[vi + 3] = tmpP.x + tmpB.x * halfH;
          posArr[vi + 4] = tmpP.y + tmpB.y * halfH;
          posArr[vi + 5] = tmpP.z + tmpB.z * halfH;

          // Vertex normal
          normArr[vi] = tmpN.x;
          normArr[vi + 1] = tmpN.y;
          normArr[vi + 2] = tmpN.z;
          normArr[vi + 3] = tmpN.x;
          normArr[vi + 4] = tmpN.y;
          normArr[vi + 5] = tmpN.z;
        }

        posAttr.needsUpdate = true;
        normAttr.needsUpdate = true;

        entry.mat.uniforms.uOpacity.value = globalFade;
        entry.mat.uniforms.uTime.value = timeSec;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && !rafId && !disposed) {
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(container);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        const fresh = buildTextTextures();
        topText.mat.map?.dispose();
        bottomText.mat.map?.dispose();
        subText.mat.map?.dispose();
        topText.mat.map = fresh.topTex;
        bottomText.mat.map = fresh.bottomTex;
        subText.mat.map = fresh.subTex;
        topText.mat.needsUpdate = true;
        bottomText.mat.needsUpdate = true;
        subText.mat.needsUpdate = true;
      });
    }

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      [topText, bottomText, subText].forEach((item) => {
        item.mat.map?.dispose();
        item.geo.dispose();
        item.mat.dispose();
      });
      panels.forEach((p) => {
        p.geo.dispose();
        p.mat.dispose();
      });
      textures.forEach((tex) => tex.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [active]);

  if (!active) return null;

  return <div ref={containerRef} className="ribbon-webgl-layer" aria-hidden="true" />;
}

export default RibbonCanvas3D;
