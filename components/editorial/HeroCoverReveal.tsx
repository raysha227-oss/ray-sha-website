"use client";
import { useEffect, useRef } from "react";
import { subscribeScroll } from "@/lib/scroll-bus";

const PORTRAIT_SRC_W = 1400;
const PORTRAIT_SRC_H = 1525;
const PORTRAIT_ASPECT = PORTRAIT_SRC_W / PORTRAIT_SRC_H;
const BOTTOM_BLEED_PX = 6;
const ALT_REG_X_RATIO = -0.005;

const BG_COLS = 96;
const BG_ROWS = 58;
const BG_STRIDE = BG_COLS + 1;
const BG_POOL_SCALE = 5;
const BG_POOL_W = BG_COLS * BG_POOL_SCALE;
const BG_POOL_H = BG_ROWS * BG_POOL_SCALE;

const BG_ISOLINES: ReadonlyArray<{ level: number; stroke: string }> = [
  { level: 0.3, stroke: "rgba(10, 11, 10, 0.065)" },
  { level: 0.46, stroke: "rgba(36, 87, 71, 0.115)" },
  { level: 0.62, stroke: "rgba(10, 11, 10, 0.065)" },
  { level: 0.78, stroke: "rgba(36, 87, 71, 0.1)" },
];

const MAX_NODES = 36;
const MASK_GRID_SCALE = 0.5;
const MASK_THRESHOLD = 0.44;
const MASK_AA = 0.022;
const KB_STROKE_MS = 650;

const NODE_TRAIL = 0;
const NODE_DROP = 1;
const NODE_BLOOM = 2;

interface TrailNode {
  active: boolean;
  kind: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  targetR: number;
  ageMs: number;
  swellMs: number;
  holdMs: number;
  lifeMs: number;
  weight: number;
  erosion: number;
}

interface ActiveMetaball {
  lx: number;
  ly: number;
  r: number;
  invR2: number;
  weight: number;
  erosion: number;
  boost: number;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function quintic(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function hash2D(ix: number, iy: number, seed: number) {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function samplePeriodicValue(
  u: number,
  v: number,
  period: number,
  seed: number,
) {
  const gx = u * period;
  const gy = v * period;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const fx = quintic(gx - x0);
  const fy = quintic(gy - y0);

  const ix0 = ((x0 % period) + period) % period;
  const iy0 = ((y0 % period) + period) % period;
  const ix1 = (ix0 + 1) % period;
  const iy1 = (iy0 + 1) % period;

  const v00 = hash2D(ix0, iy0, seed);
  const v10 = hash2D(ix1, iy0, seed);
  const v01 = hash2D(ix0, iy1, seed);
  const v11 = hash2D(ix1, iy1, seed);

  const nx0 = v00 + (v10 - v00) * fx;
  const nx1 = v01 + (v11 - v01) * fx;
  return nx0 + (nx1 - nx0) * fy;
}

function buildValueNoiseLUT(
  size: number,
  period1: number,
  period2: number,
  weight1: number,
  seed: number,
): Float32Array {
  const lut = new Float32Array(size * size);
  const weight2 = 1 - weight1;
  const invSize = 1 / size;
  let minVal = 1;
  let maxVal = 0;

  for (let y = 0; y < size; y++) {
    const v = y * invSize;
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const u = x * invSize;
      const o1 = samplePeriodicValue(u, v, period1, seed);
      const o2 = samplePeriodicValue(u, v, period2, seed + 101);
      const val = o1 * weight1 + o2 * weight2;
      lut[row + x] = val;
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    }
  }

  const span = Math.max(1e-5, maxVal - minVal);
  for (let i = 0; i < lut.length; i++) {
    lut[i] = (lut[i] - minVal) / span;
  }
  return lut;
}

function sampleLUTBilinear(
  lut: Float32Array,
  size: number,
  mask: number,
  x: number,
  y: number,
) {
  const fx = Math.floor(x);
  const fy = Math.floor(y);
  const tx = x - fx;
  const ty = y - fy;
  const x0 = fx & mask;
  const y0 = fy & mask;
  const x1 = (x0 + 1) & mask;
  const y1 = (y0 + 1) & mask;

  const r0 = y0 * size;
  const r1 = y1 * size;
  const a = lut[r0 + x0];
  const b = lut[r0 + x1];
  const c = lut[r1 + x0];
  const d = lut[r1 + x1];

  const top = a + (b - a) * tx;
  const bot = c + (d - c) * tx;
  return top + (bot - top) * ty;
}

function loadAndDecodeImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(
          () => resolve(img),
          () => resolve(img),
        );
      } else {
        resolve(img);
      }
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function isLittleEndianHost() {
  const probe = new Uint32Array(1);
  probe[0] = 0x11223344;
  return new Uint8Array(probe.buffer)[0] === 0x44;
}

function packRGBA32(
  r: number,
  g: number,
  b: number,
  a: number,
  littleEndian: boolean,
) {
  if (littleEndian) {
    return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
  }
  return ((r & 255) << 24) | ((g & 255) << 16) | ((b & 255) << 8) | (a & 255);
}

function edgeInterp(v0: number, v1: number, level: number) {
  const denom = v1 - v0;
  if (Math.abs(denom) < 1e-6) return 0.5;
  return clamp((level - v0) / denom, 0, 1);
}

export function HeroCoverReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const portraitCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const bgCanvas = bgCanvasRef.current;
    const portraitCanvas = portraitCanvasRef.current;
    if (!el || !bgCanvas || !portraitCanvas) return;

    const section = el.closest<HTMLElement>(".portrait-cover");
    const bgCtx = bgCanvas.getContext("2d");
    const portraitCtx = portraitCanvas.getContext("2d");
    if (!section || !bgCtx || !portraitCtx) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const littleEndian = isLittleEndianHost();

    // Precompute seamless noise LUTs once on mount (<1.2ms combined)
    const bgNoiseLUT = buildValueNoiseLUT(128, 3, 6, 0.68, 17);
    const maskNoiseLUT = buildValueNoiseLUT(256, 20, 46, 0.56, 73);

    // Layer 1 preallocated scalar field & pool offscreen buffer
    const bgField = new Float32Array(BG_STRIDE * (BG_ROWS + 1));
    const bgWake = new Float32Array(BG_STRIDE * (BG_ROWS + 1));
    const bgPoolCanvas = document.createElement("canvas");
    bgPoolCanvas.width = BG_POOL_W;
    bgPoolCanvas.height = BG_POOL_H;
    const bgPoolCtx = bgPoolCanvas.getContext("2d");
    const bgPoolImgData = bgPoolCtx
      ? bgPoolCtx.createImageData(BG_POOL_W, BG_POOL_H)
      : null;
    const bgPoolPixels = bgPoolImgData
      ? new Uint32Array(bgPoolImgData.data.buffer)
      : null;

    // Layer 2 & 3 portrait-local offscreen canvases
    const maskLowCanvas = document.createElement("canvas");
    const maskLowCtx = maskLowCanvas.getContext("2d");
    const maskCanvas = document.createElement("canvas");
    const maskCtx = maskCanvas.getContext("2d");
    const baseCanvas = document.createElement("canvas");
    const baseCtx = baseCanvas.getContext("2d");
    const altCanvas = document.createElement("canvas");
    const altCtx = altCanvas.getContext("2d");
    const compCanvas = document.createElement("canvas");
    const compCtx = compCanvas.getContext("2d");
    const restCanvas = document.createElement("canvas");
    const restCtx = restCanvas.getContext("2d");

    if (
      !bgPoolCtx ||
      !bgPoolImgData ||
      !bgPoolPixels ||
      !maskLowCtx ||
      !maskCtx ||
      !baseCtx ||
      !altCtx ||
      !compCtx ||
      !restCtx
    ) {
      return;
    }

    let maskImgData = maskLowCtx.createImageData(1, 1);
    let maskPixels32 = new Uint32Array(maskImgData.data.buffer);
    let maskW = 1;
    let maskH = 1;
    let prevDirtyMinX = 0;
    let prevDirtyMinY = 0;
    let prevDirtyMaxX = -1;
    let prevDirtyMaxY = -1;

    // Zero-allocation ring buffer for liquid trail & splatter nodes
    const nodes: TrailNode[] = Array.from({ length: MAX_NODES }, () => ({
      active: false,
      kind: NODE_TRAIL,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 0,
      targetR: 0,
      ageMs: 0,
      swellMs: 95,
      holdMs: 420,
      lifeMs: 1050,
      weight: 0,
      erosion: 0.65,
    }));
    let ringCursor = 0;

