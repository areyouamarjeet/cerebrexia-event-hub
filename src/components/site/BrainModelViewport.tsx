import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { buildNeuralMemoryBrainModel } from './brain/geometry';
import { createBrainTextures } from './brain/textures';

interface Props {
  active: number | null;
  allColor: boolean;
  onPick: (index: number) => void;
}

export default function BrainModelViewport({ active, allColor, onPick }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const state = useRef({ active, allColor, onPick });
  const [error, setError] = useState(false);
  useEffect(() => { state.current = { active, allColor, onPick }; }, [active, allColor, onPick]);

  useEffect(() => {
    const container = mount.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
    catch { setError(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.appendChild(renderer.domElement);
    const textures = createBrainTextures();
    const model = buildNeuralMemoryBrainModel(textures.sparkGlowMap, Math.min(4, renderer.capabilities.getMaxAnisotropy()));
    const scene = new THREE.Scene();
    scene.add(model.rootGroup);
    model.rootGroup.rotation.y = -0.5;
    // The atlas supplies the neural materials; lighting follows the site's roles.
    const style = getComputedStyle(container);
    const color = (token: string) => {
      const probe = document.createElement('span');
      probe.style.color = style.getPropertyValue(token);
      container.appendChild(probe);
      const rgb = getComputedStyle(probe).color;
      probe.remove();
      return new THREE.Color(rgb);
    };
    scene.add(new THREE.HemisphereLight(color('--foreground'), color('--background'), 1.8));
    const key = new THREE.DirectionalLight(color('--foreground'), 2.5);
    key.position.set(3, 4, 4);
    const rim = new THREE.DirectionalLight(color('--primary'), 2);
    rim.position.set(-3, 2, -2);
    scene.add(key, rim);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
    camera.position.set(2.6, 1.3, 3.9);
    camera.lookAt(0, 0.08, 0);
    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      // Pull the camera back on narrow screens so the whole brain fits.
      const fit = Math.max(1, 1.15 / camera.aspect);
      camera.position.set(2.6 * fit, 1.3 * fit, 3.9 * fit);
      camera.lookAt(0, 0.08, 0);
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const pick = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(model.memoryMeshes)[0];
      if (!hit) return;
      const node = model.memoryNodes.find(n => n.cardMesh === hit.object);
      if (node) state.current.onPick(node.item.index);
    };
    renderer.domElement.addEventListener('pointerup', pick);
    renderer.domElement.addEventListener('pointermove', pick);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let previous = performance.now();
    let elapsed = 0;
    let visible = true;
    const visibility = new IntersectionObserver(entries => { visible = entries[0]?.isIntersecting ?? false; });
    visibility.observe(container);
    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      if (visible) {
        if (!motion.matches) { elapsed += dt; model.rootGroup.rotation.y += dt * 0.16; }
        model.axonTimeUniform.value = elapsed;
        model.sparksTimeUniform.value = elapsed;
        for (const handle of model.surfaceHandles) handle.uniforms.uTime.value = elapsed;
        for (const node of model.memoryNodes) {
          node.uniforms.uTime.value = elapsed;
          node.uniforms.uReveal.value = state.current.allColor || state.current.active === node.item.index ? 1 : 0;
        }
        renderer.render(scene, camera);
        container.dataset['rotation'] = String(model.rootGroup.rotation.y);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      renderer.domElement.removeEventListener('pointerup', pick);
      renderer.domElement.removeEventListener('pointermove', pick);
      model.dispose();
      textures.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className="brain-viewport" role="img" aria-label="Rotating Cerebrum brain atlas with neon neural folds">{error && <p className="text-center text-muted-foreground">The 3D brain is unavailable on this device.</p>}</div>;
}