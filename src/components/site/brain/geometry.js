// Adapted from the user-supplied Cerebrum brain atlas.
import * as THREE from "three";
import { GYRUS_MEMORIES } from "./gyrusMemories";
import {
  clamp,
  distToSegment2D,
  evaluateCorticalFolding,
  simplex3,
  smoothstep
} from "./noise";
import {
  createAxonImpulseMaterial,
  createGyrusMemoryMaterial,
  createMyelinMaterial,
  createNeuralBrainMaterial,
  createNeuronSomaMaterial
} from "./materials";
const TARGET_CARD_AREA = 0.069;
const DEFAULT_ASPECT = 1.52;
function createIndexedIcosphereArrays(detail) {
  const t = (1 + Math.sqrt(5)) / 2;
  const baseVerts = [
    -1,
    t,
    0,
    1,
    t,
    0,
    -1,
    -t,
    0,
    1,
    -t,
    0,
    0,
    -1,
    t,
    0,
    1,
    t,
    0,
    -1,
    -t,
    0,
    1,
    -t,
    t,
    0,
    -1,
    t,
    0,
    1,
    -t,
    0,
    -1,
    -t,
    0,
    1
  ];
  for (let i = 0;i < baseVerts.length; i += 3) {
    const inv = 1 / Math.hypot(baseVerts[i], baseVerts[i + 1], baseVerts[i + 2]);
    baseVerts[i] *= inv;
    baseVerts[i + 1] *= inv;
    baseVerts[i + 2] *= inv;
  }
  let faces = new Uint32Array([
    0,
    11,
    5,
    0,
    5,
    1,
    0,
    1,
    7,
    0,
    7,
    10,
    0,
    10,
    11,
    1,
    5,
    9,
    5,
    11,
    4,
    11,
    10,
    2,
    10,
    7,
    6,
    7,
    1,
    8,
    3,
    9,
    4,
    3,
    4,
    2,
    3,
    2,
    6,
    3,
    6,
    8,
    3,
    8,
    9,
    4,
    9,
    5,
    2,
    4,
    11,
    6,
    2,
    10,
    8,
    6,
    7,
    9,
    8,
    1
  ]);
  const totalVerts = 10 * Math.pow(4, detail) + 2;
  const positions = new Float32Array(totalVerts * 3);
  positions.set(baseVerts);
  let vertCount = 12;
  for (let s = 0;s < detail; s++) {
    const nextFaces = new Uint32Array(faces.length * 4);
    const midpointCache = new Map;
    const stride = vertCount + 1;
    const getMidpoint = (a, b) => {
      const lo = a < b ? a : b;
      const hi = a < b ? b : a;
      const key = lo * stride + hi;
      const cached = midpointCache.get(key);
      if (cached !== undefined)
        return cached;
      const idx = vertCount++;
      const a3 = a * 3;
      const b3 = b * 3;
      const mx = positions[a3] + positions[b3];
      const my = positions[a3 + 1] + positions[b3 + 1];
      const mz = positions[a3 + 2] + positions[b3 + 2];
      const inv = 1 / Math.hypot(mx, my, mz);
      const i3 = idx * 3;
      positions[i3] = mx * inv;
      positions[i3 + 1] = my * inv;
      positions[i3 + 2] = mz * inv;
      midpointCache.set(key, idx);
      return idx;
    };
    let out = 0;
    for (let i = 0;i < faces.length; i += 3) {
      const v0 = faces[i];
      const v1 = faces[i + 1];
      const v2 = faces[i + 2];
      const m01 = getMidpoint(v0, v1);
      const m12 = getMidpoint(v1, v2);
      const m20 = getMidpoint(v2, v0);
      nextFaces[out++] = v0;
      nextFaces[out++] = m01;
      nextFaces[out++] = m20;
      nextFaces[out++] = v1;
      nextFaces[out++] = m12;
      nextFaces[out++] = m01;
      nextFaces[out++] = v2;
      nextFaces[out++] = m20;
      nextFaces[out++] = m12;
      nextFaces[out++] = m01;
      nextFaces[out++] = m12;
      nextFaces[out++] = m20;
    }
    faces = nextFaces;
  }
  return { positions, indices: faces };
}
function mapUnitSphereToHemisphereEnvelope(ux, uy, uz, side, out) {
  const lat = ux * side;
  const medialFlatness = smoothstep(0.05, -0.35, lat);
  const rimWrap = smoothstep(-0.36, 0.14, lat);
  const outerBulge = Math.pow(clamp((lat + 0.16) / 1.16, 0, 1), 0.76);
  const frontalTaper = 1 - 0.19 * Math.pow(smoothstep(0.18, 1, uz), 1.45);
  const occipitalTaper = 1 - 0.28 * Math.pow(smoothstep(0.22, 1, -uz), 1.55);
  const parietalBroadening = 1 + 0.11 * Math.exp(-Math.pow((uz + 0.16) / 0.44, 2));
  const superiorTaper = 1 - 0.18 * Math.pow(smoothstep(0.25, 1, uy), 1.6);
  const maxLateralWidth = 0.87 * frontalTaper * occipitalTaper * parietalBroadening * superiorTaper;
  const callosalZone = medialFlatness * Math.exp(-Math.pow((uy + 0.08) / 0.34, 2) - Math.pow((uz - 0.02) / 0.52, 2));
  const fissureGap = 0.024 + callosalZone * 0.085;
  const hx = fissureGap + rimWrap * 0.07 + outerBulge * (maxLateralWidth - 0.07);
  let hz = uz * 1.15;
  hz -= 0.05 * smoothstep(0.4, 1, -uz) * (1 - Math.abs(uy + 0.15));
  let hy = uy >= 0 ? Math.pow(uy, 0.86) * 0.86 : -Math.pow(-uy, 0.88) * 0.52;
  if (uy > 0) {
    const frontalSlope = 1 - 0.14 * Math.pow(smoothstep(0.2, 1, uz), 1.5);
    const occipitalSlope = 1 - 0.22 * Math.pow(smoothstep(0.35, 1, -uz), 1.6);
    hy *= frontalSlope * occipitalSlope;
  }
  const lateralExposure = smoothstep(-0.05, 0.42, lat);
  const temporalAP = smoothstep(-0.56, -0.18, uz) * (1 - smoothstep(0.22, 0.46, uz));
  const temporalInferior = smoothstep(0.14, -0.35, uy);
  const temporalBulge = lateralExposure * temporalAP * temporalInferior;
  hy -= temporalBulge * 0.17;
  const temporalLateralFlare = temporalBulge * 0.085;
  const orbitalMask = smoothstep(0.26, 0.52, uz) * smoothstep(0.05, -0.35, uy);
  const orbitalFloor = -0.25 + 0.19 * smoothstep(0.28, 0.98, uz);
  hy = THREE.MathUtils.lerp(hy, Math.max(hy, orbitalFloor), orbitalMask * 0.88);
  const tentorialMask = smoothstep(-0.2, -0.58, uz) * smoothstep(0.08, -0.32, uy);
  const tentorialCeiling = -0.21 + 0.17 * smoothstep(-0.3, -1, uz);
  hy = THREE.MathUtils.lerp(hy, Math.max(hy, tentorialCeiling), tentorialMask * 0.92);
  hy += 0.12;
  const dSylvian = distToSegment2D(hy, hz, -0.13, 0.36, 0.15, -0.28);
  const sylvianDepth = Math.exp(-Math.pow(dSylvian / 0.058, 1.75)) * smoothstep(0.12, 0.48, lat);
  const dCentral = distToSegment2D(hy, hz, 0.9, -0.11, 0.14, 0.15);
  const centralDepth = Math.exp(-Math.pow(dCentral / 0.044, 1.8)) * smoothstep(-0.08, 0.28, lat);
  out.set((hx + temporalLateralFlare) * side, hy, hz);
  return {
    lateralness: clamp((lat + 1) * 0.5, 0, 1),
    sylvianDepth,
    centralDepth,
    medialFlatness
  };
}
function sampleCorticalAnchorPoints(rx, ry, rz, side) {
  const len = Math.hypot(rx, ry, rz) || 1;
  const ux = rx * side / len;
  const uy = ry / len;
  const uz = rz / len;
  const seed = side === 1 ? 0 : 4.73;
  const envelopePt = new THREE.Vector3;
  const env = mapUnitSphereToHemisphereEnvelope(ux, uy, uz, side, envelopePt);
  const folding = evaluateCorticalFolding(envelopePt.x, envelopePt.y, envelopePt.z, seed);
  const normal = envelopePt.clone().sub(_brainCenter);
  normal.x *= 1.25;
  normal.normalize();
  const landmarkCleft = Math.max(env.sylvianDepth * 0.96, env.centralDepth * 0.82);
  const combinedHeight = folding.height * (1 - landmarkCleft);
  const amplitude = THREE.MathUtils.lerp(0.072, 0.022, env.medialFlatness);
  const disp = (combinedHeight - 0.68) * amplitude - env.sylvianDepth * 0.024;
  const surfacePoint = envelopePt.clone().addScaledVector(normal, disp);
  const maxCrownDisp = 0.32 * amplitude;
  const crownPoint = envelopePt.clone().addScaledVector(normal, maxCrownDisp);
  return { surfacePoint, crownPoint, normal };
}
function buildCerebralHemisphereGeometry(template, side, asymmetrySeed) {
  const vertCount = template.positions.length / 3;
  const basePos = new Float32Array(vertCount * 3);
  const anatomyAttr = new Float32Array(vertCount * 3);
  const sulcusAttr = new Float32Array(vertCount);
  const dispAmounts = new Float32Array(vertCount);
  const tmpVec = new THREE.Vector3;
  for (let i = 0;i < vertCount; i++) {
    const i3 = i * 3;
    const ux = template.positions[i3];
    const uy = template.positions[i3 + 1];
    const uz = template.positions[i3 + 2];
    const env = mapUnitSphereToHemisphereEnvelope(ux, uy, uz, side, tmpVec);
    basePos[i3] = tmpVec.x;
    basePos[i3 + 1] = tmpVec.y;
    basePos[i3 + 2] = tmpVec.z;
    anatomyAttr[i3] = tmpVec.x;
    anatomyAttr[i3 + 1] = tmpVec.y;
    anatomyAttr[i3 + 2] = tmpVec.z;
    const folding = evaluateCorticalFolding(tmpVec.x, tmpVec.y, tmpVec.z, asymmetrySeed);
    const landmarkCleft = Math.max(env.sylvianDepth * 0.96, env.centralDepth * 0.82);
    const combinedHeight = folding.height * (1 - landmarkCleft);
    const combinedSulcus = folding.sulcus * (1 - landmarkCleft * 0.95);
    const amplitude = THREE.MathUtils.lerp(0.072, 0.022, env.medialFlatness);
    dispAmounts[i] = (combinedHeight - 0.68) * amplitude - env.sylvianDepth * 0.024;
    sulcusAttr[i] = clamp(combinedSulcus, 0, 1);
  }
  const geometry = new THREE.BufferGeometry;
  geometry.setAttribute("position", new THREE.BufferAttribute(basePos, 3));
  geometry.setIndex(new THREE.BufferAttribute(template.indices.slice(), 1));
  geometry.computeVertexNormals();
  const envelopeNormals = geometry.attributes.normal.array;
  for (let i = 0;i < vertCount; i++) {
    const i3 = i * 3;
    const d = dispAmounts[i];
    basePos[i3] += envelopeNormals[i3] * d;
    basePos[i3 + 1] += envelopeNormals[i3 + 1] * d;
    basePos[i3 + 2] += envelopeNormals[i3 + 2] * d;
    if (side === 1 && basePos[i3] < 0.011)
      basePos[i3] = 0.011;
    if (side === -1 && basePos[i3] > -0.011)
      basePos[i3] = -0.011;
  }
  geometry.setAttribute("aSulcus", new THREE.BufferAttribute(sulcusAttr, 1));
  geometry.setAttribute("aAnatomyPos", new THREE.BufferAttribute(anatomyAttr, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
function buildPosteriorNeuralLobeGeometry(template, side, seedOffset) {
  const vertCount = template.positions.length / 3;
  const pos = new Float32Array(vertCount * 3);
  const anatomyAttr = new Float32Array(vertCount * 3);
  const sulcusAttr = new Float32Array(vertCount);
  const disp = new Float32Array(vertCount);
  for (let i = 0;i < vertCount; i++) {
    const i3 = i * 3;
    const ux = template.positions[i3];
    const uy = template.positions[i3 + 1];
    const uz = template.positions[i3 + 2];
    const lat = ux * side;
    let x = (0.3 + lat * 0.27) * side;
    if (side === 1 && x < 0.05)
      x = 0.05;
    if (side === -1 && x > -0.05)
      x = -0.05;
    let y = -0.39 + uy * 0.24;
    let z = -0.57 + uz * 0.3;
    if (uy > 0) {
      y -= 0.05 * smoothstep(0.1, 1, Math.abs(lat));
    }
    const anteriorIndent = smoothstep(0.15, 0.95, uz) * smoothstep(0.45, -0.3, lat);
    z -= anteriorIndent * 0.1;
    pos[i3] = x;
    pos[i3 + 1] = y;
    pos[i3 + 2] = z;
    anatomyAttr[i3] = x;
    anatomyAttr[i3 + 1] = y;
    anatomyAttr[i3 + 2] = z;
    const warp = simplex3(x * 3.6 + seedOffset, y * 3.6, z * 3.6) * 0.02;
    const wave = 1 - Math.exp(-Math.pow(Math.abs(Math.sin((y + warp + z * 0.14) * 72)) / 0.35, 1.45));
    disp[i] = (wave - 0.55) * 0.02;
    sulcusAttr[i] = wave;
  }
  const geometry = new THREE.BufferGeometry;
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setIndex(new THREE.BufferAttribute(template.indices.slice(), 1));
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal.array;
  for (let i = 0;i < vertCount; i++) {
    const i3 = i * 3;
    const d = disp[i];
    pos[i3] += normals[i3] * d;
    pos[i3 + 1] += normals[i3 + 1] * d;
    pos[i3 + 2] += normals[i3 + 2] * d;
  }
  geometry.setAttribute("aSulcus", new THREE.BufferAttribute(sulcusAttr, 1));
  geometry.setAttribute("aAnatomyPos", new THREE.BufferAttribute(anatomyAttr, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
function buildCentralBridgeGeometry() {
  const uSegs = 48;
  const vSegs = 28;
  const vertCount = (uSegs + 1) * (vSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const anatomyAttr = new Float32Array(vertCount * 3);
  const sulcusAttr = new Float32Array(vertCount);
  const indices = [];
  for (let iu = 0;iu <= uSegs; iu++) {
    const u = iu / uSegs;
    const theta = (1 - u) * Math.PI * 0.92 + 0.12;
    const cz = Math.cos(theta) * 0.44 + 0.03;
    const cy = Math.sin(theta) * 0.22;
    const endCap = smoothstep(0, 0.05, u) * smoothstep(1, 0.95, u);
    const halfWidthX = (0.14 + 0.03 * Math.sin(u * Math.PI)) * (0.4 + 0.6 * endCap);
    const thicknessR = 0.055 * (0.2 + 0.8 * endCap);
    const ny = Math.sin(theta);
    const nz = Math.cos(theta);
    for (let iv = 0;iv <= vSegs; iv++) {
      const v = iv / vSegs * Math.PI * 2;
      const x = Math.sin(v) * halfWidthX;
      const radialOffset = Math.cos(v) * thicknessR;
      const y = cy + ny * radialOffset;
      const z = cz + nz * radialOffset;
      const idx = iu * (vSegs + 1) + iv;
      const i3 = idx * 3;
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      anatomyAttr[i3] = x;
      anatomyAttr[i3 + 1] = y;
      anatomyAttr[i3 + 2] = z;
      sulcusAttr[idx] = 0.72;
    }
  }
  for (let iu = 0;iu < uSegs; iu++) {
    for (let iv = 0;iv < vSegs; iv++) {
      const a = iu * (vSegs + 1) + iv;
      const b = a + (vSegs + 1);
      const c = b + 1;
      const d = a + 1;
      indices.push(a, b, d, b, c, d);
    }
  }
  const geometry = new THREE.BufferGeometry;
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSulcus", new THREE.BufferAttribute(sulcusAttr, 1));
  geometry.setAttribute("aAnatomyPos", new THREE.BufferAttribute(anatomyAttr, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
function createNormalizedCurvedCardGeometry() {
  const geo = new THREE.PlaneGeometry(1, 1, 14, 14);
  const pos = geo.attributes.position;
  for (let i = 0;i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const zCurve = -(x * x * 0.14 + y * y * 0.12);
    pos.setZ(i, zCurve);
  }
  geo.computeVertexNormals();
  return geo;
}
function createPlaceholderPhotoTexture() {
  const data = new Uint8Array([
    18,
    14,
    58,
    255,
    106,
    60,
    255,
    255,
    155,
    92,
    255,
    255,
    11,
    10,
    46,
    255
  ]);
  const tex = new THREE.DataTexture(data, 2, 2, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function buildFloatingGoldSparks(sparkGlowMap) {
  const count = 240;
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);
  const colors = new Float32Array(count * 3);
  const gold = new THREE.Color(15909198);
  const magenta = new THREE.Color(16722877);
  const cyan = new THREE.Color(1696767);
  let seed = 918273;
  const rand = () => {
    seed = seed * 1664525 + 1013904223 >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0;i < count; i++) {
    const nearBrain = i < count * 0.65;
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = nearBrain ? 1.12 + rand() * 0.55 : 1.7 + rand() * 1.9;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.05;
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.85;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 1.15;
    phases[i] = rand() * Math.PI * 2;
    sizes[i] = nearBrain ? 0.045 + rand() * 0.05 : 0.035 + rand() * 0.045;
    const pick = rand();
    const c = pick < 0.72 ? gold : pick < 0.88 ? cyan : magenta;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  const geometry = new THREE.BufferGeometry;
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const uTime = { value: 0 };
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime,
      uMap: { value: sparkGlowMap }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    vertexShader: `
      attribute float aPhase;
      attribute float aSize;
      uniform float uTime;
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vColor = color;
        vTwinkle = 0.45 + 0.55 * sin(uTime * 0.8 + aPhase * 2.0);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * (330.0 / max(0.5, -mvPosition.z)) * (0.75 + 0.35 * vTwinkle);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        if (tex.a < 0.02) discard;
        gl_FragColor = vec4(vColor * (0.85 + 0.6 * vTwinkle), tex.a * (0.42 + 0.48 * vTwinkle));
      }
    `
  });
  const points = new THREE.Points(geometry, material);
  return {
    points,
    uTime,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    }
  };
}
const _brainCenter = new THREE.Vector3(0, 0.12, 0);
const _upAxis = new THREE.Vector3(0, 1, 0);
export function buildNeuralMemoryBrainModel(sparkGlowMap, maxAnisotropy) {
  const rootGroup = new THREE.Group;
  const surfaceHandles = [];
  const memoryMeshes = [];
  const memoryNodes = [];
  const disposableGeometries = [];
  const disposableMaterials = [];
  const disposableTextures = [];
  const highResTemplate = createIndexedIcosphereArrays(5);
  const medResTemplate = createIndexedIcosphereArrays(4);
  const leftHemisphereGroup = new THREE.Group;
  const leftMat = createNeuralBrainMaterial("cortex");
  surfaceHandles.push(leftMat);
  disposableMaterials.push(leftMat.material);
  const leftGeo = buildCerebralHemisphereGeometry(highResTemplate, 1, 0);
  disposableGeometries.push(leftGeo);
  const leftMesh = new THREE.Mesh(leftGeo, leftMat.material);
  leftMesh.castShadow = true;
  leftMesh.receiveShadow = true;
  leftHemisphereGroup.add(leftMesh);
  rootGroup.add(leftHemisphereGroup);
  const rightHemisphereGroup = new THREE.Group;
  const rightMat = createNeuralBrainMaterial("cortex");
  surfaceHandles.push(rightMat);
  disposableMaterials.push(rightMat.material);
  const rightGeo = buildCerebralHemisphereGeometry(highResTemplate, -1, 4.73);
  disposableGeometries.push(rightGeo);
  const rightMesh = new THREE.Mesh(rightGeo, rightMat.material);
  rightMesh.castShadow = true;
  rightMesh.receiveShadow = true;
  rightHemisphereGroup.add(rightMesh);
  rootGroup.add(rightHemisphereGroup);
  const subMat = createNeuralBrainMaterial("substructure");
  surfaceHandles.push(subMat);
  disposableMaterials.push(subMat.material);
  const bridgeGeo = buildCentralBridgeGeometry();
  const leftPostGeo = buildPosteriorNeuralLobeGeometry(medResTemplate, 1, 1.2);
  const rightPostGeo = buildPosteriorNeuralLobeGeometry(medResTemplate, -1, 6.8);
  disposableGeometries.push(bridgeGeo, leftPostGeo, rightPostGeo);
  const bridgeMesh = new THREE.Mesh(bridgeGeo, subMat.material);
  const leftPostMesh = new THREE.Mesh(leftPostGeo, subMat.material);
  const rightPostMesh = new THREE.Mesh(rightPostGeo, subMat.material);
  rootGroup.add(bridgeMesh, leftPostMesh, rightPostMesh);
  const { material: axonMaterial, uTime: axonTimeUniform } = createAxonImpulseMaterial();
  const myelinMaterial = createMyelinMaterial();
  const somaMaterial = createNeuronSomaMaterial();
  disposableMaterials.push(axonMaterial, myelinMaterial, somaMaterial);
  const sharedCardGeo = createNormalizedCurvedCardGeometry();
  const sharedMyelinGeo = new THREE.CapsuleGeometry(0.0105, 0.03, 4, 8);
  const sharedSomaGeo = new THREE.IcosahedronGeometry(0.022, 2);
  disposableGeometries.push(sharedCardGeo, sharedMyelinGeo, sharedSomaGeo);
  const placeholderTex = createPlaceholderPhotoTexture();
  disposableTextures.push(placeholderTex);
  const textureLoader = new THREE.TextureLoader;
  textureLoader.setCrossOrigin("anonymous");
  const myelinMatrices = [];
  const somaMatrices = [];
  const dummyObj = new THREE.Object3D;
  const tangentVec = new THREE.Vector3;
  const quatHelper = new THREE.Quaternion;
  const attachPhaseAttribute = (geo, phase) => {
    const count = geo.attributes.position.count;
    const arr = new Float32Array(count);
    arr.fill(phase);
    geo.setAttribute("aPhase", new THREE.BufferAttribute(arr, 1));
  };
  const defaultBaseW = Math.sqrt(TARGET_CARD_AREA * DEFAULT_ASPECT);
  const defaultBaseH = Math.sqrt(TARGET_CARD_AREA / DEFAULT_ASPECT);
  for (let idx = 0;idx < GYRUS_MEMORIES.length; idx++) {
    const item = GYRUS_MEMORIES[idx];
    const parentHemi = item.side === 1 ? leftHemisphereGroup : rightHemisphereGroup;
    const phaseOffset = idx * 0.29 % 1;
    const { surfacePoint, crownPoint, normal: gyrusNormal } = sampleCorticalAnchorPoints(item.unitDir[0], item.unitDir[1], item.unitDir[2], item.side);
    const somaOrigin = new THREE.Vector3(0.14 * item.side, 0.04 + item.unitDir[1] * 0.14, item.unitDir[2] * 0.28);
    const midDirX = Math.max(0.26, item.unitDir[0] * 0.65);
    const midDirY = item.unitDir[1] * 0.55 - 0.1;
    const midDirZ = item.unitDir[2] * 0.72;
    const { surfacePoint: midSurfacePt, normal: midNormal } = sampleCorticalAnchorPoints(midDirX, midDirY, midDirZ, item.side);
    const wp1 = somaOrigin.clone().lerp(midSurfacePt, 0.48);
    const wp2 = midSurfacePt.clone().addScaledVector(midNormal, 0.008);
    const synapseAnchor = surfacePoint.clone().addScaledVector(gyrusNormal, 0.014);
    const axonCurve = new THREE.CatmullRomCurve3([somaOrigin, wp1, wp2, synapseAnchor]);
    const axonTubeGeo = new THREE.TubeGeometry(axonCurve, 34, 0.0056, 6, false);
    attachPhaseAttribute(axonTubeGeo, phaseOffset);
    disposableGeometries.push(axonTubeGeo);
    const axonMesh = new THREE.Mesh(axonTubeGeo, axonMaterial);
    parentHemi.add(axonMesh);
    dummyObj.position.copy(somaOrigin);
    dummyObj.quaternion.identity();
    dummyObj.scale.setScalar(0.9 + idx % 3 * 0.14);
    dummyObj.updateMatrix();
    somaMatrices.push(dummyObj.matrix.clone());
    const myelinSteps = [0.22, 0.4, 0.58, 0.76];
    for (let m = 0;m < myelinSteps.length; m++) {
      const u = myelinSteps[m];
      const pt = axonCurve.getPoint(u);
      axonCurve.getTangent(u, tangentVec).normalize();
      quatHelper.setFromUnitVectors(_upAxis, tangentVec);
      dummyObj.position.copy(pt);
      dummyObj.quaternion.copy(quatHelper);
      dummyObj.scale.set(1, 1, 1);
      dummyObj.updateMatrix();
      myelinMatrices.push(dummyObj.matrix.clone());
    }
    const haloMat = new THREE.SpriteMaterial({
      map: sparkGlowMap,
      color: new THREE.Color(16722877),
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    disposableMaterials.push(haloMat);
    const synapseHalo = new THREE.Sprite(haloMat);
    synapseHalo.position.copy(synapseAnchor);
    synapseHalo.scale.set(0.11, 0.11, 0.11);
    parentHemi.add(synapseHalo);
    const { material: cardMat, uniforms: cardUniforms } = createGyrusMemoryMaterial(placeholderTex, phaseOffset);
    disposableMaterials.push(cardMat);
    const cardPos = crownPoint.clone().addScaledVector(gyrusNormal, 0.046);
    const cardMesh = new THREE.Mesh(sharedCardGeo, cardMat);
    cardMesh.position.copy(cardPos);
    cardMesh.scale.set(defaultBaseW, defaultBaseH, 0.25);
    const lookTarget = cardPos.clone().add(gyrusNormal);
    cardMesh.up.set(0, 1, 0);
    cardMesh.lookAt(lookTarget);
    cardMesh.renderOrder = 2;
    cardMesh.visible = true;
    cardMesh.userData.memoryId = item.id;
    cardMesh.layers.enable(2);
    parentHemi.add(cardMesh);
    memoryMeshes.push(cardMesh);
    const nodeEntry = {
      item,
      cardMesh,
      parentGroup: parentHemi,
      synapseHalo,
      localAnchor: cardPos,
      localNormal: gyrusNormal.clone(),
      restQuaternion: cardMesh.quaternion.clone(),
      baseWidth: defaultBaseW,
      baseHeight: defaultBaseH,
      phaseOffset,
      currentActive: 0,
      uniforms: cardUniforms
    };
    memoryNodes.push(nodeEntry);
    const applyTexture = (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      tex.needsUpdate = true;
      disposableTextures.push(tex);
      cardUniforms.uPhoto.value = tex;
      const img = tex.image;
      if (img && img.width && img.height && img.height > 0) {
        const aspect = clamp(img.width / img.height, 0.56, 1.85);
        nodeEntry.baseWidth = Math.sqrt(TARGET_CARD_AREA * aspect);
        nodeEntry.baseHeight = Math.sqrt(TARGET_CARD_AREA / aspect);
        cardUniforms.uAspect.value = aspect;
      }
    };
    textureLoader.load(item.imageUrl, applyTexture, undefined, () => {
      if (item.fallbackUrl) {
        textureLoader.load(item.fallbackUrl, applyTexture);
      }
    });
  }
  if (myelinMatrices.length > 0) {
    const myelinInst = new THREE.InstancedMesh(sharedMyelinGeo, myelinMaterial, myelinMatrices.length);
    for (let i = 0;i < myelinMatrices.length; i++) {
      myelinInst.setMatrixAt(i, myelinMatrices[i]);
    }
    myelinInst.instanceMatrix.needsUpdate = true;
    myelinInst.computeBoundingSphere();
    rootGroup.add(myelinInst);
  }
  if (somaMatrices.length > 0) {
    const somaInst = new THREE.InstancedMesh(sharedSomaGeo, somaMaterial, somaMatrices.length);
    for (let i = 0;i < somaMatrices.length; i++) {
      somaInst.setMatrixAt(i, somaMatrices[i]);
    }
    somaInst.instanceMatrix.needsUpdate = true;
    somaInst.computeBoundingSphere();
    rootGroup.add(somaInst);
  }
  const sparks = buildFloatingGoldSparks(sparkGlowMap);
  rootGroup.add(sparks.points);
  return {
    rootGroup,
    surfaceHandles,
    memoryMeshes,
    memoryNodes,
    axonTimeUniform,
    sparksTimeUniform: sparks.uTime,
    dispose: () => {
      sparks.dispose();
      for (const g of disposableGeometries)
        g.dispose();
      for (const m of disposableMaterials)
        m.dispose();
      for (const t of disposableTextures)
        t.dispose();
    }
  };
}