    // Preallocated scratch pool for portrait-local metaballs (36 trail + 3 hold lobes + 3 satellite drops)
    const activeBalls: ActiveMetaball[] = Array.from(
      { length: MAX_NODES + 8 },
      () => ({
        lx: 0,
        ly: 0,
        r: 0,
        invR2: 0,
        weight: 0,
        erosion: 0.65,
        boost: 1,
      }),
    );

    // Deterministic fast PRNG for detached splatter scatter
    let randState = 0x51a7c391;
    function fastRand() {
      randState = (Math.imul(randState, 1664525) + 1013904223) >>> 0;
      return randState / 4294967296;
    }

    // Viewport & portrait layout metrics
    let viewW = 1;
    let viewH = 1;
    let dpr = 1;
    let isMobile = false;
    let dx = 0;
    let dy = 0;
    let dw = 1;
    let dh = 1;
    let pw = 1;
    let ph = 1;
    let portraitScale = 1;

    // Image & runtime state
    let coverImg: HTMLImageElement | null = null;
    let altImg: HTMLImageElement | null = null;
    let imagesReady = false;
    let cancelled = false;

    // Animation, parallax & visibility state
    let frame = 0;
    let lastNow = 0;
    let bgTime = 0.4;
    let inView = true;
    let docVisible = !document.hidden;

    let heroP = 0;
    let px = 0;
    let py = 0;
    let targetPx = 0;
    let targetPy = 0;

    // Pointer & living hold-portal state
    let hasLastEmit = false;
    let lastEmitX = 0;
    let lastEmitY = 0;
    let lastEmitNow = 0;
    let smoothedSpeed = 0;
    let lastDropDist = 0;

    let holdActive = false;
    let holdX = 0;
    let holdY = 0;
    let holdTargetX = 0;
    let holdTargetY = 0;
    let holdEnergy = 0;
    let holdIsKeyboard = false;

    // Keyboard S-curve choreographed stroke state
    let keyboardActive = false;
    let kbStrokeActive = false;
    let kbStrokeStart = 0;
    let kbLastEmitU = -1;

    // Reduced-motion static toggle state
    let reducedRevealed = false;
    let lastAriaPressed = false;
    let hadMaskLastFrame = false;
    let portraitDirty = true;

    function syncAriaPressed(pressed: boolean) {
      if (pressed !== lastAriaPressed) {
        lastAriaPressed = pressed;
        el!.setAttribute("aria-pressed", pressed ? "true" : "false");
      }
    }

    function isInsidePortrait(hx: number, hy: number) {
      return (
        hx >= dx + dw * 0.08 &&
        hx <= dx + dw * 0.98 &&
        hy >= dy + dh * 0.12 &&
        hy <= dy + dh
      );
    }

    function emitNode(
      kind: number,
      x: number,
      y: number,
      targetR: number,
      vx: number,
      vy: number,
      swellMs: number,
      holdMs: number,
      lifeMs: number,
    ) {
      const node = nodes[ringCursor];
      ringCursor = (ringCursor + 1) % MAX_NODES;
      node.active = true;
      node.kind = kind;
      node.x = x;
      node.y = y;
      node.vx = vx;
      node.vy = vy;
      node.targetR = targetR;
      node.r = targetR * 0.25;
      node.ageMs = 0;
      node.swellMs = swellMs;
      node.holdMs = holdMs;
      node.lifeMs = lifeMs;
      node.weight = 0.01;
      node.erosion = 0.65;
    }

    function spawnSplatterDrops(
      x: number,
      y: number,
      dirX: number,
      dirY: number,
      speed: number,
    ) {
      const count = speed > 520 ? 3 : 2;
      const perpX = -dirY;
      const perpY = dirX;
      for (let i = 0; i < count; i++) {
        const side = fastRand() < 0.5 ? -1 : 1;
        const spread = (34 + fastRand() * 58) * portraitScale;
        const lag = (8 + fastRand() * 28) * portraitScale;
        const dropX = x + perpX * side * spread - dirX * lag;
        const dropY = y + perpY * side * spread - dirY * lag;
        const dropR = (24 + fastRand() * 24) * portraitScale;
        const scatterSpeed = 48 + fastRand() * 115;
        const dvx = (perpX * side * 0.72 + dirX * 0.35) * scatterSpeed;
        const dvy = (perpY * side * 0.72 + dirY * 0.35) * scatterSpeed;
        const dropLife = 540 + fastRand() * 260;
        emitNode(NODE_DROP, dropX, dropY, dropR, dvx, dvy, 65, 220, dropLife);
      }
    }

    function spawnTouchBloom(hx: number, hy: number) {
      const coreR = clamp(128 * portraitScale, 84, 154);
      emitNode(NODE_BLOOM, hx, hy, coreR, 0, 0, 140, 520, 1250);

      const baseAngle = fastRand() * Math.PI * 2;
      for (let i = 0; i < 3; i++) {
        const ang =
          baseAngle + (i * Math.PI * 2) / 3 + (fastRand() - 0.5) * 0.4;
        const dist = (38 + fastRand() * 26) * portraitScale;
        const lobeR = (54 + fastRand() * 22) * portraitScale;
        emitNode(
          NODE_BLOOM,
          hx + Math.cos(ang) * dist,
          hy + Math.sin(ang) * dist,
          lobeR,
          Math.cos(ang) * 20,
          Math.sin(ang) * 20,
          160,
          460,
          1160 + fastRand() * 90,
        );
      }

      for (let i = 0; i < 3; i++) {
        const ang =
          baseAngle + 0.5 + (i * Math.PI * 2) / 3 + (fastRand() - 0.5) * 0.5;
        const dist = (74 + fastRand() * 32) * portraitScale;
        const dropR = (24 + fastRand() * 18) * portraitScale;
        emitNode(
          NODE_DROP,
          hx + Math.cos(ang) * dist,
          hy + Math.sin(ang) * dist,
          dropR,
          Math.cos(ang) * 46,
          Math.sin(ang) * 46,
          70,
          240,
          680 + fastRand() * 180,
        );
      }
    }

    function bakeRestCanvas() {
      if (!coverImg) return;
      restCtx!.globalCompositeOperation = "copy";
      restCtx!.imageSmoothingEnabled = true;
      restCtx!.imageSmoothingQuality = "high";
      restCtx!.drawImage(
        coverImg,
        0,
        0,
        PORTRAIT_SRC_W,
        PORTRAIT_SRC_H,
        0,
        0,
        pw,
        ph,
      );
      restCtx!.globalCompositeOperation = "source-over";
    }

    function measureAndResize() {
      const rect = section!.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextMobile = window.innerWidth <= 700;

      const imgTop = nextMobile
        ? 132
        : clamp(window.innerHeight * 0.105, 86, 114);
      const availH = Math.max(1, nextH - imgTop + BOTTOM_BLEED_PX);
      const nextDw = nextMobile
        ? Math.max(nextW * 1.42, availH * PORTRAIT_ASPECT * 0.94)
        : Math.min(nextW, availH * PORTRAIT_ASPECT);
      const nextDh = nextDw / PORTRAIT_ASPECT;
      const nextDx = (nextW - nextDw) * 0.5;
      const nextDy = nextH + BOTTOM_BLEED_PX - nextDh;

      const nextPw = Math.max(1, Math.ceil(nextDw * nextDpr));
      const nextPh = Math.max(1, Math.ceil(nextDh * nextDpr));

      const canvasChanged =
        nextW !== viewW ||
        nextH !== viewH ||
        nextDpr !== dpr ||
        bgCanvas!.width !== Math.round(nextW * nextDpr) ||
        bgCanvas!.height !== Math.round(nextH * nextDpr);

      const portraitSizeChanged = nextPw !== pw || nextPh !== ph;

      viewW = nextW;
      viewH = nextH;
      dpr = nextDpr;
      isMobile = nextMobile;
      dx = nextDx;
      dy = nextDy;
      dw = nextDw;
      dh = nextDh;
      portraitScale = clamp(dw / 620, 0.68, 1);

      if (canvasChanged) {
        const bw = Math.round(viewW * dpr);
        const bh = Math.round(viewH * dpr);
        bgCanvas!.width = bw;
        bgCanvas!.height = bh;
        portraitCanvas!.width = bw;
        portraitCanvas!.height = bh;
      }

      if (portraitSizeChanged) {
        pw = nextPw;
        ph = nextPh;
        maskCanvas.width = pw;
        maskCanvas.height = ph;
        baseCanvas.width = pw;
        baseCanvas.height = ph;
        altCanvas.width = pw;
        altCanvas.height = ph;
        compCanvas.width = pw;
        compCanvas.height = ph;
        restCanvas.width = pw;
        restCanvas.height = ph;

        maskW = Math.max(2, Math.ceil(dw * MASK_GRID_SCALE));
        maskH = Math.max(2, Math.ceil(dh * MASK_GRID_SCALE));
        maskLowCanvas.width = maskW;
        maskLowCanvas.height = maskH;
        maskImgData = maskLowCtx!.createImageData(maskW, maskH);
        maskPixels32 = new Uint32Array(maskImgData.data.buffer);
        prevDirtyMinX = 0;
        prevDirtyMinY = 0;
        prevDirtyMaxX = -1;
        prevDirtyMaxY = -1;

        if (imagesReady) {
          bakeRestCanvas();
        }
      }

      if (isMobile) {
        targetPx = 0;
        targetPy = 0;
        px = 0;
        py = 0;
      }

      portraitDirty = true;
    }

