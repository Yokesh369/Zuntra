import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import zuntraLogoSrc from '../../assets/supra-logo.png';
import { STUDIO_SPREADS, type BookSpreadItem } from '../../data/studioCultureData';

interface BookCanvas3DProps {
  /** Continuous book timeline from 0 (closed cover) to 12 (closed back cover)
   *   [0..1]:   Front hardcover opens around spine onto Spread 01
   *   [1..11]:  10 inner flexible leaves flip across Spread 01..11
   *   [11..12]: Back hardcover closes cleanly over the left stack
   */
  getTimeline: () => number;
  /** Invoked when user clicks left (-1) or right (+1) side of the book */
  onSideClick: (direction: -1 | 1) => void;
}

const SPREAD_COUNT = STUDIO_SPREADS.length; // 11 spreads
const INNER_LEAF_COUNT = SPREAD_COUNT - 1; // 10 flexible turning paper leaves

// Physical hardcover book dimensions (watertight proportions matching reference portfolio)
const PAGE_W = 2.96;
const PAGE_H = 2.16;
const COVER_OVERHANG_X = 0.09; // Hardcover board extends past outer page edge
const COVER_OVERHANG_Z = 0.08; // Hardcover board extends past top & bottom page edges
const COVER_W = PAGE_W + COVER_OVERHANG_X;
const COVER_H = PAGE_H + COVER_OVERHANG_Z * 2;
const COVER_T = 0.036; // Solid physical hardcover board thickness
const LEAF_THICKNESS = 0.015; // Per inner sheet spacing
const PAPER_BLOCK_MAX_H = INNER_LEAF_COUNT * LEAF_THICKNESS; // 0.200 total paper block
const CLOSED_BOOK_H = COVER_T + PAPER_BLOCK_MAX_H + COVER_T; // 0.288 total closed thickness

// Subdivided curved sheet resolution for silky flexible paper flips
const SEG_X = 32;
const SEG_Z = 10;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(x: number): number {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line ? `${line} ${words[n]}` : words[n];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = words[n];
      cy += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
}

/** Dark horizontal-grained walnut studio desk texture + bump map */
function createWoodDeskTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 1024;
  const h = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bctx = bumpCanvas.getContext('2d')!;

  cctx.fillStyle = '#1C1512';
  cctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.018) * 0.5 + Math.sin(y * 0.071) * 0.35 + (rand() - 0.5) * 0.5;
    const tone = Math.round(28 + wave * 12);
    cctx.fillStyle = `rgb(${tone + 6}, ${tone + 1}, ${Math.max(12, tone - 3)})`;
    cctx.fillRect(0, y, w, 2);

    const bt = Math.round(128 + wave * 34);
    bctx.fillStyle = `rgb(${bt}, ${bt}, ${bt})`;
    bctx.fillRect(0, y, w, 2);
  }

  for (let i = 0; i < 650; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 40 + rand() * 240;
    const alpha = 0.05 + rand() * 0.1;
    cctx.fillStyle = rand() > 0.35 ? `rgba(10, 7, 6, ${alpha})` : `rgba(88, 66, 52, ${alpha * 0.6})`;
    cctx.fillRect(x, y, len, 1);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 2.2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.2, 2.2);

  return { map, bumpMap };
}

