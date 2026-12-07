import type * as THREE from 'three';
export interface BrainModel {
  rootGroup: THREE.Group;
  surfaceHandles: Array<{ uniforms: { uTime: { value: number } } }>;
  memoryMeshes: THREE.Mesh[];
  memoryNodes: Array<{
    item: { id: string; index: number; imageUrl: string };
    uniforms: { uTime: { value: number }; uReveal: { value: number } };
    cardMesh: THREE.Mesh;
  }>;
  axonTimeUniform: { value: number };
  sparksTimeUniform: { value: number };
  dispose: () => void;
}
export function buildNeuralMemoryBrainModel(glow: THREE.Texture, anisotropy: number): BrainModel;