    function renderBackground() {
      const cellW = viewW / BG_COLS;
      const cellH = viewH / BG_ROWS;
      const invCellW = BG_COLS / Math.max(1, viewW);
      const invCellH = BG_ROWS / Math.max(1, viewH);

      // Accumulate live cursor wake into coarse background grid
      bgWake.fill(0);
      let hasWake = false;

      const addWakeCircle = (wx: number, wy: number, wr: number, w: number) => {
        if (w <= 0.004) return;
        hasWake = true;
        const wakeR = Math.max(wr * 1.45, 118);
        const invR2 = 1 / (wakeR * wakeR);
        const minGx = Math.max(0, Math.floor((wx - wakeR) * invCellW));
        const maxGx = Math.min(BG_COLS, Math.ceil((wx + wakeR) * invCellW));
        const minGy = Math.max(0, Math.floor((wy - wakeR) * invCellH));
        const maxGy = Math.min(BG_ROWS, Math.ceil((wy + wakeR) * invCellH));

        for (let gy = minGy; gy <= maxGy; gy++) {
          const pyGrid = gy * cellH;
          const dyGrid = pyGrid - wy;
          const dy2 = dyGrid * dyGrid;
          const rowOff = gy * BG_STRIDE;
          for (let gx = minGx; gx <= maxGx; gx++) {
            const dxGrid = gx * cellW - wx;
            const d2 = dxGrid * dxGrid + dy2;
            const q = 1 - d2 * invR2;
            if (q > 0) {
              bgWake[rowOff + gx] += w * q * q * q;
            }
          }
        }
      };

      if (!reducedMotion.matches) {
        for (let i = 0; i < MAX_NODES; i++) {
          const n = nodes[i];
          if (n.active && n.weight > 0.004) {
            addWakeCircle(n.x, n.y, n.r, n.weight);
          }
        }
        if (holdEnergy > 0.004) {
          addWakeCircle(holdX, holdY, 108 * portraitScale, holdEnergy);
        }
      }

      // Evaluate coarse 96x58 domain-warped scalar field S(gx, gy, t)
      const scaleX = isMobile ? 0.62 : 0.88;
      const scaleY = isMobile ? 0.95 : 0.64;
      const t = bgTime;

      for (let gy = 0; gy <= BG_ROWS; gy++) {
        const ny = (gy / BG_ROWS) * scaleY;
        const rowOff = gy * BG_STRIDE;
        for (let gx = 0; gx <= BG_COLS; gx++) {
          const nx = (gx / BG_COLS) * scaleX;

          const warpX = sampleLUTBilinear(
            bgNoiseLUT,
            128,
            127,
            (nx * 0.7 + t * 0.21) * 128,
            (ny * 0.7 - t * 0.15) * 128,
          );
          const warpY = sampleLUTBilinear(
            bgNoiseLUT,
            128,
            127,
            (nx * 0.7 - t * 0.14 + 0.37) * 128,
            (ny * 0.7 + t * 0.18 + 0.61) * 128,
          );

          const primary = sampleLUTBilinear(
            bgNoiseLUT,
            128,
            127,
            (nx * 0.84 + (warpX - 0.5) * 0.36 + t * 0.16) * 128,
            (ny * 0.84 + (warpY - 0.5) * 0.36 - t * 0.11) * 128,
          );
          const swell = sampleLUTBilinear(
            bgNoiseLUT,
            128,
            127,
            (nx * 0.44 - t * 0.1 + 0.53) * 128,
            (ny * 0.44 + t * 0.08 + 0.21) * 128,
          );

          let s = primary * 0.62 + swell * 0.38;
          s = (s - 0.5) * 1.6 + 0.5;
          if (hasWake) {
            const wake = Math.min(bgWake[rowOff + gx], 1.25);
            s += 0.18 * wake;
          }
          bgField[rowOff + gx] = clamp(s, 0, 1);
        }
      }

      // Render crisp bilinear two-tone translucent fluid pools into offscreen buffer
      const invScale = 1 / BG_POOL_SCALE;
      for (let pyPool = 0; pyPool < BG_POOL_H; pyPool++) {
        const gyF = pyPool * invScale;
        const gy0 = gyF | 0;
        const gy1 = gy0 + 1;
        const fy = gyF - gy0;
        const row0 = gy0 * BG_STRIDE;
        const row1 = gy1 * BG_STRIDE;
        const dstRow = pyPool * BG_POOL_W;

        for (let pxPool = 0; pxPool < BG_POOL_W; pxPool++) {
          const gxF = pxPool * invScale;
          const gx0 = gxF | 0;
          const gx1 = gx0 + 1;
          const fx = gxF - gx0;

          const top =
            bgField[row0 + gx0] +
            (bgField[row0 + gx1] - bgField[row0 + gx0]) * fx;
          const bot =
            bgField[row1 + gx0] +
            (bgField[row1 + gx1] - bgField[row1 + gx0]) * fx;
          const s = top + (bot - top) * fy;

          if (s <= 0.512) {
            bgPoolPixels![dstRow + pxPool] = 0;
            continue;
          }

          // Outer pool (S > 0.52): warm stone-sage rgba(218, 222, 214, 0.36)
          const ao = 0.36 * smoothstep(0.514, 0.526, s);
          // Inner core (S > 0.64): whisper Field Pine wash rgba(116, 180, 155, 0.09)
          const ai = s > 0.632 ? 0.09 * smoothstep(0.634, 0.646, s) : 0;

          const outA = ai + ao * (1 - ai);
          if (outA <= 0.001) {
            bgPoolPixels![dstRow + pxPool] = 0;
          } else if (ai <= 0.0005) {
            bgPoolPixels![dstRow + pxPool] = packRGBA32(
              218,
              222,
              214,
              (outA * 255 + 0.5) | 0,
              littleEndian,
            );
          } else {
            const invOut = 1 / outA;
            const aoRem = ao * (1 - ai);
            const r = ((116 * ai + 218 * aoRem) * invOut + 0.5) | 0;
            const g = ((180 * ai + 222 * aoRem) * invOut + 0.5) | 0;
            const b = ((155 * ai + 214 * aoRem) * invOut + 0.5) | 0;
            bgPoolPixels![dstRow + pxPool] = packRGBA32(
              r,
              g,
              b,
              (outA * 255 + 0.5) | 0,
              littleEndian,
            );
          }
        }
      }

      bgPoolCtx!.putImageData(bgPoolImgData!, 0, 0);

      bgCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx!.clearRect(0, 0, viewW, viewH);
      bgCtx!.imageSmoothingEnabled = true;
      bgCtx!.imageSmoothingQuality = "high";
      bgCtx!.drawImage(bgPoolCanvas, 0, 0, viewW, viewH);

      // Extract smooth sweeping marching-squares topographic hairline isolines
      bgCtx!.lineWidth = 1;
      bgCtx!.lineCap = "round";
      bgCtx!.lineJoin = "round";

      for (let li = 0; li < BG_ISOLINES.length; li++) {
        const { level, stroke } = BG_ISOLINES[li];
        bgCtx!.beginPath();
        bgCtx!.strokeStyle = stroke;

        for (let gy = 0; gy < BG_ROWS; gy++) {
          const y0 = gy * cellH;
          const y1 = y0 + cellH;
          const r0 = gy * BG_STRIDE;
          const r1 = r0 + BG_STRIDE;

          for (let gx = 0; gx < BG_COLS; gx++) {
            const v0 = bgField[r0 + gx];
            const v1 = bgField[r0 + gx + 1];
            const v2 = bgField[r1 + gx + 1];
            const v3 = bgField[r1 + gx];

            const idx =
              (v0 >= level ? 8 : 0) |
              (v1 >= level ? 4 : 0) |
              (v2 >= level ? 2 : 0) |
              (v3 >= level ? 1 : 0);

            if (idx === 0 || idx === 15) continue;

            const x0 = gx * cellW;
            const x1 = x0 + cellW;

            const tx = x0 + edgeInterp(v0, v1, level) * cellW;
            const ry = y0 + edgeInterp(v1, v2, level) * cellH;
            const bx = x0 + edgeInterp(v3, v2, level) * cellW;
            const ly = y0 + edgeInterp(v0, v3, level) * cellH;

            switch (idx) {
              case 1:
              case 14:
                bgCtx!.moveTo(x0, ly);
                bgCtx!.lineTo(bx, y1);
                break;
              case 2:
              case 13:
                bgCtx!.moveTo(bx, y1);
                bgCtx!.lineTo(x1, ry);
                break;
              case 3:
              case 12:
                bgCtx!.moveTo(x0, ly);
                bgCtx!.lineTo(x1, ry);
                break;
              case 4:
              case 11:
                bgCtx!.moveTo(tx, y0);
                bgCtx!.lineTo(x1, ry);
                break;
              case 5: {
                const center = (v0 + v1 + v2 + v3) * 0.25;
                if (center >= level) {
                  bgCtx!.moveTo(tx, y0);
                  bgCtx!.lineTo(x0, ly);
                  bgCtx!.moveTo(bx, y1);
                  bgCtx!.lineTo(x1, ry);
                } else {
                  bgCtx!.moveTo(tx, y0);
                  bgCtx!.lineTo(x1, ry);
                  bgCtx!.moveTo(x0, ly);
                  bgCtx!.lineTo(bx, y1);
                }
                break;
              }
              case 6:
              case 9:
                bgCtx!.moveTo(tx, y0);
                bgCtx!.lineTo(bx, y1);
                break;
              case 7:
              case 8:
                bgCtx!.moveTo(tx, y0);
                bgCtx!.lineTo(x0, ly);
                break;
              case 10: {
                const center = (v0 + v1 + v2 + v3) * 0.25;
                if (center >= level) {
                  bgCtx!.moveTo(tx, y0);
                  bgCtx!.lineTo(x1, ry);
                  bgCtx!.moveTo(x0, ly);
                  bgCtx!.lineTo(bx, y1);
                } else {
                  bgCtx!.moveTo(tx, y0);
                  bgCtx!.lineTo(x0, ly);
                  bgCtx!.moveTo(bx, y1);
                  bgCtx!.lineTo(x1, ry);
                }
                break;
              }
              default:
                break;
            }
          }
        }
        bgCtx!.stroke();
      }
    }

