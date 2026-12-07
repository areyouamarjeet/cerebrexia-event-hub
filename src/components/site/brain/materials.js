// Adapted from the user-supplied Cerebrum brain atlas.
import * as THREE from "three";
export function createNeuralBrainMaterial(kind) {
  const crownHex = kind === "cortex" ? 8080383 : 6962431;
  const sulcusHex = kind === "cortex" ? 723502 : 460322;
  const uniforms = {
    uCrownColor: { value: new THREE.Color(crownHex) },
    uSulcusColor: { value: new THREE.Color(sulcusHex) },
    uTime: { value: 0 }
  };
  const material = new THREE.MeshPhysicalMaterial({
    color: 16777215,
    roughness: kind === "cortex" ? 0.34 : 0.42,
    metalness: 0.1,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    sheen: 0.45,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color(10181887),
    ior: 1.42,
    envMapIntensity: 0.88
  });
  material.customProgramCacheKey = () => `neural-brain-surface-${kind}-v3`;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCrownColor = uniforms.uCrownColor;
    shader.uniforms.uSulcusColor = uniforms.uSulcusColor;
    shader.uniforms.uTime = uniforms.uTime;
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>
        attribute float aSulcus;
        attribute vec3 aAnatomyPos;
        varying float vSulcus;
        varying vec3 vAnatomyPos;`).replace("#include <begin_vertex>", `#include <begin_vertex>
        vSulcus = aSulcus;
        vAnatomyPos = aAnatomyPos;`);
    shader.fragmentShader = shader.fragmentShader.replace("#include <common>", `#include <common>
        uniform vec3 uCrownColor;
        uniform vec3 uSulcusColor;
        uniform float uTime;
        varying float vSulcus;
        varying vec3 vAnatomyPos;

        float neuralGyroid(vec3 p) {
          return dot(sin(p), cos(p.yzx));
        }
        `).replace("#include <color_fragment>", `#include <color_fragment>
        vec3 ap = vAnatomyPos;
        float crownFactor = smoothstep(0.05, 0.88, vSulcus);

        // Smooth softly glowing Violet (#6A3CFF <-> #9B5CFF) brain folds over deep #0B0A2E sulci
        vec3 violetDeep = vec3(0.416, 0.235, 1.0);   // #6A3CFF
        vec3 violetBright = vec3(0.608, 0.361, 1.0); // #9B5CFF
        float softWave = clamp(0.5 + neuralGyroid(ap * 6.0) * 0.22, 0.0, 1.0);
        vec3 violetCrown = mix(violetDeep, violetBright, softWave);
        vec3 baseBrain = mix(uSulcusColor, mix(uCrownColor, violetCrown, 0.72), crownFactor);

        // Clean neural branch lines & golden myelin glints (zero biological blood/vein artifacts)
        vec3 vp1 = ap * 10.5 + vec3(sin(ap.y * 5.0), cos(ap.z * 5.0), sin(ap.x * 5.0)) * 0.5;
        float dendrite1 = exp(-pow(abs(neuralGyroid(vp1)) / 0.09, 1.65));
        vec3 myelinGold = vec3(0.949, 0.757, 0.306);
        float myelinSegs = step(0.38, sin((ap.x + ap.y + ap.z) * 44.0)) * dendrite1;
        baseBrain = mix(baseBrain, myelinGold, myelinSegs * 0.24);

        diffuseColor.rgb *= baseBrain;
        `).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        vec3 eAp = vAnatomyPos;
        float eCrown = smoothstep(0.05, 0.9, vSulcus);

        vec3 eVp1 = eAp * 10.5 + vec3(sin(eAp.y * 5.0), cos(eAp.z * 5.0), sin(eAp.x * 5.0)) * 0.5;
        float eBranch1 = exp(-pow(abs(neuralGyroid(eVp1)) / 0.095, 1.6));
        vec3 eVp2 = eAp * 20.0 + vec3(cos(eAp.z * 9.0), sin(eAp.x * 9.0), cos(eAp.y * 9.0)) * 0.42;
        float eBranch2 = exp(-pow(abs(neuralGyroid(eVp2)) / 0.078, 1.7));

        vec3 colVioletDark = vec3(0.416, 0.235, 1.0);   // #6A3CFF
        vec3 colVioletLight = vec3(0.608, 0.361, 1.0);  // #9B5CFF
        vec3 colElectricCyan = vec3(0.098, 0.890, 1.0); // #19E3FF
        vec3 colNeonMagenta = vec3(1.0, 0.169, 0.741);  // #FF2BBD
        vec3 colMyelinGold = vec3(0.949, 0.757, 0.306); // #F2C14E

        // Softly glowing violet neural folds & branches
        vec3 violetGlow = mix(colVioletDark, colVioletLight, eCrown) * (0.14 + 0.26 * eCrown + 0.40 * eBranch1);

        // Slow-moving Electric Cyan (#19E3FF) nerve impulses
        float waveCoord1 = (eAp.z * 3.1 + eAp.y * 2.0 - eAp.x * 1.4) - uTime * 0.50;
        float impulseWave1 = pow(max(0.0, sin(waveCoord1)), 14.0);
        float waveCoord2 = (-eAp.z * 2.6 + eAp.x * 2.7 + eAp.y * 1.5) - uTime * 0.40 + 1.7;
        float impulseWave2 = pow(max(0.0, sin(waveCoord2)), 16.0);

        float cyanSignal = (impulseWave1 * eBranch1 + impulseWave2 * eBranch2) * (0.35 + 0.65 * eCrown);
        vec3 cyanGlow = colElectricCyan * cyanSignal * 2.3;

        // Neon Magenta (#FF2BBD) synapse bursts
        float synapseNode = eBranch1 * eBranch2;
        float burstTrigger = pow(max(0.0, sin(waveCoord1 + waveCoord2)), 8.0);
        vec3 magentaBurst = colNeonMagenta * synapseNode * (0.5 + 2.6 * burstTrigger);

        // Gold (#F2C14E) micro-sparks along active pathways
        float sparkPattern = pow(max(0.0, neuralGyroid(eAp * 30.0 + uTime * 0.22) / 1.5), 10.0);
        vec3 goldSpark = colMyelinGold * sparkPattern * (0.35 + 1.3 * impulseWave1) * eCrown;

        totalEmissiveRadiance += violetGlow + cyanGlow + magentaBurst + goldSpark;
        `);
  };
  return { material, uniforms };
}
export function createAxonImpulseMaterial() {
  const uTime = { value: 0 };
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime },
    vertexShader: `
      attribute float aPhase;
      varying vec2 vUv;
      varying float vPhase;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vUv = uv;
        vPhase = aPhase;
        vNormalView = normalize(normalMatrix * normal);
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying float vPhase;
      varying vec3 vNormalView;
      varying vec3 vViewPos;

      void main() {
        vec3 violetBase = vec3(0.416, 0.235, 1.0);   // #6A3CFF
        vec3 violetRim = vec3(0.608, 0.361, 1.0);    // #9B5CFF
        vec3 electricCyan = vec3(0.098, 0.890, 1.0); // #19E3FF
        vec3 neonMagenta = vec3(1.0, 0.169, 0.741);  // #FF2BBD
        vec3 goldSpark = vec3(0.949, 0.757, 0.306);  // #F2C14E

        vec3 viewDir = normalize(vViewPos);
        float fresnel = pow(1.0 - abs(dot(viewDir, normalize(vNormalView))), 2.0);

        vec3 col = mix(violetBase * 0.45, violetRim * 0.95, fresnel);

        // Slow moving nerve impulse
        float head = fract(uTime * 0.13 + vPhase);
        float distBehind = head - vUv.x;
        if (distBehind < 0.0) distBehind += 1.0;

        float tailGlow = exp(-distBehind * 6.5) * step(distBehind, 0.65);
        float leadCore = exp(-pow((vUv.x - head) / 0.045, 2.0));
        float impulse = clamp(tailGlow * 0.85 + leadCore * 1.35, 0.0, 1.6);

        col += electricCyan * impulse * 1.85;
        col += vec3(0.75, 0.98, 1.0) * pow(leadCore, 2.0) * 1.05;
        col += goldSpark * pow(tailGlow, 3.0) * 0.45;

        float terminalZone = smoothstep(0.82, 1.0, vUv.x);
        float arrivalBurst = exp(-pow((head - 0.95) / 0.09, 2.0));
        col += neonMagenta * terminalZone * (0.35 + 2.5 * arrivalBurst);

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  return { material, uTime };
}
export function createMyelinMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(15909198),
    emissive: new THREE.Color(15909198),
    emissiveIntensity: 0.34,
    roughness: 0.28,
    metalness: 0.22,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12
  });
}
export function createNeuronSomaMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(10181887),
    emissive: new THREE.Color(6962431),
    emissiveIntensity: 0.85,
    roughness: 0.25,
    metalness: 0.05,
    clearcoat: 0.95
  });
}
export function createGyrusMemoryMaterial(photoTexture, phaseOffset) {
  const uniforms = {
    uPhoto: { value: photoTexture },
    uTime: { value: 0 },
    uReveal: { value: 0 },
    uPhase: { value: phaseOffset },
    uAspect: { value: 1.52 }
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    side: THREE.DoubleSide,
    depthTest: true,
    depthWrite: true,
    fog: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uPhoto;
      uniform float uTime;
      uniform float uReveal;
      uniform float uPhase;
      uniform float uAspect;
      varying vec2 vUv;

      float sdRoundedBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
      }

      void main() {
        vec2 centered = vUv - 0.5;
        vec2 halfBox = vec2(0.5 * uAspect, 0.5);
        vec2 p = vec2(centered.x * uAspect, centered.y);
        float cornerR = min(halfBox.x, halfBox.y) * 0.14;
        float d = sdRoundedBox(p, halfBox - vec2(0.008), cornerR);

        if (d > 0.010) discard;

        float outerAlpha = 1.0 - smoothstep(-0.006, 0.009, d);

        // Sample original linear RGB photograph
        vec3 rawLinear = texture2D(uPhoto, vUv).rgb;
        // Convert to perceptual sRGB for accurate brain-color duotone luminance mapping
        vec3 rawSrgb = pow(max(rawLinear, vec3(0.0)), vec3(1.0 / 2.2));
        float lum = dot(rawSrgb, vec3(0.299, 0.587, 0.114));
        float shapedLum = smoothstep(0.02, 0.97, pow(clamp(lum, 0.0, 1.0), 0.88));

        // Brain-color filter palette (#0B0A2E sulcus -> #6A3CFF deep violet -> #9B5CFF bright violet)
        vec3 srgbSulcus   = vec3(0.055, 0.045, 0.210); // #0B0A2E lifted slightly for detail clarity
        vec3 srgbVioletLo = vec3(0.416, 0.235, 1.000); // #6A3CFF
        vec3 srgbVioletHi = vec3(0.608, 0.361, 1.000); // #9B5CFF
        vec3 srgbLavender = vec3(0.790, 0.650, 1.000); // Soft brain-violet highlight

        vec3 brainFilteredSrgb = mix(srgbSulcus, srgbVioletLo, smoothstep(0.0, 0.42, shapedLum));
        brainFilteredSrgb = mix(brainFilteredSrgb, srgbVioletHi, smoothstep(0.36, 0.78, shapedLum));
        brainFilteredSrgb = mix(brainFilteredSrgb, srgbLavender, smoothstep(0.72, 1.0, shapedLum));

        // Subtle synaptic arrival pulse across the brain-colored memory
        float head = fract(uTime * 0.13 + uPhase);
        float synapseBurst = exp(-pow((head - 0.95) / 0.10, 2.0));
        brainFilteredSrgb += vec3(0.098, 0.890, 1.0) * (0.06 * synapseBurst);

        if (!gl_FrontFacing && uReveal < 0.2) {
          brainFilteredSrgb *= 0.62;
        }

        // Convert brain-filtered color back to linear space and blend cleanly into 100% original image on hover/tap
        vec3 brainFilteredLinear = pow(clamp(brainFilteredSrgb, 0.0, 1.0), vec3(2.2));
        float revealFactor = smoothstep(0.0, 1.0, uReveal);
        vec3 photoLinear = mix(brainFilteredLinear, rawLinear, revealFactor);

        // Clean thin neural border frame (subtle violet at rest; glowing cyan/magenta/gold when zoomed)
        float borderThickness = mix(0.024, 0.018, revealFactor);
        float borderBand = smoothstep(-borderThickness, -0.003, d);

        vec3 violetLinear  = pow(vec3(0.608, 0.361, 1.0), vec3(2.2));
        vec3 cyanLinear    = pow(vec3(0.098, 0.890, 1.0), vec3(2.2));
        vec3 magentaLinear = pow(vec3(1.0, 0.169, 0.741), vec3(2.2));
        vec3 goldLinear    = pow(vec3(0.949, 0.757, 0.306), vec3(2.2));

        vec3 restFrame = mix(violetLinear, cyanLinear, 0.35 + 0.45 * synapseBurst);
        vec3 zoomFrame = mix(cyanLinear, magentaLinear, 0.5 + 0.5 * sin(uTime * 1.4 + vUv.x * 3.14));
        zoomFrame = mix(zoomFrame, goldLinear, smoothstep(0.35, 0.8, length(centered)) * 0.45);

        vec3 frameLinear = mix(restFrame, zoomFrame, revealFactor);
        vec3 finalLinear = mix(photoLinear, frameLinear, borderBand * mix(0.75, 0.95, revealFactor));

        gl_FragColor = vec4(finalLinear, outerAlpha);
        #include <colorspace_fragment>
      }
    `
  });
  return { material, uniforms };
}