/** Realistic horizontal striated stacked-paper edge texture */
function createPageEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#F5F1F9';
  ctx.fillRect(0, 0, 64, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(23, 21, 45, 0.22)' : 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(0, y, 64, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/** Printed linen matte hardcover board texture (front & back) */
function createHardcoverTexture(
  isFront: boolean,
  logoImg: HTMLImageElement | null
): THREE.CanvasTexture {
  const w = 1200;
  const h = Math.round(w * (COVER_H / COVER_W));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Sleek matte dark obsidian-charcoal bookcloth (reference studio aesthetic)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#26252D');
  bg.addColorStop(0.5, '#1A1920');
  bg.addColorStop(1, '#111015');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle soft studio overhead sheen
  const glow = ctx.createRadialGradient(w * 0.52, h * 0.42, 18, w * 0.52, h * 0.46, w * 0.65);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  glow.addColorStop(0.6, 'rgba(255, 255, 255, 0.015)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Fine woven linen bookcloth grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.022)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
  for (let x = 0; x < w; x += 6) {
    ctx.fillRect(x, 0, 1, h);
  }

  // Embossed hinge groove near the spine
  const grooveX = isFront ? 54 : w - 54;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(grooveX, 0);
  ctx.lineTo(grooveX, h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(grooveX + (isFront ? 4 : -4), 0);
  ctx.lineTo(grooveX + (isFront ? 4 : -4), h);
  ctx.stroke();

  // Subtle inset perimeter blind-deboss frame
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(isFront ? 82 : 42, 42, w - 124, h - 84);

  const cx = isFront ? w * 0.52 : w * 0.48;
  const cy = h * 0.5;

  if (!isFront) {
    // Rotate 180deg so when the back cover hinges over (+PI around Z), the text reads upright
    ctx.save();
    ctx.translate(w, h);
    ctx.rotate(Math.PI);
  }

  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const logoH = isFront ? 74 : 56;
    const logoW = (logoImg.naturalWidth / logoImg.naturalHeight) * logoH;
    const logoX = isFront ? cx - 178 : cx - logoW * 0.5;
    const logoY = isFront ? cy - logoH * 0.5 : cy - logoH * 0.5 - 24;
    ctx.drawImage(logoImg, logoX, logoY, logoW, logoH);
  }

  ctx.textBaseline = 'middle';
  if (isFront) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 54px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Z U N T R A', cx - 84, cy);

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(244, 240, 252, 0.45)';
    ctx.font = '500 15px "Inter", system-ui, sans-serif';
    ctx.fillText('S T U D I O   &   C U L T U R E   ·   2 0 2 6', cx, h - 88);
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '600 34px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    ctx.fillText('Z U N T R A', cx, cy + 44);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.font = '500 15px "Inter", system-ui, sans-serif';
    ctx.fillText('2 0 2 6   Y E A R - E N D   R E C A P', cx, cy + 92);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** High-DPI left editorial information page texture */
function createLeftPageTexture(spread: BookSpreadItem, totalLabel: string): THREE.CanvasTexture {
  const w = 1200;
  const h = Math.round(w * (PAGE_H / PAGE_W));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(0.68, '#FAF7FE');
  bg.addColorStop(1, '#F1E9FB');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const padX = 96;
  const padY = 82;

  ctx.font = '700 22px "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#5B0AA6';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(spread.category.split('').join(' '), padX, padY);

  ctx.font = 'italic 600 42px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = 'rgba(91, 10, 166, 0.85)';
  ctx.textAlign = 'right';
  ctx.fillText(spread.number, w - padX, padY - 12);

  const ruleGrad = ctx.createLinearGradient(padX, 0, padX + 96, 0);
  ruleGrad.addColorStop(0, '#5B0AA6');
  ruleGrad.addColorStop(1, '#790DC2');
  ctx.fillStyle = ruleGrad;
  ctx.fillRect(padX, 224, 96, 4);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#0D0C18';
  ctx.font = '700 72px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
  const afterHeadingY = wrapText(ctx, spread.heading, padX, 258, w - padX * 2 - 24, 80);

  ctx.fillStyle = '#1E1B2E';
  ctx.font = '500 32px "Inter", system-ui, sans-serif';
  const afterDescY = wrapText(
    ctx,
    spread.description,
    padX,
    afterHeadingY + 24,
    w - padX * 2 - 30,
    50
  );

  ctx.fillStyle = '#5B0AA6';
  ctx.font = 'italic 600 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(spread.supporting, padX, Math.min(afterDescY + 28, h - 160));

  ctx.strokeStyle = 'rgba(91, 10, 166, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, h - 98);
  ctx.lineTo(w - padX, h - 98);
  ctx.stroke();

  ctx.fillStyle = 'rgba(13, 12, 24, 0.72)';
  ctx.font = '600 18px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ZUNTRA  ·  2026 CHRONICLE', padX, h - 74);
  ctx.textAlign = 'right';
  ctx.fillText(`SPREAD ${spread.number} OF ${totalLabel}`, w - padX, h - 74);

  // Inner spine gutter shading on right edge
  const gutter = ctx.createLinearGradient(w - 86, 0, w, 0);
  gutter.addColorStop(0, 'rgba(23, 21, 45, 0)');
  gutter.addColorStop(1, 'rgba(23, 21, 45, 0.18)');
  ctx.fillStyle = gutter;
  ctx.fillRect(w - 86, 0, 86, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Right full-size framed photograph page texture */
function createFramedPhotoTexture(img: HTMLImageElement | null): THREE.CanvasTexture {
  const w = 1200;
  const h = Math.round(w * (PAGE_H / PAGE_W));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(w, 0, 0, h);
  bg.addColorStop(0, '#FFFFFF');
  bg.addColorStop(0.75, '#FAF7FE');
  bg.addColorStop(1, '#F1E9FA');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const pad = 26;
  const fw = w - pad * 2;
  const fh = h - pad * 2;
  const rad = 14;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pad + rad, pad);
  ctx.lineTo(pad + fw - rad, pad);
  ctx.quadraticCurveTo(pad + fw, pad, pad + fw, pad + rad);
  ctx.lineTo(pad + fw, pad + fh - rad);
  ctx.quadraticCurveTo(pad + fw, pad + fh, pad + fw - rad, pad + fh);
  ctx.lineTo(pad + rad, pad + fh);
  ctx.quadraticCurveTo(pad, pad + fh, pad, pad + fh - rad);
  ctx.lineTo(pad, pad + rad);
  ctx.quadraticCurveTo(pad, pad, pad + rad, pad);
  ctx.closePath();
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const fr = fw / fh;
    let dw = fw;
    let dh = fh;
    let dx = pad;
    let dy = pad;
    if (ir > fr) {
      dw = fh * ir;
      dx = pad - (dw - fw) * 0.5;
    } else {
      dh = fw / ir;
      dy = pad - (dh - fh) * 0.5;
    }
    ctx.drawImage(img, dx, dy, dw, dh);

    const tint = ctx.createLinearGradient(0, pad, 0, pad + fh);
    tint.addColorStop(0, 'rgba(121, 13, 194, 0.04)');
    tint.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    tint.addColorStop(1, 'rgba(23, 21, 45, 0.14)');
    ctx.fillStyle = tint;
    ctx.fillRect(pad, pad, fw, fh);
  } else {
    ctx.fillStyle = '#EFE9F8';
    ctx.fillRect(pad, pad, fw, fh);
  }
  ctx.restore();

  const gutter = ctx.createLinearGradient(0, 0, 92, 0);
  gutter.addColorStop(0, 'rgba(23, 21, 45, 0.22)');
  gutter.addColorStop(1, 'rgba(23, 21, 45, 0)');
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, 92, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/** Builds a curved-sheet BufferGeometry for flexible inner paper leaves */
function createPageFaceGeometry(isBack: boolean): THREE.BufferGeometry {
  const verts = (SEG_X + 1) * (SEG_Z + 1);
  const positions = new Float32Array(verts * 3);
  const normals = new Float32Array(verts * 3);
  const uvs = new Float32Array(verts * 2);
  const indices: number[] = [];

  for (let iz = 0; iz <= SEG_Z; iz++) {
    const v = iz / SEG_Z; // 0 = bottom (+Z), 1 = top (-Z)
    for (let ix = 0; ix <= SEG_X; ix++) {
      const u = ix / SEG_X; // 0 = spine, 1 = outer edge
      const idx = iz * (SEG_X + 1) + ix;
      uvs[idx * 2] = isBack ? 1 - u : u;
      uvs[idx * 2 + 1] = v;

      if (iz < SEG_Z && ix < SEG_X) {
        const a = idx;
        const b = idx + 1;
        const c = idx + (SEG_X + 1);
        const d = c + 1;
        if (!isBack) {
          indices.push(a, b, c, c, b, d);
        } else {
          indices.push(a, c, b, c, d, b);
        }
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/** Deforms an inner flexible sheet using arc-length-preserving C/S-curve bend physics */
function updateInnerLeafGeometry(
  frontGeo: THREE.BufferGeometry,
  backGeo: THREE.BufferGeometry,
  progress: number,
  stackY: number,
  openAmount: number
) {
  const turn = smoothstep(clamp(progress, 0, 1));
  const baseAngle = turn * Math.PI;
  const sinT = Math.sin(baseAngle);
  const ds = PAGE_W / SEG_X;
  const halfThick = 0.0022;

  const frontPos = frontGeo.getAttribute('position') as THREE.BufferAttribute;
  const backPos = backGeo.getAttribute('position') as THREE.BufferAttribute;
  const fp = frontPos.array as Float32Array;
  const bp = backPos.array as Float32Array;

  for (let iz = 0; iz <= SEG_Z; iz++) {
    const v = iz / SEG_Z;
    const z = (0.5 - v) * PAGE_H;

    let cx = 0;
    let cy = 0;

    for (let ix = 0; ix <= SEG_X; ix++) {
      const u = ix / SEG_X;
      const bend = sinT * (Math.pow(u, 1.25) * 1.12 + Math.pow(u, 0.9) * v * 0.32);
      const tipWhip = Math.sin(Math.pow(u, 1.1) * Math.PI) * Math.sin(turn * Math.PI * 2) * -0.13;
      const segAngle = clamp(baseAngle - bend + tipWhip, -0.03, Math.PI + 0.03);

      if (ix > 0) {
        cx += Math.cos(segAngle) * ds;
        cy += Math.sin(segAngle) * ds;
      }

      // Natural soft open-book arch near the spine (zero when book is closed so pages never clip cover)
      const restBow = Math.sin(Math.pow(u, 0.68) * Math.PI) * 0.068 * (1 - sinT * 0.55) * openAmount;
      const finalY = stackY + cy + restBow;

      const nx = -Math.sin(segAngle);
      const ny = Math.cos(segAngle);

      const vi = (iz * (SEG_X + 1) + ix) * 3;
      fp[vi] = cx + nx * halfThick;
      fp[vi + 1] = finalY + ny * halfThick;
      fp[vi + 2] = z;

      bp[vi] = cx - nx * halfThick;
      bp[vi + 1] = finalY - ny * halfThick;
      bp[vi + 2] = z;
    }
  }

  frontPos.needsUpdate = true;
  backPos.needsUpdate = true;
  frontGeo.computeVertexNormals();
  backGeo.computeVertexNormals();
  frontGeo.computeBoundingSphere();
  backGeo.computeBoundingSphere();
}

export function BookCanvas3D({ getTimeline, onSideClick }: BookCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const getTimelineRef = useRef(getTimeline);
  getTimelineRef.current = getTimeline;
  const onSideClickRef = useRef(onSideClick);
  onSideClickRef.current = onSideClick;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    const totalLabel = String(SPREAD_COUNT).padStart(2, '0');

    const scene = new THREE.Scene();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    // High-angle editorial desk view framing the full open spread & desk props cleanly inside viewport
    camera.position.set(0, 6.15, 3.55);
    camera.lookAt(0, 0, 0.08);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x0c090a, 1);
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Soft, diffused overhead studio desk lighting (no harsh diagonal shadow clipping)
    const ambient = new THREE.AmbientLight(0xf3ece6, 0.48);
    scene.add(ambient);

    const hemiLight = new THREE.HemisphereLight(0xfff6ed, 0x1c1619, 0.42);
    scene.add(hemiLight);

    const lampLight = new THREE.SpotLight(0xfff3e2, 42, 28, Math.PI * 0.48, 0.88, 1.2);
    lampLight.position.set(0.6, 8.2, 2.4);
    lampLight.target.position.set(0, 0.05, 0);
    lampLight.castShadow = true;
    lampLight.shadow.mapSize.set(2048, 2048);
    lampLight.shadow.camera.near = 2.0;
    lampLight.shadow.camera.far = 18;
    lampLight.shadow.bias = -0.0005;
    lampLight.shadow.normalBias = 0.02;
    lampLight.shadow.radius = 4;
    scene.add(lampLight, lampLight.target);

    const keyDir = new THREE.DirectionalLight(0xfff7ee, 0.96);
    keyDir.position.set(2.8, 5.4, 4.0);
    scene.add(keyDir);

    const rimLight = new THREE.DirectionalLight(0xb996f5, 0.36);
    rimLight.position.set(-4.6, 3.0, -2.6);
    scene.add(rimLight);

    // Polished glossy dark walnut studio bench sitting cleanly at y = 0.000
    const wood = createWoodDeskTextures();
    wood.map.anisotropy = maxAniso;
    wood.bumpMap.anisotropy = maxAniso;
    const deskGeo = new THREE.PlaneGeometry(24, 16);
    const deskMat = new THREE.MeshPhysicalMaterial({
      map: wood.map,
      bumpMap: wood.bumpMap,
      bumpScale: 0.008,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
      reflectivity: 0.85,
    });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.rotation.x = -Math.PI / 2;
    deskMesh.position.y = 0;
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    // Shared texture tracker for clean GPU disposal
    const createdTextures: THREE.CanvasTexture[] = [];
    const regTex = (tex: THREE.CanvasTexture) => {
      tex.anisotropy = maxAniso;
      createdTextures.push(tex);
      return tex;
    };

    const logoImg = new Image();
    logoImg.crossOrigin = 'anonymous';
    logoImg.src = zuntraLogoSrc;

    const photoImgs = STUDIO_SPREADS.map((spread) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = spread.image;
      return img;
    });

    // Shared dark linen bookcloth material for solid hardcover edges
    const clothEdgeMat = new THREE.MeshStandardMaterial({
      color: 0x161329,
      roughness: 0.68,
      metalness: 0.08,
    });

    // =========================================================================
    // 1. SOLID PHYSICAL BACK HARDCOVER (BoxGeometry: bottom = 0.000 -> top = COVER_T)
    // =========================================================================
    const backCoverPivot = new THREE.Group();
    bookGroup.add(backCoverPivot);

    const backBoardGeo = new THREE.BoxGeometry(COVER_W, COVER_T, COVER_H);
    const backCoverOuterTex = regTex(createHardcoverTexture(false, logoImg));
    const backCoverOuterMat = new THREE.MeshStandardMaterial({
      map: backCoverOuterTex,
      roughness: 0.52,
      metalness: 0.1,
    });
    const backBoardMats = [
      clothEdgeMat, // +X outer right edge
      clothEdgeMat, // -X spine edge
      clothEdgeMat, // +Y inside dark endpaper bezel
      backCoverOuterMat, // -Y outer back hardcover face
      clothEdgeMat, // +Z front edge
      clothEdgeMat, // -Z back edge
    ];
    const backBoardMesh = new THREE.Mesh(backBoardGeo, backBoardMats);
    backBoardMesh.position.set(COVER_W * 0.5, 0, 0);
    backBoardMesh.castShadow = true;
    backBoardMesh.receiveShadow = true;
    backCoverPivot.add(backBoardMesh);

    // Flush Spread 11 Right Photograph bonded directly to the inside (+Y) face of the back cover board!
    const spread11PlaneGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H);
    const spread11Tex = regTex(createFramedPhotoTexture(photoImgs[SPREAD_COUNT - 1]));
    const spread11Mat = new THREE.MeshStandardMaterial({
      map: spread11Tex,
      roughness: 0.28,
      metalness: 0.04,
    });
    const spread11Mesh = new THREE.Mesh(spread11PlaneGeo, spread11Mat);
    spread11Mesh.rotation.x = -Math.PI / 2;
    spread11Mesh.position.set(PAGE_W * 0.5, COVER_T * 0.5 + 0.001, 0);
    spread11Mesh.receiveShadow = true;
    backCoverPivot.add(spread11Mesh);

    // =========================================================================
    // 2. SOLID PHYSICAL FRONT HARDCOVER (BoxGeometry hinged at spine, NEVER hollow!)
    // =========================================================================
    const frontCoverPivot = new THREE.Group();
    bookGroup.add(frontCoverPivot);

    const frontBoardGeo = new THREE.BoxGeometry(COVER_W, COVER_T, COVER_H);
    const frontCoverOuterTex = regTex(createHardcoverTexture(true, logoImg));
    const frontCoverOuterMat = new THREE.MeshStandardMaterial({
      map: frontCoverOuterTex,
      roughness: 0.48,
      metalness: 0.12,
    });
    const frontBoardMats = [
      clothEdgeMat, // +X outer right edge
      clothEdgeMat, // -X spine edge
      frontCoverOuterMat, // +Y printed outer Front Hardcover face (bonded, never floating!)
      clothEdgeMat, // -Y inside dark endpaper bezel
      clothEdgeMat, // +Z front edge
      clothEdgeMat, // -Z back edge
    ];
    const frontBoardMesh = new THREE.Mesh(frontBoardGeo, frontBoardMats);
    frontBoardMesh.position.set(COVER_W * 0.5, 0, 0);
    frontBoardMesh.castShadow = true;
    frontBoardMesh.receiveShadow = true;
    frontCoverPivot.add(frontBoardMesh);

    // Flush Spread 01 Left Content Page bonded directly to the inside (-Y) face of the front cover board!
    // Rotated so when front cover swings open (rotation.z = +PI), it faces +Y upright & un-mirrored!
    const spread01PlaneGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H);
    const spread01Tex = regTex(createLeftPageTexture(STUDIO_SPREADS[0], totalLabel));
    const spread01Mat = new THREE.MeshStandardMaterial({
      map: spread01Tex,
      roughness: 0.36,
      metalness: 0.02,
    });
    const spread01Mesh = new THREE.Mesh(spread01PlaneGeo, spread01Mat);
    // Rotate X=+90° (faces -Y), then Z=180° (flips X so after hinge rotation.z=+PI text reads left->right upright!)
    spread01Mesh.rotation.set(Math.PI / 2, 0, Math.PI);
    spread01Mesh.position.set(PAGE_W * 0.5, -COVER_T * 0.5 - 0.001, 0);
    spread01Mesh.receiveShadow = true;
    frontCoverPivot.add(spread01Mesh);

    // =========================================================================
    // 3. ARTICULATING SOLID HARDCOVER SPINE bridging Back & Front covers
    // =========================================================================
    const spinePivot = new THREE.Group();
    bookGroup.add(spinePivot);
    const spineGeo = new THREE.BoxGeometry(COVER_T * 0.92, CLOSED_BOOK_H, COVER_H);
    const spineMesh = new THREE.Mesh(spineGeo, clothEdgeMat);
    spineMesh.position.set(-COVER_T * 0.46, CLOSED_BOOK_H * 0.5, 0);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;
    spinePivot.add(spineMesh);

    // =========================================================================
    // 4. SOLID 3D LINED WHITE PAPER PAGE BLOCKS (grow left, shrink right!)
    // =========================================================================
    const edgeTex = createPageEdgeTexture();
    edgeTex.anisotropy = maxAniso;
    const paperBlockMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      color: 0xf6f2fa,
      roughness: 0.85,
      metalness: 0.0,
    });
    const rightBlockGeo = new THREE.BoxGeometry(PAGE_W - 0.008, 1, PAGE_H - 0.008);
    const leftBlockGeo = new THREE.BoxGeometry(PAGE_W - 0.008, 1, PAGE_H - 0.008);
    const rightPaperBlock = new THREE.Mesh(rightBlockGeo, paperBlockMat);
    const leftPaperBlock = new THREE.Mesh(leftBlockGeo, paperBlockMat);
    rightPaperBlock.position.set(PAGE_W * 0.5, COVER_T + 0.05, 0);
    leftPaperBlock.position.set(-PAGE_W * 0.5, COVER_T + 0.05, 0);
    rightPaperBlock.castShadow = true;
    rightPaperBlock.receiveShadow = true;
    leftPaperBlock.castShadow = true;
    leftPaperBlock.receiveShadow = true;
    bookGroup.add(rightPaperBlock, leftPaperBlock);

    // =========================================================================
    // 5. TEN FLEXIBLE CURVED INNER PAPER LEAVES (Spreads 01..10 right -> 02..11 left)
    // =========================================================================
    interface InnerLeaf {
      frontGeo: THREE.BufferGeometry;
      backGeo: THREE.BufferGeometry;
      frontMat: THREE.MeshStandardMaterial;
      backMat: THREE.MeshStandardMaterial;
      frontMesh: THREE.Mesh;
      backMesh: THREE.Mesh;
    }

    const innerLeaves: InnerLeaf[] = [];
    for (let k = 0; k < INNER_LEAF_COUNT; k++) {
      // Inner leaf k: front = Spread k Right Photo, back = Spread k+1 Left Info
      const frontTex = regTex(createFramedPhotoTexture(photoImgs[k]));
      const backTex = regTex(createLeftPageTexture(STUDIO_SPREADS[k + 1], totalLabel));

      const frontGeo = createPageFaceGeometry(false);
      const backGeo = createPageFaceGeometry(true);

      const frontMat = new THREE.MeshStandardMaterial({
        map: frontTex,
        roughness: 0.24,
        metalness: 0.05,
      });
      const backMat = new THREE.MeshStandardMaterial({
        map: backTex,
        roughness: 0.32,
        metalness: 0.03,
      });

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      const backMesh = new THREE.Mesh(backGeo, backMat);
      frontMesh.castShadow = true;
      frontMesh.receiveShadow = true;
      backMesh.castShadow = true;
      backMesh.receiveShadow = true;
      bookGroup.add(frontMesh, backMesh);

      innerLeaves.push({ frontGeo, backGeo, frontMat, backMat, frontMesh, backMesh });
    }

    // Re-bake textures once logo, webfonts, and photographs finish loading
    const refreshLogoAndText = () => {
      if (disposed) return;

      const freshFront = regTex(createHardcoverTexture(true, logoImg));
      frontCoverOuterMat.map?.dispose();
      frontCoverOuterMat.map = freshFront;
      frontCoverOuterMat.needsUpdate = true;

      const freshBack = regTex(createHardcoverTexture(false, logoImg));
      backCoverOuterMat.map?.dispose();
      backCoverOuterMat.map = freshBack;
      backCoverOuterMat.needsUpdate = true;

      const freshS01 = regTex(createLeftPageTexture(STUDIO_SPREADS[0], totalLabel));
      spread01Mat.map?.dispose();
      spread01Mat.map = freshS01;
      spread01Mat.needsUpdate = true;

      for (let k = 0; k < INNER_LEAF_COUNT; k++) {
        const fresh = regTex(createLeftPageTexture(STUDIO_SPREADS[k + 1], totalLabel));
        innerLeaves[k].backMat.map?.dispose();
        innerLeaves[k].backMat.map = fresh;
        innerLeaves[k].backMat.needsUpdate = true;
      }
    };

    logoImg.addEventListener('load', refreshLogoAndText);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshLogoAndText);
    }

    photoImgs.forEach((img, spreadIdx) => {
      const applyPhoto = () => {
        if (disposed) return;
        const fresh = regTex(createFramedPhotoTexture(img));
        if (spreadIdx === SPREAD_COUNT - 1) {
          spread11Mat.map?.dispose();
          spread11Mat.map = fresh;
          spread11Mat.needsUpdate = true;
        } else {
          innerLeaves[spreadIdx].frontMat.map?.dispose();
          innerLeaves[spreadIdx].frontMat.map = fresh;
          innerLeaves[spreadIdx].frontMat.needsUpdate = true;
        }
      };
      if (img.complete && img.naturalWidth > 0) {
        applyPhoto();
      } else {
        img.addEventListener('load', applyPhoto);
      }
    });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      const distBoost = camera.aspect < 1.35 ? 1.36 : camera.aspect < 1.55 ? 1.16 : 1.0;
      camera.position.set(0, 6.15 * distBoost, 3.55 * distBoost);
      camera.lookAt(0, 0, 0.08);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });

    const handleClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      onSideClickRef.current(relX < 0.5 ? -1 : 1);
    };
    container.addEventListener('click', handleClick);

    let rafId = 0;
    let smoothedTimeline = getTimelineRef.current();

    let isVisible = true;
    const animate = () => {
      if (disposed || !isVisible) {
        rafId = 0;
        return;
      }
      const target = getTimelineRef.current();
      smoothedTimeline += (target - smoothedTimeline) * 0.16;
      if (Math.abs(target - smoothedTimeline) < 0.0005) {
        smoothedTimeline = target;
      }

      const openP = smoothstep(clamp(smoothedTimeline, 0, 1));
      const closeP = smoothstep(clamp(smoothedTimeline - (SPREAD_COUNT), 0, 1));

      // Keep the hardcover book firmly grounded & stationary on the dark walnut desk!
      // Only center horizontally during closed-front -> open -> closed-back transitions.
      bookGroup.position.x = lerp(lerp(-COVER_W * 0.5, 0, openP), COVER_W * 0.5, closeP);
      bookGroup.rotation.set(0, 0, 0);

      // Balanced generous scale so closed book & open spread match reference video framing
      const bookScale = lerp(lerp(0.88, 1.0, openP), 0.88, closeP);
      bookGroup.scale.setScalar(bookScale);

      // 1. Front Hardcover hinges around spine:
      //    Closed (openP=0): flat atop the right paper block (bottom y = COVER_T + PAPER_BLOCK_MAX_H + 0.002)
      //    Open (openP=1):   flat on the desk on the left (bottom y = 0.000)
      frontCoverPivot.position.set(
        0,
        lerp(COVER_T + PAPER_BLOCK_MAX_H + COVER_T * 0.5 + 0.002, COVER_T * 0.5, openP),
        0
      );
      frontCoverPivot.rotation.z = openP * Math.PI;

      // 2. Back Hardcover hinges cleanly to close over the left stack at the end (closeP: 0 -> 1)
      backCoverPivot.position.set(
        0,
        lerp(COVER_T * 0.5, COVER_T + PAPER_BLOCK_MAX_H + COVER_T * 0.5 + 0.002, closeP),
        0
      );
      backCoverPivot.rotation.z = closeP * Math.PI;

      // 3. Articulating Spine connects closed right edge -> flat center desk hinge -> closed left edge
      const spineFlatP = openP * (1 - closeP);
      spinePivot.rotation.z = spineFlatP * (Math.PI * 0.5);
      spinePivot.position.set(
        lerp(0, -CLOSED_BOOK_H * 0.5, spineFlatP),
        lerp(0, COVER_T * 0.88, spineFlatP),
        0
      );
      spineMesh.visible = true;

      // 4. Inner flexible leaves strictly seated between Back Cover top (COVER_T) and Front Cover bottom
      const innerProgress = clamp(smoothedTimeline - 1, 0, INNER_LEAF_COUNT);
      const bookOpenAmount = openP * (1 - closeP);
      for (let k = 0; k < INNER_LEAF_COUNT; k++) {
        const p = clamp(innerProgress - k, 0, 1);
        const turn = smoothstep(p);

        const rightY = COVER_T + (INNER_LEAF_COUNT - 1 - k) * LEAF_THICKNESS + 0.012;
        const leftY = COVER_T + k * LEAF_THICKNESS + 0.012;
        const liftY = Math.sin(turn * Math.PI) * 0.04;
        const stackY = lerp(rightY, leftY, turn) + liftY;

        updateInnerLeafGeometry(innerLeaves[k].frontGeo, innerLeaves[k].backGeo, p, stackY, bookOpenAmount);
      }

      // 5. Solid white lined paper blocks tucked strictly underneath the top inner leaf on each side
      const rightCount = Math.max(0, INNER_LEAF_COUNT - innerProgress);
      const leftCount = innerProgress;

      const rightBlockH = Math.max(0.002, (rightCount - 1) * LEAF_THICKNESS);
      rightPaperBlock.scale.y = rightBlockH;
      rightPaperBlock.position.y = COVER_T + rightBlockH * 0.5;
      rightPaperBlock.visible = rightCount > 1.05 && closeP < 0.85;

      const leftBlockH = Math.max(0.002, (leftCount - 1) * LEAF_THICKNESS);
      leftPaperBlock.scale.y = leftBlockH;
      leftPaperBlock.position.y = COVER_T + leftBlockH * 0.5;
      leftPaperBlock.visible = leftCount > 1.05 && openP > 0.14;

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

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('click', handleClick);
      deskGeo.dispose();
      deskMat.dispose();
      wood.map.dispose();
      wood.bumpMap.dispose();
      backBoardGeo.dispose();
      frontBoardGeo.dispose();
      spread01PlaneGeo.dispose();
      spread11PlaneGeo.dispose();
      clothEdgeMat.dispose();
      backCoverOuterMat.dispose();
      frontCoverOuterMat.dispose();
      spread01Mat.dispose();
      spread11Mat.dispose();
      spineGeo.dispose();
      rightBlockGeo.dispose();
      leftBlockGeo.dispose();
      paperBlockMat.dispose();
      edgeTex.dispose();
      innerLeaves.forEach((l) => {
        l.frontGeo.dispose();
        l.backGeo.dispose();
        l.frontMat.dispose();
        l.backMat.dispose();
      });
      createdTextures.forEach((tex) => tex.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="sc-book-canvas"
      aria-label="Interactive 3D hardcover book — click left or right side to turn pages"
    />
  );
}

export default BookCanvas3D;