    function getPortraitTransform() {
      const noMotion = isMobile || reducedMotion.matches;
      const scale = noMotion ? 1 : 1 + heroP * 0.035;
      const tx = noMotion ? 0 : px;
      const ty = noMotion ? 0 : heroP * 24 + py;
      const ox = dx + dw * 0.5;
      const oy = dy + dh;
      return { scale, tx, ty, ox, oy };
    }

    function blitPortraitSource(source: HTMLCanvasElement | HTMLImageElement) {
      const { scale, tx, ty, ox, oy } = getPortraitTransform();
      portraitCtx!.setTransform(1, 0, 0, 1, 0, 0);
      portraitCtx!.clearRect(
        0,
        0,
        portraitCanvas!.width,
        portraitCanvas!.height,
      );
      portraitCtx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      portraitCtx!.imageSmoothingEnabled = true;
      portraitCtx!.imageSmoothingQuality = "high";
      portraitCtx!.translate(ox + tx, oy + ty);
      portraitCtx!.scale(scale, scale);

      if (source === altImg) {
        portraitCtx!.drawImage(
          source,
          0,
          0,
          PORTRAIT_SRC_W,
          PORTRAIT_SRC_H,
          -dw * 0.5 + ALT_REG_X_RATIO * dw,
          -dh,
          dw,
          dh,
        );
      } else {
        portraitCtx!.drawImage(source, -dw * 0.5, -dh, dw, dh);
      }
    }

