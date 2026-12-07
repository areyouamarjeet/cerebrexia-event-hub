// Adapted from the user-supplied Cerebrum brain atlas.
const PERM = new Uint8Array(512);
const GRAD3 = new Float32Array([
  1,
  1,
  0,
  -1,
  1,
  0,
  1,
  -1,
  0,
  -1,
  -1,
  0,
  1,
  0,
  1,
  -1,
  0,
  1,
  1,
  0,
  -1,
  -1,
  0,
  -1,
  0,
  1,
  1,
  0,
  -1,
  1,
  0,
  1,
  -1,
  0,
  -1,
  -1
]);
(function initNoise() {
  const p = new Uint8Array(256);
  for (let i = 0;i < 256; i++)
    p[i] = i;
  let seed = 133742;
  for (let i = 255;i > 0; i--) {
    seed = seed * 1664525 + 1013904223 >>> 0;
    const j = seed % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0;i < 512; i++) {
    PERM[i] = p[i & 255];
  }
})();
const F3 = 1 / 3;
const G3 = 1 / 6;
export function simplex3(xin, yin, zin) {
  let n0 = 0;
  let n1 = 0;
  let n2 = 0;
  let n3 = 0;
  const s = (xin + yin + zin) * F3;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const k = Math.floor(zin + s);
  const t = (i + j + k) * G3;
  const X0 = i - t;
  const Y0 = j - t;
  const Z0 = k - t;
  const x0 = xin - X0;
  const y0 = yin - Y0;
  const z0 = zin - Z0;
  let i1, j1, k1;
  let i2, j2, k2;
  if (x0 >= y0) {
    if (y0 >= z0) {
      i1 = 1;
      j1 = 0;
      k1 = 0;
      i2 = 1;
      j2 = 1;
      k2 = 0;
    } else if (x0 >= z0) {
      i1 = 1;
      j1 = 0;
      k1 = 0;
      i2 = 1;
      j2 = 0;
      k2 = 1;
    } else {
      i1 = 0;
      j1 = 0;
      k1 = 1;
      i2 = 1;
      j2 = 0;
      k2 = 1;
    }
  } else {
    if (y0 < z0) {
      i1 = 0;
      j1 = 0;
      k1 = 1;
      i2 = 0;
      j2 = 1;
      k2 = 1;
    } else if (x0 < z0) {
      i1 = 0;
      j1 = 1;
      k1 = 0;
      i2 = 0;
      j2 = 1;
      k2 = 1;
    } else {
      i1 = 0;
      j1 = 1;
      k1 = 0;
      i2 = 1;
      j2 = 1;
      k2 = 0;
    }
  }
  const x1 = x0 - i1 + G3;
  const y1 = y0 - j1 + G3;
  const z1 = z0 - k1 + G3;
  const x2 = x0 - i2 + 2 * G3;
  const y2 = y0 - j2 + 2 * G3;
  const z2 = z0 - k2 + 2 * G3;
  const x3 = x0 - 1 + 3 * G3;
  const y3 = y0 - 1 + 3 * G3;
  const z3 = z0 - 1 + 3 * G3;
  const ii = i & 255;
  const jj = j & 255;
  const kk = k & 255;
  let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
  if (t0 > 0) {
    const gi0 = PERM[ii + PERM[jj + PERM[kk]]] % 12 * 3;
    t0 *= t0;
    n0 = t0 * t0 * (GRAD3[gi0] * x0 + GRAD3[gi0 + 1] * y0 + GRAD3[gi0 + 2] * z0);
  }
  let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
  if (t1 > 0) {
    const gi1 = PERM[ii + i1 + PERM[jj + j1 + PERM[kk + k1]]] % 12 * 3;
    t1 *= t1;
    n1 = t1 * t1 * (GRAD3[gi1] * x1 + GRAD3[gi1 + 1] * y1 + GRAD3[gi1 + 2] * z1);
  }
  let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
  if (t2 > 0) {
    const gi2 = PERM[ii + i2 + PERM[jj + j2 + PERM[kk + k2]]] % 12 * 3;
    t2 *= t2;
    n2 = t2 * t2 * (GRAD3[gi2] * x2 + GRAD3[gi2 + 1] * y2 + GRAD3[gi2 + 2] * z2);
  }
  let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
  if (t3 > 0) {
    const gi3 = PERM[ii + 1 + PERM[jj + 1 + PERM[kk + 1]]] % 12 * 3;
    t3 *= t3;
    n3 = t3 * t3 * (GRAD3[gi3] * x3 + GRAD3[gi3 + 1] * y3 + GRAD3[gi3 + 2] * z3);
  }
  return 32 * (n0 + n1 + n2 + n3);
}
export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
export function clamp(x, min, max) {
  return x < min ? min : x > max ? max : x;
}
export function distToSegment2D(py, pz, ay, az, by, bz) {
  const vy = by - ay;
  const vz = bz - az;
  const wy = py - ay;
  const wz = pz - az;
  const c1 = wy * vy + wz * vz;
  if (c1 <= 0)
    return Math.hypot(py - ay, pz - az);
  const c2 = vy * vy + vz * vz;
  if (c2 <= c1)
    return Math.hypot(py - by, pz - bz);
  const b = c1 / c2;
  return Math.hypot(py - (ay + b * vy), pz - (az + b * vz));
}
export function evaluateCorticalFolding(x, y, z, asymmetryOffset) {
  const ox = x + asymmetryOffset;
  const oy = y - asymmetryOffset * 0.4;
  const oz = z + asymmetryOffset * 0.25;
  const wx = simplex3(ox * 1.45 + 11.3, oy * 1.45 - 4.2, oz * 1.45 + 7.1) * 0.44 + simplex3(ox * 2.9 - 3.1, oy * 2.9 + 8.4, oz * 2.9 - 1.9) * 0.16;
  const wy = simplex3(ox * 1.45 - 7.8, oy * 1.45 + 15.1, oz * 1.45 - 3.4) * 0.44 + simplex3(ox * 2.9 + 6.2, oy * 2.9 - 2.7, oz * 2.9 + 9.5) * 0.16;
  const wz = simplex3(ox * 1.45 + 3.9, oy * 1.45 + 2.6, oz * 1.45 - 12.7) * 0.44 + simplex3(ox * 2.9 - 9.4, oy * 2.9 + 4.1, oz * 2.9 + 5.3) * 0.16;
  const temporalMask = smoothstep(0.12, -0.22, y) * smoothstep(-0.55, -0.1, z);
  const zScale = 1 - 0.34 * temporalMask;
  const yScale = 1 + 0.28 * temporalMask;
  const px = (ox + wx) * 2.85;
  const py = (oy * yScale + wy) * 2.85;
  const pz = (oz * zScale + wz) * 2.85;
  const n1 = simplex3(px, py, pz);
  const g1 = 1 - Math.exp(-Math.pow(Math.abs(n1) / 0.185, 1.38));
  const n2 = simplex3(px * 1.12 + 19.4, py * 1.12 - 13.7, pz * 1.12 + 5.8);
  const gate2 = smoothstep(-0.18, 0.32, simplex3(ox * 1.9 - 5.1, oy * 1.9 + 3.3, oz * 1.9));
  const trench2 = Math.exp(-Math.pow(Math.abs(n2) / 0.155, 1.45)) * gate2;
  const g2 = 1 - trench2 * 0.88;
  const n3 = simplex3(px * 1.95 - 8.2, py * 1.95 + 21.6, pz * 1.95 - 14.3);
  const gate3 = smoothstep(0.05, 0.48, simplex3(ox * 3.1 + 2.4, oy * 3.1 - 7.7, oz * 3.1 + 4.2));
  const trench3 = Math.exp(-Math.pow(Math.abs(n3) / 0.13, 1.5)) * gate3;
  const g3 = 1 - trench3 * 0.48;
  const combined = g1 * g2 * g3;
  const crownMicro = simplex3(ox * 5.5, oy * 5.5, oz * 5.5) * 0.035;
  const height = clamp(combined + crownMicro * combined, 0, 1);
  const sulcus = clamp(Math.pow(combined, 1.15), 0, 1);
  return { height, sulcus };
}
