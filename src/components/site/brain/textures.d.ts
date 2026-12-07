import type * as THREE from 'three';
export function createBrainTextures(): {
  sparkGlowMap: THREE.CanvasTexture;
  voidBackgroundMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
};