    function renderPortrait(nowSec: number) {
      if (!imagesReady || !coverImg || !altImg) return;

      // Reduced motion: static single-pass draw with zero ghosting and zero motion
      if (reducedMotion.matches) {
        blitPortraitSource(reducedRevealed ? altImg : restCanvas);
        hadMaskLastFrame = false;
        portraitDirty = false;
        return;
      }

      // Map active hero-space nodes + living hold portal into portrait-local space
      const { scale, tx, ty, ox, oy } = getPortraitTransform();
      const invScale = 1 / scale;
      let ballCount = 0;

      const pushBall = (
        hx: number,
        hy: number,
        r: number,
        weight: number,
        erosion: number,
        boost: number,
      ) => {
        if (weight <= 0.004 || r <= 0.5 || ballCount >= activeBalls.length) {
          return;
        }
        const lx = (hx - (ox + tx)) * invScale + dw * 0.5;
        const ly = (hy - (oy + ty)) * invScale + dh;
        const lr = r * invScale;
        if (lx + lr < 0 || lx - lr > dw || ly + lr < 0 || ly - lr > dh) {
          return;
        }
        const slot = activeBalls[ballCount++];
        slot.lx = lx;
        slot.ly = ly;
        slot.r = lr;
        slot.invR2 = 1 / (lr * lr);
        slot.weight = weight;
        slot.erosion = erosion;
        slot.boost = boost;
      };

      for (let i = 0; i < MAX_NODES; i++) {
        const n = nodes[i];
        if (!n.active) continue;
        pushBall(
          n.x,
          n.y,
          n.r,
          n.weight,
          n.erosion,
          n.kind === NODE_DROP ? 1.55 : 1.06,
        );
      }

      // Living hold portal: bold breathing core + 2 organic lobes + 3 detached satellite droplets
      if (holdEnergy > 0.004) {
        const wHold = Math.pow(holdEnergy, 0.85);
        const eHold = 0.65 + (1 - holdEnergy) * 0.7;
        const sizeMult = holdIsKeyboard ? 1.16 : 1;
        const coreR =
          (148 + Math.sin(nowSec * 2.6) * 10) * portraitScale * sizeMult;
        const wobbleX = Math.sin(nowSec * 2.1) * 6 * portraitScale;
        const wobbleY = Math.cos(nowSec * 1.7) * 6 * portraitScale;
        pushBall(holdX + wobbleX, holdY + wobbleY, coreR, wHold, eHold, 1.06);

        const orb1R =
          (70 + Math.sin(nowSec * 3.1) * 6) * portraitScale * sizeMult;
        const orb1X =
          holdX + Math.cos(nowSec * 1.45) * 64 * portraitScale * sizeMult;
        const orb1Y =
          holdY + Math.sin(nowSec * 1.85) * 58 * portraitScale * sizeMult;
        pushBall(orb1X, orb1Y, orb1R, wHold * 0.96, eHold, 1.08);

        const orb2R =
          (64 + Math.cos(nowSec * 2.7) * 6) * portraitScale * sizeMult;
        const orb2X =
          holdX + Math.cos(nowSec * 1.15 + 2.4) * 74 * portraitScale * sizeMult;
        const orb2Y =
          holdY + Math.sin(nowSec * 1.55 + 1.9) * 62 * portraitScale * sizeMult;
        pushBall(orb2X, orb2Y, orb2R, wHold * 0.92, eHold, 1.08);

        // 3 detached floating satellite splatter droplets orbiting around the hold portal
        for (let s = 0; s < 3; s++) {
          const ang = nowSec * (0.65 + s * 0.18) + s * 2.12 + 0.4;
          const dist =
            (104 + s * 16 + Math.sin(nowSec * 2.3 + s) * 10) *
            portraitScale *
            sizeMult;
          const satR = (26 + (s % 2) * 8) * portraitScale * sizeMult;
          pushBall(
            holdX + Math.cos(ang) * dist,
            holdY + Math.sin(ang * 1.15) * dist * 0.92,
            satR,
            wHold * 0.95,
            eHold,
            1.55,
          );
        }
      }

      // Fast idle path: zero trail energy -> skip offscreen mask & Porter-Duff passes
      if (ballCount === 0) {
        if (hadMaskLastFrame) {
          if (prevDirtyMaxX >= prevDirtyMinX) {
            for (let y = prevDirtyMinY; y <= prevDirtyMaxY; y++) {
              const rowOff = y * maskW;
              maskPixels32.fill(
                0,
                rowOff + prevDirtyMinX,
                rowOff + prevDirtyMaxX + 1,
              );
            }
            maskLowCtx!.putImageData(
              maskImgData,
              0,
              0,
              prevDirtyMinX,
              prevDirtyMinY,
              prevDirtyMaxX - prevDirtyMinX + 1,
              prevDirtyMaxY - prevDirtyMinY + 1,
            );
            prevDirtyMaxX = -1;
            prevDirtyMaxY = -1;
          }
          hadMaskLastFrame = false;
          portraitDirty = true;
        }
        if (portraitDirty) {
          blitPortraitSource(restCanvas);
          portraitDirty = false;
        }
        return;
      }

      // Compute dirty bounding box in maskLowCanvas coordinates
      const toMaskX = maskW / Math.max(1, dw);
      const toMaskY = maskH / Math.max(1, dh);
      const toLocalX = dw / maskW;
      const toLocalY = dh / maskH;

      let curMinX = maskW - 1;
      let curMinY = maskH - 1;
      let curMaxX = 0;
      let curMaxY = 0;

      for (let i = 0; i < ballCount; i++) {
        const b = activeBalls[i];
        const x0 = Math.max(0, Math.floor((b.lx - b.r) * toMaskX) - 1);
        const y0 = Math.max(0, Math.floor((b.ly - b.r) * toMaskY) - 1);
        const x1 = Math.min(maskW - 1, Math.ceil((b.lx + b.r) * toMaskX) + 1);
        const y1 = Math.min(maskH - 1, Math.ceil((b.ly + b.r) * toMaskY) + 1);
        if (x0 < curMinX) curMinX = x0;
        if (y0 < curMinY) curMinY = y0;
        if (x1 > curMaxX) curMaxX = x1;
        if (y1 > curMaxY) curMaxY = y1;
      }

      // Clear previous frame's dirty bbox so eroded edges vanish cleanly
      if (prevDirtyMaxX >= prevDirtyMinX) {
        for (let y = prevDirtyMinY; y <= prevDirtyMaxY; y++) {
          const rowOff = y * maskW;
          maskPixels32.fill(
            0,
            rowOff + prevDirtyMinX,
            rowOff + prevDirtyMaxX + 1,
          );
        }
      }

      const uploadMinX =
        prevDirtyMaxX >= prevDirtyMinX
          ? Math.min(prevDirtyMinX, curMinX)
          : curMinX;
      const uploadMinY =
        prevDirtyMaxX >= prevDirtyMinX
          ? Math.min(prevDirtyMinY, curMinY)
          : curMinY;
      const uploadMaxX =
        prevDirtyMaxX >= prevDirtyMinX
          ? Math.max(prevDirtyMaxX, curMaxX)
          : curMaxX;
      const uploadMaxY =
        prevDirtyMaxX >= prevDirtyMinX
          ? Math.max(prevDirtyMaxY, curMaxY)
          : curMaxY;

      // Evaluate compact-support Wyvill metaballs + warped high-frequency fractal splatter threshold
      const lowEdge = MASK_THRESHOLD - MASK_AA;
      const invAaSpan = 1 / (MASK_AA * 2);
      const driftX = nowSec * 6.4;
      const driftY = -nowSec * 4.6;
      let anyVisiblePixel = false;

      for (let my = curMinY; my <= curMaxY; my++) {
        const ly = (my + 0.5) * toLocalY;
        const ny = my * 1.75 + driftY;
        const rowOff = my * maskW;

        for (let mx = curMinX; mx <= curMaxX; mx++) {
          const lx = (mx + 0.5) * toLocalX;
          let pot = 0;
          let erosionNum = 0;

          for (let i = 0; i < ballCount; i++) {
            const b = activeBalls[i];
            const ddx = lx - b.lx;
            const ddy = ly - b.ly;
            const d2 = ddx * ddx + ddy * ddy;
            const q = 1 - d2 * b.invR2;
            if (q > 0) {
              const p = b.weight * b.boost * q * q * q;
              pot += p;
              erosionNum += p * b.erosion;
            }
          }

          if (pot <= 0.14) {
            maskPixels32[rowOff + mx] = 0;
            continue;
          }

          const erosion = erosionNum / pot;
          const decayFrac = clamp((erosion - 0.65) / 0.7, 0, 1);
          const nx = mx * 1.75 + driftX;
          const warp = sampleLUTBilinear(
            maskNoiseLUT,
            256,
            255,
            nx * 0.55 + 31,
            ny * 0.55 + 67,
          );
          const nVal = sampleLUTBilinear(
            maskNoiseLUT,
            256,
            255,
            nx + (warp - 0.5) * 14,
            ny - (warp - 0.5) * 14,
          );
          // Organic inside-out erosion fractures decaying blobs into ragged ink islands
          const field =
            pot - nVal * (0.34 + 0.64 * decayFrac) + 0.18 * (1 - decayFrac);

          if (field <= lowEdge) {
            maskPixels32[rowOff + mx] = 0;
            continue;
          }

          let alpha: number;
          if (field >= MASK_THRESHOLD + MASK_AA) {
            alpha = 255;
          } else {
            const t = (field - lowEdge) * invAaSpan;
            alpha = (t * t * (3 - 2 * t) * 255 + 0.5) | 0;
          }

          if (alpha > 0) {
            anyVisiblePixel = true;
            maskPixels32[rowOff + mx] = packRGBA32(
              255,
              255,
              255,
              alpha,
              littleEndian,
            );
          } else {
            maskPixels32[rowOff + mx] = 0;
          }
        }
      }

      maskLowCtx!.putImageData(
        maskImgData,
        0,
        0,
        uploadMinX,
        uploadMinY,
        uploadMaxX - uploadMinX + 1,
        uploadMaxY - uploadMinY + 1,
      );
      prevDirtyMinX = curMinX;
      prevDirtyMinY = curMinY;
      prevDirtyMaxX = curMaxX;
      prevDirtyMaxY = curMaxY;

      if (!anyVisiblePixel) {
        hadMaskLastFrame = true;
        blitPortraitSource(restCanvas);
        portraitDirty = false;
        return;
      }

      hadMaskLastFrame = true;

      // Upscale low-res liquid mask cleanly to portrait resolution
      maskCtx!.globalCompositeOperation = "copy";
      maskCtx!.imageSmoothingEnabled = true;
      maskCtx!.imageSmoothingQuality = "high";
      maskCtx!.drawImage(maskLowCanvas, 0, 0, pw, ph);

      // Zero-ghosting Porter-Duff dual-portrait compositing:
      // 1) baseCanvas = cover-ray * (1 - M) via destination-out
      baseCtx!.globalCompositeOperation = "copy";
      baseCtx!.drawImage(restCanvas, 0, 0);
      baseCtx!.globalCompositeOperation = "destination-out";
      baseCtx!.drawImage(maskCanvas, 0, 0);

      // 2) altCanvas = eye-registered ray-portrait (cropped bottom fade) * M via destination-in
      altCtx!.globalCompositeOperation = "source-over";
      altCtx!.clearRect(0, 0, pw, ph);
      altCtx!.imageSmoothingEnabled = true;
      altCtx!.imageSmoothingQuality = "high";
      altCtx!.drawImage(
        altImg,
        0,
        0,
        PORTRAIT_SRC_W,
        PORTRAIT_SRC_H,
        ALT_REG_X_RATIO * pw,
        0,
        pw,
        ph,
      );
      altCtx!.globalCompositeOperation = "destination-in";
      altCtx!.drawImage(maskCanvas, 0, 0);

      // 3) compCanvas = base*(1 - M) + alt*M via "lighter" (zero 25% seam bleed)
      compCtx!.globalCompositeOperation = "copy";
      compCtx!.drawImage(baseCanvas, 0, 0);
      compCtx!.globalCompositeOperation = "lighter";
      compCtx!.drawImage(altCanvas, 0, 0);
      compCtx!.globalCompositeOperation = "source-over";

      blitPortraitSource(compCanvas);
      portraitDirty = false;
    }

