// Adapted from the user-supplied Cerebrum brain atlas.
import * as THREE from "three";
export function createBrainTextures() {
  const bgCanvas = document.createElement("canvas");
  bgCanvas.width = 512;
  bgCanvas.height = 512;
  const bgCtx = bgCanvas.getContext("2d");
  if (bgCtx) {
    const lin = bgCtx.createLinearGradient(0, 0, 0, 512);
    lin.addColorStop(0, "#02030F");
    lin.addColorStop(0.46, "#0B0A2E");
    lin.addColorStop(0.62, "#090826");
    lin.addColorStop(1, "#02030F");
    bgCtx.fillStyle = lin;
    bgCtx.fillRect(0, 0, 512, 512);
    const rad = bgCtx.createRadialGradient(256, 256, 20, 256, 256, 260);
    rad.addColorStop(0, "rgba(106, 60, 255, 0.14)");
    rad.addColorStop(0.55, "rgba(11, 10, 46, 0.25)");
    rad.addColorStop(1, "rgba(2, 3, 15, 0.72)");
    bgCtx.fillStyle = rad;
    bgCtx.fillRect(0, 0, 512, 512);
  }
  const voidBackgroundMap = new THREE.CanvasTexture(bgCanvas);
  voidBackgroundMap.colorSpace = THREE.SRGBColorSpace;
  voidBackgroundMap.needsUpdate = true;
  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gCtx = glowCanvas.getContext("2d");
  if (gCtx) {
    const g = gCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.22, "rgba(255, 255, 255, 0.78)");
    g.addColorStop(0.55, "rgba(255, 255, 255, 0.22)");
    g.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    gCtx.fillStyle = g;
    gCtx.fillRect(0, 0, 128, 128);
  }
  const sparkGlowMap = new THREE.CanvasTexture(glowCanvas);
  sparkGlowMap.colorSpace = THREE.SRGBColorSpace;
  sparkGlowMap.needsUpdate = true;
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const ctx = shadowCanvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    grad.addColorStop(0, "rgba(106, 60, 255, 0.26)");
    grad.addColorStop(0.45, "rgba(11, 10, 46, 0.38)");
    grad.addColorStop(0.8, "rgba(2, 3, 15, 0.14)");
    grad.addColorStop(1, "rgba(2, 3, 15, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;
  contactShadowMap.needsUpdate = true;
  return {
    voidBackgroundMap,
    sparkGlowMap,
    contactShadowMap,
    dispose: () => {
      voidBackgroundMap.dispose();
      sparkGlowMap.dispose();
      contactShadowMap.dispose();
    }
  };
}
