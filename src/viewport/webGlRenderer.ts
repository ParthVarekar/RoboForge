import { WebGLRenderer, type WebGLRendererParameters } from 'three';

/** Acquire a context before starting scene construction so unavailable graphics can use a fallback. */
export function createWebGlRenderer(options: WebGLRendererParameters): WebGLRenderer {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: options.antialias,
    powerPreference: options.powerPreference,
    preserveDrawingBuffer: options.preserveDrawingBuffer,
  });
  if (!context) throw new Error('WebGL 2 is unavailable.');
  const renderer = new WebGLRenderer({ ...options, canvas, context });
  // Reading shader logs forces the page to wait for every compile; keep that check for development only.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  return renderer;
}