    function advanceKeyboardStroke(now: number) {
      if (!kbStrokeActive) return;
      const elapsed = now - kbStrokeStart;
      const u = clamp(elapsed / KB_STROKE_MS, 0, 1);

      const sampleCurve = (tRaw: number) => {
        const s = tRaw * tRaw * (3 - 2 * tRaw);
        const fx = 0.43 + Math.sin(s * Math.PI * 2) * 0.13 + (s - 0.5) * 0.04;
        const fy = 0.27 + s * 0.21 - Math.sin(s * Math.PI) * 0.03;
        return { x: dx + dw * fx, y: dy + dh * fy };
      };

      const stepU = 0.065;
      let cursorU = kbLastEmitU < 0 ? 0 : kbLastEmitU + stepU;
      while (cursorU <= u + 1e-4) {
        const clampedU = Math.min(cursorU, 1);
        const pt = sampleCurve(clampedU);
        const prevPt = sampleCurve(Math.max(0, clampedU - 0.03));
        const vx = (pt.x - prevPt.x) * 14;
        const vy = (pt.y - prevPt.y) * 14;
        const r = (124 + Math.sin(clampedU * Math.PI) * 32) * portraitScale;
        emitNode(
          NODE_TRAIL,
          pt.x,
          pt.y,
          r,
          vx * 0.18,
          vy * 0.18,
          95,
          440,
          1050,
        );

        if (
          clampedU > 0.22 &&
          clampedU < 0.82 &&
          Math.abs(clampedU - 0.5) < 0.22
        ) {
          const len = Math.hypot(vx, vy) || 1;
          spawnSplatterDrops(pt.x, pt.y, vx / len, vy / len, 540);
        }

        holdTargetX = pt.x;
        holdTargetY = pt.y;
        kbLastEmitU = clampedU;
        if (clampedU >= 1) break;
        cursorU += stepU;
      }

      if (u >= 1) {
        kbStrokeActive = false;
        holdTargetX = dx + dw * 0.44;
        holdTargetY = dy + dh * 0.39;
      }
    }

    function stepSimulation(now: number) {
      const dtMs = lastNow ? clamp(now - lastNow, 1, 50) : 16.667;
      const dtSec = dtMs / 1000;
      lastNow = now;

      bgTime += dtSec * 0.045;

      // Advance keyboard S-curve choreography if active
      if (kbStrokeActive) {
        advanceKeyboardStroke(now);
      }

      // Advance ring-buffer trail & droplet nodes
      const drag = Math.exp(-4 * dtSec);
      let anyNodeActive = false;

      for (let i = 0; i < MAX_NODES; i++) {
        const n = nodes[i];
        if (!n.active) continue;
        n.ageMs += dtMs;
        if (n.ageMs >= n.lifeMs) {
          n.active = false;
          n.weight = 0;
          continue;
        }
        anyNodeActive = true;

        if (n.ageMs <= n.swellMs) {
          const u = clamp(n.ageMs / n.swellMs, 0, 1);
          const ease = 1 - Math.pow(1 - u, 3);
          n.r = n.targetR * (0.25 + 0.75 * ease);
          n.weight = ease;
          n.erosion = 0.65;
        } else if (n.ageMs <= n.holdMs) {
          const u = clamp(
            (n.ageMs - n.swellMs) / Math.max(1, n.holdMs - n.swellMs),
            0,
            1,
          );
          n.r = n.targetR;
          n.weight = 1;
          n.erosion = 0.65 + 0.15 * u;
        } else {
          const u = clamp(
            (n.ageMs - n.holdMs) / Math.max(1, n.lifeMs - n.holdMs),
            0,
            1,
          );
          n.r = n.targetR * (1 - 0.16 * u);
          n.weight = Math.pow(1 - u, 1.15);
          n.erosion = 0.78 + 0.57 * u;
        }

        n.vx *= drag;
        n.vy *= drag;
        n.x += n.vx * dtSec;
        n.y += n.vy * dtSec;
      }

      // Advance living hold portal
      if (holdActive) {
        const follow = 1 - Math.exp(-16 * dtSec);
        holdX += (holdTargetX - holdX) * follow;
        holdY += (holdTargetY - holdY) * follow;
        holdEnergy = Math.min(1, holdEnergy + dtSec / 0.14);
      } else if (holdEnergy > 0) {
        // Organic inside-out erosion over ~1.10s so 450ms fractures cleanly into ink islands
        holdEnergy = Math.max(0, holdEnergy - dtSec / 1.1);
        if (holdEnergy === 0) {
          holdIsKeyboard = false;
        }
      }

      // Advance damped pointer parallax (λ = 2.5 s^-1)
      if (!isMobile) {
        const pEase = 1 - Math.exp(-2.5 * dtSec);
        const prevPx = px;
        const prevPy = py;
        px += (targetPx - px) * pEase;
        py += (targetPy - py) * pEase;
        if (Math.abs(targetPx - px) < 0.02) px = targetPx;
        if (Math.abs(targetPy - py) < 0.02) py = targetPy;
        if (Math.abs(px - prevPx) > 0.005 || Math.abs(py - prevPy) > 0.005) {
          portraitDirty = true;
        }
      }

      syncAriaPressed(keyboardActive || holdActive || anyNodeActive);

      renderBackground();
      renderPortrait(now / 1000);
    }

    function tick(now: number) {
      frame = 0;
      if (!inView || !docVisible || reducedMotion.matches) {
        lastNow = 0;
        return;
      }
      stepSimulation(now);
      frame = requestAnimationFrame(tick);
    }

