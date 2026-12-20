import { useMemo } from 'react';

/**
 * Detects software WebGL rasterizers (SwiftShader, llvmpipe, WARP) from the
 * GPU renderer string so rendering cost adapts gracefully without changing
 * scene content, layout, or interactions.
 */
export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  const loseCtx = gl.getExtension('WEBGL_lose_context');
  if (loseCtx) {
    loseCtx.loseContext();
  }
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

export function useSoftwareWebGL(): boolean {
  return useMemo(() => detectSoftwareWebGL(), []);
}