    function ensureLoop() {
      if (reducedMotion.matches || !inView || !docVisible) return;
      if (!frame) {
        lastNow = 0;
        frame = requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      lastNow = 0;
    }

    function updateParallaxTarget(e: PointerEvent, box: DOMRect) {
      if (e.pointerType !== "mouse" || reducedMotion.matches || isMobile) {
        targetPx = 0;
        targetPy = 0;
        return;
      }
      const nx = clamp(
        ((e.clientX - box.left) / Math.max(1, box.width)) * 2 - 1,
        -1,
        1,
      );
      const ny = clamp(
        ((e.clientY - box.top) / Math.max(1, box.height)) * 2 - 1,
        -1,
        1,
      );
      targetPx = nx * 8;
      targetPy = ny * 5;
    }

    function handleStrokePoint(
      hx: number,
      hy: number,
      now: number,
      forceEmit: boolean,
    ) {
      if (!hasLastEmit) {
        lastEmitX = hx;
        lastEmitY = hy;
        lastEmitNow = now;
        hasLastEmit = true;
        smoothedSpeed = 0;
        lastDropDist = 0;
        if (forceEmit) {
          const r = 104 * portraitScale;
          emitNode(NODE_TRAIL, hx, hy, r, 0, 0, 95, 420, 1050);
        }
        return;
      }

      const ddx = hx - lastEmitX;
      const ddy = hy - lastEmitY;
      const dist = Math.hypot(ddx, ddy);
      if (!forceEmit && dist < 10) return;

      const dtSec = Math.max((now - lastEmitNow) / 1000, 0.008);
      const instSpeed = dist / dtSec;
      smoothedSpeed = smoothedSpeed * 0.45 + instSpeed * 0.55;

      const velX = ddx / dtSec;
      const velY = ddy / dtSec;
      const targetR =
        clamp(96 + smoothedSpeed * 0.065, 96, 172) * portraitScale;
      const momX = clamp(velX * 0.085, -95, 95);
      const momY = clamp(velY * 0.085, -95, 95);

      // Subdivide large jumps (>48px) so rapid sweeps form a continuous liquid ribbon
      if (dist > 48) {
        const midX = lastEmitX + ddx * 0.5;
        const midY = lastEmitY + ddy * 0.5;
        emitNode(
          NODE_TRAIL,
          midX,
          midY,
          targetR * 0.94,
          momX * 0.8,
          momY * 0.8,
          95,
          420,
          1050,
        );
      }

      emitNode(NODE_TRAIL, hx, hy, targetR, momX, momY, 95, 420, 1050);

      lastDropDist += dist;
      if (smoothedSpeed > 240 && dist > 1 && lastDropDist >= 22) {
        lastDropDist = 0;
        spawnSplatterDrops(hx, hy, ddx / dist, ddy / dist, smoothedSpeed);
      }

      lastEmitX = hx;
      lastEmitY = hy;
      lastEmitNow = now;
    }

    function onPointerEnter(e: PointerEvent) {
      if (e.pointerType !== "mouse" || reducedMotion.matches) return;
      const box = el!.getBoundingClientRect();
      const hx = e.clientX - box.left;
      const hy = e.clientY - box.top;
      updateParallaxTarget(e, box);

      hasLastEmit = false;
      handleStrokePoint(hx, hy, performance.now(), true);

      if (isInsidePortrait(hx, hy)) {
        keyboardActive = false;
        kbStrokeActive = false;
        holdIsKeyboard = false;
        holdActive = true;
        holdTargetX = hx;
        holdTargetY = hy;
        if (holdEnergy < 0.02) {
          holdX = hx;
          holdY = hy;
        }
      }
      ensureLoop();
    }

    function onPointerDown(e: PointerEvent) {
      const box = el!.getBoundingClientRect();
      const hx = e.clientX - box.left;
      const hy = e.clientY - box.top;

      if (reducedMotion.matches) {
        reducedRevealed = !reducedRevealed;
        syncAriaPressed(reducedRevealed);
        renderPortrait(performance.now() / 1000);
        return;
      }

      keyboardActive = false;
      kbStrokeActive = false;
      holdIsKeyboard = false;

      if (e.pointerType === "mouse") {
        updateParallaxTarget(e, box);
        hasLastEmit = false;
        handleStrokePoint(hx, hy, performance.now(), true);
        if (isInsidePortrait(hx, hy)) {
          holdActive = true;
          holdTargetX = hx;
          holdTargetY = hy;
          if (holdEnergy < 0.02) {
            holdX = hx;
            holdY = hy;
          }
          spawnSplatterDrops(hx, hy, 1, 0, 560);
        }
        ensureLoop();
        return;
      }

      // Touch / pen: organic blooming metaball splash cluster (1250ms bloom + erosion)
      targetPx = 0;
      targetPy = 0;
      holdActive = false;
      hasLastEmit = true;
      lastEmitX = hx;
      lastEmitY = hy;
      lastEmitNow = performance.now();
      smoothedSpeed = 0;
      lastDropDist = 0;
      spawnTouchBloom(hx, hy);
      ensureLoop();
    }

    function onPointerMove(e: PointerEvent) {
      if (reducedMotion.matches) return;
      const box = el!.getBoundingClientRect();
      const hx = e.clientX - box.left;
      const hy = e.clientY - box.top;
      const now = performance.now();

      if (e.pointerType === "mouse") {
        updateParallaxTarget(e, box);
        handleStrokePoint(hx, hy, now, false);

        const inside = isInsidePortrait(hx, hy);
        if (inside) {
          keyboardActive = false;
          kbStrokeActive = false;
          holdIsKeyboard = false;
          holdActive = true;
          holdTargetX = hx;
          holdTargetY = hy;
          if (holdEnergy < 0.02) {
            holdX = hx;
            holdY = hy;
          }
        } else if (!keyboardActive) {
          holdActive = false;
        }
        ensureLoop();
        return;
      }

      // Touch drag: paint live liquid trail without blocking vertical pan-y
      targetPx = 0;
      targetPy = 0;
      handleStrokePoint(hx, hy, now, false);
      ensureLoop();
    }

    function onPointerLeaveOrCancel(e: PointerEvent) {
      hasLastEmit = false;
      smoothedSpeed = 0;
      if (e.pointerType === "mouse") {
        targetPx = 0;
        targetPy = 0;
        if (!keyboardActive) {
          holdActive = false;
        }
      }
    }

    function onBlur() {
      hasLastEmit = false;
      targetPx = 0;
      targetPy = 0;

      if (reducedMotion.matches) {
        if (reducedRevealed) {
          reducedRevealed = false;
          syncAriaPressed(false);
          renderPortrait(performance.now() / 1000);
        }
        return;
      }

      if (keyboardActive) {
        keyboardActive = false;
        kbStrokeActive = false;
        holdActive = false;
        syncAriaPressed(false);
        ensureLoop();
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();

      if (reducedMotion.matches) {
        reducedRevealed = !reducedRevealed;
        syncAriaPressed(reducedRevealed);
        renderPortrait(performance.now() / 1000);
        return;
      }

      if (keyboardActive) {
        keyboardActive = false;
        kbStrokeActive = false;
        holdActive = false;
        syncAriaPressed(false);
        ensureLoop();
      } else {
        keyboardActive = true;
        kbStrokeActive = true;
        kbStrokeStart = performance.now();
        kbLastEmitU = -1;
        holdIsKeyboard = true;
        holdActive = true;
        holdX = dx + dw * 0.43;
        holdY = dy + dh * 0.3;
        holdTargetX = holdX;
        holdTargetY = holdY;
        syncAriaPressed(true);
        ensureLoop();
      }
    }

    const homeCanvas = section.closest<HTMLElement>(".home-canvas");

    function updateScroll() {
      if (homeCanvas) {
        homeCanvas.classList.toggle("hero-scrolled", window.scrollY > 36);
      }
      if (reducedMotion.matches) {
        heroP = 0;
        section!.style.setProperty("--hero-p", "0");
        return;
      }
      const rect = section!.getBoundingClientRect();
      const nextP = clamp(-rect.top / Math.max(1, rect.height), 0, 1);
      if (Math.abs(nextP - heroP) > 1e-4) {
        heroP = nextP;
        section!.style.setProperty("--hero-p", heroP.toFixed(4));
        portraitDirty = true;
        if (imagesReady && inView && !isMobile) {
          renderPortrait(performance.now() / 1000);
        }
      }
    }

    function onResize() {
      measureAndResize();
      updateScroll();
      renderBackground();
      if (imagesReady) {
        renderPortrait(performance.now() / 1000);
      }
    }

    function onVisibilityChange() {
      docVisible = !document.hidden;
      if (docVisible && inView && !reducedMotion.matches) {
        ensureLoop();
      } else {
        stopLoop();
      }
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        stopLoop();
        keyboardActive = false;
        kbStrokeActive = false;
        holdActive = false;
        holdEnergy = 0;
        holdIsKeyboard = false;
        px = 0;
        py = 0;
        targetPx = 0;
        targetPy = 0;
        heroP = 0;
        section!.style.setProperty("--hero-p", "0");
        for (let i = 0; i < MAX_NODES; i++) {
          nodes[i].active = false;
          nodes[i].weight = 0;
        }
        syncAriaPressed(reducedRevealed);
        renderBackground();
        if (imagesReady) {
          renderPortrait(performance.now() / 1000);
        }
      } else {
        reducedRevealed = false;
        syncAriaPressed(false);
        portraitDirty = true;
        updateScroll();
        ensureLoop();
      }
    }

    // Initial synchronous setup & Layer 1 static first paint
    el.setAttribute("aria-pressed", "false");
    measureAndResize();
    updateScroll();
    renderBackground();
    section.classList.add("hero-bg-ready");

    // Preload and decode both portraits before hiding SSR LCP image
    Promise.all([
      loadAndDecodeImage("/media/cover-ray.webp"),
      loadAndDecodeImage("/media/ray-portrait.webp"),
    ]).then(
      ([loadedCover, loadedAlt]) => {
        if (cancelled) return;
        coverImg = loadedCover;
        altImg = loadedAlt;
        imagesReady = true;
        bakeRestCanvas();
        portraitDirty = true;
        renderPortrait(performance.now() / 1000);
        section.classList.add("hero-canvas-ready");
        ensureLoop();
      },
      () => {
        // Keep SSR cover-ray.webp visible if image preload fails
      },
    );

    // Pause rAF cleanly when hero scrolls off-screen
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = entry ? entry.isIntersecting : true;
        if (inView && docVisible && !reducedMotion.matches) {
          ensureLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 },
    );
    io.observe(section);

    const ro = new ResizeObserver(() => {
      onResize();
    });
    ro.observe(section);

    const unsubscribeScroll = subscribeScroll(updateScroll);
    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointercancel", onPointerLeaveOrCancel);
    el.addEventListener("pointerleave", onPointerLeaveOrCancel);
    el.addEventListener("blur", onBlur);
    el.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibilityChange);
    addEventListener("resize", onResize, { passive: true });
    reducedMotion.addEventListener("change", onMotionChange);

    if (!reducedMotion.matches) {
      ensureLoop();
    }

    return () => {
      cancelled = true;
      stopLoop();
      io.disconnect();
      ro.disconnect();
      unsubscribeScroll();
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointercancel", onPointerLeaveOrCancel);
      el.removeEventListener("pointerleave", onPointerLeaveOrCancel);
      el.removeEventListener("blur", onBlur);
      el.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      removeEventListener("resize", onResize);
      reducedMotion.removeEventListener("change", onMotionChange);
      section.classList.remove("hero-canvas-ready", "hero-bg-ready");
      homeCanvas?.classList.remove("hero-scrolled");
    };
  }, []);

  return (
    <>
      <canvas ref={bgCanvasRef} className="hero-bg-canvas" aria-hidden="true" />
      <div
        ref={ref}
        className="hero-peek"
        tabIndex={0}
        role="button"
        aria-label="Reveal alternate portrait of Ray"
      >
        <canvas
          ref={portraitCanvasRef}
          className="hero-portrait-canvas"
          aria-hidden="true"
        />
      </div>
    </>
  );
}

export function DeckMotion() {
  useEffect(() => {
    const deck = document.querySelector<HTMLElement>(".candid-deck");
    if (!deck) return;

    const cards = Array.from(deck.querySelectorAll<HTMLElement>("figure"));
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    let curFan = reducedMotion.matches ? 1 : 0;
    let targetFan = curFan;
    let fanFrame = 0;
    let lastTime = 0;
    let activeCard: number | null = null;
    let leaveTimer = 0;
    let settleTimer = 0;

    function computeTargetFan() {
      if (reducedMotion.matches) return 1;
      const box = deck!.getBoundingClientRect();
      const startTop = window.innerHeight * 0.96;
      const endTop = (window.innerHeight - box.height) * 0.5;
      const raw = clamp(
        (startTop - box.top) / Math.max(1, startTop - endTop),
        0,
        1,
      );
      // easeOutCubic completing when deck reaches viewport center
      return 1 - Math.pow(1 - raw, 3);
    }

    function applyFan(value: number) {
      deck!.style.setProperty("--fan", value.toFixed(4));
    }

    function stepFan(now: number) {
      const dtSec = lastTime
        ? clamp((now - lastTime) / 1000, 0.001, 0.05)
        : 1 / 60;
      lastTime = now;

      const ease = 1 - Math.exp(-10 * dtSec);
      curFan += (targetFan - curFan) * ease;
      applyFan(curFan);

      if (Math.abs(targetFan - curFan) > 0.001) {
        fanFrame = requestAnimationFrame(stepFan);
      } else {
        curFan = targetFan;
        applyFan(curFan);
        fanFrame = 0;
        lastTime = 0;
      }
    }

    function syncFan() {
      if (reducedMotion.matches) {
        cancelAnimationFrame(fanFrame);
        fanFrame = 0;
        curFan = 1;
        targetFan = 1;
        applyFan(1);
        return;
      }
      targetFan = computeTargetFan();
      if (Math.abs(targetFan - curFan) > 0.001) {
        if (!fanFrame) {
          lastTime = 0;
          fanFrame = requestAnimationFrame(stepFan);
        }
      } else {
        curFan = targetFan;
        applyFan(curFan);
      }
    }

    function resetCards(animateBack: boolean) {
      activeCard = null;
      cards.forEach((card) => {
        delete card.dataset.active;
        card.style.setProperty("--lift-y", "0px");
        card.style.setProperty("--hover-scale", "1");
        card.style.setProperty("--spread-x", "0px");
        card.style.setProperty("--spread-rot", "0deg");
      });

      clearTimeout(settleTimer);
      settleTimer = 0;
      if (
        animateBack &&
        !reducedMotion.matches &&
        deck!.dataset.spread === "active"
      ) {
        deck!.dataset.spread = "settling";
        settleTimer = window.setTimeout(() => {
          settleTimer = 0;
          if (deck!.dataset.spread === "settling") {
            delete deck!.dataset.spread;
          }
        }, 550);
      } else {
        delete deck!.dataset.spread;
      }
    }

    function applySpread(index: number) {
      clearTimeout(leaveTimer);
      leaveTimer = 0;
      clearTimeout(settleTimer);
      settleTimer = 0;
      activeCard = index;

      const isMobile = window.innerWidth <= 700;
      const reduced = reducedMotion.matches;
      if (!reduced) {
        deck!.dataset.spread = "active";
      } else {
        delete deck!.dataset.spread;
      }

      cards.forEach((card, z) => {
        if (z === index) {
          card.dataset.active = "true";
          if (!reduced) {
            card.style.setProperty("--lift-y", isMobile ? "-18px" : "-30px");
            card.style.setProperty("--hover-scale", isMobile ? "1.05" : "1.07");
            card.style.setProperty("--spread-x", "0px");
            card.style.setProperty("--spread-rot", "0deg");
          }
        } else {
          delete card.dataset.active;
          if (!reduced) {
            const diff = z - index;
            const sign = Math.sign(diff);
            const dist = Math.abs(diff);
            const basePush =
              dist === 1 ? 34 : dist === 2 ? 22 : dist === 3 ? 14 : 8;
            const pushPx =
              sign * (isMobile ? Math.round(basePush * 0.4) : basePush);
            const rotDeg = sign * (isMobile ? 1.2 : 1.8);
            card.style.setProperty("--lift-y", "0px");
            card.style.setProperty("--hover-scale", "1");
            card.style.setProperty("--spread-x", `${pushPx}px`);
            card.style.setProperty("--spread-rot", `${rotDeg}deg`);
          }
        }
      });
    }

    function scheduleLeave(delayMs = 50) {
      clearTimeout(leaveTimer);
      if (delayMs <= 0) {
        leaveTimer = 0;
        resetCards(true);
        return;
      }
      leaveTimer = window.setTimeout(() => {
        leaveTimer = 0;
        resetCards(true);
      }, delayMs);
    }

    const cleanups: Array<() => void> = [];
    cards.forEach((card, index) => {
      const onEnter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        applySpread(index);
      };
      const onLeave = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        scheduleLeave(50);
      };
      const onPointerDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse") return;
        if (activeCard === index) {
          scheduleLeave(0);
        } else {
          applySpread(index);
        }
      };
      const onFocus = () => {
        applySpread(index);
      };
      const onBlur = () => {
        scheduleLeave(50);
      };

      card.addEventListener("pointerenter", onEnter);
      card.addEventListener("pointerleave", onLeave);
      card.addEventListener("pointerdown", onPointerDown);
      card.addEventListener("focus", onFocus);
      card.addEventListener("blur", onBlur);

      cleanups.push(() => {
        card.removeEventListener("pointerenter", onEnter);
        card.removeEventListener("pointerleave", onLeave);
        card.removeEventListener("pointerdown", onPointerDown);
        card.removeEventListener("focus", onFocus);
        card.removeEventListener("blur", onBlur);
      });
    });

    function onDeckLeave(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      scheduleLeave(50);
    }

    function onDocumentPointerDown(e: PointerEvent) {
      if (activeCard === null) return;
      if (!deck!.contains(e.target as Node | null)) {
        scheduleLeave(0);
      }
    }

    function onResize() {
      syncFan();
      if (activeCard !== null) {
        applySpread(activeCard);
      }
    }

    function onMotionChange() {
      if (reducedMotion.matches) {
        resetCards(false);
      }
      syncFan();
    }

    // Snap initial fan state without initial jump
    targetFan = computeTargetFan();
    curFan = targetFan;
    applyFan(curFan);

    const unsubscribeScroll = subscribeScroll(syncFan);
    deck.addEventListener("pointerleave", onDeckLeave);
    document.addEventListener("pointerdown", onDocumentPointerDown);
    addEventListener("resize", onResize, { passive: true });
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      unsubscribeScroll();
      cancelAnimationFrame(fanFrame);
      clearTimeout(leaveTimer);
      clearTimeout(settleTimer);
      deck.removeEventListener("pointerleave", onDeckLeave);
      document.removeEventListener("pointerdown", onDocumentPointerDown);
      removeEventListener("resize", onResize);
      reducedMotion.removeEventListener("change", onMotionChange);
      cleanups.forEach((fn) => fn());
      resetCards(false);
    };
  }, []);
  return null;
}
